import * as T from 'three';
import { v3, TAU, sin, cos, clamp, randomSeed, group, boxGeo, worldThemes, mat, color, mesh } from './assets.js';

const rainbow = ['#ff669f', '#ff9c65', '#ffe451', '#75e894', '#47d6ff', '#908dff', '#dd90ff'];
const pastels = ['#ff9bbd', '#ffc791', '#ffed9b', '#8df3be', '#70e7ff', '#B2adff', '#ffbdfa'];
const dummy = new T.Object3D(),
  tint = color(0xffffff);
const white = 0xffffff;
export function mappedPoint(camera, x, y, d) {
  const q = v3((x - 0.5) * camera.aspect, 0.5 - y, 0).multiplyScalar(
    d * 2 * Math.tan((camera.fov * Math.PI) / 360),
  );
  q.z = -d;
  return q.applyQuaternion(camera.quaternion).add(camera.position);
}
export function backdrop(scene, theme, aspect, home) {
  const c = document.createElement('canvas');
  c.width = Math.min(3200, Math.round(1440 * aspect));
  c.height = 1440;
  const w = c.width,
    h = c.height,
    ctx = c.getContext('2d'),
    rng = randomSeed(52),
    sky = worldThemes[theme].sky;
  let grad = ctx.createLinearGradient(0, 0, 0, h);
  sky.forEach((a, i) => grad.addColorStop([0, 0.34, 0.58, 1][i], a));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
  // candy-coloured arcs just above the distant clouds
  const mobile = aspect < 1;
  function arc(x, y, r, size, opacity) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.lineWidth = size * h + 1;
    for (let i = 0; i < 7; i++) {
      ctx.strokeStyle = rainbow[i];
      ctx.beginPath();
      ctx.arc(w * x, h * y, (r - size * i) * h, Math.PI, TAU);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (home) arc(mobile ? 0.77 : 0.772, 0.586, mobile ? 0.35 : 0.435, mobile ? 0.013 : 0.016, 0.78);
  else arc(0.5, 0.49, Math.min(0.36, aspect * 0.46), 0.012, 0.65);
  grad = ctx.createLinearGradient(0, h * 0.25, 0, h * 0.56);
  grad.addColorStop(0, '#fffcef00');
  grad.addColorStop(1, '#fff9f4ba');
  ctx.fillStyle = grad;
  ctx.fillRect(0, h * 0.25, w, h * 0.5);
  for (let i = 0; i < 125 * aspect; i++) {
    const x = rng() * w,
      y = rng() * h * 0.61,
      R = rng() * 4 + 0.7;
    ctx.beginPath();
    ctx.arc(x, y, R, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,' + (0.18 + rng() * 0.73) + ')';
    ctx.fill();
  }
  for (let i = 0; i < 23 * aspect; i++) {
    const x = rng() * w,
      y = rng() * h * 0.53,
      s = (0.4 + rng()) * 9;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#ffffffd6';
    ctx.beginPath();
    ctx.moveTo(0, -1.45 * s);
    for (let k = 0; k < 4; k++) {
      ctx.quadraticCurveTo(0, 0, s, 0);
      ctx.scale(1 / 1.45, 1.45);
      ctx.rotate(Math.PI / 2);
    }
    ctx.fill();
    ctx.restore();
  }
  const tx = new T.CanvasTexture(c);
  tx.colorSpace = T.SRGBColorSpace;
  scene.background?.dispose?.();
  scene.background = tx;
  scene.fog = new T.FogExp2(sky[2], home ? 0.022 : 0.025);
}

// Reuse a small family of instanced meshes for the entire world.
export class Batch {
  constructor(parent, geo, n, options = {}) {
    const m =
      options.material ||
      new T.MeshStandardMaterial({ roughness: options.rough ?? 0.4, vertexColors: !!geo.attributes.color });
    const obj = (this.obj = new T.InstancedMesh(geo, m, n));
    parent.add(obj);
    obj.frustumCulled = false;
    obj.instanceMatrix.setUsage(T.DynamicDrawUsage);
    obj.castShadow = !!options.cast;
    obj.receiveShadow = !!options.receive;
    obj.count = 0;
  }
  begin() {
    this.obj.count = 0;
  }
  put(x, y, z, sx = 1, sy = sx, sz = sx, c = white, ry = 0, rz = 0, rx = 0) {
    dummy.position.set(x, y, z);
    dummy.rotation.set(rx, ry, rz, 'YXZ');
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    this.add(dummy.matrix, c);
  }
  add(matrix, c) {
    const o = this.obj;
    if (o.count >= o.instanceMatrix.count) return;
    o.setMatrixAt(o.count, matrix);
    o.setColorAt(o.count++, tint.set(c));
  }
  end() {
    const o = this.obj;
    o.instanceMatrix.needsUpdate = true;
    if (o.instanceColor) o.instanceColor.needsUpdate = true;
  }
}
export function cloudLayer(parent, cam, theme, home) {
  const rng = randomSeed(715),
    asp = cam.aspect;
  const cloudMat = new T.ShaderMaterial({
    vertexShader: `varying vec3 norm;varying vec3 col;void main(){norm=normalize(normalMatrix * mat3(instanceMatrix)*normal);col=instanceColor;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 norm;varying vec3 col;void main(){vec3 n=normalize(norm);float f=smoothstep(-.9,.6,dot(n,normalize(vec3(-.34,.92,.17))));vec3 c=mix(col,vec3(1.,.98,1.),f*.96);c+=pow(1.-abs(n.z),3.)*.07;gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`,
  });
  const cloud = new Batch(parent, new T.SphereGeometry(1, 22, 14), 850, { material: cloudMat });
  function puff(u, v, d, sz, c) {
    const worldSize = 2 * d * Math.tan((cam.fov * Math.PI) / 360) * sz,
      mid = mappedPoint(cam, u, v, d);
    for (let j = -2; j <= 2; j++) {
      const s = (1 - Math.abs(j) * 0.24) * worldSize * (0.83 + rng() * 0.31);
      const p = mid
        .clone()
        .add(v3(worldSize * 0.67 * j, -Math.abs(j) * 0.19 * worldSize, (rng() - 0.5) * worldSize));
      cloud.put(...p.toArray(), s * 1.18, s * 0.94, s, c);
    }
  }
  // Sparse high clouds and staggered banks beneath the skyway
  for (const [u, v, s] of [
    [-0.025, 0.26, 0.079],
    [0.423, 0.19, 0.027],
    [0.62, 0.077, 0.025],
    [0.95, 0.232, 0.052],
    [0.32, 0.345, 0.035],
    [0.13, 0.074, 0.022],
    [0.786, 0.3, 0.019],
  ])
    puff(u, v, 57, s, 0xd0d8ff);
  const mint = theme === 1 || theme === 4,
    warm = theme === 3 || theme === 5;
  for (let row = 0; row < 4; row++) {
    const s = [0.065, 0.1, 0.15, 0.21][row],
      step = (s * 2.38) / asp;
    for (let x = -step * 0.4; x < 1 + step; x += step) {
      const top = (home ? 0.431 : 0.417) + rng() * 0.08 + (row === 0 ? 0.025 : 0);
      const y = top + row * row * 0.027 + row * 0.03 + (Math.abs(x - 0.5) < 0.17 ? 0.045 : -0.04);
      puff(
        x,
        y,
        (home ? [46, 34, 23, 16] : [59, 55, 44, 37])[row],
        s * (0.77 + rng() * 0.59),
        [
          warm ? 0xffaaba : 0x91bcff,
          mint ? 0x91d2f4 : 0xcdaaff,
          warm ? 0xff9ca8 : 0xffb2da,
          mint ? 0x83daf8 : 0x93aafe,
        ][row],
      );
    }
  }
  cloud.end();
  const hills = new Batch(parent, new T.SphereGeometry(1, 24, 16), 90);
  const palette = warm
    ? ['#ffb5b6', '#ffb174', '#fc94b8', '#ffceb0']
    : ['#9ee4fc', '#80ebdd', '#f994c2', '#c2a3fe', '#ffd188'];
  for (let k = 0; k < 28; k++) {
    const x = rng(),
      y = 0.61 + rng() * 0.1,
      d = 26 + rng() * 12;
    if (x > 0.37 && x < 0.64) continue;
    const p = mappedPoint(cam, x, y, d),
      h = d * (0.13 + rng() * 0.13);
    hills.put(...p.toArray(), h * 0.35, h, h * 0.37, palette[(k % 5) % palette.length], 0, (rng() - 0.5) * 0.42);
  }
  hills.end();
}
export const stepDistance = 3.84;
const unit = 0.96;
export const laneWidth = 1.72;
export function routeAt(s) {
  return 1.4 * sin(s * 0.081) + 2.6 * sin(s * 0.035);
}
const trackMatrix = new T.Matrix4();
const keyLabels = [];
function labelMaterial(id) {
  if (keyLabels[id]) return keyLabels[id];
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'white';
  ctx.font = '900 79px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ZXCASDQWE'[id], 48, 53);
  const map = new T.CanvasTexture(c);
  map.anisotropy = 4;
  return (keyLabels[id] = new T.MeshBasicMaterial({
    map,
    alphaTest: 0.2,
    transparent: true,
    depthWrite: false,
    opacity: 0.63,
  }));
}
// Stage variants share the beat grid. The menu track branches by depth into a long S curve.
export class Road {
  constructor(parent, home) {
    const root = (this.root = group(parent));
    this.home = home;
    const add = (geo, n = 100, cast = false) => new Batch(root, geo, n, { receive: true, cast });
    const w = (this.w = home ? 4.55 : 5.52);
    this.pool = {
      deck: add(boxGeo(w + 0.24, 0.38, unit + 0.004, 0.055, 1)),
      key: add(boxGeo(w, 0.25, unit - 0.024, 0.045, 2)),
      black: add(boxGeo(home ? 1.91 : 0.88, 0.21, unit * 0.49, 0.065, 2), 90, true),
      rail: add(boxGeo(0.135, 0.19, unit + 0.005, 0.06, 1), 220),
      gem: add(new T.SphereGeometry(1, 8, 6), 400),
      stripe: add(boxGeo(w + 0.22, 0.067, unit + 0.005, 0.025, 1), 180),
      colorKey: add(boxGeo((w - 0.04) / 3, 0.33, unit - 0.041, 0.09, 2), 265),
      band: add(boxGeo(w / 7 + 0.012, 0.25, unit - 0.009, 0.031, 1), 600),
      fold: add(boxGeo(w - 0.92, 0.35, unit * 0.5, 0.038, 1), 200),
      foldEnd: add(boxGeo(0.64, 0.42, unit - 0.04, 0.08, 1), 200),
      tab: add(boxGeo(0.435, 0.135, 0.212, 0.031, 1), 128),
      jelly: add(boxGeo((w - 0.012) / 3, 0.61, unit - 0.024, 0.178, 3), 270),
      cream: add(boxGeo(w + 0.04, 0.28, unit, 0.115, 2)),
      cap: add(boxGeo(w / 3 - 0.17, 0.045, unit - 0.24, 0.018, 1), 270),
    };
    for (let i = 0; i < 9; i++) {
      this.pool['letter' + i] = new Batch(root, new T.PlaneGeometry(0.46, 0.63).rotateX(-Math.PI / 2), 50, {
        material: labelMaterial(i),
      });
    }
    this.batches = Object.values(this.pool);
  }
  frame(dist, kind, active, beat) {
    const home = this.home,
      w = this.w,
      edge = w / 2,
      theme = worldThemes[kind];
    this.batches.forEach((o) => o.begin());
    for (let n = -6; n < (home ? 63 : 59); n++) {
      const i = n + Math.floor(dist / unit),
        s = i * unit,
        q = s - dist;
      let yaw = 0,
        x,
        z,
        y = 0,
        shear = 0,
        stretch = 1;
      if (home) {
        const a = 0.88,
          turn = 4.8;
        yaw = -a;
        if (q > turn) {
          const t = Math.min(1, (q - turn) / 14);
          yaw = -a + 1.58 * (t * t * (3 - 2 * t));
          stretch += 0.17;
        }
        x = 0;
        z = 0;
        if (q <= turn) {
          x = q * sin(a);
          z = -q * cos(a);
        } else {
          x = turn * sin(a);
          z = -turn * cos(a);
          for (let u = turn + unit * 0.5; u < q; u += unit) {
            const t = Math.min(1, (u - turn) / 14),
              v = -a + 1.58 * t * t * (3 - 2 * t);
            x -= unit * sin(v);
            z -= unit * cos(v);
          }
        }
        y = 0.37 * (cos(q * 0.287) - 1) - Math.max(0, q - 5) * 0.112;
      } else {
        x = routeAt(s) - routeAt(dist);
        z = -q;
        shear = (routeAt(s - 0.48) - routeAt(s + 0.48)) / unit;
        y = 0.145 * (cos(s * 0.144) - cos(dist * 0.144));
      }
      const a = cos(yaw),
        b = sin(yaw),
        rise = home ? 0.106 * sin(q * 0.287) + (q > 5 ? 0.112 : 0) : 0.021 * sin(s * 0.144);
      const put = (id, localX, h, d, c, sx = 1, sy = 1, sz = 1) => {
        const e = b + shear;
        const slope = rise + (id === 'fold' ? (d > 0 ? 0.225 : -0.225) : 0);
        trackMatrix.set(
          a * sx,
          0,
          e * sz * stretch,
          x + a * localX + e * d,
          0,
          sy,
          slope * stretch * sz,
          y + h + rise * d,
          -b * sx,
          0,
          a * stretch * sz,
          z - b * localX + a * d,
          0,
          0,
          0,
          1,
        );
        this.pool[id].add(trackMatrix, c);
      };
      const step = ((i % 7) + 7) % 7,
        idx = ((i % 3) + 3) % 3;
      const touched = !home && Math.abs(q) < 0.65;
      put('deck', 0, -0.404, 0, theme.edge);
      put('stripe', 0, -0.382, 0, kind === 5 ? '#fff9e1' : '#ffd04a');
      if (kind === 0) {
        put('key', 0, -0.125, 0, touched ? 0xffe26e : 0xdad9f2);
        if (![2, 6].includes(step)) {
          put('black', -edge + (home ? 0.945 : 0.439), 0.076, -unit * 0.5, 0x333057);
          if (!home) put('black', edge - 0.439, 0.076, -unit * 0.5, 0x333057);
        }
      } else if (kind === 1) {
        for (let k = -3; k <= 3; k++) put('band', (k * w) / 7, -0.125, 0, rainbow[3 + k]);
      } else if (kind === 2) {
        for (let k = -1; k <= 1; k++) {
          const xx = (k * w) / 3;
          put(
            'colorKey',
            xx,
            -0.16,
            0,
            k === active && touched ? 0xffdf6a : [0x79e4f6, 0xffafd8, 0xb39cff][(idx + k + 3) % 3],
          );
          put(
            'cap',
            xx,
            0.012,
            0,
            k === active && touched ? 0xffffbc : [0xd2f9ff, 0xffdcef, 0xe4dcff][(idx + k + 3) % 3],
          );
          put('letter' + (idx * 3 + k + 1), xx, 0.042, 0, 0x665393);
        }
      } else if (kind === 3) {
        put('fold', 0, -0.19, -unit * 0.25, 0xe74f6d);
        put('fold', 0, -0.19, unit * 0.25, 0xff9675);
        put('foldEnd', -edge + 0.27, -0.1, 0, 0xfff6ec);
        if (![2, 6].includes(step)) put('tab', -edge + 0.133, 0.13, -unit * 0.5, 0x4a2844);
        put('foldEnd', edge - 0.27, -0.1, 0, 0xb62051);
        for (const k of [-1, 1])
          for (const l of [-1, 1])
            put(
              'gem',
              edge - 0.27 + k * 0.125,
              0.109,
              l * 0.217 + k * 0.07,
              k < 0 ? 0xffbe61 : 0xfff4ce,
              0.086,
              0.089,
              0.086,
            );
      } else if (kind === 4) {
        for (let k = -1; k <= 1; k++) {
          const xx = (k * w) / 3,
            c = [0x43ecd2, 0x71bcff, 0xee93ff][(idx + k + 3) % 3];
          put('jelly', xx, -0.29, 0, c, 1, touched && k === active ? 0.79 : 1);
          put('gem', xx - 0.5, 0.003, -0.27, white, 0.143, 0.03, 0.061);
        }
      } else {
        put('cream', 0, -0.074, 0, idx === 0 ? 0xffe2ee : 0xfff4db);
        put('deck', 0, -0.292, 0, 0xf8aa63);
        for (const k of [-1, 1]) {
          put('gem', k * (edge - 0.29), 0.074, 0, 0xff6187, 0.19, 0.196, 0.185);
          put('gem', k * (edge - 0.29), 0.2, 0, 0x70e29d, 0.122, 0.07, 0.118);
        }
        put('stripe', 0, -0.277, 0, 0xfff5e5);
      }
      if (kind !== 5)
        for (const k of [-1, 1])
          put('rail', k * (edge + 0.055), -0.092, 0, home ? pastels[step] : i % 4 === 0 ? 0xffffcd : 0xf2e9ff);
      if (!home && kind !== 2 && kind !== 4)
        for (let k = -1; k <= 1; k += 2)
          put(
            'gem',
            (k * laneWidth) / 2,
            0.014 + (kind === 5 ? 0.067 : 0),
            0,
            kind === 0 ? 0x9a87e3 : white,
            0.062,
            0.028,
            0.145,
          );
    }
    this.batches.forEach((o) => o.end());
  }
}
