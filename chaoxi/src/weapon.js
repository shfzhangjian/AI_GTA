// First-person meshes live in camera space. Distances describe the view model only.
import * as T from 'three';
import { cockpit } from './cockpit';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = T.Vector3,
  pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos;
const sat = (x) => Math.max(0, Math.min(1, x)),
  ease = (v) => {
    const t = sat(v);
    return t * t * (3 - 2 * t);
  };
const gate = (t, a, b, c, d) =>
  ease((t - a) / (b - a)) * (1 - ease((t - c) / (d - c)));

// Texture fields are shared by identical moving parts, but owned by this rig.
const bakedMaps = new Map();
function materialMap(type) {
  if (bakedMaps.has(type)) return bakedMaps.get(type).clone();
  const el = document.createElement('canvas'),
    w = (el.width = 768),
    h = (el.height = 256);
  const ctx = el.getContext('2d');
  let seed = 117;
  const rand = () =>
    ((seed = (Math.imul(seed, 1664525) + 1013904223) | 0) >>> 0) / 4294967296;
  const pixels = ctx.createImageData(w, h),
    data = pixels.data;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const u = (x / w) * 2 * pi,
        v = (y / h) * 2 * pi;
      let m = rand() - 0.5,
        n = sin(u + v * 3) + cos(u * 2 - v * 9) + sin(u * 5 + v * 4);
      let k = 202 + n * 7 + m * 23;
      if (type === 'walnut') {
        const phase =
          v * 13 +
          1.15 * sin(v * 4 + u) +
          0.54 * sin(u * 2) +
          0.58 * sin(v * 11 + u * 2) +
          0.24 * sin(u * 4 + v);
        k =
          188 +
          sin(phase) * 19 +
          sin(phase * 3.3) * 6 +
          n * 6 +
          sin(phase * 7 + u * 4) * 5 +
          m * 23 -
          Math.pow(0.5 + 0.5 * sin(phase * 2.6), 12) * 21;
      }
      if (type === 'skin')
        k =
          202 +
          m * 21 +
          n * 2.75 +
          sin(u * 22 + v * 11) * 2.7 +
          cos(u * 47 - v * 33) * 3.5;
      if (type === 'canvas')
        k =
          188 +
          m * 41 +
          13 * sin(v * 75) +
          18 * sin(u * 208) +
          16 * sin(v * 72 + u * 189) +
          n * 4;
      if (type === 'blued')
        k =
          186 +
          m * 31 +
          9 * sin(31 * v + sin(6 * u)) +
          4 * cos(65 * v + 2 * u) +
          n * 9;
      const off = 4 * (y * w + x);
      data[off] = k;
      data[off + 1] = type === 'skin' ? k - 4 * sin(2 * u + v) : k;
      data[off + 2] = k;
      data[off + 3] = 255;
    }
  ctx.putImageData(pixels, 0, 0);
  for (let i = 0; i < (type === 'skin' ? 82 : 480); i++) {
    let x = rand() * w,
      y = rand() * h;
    ctx.strokeStyle = rand() < 0.48 ? '#1b181125' : '#fff1c430';
    ctx.lineWidth = 0.2 + rand() * 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(
      x + rand() * 31,
      y + (rand() - 0.5) * (type === 'walnut' ? 2 : 16),
    );
    ctx.stroke();
  }
  const tex = new T.CanvasTexture(el);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.anisotropy = 4;
  tex.colorSpace = T.SRGBColorSpace;
  bakedMaps.set(type, tex);
  return tex.clone();
}

