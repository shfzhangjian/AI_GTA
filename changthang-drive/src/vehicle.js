// vehicle.js — 原创 80 年代长轴硬派探险越野车（无任何真实品牌/商标）
//
// 坐标约定（全模块唯一来源）：root 原点 = 车体中心地面；车头 = 本地 -Z；右 = 本地 +X
// （forward(0,0,-1) × up(0,1,0) = (1,0,0)）；上 = +Y；单位米。左舵。
// 符号钉死：
//   steer > 0（右）  → 前轮 rotation.y < 0（rotation.y > 0 是俯视逆时针 = 左转）
//   steer > 0（右）  → 方向盘 rotation.z < 0（驾驶员看去顺时针）
//   speed > 0（前进）→ 车轮 rotation.x < 0（轮顶向 -Z 走）
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const PI = Math.PI;
const WHEEL_R = 0.42;            // 轮胎外半径（含花纹）
const TRACK_X = 0.83;            // 轮心横向位置
const FRONT_Z = -1.48;           // 前轴
const REAR_Z = 1.30;             // 后轴（轴距 2.78）
const BELT_Y = 1.28;             // 腰线
const TUMBLE = 0.085;            // 上车身内收斜率
const MAX_STEER = 0.48;          // 前轮最大转角 rad
const EYE = [-0.40, 1.66, 0.08]; // 驾驶员眼点
const MIRROR_W = 512, MIRROR_H = 240, MIRROR_FOV = 34;
const MIRROR_INTERVAL = 1000 / 15; // ms

// ───────────────────────── 通用小工具 ─────────────────────────
function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

function canvasTexture(canvas, srgb = true) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  return t;
}

/** 位移 / 旋转（XYZ 欧拉）一次性应用到几何体 */
function place(geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  if (rx || ry || rz) geo.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)));
  geo.translate(x, y, z);
  return geo;
}

function rbox(w, h, d, r = 0.02, seg = 2) {
  return new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4));
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (rt, rb, h, seg = 16, open = false) => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open);

/** 两点间圆杆 */
function rod(a, b, r, seg = 8) {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va);
  const g = cyl(r, r, d.length(), seg);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  const m = va.add(vb).multiplyScalar(0.5);
  g.translate(m.x, m.y, m.z);
  return g;
}

/** 折线管（圆角过渡） */
function pipe(points, r, seg = 24, radial = 8) {
  const curve = new THREE.CurvePath();
  const v = points.map((p) => new THREE.Vector3(...p));
  let last = v[0];
  for (let i = 1; i < v.length - 1; i++) {
    const a = v[i].clone().lerp(v[i - 1], Math.min(0.45, 0.07 / v[i].distanceTo(v[i - 1])));
    const b = v[i].clone().lerp(v[i + 1], Math.min(0.45, 0.07 / v[i].distanceTo(v[i + 1])));
    curve.add(new THREE.LineCurve3(last, a));
    curve.add(new THREE.QuadraticBezierCurve3(a, v[i], b));
    last = b;
  }
  curve.add(new THREE.LineCurve3(last, v[v.length - 1]));
  return new THREE.TubeGeometry(curve, seg * (v.length - 1), r, radial, false);
}

function polyShape(pts) {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return s;
}

/** 凸/简单多边形倒圆角 */
function roundedPath(pts, r, path = new THREE.Shape()) {
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const ka = Math.min(r / la, 0.45), kb = Math.min(r / lb, 0.45);
    const s = [p[0] + (a[0] - p[0]) * ka, p[1] + (a[1] - p[1]) * ka];
    const e = [p[0] + (b[0] - p[0]) * kb, p[1] + (b[1] - p[1]) * kb];
    if (i) path.lineTo(s[0], s[1]); else path.moveTo(s[0], s[1]);
    path.quadraticCurveTo(p[0], p[1], e[0], e[1]);
  }
  path.closePath();
  return path;
}

/** 四边形沿质心方向内缩(负)/外扩(正) */
function grow(pts, d) {
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  return pts.map(([x, y]) => [x + Math.sign(x - cx) * d, y + Math.sign(y - cy) * d]);
}

/** 挤出板件，厚度方向落在 z∈[0,t]，外轮廓保持设计尺寸，边缘圆角 */
function panel(shape, t, bevel = 0.012, curveSegments = 5) {
  const b = Math.min(bevel, t * 0.45);
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(t - 2 * b, 0.001), bevelEnabled: b > 0, bevelThickness: b,
    bevelSize: b, bevelOffset: -b, bevelSegments: 2, curveSegments,
  });
  g.translate(0, 0, b);
  return g;
}

/** 侧面板：shape 坐标 (z, y)，板件外表面位于 x = side*xOuter，向车内厚 t */
function sidePanel(shape, side, xOuter, t, bevel) {
  const g = panel(shape, t, bevel);
  g.rotateY(-PI / 2); // (a,b,depth) → (x=-depth, y=b, z=a)
  g.translate(side > 0 ? xOuter : -xOuter + t, 0, 0);
  return g;
}

/** 上车身内收：y>BELT_Y 的顶点按高度向中线移动 */
function tumble(geo) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    if (y > BELT_Y && Math.abs(x) > 0.5) p.setX(i, x - Math.sign(x) * (y - BELT_Y) * TUMBLE);
  }
  geo.computeVertexNormals();
  return geo;
}

function boundsUV(geo) {
  geo.computeBoundingBox();
  const { min, max } = geo.boundingBox;
  const p = geo.attributes.position, uv = geo.attributes.uv;
  const s = new THREE.Vector3().subVectors(max, min);
  const useZ = s.z > s.x;
  for (let i = 0; i < p.count; i++) {
    const u = useZ ? (p.getZ(i) - min.z) / s.z : (p.getX(i) - min.x) / s.x;
    uv.setXY(i, u, (p.getY(i) - min.y) / (s.y || 1));
  }
  return geo;
}

/** 车漆图集 UV：上半 = 侧面(z,y)；左下 = 前后面(x,y)；右下 = 顶面(x,z) */
function paintUV(geo) {
  const p = geo.attributes.position, uv = geo.attributes.uv;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), e = new THREE.Vector3();
  const cl = (v) => THREE.MathUtils.clamp(v, 0.002, 0.998);
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    n.subVectors(c, b).cross(e.subVectors(a, b));
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    [a, b, c].forEach((v, k) => {
      let u, w;
      if (ax >= ay && ax >= az) { u = cl((v.z + 2.4) / 4.8); w = 0.5 + 0.5 * cl((v.y - 0.3) / 1.8); }
      else if (az >= ay) { u = 0.5 * cl((v.x + 1.1) / 2.2); w = 0.5 * cl((v.y - 0.3) / 1.8); }
      else { u = 0.5 + 0.5 * cl((v.x + 1.1) / 2.2); w = 0.5 * cl((v.z + 2.4) / 4.8); }
      uv.setXY(i + k, u, w);
    });
  }
  return geo;
}

/**
 * 圆角镜面（朝本地 +Z）。UV 从后置相机 RT 取一块：cu 是镜中从左到右的中心位置，cv/dv 是纵向中心与高度；
 * 横向宽度由镜面长宽比推出，保证不拉伸；u 取反得到镜像（相机画面右侧 = 车左侧，应出现在镜子左侧）。
 */
function mirrorGeometry(w, h, r, cu, cv, dv) {
  const x = w / 2, y = h / 2;
  const g = new THREE.ShapeGeometry(roundedPath([[-x, -y], [x, -y], [x, y], [-x, y]], r), 5);
  const du = (dv * MIRROR_H * (w / h)) / MIRROR_W;
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    uv.setXY(i, 1 - (cu + (p.getX(i) / w) * du), cv + (p.getY(i) / h) * dv);
  }
  return g;
}

