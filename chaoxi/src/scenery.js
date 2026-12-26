import * as T from 'three';
import { gallery } from './details';
import {
  decorate,
  railPosts,
  railHeights,
  cartShaftLength,
  exhibitLocations,
  panelRows,
} from './obstacles.js';
import { clamp, dice } from './sim';
const pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos,
  V = T.Vector3,
  C = T.Color;
const ramp = (v, x, y) => {
  const a = clamp((v - x) / (y - x), 0, 1);
  return a * a * (3 - 2 * a);
};
const mix = (a, b, t) => a + (b - a) * t;

// Tiled fractal surface with a periodic border, so no seam is visible between repeats.
function roughness(ctx, n, r, level = 34) {
  const pixels = ctx.getImageData(0, 0, n, n),
    noise = new Float32Array(n * n);
  for (let f = 4; f < n; f *= 2) {
    const table = Float32Array.from({ length: f * f }, () => r() - 0.5),
      gain = level * (f < 24 ? 1 : 0.8);
    for (let y = 0; y < n; y++) {
      const q = (y * f) / n,
        j = q | 0,
        a = j * f,
        b = ((j + 1) % f) * f,
        v = q - j;
      for (let x = 0; x < n; x++) {
        const p = (x * f) / n,
          i = p | 0,
          k = (i + 1) % f,
          u = p - i;
        noise[y * n + x] +=
          gain *
          mix(
            mix(table[a + i], table[a + k], u),
            mix(table[b + i], table[b + k], u),
            v,
          );
      }
    }
  }
  for (let i = 0; i < noise.length; i++) {
    const d = noise[i] + (r() - 0.5) * level * 1.42;
    for (let j = 0; j < 3; j++) pixels.data[i * 4 + j] += d;
  }
  ctx.putImageData(pixels, 0, 0);
}
function canvasTexture(size, draw) {
  const el = document.createElement('canvas');
  el.width = el.height = size;
  const ctx = el.getContext('2d');
  draw(ctx, size);
  const t = new T.CanvasTexture(el);
  t.colorSpace = T.SRGBColorSpace;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

// The pane texture is shaded on its own so distant windows retain a readable recess
// even with a limited shadow map. Breaks are confined to individual panes.
function glassPane(ctx, n, r, cracked) {
  const g = ctx.createLinearGradient(0, 0, n * 0.4, n);
  g.addColorStop(0, '#252727');
  g.addColorStop(0.14, '#536065');
  g.addColorStop(0.38, '#333a3a');
  g.addColorStop(0.52, '#21211d');
  g.addColorStop(0.99, '#504438');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, n, n);
  ctx.fillStyle = '#14181395';
  for (let j = 0; j < 20; j++)
    ctx.fillRect((n * j) / 20, n * (0.31 + 0.12 * r()), n * 0.08, n * 0.32);
  for (let j = 0; j < 67; j++) {
    ctx.fillStyle = 'rgba(203,182,137,' + r() * 0.093 + ')';
    ctx.fillRect(n * r(), n * r(), 1 + 3 * r(), 8 + n * 0.57 * r());
  }
  const rim = ctx.createRadialGradient(
    n / 2,
    n * 0.39,
    0,
    n / 2,
    n * 0.5,
    0.61 * n,
  );
  rim.addColorStop(0, '#1f100b00');
  rim.addColorStop(0.57, '#1c120c14');
  rim.addColorStop(1, '#100c08e8');
  ctx.fillStyle = rim;
  ctx.fillRect(0, 0, n, n);
  if (cracked) {
    const x = n * (0.24 + r() * 0.52),
      y = n * (0.35 + r() * 0.41);
    for (let j = 0; j < 13; j++) {
      let a = (j * pi * 2) / 13,
        step = 3 + 13 * r();
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let t = 1; t <= 5; t++)
        ctx.lineTo(
          x + step * t * cos(a) + 5 * r(),
          y + step * t * sin(a) + 7 * r(),
        );
      ctx.strokeStyle = '#d1e6e5ad';
      ctx.lineWidth = 0.55 + r() ** 2 * 1.3;
      ctx.stroke();
    }
    ctx.beginPath();
    for (let i = 0; i < 37; i++) {
      const a = (i * pi * 2) / 37,
        l = n * (0.054 + 0.131 * r());
      ctx.lineTo(x + l * cos(a), y + l * sin(a));
    }
    ctx.closePath();
    ctx.strokeStyle = '#dfddd385';
    ctx.lineWidth = 1.18;
    ctx.stroke();
    ctx.fillStyle = '#0e0d0b';
    ctx.fill();
  }
  roughness(ctx, n, r, 9);
}
function charredPlaster(ctx, n, r) {
  // Exposed bricks, eroded mortar and smoke fingers around a blast wound.
  const a = n * 0.49,
    b = n * 0.69;
  const halo = ctx.createRadialGradient(a, b, n * 0.07, a, b, n * 0.44);
  halo.addColorStop(0, '#060606ee');
  halo.addColorStop(0.44, '#100d0cbd');
  halo.addColorStop(1, '#12090600');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, n, n);
  for (let i = 0; i < 55; i++) {
    const x = a + (r() - 0.5) * n * 0.51,
      y = b * (0.04 + r() * 0.86);
    const fade = ctx.createLinearGradient(x, y, x, b);
    fade.addColorStop(0, '#08060500');
    fade.addColorStop(0.86, '#100b072a');
    ctx.fillStyle = fade;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 7, b);
    ctx.lineTo(x + 23 * r(), b);
    ctx.closePath();
    ctx.fill();
  }
  for (let row = -5; row <= 5; row++)
    for (let col = -4; col <= 4; col++) {
      const i = col + 0.5 * (row % 2);
      if (i * i + row * row * 0.3 > 4 + 8 * r()) continue;
      const x = a + (i * n) / 13,
        y = b + (row * n) / 29;
      ctx.fillStyle = '#28231fe7';
      ctx.fillRect(x, y, n / 13, n / 29);
      ctx.fillStyle = ['#766350', '#564637', '#4d4238', '#695040'][
        Math.floor(r() * 4)
      ];
      ctx.fillRect(x + 1, y + 1, n / 13 - 2, n / 29 - 2);
      ctx.fillStyle = '#c3a7847d';
      ctx.fillRect(x + 1, y + 1, n / 13 - 2, 1.4);
    }
  for (let i = 0; i < 13; i++) {
    let x = a + (r() - 0.5) * n * 0.36,
      y = b + (r() - 0.5) * n * 0.27;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let j = 0; j < 12; j++) {
      x += (r() - 0.5) * 24;
      y -= 18 * r();
      ctx.lineTo(x, y);
    }
    ctx.lineWidth = 1 + 1.3 * r();
    ctx.strokeStyle = '#231d1aa1';
    ctx.stroke();
  }
  roughness(ctx, n, r, 27);
}
function mudScuff(ctx, n, r) {
  const a = 0.5 * n;
  for (let i = 0; i < 95; i++) {
    let t = 2 * pi * r(),
      d = a * 0.78 * r(),
      x = a + cos(t) * d,
      y = a + sin(t) * d;
    const rad = a * (0.042 + 0.13 * r());
    let g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    g.addColorStop(0, '#2117117b');
    g.addColorStop(1, '#39271900');
    ctx.fillStyle = g;
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < 180; i++) {
    let t = 2 * pi * r(),
      d = a * 0.96 * r();
    ctx.fillStyle = r() < 0.28 ? '#c3ac8c4a' : '#180d0b9b';
    ctx.fillRect(a + d * cos(t), a + d * sin(t), r() * 3, 0.5 + 2 * r());
  }
  roughness(ctx, n, r, 23);
}

