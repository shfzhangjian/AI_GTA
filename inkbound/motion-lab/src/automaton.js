import * as T from 'three';
import { TessellateModifier } from 'three/addons/modifiers/TessellateModifier.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// All part drawings use millimetres. Local +X is the wearer's gaze, +Z their right.
// Keep each moving joint rigid. Bake static parts to indexed batches, retaining
// their index ranges so small surface details remain addressable in the viewer.
const pi = Math.PI,
  rad = pi / 180;
const V = (x, y, z) => new T.Vector3(x, y, z);
const color = {
  ivory: 0xf2eee1,
  rim: 0xc1c8c9,
  pearl: 0xfffcf1,
  ash: 0x87959f,
  red: 0xd82d1e,
  ox: 0x801c18,
  scarlet: 0xff5930,
  black: 0x101823,
  rubber: 0x111822,
  gun: 0x2f3e50,
  steel: 0x667788,
  chrome: 0xabb6bc,
  gold: 0xc08b43,
  brass: 0xe8b362,
  lens: 0x071222,
  teal: 0x016675,
  light: 0x57f6ff,
};
function grain() {
  // UV1 keeps the fine grain at a consistent physical pitch across small fittings.
  const bytes = new Uint8Array(128 * 128 * 4);
  let seed = 23917;
  for (let i = 0; i < bytes.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    bytes[i] = bytes[i + 1] = bytes[i + 2] = 215 + (seed >>> 24) * 0.155;
    bytes[i + 3] = 255;
  }
  const t = new T.DataTexture(bytes, 128, 128);
  t.name = 'Honed enamel • microfinish';
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.channel = 1;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}
const finish = grain();
function surface(name, metalness, roughness, other = {}) {
  return new T.MeshStandardMaterial({
    name,
    metalness,
    roughness,
    vertexColors: true,
    roughnessMap: finish,
    ...other,
  });
}
const paints = {
  coat: surface('Bone china & cinnabar', 0.17, 0.38),
  alloy: surface('Gunmetal & aged brass', 0.77, 0.42),
  seal: surface('Carbon bellows', 0.23, 0.65),
  glass: surface('Smoked glass', 0.52, 0.19),
  lamp: surface('Jade optics', 0.08, 0.3, { emissive: 0x36eaff, emissiveIntensity: 2.3 }),
};
const shader = {
  rubber: 'seal',
  black: 'alloy',
  gun: 'alloy',
  steel: 'alloy',
  chrome: 'alloy',
  gold: 'alloy',
  brass: 'alloy',
  lens: 'glass',
  teal: 'glass',
  light: 'lamp',
};
const cache = new Map();
function machine() {
  const bins = new Map();
  let current, label, handPart;
  function part(joint, name, single = false) {
    current = joint;
    label = name;
    handPart = single;
  }
  function put(k, g) {
    const key = current + '/' + (handPart ? 'coat' : shader[k] || 'coat');
    if (!bins.has(key))
      bins.set(key, { j: current, p: [], n: [], c: [], uv: [], uv1: [], ix: [], parts: [] });
    const b = bins.get(key),
      { position: p, normal: n, uv } = g.attributes,
      start = b.p.length / 3;
    const tint = new T.Color(color[k]);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      b.p.push(x * 0.001, y * 0.001, z * 0.001);
      b.n.push(n.getX(i), n.getY(i), n.getZ(i));
      b.c.push(tint.r, tint.g, tint.b);
      b.uv.push(uv.getX(i), uv.getY(i));
      b.uv1.push((x - z * 0.73) / 80, (y + x * 0.27 + z * 0.42) / 55);
    }
    const count = g.index ? g.index.count : p.count;
    b.parts.push({ name: label, color: k, start: b.ix.length, count });
    for (let i = 0; i < count; i++) b.ix.push(start + (g.index ? g.index.getX(i) : i));
  }
  function bake() {
    for (const [key, b] of bins) {
      const g = new T.BufferGeometry();
      const attr = (a, size) => new T.Float32BufferAttribute(a, size);
      g.setAttribute('position', attr(b.p, 3));
      g.setAttribute('normal', attr(b.n, 3));
      g.setAttribute('color', attr(b.c, 3));
      g.setAttribute('uv', attr(b.uv, 2));
      g.setAttribute('uv1', attr(b.uv1, 2));
      g.setIndex(b.ix);
      g.userData.parts = b.parts;
      g.name = key;
      g.computeBoundingSphere();
      const material = paints[key.split('/')[1]];
      if (!cache.has(b.j)) cache.set(b.j, []);
      cache.get(b.j).push({ g, material });
    }
  }

  // A lathed or open die-formed shell. Each station describes height, depth,
  // half-width, centre, angular coverage and optional rise at the turned edges.
  // Adjacent stations have independent normals, with continuous rounding around.
  function shell(k, rows, o = {}) {
    const { axis = 0, span = 180, power = 0.82, seg = 24, warp, smooth = false } = o;
    const p = [],
      uv = [],
      ix = [],
      seams = [];
    const bend = (f) => Math.sign(f) * Math.pow(Math.abs(f), power);
    const sample = (r, t) => {
      const [y, a, b, x0 = 0, z0 = 0, arc = span, rise = 0, offset = 0] = r;
      const theta = (axis + offset + t * arc) * rad;
      let point = [
        x0 + a * bend(Math.cos(theta)),
        y + rise * Math.pow(Math.abs(t), 1.5),
        z0 + b * bend(Math.sin(theta)),
      ];
      if (warp) point = warp(...point, t, r);
      return point;
    };
    const add = (pt, u, v) => {
      p.push(...pt);
      uv.push(u, v);
      return p.length / 3 - 1;
    };
    const band = (a, b) => {
      for (let j = 0; j < seg; j++) ix.push(a + j, a + j + 1, b + j, b + j, a + j + 1, b + j + 1);
    };
    const ring = (i) => {
      const start = p.length / 3;
      for (let j = 0; j <= seg; j++)
        add(sample(rows[i], (2 * j) / seg - 1), j / seg, 1 - i / (rows.length - 1));
      if (span === 180) seams.push([start, start + seg]);
      return start;
    };
    let a = ring(0);
    for (let i = 1; i < rows.length; i++) {
      const b = ring(i);
      band(a, b);
      a = smooth || i === rows.length - 1 ? b : ring(i);
    }
    const centre = (r) => [r[3] || 0, r[0], r[4] || 0];
    for (const i of [0, rows.length - 1]) {
      const start = ring(i),
        c = add(centre(rows[i]), 0.5, 0.5);
      for (let j = 0; j < seg; j++) {
        if (i === 0) ix.push(c, start + j + 1, start + j);
        else ix.push(c, start + j, start + j + 1);
      }
    }
    if (span !== 180)
      for (const t of [-1, 1]) {
        for (let i = 0; i < rows.length - 1; i++) {
          const a = add(centre(rows[i]), 0, 1);
          add(sample(rows[i], t), 1, 1);
          add(centre(rows[i + 1]), 0, 0);
          add(sample(rows[i + 1], t), 1, 0);
          if (t < 0) ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
          else ix.push(a, a + 2, a + 1, a + 2, a + 3, a + 1);
        }
      }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(ix);
    g.computeVertexNormals();
    const normals = g.attributes.normal;
    for (const [a, b] of seams) {
      const n = V().fromBufferAttribute(normals, a).add(V().fromBufferAttribute(normals, b)).normalize();
      for (const i of [a, b]) normals.setXYZ(i, n.x, n.y, n.z);
    }
    put(k, g);

    // Locate an inset on the exact triangles of the stamping, including the
    // sweep at either edge, so engraved lines stay flush through tapered bends.
    return (y, angle, height) => {
      let i = 0;
      while (i < rows.length - 2 && rows[i + 1][0] > y) i++;
      const r = rows[i],
        next = rows[i + 1];
      const v = T.MathUtils.clamp((r[0] - y) / (r[0] - next[0]), 0, 1);
      const arc = T.MathUtils.lerp(r[5] ?? span, next[5] ?? span, v);
      const u = T.MathUtils.clamp(0.5 * seg * (1 + (angle - axis) / arc), 0, seg - 0.00001);
      const j = Math.floor(u),
        f = u - j,
        a = (j * 2) / seg - 1,
        b = ((j + 1) * 2) / seg - 1;
      const pt = V();
      if (v + f < 1)
        pt.addScaledVector(V(...sample(r, a)), 1 - v - f)
          .addScaledVector(V(...sample(r, b)), f)
          .addScaledVector(V(...sample(next, a)), v);
      else
        pt.addScaledVector(V(...sample(next, b)), v + f - 1)
          .addScaledVector(V(...sample(r, b)), 1 - v)
          .addScaledVector(V(...sample(next, a)), 1 - f);
      return [pt.x + height * Math.cos(angle * rad), pt.y, pt.z + height * Math.sin(angle * rad)];
    };
  }
  function inlay(panel, k, s, path, height = 1.05) {
    const p = [],
      uv = [],
      ix = [];
    const blend = T.MathUtils.lerp;
    const width = Math.max(...path.map((r) => r[2] - r[1]));
    const n = Math.ceil(width / 4);
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = path[i];
      const steps = Math.ceil(Math.max((a[0] - b[0]) / 5, Math.abs(a[1] - b[1]) / 3, 1));
      for (let j = i === 1 ? 0 : 1; j <= steps; j++) {
        const t = j / steps,
          y = blend(a[0], b[0], t);
        const from = blend(a[1], b[1], t),
          to = blend(a[2], b[2], t);
        for (let l = 0; l <= n; l++) {
          const angle = blend(from, to, s > 0 ? l / n : 1 - l / n);
          const index = p.length / 3;
          p.push(...panel(y, angle * s, height));
          uv.push(l / n, y * 0.01);
          if (index > n && l > 0)
            ix.push(index - n - 2, index - n - 1, index - 1, index - 1, index - n - 1, index);
        }
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(ix);
    g.computeVertexNormals();
    put(k, g);
  }
  function ball(k, x, y, z, rx, ry, rz, seg = 16) {
    put(k, new T.SphereGeometry(1, seg, Math.round(seg * 0.68)).scale(rx, ry, rz).translate(x, y, z));
  }
  function box(k, x, y, z, a, b, c, r = 1, rot = [0, 0, 0]) {
    const g = r ? new RoundedBoxGeometry(a, b, c, 1, r) : new T.BoxGeometry(a, b, c);
    put(
      k,
      g
        .rotateX(rot[0] * rad)
        .rotateY(rot[1] * rad)
        .rotateZ(rot[2] * rad)
        .translate(x, y, z),
    );
  }
  function pipe(k, from, to, r, r2 = r, n = 12) {
    const a = V(...from),
      b = V(...to),
      d = b.clone().sub(a),
      mid = a.add(b).multiplyScalar(0.5);
    const g = new T.CylinderGeometry(r2, r, d.length(), n);
    put(
      k,
      g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())).translate(...mid),
    );
  }
  function cap(k, x, y, z, thick, r, r2 = r, n = 24) {
    pipe(k, [x, y, z], [x, y, z + thick], r, r2, n);
  }
  // Embossed drawing. Horizontal coordinates are X on a side elevation and Z
  // when drawing on the front or back. The optional function conforms to a die.
  function plate(k, outline, base, depth, face = 1, bevel = 1, curve = null) {
    const shape = new T.Shape(outline.map(([x, y]) => new T.Vector2(x, y)));
    shape.closePath();
    let g = new T.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 1,
      steps: 1,
    });
    if (curve) g = new TessellateModifier(depth > 16 ? 42 : 23, 6).modify(g);
    const { position: p, normal: n, uv } = g.attributes;
    const normal = V();
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i),
        v = p.getY(i),
        d = p.getZ(i),
        axis = base + (curve ? curve(u, v) : 0) + Math.sign(face) * d;
      if (Math.abs(face) === 2) p.setXYZ(i, axis, v, u);
      else p.setXYZ(i, u, v, axis);
      // Apply the inverse transpose of the embossing surface's local Jacobian.
      const w = n.getZ(i) * Math.sign(face);
      const du = curve ? curve(u + 0.5, v) - curve(u - 0.5, v) : 0;
      const dv = curve ? curve(u, v + 0.5) - curve(u, v - 0.5) : 0;
      normal.set(n.getX(i) - w * du, n.getY(i) - w * dv, w).normalize();
      if (Math.abs(face) === 2) n.setXYZ(i, normal.z, normal.y, normal.x);
      else n.setXYZ(i, normal.x, normal.y, normal.z);
      uv.setXY(i, u * 0.01, v * 0.01);
    }
    if (face === 2 || face === -1) {
      const ix = [];
      for (let i = 0; i < p.count; i += 3) ix.push(i, i + 2, i + 1);
      g.setIndex(ix);
    }
    put(k, g);
  }
  function pivot(x, y, z, s, r) {
    cap('gun', x, y, z - 11 * s, s * 12, r * 0.91, r);
    cap('black', x, y, z, s * 4, r, r * 0.88);
    cap('steel', x, y, z + 4 * s, s * 3, r * 0.74, r * 0.67);
    cap('gun', x, y, z + 7 * s, s * 2, r * 0.58, r * 0.56);
    cap('gold', x, y, z + 9 * s, s * 2, r * 0.31, r * 0.27, 12);
    cap('black', x, y, z + 11 * s, s * 0.8, r * 0.14, r * 0.14, 6);
  }
  function stud(x, y, z, s, r = 3) {
    cap('steel', x, y, z - 1 * s, s * 2, r, r * 0.82, 10);
    cap('black', x, y, z + s, s * 0.4, r * 0.45, r * 0.45, 6);
  }

  part('head', '01 / helmet inner frame');
  ball('rubber', -9, -9, 0, 117, 127, 110, 24);
  shell('gun', [
    [26, 124, 113, -5],
    [4, 129, 114, -6],
    [-72, 105, 104, -5],
    [-107, 80, 78, 2],
    [-127, 68, 46, 15],
  ]);
  part('head', '02 / smoked panoramic visor');
  shell(
    'lens',
    [
      [52, 102, 102, 20],
      [30, 123, 110, 14],
      [7, 130, 115, 11],
      [-15, 128, 114, 11],
      [-43, 118, 106, 14],
      [-72, 90, 88, 16],
    ],
    { power: 0.86, smooth: true, seg: 40 },
  );
  const visor = (z, y) => 130 * ((1 - (Math.abs(z) / 115) ** 2.3256) ** 0.43 - 1) - 0.003 * (y - 5) ** 2;
  for (const s of [-1, 1]) {
    const reflected = (path) => path.map(([u, v]) => [u * s, v]);
    plate(
      'teal',
      reflected([
        [13, -1],
        [46, 5],
        [97, 19],
        [86, 0],
        [64, -10],
        [26, -13],
      ]),
      140,
      3.4,
      2,
      0.45,
      visor,
    );
    plate(
      'light',
      reflected([
        [17, -3],
        [45, 2],
        [72, 8],
        [94, 16],
        [82, 1],
        [64, -5],
        [29, -10],
      ]),
      143,
      2,
      2,
      0.45,
      visor,
    );
    plate(
      'light',
      reflected([
        [48, -5],
        [62, -4],
        [57, -14],
        [48, -15],
      ]),
      142,
      3.3,
      2,
      0.4,
      visor,
    );
  }
  part('head', '03 / rolled brow');
  const brow = (x, y, z, t) => [
    x,
    y +
      Math.max(0, (55 - y) / 40) * (24 * Math.min(1, Math.abs(z) / 108) ** 1.5 - 26 * Math.max(0, -x / 110)),
    z,
  ];
  shell(
    'gun',
    [
      [34, 128, 110, 4],
      [19, 142, 122, 7],
      [13, 138, 118, 7],
    ],
    { seg: 40, power: 0.91, warp: brow },
  );
  shell(
    'gold',
    [
      [23, 143, 122, 7],
      [20, 143, 122, 7],
    ],
    { seg: 40, power: 0.91, warp: brow },
  );
  part('head', '04 / porcelain crown');
  const dome = shell(
    'ivory',
    [
      [144, 8, 7, -17],
      [143, 24, 19, -17],
      [141, 37, 31, -16],
      [136, 60, 52, -15],
      [131, 73, 63, -14],
      [124, 84, 74, -13],
      [115, 96, 84, -12],
      [104, 108, 93, -11],
      [92, 118, 101, -8],
      [79, 126, 108, -5],
      [65, 132, 114, -3],
      [51, 137, 119, 0],
      [27, 144, 124, 6],
      [23, 143, 123, 6],
    ],
    { seg: 40, power: 0.93, smooth: true, warp: brow },
  );
  for (const s of [-1, 1]) {
    inlay(
      dome,
      'ash',
      s,
      [
        [139, 81, 82],
        [130, 56, 57.6],
        [93, 52, 53],
        [76, 58, 59],
        [33, 61, 62],
      ],
      1.5,
    );
    inlay(
      dome,
      'red',
      s,
      [
        [83, 58, 63],
        [72, 62, 68],
        [58, 66, 70],
        [47, 68, 69],
      ],
      1.3,
    );
    for (let i = 0; i < 3; i++)
      inlay(
        dome,
        'steel',
        s,
        [
          [85, 101 + 6 * i, 104 + 6 * i],
          [71, 103 + 6 * i, 106 + 6 * i],
        ],
        1.5,
      );
  }
  const crest = (z, y) => -y * 0.37 - 0.004 * (y - 51) ** 2 - z * z * 0.004;
  plate(
    'red',
    [
      [0, 36],
      [-12, 64],
      [0, 93],
      [12, 64],
    ],
    159,
    2,
    2,
    0.7,
    crest,
  );
  plate(
    'brass',
    [
      [0, 41],
      [-3, 62],
      [0, 74],
      [3, 62],
    ],
    162,
    1,
    2,
    0.4,
    crest,
  );
  part('head', '05 / chin guard');
  shell(
    'black',
    [
      [-36, 104, 102, 15],
      [-61, 101, 101, 16],
      [-100, 93, 83, 17],
      [-134, 72, 45, 29],
    ],
    { span: 104, power: 0.79, warp: (x, y, z) => [x, y + 0.0021 * z * z, z] },
  );
  shell(
    'ivory',
    [
      [-43, 116, 108, 18, 0, 104],
      [-49, 117, 110, 18, 0, 105],
      [-81, 104, 98, 17, 0, 96],
      [-103, 93, 83, 19, 0, 85],
      [-130, 78, 53, 25, 0, 75],
      [-134, 71, 49, 26, 0, 66],
    ],
    { span: 100, seg: 28, power: 0.78, warp: (x, y, z) => [x, y + 0.002 * z * z, z] },
  );
  for (const s of [-1, 1]) {
    const reflected = (path) => path.map(([u, v]) => [u * s, v]);
    for (let i = 0; i < 3; i++) {
      const y = -71 - 8 * i;
      plate(
        'gun',
        reflected([
          [24, y],
          [58, y + 7],
          [53, y + 3],
          [25, y - 3],
        ]),
        126.7 - 3.4 * i,
        1,
        2,
        0.45,
        (z) => -0.0033 * z * z,
      );
    }
    part('head', '06 / temple yoke');
    plate(
      'gun',
      [
        [-96, 6],
        [-65, 35],
        [6, 48],
        [33, 9],
        [59, -33],
        [79, -66],
        [35, -89],
        [-65, -60],
      ],
      s * 88,
      15,
      s,
      2,
    );
    plate(
      'rim',
      [
        [-111, -12],
        [-74, 25],
        [-47, 27],
        [-49, -22],
        [-72, -59],
        [-98, -55],
      ],
      s * 85,
      17,
      s,
      2,
    );
    plate(
      'ivory',
      [
        [-7, -19],
        [33, -16],
        [73, -64],
        [40, -85],
        [-12, -57],
      ],
      s * 95,
      11,
      s,
      2,
    );
    plate(
      'red',
      [
        [17, -36],
        [30, -33],
        [61, -63],
        [49, -71],
        [28, -61],
      ],
      s * 108,
      1,
      s,
      0.6,
    );
    part('head', '07 / aural transducer');
    cap('black', -19, 5, s * 93, s * 24, 52, 51, 32);
    cap('steel', -19, 5, s * 116, s * 5, 49, 46, 32);
    cap('ox', -19, 5, s * 121, s * 7, 44, 43, 32);
    cap('red', -19, 5, s * 128, s * 3, 43, 39, 32);
    cap('gun', -19, 5, s * 131, s * 2, 32, 31, 32);
    cap('gold', -19, 5, s * 133, s * 3, 27, 26, 32);
    cap('black', -19, 5, s * 136, s * 1, 20);
    cap('steel', -19, 5, s * 137, s * 1, 12, 11, 8);
    cap('light', -19, 5, s * 138, s * 1, 5, 5, 8);
    for (let i = 0; i < 3; i++)
      stud(-19 + 35 * Math.cos((2 * i * pi) / 3), 5 + 35 * Math.sin((2 * i * pi) / 3), 131 * s, s, 2.5);
    for (let i = 0; i < 3; i++) box('gun', -83 - i * 6, -15 - i * 6, s * 105, 21, 3, 2, 0, [0, 0, 23]);
  }
  part('head', '08 / nape lamellae');
  for (let i = 0; i < 3; i++) {
    const y = 15 - i * 27;
    shell(
      i === 1 ? 'rim' : 'ivory',
      [
        [y, 132 - i * 4, 113 - i * 4, -8],
        [y - 23, 135 - i * 4, 116 - i * 4, -8],
        [y - 25, 133 - i * 4, 115 - i * 4, -8],
      ],
      { axis: 180, span: 55, seg: 14 },
    );
  }

  box('gun', -141, -21, 0, 10, 27, 54, 3);
  box('red', -146, -19, 0, 5, 14, 41, 1);
  box('light', -149, -19, 0, 2, 4, 24, 0);
  part('neck', '09 / cervical gimbal');
  ball('gun', 0, 51, 0, 60, 68, 61);
  for (let i = 0; i < 4; i++)
    shell(
      'rubber',
      [
        [94 - i * 16, 61, 60],
        [89 - i * 16, 67, 65],
        [82 - i * 16, 67, 65],
        [79 - i * 16, 62, 60],
      ],
      { power: 1, seg: 16 },
    );
  for (const s of [-1, 1]) {
    pipe('steel', [-42, 3, 54 * s], [-9, 108, 53 * s], 9);
    pipe('gold', [25, 30, 56 * s], [48, 111, 38 * s], 6);
  }
  part('chest', '10 / rib cage');
  shell('rubber', [
    [234, 88, 113, -12],
    [195, 104, 162, -5],
    [150, 120, 163, 0],
    [65, 111, 144, -9],
    [4, 95, 114, -6],
    [-22, 76, 99, -4],
  ]);
  for (const s of [-1, 1]) {
    cap('gun', 0, 162, 112 * s, 87 * s, 77, 65);
    cap('steel', 0, 162, 158 * s, 13 * s, 71, 69);
    cap('black', 0, 162, 171 * s, 16 * s, 66, 64);
    cap('brass', 0, 162, 184 * s, 5 * s, 63, 63);
    pipe('steel', [-75, 123, s * 91], [-61, 1, s * 66], 14);
    pipe('black', [-75, 123, s * 91], [-68, 59, s * 78], 19);
    for (let i = 0; i < 3; i++) {
      const y = 119 - i * 35;
      shell(
        i === 0 ? 'gun' : 'steel',
        [
          [y, 110 - i * 4, 152 - i * 8, -5, 0, 42, 7],
          [y - 24, 108 - i * 4, 150 - i * 8, -5, 0, 42, -6],
          [y - 28, 101 - i * 4, 144 - i * 8, -5, 0, 39, -7],
        ],
        { axis: 90 * s, span: 42, seg: 10 },
      );
    }
  }
  part('chest', '11 / gorget');
  shell(
    'gun',
    [
      [256, 90, 104, -6],
      [245, 96, 121, -6],
      [204, 110, 162, -6],
      [179, 119, 165, -3],
    ],
    { warp: (x, y, z) => [x, y - 0.001 * z * z, z] },
  );
  shell(
    'ivory',
    [
      [246, 92, 128, -11],
      [232, 106, 152, -10],
      [220, 110, 162, -8],
      [206, 113, 160, -4],
    ],
    { warp: (x, y, z) => [x, y - 0.0014 * z * z, z] },
  );
  const collar = (x, y, z) => [x, y - x * 0.095 + z * 0.057, z];
  shell(
    'ox',
    [
      [285, 77, 88, -8],
      [270, 91, 98, -9],
      [235, 98, 116, -8],
      [216, 96, 108, -1],
    ],
    { warp: collar, power: 0.94 },
  );
  shell(
    'red',
    [
      [270, 89, 99, -7],
      [266, 94, 107, -8],
      [247, 105, 122, -7],
      [231, 106, 123, -6],
    ],
    { warp: (x, y, z) => [x, y - x * 0.1 - z * 0.069, z] },
  );
  shell(
    'red',
    [
      [243, 105, 119, -5],
      [237, 111, 130, -8],
      [222, 115, 134, -6],
      [213, 111, 129, -5],
    ],
    { warp: collar },
  );
  part('chest', '12 / split breastplate');
  const mould = (z, y) => -0.0028 * z * z - 0.00195 * (y - 131) ** 2;
  for (const s of [-1, 1]) {
    const mirror = (path) => path.map(([x, y]) => [x * s, y]);
    plate(
      'gun',
      mirror([
        [3, 204],
        [71, 227],
        [148, 189],
        [154, 123],
        [122, 62],
        [57, 30],
        [10, 45],
      ]),
      85,
      43,
      2,
      3,
      mould,
    );
    plate(
      'rim',
      mirror([
        [6, 136],
        [113, 158],
        [142, 126],
        [126, 78],
        [51, 48],
        [10, 62],
      ]),
      103,
      29,
      2,
      3,
      mould,
    );
    plate(
      'ivory',
      mirror([
        [6, 193],
        [63, 216],
        [125, 200],
        [150, 168],
        [144, 119],
        [121, 96],
        [66, 74],
        [14, 88],
        [7, 112],
      ]),
      108,
      34,
      2,
      4,
      mould,
    );
    plate(
      'pearl',
      mirror([
        [6, 194],
        [63, 220],
        [120, 205],
        [145, 180],
        [116, 189],
        [65, 201],
        [7, 181],
      ]),
      122,
      21,
      2,
      1.3,
      mould,
    );
    plate(
      'red',
      mirror([
        [106, 91],
        [140, 113],
        [149, 155],
        [151, 126],
        [138, 97],
        [118, 86],
      ]),
      137,
      5,
      2,
      0.6,
      mould,
    );
    plate(
      'gun',
      mirror([
        [8, 89],
        [71, 72],
        [98, 83],
        [85, 72],
        [63, 65],
        [11, 81],
      ]),
      133,
      4,
      2,
      0.65,
      mould,
    );
    for (let i = 0; i < 3; i++) {
      const z = 94 + i * 10,
        y = 184 - i * 3;
      plate(
        'gun',
        mirror([
          [z, y],
          [z + 5, y - 1],
          [z + 10, y - 15],
          [z + 5, y - 14],
        ]),
        147,
        1.4,
        2,
        0.5,
        mould,
      );
    }
    part('chest', '13 / scapular return');
    const back = (z, y) => 0.00194 * z * z + 0.00068 * (y - 146) ** 2;
    plate(
      'ivory',
      mirror([
        [24, 211],
        [88, 220],
        [145, 178],
        [140, 115],
        [106, 57],
        [58, 30],
        [25, 55],
      ]),
      -96,
      37,
      -2,
      4,
      back,
    );
    plate(
      'gun',
      mirror([
        [38, 190],
        [90, 196],
        [114, 175],
        [87, 110],
        [64, 97],
        [39, 103],
      ]),
      -125,
      14,
      -2,
      2,
      back,
    );
    for (let i = 0; i < 5; i++) {
      const y = 176 - i * 13;
      plate(
        i === 0 ? 'red' : 'steel',
        mirror([
          [46, y],
          [98 - 5 * i, y + 4],
          [94 - 5 * i, y - 3],
          [46, y - 6],
        ]),
        -141,
        3,
        -2,
        1,
        back,
      );
    }
    plate(
      'rim',
      mirror([
        [33, 86],
        [64, 84],
        [102, 100],
        [95, 77],
        [57, 48],
        [33, 59],
      ]),
      -136,
      3,
      -2,
      1,
      back,
    );
    plate(
      'gun',
      mirror([
        [42, 74],
        [62, 72],
        [87, 81],
        [61, 62],
        [42, 65],
      ]),
      -140,
      1,
      -2,
      0.5,
      back,
    );
    part('chest', '12 / split breastplate');
  }
  part('chest', '14 / dorsal spine');
  box('gun', -119, 131, 0, 45, 178, 48, 6);
  for (let i = 0; i < 5; i++) {
    box(i === 0 ? 'brass' : 'steel', -142, 201 - 32 * i, 0, 13, 19, 43, 3, [0, 0, -12]);
    box(i < 2 ? 'light' : 'black', -150, 200 - 32 * i, 0, 3, 4, 18, 0);
  }

  // The same brass cut-out seal appears on the breast and the waist clasp.
  function seal(x, y, r) {
    const disk = (k, offset, width, r1, r2, n = 24) =>
      pipe(k, [x + offset, y, 0], [x + offset + width, y, 0], r * r1, r * r2, n);
    disk('black', -14, 14, 1.03, 1, 32);
    disk('gold', 0, 4, 0.94, 0.88, 32);
    disk('ox', 4, 1, 0.77, 0.77);
    disk('red', 5, 1, 0.67, 0.66);
    const line = (a, b, c, d, w = 0.1) =>
      pipe('brass', [x + 7, y + b * r, a * r], [x + 7, y + d * r, c * r], r * w, r * w, 6);
    line(0, -0.52, 0, 0.51);
    line(-0.41, 0.13, 0.41, 0.13, 0.075);
    line(-0.38, -0.32, 0, 0.13, 0.067);
    line(0, 0.13, 0.38, -0.32, 0.067);
  }
  part('chest', '15 / enamel seal');
  seal(147, 134, 33);
  // 01 stencil with short calibration strokes.
  function serial(base, face, x, y, scale = 1, curve = null) {
    const paths = [
      [
        [0, 0],
        [4, 0],
        [4, 16],
        [0, 16],
      ],
      [
        [3, 0],
        [11, 0],
        [11, 3],
        [3, 3],
      ],
      [
        [3, 13],
        [11, 13],
        [11, 16],
        [3, 16],
      ],
      [
        [8, 0],
        [12, 0],
        [12, 16],
        [8, 16],
      ],
      [
        [18, 0],
        [22, 0],
        [22, 16],
        [18, 16],
        [14, 12],
        [19, 12],
      ],
      [
        [0, -4],
        [22, -4],
        [22, -2],
        [0, -2],
      ],
    ];
    for (const [i, path] of paths.entries())
      plate(
        i === 5 ? 'red' : 'black',
        path.map(([a, b]) => [x + (face === 2 ? 22 - a : a) * scale, y + b * scale]),
        base,
        0.45,
        face,
        0,
        curve,
      );
  }
  serial(146, 2, 66, 122, 1.06, mould);

  part('spine', '16 / lumbar actuators');
  ball('rubber', -3, 43, 0, 79, 115, 89);
  shell('gun', [
    [176, 78, 94],
    [140, 101, 115],
    [106, 96, 109],
    [38, 85, 90],
    [-42, 72, 84],
  ]);
  for (let i = 0; i < 3; i++) {
    const y = 142 - i * 44;
    shell(
      i === 0 ? 'rim' : 'gun',
      [
        [y, 95 - i * 4, 111 - i * 5],
        [y - 6, 102 - i * 4, 118 - i * 5],
        [y - 34, 96 - i * 4, 113 - i * 5],
        [y - 38, 88 - i * 4, 106 - i * 5],
      ],
      { warp: (x, h, z) => [x, h + 0.001 * z * z, z] },
    );
    shell(
      i === 0 ? 'ivory' : 'steel',
      [
        [y - 6, 105 - i * 4, 119 - i * 5],
        [y - 25, 103 - i * 4, 117 - i * 5],
        [y - 30, 98 - i * 4, 110 - i * 5],
      ],
      { span: 38 + 3 * i, seg: 10, warp: (x, h, z) => [x, h + 0.0012 * z * z, z] },
    );
    box('black', -98 + 4 * i, y - 8, 0, 20, 33, 47, 3);
    box('steel', -107 + 4 * i, y - 8, 0, 8, 18, 32, 1);
  }
  for (const s of [-1, 1]) {
    pipe('black', [-49, 155, 94 * s], [-36, 0, 87 * s], 14);
    pipe('gold', [-49, 155, 94 * s], [-44, 80, 90 * s], 11);
    pipe('chrome', [4, 126, 110 * s], [23, -2, 99 * s], 9);
    cap('gun', 22, 12, 94 * s, 13 * s, 18, 16);
    cap('gold', 22, 12, 107 * s, 3 * s, 11, 10);
    cap('black', 22, 12, 110 * s, 1 * s, 5, 5, 6);
    pipe('gun', [4, 130, 110 * s], [15, 65, 104 * s], 13);
  }
  part('pelvis', '17 / pelvic chassis');
  shell('rubber', [
    [116, 84, 105],
    [71, 101, 137],
    [29, 101, 143],
    [-16, 91, 116],
    [-71, 70, 54],
  ]);
  shell(
    'gun',
    [
      [66, 105, 143],
      [32, 112, 157],
      [-10, 100, 149],
      [-60, 78, 72],
    ],
    { span: 83, warp: (x, y, z) => [x, y + 0.0021 * z * z, z] },
  );
  plate(
    'rim',
    [
      [-66, 60],
      [66, 60],
      [58, 0],
      [28, -59],
      [-28, -59],
      [-58, 0],
    ],
    72,
    34,
    2,
    3,
    (z, y) => -0.003 * z * z + 0.26 * y,
  );
  plate(
    'ivory',
    [
      [-51, 50],
      [51, 50],
      [43, -5],
      [20, -56],
      [-20, -56],
      [-43, -5],
    ],
    99,
    13,
    2,
    3,
    (z, y) => -0.003 * z * z + 0.26 * y,
  );
  for (const s of [-1, 1]) {
    ball('gun', -22, 8, 76 * s, 74, 71, 76);
    plate(
      'gun',
      [
        [10 * s, 46],
        [116 * s, 47],
        [132 * s, 9],
        [99 * s, -36],
        [17 * s, -34],
      ],
      -89,
      29,
      -2,
      3,
      (z, y) => 0.0014 * z * z,
    );
    plate(
      'steel',
      [
        [15 * s, 37],
        [102 * s, 37],
        [117 * s, 9],
        [79 * s, -24],
        [21 * s, -23],
      ],
      -116,
      8,
      -2,
      2,
      (z, y) => 0.0014 * z * z,
    );
  }
  part('pelvis', '18 / sash');
  shell(
    'ox',
    [
      [127, 97, 116],
      [116, 99, 131],
      [73, 110, 145],
      [53, 106, 147],
    ],
    { warp: (x, y, z) => [x, y + z * 0.047, z] },
  );
  shell(
    'red',
    [
      [102, 106, 137],
      [96, 110, 140],
      [67, 115, 147],
      [61, 111, 147],
    ],
    { warp: (x, y, z) => [x, y - z * 0.071, z] },
  );
  shell(
    'black',
    [
      [88, 115, 145],
      [68, 116, 149],
    ],
    { warp: (x, y, z) => [x, y + z * 0.032, z] },
  );
  seal(128, 83, 34);
  for (const s of [-1, 1]) {
    box('gold', 105, 79, 69 * s, 15, 32, 11, 2, [0, s * 20, 0]);
    box('gun', 88, 83, 109 * s, 19, 41, 34, 3, [0, s * 40, 0]);
  }
  for (const [side, s] of [
    ['L', -1],
    ['R', 1],
  ]) {
    part('upperArm' + side, '19 / deltoid');
    ball('rubber', 0, 0, 0, 85, 86, 80);
    shell('gun', [
      [0, 66, 65],
      [-82, 73, 68],
      [-143, 63, 57],
      [-222, 46, 46],
      [-299, 42, 40],
    ]);
    shell(
      'black',
      [
        [58, 54, 47, 0, 10 * s],
        [28, 85, 76, 0, 13 * s],
        [-21, 91, 82, 0, 16 * s],
        [-87, 81, 76, 0, 23 * s],
        [-114, 69, 69, 0, 24 * s],
      ],
      { warp: (x, y, z) => [x, y - 0.14 * z * s, z] },
    );
    const shoulder = shell(
      'ivory',
      [
        [91, 31, 25, 1, 4 * s],
        [86, 51, 44, 0, 9 * s],
        [69, 74, 68, 0, 12 * s],
        [33, 91, 85, 0, 15 * s],
        [-20, 96, 91, 0, 18 * s],
        [-46, 93, 88, 0, 21 * s],
        [-50, 89, 84, 0, 21 * s],
      ],
      { warp: (x, y, z) => [x, y - 0.27 * z * s + 0.08 * x, z], smooth: true },
    );
    shell(
      'red',
      [
        [-52, 94, 88, 0, 20 * s],
        [-57, 96, 90, 0, 21 * s],
        [-79, 91, 87, 0, 23 * s],
        [-82, 86, 84, 0, 23 * s],
      ],
      { warp: (x, y, z) => [x, y - 0.27 * z * s + 0.08 * x, z] },
    );
    shell(
      'ivory',
      [
        [-86, 89, 86, 0, 22 * s, 102],
        [-99, 84, 83, 0, 23 * s, 92],
        [-104, 80, 79, 0, 23 * s, 87],
      ],
      { axis: s * 90, span: 96, warp: (x, y, z) => [x, y - 0.27 * z * s + 0.08 * x, z] },
    );
    inlay(shoulder, 'ash', s, [
      [80, 30, 32],
      [35, 36, 37.5],
      [12, 48, 49.4],
      [-45, 48, 49.4],
    ]);
    inlay(shoulder, 'ash', s, [
      [80, 148, 150],
      [35, 142.5, 144],
      [12, 130.6, 132],
      [-45, 130.6, 132],
    ]);
    inlay(shoulder, 'rim', s, [
      [72, 22, 29],
      [35, 29, 35],
      [14, 41, 46],
      [2, 46, 46.4],
    ]);
    for (let i = 0; i < 3; i++) {
      const a = 11 + i * 6;
      inlay(shoulder, 'gun', s, [
        [-13, a + 2, a + 4.8],
        [-27, a, a + 2.8],
      ]);
    }
    const deltoid = (x, y) => s * (-0.005 * x * x - 0.002 * (y + 53) ** 2);
    if (side === 'R') serial(110, 1, -12, -30, 1.22, deltoid);
    else {
      plate(
        'red',
        [
          [-23, -18],
          [0, -1],
          [23, -18],
          [0, -46],
        ],
        -109,
        2,
        -1,
        0.7,
        deltoid,
      );
      plate(
        'pearl',
        [
          [-12, -20],
          [0, -10],
          [12, -20],
          [0, -32],
        ],
        -112,
        1,
        -1,
        0.6,
        deltoid,
      );
    }
    for (const x of [-37, 37]) stud(x, -54, 101 * s, s, 4);
    part('upperArm' + side, '20 / humeral ram');
    shell('steel', [
      [-117, 68, 62],
      [-127, 70, 64],
      [-151, 66, 62],
      [-160, 59, 54],
    ]);
    shell(
      'rim',
      [
        [-142, 68, 64, 0, 0, 98],
        [-172, 72, 63, 1, 0, 105],
        [-215, 60, 56, 0, 0, 82],
        [-234, 49, 52, 0, 0, 68],
      ],
      { axis: 90 * s, span: 105, warp: (x, y, z) => [x, y - x * 0.17, z] },
    );
    plate(
      'ivory',
      [
        [-35, -139],
        [32, -151],
        [29, -208],
        [-6, -240],
        [-32, -213],
      ],
      51 * s,
      18,
      s,
      2,
      (x, y) => s * (-x * x * 0.006 + (y + 156) * 0.104),
    );
    stud(-4, -202, 65 * s, s, 5);
    for (const h of [-1, 1]) {
      pipe('black', [h * 48, -119, 0], [h * 46, -270, 0], 14);
      pipe('gold', [h * 48, -151, 0], [h * 48, -186, 0], 15);
      pipe('chrome', [h * 48, -186, 0], [h * 46, -249, 0], 10);
      pipe('gun', [h * 46, -250, 0], [h * 31, -303, 0], 16);
    }
    ball('rubber', 0, -306, 0, 54, 53, 55);
    part('foreArm' + side, '21 / olecranon bearing');
    pivot(0, 0, 53 * s, s, 43);
    pivot(0, 0, -52 * s, -s, 35);
    plate(
      'gun',
      [
        [-59, 25],
        [-25, 48],
        [-8, 27],
        [-14, -30],
        [-51, -45],
        [-76, -3],
      ],
      -34 * s,
      68,
      s,
      3,
    );
    shell(
      'gun',
      [
        [4, 47, 54],
        [-47, 62, 57, -3],
        [-90, 65, 59, -7],
        [-170, 51, 50, -4],
        [-247, 37, 36],
      ],
      { power: 0.94 },
    );
    part('foreArm' + side, '22 / vambrace');
    const bracer = (x, y, z) => [x, y + x * 0.22 - 0.13 * z * s, z];
    shell(
      'red',
      [
        [-49, 60, 58, -7],
        [-59, 70, 67, -8],
        [-86, 73, 72, -9],
        [-116, 67, 66, -8],
      ],
      { warp: bracer },
    );
    shell(
      'gold',
      [
        [-79, 74, 73, -9],
        [-85, 74, 73, -9],
      ],
      { warp: bracer },
    );
    const vambrace = shell(
      'ivory',
      [
        [-87, 76, 73, -9, 0, 134],
        [-92, 78, 75, -9, 0, 133],
        [-129, 72, 68, -7, 0, 134],
        [-208, 55, 53, -3, 0, 115],
        [-223, 49, 48, -2, 0, 106],
      ],
      { axis: 99 * s, span: 134, warp: bracer },
    );
    inlay(vambrace, 'ash', s, [
      [-94, 39, 40.5],
      [-152, 39, 40.5],
      [-174, 49, 51],
      [-218, 49, 51],
    ]);
    inlay(vambrace, 'ash', s, [
      [-94, 133, 134.6],
      [-154, 133, 134.6],
      [-175, 125, 127],
      [-218, 125, 127],
    ]);
    inlay(vambrace, 'red', s, [
      [-159, 72, 74],
      [-184, 69, 78],
      [-192, 68, 86],
      [-201, 67, 68],
    ]);
    inlay(vambrace, 'gun', s, [
      [-102, 150, 158],
      [-144, 150, 158],
      [-193, 153, 154],
    ]);
    inlay(
      vambrace,
      'brass',
      s,
      [
        [-107, 153, 155],
        [-125, 153, 155],
      ],
      1.65,
    );
    plate(
      'rim',
      [
        [-50, -91],
        [-29, -99],
        [-9, -195],
        [-24, -196],
      ],
      54 * s,
      10,
      s,
      1.5,
      (x, y) => s * (0.2 * (y + 96) - x * x * 0.003),
    );
    for (let i = 0; i < 3; i++) {
      const x = 14 - i * 2,
        y = -115 - i * 14;
      plate(
        'gun',
        [
          [x, y],
          [x + 22, y + 6],
          [x + 20, y + 1],
          [x - 2, y - 6],
        ],
        71 * s,
        1,
        s,
        0.5,
        (x, y) => s * (0.22 * (y + 126) - x * x * 0.005),
      );
    }
    for (let j = -1; j < 2; j += 2) pipe('chrome', [j * 33, -99, -41 * s], [j * 23, -225, -26 * s], 7);
    shell('black', [
      [-197, 47, 47],
      [-209, 52, 51],
      [-246, 46, 44],
      [-254, 42, 39],
    ]);
    shell('red', [
      [-223, 51, 52],
      [-230, 53, 52],
      [-241, 48, 48],
      [-243, 46, 45],
    ]);
    shell('steel', [
      [-247, 45, 45],
      [-254, 46, 46],
      [-258, 41, 41],
    ]);
    ball('gun', 0, -274, 0, 37, 36, 38);
    part('hand' + side, '23 / gauntlet');
    box('rubber', 0, -42, 0, 96, 80, 65, 14);
    shell(
      'gun',
      [
        [1, 35, 37],
        [-23, 46, 38],
        [-51, 52, 36],
        [-73, 50, 34],
      ],
      { power: 0.69, seg: 16 },
    );
    plate(
      'ivory',
      [
        [-26, -13],
        [27, -13],
        [49, -41],
        [46, -74],
        [18, -84],
        [-18, -84],
        [-46, -67],
        [-46, -37],
      ],
      s * 28,
      15,
      s,
      2.5,
      (x, y) => -0.003 * x * x * s,
    );
    plate(
      'red',
      [
        [-27, -24],
        [30, -24],
        [37, -34],
        [-32, -34],
      ],
      s * 44,
      2,
      s,
      0.6,
      (x) => -0.003 * x * x * s,
    );
    for (let i = 0; i < 4; i++) {
      const x = 35 - i * 23;
      box('steel', x, -70 + Math.max(0, i - 1) * 3, s * (43 - x * x * 0.003), 18, 25, 10, 3);
    }

    part('thigh' + side, '24 / hip coupler');
    ball('rubber', 0, 0, 0, 84, 83, 82);
    shell('gun', [
      [11, 69, 71],
      [-74, 98, 85, -4],
      [-161, 94, 82, -7],
      [-284, 78, 72, -4],
      [-374, 57, 57],
      [-443, 52, 48],
    ]);
    pivot(0, -17, 73 * s, s, 57);
    part('thigh' + side, '25 / tassets');
    const hip = (x, y, z) => [x, y + x * 0.21 - 0.14 * z * s, z];
    shell(
      'black',
      [
        [-41, 89, 81, 0, 0, 78],
        [-56, 104, 96, 0, 0, 89],
        [-103, 111, 98, 0, 0, 85],
        [-141, 103, 91, 0, 0, 74],
      ],
      { axis: 78 * s, span: 90, warp: hip },
    );
    shell(
      'ivory',
      [
        [-46, 100, 93, 0, 0, 75],
        [-54, 108, 100, 0, 0, 85],
        [-96, 114, 105, 0, 0, 84],
        [-108, 110, 104, 0, 0, 76],
      ],
      { axis: 78 * s, span: 90, warp: hip },
    );
    shell(
      'red',
      [
        [-113, 112, 103, 0, 0, 75],
        [-127, 107, 98, 0, 0, 73],
      ],
      { axis: 78 * s, span: 90, warp: hip },
    );
    box('gun', -5, -74, 104 * s, 54, 18, 7, 2, [0, 0, 11]);
    box('brass', -5, -74, 109 * s, 27, 5, 3, 0, [0, 0, 11]);
    part('thigh' + side, '26 / femoral plate');
    const leg = (x, y, z) => [x, y + 0.14 * s * z - 0.078 * x, z];
    shell(
      'steel',
      [
        [-88, 99, 85],
        [-110, 103, 85],
        [-160, 98, 84],
      ],
      { warp: leg },
    );
    shell(
      'rim',
      [
        [-125, 96, 82, 0, 0, 134],
        [-155, 99, 88, 0, 0, 138],
        [-219, 96, 86, 0, 0, 135],
        [-327, 72, 67, 0, 0, 118],
        [-348, 65, 63, 0, 0, 96],
      ],
      { axis: 24 * s, span: 134, warp: leg },
    );
    const thigh = shell(
      'ivory',
      [
        [-124, 104, 91, 2, 0, 90],
        [-138, 108, 93, 2, 0, 98],
        [-204, 106, 92, 2, 0, 98],
        [-258, 98, 87, 2, 0, 86],
        [-328, 81, 70, 2, 0, 65],
        [-364, 71, 65, 2, 0, 54],
      ],
      { axis: 10 * s, span: 100, warp: leg },
    );
    inlay(thigh, 'ash', s, [
      [-129, 56, 57.3],
      [-226, 54, 55.4],
      [-254, 40, 41.4],
      [-351, 37, 38.6],
    ]);
    inlay(thigh, 'ash', s, [
      [-129, -49, -47.7],
      [-210, -49, -47.7],
      [-254, -37, -35.6],
      [-351, -35, -33.3],
    ]);
    inlay(thigh, 'rim', s, [
      [-143, 68, 81],
      [-207, 68, 79],
      [-248, 51, 55],
      [-304, 48, 48.5],
    ]);
    inlay(
      thigh,
      'red',
      s,
      [
        [-149, 70, 76],
        [-165, 70, 76],
      ],
      1.8,
    );
    for (let i = 0; i < 3; i++)
      inlay(thigh, 'gun', s, [
        [-285 - i * 10, 47, 59],
        [-290 - i * 10, 47, 59],
      ]);
    plate(
      'ivory',
      [
        [-74, -159],
        [-34, -141],
        [4, -176],
        [2, -242],
        [-12, -315],
        [-39, -324],
        [-62, -259],
      ],
      66 * s,
      31,
      s,
      2,
      (x, y) => s * (-0.004 * x * x + 0.14 * (y + 194)),
    );
    plate(
      'gun',
      [
        [-43, -167],
        [-29, -165],
        [-19, -200],
        [-29, -266],
        [-38, -250],
      ],
      99 * s,
      3,
      s,
      1,
      (x, y) => s * (-0.004 * x * x + 0.14 * (y + 194)),
    );
    plate(
      'gold',
      [
        [-39, -174],
        [-32, -171],
        [-27, -200],
        [-32, -225],
      ],
      103 * s,
      1,
      s,
      0.5,
      (x, y) => s * (-0.004 * x * x + 0.14 * (y + 194)),
    );
    for (const j of [-1, 1]) {
      pipe('gun', [-80, -72, j * 36], [-87, -170, j * 33], 18);
    }
    shell('black', [
      [-325, 66, 64],
      [-363, 66, 63],
      [-393, 64, 61],
      [-439, 53, 52],
    ]);
    for (const j of [-1, 1]) {
      pipe('gun', [-87, -162, j * 33], [-72, -299, j * 29], 17, 16);
      pipe('gold', [-73, -284, j * 30], [-72, -298, j * 29], 18);
      pipe('chrome', [-72, -298, j * 29], [-54, -376, j * 26], 10);
      pipe('steel', [-59, -354, j * 27], [-50, -388, j * 26], 14, 11);
    }
    shell(
      'steel',
      [
        [-367, 72, 71],
        [-377, 72, 71],
        [-383, 68, 66],
      ],
      { warp: leg },
    );
    ball('rubber', 0, -450, 0, 69, 71, 68);
    part('shin' + side, '27 / knee rotor');
    pivot(0, 0, -67 * s, -s, 43);
    pivot(0, 0, 68 * s, s, 57);
    part('shin' + side, '28 / patella');
    shell(
      'gun',
      [
        [64, 47, 55, 11, 0, 63],
        [23, 72, 70, 13, 0, 84],
        [-24, 76, 69, 11, 0, 84],
        [-93, 64, 53, 9, 0, 63],
      ],
      { span: 90 },
    );
    shell(
      'ivory',
      [
        [67, 55, 56, 10, 0, 50],
        [57, 67, 65, 11, 0, 62],
        [14, 80, 71, 13, 0, 68],
        [-25, 83, 70, 10, 0, 61],
        [-73, 67, 58, 8, 0, 44],
        [-86, 61, 48, 7, 0, 28],
      ],
      { span: 70, power: 0.8, seg: 16, warp: (x, y, z) => [x, y + 0.002 * z * z, z] },
    );
    plate(
      'red',
      [
        [-25, -21],
        [0, -32],
        [25, -21],
        [0, -53],
      ],
      93,
      1.3,
      2,
      0.6,
      (z, y) => -0.007 * z * z + 0.33 * (y + 25),
    );
    part('shin' + side, '29 / tibial frame');
    shell('gun', [
      [8, 57, 63],
      [-75, 74, 69, -6],
      [-143, 82, 74, -16],
      [-205, 72, 64, -19],
      [-337, 47, 48, -9],
      [-426, 40, 38],
    ]);
    for (const j of [-1, 1]) {
      pipe('black', [-82, -108, j * 30], [-65, -277, j * 29], 16);
      pipe('gun', [-85, -155, j * 30], [-67, -265, j * 29], 16, 14);
      pipe('chrome', [-66, -274, j * 29], [-34, -386, j * 26], 9);
      pipe('gold', [-67, -265, j * 29], [-65, -283, j * 29], 14);
      pipe('steel', [-41, -354, j * 26], [-34, -382, j * 26], 12);
    }
    part('shin' + side, '30 / greave');
    const greave = (x, y, z) => [x, y - x * 0.19 + 0.17 * z * s, z];
    shell(
      'red',
      [
        [-69, 81, 71, -6],
        [-86, 88, 77, -7],
        [-117, 91, 80, -8],
        [-124, 86, 75, -8],
      ],
      { warp: greave },
    );
    shell(
      'ox',
      [
        [-105, 93, 81, -10],
        [-110, 93, 81, -10],
      ],
      { warp: greave },
    );
    shell(
      'rim',
      [
        [-114, 88, 80, -7, 0, 132],
        [-142, 89, 79, -8, 0, 135],
        [-208, 81, 70, -8, 0, 124],
        [-327, 57, 53, -5, 0, 108],
        [-373, 50, 45, -1, 0, 93],
      ],
      { axis: 24 * s, span: 130, warp: greave },
    );
    const shin = shell(
      'ivory',
      [
        [-112, 94, 84, -6, 0, 97],
        [-134, 94, 85, -7, 0, 103],
        [-196, 88, 76, -5, 0, 96],
        [-251, 77, 68, -2, 0, 81],
        [-331, 65, 56, 3, 0, 70],
        [-373, 57, 51, 5, 0, 52],
        [-392, 53, 46, 5, 0, 31],
      ],
      { axis: 0, span: 97, warp: greave },
    );
    inlay(shin, 'rim', s, [
      [-119, 65, 82],
      [-208, 58, 71],
      [-273, 48, 59],
      [-331, 43, 44],
    ]);
    inlay(shin, 'ash', s, [
      [-119, 33, 34.4],
      [-182, 33, 34.4],
      [-218, 50, 51.5],
      [-331, 37, 38.7],
      [-368, 22, 24],
    ]);
    inlay(shin, 'ash', s, [
      [-119, -34.4, -33],
      [-174, -34.4, -33],
      [-212, -47, -45.5],
      [-314, -40, -38],
      [-368, -24, -22],
    ]);
    inlay(
      shin,
      'red',
      s,
      [
        [-144, 70, 74],
        [-165, 67, 71],
        [-207, 63, 63.5],
      ],
      1.75,
    );
    inlay(
      shin,
      'gun',
      s,
      [
        [-300, 44, 56],
        [-309, 44, 54],
        [-330, 45, 48],
      ],
      1.7,
    );
    plate(
      'gun',
      [
        [-69, -135],
        [-42, -119],
        [-20, -145],
        [-36, -236],
        [-58, -204],
      ],
      70 * s,
      15,
      s,
      2,
      (x, y) => s * (-0.0036 * (x + 15) ** 2 + 0.17 * (y + 166)),
    );
    for (let i = 0; i < 3; i++) {
      const y = -151 - 14 * i;
      plate(
        'steel',
        [
          [-56, y],
          [-31, y + 6],
          [-31, y + 2],
          [-54, y - 5],
        ],
        87 * s,
        2,
        s,
        0.6,
        (x, y) => s * (-0.0036 * (x + 15) ** 2 + 0.17 * (y + 166)),
      );
    }
    shell('black', [
      [-346, 51, 53],
      [-361, 53, 56],
      [-419, 46, 47],
      [-440, 40, 39],
    ]);
    shell('steel', [
      [-366, 54, 57],
      [-382, 53, 56],
      [-387, 48, 50],
    ]);
    shell('red', [
      [-387, 51, 54],
      [-400, 52, 53],
      [-407, 48, 50],
    ]);
    ball('rubber', 0, -442, 0, 50, 47, 48);
    part('foot' + side, '31 / split sole');
    // Both outsole drawings share y = -90 at rest. The only front contact
    // carried by the ankle is behind the metatarsal joint at x = 114.
    shell(
      'rubber',
      [
        [-45, 89, 63, 23],
        [-59, 98, 67, 16],
        [-79, 98, 67, 16],
        [-90, 98, 62, 16],
      ],
      { power: 0.43 },
    );
    shell(
      'gun',
      [
        [-38, 86, 61, 27],
        [-53, 98, 66, 16],
        [-66, 98, 67, 16],
        [-71, 95, 65, 16],
      ],
      { power: 0.49 },
    );
    for (let i = 0; i < 6; i++) box('black', -62 + i * 29, -78.5, 0, 19, 19, 128, 2, [0, 0, -18]);
    part('foot' + side, '32 / instep');
    shell(
      'gun',
      [
        [23, 51, 46, -5],
        [3, 71, 59, 0],
        [-43, 93, 64, 20],
        [-55, 94, 65, 19],
      ],
      { power: 0.68 },
    );
    shell(
      'ivory',
      [
        [22, 57, 52, 5, 0, 63],
        [11, 73, 60, 5, 0, 75],
        [-25, 97, 66, 16, 0, 94],
        [-47, 96, 67, 17, 0, 103],
      ],
      { span: 92, power: 0.63 },
    );
    shell(
      'red',
      [
        [18, 61, 56, -6],
        [7, 68, 61, -5],
        [-39, 79, 65, -1],
        [-54, 78, 65, -2],
      ],
      { axis: 180, span: 72 },
    );
    pivot(0, 0, 56 * s, s, 36);
    for (let i = 0; i < 2; i++) box('gun', 73 + 16 * i, 12 - i * 14, 0, 12, 6, 79, 1, [0, 0, -43]);
    part('toe' + side, '33 / toe cap');
    shell(
      'rubber',
      [
        [17, 42, 65, 35],
        [5, 44, 67, 36],
        [-18, 44, 67, 36],
        [-22, 39, 61, 37],
      ],
      { power: 0.59 },
    );
    shell(
      'steel',
      [
        [27, 40, 64, 34],
        [9, 44, 67, 36],
        [4, 44, 67, 36],
      ],
      { power: 0.62 },
    );
    shell(
      'ivory',
      [
        [42, 24, 48, 22],
        [37, 35, 58, 27],
        [23, 43, 65, 34],
        [12, 44, 67, 36],
      ],
      { power: 0.65 },
    );
    shell(
      'red',
      [
        [9, 45, 68, 35],
        [3, 45, 68, 35],
      ],
      { power: 0.61 },
    );
  }
  for (const [side, s] of [
    ['L', -1],
    ['R', 1],
  ]) {
    for (let digit = 0; digit < 5; digit++) {
      const thumb = digit === 4;
      for (let i = 0; i < 3; i++) {
        const l = phalanges[digit][i],
          w = thumb ? 24 : 20;
        part('finger' + side + digit + i, thumb ? '34 / thumb' : '35 / phalanx', true);
        if (i === 1 && !thumb) ball('ivory', 0, 0, s * 3, w * 0.52, 15, 13, 10);
        pipe('gun', [-w * 0.51, 0, 0], [w * 0.51, 0, 0], w * 0.52, w * 0.52, 10);
        pipe('gold', [-w * 0.56, 0, 0], [w * 0.56, 0, 0], w * 0.25, w * 0.25, 8);
        box('black', 0, -l * 0.5, 0, w - 1, l + 2, w, 3);
        box(i === 0 ? 'ivory' : i === 1 ? 'rim' : 'steel', 0, -l * 0.45, s * w * 0.4, w - 1, l * 0.84, 9, 2);
      }
    }
  }
  bake();
}
const phalanges = [
  [41, 27, 23],
  [43, 29, 24],
  [40, 28, 24],
  [36, 23, 21],
  [33, 29, 24],
];
export function armor(bones) {
  if (!cache.size) machine();
  const joints = { ...bones },
    fingers = { L: [], R: [] };
  for (const [side, s] of [
    ['L', -1],
    ['R', 1],
  ]) {
    for (let d = 0; d < 5; d++) {
      const row = [];
      for (let j = 0; j < 3; j++) {
        const b = new T.Bone();
        b.name = 'finger' + side + d + j;
        if (j) b.position.set(0, -0.001 * phalanges[d][j - 1], 0);
        else if (d === 4) b.position.set(0.041, -0.029, -0.012 * s);
        else b.position.set(0.035 - d * 0.023, -0.084 + Math.max(0, d - 1) * 0.004, 0.022 * s);
        (j ? row[j - 1] : bones['hand' + side]).add(b);
        joints[b.name] = b;
        row.push(b);
      }
      fingers[side].push(row);
    }
  }
  const meshes = [];
  for (const [name, chunks] of cache) {
    for (const { g, material } of chunks) {
      const m = new T.Mesh(g, material);
      m.name = g.name;
      m.castShadow = m.receiveShadow = true;
      joints[name].add(m);
      meshes.push(m);
    }
  }
  function setGrip(side, amount = 1) {
    const a = T.MathUtils.clamp(amount, 0, 1),
      s = side === 'R' ? 1 : -1;
    fingers[side].forEach(([base, middle, tip], d) => {
      if (d === 4) {
        base.rotation.set(s * (0.24 + 0.51 * a), 0, 0.65 - 0.37 * a);
        middle.rotation.set(s * (0.11 - 0.18 * a), 0, -0.32 - 0.6 * a);
        tip.rotation.set(s * (0.07 - 0.32 * a), 0, -0.39 - 0.41 * a);
      } else {
        base.rotation.set(s * (0.06 + a * (0.44 + 0.025 * d)), 0, (1 - a) * (0.13 - 0.08 * d));
        middle.rotation.x = s * (0.07 + 1.45 * a);
        tip.rotation.x = s * (0.1 + 1.36 * a);
      }
    });
  }
  setGrip('L');
  setGrip('R');
  return { setGrip, fingers, meshes };
}