// ───────────────────────── 程序贴图 ─────────────────────────
function paintTextures() {
  const [cc, c] = makeCanvas(2048, 2048);
  const [rc, r] = makeCanvas(2048, 2048);
  const rand = rng(7);
  c.fillStyle = '#ddd5be'; c.fillRect(0, 0, 2048, 2048);
  r.fillStyle = 'rgb(92,92,92)'; r.fillRect(0, 0, 2048, 2048);
  // 漆面细微色差
  for (let i = 0; i < 9000; i++) {
    c.fillStyle = rand() < 0.5 ? 'rgba(255,250,232,0.07)' : 'rgba(150,130,98,0.05)';
    c.beginPath(); c.arc(rand() * 2048, rand() * 2048, 2 + rand() * 9, 0, 7); c.fill();
  }
  const sx = (z) => ((z + 2.4) / 4.8) * 2048, sy = (y) => (1 - (y - 0.3) / 1.8) * 1024;
  const ex = (x) => ((x + 1.1) / 2.2) * 1024, ey = (y) => 1024 + (1 - (y - 0.3) / 1.8) * 1024;
  const clipRun = (x0, y0, w, h, fn) => {
    for (const g of [c, r]) { g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); }
    fn();
    c.restore(); r.restore();
  };
  const dot = (x, y, rad, alpha, tone) => {
    c.fillStyle = `rgba(${tone},${alpha})`;
    c.beginPath(); c.ellipse(x, y, rad, rad * (0.6 + rand() * 0.6), rand() * 3, 0, 7); c.fill();
    r.fillStyle = `rgba(232,232,232,${alpha})`;
    r.beginPath(); r.arc(x, y, rad, 0, 7); r.fill();
  };
  const tones = ['118,88,55', '140,108,70', '96,72,48', '165,134,92'];
  const tone = () => tones[(rand() * tones.length) | 0];
  const gradient = (x0, w, yTop, yBot, a) => {
    const g = c.createLinearGradient(0, yTop, 0, yBot);
    g.addColorStop(0, 'rgba(150,118,78,0)');
    g.addColorStop(0.55, `rgba(142,110,72,${a * 0.38})`);
    g.addColorStop(1, `rgba(112,84,54,${a})`);
    c.fillStyle = g; c.fillRect(x0, yTop, w, yBot - yTop);
    const q = r.createLinearGradient(0, yTop, 0, yBot);
    q.addColorStop(0, 'rgba(230,230,230,0)'); q.addColorStop(1, 'rgba(230,230,230,0.9)');
    r.fillStyle = q; r.fillRect(x0, yTop, w, yBot - yTop);
  };
  const seam = (pts) => {
    for (const [col, lw, off] of [['rgba(255,252,238,0.55)', 3, 3], ['rgba(52,44,34,0.85)', 4, 0]]) {
      c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x + off, y + off) : c.moveTo(x + off, y + off)));
      c.stroke();
    }
  };

  // ── 侧面 ──
  clipRun(0, 0, 2048, 1024, () => {
    // 复古双色腰线
    c.fillStyle = '#a9492a'; c.fillRect(sx(-2.16), sy(1.095), sx(2.14) - sx(-2.16), sy(1.06) - sy(1.095));
    c.fillStyle = '#c8913b'; c.fillRect(sx(-2.16), sy(1.048), sx(2.14) - sx(-2.16), sy(1.028) - sy(1.048));
    gradient(0, 2048, sy(1.08), sy(0.54), 0.82);
    for (const wz of [FRONT_Z, REAR_Z]) {
      for (let i = 0; i < 1500; i++) {
        const t = rand() * rand();
        const z = wz + 0.42 + t * 0.85 + (rand() - 0.5) * 0.2;
        const y = 0.56 + rand() * rand() * 0.6 + t * 0.12;
        dot(sx(z), sy(y), 0.8 + rand() * rand() * 7, 0.25 + rand() * 0.55, tone());
      }
      for (let i = 0; i < 350; i++) {
        const a = rand() * PI, rr = 0.55 + rand() * rand() * 0.22;
        dot(sx(wz + Math.cos(a) * rr), sy(0.52 + Math.sin(a) * rr), 1 + rand() * 4, 0.2 + rand() * 0.4, tone());
      }
    }
    for (let i = 0; i < 2600; i++) dot(rand() * 2048, sy(0.54 + rand() * rand() * 0.42), 0.6 + rand() * rand() * 5, 0.2 + rand() * 0.5, tone());
    // 雨痕
    for (let i = 0; i < 150; i++) {
      const x = sx(-2.1 + rand() * 4.2), y = sy(1.27 - rand() * 0.1);
      const g = c.createLinearGradient(0, y, 0, y + 120);
      g.addColorStop(0, 'rgba(110,92,66,0.2)'); g.addColorStop(1, 'rgba(110,92,66,0)');
      c.fillStyle = g; c.fillRect(x, y, 1 + rand() * 3, 40 + rand() * 90);
    }
    // 车门缝
    seam([[sx(-0.76), sy(1.275)], [sx(-0.76), sy(0.66)], [sx(0.27), sy(0.66)], [sx(0.27), sy(1.275)]]);
    seam([[sx(0.31), sy(1.275)], [sx(0.31), sy(0.66)], [sx(0.72), sy(0.66)], [sx(0.83), sy(0.91)], [sx(1.02), sy(1.09)], [sx(1.19), sy(1.12)], [sx(1.19), sy(1.275)]]);
    seam([[sx(-2.16), sy(1.11)], [sx(-0.80), sy(1.15)]]);
    seam([[sx(-0.83), sy(1.16)], [sx(-0.83), sy(0.64)]]);
    for (let z = 1.3; z < 2.1; z += 0.09) dot(sx(z), sy(1.24), 3, 0.5, '90,80,62');
  });

  // ── 前后面 ──
  clipRun(0, 1024, 1024, 1024, () => {
    gradient(0, 1024, ey(1.42), ey(0.55), 0.9);
    for (let i = 0; i < 2600; i++) {
      const x = (rand() - 0.5) * 1.85, y = 0.56 + rand() * rand() * 0.82 * (0.55 + Math.abs(x) * 0.6);
      dot(ex(x), ey(y), 0.7 + rand() * rand() * 7, 0.2 + rand() * 0.55, tone());
    }
    for (let i = 0; i < 70; i++) {
      const x = ex((rand() - 0.5) * 1.7), y = ey(1.3 - rand() * 0.2);
      c.fillStyle = 'rgba(120,100,72,0.13)'; c.fillRect(x, y, 2 + rand() * 4, 30 + rand() * 120);
    }
    // 后门缝
    seam([[ex(-0.70), ey(1.91)], [ex(-0.70), ey(0.68)], [ex(0.76), ey(0.68)], [ex(0.76), ey(1.91)]]);
  });

  // ── 顶面 ──
  clipRun(1024, 1024, 1024, 1024, () => {
    for (let i = 0; i < 2200; i++) dot(1024 + rand() * 1024, 1024 + rand() * 1024, 0.6 + rand() * rand() * 6, 0.08 + rand() * 0.22, tone());
    for (let i = 0; i < 60; i++) {
      const x = 1024 + rand() * 1024, y = 1024 + rand() * 1024, rr = 25 + rand() * 90;
      const g = c.createRadialGradient(x, y, 0, x, y, rr);
      g.addColorStop(0, 'rgba(168,138,96,0.14)'); g.addColorStop(1, 'rgba(168,138,96,0)');
      c.fillStyle = g; c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
  });
  return [canvasTexture(cc), canvasTexture(rc, false)];
}

function glassTexture() {
  const [cv, c] = makeCanvas(512, 256);
  c.fillStyle = 'rgba(34,52,58,0.50)'; c.fillRect(0, 0, 512, 256);
  const sky = c.createLinearGradient(0, 0, 0, 256);
  sky.addColorStop(0, 'rgba(160,196,220,0.36)'); sky.addColorStop(0.6, 'rgba(120,150,170,0.06)'); sky.addColorStop(1, 'rgba(150,120,85,0.22)');
  c.fillStyle = sky; c.fillRect(0, 0, 512, 256);
  for (const [x, w, a] of [[90, 62, 0.22], [172, 18, 0.28], [370, 34, 0.13]]) {
    c.fillStyle = `rgba(235,246,255,${a})`;
    c.beginPath(); c.moveTo(x, 256); c.lineTo(x + w, 256); c.lineTo(x + w + 110, 0); c.lineTo(x + 110, 0); c.fill();
  }
  const rand = rng(21);
  for (let i = 0; i < 900; i++) {
    c.fillStyle = `rgba(176,148,106,${0.05 + rand() * 0.22})`;
    c.beginPath(); c.arc(rand() * 512, 256 - rand() * rand() * 100, 0.5 + rand() * 1.8, 0, 7); c.fill();
  }
  return canvasTexture(cv);
}

function grainTexture(base, spread, weave, seed, size = 256) {
  const [cv, c] = makeCanvas(size, size);
  const rand = rng(seed);
  c.fillStyle = `rgb(${base},${base},${base})`; c.fillRect(0, 0, size, size);
  for (let i = 0; i < 4200; i++) {
    const v = base + ((rand() - 0.5) * spread) | 0;
    c.fillStyle = `rgb(${v},${v},${v})`;
    c.fillRect(rand() * size, rand() * size, 1 + rand() * 3, 1 + rand() * 3);
  }
  if (weave) {
    c.fillStyle = 'rgba(0,0,0,0.13)';
    for (let y = 0; y < size; y += 4) c.fillRect(0, y, size, 1);
    for (let x = 0; x < size; x += 4) c.fillRect(x, 0, 1, size);
  }
  const t = canvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function tireTexture() {
  const [cv, c] = makeCanvas(1024, 256);
  const rand = rng(5);
  c.fillStyle = '#2a2928'; c.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 5000; i++) {
    c.fillStyle = `rgba(${rand() < 0.6 ? '150,122,86' : '0,0,0'},${0.06 + rand() * 0.2})`;
    c.fillRect(rand() * 1024, rand() * 256, 1 + rand() * 4, 1 + rand() * 4);
  }
  // v 沿轮胎截面：两侧胎壁的圈线与字样
  for (const y of [26, 66, 190, 230]) { c.fillStyle = 'rgba(95,92,86,0.8)'; c.fillRect(0, y, 1024, 3); }
  c.fillStyle = 'rgba(152,146,134,0.85)'; c.font = 'bold 22px Arial, sans-serif'; c.textBaseline = 'middle';
  for (let k = 0; k < 2; k++) {
    for (const y of [46, 210]) c.fillText('PLATEAU  A/T   265/75 R16', 60 + k * 512, y);
  }
  return canvasTexture(cv);
}

/** 车牌 + 贴纸 图集（1024×512） */
function decalTexture() {
  const [cv, c] = makeCanvas(1024, 512);
  const cn = '"PingFang SC","Heiti SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  const rr = (x, y, w, h, rad) => {
    c.beginPath(); c.moveTo(x + rad, y);
    c.arcTo(x + w, y, x + w, y + h, rad); c.arcTo(x + w, y + h, x, y + h, rad);
    c.arcTo(x, y + h, x, y, rad); c.arcTo(x, y, x + w, y, rad); c.closePath();
  };
  // [0,0,512,166] 蓝牌
  c.fillStyle = '#123f9c'; rr(0, 0, 512, 166, 16); c.fill();
  c.strokeStyle = '#eef2f8'; c.lineWidth = 6; rr(10, 10, 492, 146, 10); c.stroke();
  c.fillStyle = '#f6f8fc'; c.font = `bold 82px ${cn}`; c.fillText('藏A·7Q318', 256, 88, 455);
  for (const x of [112, 400]) for (const y of [24, 142]) { c.fillStyle = '#c7ccd4'; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); }
  const mud = rng(9);
  for (let i = 0; i < 420; i++) {
    c.fillStyle = `rgba(140,108,70,${0.15 + mud() * 0.5})`;
    c.beginPath(); c.arc(mud() * 512, 166 - mud() * mud() * 62, 0.8 + mud() * 3, 0, 7); c.fill();
  }
  // [512,0,256,256] 圆形探险贴
  c.fillStyle = '#e9e0c6'; c.beginPath(); c.arc(640, 128, 124, 0, 7); c.fill();
  c.fillStyle = '#23485a'; c.beginPath(); c.arc(640, 128, 112, 0, 7); c.fill();
  c.fillStyle = '#e3a13a'; c.beginPath(); c.arc(672, 92, 24, 0, 7); c.fill();
  c.fillStyle = '#e9e0c6'; c.beginPath(); c.moveTo(540, 164); c.lineTo(603, 80); c.lineTo(634, 122); c.lineTo(668, 96); c.lineTo(740, 164); c.fill();
  c.fillStyle = '#a9492a'; c.fillRect(538, 164, 204, 8);
  c.fillStyle = '#f2ead4'; c.font = `bold 40px ${cn}`; c.fillText('羌塘', 640, 198);
  c.font = 'bold 19px Arial, sans-serif'; c.fillText('5000 M+', 640, 46);
  // [0,192,512,128] 长条贴
  c.fillStyle = '#a9492a'; rr(0, 192, 512, 128, 14); c.fill();
  c.fillStyle = '#f2ead4'; c.font = `bold 58px ${cn}`; c.fillText('藏北穿越', 256, 238);
  c.font = 'bold 27px Arial, sans-serif'; c.fillText('CHANGTHANG  ·  1987', 256, 292);
  // [0,352,1024,128] 车门字样（透明底）
  c.fillStyle = '#4a3b2c'; c.font = `bold 66px ${cn}`; c.fillText('羌塘高原科考队', 300, 416, 560);
  c.font = 'bold 34px Arial, sans-serif'; c.fillStyle = '#a9492a'; c.fillText('PLATEAU SURVEY  No.07', 808, 418, 400);
  return canvasTexture(cv);
}

function atlasPlane(w, h, px, py, pw, ph) {
  const g = new THREE.PlaneGeometry(w, h);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (px + uv.getX(i) * pw) / 1024, 1 - (py + (1 - uv.getY(i)) * ph) / 512);
  }
  return g;
}