function plaster(ctx, n, r) {
  ctx.fillStyle = '#6b6255';
  ctx.fillRect(0, 0, n, n);
  const w = n / 14,
    h = n / 34;
  for (let j = 0; j < 34; j++)
    for (let i = -1; i < 14; i++) {
      const x = i * w + ((j % 2) * w) / 2,
        y = j * h;
      ctx.fillStyle = ['#b29f88', '#ab9989', '#918479', '#a28a77', '#ab976f'][
        Math.floor(r() * 5)
      ];
      ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
    }
  ctx.fillStyle = '#e4dfd2';
  for (let i = 0; i < 2500; i++) {
    const x = r() * n,
      y = r() * n;
    if (y > n * (0.76 + 0.08 * sin(x * 0.045)) && r() < 0.85) continue;
    ctx.beginPath();
    ctx.arc(x, y, 3 + r() * 19, 0, pi * 2);
    ctx.fill();
  }
  const g = ctx.createLinearGradient(0, 0, 0, n);
  g.addColorStop(0, '#150f0baa');
  g.addColorStop(0.23, '#69543121');
  g.addColorStop(0.57, '#58422e00');
  g.addColorStop(1, '#261c19af');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, n, n);
  for (let i = 0; i < 70; i++) {
    const x = r() * n,
      y = r() * n,
      d = r() ** 3 * 17 + 2;
    const rad = ctx.createRadialGradient(x, y, 0, x, y, d);
    rad.addColorStop(0, '#231a12d9');
    rad.addColorStop(0.45, '#352e2a9a');
    rad.addColorStop(1, '#16131200');
    ctx.fillStyle = rad;
    ctx.fillRect(x - d, y - d, 2 * d, 2 * d);
  }
  for (let i = 0; i < 9; i++) {
    let x = n * r(),
      y = n * r();
    ctx.strokeStyle = '#30261fb0';
    ctx.lineWidth = 0.6 + r();
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let j = 0; j < 12; j++) {
      x += r() * 14 - 7;
      y += r() * 7;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  roughness(ctx, n, r, 29);
}
function masonry(ctx, n, r, tiled = false) {
  ctx.fillStyle = '#4c4c48';
  ctx.fillRect(0, 0, n, n);
  const w = n / (tiled ? 14 : 7),
    h = n / (tiled ? 8 : 18);
  for (let j = 0; j < Math.round(n / h); j++)
    for (let i = -1; i < Math.round(n / w); i++) {
      const x = (i + (tiled ? 0 : j % 2) * 0.5) * w,
        y = j * h;
      const g = tiled
        ? ctx.createLinearGradient(x, 0, x + w, 0)
        : ctx.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, '#777771');
      g.addColorStop(0.16, '#f6f6ec');
      g.addColorStop(0.87, '#bab8b3');
      g.addColorStop(1, '#686564');
      ctx.globalAlpha = 0.58 + r() * 0.42;
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w - 1.4, h - 1.6);
    }
  ctx.globalAlpha = 1;
  roughness(ctx, n, r, 29);
}
function surface(ctx, n, r, town, snow) {
  ctx.fillStyle = snow ? '#dfdfde' : town ? '#928675' : '#a39272';
  ctx.fillRect(0, 0, n, n);
  if (town) {
    let w = n / 10,
      h = n / 17;
    for (let j = 0; j < 17; j++)
      for (let i = -1; i < 10; i++) {
        let x = i * w + ((j % 2) * w) / 2,
          y = j * h;
        ctx.fillStyle = r() < 0.55 ? '#9b948a' : '#b2a997';
        ctx.fillRect(x, y, w - 1, h - 1);
        ctx.strokeStyle = '#6d655886';
        ctx.strokeRect(x + 0.7, y + 0.8, w - 1.5, h - 1.8);
      }
  }
  roughness(ctx, n, r, town ? 28 : 39);
  for (let i = 0; i < 6600; i++) {
    let x = r() * n,
      y = r() * n,
      h = 0.2 + r() ** 5 * 2.3,
      w = h * (1 + r());
    ctx.fillStyle = '#312b2466';
    ctx.fillRect(x + 1, y + 1, w, h);
    ctx.fillStyle = r() < 0.5 ? '#cabb9e88' : '#72664f94';
    ctx.fillRect(x, y, w, h);
  }
}
function vegetation(ctx, n, r, type, snow) {
  const grass = type === 'grass',
    pine = type === 'pine';
  const line = (x, y, X, Y, tone, w) => {
    ctx.strokeStyle = tone;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(X, Y);
    ctx.stroke();
  };
  if (grass) {
    for (let j = 0; j < 235; j++) {
      const b = n * (0.18 + r() * 0.64),
        a = (r() - 0.5) * n * 0.39,
        h = (0.07 + r() ** 1.6 * 0.87) * n;
      let g = ctx.createLinearGradient(b, n, b, n - h);
      g.addColorStop(0, '#3f3a20');
      g.addColorStop(0.46, r() < 0.6 ? '#a4a36a' : '#9c8f6c');
      g.addColorStop(1, snow ? '#dcded8' : '#e3d896');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(b, n);
      ctx.quadraticCurveTo(b + a * 0.27, n - h * 0.61, b + a, n - h);
      ctx.quadraticCurveTo(b + a * 0.28, n - h * 0.61, b + 2 + r() * 2, n);
      ctx.fill();
    }
  } else if (pine) {
    line(n * 0.5, n * 0.99, n * 0.5, n * 0.025, '#513925', n * 0.011);
    // Vary the fall of boughs and leave gaps between branch whorls.
    for (let i = 0; i < 92; i++) {
      let side = i % 2 ? 1 : -1,
        t = 1 - i / 92;
      let y = n * (0.033 + t * 0.76 + (r() - 0.5) * 0.039),
        d = (0.013 + 0.43 * t ** 0.73) * n * (0.38 + r() * 0.64) * side;
      let end = y + n * (0.009 + 0.105 * t * r());
      line(n / 2, y, n / 2 + d, end, '#514136', 0.5 + 1.8 * t);
      const base = snow ? '#c9c8b9' : r() < 0.6 ? '#556548' : '#6d7852';
      for (let k = 0; k < 35; k++) {
        let f = r(),
          x = n / 2 + d * f,
          Y = mix(y, end, f) + sin(f * pi) * 3;
        let height = (0.36 + r()) * (0.48 + t * 0.71) * n * 0.036;
        line(
          x,
          Y,
          x + side * (r() - 0.3) * 12,
          Y + height * 0.53,
          '#344431',
          1.5 + r() * 4,
        );
        line(
          x,
          Y,
          x + side * (r() - 0.3) * 12,
          Y - height,
          base,
          0.84 + r() * 3,
        );
      }
    }
  } else {
    for (let i = 0; i < 126; i++) {
      let a = r() * 2 * pi,
        l = r() ** 0.68 * n * 0.41,
        x = cos(a) * l + n / 2,
        y = sin(a) * l + n / 2;
      const shade = clamp((1 - y / n) * 0.7 + 0.07 + r() * 0.33, 0.11, 0.99);
      for (let j = 0; j < 48; j++) {
        let dx = x + (r() - 0.5) * n * 0.19,
          dy = y + (r() - 0.5) * n * 0.14;
        ctx.fillStyle =
          'hsl(' +
          (57 + 18 * r()) +
          ',' +
          (12 + 18 * r()) +
          '%,' +
          (18 + shade * 52 + r() * 13) +
          '%)';
        ctx.beginPath();
        ctx.ellipse(dx, dy, 2 + r() * 4, 1 + r() * 2, pi * r(), 0, pi * 2);
        ctx.fill();
      }
    }
  }
}