export function weaponRig(cam, c, model, key = 'rifle', role = 'chinese') {
  const group = new T.Group();
  cam.add(group);
  group.visible = false;
  const sea = ['krupp', 'cruiser'].includes(key),
    vehicle = sea || key === 'hago' || key === 'truck',
    mg = key === 'zb26',
    han = key === 'hanyang',
    jp = key === 'arisaka',
    record = key === 'none' || c.mode === 'record';
  const muzzle = new T.Object3D(),
    muzzles = [muzzle];
  if (record) {
    group.add(muzzle);
    muzzles.length = 0;
  }
  if (record)
    return {
      group,
      muzzle,
      muzzles,
      update() {},
      dispose() {
        cam.remove(group);
      },
    };
  const maps = {},
    mats = new Set();
  function surface(color, roughness, metalness = 0, type = null) {
    const map = type ? (maps[type] ??= materialMap(type)) : null;
    const mat = new T.MeshStandardMaterial({
      color,
      roughness,
      metalness,
      map,
      side: T.DoubleSide,
    });
    mats.add(mat);
    // Angle-dependent sky reflection keeps highlights on rolled metal in shaded streets.
    if (metalness > 0.2) {
      mat.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
    vec3 r=reflect(-normalize(vViewPosition),normal);
    float sky=smoothstep(-.28,.55,r.y);
    float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
    float band=exp(-32.*(r.y-.42)*(r.y-.42));
    outgoingLight+=mix(vec3(.074,.055,.043),vec3(.52,.63,.74),sky)*(edge*.31+band*.091+.024);
    #include <opaque_fragment>
    `,
        );
      };
      mat.customProgramCacheKey = () => 'fp-brushed-v1';
    }
    return mat;
  }
  const steel = surface(0x535e66, 0.405, 0.52, 'blued'),
    black = surface(0x272e32, 0.58, 0.26, 'blued'),
    rim = surface(0x9ca6a7, 0.34, 0.49, 'blued'),
    bronze = surface(0xd9a35b, 0.41, 0.43, 'blued'),
    hole = surface(0x0e1010, 0.95);
  let parent = group;
  const pieces = new Map();
  function add(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    if (rx || ry || rz)
      geo.applyMatrix4(
        new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz)),
      );
    geo.translate(x, y, z);
    if (!pieces.has(parent)) pieces.set(parent, new Map());
    const layers = pieces.get(parent);
    if (!layers.has(mat)) layers.set(mat, []);
    layers.get(mat).push(geo.index ? geo.toNonIndexed() : geo);
    if (geo.index) geo.dispose();
  }
  function box(x, y, z, w, h, d, mat, r = 0, rx = 0, ry = 0, rz = 0) {
    add(
      r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
      mat,
      x,
      y,
      z,
      rx,
      ry,
      rz,
    );
  }
  function oval(x, y, z, w, h, d, mat, rx = 0, ry = 0, rz = 0) {
    add(
      new T.SphereGeometry(1, 16, 12).scale(w, h, d),
      mat,
      x,
      y,
      z,
      rx,
      ry,
      rz,
    );
  }
  function barrel(x, y, start, end, r, mat, t = r, sides = 32) {
    // Z-axis revolved surface with circumferential UVs and a lengthwise brushed grain.
    let geometry = new T.CylinderGeometry(
      t,
      r,
      Math.abs(end - start),
      sides,
      1,
      false,
    );
    const uv = geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i), uv.getX(i));
    add(
      geometry,
      mat,
      x,
      y,
      (start + end) / 2,
      (Math.sign(end - start) * pi) / 2,
    );
  }
  function rod(p0, p1, r0, r1, mat, n = 18) {
    let p = new V(...p0),
      q = new V(...p1),
      axis = new V().subVectors(q, p);
    let geo = new T.CylinderGeometry(r1, r0, axis.length(), n);
    geo.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), axis.normalize()),
    );
    add(geo, mat, ...p.lerp(q, 0.5).toArray());
  }
  function ring(x, y, z, r, w, mat, rx = 0, ry = 0) {
    add(new T.TorusGeometry(r, w, 8, 42), mat, x, y, z, rx, ry);
  }
  function moveGroup(owner = group) {
    parent = new T.Group();
    owner.add(parent);
    return parent;
  }
  function screw(x, y, z, r, mat) {
    barrel(x, y, z, z + 0.38 * r, r, mat, r * 0.87, 12);
    box(x, y, z + 0.4 * r, r * 1.4, r * 0.2, r * 0.14, hole, 0, 0, 0, 0.7);
  }
  // Continuous elliptical sections make stocks and hands round without hard box seams.
  function loft(sections, mat, n = 18) {
    let pos = [],
      uv = [],
      indices = [];
    sections.forEach(([z, x, y, w, h, exp = 1], j) => {
      for (let i = 0; i <= n; i++) {
        let u = (i / n) * 2 * pi;
        let f = (p) => Math.sign(p) * Math.abs(p) ** exp;
        pos.push(x + w * f(cos(u)), y + h * f(sin(u)), z);
        uv.push(
          (sections[0][0] - z) / (sections[0][0] - sections.at(-1)[0]),
          i / n,
        );
        if (j > 0 && i < n) {
          let a = j * (n + 1) + i,
            b = a - n - 1;
          indices.push(b, a, b + 1, b + 1, a, a + 1);
        }
      }
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(indices);
    g.computeVertexNormals();
    add(g, mat);
  }
  let vehicleUpdate;
  const colors = {
    chinese: [0x68777e, 0x485863],
    qing: [0x29344a, 0x94322b],
    japanese: [0x958658, 0x6b6439],
    meiji: [0x252a3b, 0x161925],
    sailor: [0x658798, 0xf0e7bf],
    archivist: [0x294e5a, 0x39555b],
  }[role] || [0x68777e, 0x485863];
  let bolt, cover, hand, caseGroup, clipGroup;
  if (!vehicle) {
    const walnut = surface(
        jp ? 0x98442b : han ? 0x935735 : mg ? 0x794226 : 0xb16a3c,
        0.49,
        0.04,
        'walnut',
      ),
      grip = surface(0x784032, 0.63, 0, 'walnut');
    const finger = surface(0xd09672, 0.7, 0, 'skin'),
      skin = surface(0xcb9375, 0.73, 0, 'skin'),
      nail = surface(0xcc9a81, 0.72);

    const sleeve = surface(colors[0], 0.86, 0, 'canvas'),
      cuff = surface(colors[1], 0.9, 0, 'canvas'),
      stitch = surface(0x91876e, 0.96);
    if (mg) {
      // ZB family. The top feed shifts both irons to the left of the barrel.
      const park = surface(0x46504d, 0.49, 0.39, 'blued');
      loft(
        [
          [0.386, 0, -0.075, 0.024, 0.054],
          [0.234, 0, -0.049, 0.023, 0.046],
          [0.169, 0, -0.024, 0.024, 0.032],
          [0.118, 0, -0.011, 0.023, 0.029],
        ],
        walnut,
      );
      box(0, -0.006, -0.031, 0.064, 0.08, 0.32, park, 0.007);
      box(0, 0.03, -0.028, 0.066, 0.015, 0.286, black, 0.004);
      box(0, 0.037, 0.046, 0.058, 0.005, 0.123, park, 0.002);
      box(0, 0.037, -0.152, 0.059, 0.009, 0.051, steel, 0.002);
      box(0, 0.035, -0.071, 0.055, 0.025, 0.112, black, 0.004);
      box(0, 0.048, -0.071, 0.045, 0.002, 0.1, rim, 0.0008);
      box(0, 0.049, -0.071, 0.037, 0.002, 0.092, hole);
      for (const s of [-1, 1]) {
        box(s * 0.025, 0.018, 0.052, 0.004, 0.016, 0.118, black, 0.001);
        box(s * 0.032, -0.017, -0.03, 0.005, 0.012, 0.26, black, 0.002);
        for (let i = 0; i < 7; i++)
          rod(
            [s * 0.031, 0.016, -0.16 + i * 0.044],
            [s * 0.034, 0.016, -0.16 + i * 0.044],
            0.0045,
            0.0039,
            rim,
            12,
          );
        for (let i = 0; i < 2; i++)
          box(
            s * (0.008 + i * 0.012),
            0.04,
            0.052,
            0.005,
            0.002,
            0.087,
            steel,
            0.0006,
          );
        screw(s * 0.019, 0.014, 0.13, 0.006, rim);
        screw(s * 0.019, -0.021, 0.13, 0.006, steel);
      }
      box(0, -0.08, 0.063, 0.033, 0.108, 0.047, walnut, 0.008, -0.16);
      box(0, -0.064, 0.021, 0.015, 0.005, 0.046, steel, 0.002);
      box(0, -0.054, 0.001, 0.014, 0.026, 0.006, black, 0.002);
      barrel(0, 0.003, -0.176, -0.69, 0.021, black, 0.016);
      for (let i = 0; i < 51; i++)
        barrel(
          0,
          0.003,
          -0.214 - i * 0.008,
          -0.218 - i * 0.008,
          0.024 - i * 0.000058,
          park,
          0.023 - i * 0.000053,
          20,
        );
      for (let z of [-0.192, -0.639, -0.68])
        barrel(0, 0.003, z, z - 0.023, 0.026, steel);
      barrel(0, 0.003, -0.702, -0.748, 0.014, black, 0.03);
      barrel(0, 0.003, -0.747, -0.751, 0.031, park);
      barrel(0, -0.038, -0.165, -0.589, 0.016, park, 0.012);
      barrel(0, -0.038, -0.253, -0.396, 0.022, walnut);
      box(0, -0.019, -0.581, 0.039, 0.074, 0.03, black, 0.005);
      for (const s of [-1, 1]) {
        rod(
          [0.011 * s, -0.044, -0.571],
          [0.016 * s, -0.142, -0.169],
          0.008,
          0.007,
          steel,
        );
        box(s * 0.016, -0.142, -0.169, 0.023, 0.03, 0.034, park, 0.003);
      }
      rod([0.005, 0, -0.23], [0.079, 0.029, -0.23], 0.015, 0.011, steel);
      barrel(0.079, 0.029, -0.237, -0.087, 0.01, steel);
      barrel(0.079, 0.029, -0.22, -0.109, 0.016, walnut);
      for (let i = 0; i < 6; i++)
        barrel(
          0.079,
          0.029,
          -0.21 + i * 0.018,
          -0.209 + i * 0.018,
          0.0162,
          grip,
        );
      // Rear range drum, aperture, front blade and protective ears.
      box(-0.043, 0.015, 0.046, 0.031, 0.029, 0.048, black, 0.004);
      rod([-0.042, 0.026, 0.056], [-0.042, 0.054, 0.056], 0.009, 0.007, steel);
      ring(-0.042, 0.064, 0.056, 0.011, 0.0022, black);
      ring(-0.042, 0.064, 0.058, 0.0118, 0.0006, steel);
      rod(
        [-0.03, 0.018, 0.048],
        [-0.065, 0.018, 0.048],
        0.029,
        0.029,
        steel,
        32,
      );
      rod(
        [-0.059, 0.018, 0.048],
        [-0.067, 0.018, 0.048],
        0.025,
        0.025,
        black,
        32,
      );
      for (let i = 0; i < 24; i++) {
        const a = (i * pi) / 12;
        box(
          -0.055,
          0.018 + Math.sin(a) * 0.0292,
          0.048 + Math.cos(a) * 0.0292,
          0.009,
          0.001,
          0.0015,
          i % 3 ? black : bronze,
          0,
          -a,
        );
      }
      box(-0.026, 0.018, -0.647, 0.064, 0.02, 0.019, black, 0.003);
      box(-0.042, 0.035, -0.647, 0.031, 0.02, 0.016, park, 0.002);
      box(-0.042, 0.054, -0.647, 0.003, 0.02, 0.01, black, 0.0005);
      for (const s of [-1, 1])
        box(
          -0.042 + s * 0.014,
          0.056,
          -0.647,
          0.003,
          0.032,
          0.012,
          black,
          0.001,
          0,
          0,
          -s * 0.17,
        );
      bolt = moveGroup();
      box(0.039, -0.012, -0.079, 0.011, 0.023, 0.043, steel, 0.002);
      rod(
        [0.038, -0.012, -0.078],
        [0.072, -0.012, -0.078],
        0.006,
        0.008,
        steel,
      );
      barrel(0.074, -0.012, -0.094, -0.061, 0.012, black);
    } else {
      loft(
        [
          [0.394, 0, -0.072, 0.019, 0.05],
          [0.215, 0, -0.064, 0.022, 0.053],
          [0.142, 0, -0.048, 0.021, 0.04],
          [0.106, 0, -0.034, 0.019, 0.028],
          [0.067, 0, -0.026, 0.024, 0.027, 0.78],
          [0.036, 0, -0.025, 0.025, 0.03, 0.76],
          [-0.021, 0, -0.026, 0.025, 0.031, 0.72],
          [-0.148, 0, -0.024, 0.025, 0.033, 0.71],
          [-0.187, 0, -0.022, 0.024, 0.032, 0.72],
          [-0.28, 0, -0.02, 0.022, 0.027, 0.72],
          [-0.417, 0, -0.017, 0.021, 0.024, 0.76],
          [-0.58, 0, -0.014, 0.018, 0.021, 0.8],
          [-0.605, 0, -0.012, 0.016, 0.019],
          [-0.609, 0, -0.012, 0, 0],
        ],
        walnut,
        28,
      );
      loft(
        [
          [-0.219, 0, 0.01, 0.021, 0.003],
          [-0.232, 0, 0.01, 0.021, 0.008],
          [-0.34, 0, 0.01, 0.021, 0.009],
          [-0.553, 0, 0.008, 0.017, 0.007],
          [-0.58, 0, 0.008, 0.016, 0.003],
        ],
        walnut,
      );
      for (const s of [-1, 1]) {
        box(s * 0.022, -0.02, -0.25, 0.003, 0.011, 0.086, grip, 0.001);
        box(s * 0.024, -0.006, -0.041, 0.004, 0.01, 0.205, black, 0.0015);
        for (let z of [-0.14, -0.126, -0.1, 0.023]) {
          rod(
            [s * 0.024, -0.014, z],
            [s * 0.026, -0.014, z],
            0.004,
            0.0036,
            rim,
            10,
          );
        }
      }
      barrel(0, 0.003, -0.11, -0.731, 0.014, steel, 0.0108);
      barrel(0, 0.003, -0.709, -0.735, 0.0124, black);
      for (let z of [-0.398, -0.544, -0.577]) {
        box(
          0,
          -0.009,
          z,
          z > -0.5 ? 0.045 : 0.041,
          z > -0.5 ? 0.059 : 0.052,
          0.017,
          black,
          0.007,
        );
        box(
          0,
          -0.009,
          z + 0.008,
          z > -0.5 ? 0.046 : 0.042,
          z > -0.5 ? 0.06 : 0.053,
          0.001,
          steel,
          0.0003,
        );
      }
      if (jp) {
        loft(
          [
            [-0.553, 0, -0.008, 0.018, 0.021],
            [-0.614, 0, -0.005, 0.017, 0.02],
            [-0.652, 0, -0.006, 0.016, 0.018],
          ],
          walnut,
        );
        box(0, -0.004, -0.641, 0.036, 0.041, 0.031, steel, 0.005);
        barrel(0, -0.026, -0.415, -0.678, 0.0029, steel);
        for (let s of [-1, 1])
          box(
            s * 0.011,
            0.037,
            -0.691,
            0.003,
            0.032,
            0.014,
            steel,
            0.001,
            0,
            0,
            -s * 0.21,
          );
      } else if (han) {
        box(0, -0.065, -0.076, 0.033, 0.04, 0.109, black, 0.006);
        for (let s of [-1, 1])
          box(s * 0.017, -0.066, -0.077, 0.002, 0.022, 0.071, steel, 0.001);
        barrel(0, 0.003, -0.219, -0.686, 0.0166, steel, 0.0126);
        box(0, -0.011, -0.6, 0.039, 0.053, 0.03, steel, 0.006);
        for (let z of [-0.59, -0.61])
          box(0, -0.011, z, 0.04, 0.054, 0.002, black, 0.001);
        box(0, 0.018, -0.691, 0.017, 0.01, 0.056, steel, 0.002);
      }
      // Raised tangent sight with an open notch and a thin front post.
      box(0, 0.02, -0.692, 0.015, 0.018, 0.039, black, 0.002);
      box(0, 0.037, -0.691, 0.0028, 0.021, 0.011, black, 0.00038);
      box(0, 0.047, -0.686, 0.0028, 0.001, 0.001, bronze);
      box(0, 0.016, -0.177, 0.031, 0.019, 0.096, black, 0.004);
      box(0, 0.029, -0.177, 0.024, 0.009, 0.079, steel, 0.0017, 0.064);
      for (let k = 0; k < 8; k++) {
        box(
          0,
          0.03335 + k * 0.00046,
          -0.154 - k * 0.007,
          0.008,
          0.00055,
          0.0012,
          rim,
        );
      }
      box(0, 0.036, -0.205, 0.032, 0.01, 0.013, steel, 0.0015);
      for (let i of [-1, 1]) {
        box(i * 0.009, 0.0435, -0.205, 0.011, 0.008, 0.009, black, 0.0012);
        box(i * 0.012, 0.046, -0.2, 0.004, 0.0006, 0.0006, rim);
        box(i * 0.011, 0.032, -0.186, 0.003, 0.008, 0.043, black, 0.0008);
      }
      if (jp) {
        for (let i of [-1, 1]) {
          box(i * 0.014, 0.033, -0.176, 0.005, 0.01, 0.089, steel, 0.001);
          box(i * 0.008, 0.042, -0.148, 0.01, 0.011, 0.012, black, 0.001);
        }
        box(0, 0.031, -0.193, 0.037, 0.009, 0.015, black, 0.002);
      } else if (han) {
        for (let i of [-1, 1]) {
          box(i * 0.014, 0.025, -0.177, 0.005, 0.022, 0.102, steel, 0.0015);
          for (let k = 0; k < 9; k++)
            box(
              i * 0.014,
              0.036,
              -0.143 - k * 0.009,
              0.005,
              0.001,
              0.0015,
              k % 2 ? rim : bronze,
            );
        }
        box(0, 0.037, -0.151, 0.034, 0.008, 0.018, steel, 0.002);
        box(0, 0.028, -0.195, 0.035, 0.004, 0.036, black, 0.001);
      }
      barrel(0, 0.008, -0.147, -0.098, 0.021, han ? rim : steel);
      barrel(0, 0.008, -0.147, -0.142, 0.0224, black);
      barrel(0, 0.008, -0.111, -0.108, 0.0215, rim);
      barrel(0, 0.008, -0.101, 0.066, 0.014, black);
      box(0, 0.001, -0.023, 0.041, 0.021, 0.17, steel, 0.0035);
      barrel(0, 0.008, 0.02, 0.062, 0.0215, steel);
      barrel(0, 0.008, 0.057, 0.061, 0.0222, rim);
      box(0, -0.057, -0.074, 0.038, 0.009, 0.126, steel, 0.0028);
      box(0, -0.062, 0.023, 0.016, 0.006, 0.052, black, 0.002);
      box(0, -0.079, 0.027, 0.013, 0.005, 0.038, black, 0.002);
      for (let i of [-1, 1])
        box(0, -0.069, 0.026 + i * 0.019, 0.011, 0.018, 0.005, steel, 0.002);
      box(0, -0.063, 0.023, 0.006, 0.021, 0.007, steel, 0.002, 0.22);
      for (let i of [-1, 1])
        box(i * 0.015, 0.007, -0.015, 0.006, 0.015, 0.148, steel, 0.0024);
      // Moving bolt, lift handle and lock lever.
      bolt = moveGroup();
      barrel(0, 0.01, 0.092, -0.108, 0.0135, rim);
      barrel(0, 0.01, 0.097, 0.069, 0.019, steel);
      barrel(0, 0.01, 0.097, 0.101, 0.016, black);
      barrel(0, 0.01, 0.101, 0.106, 0.012, steel);
      screw(0, 0.01, 0.107, 0.007, black);
      if (jp) {
        cover = moveGroup();
        barrel(0, 0.008, 0.062, -0.101, 0.0227, steel);
        parent = bolt;
        barrel(0, 0.01, 0.097, 0.115, 0.019, black);
        barrel(0, 0.01, 0.115, 0.116, 0.0167, steel);
        for (let k = 0; k < 32; k++) {
          const a = (k * pi) / 16;
          barrel(
            0.018 * Math.cos(a),
            0.01 + 0.018 * Math.sin(a),
            0.101,
            0.115,
            0.0018,
            steel,
            0.0018,
            8,
          );
        }
        ring(0, 0.01, 0.116, 0.012, 0.001, black);
        box(-0.007, 0.01, 0.117, 0.008, 0.002, 0.001, rim, 0.0003);
      } else if (han) {
        barrel(0, 0.01, 0.069, 0.103, 0.0196, rim);
        barrel(0, 0.01, 0.103, 0.11, 0.016, steel);
        box(0, 0.023, 0.108, 0.013, 0.019, 0.008, steel, 0.001);
        for (let i = 0; i < 4; i++)
          box(0, 0.019 + i * 0.004, 0.113, 0.012, 0.001, 0.001, black);
        box(-0.02, 0.016, 0.069, 0.032, 0.008, 0.014, rim, 0.002);
        screw(0, 0.01, 0.111, 0.005, black);
      } else {
        box(-0.008, 0.022, 0.098, 0.01, 0.022, 0.01, steel, 0.002, 0, 0, 0.45);
        box(-0.014, 0.03, 0.097, 0.017, 0.008, 0.012, black, 0.002);
      }
      rod([0.006, 0.009, 0.068], [0.071, -0.003, 0.078], 0.0088, 0.006, steel);
      rod([0.054, 0, 0.076], [0.071, -0.003, 0.078], 0.007, 0.009, rim);
      oval(0.073, -0.003, 0.078, 0.014, 0.014, 0.0145, han ? rim : steel);
      ring(0.073, -0.003, 0.078, 0.0138, 0.00056, black, 0, 0.18);
    }
    caseGroup = moveGroup();
    barrel(0, 0, 0.027, -0.026, 0.0054, bronze, 0.0045);
    barrel(0, 0, 0.023, 0.0275, 0.0062, bronze);
    barrel(0, 0, -0.026, -0.029, 0.0042, hole);
    clipGroup = moveGroup();
    if (mg) {
      box(0, 0.106, -0.071, 0.032, 0.171, 0.087, steel, 0.003);
      for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++)
          box(
            s * 0.016,
            0.116,
            -0.102 + i * 0.02,
            0.004,
            0.136,
            0.009,
            black,
            0.0018,
          );
        box(s * 0.015, 0.117, -0.03, 0.004, 0.147, 0.005, black, 0.001);
        box(s * 0.009, 0.114, -0.027, 0.003, 0.136, 0.004, black, 0.001);
      }
      box(0, 0.191, -0.071, 0.036, 0.007, 0.091, black, 0.0014);
      box(0, 0.187, -0.071, 0.034, 0.002, 0.09, rim, 0.0005);
      for (let i = 0; i < 4; i++)
        barrel(0, 0.077 + i * 0.028, -0.026, -0.025, 0.0026, hole, 0.0026, 10);
    } else {
      for (let i = 0; i < 5; i++) {
        barrel(0, i * 0.0106, 0.026, -0.022, 0.0053, bronze, 0.0042);
        barrel(0, i * 0.0106, -0.022, -0.037, 0.004, grip, 0.0005);
      }
      box(0, 0.021, 0.029, 0.014, 0.066, 0.006, han ? black : steel, 0.001);
      if (han)
        for (let side of [-1, 1])
          box(side * 0.0065, 0.021, 0.006, 0.001, 0.057, 0.044, steel, 0.0004);
    }
    parent = group;
    // Slung leather strap and the support hand.
    rod(
      [-0.012, -0.038, -0.399],
      [-0.023, -0.178, -0.083],
      0.007,
      0.009,
      grip,
      10,
    );
    ring(-0.011, -0.044, -0.391, 0.011, 0.0026, bronze, 0, pi / 2);
    function sleevePiece(start, end, wide, thin, yoke) {
      let v = new V(...start),
        t = new V(...end);
      const axis = new V().subVectors(t, v).normalize();
      const q = new T.Quaternion().setFromUnitVectors(new V(0, 0, 1), axis);
      const at = (k) => v.clone().lerp(t, k);
      rod(start, end, wide, thin, sleeve, 32);
      for (let i = 0; i < 8; i++) {
        let f = 0.14 + i * 0.099;
        let g = new T.TorusGeometry(
          T.MathUtils.lerp(wide, thin, f) - 0.003,
          0.003 + 0.002 * sin(i),
          8,
          32,
        );
        g.rotateX(sin(i * 6.8) * 0.11);
        g.rotateY(cos(i * 2.4) * 0.09);
        g.applyQuaternion(q);
        add(g, i === 7 ? cuff : sleeve, ...at(f).toArray());
      }
      rod(
        at(0.855).toArray(),
        at(1.011).toArray(),
        thin + 0.008,
        thin + 0.001,
        cuff,
        28,
      );
      for (let f of [0.873, 0.989]) {
        let geo = new T.TorusGeometry(
          thin + (1 - f) * 0.046 + 0.001,
          0.001,
          6,
          32,
        );
        geo.applyQuaternion(q);
        add(geo, stitch, ...at(f).toArray());
      }
      if (yoke)
        oval(
          ...at(0.94)
            .add(new V(0.014, 0.032, 0.019))
            .toArray(),
          0.008,
          0.008,
          0.008,
          bronze,
        );
    }
    function digit(points, r = 0.011) {
      for (let j = 0; j < points.length; j++) {
        const p = points[j],
          f = r * (1 - j * 0.064);
        oval(...p, f, f, f, j === 0 ? skin : finger);
        if (j > 0) rod(points[j - 1], p, f + r * 0.064, f, finger);
      }
    }
    sleevePiece(
      [-0.39, -0.296, -0.101],
      [-0.076, -0.085, -0.313],
      0.086,
      0.039,
      true,
    );
    rod([-0.103, -0.107, -0.297], [-0.033, -0.068, -0.335], 0.038, 0.034, skin);
    oval(
      -0.026,
      -0.062,
      -0.333,
      0.065,
      0.029,
      0.048,
      finger,
      0.03,
      -0.12,
      0.26,
    );
    for (let i = 0; i < 4; i++) {
      const z = -0.301 - i * 0.022;
      digit([
        [-0.013, -0.064, z],
        [0.022, -0.053, z],
        [0.033, -0.029, z],
        [0.029, -0.011 + i * 0.002, z],
      ]);
      oval(0.032, -0.007, z, 0.004, 0.008, 0.006, nail);
    }
    digit(
      [
        [-0.05, -0.059, -0.308],
        [-0.039, -0.038, -0.317],
        [-0.034, -0.01, -0.343],
        [-0.029, -0.005, -0.369],
      ],
      0.0156,
    );
    oval(-0.039, -0.001, -0.366, 0.005, 0.01, 0.014, nail, 0, 0.25, 0.32);
    // Dominant hand follows the bolt and moves above the receiver during a reload.
    hand = moveGroup();
    sleevePiece(
      [0.288, -0.206, 0.327],
      [0.071, -0.086, 0.138],
      0.082,
      0.042,
      false,
    );
    rod([0.086, -0.09, 0.151], [0.041, -0.047, 0.109], 0.037, 0.03, skin);
    oval(0.042, -0.048, 0.111, 0.03, 0.031, 0.031, skin);
    oval(0.039, -0.045, 0.097, 0.029, 0.049, 0.043, finger, -0.35, 0.16, -0.34);
    digit(
      [
        [0.036, -0.042, 0.124],
        [0.008, -0.015, 0.122],
        [-0.02, -0.02, 0.094],
        [-0.026, -0.031, 0.074],
      ],
      0.013,
    );
    oval(-0.034, -0.028, 0.078, 0.004, 0.008, 0.011, nail, 0, 0.32, -0.11);
    digit([
      [0.048, -0.039, 0.08],
      [0.04, -0.055, 0.049],
      [0.022, -0.069, 0.022],
      [0.002, -0.07, 0.021],
    ]);
    for (let i = 0; i < 3; i++)
      digit([
        [0.041, -0.058, 0.06 + i * 0.021],
        [0.02, -0.078, 0.05 + i * 0.021],
        [-0.006, -0.078, 0.05 + i * 0.021],
        [-0.023, -0.051, 0.05 + i * 0.021],
      ]);
    muzzle.position.set(0, 0.003, mg ? -0.752 : -0.736);
    group.add(muzzle);
  } else {
    vehicleUpdate = cockpit(key, {
      colors,
      root: group,
      select: (owner) => {
        parent = owner;
      },
      moveGroup,
      add,
      box,
      barrel,
      rod,
      screw,
      ring,
      oval,
      surface,
      steel,
      black,
      rim,
      bronze,
      hole,
      muzzle,
      muzzles,
      mats,
      maps,
    });
  }
  for (let [owner, layers] of pieces) {
    for (let [material, geometries] of layers) {
      let mesh = new T.Mesh(mergeGeometries(geometries), material);
      mesh.frustumCulled = false;
      owner.add(mesh);
      geometries.forEach((g) => g.dispose());
    }
  }
  pieces.clear();
  let age = 100,
    lastYaw = 0,
    lastPitch = 0,
    lagX = 0,
    lagY = 0,
    run = 0,
    step = 0,
    walk = 0,
    reloadTime = 0,
    shotIndex = 0;
  function update({
    dt,
    time,
    hero,
    fps,
    aim = 0,
    fire = false,
    move = false,
    sprint = false,
    yaw = 0,
    pitch = 0,
    reload = 0,
    driver = false,
    steer = 0,
    turret = 0,
    blocked = 0,
    reloadDuration = 0,
  }) {
    if (!fps || record) {
      group.visible = false;
      lastYaw = yaw;
      lastPitch = pitch;
      return;
    }
    if (!group.visible) {
      lastYaw = yaw;
      lastPitch = pitch;
      age = 100;
    }
    group.visible = true;
    let ads = sat(+aim || 0);
    dt = Math.min(0.12, dt);
    let delta = 1 - Math.exp(-dt * 11);
    lagX =
      lagX * (1 - delta) +
      T.MathUtils.clamp(yaw - lastYaw, -0.055, 0.055) * 0.38;
    lagY =
      lagY * (1 - delta) +
      T.MathUtils.clamp(pitch - lastPitch, -0.055, 0.055) * 0.38;
    lastYaw = yaw;
    lastPitch = pitch;
    walk += ((move ? 1 : 0) - walk) * delta;
    run += ((sprint && move ? 1 : 0) - run) * delta;
    step += dt * (8 + run * 4);
    age += dt;
    if (fire) {
      age = 0;
      shotIndex++;
    }
    let kick = Math.exp(-age * (vehicle ? 5 : 19));
    const reloading = Number(reload) || hero?.reload || 0;
    if (reloading > reloadTime || !reloading)
      reloadTime = reloading ? Math.max(reloading, reloadDuration) : 0;
    let progress = reloadTime ? 1 - reloading / reloadTime : 0;
    if (vehicle) {
      vehicleUpdate({
        driver,
        move,
        steer,
        turret,
        dt,
        time,
        yaw,
        kick,
        age,
        progress,
        reloading,
        ads,
      });
      return;
    }
    blocked = sat(blocked);
    ads *= 1 - blocked;
    const cycleAge = age * (han ? 0.89 : jp ? 0.96 : 1);
    if (mg) kick *= 0.43;

    const lower = gate(progress, 0, 0.19, 0.77, 1);
    const open = reloading
      ? gate(progress, 0.05, 0.21, 0.76, 0.93)
      : gate(cycleAge, 0.086, 0.17, 0.355, 0.437);
    const pulled = reloading
      ? gate(progress, 0.11, 0.237, 0.695, 0.858)
      : gate(cycleAge, 0.143, 0.243, 0.277, 0.39);
    const cycle = mg ? 0 : gate(cycleAge, 0.04, 0.158, 0.396, 0.51);
    const reach = reloading
      ? gate(progress, 0, 0.117, 0.926, 1)
      : gate(cycleAge, 0.034, 0.148, 0.43, 0.539);
    const feed = gate(progress, 0.215, 0.41, 0.632, 0.74);
    const rest = 1 - ads;
    const jog = run * rest;
    const stride = walk * rest;
    const sx = sin(step) * stride * 0.008 + sin(time * 1.68) * 0.0014 * rest,
      sy = sin(step * 2) * stride * 0.005 + sin(time * 2.32) * 0.0017 * rest;
    if (mg) {
      const lift = gate(progress, 0.195, 0.305, 0.58, 0.69);
      const reachMag = gate(progress, 0.055, 0.177, 0.699, 0.783);
      const out = gate(progress, 0.274, 0.413, 0.495, 0.617);
      const charge = gate(progress, 0.753, 0.816, 0.912, 0.97);
      const handle = gate(progress, 0.8, 0.875, 0.889, 0.938);
      clipGroup.visible = progress < 0.428 || progress > 0.486;
      clipGroup.position.set(0.49 * out, 0.154 * lift - 0.35 * out, 0.09 * out);
      clipGroup.rotation.z = -0.6 * out;
      hand.position.set(
        0.004 * reachMag + 0.545 * out + 0.036 * charge,
        0.169 * reachMag + 0.154 * lift - 0.325 * out + 0.043 * charge,
        -0.138 * reachMag + 0.09 * out - 0.161 * charge + 0.103 * handle,
      );
      hand.rotation.z = -0.34 * reachMag - 0.41 * out;
      bolt.position.z = 0.103 * handle + 0.018 * kick;
      caseGroup.visible = age > 0.009 && age < 0.162;
      if (caseGroup.visible) {
        const u = age - 0.009;
        caseGroup.position.set(
          0.005 + u * 0.61,
          -0.044 - u * 1.53 - 6 * u * u,
          -0.054 + 0.36 * u,
        );
        caseGroup.rotation.set(1 + u * 19, u * 35, shotIndex * 0.59 + u * 7);
      }
    } else {
      bolt.rotation.z = (jp ? 0.8 : han ? 1.02 : 0.9) * open;
      bolt.position.z = (han ? 0.089 : jp ? 0.094 : 0.081) * pulled;
      if (cover) cover.position.z = bolt.position.z;
      hand.position.set(
        0.031 * reach + 0.009 * feed,
        0.046 * reach +
          0.067 * open +
          (0.114 - 0.139 * ease((progress - 0.29) / 0.36)) * feed,
        0.078 * pulled - 0.197 * feed,
      );
      hand.rotation.z = 0.33 * reach - 0.48 * feed;
      clipGroup.visible = progress > 0.29 && progress < 0.685;
      clipGroup.position.set(
        0,
        0.145 - 0.139 * ease((progress - 0.29) / 0.36),
        -0.034,
      );
      caseGroup.visible = cycleAge >= 0.185 && cycleAge < 0.63;
      if (caseGroup.visible) {
        const u = cycleAge - 0.185;
        caseGroup.position.set(
          u * 2.31,
          0.032 + u * 1.18 - 4.6 * u * u,
          0.031 + u * 0.42,
        );
        caseGroup.rotation.set(3 + u * 26, u * 13, shotIndex * 0.59 + u * 19);
      }
    }
    group.position.set(
      (mg ? 0.042 : 0) * ads +
        0.162 * rest -
        0.076 * blocked -
        lagX * 0.215 * rest +
        sx -
        0.071 * lower -
        0.068 * jog,
      -0.0475 -
        (mg ? 0.0165 : 0) -
        0.098 * rest +
        sy -
        lagY * 0.16 * rest -
        0.055 * lower -
        0.036 * blocked -
        0.057 * jog +
        0.008 * kick,
      -0.367 + 0.047 * blocked - 0.048 * ads + kick * 0.047 - 0.016 * lower,
    );
    group.rotation.set(
      0.113 * rest +
        lagY * 0.29 * rest +
        0.094 * kick -
        0.076 * lower -
        0.61 * blocked -
        0.041 * cycle -
        0.089 * jog,
      0.178 * rest +
        lagX * 0.46 * rest -
        0.011 * kick +
        0.094 * lower +
        0.42 * blocked +
        0.334 * jog,
      -0.09 * rest +
        sx * 1.5 +
        0.039 * kick +
        (mg ? 0.57 : han ? 0.442 : jp ? 0.303 : 0.37) * lower -
        0.33 * blocked +
        0.123 * cycle +
        0.159 * jog,
      'YXZ',
    );
  }
  function dispose() {
    group.removeFromParent();
    group.traverse((o) => o.geometry?.dispose());
    mats.forEach((m) => m.dispose());
    Object.values(maps).forEach((t) => t.dispose());
  }
  return { group, update, muzzle, muzzles, dispose };
}