function gaugeTexture() {
  const [cv, c] = makeCanvas(768, 256);
  c.fillStyle = '#141311'; c.fillRect(0, 0, 768, 256);
  const dial = (cx, max, step, unit, redFrom) => {
    c.fillStyle = '#07090a'; c.beginPath(); c.arc(cx, 128, 116, 0, 7); c.fill();
    c.strokeStyle = '#8d877a'; c.lineWidth = 7; c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i <= 36; i++) {
      const v = (i / 36) * max, a = 2.2 - (i / 36) * 4.4; // 与指针 rotation.z 同一公式
      const dx = -Math.sin(a), dy = -Math.cos(a), big = i % 4 === 0;
      c.strokeStyle = v >= redFrom ? '#ff5a3a' : '#e8e2cf'; c.lineWidth = big ? 6 : 2;
      c.beginPath(); c.moveTo(cx + dx * 105, 128 + dy * 105); c.lineTo(cx + dx * (big ? 85 : 94), 128 + dy * (big ? 85 : 94)); c.stroke();
      if (big && i % step === 0) {
        c.fillStyle = '#e8e2cf'; c.font = 'bold 20px Arial, sans-serif';
        c.fillText(String(Math.round(v)), cx + dx * 66, 128 + dy * 66);
      }
    }
    c.fillStyle = '#b9b29e'; c.font = 'bold 17px Arial, sans-serif'; c.fillText(unit, cx, 180);
  };
  dial(128, 180, 4, 'km/h', 150);
  dial(640, 6, 4, '×1000 r/min', 4.5);
  // 中间：水温 / 油量
  c.strokeStyle = '#d8d1bd'; c.lineWidth = 5;
  for (const [y, a, l] of [[78, -0.4, '油量'], [184, 0.15, '水温']]) {
    c.beginPath(); c.arc(384, y + 24, 52, PI * 1.2, PI * 1.8); c.stroke();
    c.beginPath(); c.moveTo(384, y + 24); c.lineTo(384 + Math.sin(a) * 46, y + 24 - Math.cos(a) * 46); c.stroke();
    c.fillStyle = '#b9b29e'; c.font = 'bold 18px sans-serif'; c.textAlign = 'center'; c.fillText(l, 384, y + 36);
  }
  return canvasTexture(cv);
}

function glowTexture() {
  const [cv, c] = makeCanvas(128, 128);
  const g = c.createRadialGradient(64, 64, 2, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,90,60,0.95)'); g.addColorStop(0.35, 'rgba(255,30,10,0.35)'); g.addColorStop(1, 'rgba(255,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  return canvasTexture(cv);
}

// ───────────────────────── 合批容器 ─────────────────────────
class Batch {
  constructor() { this.map = new Map(); }
  /** color 仅用于 vertexColors 材质 */
  add(mat, geo, color) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    g.clearGroups();
    for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(g.attributes.position.count * 2, 2));
    if (mat.vertexColors) {
      const col = new THREE.Color(color ?? 0xffffff);
      const a = new Float32Array(g.attributes.position.count * 3);
      for (let i = 0; i < a.length; i += 3) { a[i] = col.r; a[i + 1] = col.g; a[i + 2] = col.b; }
      g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    }
    if (!this.map.has(mat)) this.map.set(mat, []);
    this.map.get(mat).push(g);
    return g;
  }
  build(parent, prefix, { cast = true, receive = true } = {}) {
    const out = [];
    for (const [mat, list] of this.map) {
      const merged = mergeGeometries(list, false);
      if (!merged) throw new Error(`vehicle.js: merge failed (${prefix}:${mat.name})`);
      list.forEach((g) => g.dispose());
      const mesh = new THREE.Mesh(merged, mat);
      mesh.name = `${prefix}:${mat.name}`;
      mesh.castShadow = cast && !mat.transparent;
      mesh.receiveShadow = receive && !mat.transparent;
      parent.add(mesh);
      out.push(mesh);
    }
    this.map.clear();
    return out;
  }
}