// A single indexed grid stores all distant landforms. Avoid one draw per island.
function ridges(c, map, r) {
  const pts = [],
    cols = [],
    uv = [],
    indices = [],
    shrubs = [];
  function grid(sx, sz, fn) {
    let base = pts.length / 3;
    for (let j = 0; j <= sz; j++)
      for (let i = 0; i <= sx; i++) {
        const [x, y, z, tone] = fn(i / sx, j / sz);
        pts.push(x, y, z);
        cols.push(tone.r, tone.g, tone.b);
        uv.push(x / 11, z / 11);
        if (i && j) {
          const k = base + j * (sx + 1) + i;
          indices.push(k - sx - 2, k - 1, k, k - sx - 2, k, k - sx - 1);
        }
      }
  }
  const snow = c.terrain === 'snow';
  const fbm = (x, z) =>
    sin(x * 0.13 + sin(z * 0.17)) * cos(z * 0.08) +
    sin(x * 0.355 - z * 0.22) * 0.27 +
    sin(x * 0.629 + z * 0.43) * 0.17 +
    cos(x * 1.33 + z * 0.8) * 0.07;
  if (map.sea) {
    for (let [cx, cz, w, d, h] of [
      [-72, -38, 23, 32, 13],
      [79, -4, 28, 37, 17],
      [19, -103, 58, 31, 24],
      [-95, 29, 34, 30, 18],
      [31, 102, 47, 20, 17],
      [100, -74, 47, 29, 13],
      [-38, -147, 64, 42, 31],
      [147, 31, 48, 49, 35],
      [-147, -40, 44, 50, 28],
      [-36, 153, 70, 57, 27],
    ]) {
      let f = 8 + r() * 20;
      grid(48, 42, (u, v) => {
        const X = 2 * u - 1,
          Z = 2 * v - 1,
          x = cx + X * w,
          z = cz + Z * d;
        const density = Math.max(0, 1 - X * X - Z * Z),
          q = fbm(x + f, z + f);
        const y =
          h * density * (0.63 + q * 0.33 + 0.07 * sin(z * 1.92 + x * 1.4)) -
          0.91;
        const col = new C(0x4e493f).lerp(new C(0x958c77), ramp(y, 0.07, 2));
        col.lerp(new C(0x4b552e), ramp(y, 2, 4));
        if (y > 2.7 && r() < 0.33) shrubs.push([x, y, z, 0.8 + r() * 2]);
        return [x, y, z, col.multiplyScalar(0.68 + 0.46 * r())];
      });
    }
  } else {
    grid(117, 117, (u, v) => {
      const x = (u - 0.5) * 328,
        z = (v - 0.5) * 328;
      const l = Math.max(Math.abs(x), Math.abs(z)),
        q = fbm(x * 0.66, z * 0.66),
        p = fbm(x * 0.24, z * 0.24);
      let h = ramp(l, 50, 99) * (map.hills ? 35 : map.town ? 10 : 19);
      let y =
        -0.17 + h * (0.8 + p * 0.57 + q * 0.24) + ramp(l, 52, 64) * r() * 1.25;
      if ((map.river && Math.abs(z) < 6) || (map.port && x > 29)) y = -3;
      let tone = new C(0x4a5134).lerp(new C(0x85806b), ramp(q, 0.22, 1.1));
      if (snow) tone.lerp(new C(0xe3e4e1), ramp(y, 1, 27));
      if (y >= -0.05 && l > 53 && l < 107 && r() < 0.23)
        shrubs.push([x, y, z, 4 + r() * 6]);
      return [x, y, z, tone.multiplyScalar(0.75 + r() * 0.32)];
    });
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return { g, shrubs };
}

export function scenery(scene, c, map, model, seaMesh) {
  decorate(map, c);
  const r = dice('env' + c.id),
    snow = c.terrain === 'snow',
    record = c.mode === 'record',
    town = map.town;
  const own = [],
    water = [],
    chunks = [],
    materials = new Set(),
    geos = new Set(),
    batches = new Map();
  const pi2 = pi * 2,
    pick = (values) => values[Math.floor(r() * values.length)];
  const sand = 0xc0ad86,
    black = 0x2c2c27,
    wood = 0x5e4530,
    steel = 0x504f45,
    clay = 0x955740;
  function tex(size, fn) {
    const t = canvasTexture(size, fn);
    own.push(t);
    return t;
  }
  function geo(g) {
    geos.add(g);
    return g;
  }
  const cube = geo(new T.BoxGeometry()),
    plane = geo(new T.PlaneGeometry()),
    trunk = geo(new T.CylinderGeometry(0.7, 1, 1, 7)),
    barrel = geo(new T.CylinderGeometry(1, 1, 1, 12)),
    strip = geo(new T.CylinderGeometry(1, 1, 1, 4));
  const stone = geo(new T.DodecahedronGeometry(1, 0)),
    slab = geo(new T.IcosahedronGeometry(1, 1));
  const pebble = geo(new T.OctahedronGeometry(1, 0)),
    trim = geo(new T.BoxGeometry());
  // Packed dirt, individual wall courses, tiled roofs and faded wood all share procedural grain.
  function material(params) {
    const m = new T.MeshStandardMaterial({ roughness: 0.93, ...params });
    materials.add(m);
    return m;
  }
  const grit = tex(256, (ctx, n) => {
    ctx.fillStyle = '#d5d1c9';
    ctx.fillRect(0, 0, n, n);
    roughness(ctx, n, r, 37);
  });
  const grain = material({ map: grit });
  const soil = material({
    map: grit,
    bumpMap: grit,
    bumpScale: 1.18,
    flatShading: true,
  });
  const roughStone = material({ map: grit, bumpMap: grit, bumpScale: 0.38 });
  const painted = (fn, size = 512) => {
    let t = tex(size, (ctx, n) => fn(ctx, n, r));
    return material({ map: t, bumpMap: t, bumpScale: 0.084 });
  };
  const wallM = !map.sea && !record ? painted(plaster) : grain;
  const blockM = !map.sea && !record ? painted(masonry) : grain;
  const hasHouses = map.blocks.some((o) => o.type === 'house');
  const glazing = hasHouses
    ? [false, true, true].map((cracked) =>
        material({
          map: tex(192, (ctx, n) => glassPane(ctx, n, r, cracked)),
          roughness: 0.34,
          metalness: 0.09,
        }),
      )
    : [];
  const charred = hasHouses
    ? material({
        map: tex(384, (ctx, n) => charredPlaster(ctx, n, r)),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      })
    : null;
  const mud =
    !record && !map.sea
      ? material({
          map: tex(256, (ctx, n) => mudScuff(ctx, n, r)),
          transparent: true,
          depthWrite: false,
          roughness: 0.58,
        })
      : null;
  const tileM =
    !map.sea && !record
      ? painted((ctx, n, r) => masonry(ctx, n, r, true), 256)
      : grain;
  const timber = painted((ctx, n) => {
    ctx.fillStyle = '#e7d5c1';
    ctx.fillRect(0, 0, n, n);
    for (let i = 0; i < 480; i++) {
      ctx.fillStyle = 'rgba(57,38,21,' + (0.045 + r() * 0.36) + ')';
      ctx.fillRect(n * r(), n * r() - n * 0.32, r() * 1.55, n * r());
    }
    roughness(ctx, n, r, 18);
  }, 256);
  const foliage = (kind, n) =>
    material({
      map: tex(n, (ctx, n) => vegetation(ctx, n, r, kind, snow)),
      alphaTest: 0.33,
      side: T.DoubleSide,
    });
  const pineM = foliage('pine', 384),
    leafM = foliage('leaf', 256),
    grassM = !map.sea && !record ? foliage('grass', 192) : null;
  const shadeMap = tex(128, (ctx, n) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, '#22160df9');
    g.addColorStop(0.41, '#291f13d0');
    g.addColorStop(0.72, '#35261455');
    g.addColorStop(1, '#362f2900');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, n, n);
  });
  const shadow = material({
    map: shadeMap,
    transparent: true,
    depthWrite: false,
    opacity: 0.67,
  });
  const dummy = new T.Object3D(),
    col = new C(),
    up = new V(0, 1, 0);
  function push(g, m, tone, variance = 1) {
    let name = g.id + ':' + m.id;
    if (!batches.has(name))
      batches.set(name, { g, m, transforms: [], colors: [] });
    const b = batches.get(name);
    dummy.updateMatrix();
    b.transforms.push(...dummy.matrix.elements);
    b.colors.push(...col.set(tone).multiplyScalar(variance).toArray());
  }
  function piece(g, x, y, z, w, h, d, tone, az = 0, m = grain, ay = 0, ax = 0) {
    dummy.position.set(x, y, z);
    dummy.scale.set(w, h, d);
    dummy.rotation.set(ax, ay, az, 'YXZ');
    if (g === cube && Math.min(w, h, d) < 0.151) g = trim;
    push(g, m, tone, 0.84 + r() * 0.24);
  }
  const box = (...p) => piece(cube, ...p);
  function rod(x, y, z, X, Y, Z, radius, tone, g = strip, m = grain) {
    let end = new V(X - x, Y - y, Z - z);
    dummy.position.set((x + X) / 2, (y + Y) / 2, (z + Z) / 2);
    dummy.scale.set(radius, end.length(), radius);
    dummy.quaternion.setFromUnitVectors(up, end.normalize());
    push(g, m, tone);
  }
  function dark(x, z, w, d, y = 0.018) {
    piece(plane, x, y, z, w, d, 1, 0xeee4da, 0, shadow, 0, -pi / 2);
  }
  const { g, shrubs } = ridges(c, map, r);
  const dest = new T.Mesh(
    g,
    new T.MeshStandardMaterial({
      map: grit,
      vertexColors: true,
      roughness: 1,
      side: T.DoubleSide,
    }),
  );
  dest.receiveShadow = true;
  scene.add(dest);
  function pine(x, y, z, h) {
    const shade = snow
      ? 0xe4e6e3
      : pick([0xb5b480, 0x929779, 0xb5be98, 0xb2b799]);
    let turn = r() * pi;
    for (let j = 0; j < 2; j++)
      piece(
        plane,
        x,
        y + h * 0.45,
        z,
        h * 0.69,
        h,
        1,
        shade,
        0,
        pineM,
        turn + (j * pi) / 2,
      );
  }
  function tree(x, z, s) {
    const h = s * (5 + r() * 3.6),
      y = 0;
    const dx = (r() - 0.5) * 0.29,
      dz = (r() - 0.5) * 0.29,
      angle = r() * pi;
    dark(x, z, s * 5, s * 4);
    if (snow || (map.hills && r() < 0.76)) {
      pine(x, 0, z, h * 1.23);
      rod(x, 0, z, x, h * 0.71, z, 0.203 * s, wood, trunk, timber);
      for (let i = 0; i < 12; i++) {
        const a = angle + i * 2.4,
          l = s * (1.31 - i * 0.079),
          H = h * (0.33 + i * 0.051);
        rod(
          x,
          H,
          z,
          x + l * cos(a),
          H - 0.16,
          z + l * sin(a),
          0.047 * s,
          wood,
          trunk,
          timber,
        );
        piece(
          plane,
          x + l * 0.8 * cos(a),
          H + 0.047,
          z + l * 0.8 * sin(a),
          l * 1.45,
          l * 0.66,
          1,
          snow ? 0xccccbb : 0x788454,
          0,
          leafM,
          -a,
          pi * 0.31,
        );
      }
      return;
    }
    const bare = town && r() < 0.28;
    rod(x, 0, z, x + dx, h * 0.69, z + dz, 0.22 * s, wood, trunk, timber);
    for (let j = 0; j < 7; j++) {
      const a = angle + j * 2.4,
        L = (1.45 + r()) * s * (1 - j * 0.067),
        X = x + dx + L * cos(a),
        Z = z + dz + L * sin(a),
        Y = h * (0.54 + 0.06 * j) + r() * 0.23;
      const Y0 = h * (0.26 + 0.062 * j);
      rod(x + dx * 0.5, Y0, z + dz * 0.5, X, Y, Z, 0.077 * s, wood, trunk);
      for (let k of [-1, 1])
        rod(
          X - 0.29 * cos(a),
          Y - 0.43,
          Z - 0.29 * sin(a),
          X + 0.33 * cos(a + k),
          Y + 0.55,
          Z + 0.33 * sin(a + k),
          0.03 * s,
          wood,
          trunk,
        );
      if (bare) continue;
      let D = s * (2.85 + r()),
        color = pick([0xbfc09a, 0xb3bb80, 0xaca06e, 0x88865e, 0xd4c481]);
      for (let p = 0; p < 3; p++)
        piece(
          plane,
          X,
          Y + 0.18,
          Z,
          D,
          D * 0.81,
          1,
          color,
          0,
          leafM,
          a + p * 1.1,
          p === 2 ? pi * 0.39 : -0.23,
        );
    }
  }
  for (let [x, y, z, h] of shrubs) pine(x, y, z, h);
  let cliffM;
  const cliffs = [];
  function escarpment(seed) {
    // Identical face-edge samples leave no seams where the ridged strata meet.
    const g = geo(new T.BoxGeometry(1, 1, 1, 4, 5, 4)),
      p = g.attributes.position;
    const colors = [];
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i),
        b = p.getZ(i),
        t = p.getY(i) + 0.5;
      const n =
        sin(17 * a + 7 * b + 11 * t + seed) * cos(23 * b + 21 * t + seed);
      const fissure = sin(t * 25 + b * 2.1 + a * 3 + seed);
      const taper =
        0.99 - 0.14 * t - 0.17 * t ** 4 + 0.039 * n + 0.04 * fissure;
      const ledge = cos(4 * b + 6 * a + seed);
      const y = t * (0.92 + 0.066 * n + 0.087 * ledge) - 0.042;
      p.setXYZ(
        i,
        a * taper + 0.06 * b * n * t,
        y,
        b * taper - 0.05 * t * n * a,
      );
      const wash = new C(0x675e51).lerp(new C(0xe9e6d9), ramp(y, -0.06, 0.33));
      if (snow) wash.lerp(new C(0xffffff), ramp(y, 0.53, 0.8));
      wash.multiplyScalar(0.87 + 0.23 * fissure + 0.21 * n);
      colors.push(wash.r, wash.g, wash.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }
  function rockfield(x, z, w, h, d) {
    if (!cliffM) {
      const strata = tex(384, (ctx, n) => {
        ctx.fillStyle = '#d8d0bf';
        ctx.fillRect(0, 0, n, n);
        for (let j = 0; j < 300; j++) {
          let x = n * r(),
            y = n * r(),
            len = 8 + r() ** 3 * 110;
          ctx.strokeStyle = 'rgba(74,58,41,' + (0.08 + r() ** 3 * 0.49) + ')';
          ctx.lineWidth = 0.5 + 4 * r() ** 3;
          ctx.beginPath();
          ctx.moveTo(x, y);
          for (let k = 0; k < 6; k++)
            ctx.lineTo((x += len / 6), (y += r() * 7 - 4.6));
          ctx.stroke();
        }
        roughness(ctx, n, r, 43);
      });
      cliffM = material({
        map: strata,
        bumpMap: strata,
        bumpScale: 0.245,
        flatShading: true,
        vertexColors: true,
      });
      for (let i = 0; i < 3; i++) cliffs.push(escarpment(i * 1.9));
    }
    const tone = snow ? 0xd4d6d8 : pick([0x9f927e, 0xaea48f, 0x918b80]);
    dark(x, z, w * 1.49, d * 1.6);
    piece(pick(cliffs), x, 0, z, w, h, d, tone, 0, cliffM);
    for (let side of [-1, 1]) {
      for (let j = -1; j <= 1; j++) {
        const W = 0.191 + r() * 0.17,
          D = 0.238 + r() * 0.064;
        piece(
          pick(cliffs),
          x + w * side * (0.5 - W * 0.5),
          0,
          z + d * 0.324 * j,
          W * w,
          h * (0.37 + r() * 0.44),
          D * d,
          tone,
          0,
          cliffM,
        );
        for (let k = 0; k < 6; k++) {
          const X = x + side * (w * 0.5 + 0.84 * r()),
            Z = z + d * (j * 0.31 + (r() - 0.5) * 0.29);
          const size = 0.086 + 0.104 * r();
          piece(
            pebble,
            X,
            0.031,
            Z,
            size,
            size * 0.73,
            size * 1.23,
            tone,
            r() - 0.5,
            soil,
            pi * r(),
          );
          if (r() > 0.31) continue;
          const L = 0.33 + 0.54 * r();
          for (let k = 0; k < 3; k++)
            piece(
              plane,
              X,
              L * 0.33 - 0.045,
              Z,
              1.38 * L,
              0.82 * L,
              1,
              snow ? 0xc7c3a9 : 0x9d9959,
              0,
              grassM,
              k * 1.03 + X,
            );
        }
        const a = 0.38 + r() * 0.34;
        piece(
          stone,
          x + w * (r() - 0.5) * 0.89,
          0.03,
          z + side * (d * 0.5 - a),
          a,
          0.36 + r() * h * 0.21,
          a,
          tone,
          0,
          soil,
          pi * r(),
        );
      }
    }
    if (snow)
      piece(
        pick(cliffs),
        x,
        h * 0.48,
        z,
        w * 0.77,
        h * 0.43,
        d * 0.76,
        0xe8eef1,
        0,
        cliffM,
      );
    tree(x - w * 0.37, z - d * 0.35, 1.32);
    tree(x + w * 0.41, z + d * 0.32, 0.95);
  }
  function buildIsland() {
    // The low lighthouse sits on a breakwater outside the ship movement rectangle.
    const X = 56,
      Z = -46;
    for (let i = 0; i < 76; i++) {
      let x = X + 12 * r(),
        z = Z + 12 * (r() - 0.5);
      piece(
        stone,
        x,
        -0.43,
        z,
        2.45,
        1.85 + r(),
        2.7,
        0x655e4f,
        r() - 0.5,
        soil,
        r() * pi,
      );
    }
    piece(barrel, X, 1.72, Z, 3.15, 0.91, 3.15, 0x94887c, 0, grain);
    piece(trunk, X, 5.83, Z, 1.97, 8.18, 1.97, 0xd2cbbb, 0, grain);
    for (let [y, h, w, tone] of [
      [10, 0.42, 1.8, black],
      [10.8, 1.29, 1.21, 0xffe6a9],
      [11.45, 0.19, 1.42, black],
      [11.68, 0.47, 1.15, clay],
    ])
      piece(barrel, X, y, Z, w, h, w, tone);
    for (let i = 0; i < 8; i++) {
      const a = (i * pi) / 4,
        x = X + cos(a) * 1.23,
        z = Z + sin(a) * 1.23;
      rod(x, 9.9, z, x, 11.54, z, 0.075, black);
    }
    for (let y of [3.7, 6.8, 8]) box(X - 1.4, y, Z, 0.8, 0.62, 0.37, black);
    for (let i = 0; i < 16; i++) {
      const angle = (i * pi) / 8,
        x = X + cos(angle) * 1.81,
        z = Z + sin(angle) * 1.81;
      rod(x, 10, z, x, 10.96, z, 0.034, black);
      rod(
        x,
        10.93,
        z,
        X + cos(angle + pi / 8) * 1.81,
        10.93,
        Z + sin(angle + pi / 8) * 1.81,
        0.037,
        black,
      );
    }
    rod(X, 11.74, Z, X, 13.88, Z, 0.056, steel);
    box(X + 5.28, 3.6, Z, 5.62, 3.88, 4.57, 0xbdb6a1);
    for (let k of [-1, 1]) {
      box(X + 5.28 + k * 1.58, 5.95, Z, 3.48, 0.23, 5.34, clay, -k * 0.29);
      box(X + 5.28 + k * 1.48, 3.76, Z + 2.31, 0.95, 1.61, 0.23, black);
    }
    for (let sign of [-1, 1])
      for (let i = 0; i < 120; i++) {
        const x = sign * (56 + 12 * r()),
          z = (r() - 0.5) * 116;
        if (r() < 0.57) continue;
        const S = 0.65 + r() ** 2 * 2.7;
        piece(
          stone,
          x,
          -0.23,
          z,
          S * 1.8,
          S * 0.76,
          S * 1.27,
          0x756b55,
          r() - 0.5,
          soil,
          pi * r(),
        );
      }
  }

  const lamp = geo(new T.SphereGeometry(1, 14, 8));
  const signs = [];
  function signM() {
    if (!signs.length)
      for (const letters of ['同興商號', '德安藥舖', '米行', '茶莊']) {
        const t = tex(256, (ctx, n) => {
          ctx.fillStyle = '#442f22';
          ctx.fillRect(0, 0, n, n);
          ctx.strokeStyle = '#b49254';
          ctx.lineWidth = 5;
          ctx.strokeRect(4, 17, n - 8, n - 34);
          ctx.fillStyle = '#dbba73';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = 'bold 46px KaiTi,SimSun,serif';
          ctx.save();
          ctx.scale(1, 3.69);
          Array.from(letters).forEach((ch, i) => {
            const x =
              n * 0.5 +
              (i - (letters.length - 1) / 2) * (letters.length > 2 ? 55 : 81);
            ctx.fillText(ch, x, n / 7.38, 51);
          });
          ctx.restore();
          for (let i = 0; i < 200; i++) {
            ctx.fillStyle = 'rgba(58,37,20,' + r() * 0.53 + ')';
            ctx.fillRect(n * r(), n * r(), 2 + 43 * r(), 0.5 + 3 * r());
          }
          roughness(ctx, n, r, 12);
        });
        signs.push(material({ map: t }));
      }
    return pick(signs);
  }
  function windowPane(x, y, z, w, h, alongX, lit) {
    const W = alongX ? w : 0.15,
      D = alongX ? 0.15 : w;
    box(x, y, z, W + 0.08, h + 0.16, D + 0.08, 0x38291d);

    const glass = lit ? grain : glazing[r() < 0.143 ? (r() < 0.5 ? 1 : 2) : 0];
    if (alongX) {
      box(
        x,
        y,
        z,
        w - 0.1,
        h - 0.14,
        0.255,
        lit ? 0x927349 : 0xd7dcdc,
        0,
        glass,
      );
      for (let k of [-1, 1]) {
        box(x + k * w * 0.44, y, z, 0.065, h, 0.31, wood);
        box(x, y + k * h * 0.4, z, w, 0.08, 0.31, wood);
      }
      box(x, y, z, 0.064, h, 0.3, wood);
      box(x, y + 0.21 * h, z, w, 0.065, 0.3, wood);
      box(x, y - 0.55 * h, z, w + 0.23, 0.12, 0.49, 0x867966);
    } else {
      box(
        x,
        y,
        z,
        0.26,
        h - 0.14,
        w - 0.1,
        lit ? 0xb48d5c : 0xe1dbd2,
        0,
        glass,
      );
      for (let k of [-1, 1]) box(x, y, z + k * w * 0.46, 0.31, h, 0.068, wood);
      box(x, y, z, 0.31, h, 0.062, wood);
      box(x, y + 0.26 * h, z, 0.31, 0.07, w, wood);
      box(x, y - 0.55 * h, z, 0.44, 0.11, w + 0.14, 0x928579);
    }
  }
  function house(o) {
    let { x, z, w, d, h } = o;
    w -= 0.44;
    d -= 0.46;
    const ruin = town && r() < 0.27,
      flat = town && r() < 0.35,
      tall = h >= 6,
      face = -Math.sign(x),
      X = x + (face * w) / 2;
    const walls = pick([0xcbc2aa, 0xc5ac89, 0xc9c1b2, 0xadac9f, 0xb9a795]),
      base = pick([0x87776a, 0x887969, 0x796d61]);
    dark(x, z, w * 1.82, d * 1.92);
    box(x, h * 0.49, z, w, h * 0.98, d, walls, 0, wallM);
    box(x, 0.36, z, w + 0.16, 0.72, d + 0.12, base, 0, blockM);
    if (ruin || r() < 0.24) {
      const offset = (r() - 0.5) * w * 0.43;
      const span = Math.min(h, 5.3);
      for (let side of [-1, 1]) {
        piece(
          plane,
          x + offset,
          span * 0.5,
          z + side * (d * 0.5 + 0.014),
          span,
          span,
          1,
          0xf3e7de,
          0,
          charred,
          side > 0 ? 0 : pi,
        );
      }
      piece(
        plane,
        X + face * 0.015,
        span * 0.5,
        z + d * 0.18,
        span * 0.66,
        span,
        1,
        0xecdcd6,
        0,
        charred,
        (face * pi) / 2,
      );
    }
    const spacing = w / 5;
    for (let side of [-1, 1]) {
      const Z = z + (side * d) / 2;
      for (let j = -2; j < 3; j++) {
        const A = x + j * spacing;
        if (r() < 0.13) continue;
        windowPane(
          A,
          1.93,
          Z,
          Math.min(1.45, spacing * 0.71),
          1.78,
          true,
          r() < 0.15,
        );
        if (tall)
          windowPane(A, h - 1.91, Z, spacing * 0.61, 1.57, true, r() < 0.14);
        if (r() < 0.23)
          box(
            A,
            1.84,
            Z + side * 0.21,
            spacing * 0.92,
            0.17,
            0.075,
            wood,
            r() - 0.5,
            timber,
          );
      }
      box(X - face * 0.04, h / 2, Z, 0.29, h, 0.24, wood, 0, timber);
      box(x, h - 0.26, Z, w + 0.42, 0.22, 0.36, 0x645039, 0, timber);
      for (let a of [-1, 1])
        box(
          x + a * w * 0.49,
          h * 0.5,
          Z,
          0.27,
          h,
          0.31,
          flat ? 0xb8a78c : wood,
        );
      if (tall) box(x, 3.48, Z, w + 0.11, 0.23, 0.43, 0x938572);
    }
    for (let j of [-2, -1, 1, 2]) {
      windowPane(X, 1.89, z + j * d * 0.194, 1.23, 1.87, false, r() < 0.21);
      if (tall)
        windowPane(
          X,
          h - 1.85,
          z + j * d * 0.19,
          1.14,
          1.57,
          false,
          r() < 0.14,
        );
    }
    box(X, 1.29, z, 0.37, 2.63, 1.58, 0x3e2c20, 0, timber);
    for (let side of [-1, 1]) {
      const Z = z + side * 0.395;
      for (let [y, H] of [
        [0.64, 0.61],
        [1.84, 1.18],
      ]) {
        box(X + face * 0.19, y, Z, 0.08, H, 0.56, 0x735338, 0, timber);
        box(X + face * 0.22, y, Z, 0.061, H - 0.084, 0.48, 0x513722, 0, timber);
      }
      box(
        X + face * 0.25,
        1.17,
        z + side * 0.156,
        0.066,
        0.253,
        0.167,
        0xa38451,
      );
      piece(
        barrel,
        X + face * 0.31,
        1.13,
        z + side * 0.156,
        0.058,
        0.082,
        0.058,
        0xb29669,
        pi * 0.5,
      );
    }
    for (let k of [-1, 1]) {
      box(
        X + face * 0.13,
        1.44,
        z + k * 0.86,
        0.32,
        2.94,
        0.16,
        wood,
        0,
        timber,
      );
      box(X + face * 0.18, 1.29, z + k * 0.13, 0.07, 2.49, 0.06, black);
    }
    box(X + face * 0.34, 0.15, z, 0.76, 0.31, 2.05, base);
    box(X + face * 0.69, 0.075, z, 0.49, 0.16, 2.29, base);
    if (town) {
      box(X + face * 0.162, 2.95, z, 0.29, 0.916, 3.73, 0x46321e, 0, timber);
      piece(
        plane,
        X + face * 0.32,
        2.95,
        z,
        3.6,
        0.8,
        1,
        0xffffff,
        0,
        signM(),
        (face * pi) / 2,
      );
      box(
        X + face * 0.53,
        3.57,
        z,
        1.6,
        0.15,
        d * 0.89,
        0x484134,
        face * -0.18,
        tileM,
      );
      for (let a of [-1, 1]) {
        box(
          X + face * 0.19,
          1.7,
          z + a * 2.88,
          0.11,
          3.42,
          0.11,
          wood,
          0,
          timber,
        );
        if (r() < 0.6) {
          box(X + face * 0.81, 3.35, z + a * 1.62, 0.046, 0.34, 0.046, wood);
          for (let side of [-1, 1]) {
            piece(
              barrel,
              X + face * 0.81,
              2.93 + side * 0.327,
              z + a * 1.62,
              0.137,
              0.088,
              0.137,
              0xc49962,
            );
          }
          piece(
            lamp,
            X + face * 0.81,
            2.93,
            z + a * 1.62,
            0.26,
            0.369,
            0.26,
            0x993621,
          );
          for (let i = -1; i < 2; i++)
            rod(
              X + face * 0.81,
              2.57,
              z + a * 1.62,
              X + face * 0.83,
              2.32,
              z + a * 1.62 + i * 0.06,
              0.023,
              0xbd8943,
            );
        }
      }
    }
    const ridge = 1.48 + (w - 7) * 0.115;
    if (flat || ruin) {
      box(x, h - 0.04, z, w + 0.39, 0.33, d + 0.42, 0x8b8272, 0, blockM);
      for (let k of [-1, 1]) {
        for (let j = 0; j < 8; j++) {
          let H = ruin ? r() ** 2 * 1.5 : 0.77;
          box(
            x - w / 2 + ((j + 0.5) * w) / 8,
            h + H / 2,
            z + k * d * 0.48,
            w / 8,
            H,
            0.34,
            base,
            0,
            blockM,
          );
          box(
            x + k * w * 0.48,
            h + H / 2,
            z - d / 2 + ((j + 0.5) * d) / 8,
            0.37,
            H,
            d / 8,
            base,
            0,
            blockM,
          );
        }
      }
      if (ruin) {
        for (let i = 0; i < 19; i++)
          box(
            x + (r() - 0.5) * w * 0.81,
            h + r() * 0.73,
            z + (r() - 0.5) * d * 0.75,
            0.22,
            r() * 3.42,
            0.21,
            0x2c2118,
            r() - 0.5,
            timber,
          );
      }
    } else {
      const angle = Math.atan2(ridge, w * 0.5 + 0.53);
      box(x, h + 0.31, z, w * 0.51, 1.15, d - 0.22, walls, 0, wallM);
      for (let k of [-1, 1]) {
        let a = -k * angle,
          span = (w * 0.5 + 0.53) / cos(a);
        const tint = snow ? 0xc9cbd0 : pick([0x4f5353, 0x5a5955, 0x545050]);
        box(
          x + k * (w * 0.25 + 0.265),
          h + ridge * 0.5,
          z,
          span,
          0.23,
          d + 1.4,
          tint,
          a,
          tileM,
        );
        box(
          x + k * (w * 0.5 + 0.47),
          h + 0.04,
          z,
          0.31,
          0.24,
          d + 1.46,
          tint,
          a,
          tileM,
        );
        for (let edge of [-1, 1]) {
          box(
            x + k * (w * 0.25 + 0.265),
            h + ridge * 0.5 + 0.12,
            z + edge * (d * 0.5 + 0.52),
            span + 0.08,
            0.25,
            0.25,
            0x434540,
            a,
          );
          box(
            x + k * (w * 0.5 + 0.39),
            h + 0.23,
            z + edge * (d * 0.5 + 0.52),
            0.97,
            0.22,
            0.21,
            0x3d403c,
            k * 0.18,
          );
        }
        for (let i = 0; i < 12; i++)
          box(
            x + k * (w * 0.5 + 0.12),
            h - 0.21,
            z - d / 2 + ((i + 0.35) * d) / 12,
            0.69,
            0.18,
            0.12,
            wood,
            a,
            timber,
          );
      }
      box(x, h + ridge + 0.11, z, 0.37, 0.33, d + 1.77, 0x53534d, 0, tileM);
    }
    if (r() < 0.45)
      box(
        x + w * 0.19,
        h + 0.96,
        z + d * 0.22,
        0.66,
        3.2,
        0.66,
        0x8c6150,
        0,
        blockM,
      );
  }
  let bag, sacking;
  function defenses(x, z) {
    if (!bag) {
      // A soft rectangular sack flattens where it contacts the layer below.
      bag = geo(new T.SphereGeometry(1, 12, 6));
      const v = bag.attributes.position;
      const square = (x) => Math.sign(x) * Math.abs(x) ** 0.56;
      for (let i = 0; i < v.count; i++) {
        const x = square(v.getX(i)),
          y = square(v.getY(i)),
          z = square(v.getZ(i));
        const wrinkles =
          0.041 * cos(27 * x + 6 * z) + 0.027 * sin(20 * y + 10 * x);
        v.setXYZ(
          i,
          x * (0.99 + 0.04 * z),
          y * (1 - 0.18 * z ** 4) + wrinkles,
          z * (1 + wrinkles),
        );
      }
      bag.computeVertexNormals();
      const burlap = tex(256, (ctx, n) => {
        const g = ctx.createLinearGradient(0, 0, 0, n);
        g.addColorStop(0, '#b6a47e');
        g.addColorStop(0.33, '#e1d4b3');
        g.addColorStop(0.51, '#e4dac2');
        g.addColorStop(1, '#64523d');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, n, n);
        for (let j = 0; j < n; j += 3) {
          ctx.fillStyle = '#593f273a';
          ctx.fillRect(j, 0, 1, n);
          ctx.fillRect(0, j, n, 1);
        }
        ctx.fillStyle = '#948265';
        ctx.fillRect(0, n * 0.5 - 2, n, 4);
        for (let i = 0; i < n; i += 5) {
          ctx.fillStyle = '#533f2f';
          ctx.fillRect(i, n * 0.5 - 1, 3, 1.5);
        }
        roughness(ctx, n, r, 22);
      });
      sacking = material({ map: burlap, bumpMap: burlap, bumpScale: 0.13 });
    }
    dark(x, z, 6.1, 2.6);
    for (let j = 0; j < 3; j++)
      for (let i = -2; i <= 2; i++) {
        const X = x + i * 0.718 + (j % 2) * 0.069;
        piece(
          bag,
          X,
          0.154 + 0.286 * j,
          z + (r() - 0.5) * 0.078,
          0.423,
          0.181,
          0.53,
          pick([0xaa9872, 0x8b805f, 0xb8a47e]),
          (r() - 0.5) * 0.13,
          sacking,
          (r() - 0.5) * 0.178,
        );
      }
    const S = Math.sign(x),
      X = x + S * 1.39;
    for (let j = 0; j < 2; j++) {
      const Z = z + (j ? -0.89 : 0.89);
      box(X, 0.345, Z, 0.95, 0.67, 0.57, 0x89724d, 0, timber);
      for (let a of [-1, 1]) {
        box(X, 0.34 + a * 0.27, Z, 0.99, 0.072, 0.6, 0x5e4730, 0, timber);
        box(X, 0.366, Z + a * 0.292, 0.26, 0.069, 0.067, 0x463c2e);
        box(X + a * 0.48, 0.336, Z, 0.067, 0.072, 0.18, 0x443429);
      }
      for (let k of [-1, 1])
        box(X + k * 0.29, 0.344, Z, 0.066, 0.7, 0.61, 0x4d4939);
    }
  }
  function lines() {
    // Small ceramic insulators, three conductors, and catenary sag.
    for (const { kind, j, x: X, z: Z, h: H } of map.blocks) {
      if (kind !== 'pole') continue;
      let end = X + sin(j * 1.42) * 0.26;
      rod(X, 0, Z, end, H, Z, 0.127, wood, trunk, timber);
      box(end, H - 0.48, Z, 2.13, 0.116, 0.142, wood, 0, timber);
      for (let offset of [-0.92, 0.49, 0.92]) {
        piece(barrel, end + offset, H - 0.32, Z, 0.065, 0.23, 0.065, 0xddd4b6);
        if (j < 3) {
          for (let k = 0; k < 9; k++) {
            const point = (t) => [
              mix(end, X + sin((j + 1) * 1.42) * 0.26, t) + offset,
              mix(H, 6.5 + sin(j + 3) * 0.19, t) - 0.25 - sin(t * pi) * 0.59,
              Z + 18 * t,
            ];
            rod(...point(k / 9), ...point((k + 1) / 9), 0.017, 0x232320);
          }
        }
      }
    }
  }
  function bridge() {
    box(0, 0.037, 0, 11.1, 0.173, 10.48, 0x998c7d, 0, blockM);
    for (let i = -5; i <= 5; i++)
      for (let j = -5; j <= 5; j++) {
        box(
          i * 0.99,
          0.119,
          j * 0.944,
          0.979,
          0.032,
          0.935,
          pick([0xb3a895, 0xa49b8b, 0x968a76, 0x938977]),
          0,
          roughStone,
        );
      }
    for (let { x, kind } of map.blocks) {
      if (kind !== 'rail') continue;
      const sign = Math.sign(x);
      for (let h of railHeights) box(x, h, 0, 0.24, 0.17, 11.47, 0xbbb49e);
      for (let z of railPosts) {
        box(x, 0.61, z, 0.32, 1.17, 0.32, 0xbcb099, 0, roughStone);
        box(x, 0.22, z, 0.44, 0.22, 0.44, 0x928471, 0, roughStone);
        box(x, 1.116, z, 0.38, 0.071, 0.38, 0x9d927c, 0, roughStone);
        box(x - sign * 0.161, 0.692, z, 0.018, 0.59, 0.17, 0x8d836d);
        box(x - sign * 0.17, 0.674, z, 0.021, 0.52, 0.109, 0xb5a793);
        box(x, 1.24, z, 0.42, 0.17, 0.42, 0xbcb099);
        piece(slab, x, 1.41, z, 0.176, 0.184, 0.178, 0xc5b99a);
      }
      for (let j of [-1, 1])
        for (let i = 0; i < 9; i++) {
          const x = j * (10.49 + i * 10);
          box(x, -0.21, sign * 4.68, 10.05, 1.03, 0.48, 0x776a54, 0, blockM);
          box(x, 0.324, sign * 4.68, 10.05, 0.147, 0.67, 0xaaa18c);
        }
    }
  }

  function roadside() {
    const rubble = dice(c.id + 'blockage');
    const oldwood = 0x6d4930,
      iron = 0x3b3730;
    const paper = tex(128, (ctx, n) => {
      ctx.fillStyle = '#c6b794';
      ctx.fillRect(0, 0, n, n);
      ctx.fillStyle = '#61574c';
      for (let i = 4; i < n - 4; i += 5)
        for (let j = 4; j < n - 4; j += 6)
          if (rubble() < 0.92) ctx.fillRect(i, j, 3 + rubble(), 3);
      ctx.fillRect(62, 8, 43, 47);
      roughness(ctx, n, rubble, 21);
    });
    const news = material({ map: paper });
    const wheel = geo(new T.TorusGeometry(0.535, 0.041, 5, 23));
    function cart(x, z) {
      dark(x, z, 4.6, 5.4);
      // A broken two-wheeled handcart. Front shafts rest on the paving.
      for (let k of [-1, 1]) {
        const axleX = x + k * 0.788;
        piece(wheel, axleX, 0.576, z, 1, 1, 1, iron, 0, grain, pi / 2);
        for (let j = 0; j < 10; j++)
          rod(
            axleX,
            0.576,
            z,
            axleX,
            0.576 + 0.52 * cos((j * pi) / 5),
            z + 0.52 * sin((j * pi) / 5),
            0.026,
            oldwood,
          );
        rod(
          x + k * 0.51,
          0.57,
          z + 0.82,
          x + k * 0.5,
          0.047,
          z + 1.3 + cartShaftLength,
          0.066,
          wood,
          trunk,
        );
        for (let n = 0; n < 3; n++)
          box(
            x + k * 0.691,
            0.88 + n * 0.171,
            z,
            0.076,
            0.153,
            2.6,
            oldwood,
            0,
            timber,
          );
        for (let n of [-1, 1])
          box(x + k * 0.655, 0.996, z + 1.21 * n, 0.111, 0.75, 0.096, oldwood);
      }
      rod(x - 0.911, 0.575, z, x + 0.911, 0.575, z, 0.088, iron);
      for (let n = -3; n <= 3; n++)
        box(x + n * 0.19, 0.71, z, 0.183, 0.11, 2.62, oldwood, 0, timber);
      for (let n = 0; n < 3; n++)
        box(x, 0.88 + n * 0.171, z - 1.21, 1.35, 0.156, 0.09, wood);
      for (let k = 0; k < 6; k++)
        piece(
          slab,
          x + rubble() * 0.4 - 0.22,
          0.87 + k * 0.1,
          z + rubble() - 0.8,
          0.52,
          0.19,
          0.44,
          0xb8a37d,
          rubble() - 0.5,
          grain,
          rubble() * pi,
        );
    }
    function boxStack(x, z) {
      dark(x, z, 3.85, 3.34);
      for (let k = 0; k < 3; k++) {
        const X = x + (k === 0 ? -0.58 : k === 1 ? 0.58 : 0),
          y = k === 2 ? 0.92 : 0.31;
        box(X, y, z, 1.14, 0.61, 0.83, 0x796245, 0, timber);
        for (let a of [-1, 1]) {
          box(X + a * 0.37, y, z, 0.089, 0.659, 0.88, 0x4c4539);
          box(X, y + a * 0.25, z, 1.2, 0.068, 0.905, oldwood);
        }
        box(X, y, z + 0.43, 0.34, 0.13, 0.064, black);
      }
      for (let j = 0; j < 3; j++) {
        const X = x + Math.sign(x) * 1.64,
          Z = z - 1.21 + j * 0.68;
        piece(
          barrel,
          X,
          0.473,
          Z,
          0.31,
          0.946,
          0.31,
          j === 2 ? 0x604630 : 0x514733,
          0,
          timber,
        );
        for (let h of [0.061, 0.256, 0.75, 0.92])
          piece(barrel, X, h, Z, 0.32, 0.052, 0.32, iron);
      }
    }
    for (const { kind, x, z } of map.blocks) {
      if (kind === 'cart') cart(x, z);
      if (kind === 'stack') boxStack(x, z);
    }
    if (town || map.port) {
      for (let j = 0; j < 46; j++) {
        const x = (rubble() - 0.5) * 15,
          z = (rubble() - 0.5) * 93;
        if (Math.abs(z) < 6 && map.river) continue;
        piece(
          plane,
          x,
          0.014,
          z,
          0.29,
          0.41,
          1,
          0xddd6bd,
          0,
          news,
          pi * rubble(),
          -pi * 0.5,
        );
      }
    }
    if (!town) {
      const treads = tex(256, (ctx, n) => {
        for (let row = 0; row < 16; row++) {
          ctx.fillStyle = 'rgba(57,37,24,' + (0.32 + rubble() * 0.38) + ')';
          for (let k = 0; k < 9; k++)
            ctx.fillRect(
              39 + k * 20 + 5 * rubble(),
              (n * row) / 16 + sin(k) * 4,
              19,
              3 + rubble() * 8,
            );
        }
      });
      const tread = material({
        map: treads,
        transparent: true,
        depthWrite: false,
        opacity: 0.46,
      });
      for (let j = -5; j <= 5; j++)
        for (let k of [-1, 1])
          for (let off of [-1, 1]) {
            if ((map.river && Math.abs(j) < 2) || rubble() < 0.22) continue;
            const z = 8.4 * j;
            piece(
              plane,
              k * 2.53 + off * 0.853 + 0.15 * sin(j),
              0.008,
              z,
              0.403,
              8.41,
              1,
              0xb4ab9d,
              0,
              tread,
              0.02 * cos(j),
              -pi * 0.5,
            );
          }
    }
  }
  function ground() {
    const pavement = tex(512, (ctx, n) => surface(ctx, n, r, town, snow));
    const dirt = material({
      map: pavement,
      bumpMap: pavement,
      bumpScale: 0.18,
      vertexColors: true,
    });
    const land = geo(new T.PlaneGeometry(156, 156, 106, 106));
    land.rotateX(-pi / 2);
    const p = land.attributes.position,
      tints = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        z = p.getZ(i);
      let outside = ramp(Math.abs(x) + sin(z * 0.28) * 0.7, 2, 7);
      let y = -0.002 - outside * (r() * 0.029 + 0.024);
      if ((map.port && x > 29.5) || (map.river && Math.abs(z) < 4.65)) y = -1.5;
      p.setY(i, y);
      const rut = Math.abs(Math.abs(x + sin(z * 0.29) * 0.3) - 2.6);
      let hue = new C(snow ? 0xf7f8ff : town ? 0xe8dfd1 : 0xfcf4de);
      if (!town && !snow)
        hue.lerp(
          new C(0x9b9b71),
          outside * (0.58 + 0.34 * sin(x * 0.64 + z * 0.33)),
        );
      hue.multiplyScalar(
        (0.85 + r() * 0.19) *
          (0.73 + 0.27 * ramp(rut, 0.1, 0.53)) *
          (0.9 + 0.16 * cos(z * 0.73 + x * 0.59)),
      );
      tints.push(hue.r, hue.g, hue.b);
    }
    land.setAttribute('color', new T.Float32BufferAttribute(tints, 3));
    // Keep the floor level under characters and perturb the soil in the material.
    pavement.repeat.set(19, 19);
    let mesh = new T.Mesh(land, dirt);
    scene.add(mesh);
    mesh.receiveShadow = true;
    chunks.push(mesh);
    if (record) return;
    for (let i = 0; i < (town ? 1300 : 2150); i++) {
      let x = (r() - 0.5) * 110,
        z = (r() - 0.5) * 108;
      if ((map.port && x > 29) || (map.river && Math.abs(z) < 5.6)) continue;
      if (Math.abs(x) < 4.7 && r() < 0.9) continue;
      if (!town || r() < 0.25) {
        let s = (0.22 + r() * 0.78) * ramp(Math.abs(x), 3, 10),
          a = r() * pi;
        if (town) s *= 0.65;
        if (s > 0.04)
          for (let k = 0; k < 2; k++)
            piece(
              plane,
              x,
              s * 0.35 - 0.061,
              z,
              1.32 * s,
              s * 0.81,
              1,
              snow ? 0xc7c7b0 : pick([0xabab7b, 0xd5b278, 0x8d9959]),
              0,
              grassM,
              a + k * 1.57,
            );
      } else {
        const s = r() ** 2 * 0.16 + 0.075;
        piece(
          pebble,
          x,
          0.011,
          z,
          s,
          s * 0.51,
          s * 0.86,
          pick([0x82624c, 0x746962, 0x988269]),
          r() - 0.5,
          soil,
          r() * pi,
        );
      }
    }
    for (let i = 0; i < 55; i++) {
      let x = (r() - 0.5) * 19,
        z = (r() - 0.5) * 98;
      if (map.river && Math.abs(z) < 6) continue;
      let s = 1 + r() * 2;
      dark(x, z, 2.2 * s, 1.83 * s);
      piece(
        plane,
        x,
        0.016,
        z,
        2.44 * s,
        1.76 * s,
        1,
        0xe6e2db,
        0,
        mud,
        pi * r(),
        -pi / 2,
      );
      for (let j = 0; j < 21; j++) {
        let a = r() * pi2,
          d = s * r(),
          q = 0.072 + r() ** 4 * 0.2;
        if (Math.abs(x) < 4) q *= 0.55;
        box(
          x + d * sin(a),
          q * 0.26,
          z + d * cos(a),
          q * 1.74,
          q * 0.74,
          q,
          pick([0x857361, 0x604931, 0x6c4c39, 0x746353]),
          r() - 0.5,
          grain,
          a,
        );
      }
      if (town && r() < 0.37)
        box(
          x,
          0.029,
          z,
          r() * 1.6 + 0.47,
          0.061,
          0.115,
          wood,
          0,
          timber,
          r() * pi,
        );
    }
    if (town)
      for (let side of [-1, 1])
        for (let i = -46; i < 47; i++) {
          if ((map.river && Math.abs(i) < 6) || r() < 0.12) continue;
          box(
            side * 5.78,
            0.039,
            i,
            0.32,
            0.15,
            0.94,
            0x8c8273,
            0,
            roughStone,
            r() * 0.08,
          );
        }
  }
  if (map.sea) {
    water.push(seaMesh(scene, 0, 0, 580, 580, -0.02));
    buildIsland();
  } else {
    ground();
    for (let o of map.blocks) {
      let { x, z, w, d, h, type } = o;
      if (type === 'gallery') continue;
      if (type === 'prop') {
        if (o.kind === 'tree') tree(x, z, o.s);
        if (o.kind === 'truck') {
          const truck = model('truck');
          truck.position.set(x, 0, z + 0.09);
          scene.add(truck);
          dark(x, z, w * 1.56, d * 1.45);
        }
        continue;
      }
      if (type === 'water')
        water.push(
          seaMesh(
            scene,
            map.port ? x + 65 : Math.sign(x) * 75,
            z,
            map.port ? 151 : 139,
            map.port ? 219 : d,
            0.032,
          ),
        );
      else if (type === 'rock') rockfield(x, z, w, h, d);
      else if (type === 'warehouse') {
        let b = model(type, 0.35);
        b.position.set(x, 0, z);
        for (const node of b.children)
          node.traverse((m) => {
            if (!m.isMesh) return;
            let mat = m.material.clone();
            mat.map = grit;
            mat.bumpMap = grit;
            mat.bumpScale = 0.09;
            m.material = mat;
            materials.add(mat);
          });
        scene.add(b);
      } else if (type === 'bag') defenses(x, z);
      else house(o);
    }
    if (!record) {
      if (town || map.port || c.id === 'hundred') lines();
      if (map.river) bridge();
      roadside();
      for (let i = 0; i < 30; i++) {
        let a = r() * pi2,
          x = sin(a) * 54,
          z = cos(a) * 55;
        if (
          (Math.abs(x) < 46 && Math.abs(z) < 49.5) ||
          (map.port && x > 28) ||
          (map.river && Math.abs(z) < 6)
        )
          continue;
        tree(x, z, 1.1 + r() * 0.64);
      }
    }
  }
  let roof = null;
  if (record) {
    roof = new T.Group();
    scene.add(roof);
    const top = material({ map: grit });
    const hallPiece = (g, x, y, z, w, h, d, tone) =>
      piece(g, x, y, z, w, h, d, tone, 0, y > 7.3 ? top : grain);
    const hallBox = (...args) => hallPiece(cube, ...args);
    gallery(hallBox, hallPiece, trunk);
    const paper = exhibitLocations.map((_, index) =>
      material({
        map: tex(512, (ctx, n) => {
          ctx.fillStyle = '#e7d7bb';
          ctx.fillRect(0, 0, n, n);
          ctx.strokeStyle = '#996542';
          ctx.lineWidth = 2;
          ctx.strokeRect(19, 19, n - 38, n - 38);
          ctx.fillStyle = '#563820';
          ctx.textAlign = 'center';
          ctx.font = 'bold 38px KaiTi,SimSun,serif';
          ctx.fillText(
            c.stops?.[index] || c.title || '档案展厅',
            n / 2,
            76,
            456,
          );
          ctx.font = '22px serif';
          ctx.fillText(
            [c.title, c.date].filter(Boolean).join(' · '),
            n / 2,
            112,
            446,
          );
          ctx.lineWidth = 0.8;
          ctx.strokeRect(38, 124, 436, 2);
          ctx.font = '19px SimSun,serif';
          ctx.fillStyle = '#403428';
          let sentence = Array.from(
            [c.summary, c.objective].filter(Boolean).join(' '),
          );
          for (let x = 0; x < 16; x++) {
            for (let y = 0; y < 13; y++) {
              const ch = sentence[x * 13 + y];
              if (ch) ctx.fillText(ch, n - 57 - x * 26, 165 + y * 22);
            }
          }
          ctx.fillStyle = '#874121';
          ctx.font = '22px KaiTi,SimSun,serif';
          ctx.fillText('展陈', 71, 451);
          ctx.lineWidth = 2;
          ctx.strokeRect(43, 423, 56, 41);
          roughness(ctx, n, r, 8);
        }),
      }),
    );
    for (let z of panelRows) {
      piece(
        plane,
        5.52,
        1.306,
        z,
        0.696,
        1.09,
        1,
        0xfff6e9,
        0,
        paper[2 - panelRows.indexOf(z)],
        -pi / 2,
      );
      for (let k of [-1, 1]) {
        for (let i = 0; i < 12; i++)
          box(
            5.515,
            1.73 - 0.074 * i,
            z + k * 0.9,
            0.035,
            0.023,
            0.35 + r() * 0.24,
            0xc2ab7f,
          );
      }
    }
    for (let [x, z] of exhibitLocations) {
      dark(x, z, 3.6, 2.38, 0.152);
      box(x, 1.09, z, 2.1, 0.16, 1.1, 0x633f28, 0, timber);
      for (let k of [-1, 1]) {
        box(x, 0.92, z + k * 0.43, 1.86, 0.21, 0.094, 0x56331f, 0, timber);
        box(x, 1.122, z + k * 0.552, 2.07, 0.014, 0.012, 0xae8b54);
        box(x + k * 0.89, 0.59, z, 0.084, 0.082, 0.91, 0x56331f, 0, timber);
      }
      for (let i of [-0.89, 0.89])
        for (let k of [-0.43, 0.43])
          box(x + i, 0.5, z + k, 0.13, 1.23, 0.13, 0x513922);
      for (let i = 0; i < 3; i++)
        box(
          x + 0.4 * i - 0.4,
          1.203 + i * 0.014,
          z,
          0.391,
          0.066 + 0.028 * i,
          0.64,
          0xeee0bd,
        );
      for (let i = 0; i < 3; i++)
        piece(
          plane,
          x + 0.4 * i - 0.4,
          1.24 + i * 0.028,
          z,
          0.381,
          0.612,
          1,
          0xfaf3ea,
          0,
          paper[i],
          0,
          -pi / 2,
        );
      piece(barrel, x + 0.72, 1.235, z - 0.15, 0.086, 0.13, 0.086, 0x312e27);
      piece(barrel, x + 0.72, 1.32, z - 0.15, 0.045, 0.06, 0.045, 0x261d18);
      piece(barrel, x + 0.72, 1.361, z - 0.15, 0.052, 0.035, 0.052, 0x9b7444);
      box(x + 0.68, 1.181, z + 0.13, 0.02, 0.022, 0.33, wood, 0, timber, -0.26);
      const L = x - 0.807,
        D = z - 0.26;
      piece(barrel, L, 1.198, D, 0.122, 0.054, 0.122, 0x645237);
      rod(L, 1.21, D, L, 1.62, D, 0.026, 0xaa9153, trunk);
      rod(L, 1.59, D, L + 0.161, 1.59, D, 0.022, 0xaa9153, trunk);
      piece(trunk, L + 0.143, 1.573, D, 0.156, 0.167, 0.156, 0x315043, 0.12);
      piece(barrel, L + 0.143, 1.49, D, 0.143, 0.029, 0.143, 0xcebb7a, 0.12);
    }
    roof.material = top;
    roof.geometry = geo(new T.BufferGeometry());
  }
  for (let { g, m, transforms, colors } of batches.values()) {
    const b = new T.InstancedMesh(g, m, transforms.length / 16);
    b.instanceMatrix.array.set(transforms);
    b.instanceColor = new T.InstancedBufferAttribute(
      new Float32Array(colors),
      3,
    );
    b.castShadow =
      m !== shadow &&
      m !== charred &&
      m !== mud &&
      m !== grassM &&
      m !== pineM &&
      m !== roof?.material &&
      g !== pebble &&
      g !== trim;
    b.receiveShadow = m !== shadow && m !== pineM;
    if (roof?.material === m) roof.add(b);
    else scene.add(b);
    chunks.push(b);
  }
  function dispose() {
    for (let m of chunks) {
      m.removeFromParent();
      if (m.isInstancedMesh) m.dispose();
    }
    for (let m of materials) if (!roof || roof.material !== m) m.dispose();
    for (let g of geos) if (!roof || roof.geometry !== g) g.dispose();
  }
  return { water, own, dest, roof, dispose };
}