// ───────────────────────── 主体 ─────────────────────────
export function createVehicle() {
  const root = new THREE.Group();
  root.name = 'expeditionVehicle';

  const [paintMap, paintRough] = paintTextures();
  const decalMap = decalTexture();
  const std = (name, o) => Object.assign(new THREE.MeshStandardMaterial(o), { name });
  const M = {
    paint: Object.assign(new THREE.MeshPhysicalMaterial({
      map: paintMap, roughnessMap: paintRough, roughness: 1, metalness: 0.02,
      clearcoat: 0.45, clearcoatRoughness: 0.16,
    }), { name: 'paint' }),
    matte: std('matte', { vertexColors: true, roughness: 0.88, metalness: 0 }),
    semi: std('semi', { vertexColors: true, roughness: 0.42, metalness: 0.08 }),
    metal: std('metal', { vertexColors: true, roughness: 0.34, metalness: 0.78 }),
    fabric: std('fabric', { vertexColors: true, map: grainTexture(226, 56, true, 3), roughness: 0.96 }),
    tire: std('tire', { map: tireTexture(), color: 0xd8d6d2, roughness: 0.93 }),
    glass: std('glass', { map: glassTexture(), transparent: true, roughness: 0.06, metalness: 0.35, depthWrite: false }),
    decal: std('decal', { map: decalMap, roughness: 0.5, transparent: false, alphaTest: 0.35, polygonOffset: true, polygonOffsetFactor: -2 }),
    headLens: std('headLens', { color: 0xdfe6e4, roughness: 0.08, metalness: 0.55, emissive: 0xfff1cc, emissiveIntensity: 0.22 }),
    amber: std('amber', { color: 0xd8780c, roughness: 0.18, metalness: 0.1, emissive: 0x7a3600, emissiveIntensity: 0.35 }),
    tail: std('tailRed', { color: 0x7c0b08, roughness: 0.16, metalness: 0.15, emissive: 0xff1205, emissiveIntensity: 0.18 }),
  };

  const ext = new Batch();   // 外观静态件
  const gl = new Batch();    // 车窗（座舱模式隐藏）
  const int = new Batch();   // 内饰
  const hid = new Batch();   // 内饰中挡视线的件（座舱模式隐藏）

  const C = {
    black: 0x1b1c1b, rubber: 0x222321, plastic: 0x2e302e, chassis: 0x191817, steel: 0x8f8c84,
    silver: 0xc4c2bb, gunmetal: 0x55544f, rim: 0xbdb8aa, green: 0x5d6640, green2: 0x4a5434,
    khaki: 0x8d7d55, strap: 0x2b2a1f, webbing: 0x9a5b26, orange: 0xc8421b, orange2: 0xa93214,
    rust: 0x9c4526, mud: 0x6b5036,
  };
  const paint = (g) => ext.add(M.paint, paintUV(g.index ? g.toNonIndexed() : g));

  buildBody();
  buildFront();
  buildRear();
  buildRoof();
  buildUnder();
  buildInterior();

  // ── 车轮（几何共享：外侧 = +X）──
  const wheelParts = makeWheel();
  const addWheelTo = (batch, matrix) => {
    for (const [mat, geo] of wheelParts) {
      const g = geo.clone().applyMatrix4(matrix);
      if (!batch.map.has(mat)) batch.map.set(mat, []);
      batch.map.get(mat).push(g);
    }
  };
  // 后门备胎：外侧 +X → +Z
  addWheelTo(ext, new THREE.Matrix4().compose(
    new THREE.Vector3(0.17, 1.04, 2.27),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -PI / 2, 0)),
    new THREE.Vector3(0.95, 0.95, 0.95)));

  const wheels = [];
  for (const [name, x, z] of [['FL', -TRACK_X, FRONT_Z], ['FR', TRACK_X, FRONT_Z], ['RL', -TRACK_X, REAR_Z], ['RR', TRACK_X, REAR_Z]]) {
    const pivot = new THREE.Group(); pivot.name = `wheel${name}`; pivot.position.set(x, WHEEL_R, z);
    const spin = new THREE.Group(); pivot.add(spin);
    const flip = new THREE.Group(); spin.add(flip);
    if (x < 0) flip.rotation.y = PI;
    for (const [mat, geo] of wheelParts) {
      const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; flip.add(m);
    }
    root.add(pivot);
    wheels.push({ pivot, spin, front: z === FRONT_Z });
  }

  ext.build(root, 'body');
  const glassMeshes = gl.build(root, 'glass', { cast: false, receive: false });
  glassMeshes.forEach((m) => (m.renderOrder = 2));
  int.build(root, 'interior', { cast: false, receive: true });
  const hiddenInCockpit = hid.build(root, 'visor', { cast: false });

  // ── 独立命名灯具（position 即灯位，便于主程序测方向 / 挂灯）──
  const lensGeo = () => cyl(0.088, 0.096, 0.035, 24).rotateX(PI / 2);
  const headLamp = new THREE.Mesh(lensGeo(), M.headLens);
  headLamp.name = 'headLamp'; headLamp.position.set(-0.69, 0.99, -2.212); root.add(headLamp);
  const headLampR = new THREE.Mesh(headLamp.geometry, M.headLens);
  headLampR.name = 'headLamp'; headLampR.position.set(0.69, 0.99, -2.212); root.add(headLampR);

  const tailGeo = rbox(0.115, 0.17, 0.05, 0.022);
  const tailLamp = new THREE.Mesh(tailGeo, M.tail);
  tailLamp.name = 'tailLamp'; tailLamp.position.set(-0.805, 1.045, 2.168); root.add(tailLamp);
  const tailLampR = new THREE.Mesh(tailGeo, M.tail);
  tailLampR.name = 'tailLamp'; tailLampR.position.set(0.805, 1.045, 2.168); root.add(tailLampR);

  const glowMat = new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  glowMat.name = 'brakeGlow';
  const glowGeo = mergeGeometries([-0.805, 0.805].map((x) => new THREE.PlaneGeometry(0.46, 0.46).translate(x, 1.045, 2.205)));
  const glow = new THREE.Mesh(glowGeo, glowMat); glow.name = 'brakeGlow'; glow.visible = false; glow.renderOrder = 3; root.add(glow);

  // ── 方向盘 ──
  const column = new THREE.Group(); column.position.set(EYE[0], 1.212, -0.365); column.rotation.x = -0.42; root.add(column);
  const steeringWheel = new THREE.Group(); steeringWheel.name = 'steeringWheel'; column.add(steeringWheel);
  {
    const b = new Batch();
    b.add(M.semi, new THREE.TorusGeometry(0.19, 0.017, 12, 56), 0x252320);
    for (const a of [PI, 0, -PI / 2]) {
      b.add(M.semi, rod([0, 0, -0.02], [Math.cos(a) * 0.185, Math.sin(a) * 0.185, 0], 0.012), 0x2b2925);
      b.add(M.metal, rod([Math.cos(a) * 0.055, Math.sin(a) * 0.055, -0.002], [Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0.004], 0.006), C.steel);
    }
    b.add(M.semi, place(rbox(0.12, 0.08, 0.035, 0.022), 0, 0, -0.012), 0x2b2925);
    b.add(M.metal, place(cyl(0.022, 0.022, 0.006, 20), 0, 0, 0.008, PI / 2), C.silver);
    // 12 点方向回正标记
    b.add(M.semi, place(box(0.011, 0.036, 0.036), 0, 0.19, 0), C.rust);
    b.build(steeringWheel, 'steer', { cast: false });
  }

  // ── 仪表 ──
  const cluster = new THREE.Group(); cluster.position.set(EYE[0], 1.35, -0.494); cluster.rotation.x = -0.45; root.add(cluster);
  const gaugeMap = gaugeTexture();
  const gaugeMat = std('gauge', { map: gaugeMap, emissive: 0xffffff, emissiveMap: gaugeMap, emissiveIntensity: 0.55, roughness: 0.35 });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.1), gaugeMat); face.name = 'gauges'; cluster.add(face);
  const needleMat = new THREE.MeshBasicMaterial({ color: 0xff5a24 }); needleMat.name = 'needle';
  const needleGeo = box(0.0035, 0.043, 0.002).translate(0, 0.017, 0);
  const needles = [-0.1, 0.1].map((x) => {
    const n = new THREE.Mesh(needleGeo, needleMat); n.position.set(x, 0, 0.004); n.rotation.z = 2.2; cluster.add(n); return n;
  });

  // ── 挂饰（绳结 + 珠串 + 红流苏）──
  const charm = new THREE.Group(); charm.name = 'charm'; charm.position.set(0.0, 1.825, -0.475); root.add(charm);
  {
    const b = new Batch();
    b.add(M.matte, rod([0, 0, 0], [0, -0.092, 0], 0.0018, 5), 0x6b2a1c);
    const beads = [[0.04, 0.008, 0x8a5a2b], [0.056, 0.008, 0x2e8c86], [0.072, 0.008, 0x8a5a2b]];
    for (const [y, rad, col] of beads) b.add(M.semi, place(new THREE.SphereGeometry(rad, 12, 8), 0, -y, 0), col);
    b.add(M.semi, place(cyl(0.024, 0.024, 0.009, 20), 0, -0.108, 0, PI / 2), 0xb98a35);
    b.add(M.semi, place(cyl(0.012, 0.012, 0.011, 16), 0, -0.108, 0, PI / 2), 0x2e8c86);
    b.add(M.matte, place(new THREE.SphereGeometry(0.009, 10, 8), 0, -0.137, 0), 0xc8421b);
    b.add(M.matte, place(cyl(0.008, 0.017, 0.055, 12), 0, -0.17, 0), 0xb22a1a);
    b.build(charm, 'charm', { cast: false });
  }

  // ── 天线 + 经幡小旗 ──
  const antenna = new THREE.Group(); antenna.name = 'antenna'; antenna.position.set(-0.93, 1.3, 2.02); root.add(antenna);
  {
    const b = new Batch();
    b.add(M.metal, rod([0, 0, 0], [0, 1.36, 0], 0.006, 6), C.gunmetal);
    b.add(M.semi, place(cyl(0.018, 0.024, 0.09, 10), 0, 0.02, 0), C.black);
    [0x2d63b0, 0xe8e2d0, 0xb9331f, 0x2f7d4a, 0xd8a623].forEach((col, i) => {
      const y = 1.34 - i * 0.105;
      const s = polyShape([[0, 0], [0.17, -0.012], [0.125, -0.04], [0.162, -0.076], [0, -0.066]]);
      b.add(M.matte, place(panel(s, 0.003, 0), 0, y, 0, 0, -PI / 2, 0), col); // 旗面沿 +Z 向后飘
    });
    b.build(antenna, 'antenna', { receive: false });
  }

  // ── 镜面：一台后置相机 → 一张 RT，三面镜子各取一块并水平翻转 ──
  // 仅座舱模式使用。主程序在画完主画面后调用 renderMirrors()（复用本帧阴影贴图）。
  const mirrorTarget = new THREE.WebGLRenderTarget(MIRROR_W, MIRROR_H, {
    colorSpace: THREE.SRGBColorSpace, samples: 4, generateMipmaps: false,
  });
  const mirrorCam = new THREE.PerspectiveCamera(MIRROR_FOV, MIRROR_W / MIRROR_H, 0.3, 1500); // far > 天空球半径 1000
  const mirrorTilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.052, PI, 0, 'YXZ')); // 朝 +Z（车后），略俯
  const mirrorMat = new THREE.MeshBasicMaterial({ map: mirrorTarget.texture, color: 0xe4ebef, fog: false, toneMapped: false });
  mirrorMat.name = 'liveMirror';

  const rearview = new THREE.Group(); rearview.name = 'rearviewMirror';
  rearview.position.set(0, 1.855, -0.49); rearview.rotation.set(0.12, -0.36, 0, 'YXZ'); root.add(rearview);
  {
    const b = new Batch();
    b.add(M.semi, rbox(0.25, 0.092, 0.03, 0.026), C.black);
    b.add(M.metal, place(rbox(0.228, 0.072, 0.006, 0.002), 0, 0, 0.0142), 0x9fb4c2);
    b.build(rearview, 'rearview', { cast: false });
  }

  // 参数：名称、父节点、镜面宽高、圆角、取景中心(u 按镜中从左到右, v)、取景高度
  const liveMirrors = [
    ['mirrorInterior', rearview, 0.224, 0.068, 0.02, 0.5, 0.545, 0.62, 0, 0, 0.0178, 0],
    ['mirrorLeft', root, 0.114, 0.172, 0.018, 0.265, 0.47, 0.9, -1.103, 1.445, -0.635, 0.16],
    ['mirrorRight', root, 0.114, 0.172, 0.018, 0.735, 0.47, 0.9, 1.103, 1.445, -0.635, -0.16],
  ].map(([name, parent, w, h, r, cu, cv, dv, x, y, z, yaw]) => {
    const mesh = new THREE.Mesh(mirrorGeometry(w, h, r, cu, cv, dv), mirrorMat);
    mesh.name = name;
    // 车外镜：沿镜面法线抬出金属底板，避免深度打架
    const lift = parent === root ? 0.0052 : 0;
    mesh.position.set(x + Math.sin(yaw) * lift, y, z + Math.cos(yaw) * lift);
    mesh.rotation.y = yaw;
    mesh.visible = false; // 首次渲染出画面前保持原金属镜面
    parent.add(mesh);
    return mesh;
  });

  let mirrorValid = false, mirrorDue = 0;
  const setLive = (on) => { for (const m of liveMirrors) m.visible = on; };
  /** 瞬移 / 重开后调用：下一次 renderMirrors 立即刷新 */
  function invalidateMirrors() { mirrorValid = false; setLive(false); }

  /** 启动时调用一次：离屏目标用的是另一套着色器变体，预编译可免首次进车内卡顿 */
  function prewarmMirrors(renderer, scene) {
    const target = renderer.getRenderTarget(), face = renderer.getActiveCubeFace(), mip = renderer.getActiveMipmapLevel();
    try {
      renderer.setRenderTarget(mirrorTarget);
      renderer.compile(scene, mirrorCam);
    } finally {
      renderer.setRenderTarget(target, face, mip);
    }
  }

  /**
   * 在主画面渲染之后调用。限频约 15fps；hold=true（暂停）时只做必要的首帧。
   * 返回 true 表示镜面刚刚启用，主程序需补画一次主画面。
   * 渲染器状态原样恢复；会把相机相关的跟随物（如天空球）移到后置相机处，由主程序复位。
   */
  function renderMirrors(renderer, scene, now = performance.now(), hold = false) {
    if (!cockpitState) return false;
    const first = !mirrorValid;
    if (!first && (hold || now < mirrorDue - 4)) return false;
    // 按节拍累计，低帧率下平均仍接近 15fps；掉帧后不连续补画
    mirrorDue = first ? now + MIRROR_INTERVAL : Math.max(mirrorDue + MIRROR_INTERVAL, now + 40);

    root.updateWorldMatrix(true, false);
    mirrorCam.position.set(0, 1.8, 2.5).applyMatrix4(root.matrixWorld);
    root.getWorldQuaternion(mirrorCam.quaternion).multiply(mirrorTilt);

    const target = renderer.getRenderTarget(), face = renderer.getActiveCubeFace(), mip = renderer.getActiveMipmapLevel();
    const shadows = renderer.shadowMap, autoUpdate = shadows.autoUpdate, needsUpdate = shadows.needsUpdate;
    const { calls, triangles, points, lines } = renderer.info.render;
    const visible = root.visible;
    try {
      root.visible = false; // 车身不挡镜头；镜面自身也不参与，杜绝 RT 反馈环
      shadows.autoUpdate = false; shadows.needsUpdate = false;
      renderer.setRenderTarget(mirrorTarget);
      renderer.render(scene, mirrorCam);
    } finally {
      root.visible = visible;
      shadows.autoUpdate = autoUpdate; shadows.needsUpdate = needsUpdate;
      renderer.setRenderTarget(target, face, mip);
      Object.assign(renderer.info.render, { calls, triangles, points, lines }); // frame 计数不回拨
    }
    if (first) { mirrorValid = true; setLive(true); }
    return first;
  }

  // ─────────── 动画状态 ───────────
  let spinAngle = 0, steerVis = 0, lastSpeed = 0, accel = 0, time = 0, inited = false;
  const pend = { x: 0, z: 0, vx: 0, vz: 0 };
  let cockpitState = null;

  function update(dt = 0, speed = 0, steer = 0, brake = false, cockpit = false) {
    dt = Math.min(Math.max(dt || 0, 0), 0.1);
    speed = Number.isFinite(speed) ? speed : 0;
    steer = THREE.MathUtils.clamp(Number.isFinite(steer) ? steer : 0, -1, 1);
    time += dt;
    if (!inited) { lastSpeed = speed; inited = true; }

    steerVis += (steer - steerVis) * (1 - Math.exp(-14 * dt));
    spinAngle = (spinAngle - (speed * dt) / WHEEL_R) % (PI * 2);
    for (const w of wheels) {
      w.spin.rotation.x = spinAngle;
      if (w.front) w.pivot.rotation.y = -steerVis * MAX_STEER;
    }
    steeringWheel.rotation.z = -steerVis * 2.3;

    M.tail.emissiveIntensity = brake ? 2.4 : 0.18;
    M.tail.color.setHex(brake ? 0xc0140c : 0x7c0b08);
    glow.visible = !!brake && !cockpit;

    if (cockpit !== cockpitState) {
      cockpitState = cockpit;
      for (const m of [...glassMeshes, ...hiddenInCockpit]) m.visible = !cockpit;
      antenna.visible = !cockpit;
      invalidateMirrors(); // 进入座舱立即刷新；离开则恢复静态镜面
    }

    const kmh = Math.abs(speed) * 3.6;
    const rpm = 0.8 + Math.min(kmh / 40, 1) * 1.4 + ((kmh % 40) / 40) * 1.2;
    needles[0].rotation.z = 2.2 - (Math.min(kmh, 180) / 180) * 4.4;
    needles[1].rotation.z = 2.2 - (Math.min(rpm, 6) / 6) * 4.4;

    if (dt > 0) {
      const a = THREE.MathUtils.clamp((speed - lastSpeed) / dt, -9, 9);
      accel += (a - accel) * (1 - Math.exp(-6 * dt));
      lastSpeed = speed;
      const aLat = THREE.MathUtils.clamp(speed * speed * Math.tan(steerVis * MAX_STEER) / (REAR_Z - FRONT_Z), -5, 5);
      const bump = Math.min(Math.abs(speed) / 15, 1);
      // 前加速 → 后摆(+Z) = rotation.x<0；右转 → 左摆(-X) = rotation.z<0
      const tx = -Math.atan(accel / 9.8) * 0.8 + Math.sin(time * 9.7) * 0.035 * bump;
      const tz = -Math.atan(aLat / 9.8) * 0.8 + Math.sin(time * 7.3 + 1) * 0.05 * bump;
      const n = Math.ceil(dt / (1 / 120)), h = dt / n;
      for (let i = 0; i < n; i++) {
        pend.vx += ((tx - pend.x) * 52 - pend.vx * 1.7) * h; pend.x += pend.vx * h;
        pend.vz += ((tz - pend.z) * 52 - pend.vz * 1.7) * h; pend.z += pend.vz * h;
      }
      charm.rotation.x = THREE.MathUtils.clamp(pend.x, -0.7, 0.7);
      charm.rotation.z = THREE.MathUtils.clamp(pend.z, -0.7, 0.7);
      const wind = Math.min(Math.abs(speed) / 30, 1);
      antenna.rotation.x = Math.sign(speed) * wind * 0.2 + Math.sin(time * 11) * 0.018 * wind;
      antenna.rotation.z = Math.sin(time * 6.1) * 0.012 * (0.3 + wind);
    }
  }
  update(0, 0, 0, false, false);

  return { root, update, eye: new THREE.Vector3(...EYE), renderMirrors, invalidateMirrors, prewarmMirrors };

  // ═══════════════════════ 构件 ═══════════════════════

  function buildBody() {
    const archPts = (cz) => [[cz - 0.52, 0.57], [cz - 0.43, 0.87], [cz - 0.26, 0.995], [cz + 0.26, 0.995], [cz + 0.43, 0.87], [cz + 0.52, 0.57]];
    const flarePts = (cz) => [[cz - 0.63, 0.57], [cz - 0.51, 0.945], [cz - 0.30, 1.085], [cz + 0.30, 1.085], [cz + 0.51, 0.945], [cz + 0.63, 0.57]];
    const sideShape = polyShape([
      [-2.16, 0.62], ...archPts(FRONT_Z), ...archPts(REAR_Z), [2.14, 0.60],
      [2.14, BELT_Y], [-0.80, BELT_Y], [-0.80, 1.17], [-2.16, 1.125],
    ]);
    const windows = [
      [[-0.67, 1.335], [0.22, 1.335], [0.22, 1.855], [-0.47, 1.855]],
      [[0.34, 1.335], [1.17, 1.335], [1.17, 1.855], [0.34, 1.855]],
      [[1.30, 1.335], [2.02, 1.335], [2.02, 1.855], [1.30, 1.855]],
    ];
    const greenShape = polyShape([[-0.815, BELT_Y], [2.14, BELT_Y], [2.14, 1.945], [-0.56, 1.945]]);
    for (const w of windows) greenShape.holes.push(roundedPath(w, 0.075, new THREE.Path()));

    for (const s of [-1, 1]) {
      paint(sidePanel(sideShape, s, 0.90, 0.07, 0.018));
      paint(tumble(sidePanel(greenShape, s, 0.90, 0.055, 0.012)));

      // 车窗：橡胶密封 + 亮条 + 玻璃
      windows.forEach((w, i) => {
        const seal = roundedPath(grow(w, 0.024), 0.095);
        seal.holes.push(roundedPath(grow(w, -0.012), 0.065, new THREE.Path()));
        ext.add(M.semi, tumble(sidePanel(seal, s, 0.912, 0.022, 0.006)), C.black);
        const trim = roundedPath(grow(w, 0.004), 0.078);
        trim.holes.push(roundedPath(grow(w, -0.004), 0.072, new THREE.Path()));
        ext.add(M.metal, tumble(sidePanel(trim, s, 0.915, 0.006, 0)), C.silver);
        const glass = boundsUV(sidePanel(roundedPath(w, 0.075), s, 0.874, 0.004, 0));
        gl.add(M.glass, tumble(glass));
        if (i === 0) ext.add(M.semi, tumble(place(box(0.012, 0.52, 0.018), s * 0.91, 1.59, -0.30)), C.black); // 三角窗分隔条
      });

      // 轮拱外扩（黑色工程塑料）+ 螺丝
      for (const cz of [FRONT_Z, REAR_Z]) {
        const ring = polyShape([...flarePts(cz), ...archPts(cz).reverse()]);
        ext.add(M.matte, sidePanel(ring, s, 1.0, 0.13, 0.022), C.plastic);
        for (const [z, y] of flarePts(cz).map((p, i) => [(p[0] + archPts(cz)[i][0]) / 2, (p[1] + archPts(cz)[i][1]) / 2]).slice(1, 5)) {
          ext.add(M.metal, place(cyl(0.012, 0.012, 0.008, 8), s * 1.002, y, z, 0, 0, PI / 2), C.gunmetal);
        }
        // 轮舱内衬
        ext.add(M.matte, place(box(0.05, 0.56, 1.1), s * 0.53, 0.77, cz), C.chassis);
        ext.add(M.matte, place(box(0.36, 0.035, 0.62), s * 0.70, 1.02, cz), C.chassis);
      }

      // 门槛踏板
      ext.add(M.semi, place(rbox(0.17, 0.055, 1.52, 0.022), s * 0.93, 0.49, -0.09), C.black);
      ext.add(M.metal, rod([s * 0.995, 0.485, -0.83], [s * 0.995, 0.485, 0.65], 0.028), C.gunmetal);
      for (let k = 0; k < 9; k++) ext.add(M.matte, place(box(0.13, 0.008, 0.035), s * 0.92, 0.522, -0.68 + k * 0.15), C.mud);
      ext.add(M.matte, place(rbox(0.04, 0.06, 1.55, 0.012), s * 0.895, 0.60, -0.09), C.plastic);

      // 防擦条、门把手、铰链
      ext.add(M.semi, place(rbox(0.022, 0.05, 1.93, 0.009), s * 0.908, 0.985, -0.215), C.black);
      for (const z of [0.12, 1.04]) {
        ext.add(M.semi, place(rbox(0.012, 0.075, 0.17, 0.006), s * 0.902, 1.18, z), C.gunmetal);
        ext.add(M.semi, place(rbox(0.03, 0.03, 0.13, 0.012), s * 0.918, 1.19, z), C.black);
      }
      for (const z of [-0.74, 0.33]) for (const y of [0.83, 1.17]) {
        ext.add(M.semi, place(rbox(0.025, 0.075, 0.045, 0.008), s * 0.91, y, z), C.black);
      }

      // 后视镜
      ext.add(M.semi, pipe([[s * 0.89, 1.29, -0.74], [s * 1.06, 1.33, -0.70], [s * 1.10, 1.37, -0.68]], 0.016, 10), C.black);
      ext.add(M.semi, pipe([[s * 0.87, 1.47, -0.70], [s * 1.04, 1.54, -0.69], [s * 1.10, 1.52, -0.68]], 0.009, 10), C.black);
      ext.add(M.semi, place(rbox(0.15, 0.215, 0.085, 0.035, 3), s * 1.11, 1.445, -0.68, 0, s * -0.16, 0), C.black);
      ext.add(M.metal, place(rbox(0.122, 0.18, 0.008, 0.003), s * 1.103, 1.445, -0.635, 0, s * -0.16, 0), 0xaebfca);

      // A/B/C 柱底座排水槽
      ext.add(M.semi, rod([s * 0.86, 1.938, -0.56], [s * 0.86, 1.938, 2.15], 0.017), C.gunmetal);

      // 侧面字样（仅前门）
      const word = atlasPlane(0.82, 0.178, 0, 352, 588, 128);
      ext.add(M.decal, place(word, s * 0.9045, 0.855, -0.245, 0, s * PI / 2, 0));
      const no = atlasPlane(0.40, 0.1, 602, 366, 412, 104);
      ext.add(M.decal, place(no, s * 0.9045, 0.855, 0.53, 0, s * PI / 2, 0));
    }
    // 左侧油箱盖
    ext.add(M.semi, place(cyl(0.085, 0.085, 0.012, 24), -0.902, 1.17, 1.66, 0, 0, PI / 2), C.gunmetal);
    ext.add(M.metal, place(cyl(0.05, 0.05, 0.022, 16), -0.906, 1.17, 1.66, 0, 0, PI / 2), C.silver);

    // 车顶
    paint(place(rbox(1.73, 0.085, 2.73, 0.04, 3), 0, 1.968, 0.79));
    for (const x of [-0.42, 0, 0.42]) paint(place(rbox(0.09, 0.025, 2.35, 0.012), x, 2.012, 0.83));

    // 风挡框（绕下沿后倾 21.8°）
    const rake = Math.atan2(0.26, 0.65);
    const outer = [[-0.895, -0.01], [0.895, -0.01], [0.845, 0.715], [-0.845, 0.715]];
    const hole = [[-0.815, 0.04], [0.815, 0.04], [0.775, 0.655], [-0.775, 0.655]];
    const frame = roundedPath(outer, 0.045);
    frame.holes.push(roundedPath(hole, 0.075, new THREE.Path()));
    paint(place(panel(frame, 0.055, 0.014), 0, BELT_Y, -0.83, rake));
    const seal = roundedPath(grow(hole, 0.024), 0.092);
    seal.holes.push(roundedPath(grow(hole, -0.01), 0.068, new THREE.Path()));
    ext.add(M.semi, place(panel(seal, 0.068, 0.006), 0, BELT_Y, -0.837, rake), C.black);
    gl.add(M.glass, place(boundsUV(panel(roundedPath(hole, 0.075), 0.003, 0)), 0, BELT_Y, -0.808, rake));

    // 雨刮
    for (const x of [-0.42, 0.34]) {
      ext.add(M.semi, rod([x, 1.287, -0.862], [x + 0.30, 1.322, -0.846], 0.008), C.black);
      ext.add(M.matte, rod([x + 0.04, 1.318, -0.850], [x + 0.46, 1.33, -0.842], 0.007), C.rubber);
      ext.add(M.metal, place(cyl(0.018, 0.018, 0.02, 10), x, 1.285, -0.862), C.gunmetal);
    }
    // 前围通风板
    paint(place(rbox(1.77, 0.07, 0.15, 0.022), 0, 1.232, -0.855));
    ext.add(M.matte, place(box(1.45, 0.012, 0.055), 0, 1.268, -0.875), C.black);

    // 涉水喉（右侧 A 柱）
    ext.add(M.semi, pipe([[0.90, 1.04, -1.02], [0.975, 1.08, -0.98], [0.975, 1.30, -0.86], [0.95, 2.02, -0.56]], 0.052, 14, 12), C.black);
    ext.add(M.semi, place(rbox(0.14, 0.13, 0.2, 0.05, 3), 0.95, 2.07, -0.56), C.black);
    for (let k = 0; k < 4; k++) ext.add(M.matte, place(box(0.11, 0.008, 0.008), 0.95, 2.035 + k * 0.022, -0.662), 0x050505);

    // 后轮挡泥板
    for (const s of [-1, 1]) {
      ext.add(M.matte, place(rbox(0.31, 0.36, 0.022, 0.008), s * 0.82, 0.43, 1.86), C.rubber);
      ext.add(M.matte, place(box(0.28, 0.1, 0.004), s * 0.82, 0.31, 1.873), C.mud);
      ext.add(M.matte, place(rbox(0.31, 0.3, 0.022, 0.008), s * 0.82, 0.47, -0.93), C.rubber);
    }
  }

  function buildFront() {
    // 发动机盖（侧剖面挤出）
    const hood = polyShape([[-2.15, 1.09], [-0.91, 1.13], [-0.91, 1.252], [-1.7, 1.225], [-2.08, 1.19], [-2.15, 1.155]]);
    paint(sidePanel(hood, 1, 0.71, 1.42, 0.03));
    const bulge = polyShape([[-1.98, 1.19], [-0.93, 1.23], [-0.93, 1.285], [-1.78, 1.245]]);
    paint(sidePanel(bulge, 1, 0.34, 0.68, 0.022));
    for (const s of [-1, 1]) {
      paint(place(rbox(0.175, 0.075, 1.32, 0.03, 3), s * 0.806, 1.116, -1.50, -0.032));
      // 翼子板顶防滑板 & 示宽灯
      ext.add(M.matte, place(box(0.11, 0.008, 0.55), s * 0.81, 1.163, -1.28, -0.032), C.plastic);
      ext.add(M.semi, place(rbox(0.05, 0.035, 0.09, 0.014), s * 0.82, 1.14, -2.05), C.black);
      ext.add(M.amber, place(rbox(0.035, 0.022, 0.05, 0.008), s * 0.82, 1.167, -2.05));
      // 盖扣
      ext.add(M.semi, place(rbox(0.04, 0.02, 0.085, 0.008), s * 0.712, 1.185, -1.88), C.black);
      for (let k = 0; k < 5; k++) ext.add(M.matte, place(box(0.14, 0.008, 0.022), s * 0.5, 1.246 - k * 0.0012, -1.16 - k * 0.052, -0.03), C.black);
    }
    // 前脸
    paint(place(rbox(1.80, 0.48, 0.09, 0.028), 0, 0.90, -2.135));
    ext.add(M.matte, place(rbox(1.04, 0.33, 0.025, 0.01), 0, 0.94, -2.182), 0x080908);
    for (let k = 0; k < 6; k++) ext.add(M.metal, place(rbox(1.0, 0.016, 0.018, 0.006), 0, 0.81 + k * 0.052, -2.198), C.gunmetal);
    for (const x of [-0.34, 0, 0.34]) ext.add(M.semi, place(box(0.022, 0.31, 0.02), x, 0.94, -2.205), C.black);
    for (const s of [-1, 1]) {
      ext.add(M.semi, place(rbox(0.30, 0.27, 0.035, 0.045), s * 0.69, 0.985, -2.178), C.black);
      ext.add(M.metal, place(new THREE.TorusGeometry(0.103, 0.015, 8, 28), s * 0.69, 0.99, -2.205), C.silver);
      ext.add(M.amber, place(rbox(0.19, 0.06, 0.035, 0.012), s * 0.70, 0.775, -2.19));
      // 前保险杠端头
      ext.add(M.semi, place(rbox(0.23, 0.2, 0.19, 0.055, 3), s * 0.86, 0.60, -2.21, 0, s * -0.22, 0), C.black);
      // 护杠
      ext.add(M.semi, pipe([[s * 0.42, 0.62, -2.29], [s * 0.42, 1.05, -2.30], [s * 0.20, 1.09, -2.30]], 0.032, 8), C.black);
      ext.add(M.metal, place(new THREE.TorusGeometry(0.045, 0.014, 6, 16), s * 0.62, 0.55, -2.31), C.rust);
    }
    ext.add(M.semi, rod([-0.21, 1.09, -2.30], [0.21, 1.09, -2.30], 0.032), C.black);
    ext.add(M.semi, place(rbox(1.66, 0.19, 0.17, 0.035), 0, 0.60, -2.215), C.black);
    ext.add(M.metal, place(cyl(0.075, 0.075, 0.42, 16), 0, 0.73, -2.235, 0, 0, PI / 2), C.gunmetal);
    for (const x of [-0.25, 0.25]) ext.add(M.semi, place(rbox(0.09, 0.17, 0.16, 0.02), x, 0.73, -2.23), C.black);
    const plate = atlasPlane(0.44, 0.14, 0, 0, 512, 166);
    ext.add(M.decal, place(plate, 0, 0.595, -2.303, 0, PI, 0));
  }

  function buildRear() {
    // 后墙（含后窗开口）
    const wall = polyShape([[-0.895, 0.60], [0.895, 0.60], [0.895, BELT_Y], [0.842, 1.95], [-0.842, 1.95], [-0.895, BELT_Y]]);
    const win = [[-0.58, 1.375], [0.64, 1.375], [0.62, 1.84], [-0.58, 1.84]];
    wall.holes.push(roundedPath(win, 0.085, new THREE.Path()));
    paint(place(panel(wall, 0.06, 0.016), 0, 0, 2.09));
    const seal = roundedPath(grow(win, 0.028), 0.108);
    seal.holes.push(roundedPath(grow(win, -0.012), 0.073, new THREE.Path()));
    ext.add(M.semi, place(panel(seal, 0.022, 0.007), 0, 0, 2.142), C.black);
    gl.add(M.glass, place(boundsUV(panel(roundedPath(win, 0.085), 0.004, 0)), 0, 0, 2.125));
    // 后雨刮 + 加热丝
    ext.add(M.semi, rod([0.05, 1.42, 2.175], [-0.36, 1.53, 2.17], 0.008), C.black);
    ext.add(M.matte, rod([-0.18, 1.45, 2.168], [-0.50, 1.60, 2.166], 0.007), C.rubber);
    for (let k = 0; k < 6; k++) gl.add(M.glass, place(boundsUV(box(1.08, 0.004, 0.001).toNonIndexed()), 0.02, 1.46 + k * 0.062, 2.132));

    // 后门铰链（右侧）与把手
    for (const y of [0.83, 1.23, 1.64]) {
      ext.add(M.semi, place(rbox(0.16, 0.055, 0.03, 0.01), 0.79, y, 2.163), C.black);
      ext.add(M.metal, place(cyl(0.022, 0.022, 0.085, 10), 0.855, y, 2.172), C.gunmetal);
    }
    ext.add(M.semi, place(rbox(0.07, 0.17, 0.035, 0.014), -0.64, 1.22, 2.162), C.black);
    ext.add(M.metal, place(rbox(0.04, 0.12, 0.025, 0.01), -0.64, 1.22, 2.188), C.silver);

    // 备胎支架
    ext.add(M.semi, place(rbox(0.46, 0.46, 0.04, 0.012), 0.17, 1.04, 2.17), C.black);

    // 尾灯壳 + 转向 / 倒车灯（红色刹车灯为独立 mesh tailLamp）
    for (const s of [-1, 1]) {
      ext.add(M.semi, place(rbox(0.155, 0.44, 0.045, 0.018), s * 0.805, 0.945, 2.148), C.black);
      ext.add(M.amber, place(rbox(0.115, 0.095, 0.045, 0.018), s * 0.805, 0.895, 2.168));
      ext.add(M.headLens, place(rbox(0.115, 0.075, 0.042, 0.015), s * 0.805, 0.795, 2.167));
      for (const y of [1.01, 1.045, 1.08]) ext.add(M.semi, place(box(0.11, 0.005, 0.006), s * 0.805, y, 2.194), 0x5a0704);
      // 护灯栏
      ext.add(M.semi, pipe([[s * 0.73, 0.75, 2.17], [s * 0.73, 0.75, 2.22], [s * 0.885, 0.75, 2.22], [s * 0.885, 0.75, 2.17]], 0.009, 8), C.black);
      // 角部保护板（花纹铝）
      ext.add(M.metal, place(rbox(0.035, 0.30, 0.012, 0.005), s * 0.878, 0.73, 2.152), C.steel);
    }

    // 后保险杠 + 踏步 + 拖钩
    ext.add(M.semi, place(rbox(1.82, 0.16, 0.15, 0.04), 0, 0.575, 2.20), C.black);
    ext.add(M.metal, place(rbox(0.78, 0.018, 0.13, 0.006), 0.1, 0.66, 2.215), C.steel);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) {
      ext.add(M.metal, place(box(0.035, 0.006, 0.012), -0.24 + i * 0.045, 0.672, 2.185 + j * 0.055, 0, (i + j) % 2 ? 0.7 : -0.7, 0), C.silver);
    }
    for (const s of [-1, 1]) {
      ext.add(M.amber, place(rbox(0.12, 0.045, 0.02, 0.008), s * 0.70, 0.575, 2.28));
      ext.add(M.metal, place(new THREE.TorusGeometry(0.043, 0.015, 8, 16), s * 0.50, 0.49, 2.24), C.rust);
    }
    ext.add(M.metal, place(box(0.1, 0.1, 0.18), 0, 0.47, 2.22), C.gunmetal);
    ext.add(M.metal, place(new THREE.SphereGeometry(0.04, 12, 8), 0, 0.53, 2.31), C.silver);

    // 蓝牌 + 牌架
    ext.add(M.semi, place(rbox(0.48, 0.175, 0.022, 0.008), -0.47, 0.80, 2.158), C.black);
    ext.add(M.decal, place(atlasPlane(0.44, 0.143, 0, 0, 512, 166), -0.47, 0.80, 2.1715));
    for (const x of [-0.60, -0.34]) ext.add(M.semi, place(rbox(0.06, 0.02, 0.035, 0.007), x, 0.90, 2.168), C.black);
    // 探险贴
    ext.add(M.decal, place(atlasPlane(0.30, 0.075, 0, 192, 512, 128), -0.375, 1.305, 2.1535));
    ext.add(M.decal, place(atlasPlane(0.155, 0.155, 512, 0, 256, 256), 0.765, 1.45, 2.1535));

    // 爬梯（左侧）
    const lx = [-0.775, -0.535];
    for (const x of lx) {
      ext.add(M.semi, pipe([[x, 1.14, 2.15], [x, 1.14, 2.235], [x, 1.98, 2.235], [x, 2.24, 2.17], [x, 2.24, 2.07]], 0.019, 12), C.black);
      ext.add(M.semi, rod([x, 1.90, 2.14], [x, 1.90, 2.235], 0.012), C.black);
      for (const y of [1.14, 1.90]) ext.add(M.metal, place(rbox(0.055, 0.07, 0.015, 0.006), x, y, 2.157), C.gunmetal);
    }
    for (let y = 1.25; y < 2.0; y += 0.19) {
      ext.add(M.metal, rod([lx[0], y, 2.235], [lx[1], y, 2.235], 0.015), C.gunmetal);
      ext.add(M.matte, rod([lx[0] + 0.05, y + 0.004, 2.238], [lx[1] - 0.05, y + 0.004, 2.238], 0.017), C.rubber);
    }
    // 排气管
    ext.add(M.metal, pipe([[0.48, 0.45, 1.6], [0.56, 0.42, 1.95], [0.60, 0.40, 2.22]], 0.04, 8), C.gunmetal);
    ext.add(M.matte, place(cyl(0.031, 0.031, 0.01, 12), 0.601, 0.399, 2.222, PI / 2), 0x030303);
  }

  function buildRoof() {
    const X = 0.79, Y = 2.085, Z0 = -0.40, Z1 = 2.10, H = 2.225;
    const bar = (a, b, r = 0.021, col = C.black) => ext.add(M.semi, rod(a, b, r), col);
    ext.add(M.semi, pipe([[-X, Y, Z0], [X, Y, Z0], [X, Y, Z1], [-X, Y, Z1], [-X, Y, Z0 + 0.1]], 0.025, 30), C.black);
    for (let z = Z0 + 0.22; z < Z1; z += 0.25) bar([-X, Y, z], [X, Y, z], 0.016, C.plastic);
    ext.add(M.semi, pipe([[-X, H, Z0 + 0.34], [-X, H, Z1], [X, H, Z1], [X, H, Z0 + 0.34]], 0.019, 30), C.black);
    for (const s of [-1, 1]) {
      bar([s * X, H, Z0 + 0.34], [s * X, Y, Z0 + 0.06], 0.019);
      for (const z of [0.0, 0.52, 1.04, 1.56, Z1]) {
        bar([s * X, Y, z], [s * X, H, z], 0.014);
        ext.add(M.semi, rod([s * X, Y, z], [s * 0.855, 1.95, z], 0.018), C.gunmetal);
        ext.add(M.metal, place(rbox(0.055, 0.04, 0.08, 0.012), s * 0.855, 1.952, z), C.gunmetal);
      }
    }
    for (const x of [-0.27, 0.27]) bar([x, Y, Z1], [x, H, Z1], 0.012);

    // 车顶射灯
    for (const x of [-0.48, -0.17, 0.17, 0.48]) {
      ext.add(M.semi, place(cyl(0.085, 0.062, 0.09, 18), x, 2.165, -0.44, -PI / 2), C.black);
      ext.add(M.headLens, place(cyl(0.072, 0.072, 0.012, 18), x, 2.165, -0.49, PI / 2));
      ext.add(M.metal, place(box(0.012, 0.085, 0.012), x, 2.105, -0.42), C.gunmetal);
    }

    // 军绿驮包
    const bag = (cx, cy, cz, a, b, c, yaw, color, strapXs, strapColor, seed) => {
      const R = rng(seed);
      const g = new THREE.SphereGeometry(1, 40, 24);
      const p = g.attributes.position;
      const sp = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
      const ph = R() * 6;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        const lat = Math.asin(THREE.MathUtils.clamp(y, -1, 1)), lon = Math.atan2(z, x);
        const cl = sp(Math.cos(lat), 0.36);
        const nx = cl * sp(Math.cos(lon), 0.36), ny = sp(Math.sin(lat), 0.45), nz = cl * sp(Math.sin(lon), 0.36);
        // 布面褶皱 + 绑带勒痕
        let pinch = 0;
        for (const sx0 of strapXs) pinch = Math.max(pinch, Math.exp(-(((nx * a - sx0) / 0.05) ** 2)));
        const k = 1 + 0.028 * Math.sin(nx * 9 + ph) * Math.sin(nz * 7 - ny * 5) + 0.018 * Math.sin(nz * 17 + nx * 6) - 0.045 * pinch;
        p.setXYZ(i, nx * a, ny * b * k, nz * c * k);
      }
      g.computeVertexNormals();
      const uv = g.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 6, uv.getY(i) * 3);
      const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(cx, cy, cz);
      ext.add(M.fabric, g.applyMatrix4(m), color);
      for (const sx0 of strapXs) {
        const pts = [];
        for (let i = 0; i < 48; i++) {
          const t = (i / 48) * PI * 2;
          pts.push(new THREE.Vector3(0, sp(Math.sin(t), 0.45) * (b * 0.975), sp(Math.cos(t), 0.36) * (c * 0.975)));
        }
        const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 96, 0.011, 6, true);
        tube.scale(2.6, 1, 1).translate(sx0, 0, 0);
        ext.add(M.fabric, tube.applyMatrix4(m), strapColor);
        ext.add(M.metal, place(rbox(0.065, 0.05, 0.02, 0.005), sx0, b * 0.2, c * 0.975 + 0.012).applyMatrix4(m), C.silver);
      }
      // 端部提手与缝线
      for (const s of [-1, 1]) {
        ext.add(M.fabric, pipe([[s * a * 0.96, 0.04, -0.09], [s * (a + 0.035), 0.05, -0.04], [s * (a + 0.035), 0.05, 0.04], [s * a * 0.96, 0.04, 0.09]], 0.012, 6, 6).applyMatrix4(m), C.strap);
      }
    };
    bag(-0.28, 2.245, 0.22, 0.46, 0.15, 0.31, 0.04, C.green, [-0.23, 0.23], C.webbing, 11);
    bag(-0.10, 2.235, 0.90, 0.64, 0.14, 0.30, -0.03, C.green2, [-0.36, 0.36], C.strap, 17);
    bag(-0.34, 2.235, 1.68, 0.40, 0.14, 0.34, 0.06, C.green, [-0.19, 0.19], C.webbing, 23);
    bag(-0.20, 2.43, 0.60, 0.42, 0.075, 0.22, -0.16, C.khaki, [-0.22, 0.22], C.strap, 31);

    // 卷起的防潮垫
    ext.add(M.fabric, place(cyl(0.11, 0.11, 0.66, 24), 0.42, 2.215, 0.10, 0, 0, PI / 2), C.khaki);
    for (const s of [-1, 1]) ext.add(M.fabric, place(new THREE.TorusGeometry(0.07, 0.022, 8, 24), 0.42 + s * 0.332, 2.215, 0.10, 0, PI / 2), 0x6f6342);
    for (const x of [0.22, 0.62]) ext.add(M.fabric, place(new THREE.TorusGeometry(0.114, 0.012, 6, 28), x, 2.215, 0.10, 0, PI / 2), C.strap);

    // 铝箱
    ext.add(M.metal, place(rbox(0.36, 0.20, 0.44, 0.028), 0.50, 2.21, 0.64), 0x9a9b93);
    ext.add(M.metal, place(rbox(0.37, 0.018, 0.45, 0.008), 0.50, 2.272, 0.64), C.gunmetal);
    for (const x of [0.38, 0.62]) ext.add(M.semi, place(rbox(0.035, 0.05, 0.015, 0.005), x, 2.265, 0.868), C.black);

    // 橘红油桶 ×3
    const can = (x, z, col) => {
      const y = 2.305, w = 0.17, h = 0.36, d = 0.36;
      ext.add(M.semi, place(rbox(w, h, d, 0.045, 3), x, y, z), col);
      // 腰缝 + X 形压筋（左右两大面与后端面）
      ext.add(M.semi, place(rbox(0.014, h + 0.006, d + 0.006, 0.006), x, y, z), C.orange2);
      for (const s of [-1, 1]) {
        for (const r of [-1, 1]) ext.add(M.semi, place(rbox(0.012, 0.026, 0.36, 0.006), x + s * (w / 2 + 0.001), y - 0.015, z, r * 0.68), col);
      }
      for (const r of [-1, 1]) ext.add(M.semi, place(rbox(0.018, 0.21, 0.01, 0.004), x + r * 0.04, y - 0.02, z + d / 2 + 0.002, 0, 0, r * 0.32), col);
      for (const k of [-0.045, 0.02, 0.085]) ext.add(M.semi, pipe([[x, y + 0.175, z + k - 0.02], [x, y + 0.215, z + k - 0.02], [x, y + 0.215, z + k + 0.02], [x, y + 0.175, z + k + 0.02]], 0.01, 5, 6), col);
      ext.add(M.metal, place(cyl(0.028, 0.032, 0.045, 14), x, y + 0.195, z - 0.12, -0.3), C.gunmetal);
    };
    can(0.30, 1.72, C.orange); can(0.48, 1.72, C.orange); can(0.66, 1.72, C.orange2);
    for (const y of [2.29, 2.40]) {
      ext.add(M.fabric, pipe([[0.19, y, 1.53], [0.19, y, 1.915], [0.765, y, 1.915], [0.765, y, 1.53], [0.19, y, 1.53]], 0.011, 14, 6), C.strap);
    }
    ext.add(M.metal, place(rbox(0.06, 0.04, 0.018, 0.006), 0.48, 2.29, 1.928), C.silver);

    // 行李网绑带（横跨包与架）
    for (const z of [1.18, 1.40]) {
      ext.add(M.fabric, pipe([[-0.79, 2.09, z], [-0.62, 2.34, z], [0.02, 2.385, z], [0.46, 2.36, z], [0.79, 2.09, z]], 0.011, 10, 6), C.webbing);
    }
    // 右后备用轮胎旁：沙地脱困板（两片叠放）
    for (const [y, col] of [[2.125, 0x8c2f1c], [2.175, C.orange2]]) {
      ext.add(M.semi, place(rbox(0.29, 0.038, 0.86, 0.015), 0.59, y, 1.12), col);
    }
    for (let k = 0; k < 9; k++) for (const x of [0.51, 0.59, 0.67]) ext.add(M.semi, place(box(0.045, 0.022, 0.042), x, 2.202, 0.79 + k * 0.083), C.orange);
    // 工兵铲（左侧护栏）
    ext.add(M.matte, rod([-0.835, 2.16, 0.15], [-0.835, 2.16, 1.20], 0.019), 0x8a5c30);
    ext.add(M.metal, place(rbox(0.02, 0.17, 0.25, 0.008), -0.842, 2.16, 1.31), C.gunmetal);
    ext.add(M.metal, place(new THREE.TorusGeometry(0.045, 0.012, 6, 16), -0.835, 2.16, 0.11, 0, PI / 2), C.black);
    for (const z of [0.35, 0.95]) ext.add(M.semi, place(rbox(0.06, 0.06, 0.035, 0.01), -0.82, 2.16, z), C.black);
  }

  function buildUnder() {
    for (const s of [-1, 1]) {
      ext.add(M.matte, place(box(0.09, 0.13, 4.15), s * 0.40, 0.50, 0.0), C.chassis);
      for (const z of [FRONT_Z, REAR_Z]) {
        ext.add(M.matte, place(new THREE.TorusGeometry(0.07, 0.014, 6, 14), s * 0.50, 0.53, z, PI / 2), C.gunmetal);
        ext.add(M.matte, place(new THREE.TorusGeometry(0.07, 0.014, 6, 14), s * 0.50, 0.59, z, PI / 2), C.gunmetal);
        ext.add(M.semi, rod([s * 0.60, 0.40, z + 0.08], [s * 0.48, 0.70, z + 0.14], 0.03), C.webbing);
      }
    }
    for (const z of [FRONT_Z, REAR_Z]) {
      ext.add(M.matte, rod([-0.72, WHEEL_R, z], [0.72, WHEEL_R, z], 0.05), C.chassis);
      ext.add(M.matte, place(new THREE.SphereGeometry(0.15, 16, 12), 0, WHEEL_R, z), C.chassis);
    }
    ext.add(M.matte, rod([0, 0.45, FRONT_Z], [0, 0.45, REAR_Z], 0.04), C.chassis);
    ext.add(M.matte, place(rbox(0.66, 0.24, 0.72, 0.05), -0.02, 0.48, 1.84), C.chassis); // 副油箱
    ext.add(M.matte, place(box(1.02, 0.36, 1.20), 0, 0.78, -1.50), C.chassis);           // 发动机舱
    ext.add(M.matte, place(box(1.70, 0.06, 1.42), 0, 0.61, -0.09), C.chassis);           // 前地板
    ext.add(M.matte, place(box(1.08, 0.06, 1.50), 0, 0.64, 1.36), C.chassis);            // 后地板
  }

  function buildInterior() {
    const trim = 0x35322c, dash = 0x2c2a26, seat = 0x5a4b36, liner = 0x8b867a;
    const add = (g, col, mat = M.matte) => int.add(mat, g, col);
    // 防火墙 & 仪表台
    add(place(box(1.72, 0.62, 0.05), 0, 0.92, -0.805), trim);
    const prof = polyShape([[-0.805, 1.02], [-0.805, 1.268], [-0.56, 1.288], [-0.515, 1.272], [-0.50, 1.235], [-0.535, 1.09], [-0.62, 1.02]]);
    add(sidePanel(prof, 1, 0.835, 1.67, 0.018), dash);
    add(place(rbox(1.62, 0.018, 0.035, 0.008), 0, 1.272, -0.52), 0x171614, M.semi);
    add(place(rbox(1.60, 0.012, 0.012, 0.004), 0, 1.205, -0.508), C.steel, M.metal);
    // 仪表罩
    add(place(rbox(0.36, 0.13, 0.075, 0.03), EYE[0], 1.334, -0.545), dash);
    add(place(rbox(0.37, 0.02, 0.115, 0.009), EYE[0], 1.408, -0.522, -0.08), 0x1c1b18);
    for (const s of [-1, 1]) add(place(rbox(0.018, 0.12, 0.09, 0.008), EYE[0] + s * 0.174, 1.347, -0.52), 0x1c1b18);
    add(rod([EYE[0], 1.21, -0.37], [EYE[0], 1.07, -0.63], 0.035, 12), 0x1a1a18, M.semi);
    for (const s of [-1, 1]) add(rod([EYE[0], 1.18, -0.44], [EYE[0] + s * 0.13, 1.19, -0.415], 0.009), 0x141412, M.semi);
    // 出风口
    for (const x of [-0.72, -0.10, 0.10, 0.70]) {
      add(place(rbox(0.15, 0.07, 0.022, 0.01), x, 1.19, -0.505), 0x121210, M.semi);
      for (let k = 0; k < 3; k++) add(place(box(0.125, 0.007, 0.012), x, 1.17 + k * 0.02, -0.492), C.gunmetal, M.metal);
    }
    // 中控、收音机、旋钮
    add(place(rbox(0.36, 0.28, 0.12, 0.02), 0, 1.02, -0.55), dash);
    add(place(rbox(0.28, 0.07, 0.01, 0.004), 0, 1.09, -0.486), C.silver, M.metal);
    add(place(box(0.15, 0.028, 0.006), 0, 1.095, -0.479), 0x14302a, M.semi);
    for (const x of [-0.11, 0.11]) add(place(cyl(0.018, 0.018, 0.03, 14), x, 1.09, -0.47, PI / 2), C.black, M.semi);
    for (const x of [-0.09, 0, 0.09]) add(place(cyl(0.026, 0.026, 0.02, 16), x, 0.99, -0.485, PI / 2), C.black, M.semi);
    // 台面罗盘/倾角仪
    add(place(cyl(0.047, 0.056, 0.022, 20), 0.02, 1.296, -0.64), C.black, M.semi);
    add(place(new THREE.SphereGeometry(0.037, 20, 12), 0.02, 1.326, -0.64), 0x1d3b3f, M.semi);
    add(place(new THREE.TorusGeometry(0.038, 0.004, 6, 24), 0.02, 1.326, -0.64, PI / 2), C.silver, M.metal);
    // 副驾扶手
    add(pipe([[0.27, 1.19, -0.50], [0.29, 1.22, -0.45], [0.60, 1.22, -0.45], [0.62, 1.19, -0.50]], 0.016, 8), C.black, M.semi);
    // 台面除霜口
    for (const x of [-0.55, 0.45]) for (let k = 0; k < 6; k++) add(place(box(0.028, 0.006, 0.07), x + k * 0.042, 1.286, -0.69, 0.082), 0x0c0c0b);
    // 档把
    add(place(rbox(0.34, 0.24, 0.75, 0.04), 0, 0.74, -0.18), trim);
    add(rod([0.03, 0.85, -0.26], [-0.02, 1.08, -0.18], 0.012), C.gunmetal, M.metal);
    add(place(new THREE.SphereGeometry(0.035, 16, 10), -0.02, 1.095, -0.178), C.black, M.semi);
    add(place(cyl(0.026, 0.06, 0.09, 14), 0.025, 0.89, -0.255), 0x1c1a16);
    add(rod([0.12, 0.85, -0.14], [0.13, 1.00, -0.08], 0.009), C.gunmetal, M.metal);
    add(place(new THREE.SphereGeometry(0.022, 12, 8), 0.13, 1.008, -0.078), C.rust, M.semi);

    // 座椅
    const chair = (x, z) => {
      add(place(rbox(0.50, 0.14, 0.48, 0.055, 3), x, 0.86, z), seat);
      add(place(rbox(0.50, 0.60, 0.13, 0.06, 3), x, 1.16, z + 0.30, -0.12), seat);
      for (const s of [-1, 1]) add(place(rbox(0.09, 0.52, 0.17, 0.042), x + s * 0.21, 1.15, z + 0.285, -0.12), 0x463b2b);
      for (const s of [-1, 1]) add(rod([x + s * 0.07, 1.42, z + 0.33], [x + s * 0.07, 1.54, z + 0.355], 0.009), C.gunmetal, M.metal);
      add(place(rbox(0.27, 0.17, 0.10, 0.045), x, 1.56, z + 0.36, -0.08), seat);
      add(place(box(0.34, 0.18, 0.40), x, 0.72, z), C.chassis);
    };
    chair(-0.42, 0.16); chair(0.42, 0.16);
    add(place(rbox(1.38, 0.14, 0.46, 0.055), 0, 0.88, 1.12), seat);
    add(place(rbox(1.38, 0.55, 0.13, 0.055), 0, 1.16, 1.40, -0.12), seat);
    for (const x of [-0.45, 0.45]) add(place(rbox(0.25, 0.15, 0.09, 0.035), x, 1.50, 1.45), seat);
    add(place(rbox(0.50, 0.30, 0.42, 0.06), -0.25, 0.82, 1.82), C.green2);
    add(place(rbox(0.36, 0.26, 0.36, 0.04), 0.33, 0.80, 1.82), C.khaki);

    // 门内板 / 扶手 / 窗台
    for (const s of [-1, 1]) {
      add(place(box(0.03, 0.58, 1.80), s * 0.818, 0.96, 0.09), trim);
      add(place(rbox(0.045, 0.03, 2.92, 0.012), s * 0.822, 1.29, 0.66), 0x1d1c19, M.semi);
      add(place(rbox(0.07, 0.055, 0.42, 0.022), s * 0.80, 1.07, -0.12), 0x22201c);
      // A / B / C 柱内饰
      add(rod([s * 0.828, 1.29, -0.765], [s * 0.782, 1.89, -0.525], 0.026), liner);
      add(tumble(place(box(0.022, 0.62, 0.11), s * 0.826, 1.60, 0.28)), liner);
      add(tumble(place(box(0.022, 0.62, 0.12), s * 0.826, 1.60, 1.235)), liner);
      // 顶部拉手
      add(pipe([[s * 0.76, 1.89, -0.05], [s * 0.73, 1.855, 0.0], [s * 0.73, 1.855, 0.16], [s * 0.76, 1.89, 0.21]], 0.012, 6), C.black, M.semi);
    }
    // 顶棚 + 遮阳板 + 内后视镜
    add(place(box(1.62, 0.015, 2.56), 0, 1.918, 0.80), liner);
    for (const x of [-0.42, 0.42]) hid.add(M.matte, place(rbox(0.50, 0.022, 0.17, 0.009), x, 1.90, -0.415), 0x777267);
    add(rod([0, 1.915, -0.50], [0, 1.855, -0.49], 0.008), C.black, M.semi);
    // 内后视镜本体在「镜面」一节单独成组（朝驾驶员偏转）
  }

  /** 车轮：返回 [材质, 几何][]；轴向 X，外侧 +X */
  function makeWheel() {
    const b = new Batch();
    const profile = [[0.255, -0.115], [0.30, -0.135], [0.35, -0.142], [0.385, -0.13], [0.40, -0.105], [0.402, 0.105], [0.385, 0.13], [0.35, 0.142], [0.30, 0.135], [0.255, 0.115]]
      .map(([r, y]) => new THREE.Vector2(r, y));
    b.add(M.tire, new THREE.LatheGeometry(profile, 56).rotateZ(-PI / 2));
    const block = (w, h, l, ang, x, rad, skew) => {
      const g = box(w, h, l).rotateY(skew).translate(x, rad, 0).rotateX(ang);
      const uv = g.attributes.uv; // 花纹块取胎面纯橡胶区
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.06, 0.42 + uv.getY(i) * 0.12);
      b.add(M.tire, g);
    };
    const N = 30;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * PI * 2, h = PI / N;
      block(0.075, 0.026, 0.048, a, -0.062, 0.406, 0.42);
      block(0.075, 0.026, 0.048, a + h, 0.062, 0.406, -0.42);
      for (const s of [-1, 1]) block(0.038, 0.03, 0.058, a + (s > 0 ? 0 : h), s * 0.124, 0.394, 0);
      for (const s of [-1, 1]) block(0.014, 0.034, 0.038, a + (s > 0 ? h : 0), s * 0.141, 0.366, 0);
    }
    const along = (g, x) => g.rotateZ(-PI / 2).translate(x, 0, 0);
    // 轮毂桶与刹车鼓
    b.add(M.matte, along(cyl(0.262, 0.262, 0.23, 40, true), 0), C.chassis);
    b.add(M.matte, along(cyl(0.255, 0.255, 0.012, 32), 0.02), 0x0e0e0d);
    b.add(M.metal, along(cyl(0.16, 0.16, 0.05, 24), 0.05), 0x4c4640);
    // 8 孔复古钢圈
    const disc = new THREE.Shape(); disc.absarc(0, 0, 0.245, 0, PI * 2, false);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2, h = new THREE.Path();
      h.absellipse(Math.cos(a) * 0.172, Math.sin(a) * 0.172, 0.044, 0.044, 0, PI * 2, true);
      disc.holes.push(h);
    }
    b.add(M.metal, panel(disc, 0.028, 0.01, 12).rotateY(PI / 2).translate(0.088, 0, 0), C.rim);
    const ring = (r, t, x, col) => b.add(M.metal, new THREE.TorusGeometry(r, t, 8, 48).rotateY(PI / 2).translate(x, 0, 0), col);
    ring(0.249, 0.019, 0.128, C.rim);
    ring(0.224, 0.009, 0.118, C.gunmetal);
    b.add(M.metal, along(cyl(0.085, 0.105, 0.04, 28), 0.128), C.rim);
    b.add(M.metal, along(cyl(0.052, 0.064, 0.055, 20), 0.158), C.silver);
    b.add(M.semi, along(cyl(0.028, 0.032, 0.012, 16), 0.19), C.black);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI * 2 + 0.26;
      b.add(M.metal, along(cyl(0.012, 0.014, 0.028, 6), 0.155).translate(0, Math.cos(a) * 0.082, Math.sin(a) * 0.082), C.gunmetal);
    }
    b.add(M.semi, along(cyl(0.006, 0.006, 0.035, 6), 0.133).translate(0, 0.222, 0), C.black); // 气门嘴
    return [...b.map].map(([mat, list]) => {
      const g = mergeGeometries(list, false);
      list.forEach((x) => x.dispose());
      return [mat, g];
    });
  }
}
