// 藏北地貌：海子旁的蜿蜒砂石路。
//
// 坐标：s = -z（沿路前进），d = x - roadX(s)（正 = 右 = 湖侧），p = d·cosθ（到中心线的垂距近似），湖面 y = 0。
// 网格在 (s, d) 空间里按条带布置（近密远疏），条带接缝处把细网格顶点吸附到粗网格边上，无裂缝。
// heightAt() 插值的就是渲染用的那套三角形，车轮与画面一致。
//
// 纹理（assets/，均为 Poly Haven CC0，https://polyhaven.com/a/<id>，经缩放/重压 JPEG）：
//   ground_diff/ground_nor  dry_ground_rocks      gravel/gravel_nor  rocky_trail
//   sand_diff               gravelly_sand         rock_diff/rock_nor cliff_side
//   scree_diff              brown_mud_rocks_01

import * as THREE from 'three';
import { roadX, roadY, LENGTH } from './route.js';

/* ------------------------------------------------------------------ 噪声 */

function mulberry32(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PERM = new Uint8Array(512);
{
  const r = mulberry32(90731);
  const base = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) {
    const j = (r() * (i + 1)) | 0;
    [base[i], base[j]] = [base[j], base[i]];
  }
  for (let i = 0; i < 512; i++) PERM[i] = base[i & 255];
}
const GX = [1, -1, 1, -1, 1, -1, 0, 0];
const GY = [1, 1, -1, -1, 0, 0, 1, -1];
const F2 = 0.5 * (Math.sqrt(3) - 1);
const G2 = (3 - Math.sqrt(3)) / 6;

function corner(x, y, h) {
  let t = 0.5 - x * x - y * y;
  if (t < 0) return 0;
  t *= t;
  return t * t * (GX[h & 7] * x + GY[h & 7] * y);
}

/** 2D simplex，约 [-1, 1] */
function noise(x, y) {
  const s = (x + y) * F2;
  const i = Math.floor(x + s), j = Math.floor(y + s);
  const t = (i + j) * G2;
  const x0 = x - i + t, y0 = y - j + t;
  const i1 = x0 > y0 ? 1 : 0, j1 = 1 - i1;
  const ii = i & 255, jj = j & 255;
  return 70 * (
    corner(x0, y0, PERM[ii + PERM[jj]]) +
    corner(x0 - i1 + G2, y0 - j1 + G2, PERM[ii + i1 + PERM[jj + j1]]) +
    corner(x0 - 1 + 2 * G2, y0 - 1 + 2 * G2, PERM[ii + 1 + PERM[jj + 1]])
  );
}

function fbm(x, y, oct) {
  let a = 0.5, f = 1, v = 0;
  for (let i = 0; i < oct; i++) {
    v += a * noise(x * f + i * 17.3, y * f - i * 9.1);
    a *= 0.5;
    f *= 2.03;
  }
  return v * 1.15;
}

function ridged(x, y, oct) {
  let a = 0.55, f = 1, v = 0, prev = 1;
  for (let i = 0; i < oct; i++) {
    const v0 = noise(x * f + i * 31.7, y * f + i * 5.9);
    let n = 1.06 - Math.sqrt(v0 * v0 + 0.0064); // 圆化脊线，避免针状尖峰
    n = Math.min(1, n * n);
    v += a * n * prev;
    prev = n;
    a *= 0.5;
    f *= 2.07;
  }
  return v;
}

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const gauss = (v, w) => Math.exp(-(v * v) / (w * w));

/* ------------------------------------------------------------------ 高度场 */

const ROAD_HALF = 3.8;

/** 右侧近岸湖岸线到路中心的距离 */
function shoreDist(s, ry) {
  return Math.max(17, 24 + ry * 2.1 + noise(s / 240, 0.5) * 30 + noise(s / 75, 9.1) * 13);
}

/** 远岸距离 */
function farShore(s) {
  return 640 + noise(s / 620, 1.7) * 230 + noise(s / 170, 4.1) * 80;
}

function leftLand(s, q, x, z, ry) {
  let y = ry - 0.3 * gauss(q - 5.6, 1.1);
  y += smooth(7, 70, q) * 4.5 + smooth(60, 260, q) * 7;

  // 路堑陡坎
  const bank = smooth(0.0, 0.5, noise(s / 90, 7.3));
  if (bank > 0) y += bank * smooth(7, 14, q + noise(x / 6, z / 6) * 2.5) * 2.8;

  // 近中景山嘴
  if (q > 14) {
    const r = ridged(x / 85, z / 85, 4);
    y += smooth(14, 75, q) * (1 - 0.5 * smooth(150, 300, q)) * Math.max(0, r - 0.26) * 21 *
      smooth(-0.55, 0.4, noise(x / 190 + 4, z / 190));
  }
  // 中景小山（层次），高度受控，不挡远处雪山
  if (q > 110) {
    y += smooth(120, 270, q) * (smooth(-0.35, 0.6, fbm(x / 230, z / 230, 3)) * 31 + ridged(x / 115, z / 115, 4) * 12);
  }
  if (q > 380) y += smooth(380, 720, q) * ridged(x / 420 + 2, z / 420, 4) * 44;

  // 冲沟
  if (q > 10) {
    const wx = x / 37 + noise(x / 90, z / 90) * 0.8;
    const g = 1 - Math.abs(noise(wx, z / 37));
    const g2 = g * g * g;
    y -= smooth(10, 40, q) * g2 * g2 * 1.7;
  }
  // 起伏
  y += smooth(5.8, 11, q) * (fbm(x / 9, z / 9, 3) * 0.6 + noise(x / 2.1, z / 2.1) * 0.055);
  if (q > 12) y += smooth(12, 40, q) * fbm(x / 31, z / 31, 3) * 2.4;

  // 岩层台阶
  if (q > 14) {
    const rocky = smooth(0.02, 0.42, fbm(x / 75 + 11, z / 75, 2)) * smooth(14, 36, q);
    if (rocky > 0) {
      const off = noise(x / 46, z / 46) * 0.8 + noise(x / 11, z / 11) * 0.18;
      const t = y / 2.5 + off;
      const k = Math.floor(t);
      const terr = (k + smooth(0.52, 0.9, t - k) - off) * 2.5;
      y = lerp(y, terr, rocky * 0.75);
    }
  }
  // 垭口
  const pass = gauss(s - 2430, 230);
  if (pass > 0.002) y += pass * smooth(8, 85, q) * (19 + noise(x / 40, z / 40) * 4);
  return y;
}

function rightLand(s, q, x, z, ry) {
  const sh = shoreDist(s, ry);
  const wob = (fbm(x / 28, z / 28, 3) * 10 + noise(x / 7, z / 7) * 1.4) * smooth(7, 24, q);
  const qq = q + wob;
  const t = clamp((qq - 5.5) / (sh - 5.5), 0, 1);
  let y = (ry - 0.9) * Math.pow(1 - t, 1.7) + 0.9 * (1 - t);
  if (qq > sh) y = -Math.min((qq - sh) * 0.055, 1.6) - smooth(sh + 18, sh + 130, qq) * 5;
  else {
    const m = smooth(6, 13, q) * (1 - smooth(sh * 0.7, sh, qq));
    if (m > 0) {
      y += m * (fbm(x / 14, z / 14, 3) * 1.25 + (ridged(x / 33, z / 33, 3) - 0.4) * Math.min(2.4, ry * 0.17));
      y = Math.max(y, 0.3 * (1 - t));
    }
    y += smooth(5.6, 9, q) * noise(x / 2.3, z / 2.3) * 0.07 * (1 - t);
  }
  const pass = gauss(s - 2430, 230);
  if (pass > 0.002 && q < sh) y += pass * smooth(10, 38, q) * (1 - smooth(50, sh, q)) * 13;

  if (q > 300) {
    const F = farShore(s);
    if (q > F - 80) {
      let land = -6.6 + smooth(F - 80, F, q) * 6.6 + smooth(F - 6, F + 60, q) * 1.6;
      if (q > F + 20) land += smooth(F + 20, F + 320, q) * (5 + Math.max(0, fbm(x / 280, z / 280, 3)) * 24);
      if (q > F + 300) land += smooth(F + 300, F + 1000, q) * ridged(x / 430, z / 430, 4) * 40;
      land += smooth(F, F + 40, q) * noise(x / 26, z / 26) * 0.9;
      y = Math.max(y, land);
    }
  }
  return y;
}

/** 解析高度（网格采样源） */
function rawHeight(s, d, cosT, rx) {
  const p = d * cosT;
  const x = rx + d, z = -s;
  const a = Math.abs(p);
  const ry = roadY(s);

  let road = 0;
  if (a < 6.6) {
    const c = 0.95 + noise(s / 31, 0.3) * 0.11;
    const rutDepth = 0.07 * (0.75 + 0.25 * noise(s / 13, 3.7));
    road = ry + 0.06 * Math.max(0, 1 - (p / ROAD_HALF) ** 2)
      - rutDepth * (gauss(p - c, 0.3) + gauss(p + c, 0.3))
      + gauss(a - 4.0 - noise(x / 4.3, z / 4.3) * 0.45, 0.36) * (0.075 + noise(x / 1.7, z / 1.7) * 0.05)
      + noise(x / 1.9, z / 1.9) * 0.012 + noise(x / 0.63, z / 0.63) * 0.004;
    if (a < 3.1) return road;
  }
  const land = p < 0 ? leftLand(s, -p, x, z, ry) : rightLand(s, p, x, z, ry);
  if (a >= 6.6) return land;
  return lerp(road, land, smooth(3.65, 6.1, a + noise(x / 3.1, z / 3.1) * 0.5));
}

/* ------------------------------------------------------------------ 网格条带 */

const S0 = -384;
const CHUNK = 128;
const NCHUNK = 28; // 覆盖 s ∈ [-384, 3200]

function graded(segments) {
  const out = [segments[0][0]];
  for (const [a, b, step] of segments) {
    const n = Math.max(1, Math.round((b - a) / step));
    for (let i = 1; i <= n; i++) out.push(a + ((b - a) * i) / n);
  }
  return out;
}
const mirror = (cols) => cols.map((v) => -v).reverse();

const FINE_COLS = graded([
  [-16, -9, 0.55], [-9, -6, 0.42], [-6, -4.6, 0.32], [-4.6, 4.6, 0.2], [4.6, 6, 0.32], [6, 9, 0.42], [9, 16, 0.55],
]);
const MID_R = graded([[16, 40, 1.5], [40, 80, 2.6], [80, 130, 4]]);
const FAR_R = graded([[130, 300, 7], [300, 560, 14], [560, 900, 20], [900, 1900, 45]]);
const FAR_L = mirror(graded([[130, 300, 7], [300, 560, 14], [560, 1400, 34]]));

let strips = null;

function makeStrip(cols, ds, name) {
  const rows = (NCHUNK * CHUNK) / ds + 1;
  const n = rows * cols.length;
  return { name, cols, ds, rows, nc: cols.length, x: new Float32Array(n), h: new Float32Array(n) };
}

/** 细条带的某一列吸附到粗网格（ratio = 粗/细行距） */
function stitch(strip, col, ratio) {
  const { rows, nc, x, h } = strip;
  for (let i = 0; i < rows; i++) {
    const m = i % ratio;
    if (!m) continue;
    const a = (i - m) * nc + col, b = (i - m + ratio) * nc + col, k = i * nc + col, t = m / ratio;
    x[k] = lerp(x[a], x[b], t);
    h[k] = lerp(h[a], h[b], t);
  }
}

function buildGrids() {
  if (strips) return strips;
  const fine = makeStrip(FINE_COLS, 1, 'fine');
  const midL = makeStrip(mirror(MID_R), 2, 'midL');
  const midR = makeStrip(MID_R, 2, 'midR');
  const farL = makeStrip(FAR_L, 16, 'farL');
  const farR = makeStrip(FAR_R, 16, 'farR');
  for (const st of [fine, midL, midR, farL, farR]) {
    for (let i = 0; i < st.rows; i++) {
      const s = S0 + i * st.ds;
      const rx = roadX(s);
      const slope = (roadX(s + 1) - roadX(s - 1)) / 2;
      const cosT = 1 / Math.sqrt(1 + slope * slope);
      for (let j = 0; j < st.nc; j++) {
        const k = i * st.nc + j;
        st.x[k] = rx + st.cols[j];
        st.h[k] = rawHeight(s, st.cols[j], cosT, rx);
      }
    }
  }
  stitch(midL, 0, 8);
  stitch(midR, midR.nc - 1, 8);
  stitch(fine, 0, 2);
  stitch(fine, fine.nc - 1, 2);
  strips = { fine, midL, midR, farL, farR };
  return strips;
}

function sampleStrip(st, x, s) {
  const fi = clamp((s - S0) / st.ds, 0, st.rows - 1.000001);
  const i = Math.floor(fi), t = fi - i;
  const { nc, cols } = st;
  const r0 = i * nc, r1 = r0 + nc;
  // 每行的平移量（roadX），行间线性 —— 与渲染三角形一致
  const off = lerp(st.x[r0 + 1] - cols[1], st.x[r1 + 1] - cols[1], t);
  const d = x - off;
  let lo = 0, hi = nc - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (cols[m] <= d) lo = m;
    else hi = m;
  }
  const u = clamp((d - cols[lo]) / (cols[hi] - cols[lo]), 0, 1);
  const h00 = st.h[r0 + lo], h01 = st.h[r0 + hi], h10 = st.h[r1 + lo], h11 = st.h[r1 + hi];
  return t + u <= 1 ? h00 + (h01 - h00) * u + (h10 - h00) * t : h11 + (h10 - h11) * (1 - u) + (h01 - h11) * (1 - t);
}

function gridHeight(x, z) {
  const g = strips || buildGrids();
  const s = -z;
  const fi = clamp((s - S0) / g.fine.ds, 0, g.fine.rows - 1.000001);
  const i = Math.floor(fi);
  const c1 = g.fine.cols[1];
  const d = x - lerp(g.fine.x[i * g.fine.nc + 1] - c1, g.fine.x[(i + 1) * g.fine.nc + 1] - c1, fi - i);
  const st = d < -130 ? g.farL : d < -16 ? g.midL : d <= 16 ? g.fine : d <= 130 ? g.midR : g.farR;
  return sampleStrip(st, x, s);
}

/** 世界坐标处的实际地面高度（湖区返回湖床高度，< 0） */
export function heightAt(x, z) {
  return gridHeight(x, z);
}

/* ------------------------------------------------------------------ 贴图 */

async function loadTex(assets, name, srgb) {
  const url = assets[name];
  if (!url) throw new Error(`terrain: 缺少纹理 ${name}`);
  const t = await new THREE.TextureLoader().loadAsync(url);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  return t;
}

function dataTex(size, data) {
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

function makeNoiseTex() {
  const r = mulberry32(5521);
  const data = new Uint8Array(256 * 256 * 4);
  for (let i = 0; i < data.length; i++) data[i] = (r() * 256) | 0;
  return dataTex(256, data);
}

/** 可平铺的风纹法线（整数波矢的正弦叠加） */
function makeWaveTex() {
  const N = 256;
  const r = mulberry32(77);
  const waves = [];
  while (waves.length < 56) {
    const kx = Math.round((r() * 2 - 1) * 22), ky = Math.round((r() * 2 - 1) * 22);
    const k = Math.hypot(kx, ky);
    if (k < 3) continue;
    const align = Math.abs((kx * 0.9 + ky * 0.44) / k);
    waves.push({ kx, ky, a: (0.15 + align * align) / Math.pow(k, 1.55), ph: r() * Math.PI * 2 });
  }
  const gx = new Float32Array(N * N), gy = new Float32Array(N * N);
  let max = 0;
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      let dx = 0, dy = 0;
      for (const w of waves) {
        const c = Math.cos((Math.PI * 2 * (w.kx * x + w.ky * y)) / N + w.ph) * w.a;
        dx += c * w.kx;
        dy += c * w.ky;
      }
      gx[y * N + x] = dx;
      gy[y * N + x] = dy;
      max = Math.max(max, Math.abs(dx), Math.abs(dy));
    }
  }
  const data = new Uint8Array(N * N * 4);
  for (let i = 0; i < N * N; i++) {
    data[i * 4] = 127.5 + (gx[i] / max) * 127;
    data[i * 4 + 1] = 127.5 + (gy[i] / max) * 127;
    data[i * 4 + 2] = 255;
    data[i * 4 + 3] = 255;
  }
  return dataTex(N, data);
}

/* ------------------------------------------------------------------ 地面材质 */

// 各照片的线性均值：tex / 均值 = 细节调制，颜色由目标色决定（统一成暖大地色）
const MEANS = /* glsl */`
const vec3 M_GROUND = vec3(0.319, 0.188, 0.088);
const vec3 M_GRAVEL = vec3(0.301, 0.225, 0.152);
const vec3 M_SAND = vec3(0.291, 0.161, 0.076);
const vec3 M_ROCK = vec3(0.213, 0.092, 0.034);
const vec3 M_SCREE = vec3(0.103, 0.079, 0.049);
`;

const TERRAIN_PARS = /* glsl */`
uniform sampler2D tGround, tGroundN, tGravel, tGravelN, tSand, tRock, tRockN, tScree, tNoise;
varying vec3 vW;
varying vec3 vNw;
varying vec4 vData;
${MEANS}
vec3 gNw;
float gRough;

float vn(vec2 p) { return texture2D(tNoise, p / 256.0).r; }
float lum(vec3 c) { return dot(c, vec3(0.3, 0.6, 0.1)); }
vec2 rot(vec2 p) { return vec2(0.8 * p.x - 0.6 * p.y, 0.6 * p.x + 0.8 * p.y); }
`;

const TERRAIN_ALBEDO = /* glsl */`
{
  vec3 ng = normalize(vNw);
  vec2 uv = vec2(vW.x, -vW.z);
  float lat = vData.x;
  float s = -vW.z;
  float dist = length(vW - cameraPosition);
  float slope = 1.0 - ng.y;

  float n1 = vn(uv / 61.0), n1b = vn(rot(uv) / 137.0 + 41.0);
  float n2 = vn(uv / 17.0 + 13.0), n3 = vn(rot(uv) / 4.3), n4 = vn(uv / 1.1 + 7.0), n5 = vn(rot(uv) / 0.31);

  // ---- 土壤底层：两种照片 × 两种尺度，打散重复
  vec3 gA = texture2D(tGround, uv / 4.6).rgb / M_GROUND;
  vec3 gB = texture2D(tGround, rot(uv) / 7.9 + 0.37).rgb / M_GROUND;
  vec3 sA = texture2D(tSand, rot(uv) / 3.1).rgb / M_SAND;
  vec3 soil = mix(gA, gB, smoothstep(0.38, 0.62, n2));
  soil = mix(soil, sA, smoothstep(0.52, 0.72, n1));
  float macro = lum(texture2D(tGround, uv / 53.0).rgb / M_GROUND);
  vec3 tint = mix(vec3(0.37, 0.205, 0.084), vec3(0.50, 0.33, 0.162), smoothstep(0.34, 0.68, n1b));
  tint = mix(tint, vec3(0.29, 0.128, 0.058), smoothstep(0.55, 0.8, n1) * 0.8);
  vec3 col = soil * tint * mix(1.0, clamp(macro, 0.6, 1.35), 0.55) * (0.86 + 0.28 * n3);

  // ---- 暗色碎石坡
  float screeW = smoothstep(0.6, 0.76, vn(uv / 29.0 + 71.0) * 0.8 + slope * 0.9 + (n3 - 0.5) * 0.25);
  vec3 scree = texture2D(tScree, uv / 3.4).rgb / M_SCREE;
  col = mix(col, scree * vec3(0.19, 0.112, 0.066), screeW * 0.9);

  vec2 gn = texture2D(tGroundN, uv / 4.6).xy * 2.0 - 1.0;
  vec2 gn2 = texture2D(tGroundN, rot(uv) / 1.3).xy * 2.0 - 1.0;
  vec2 bump = gn * 0.9 + vec2(0.8 * gn2.x + 0.6 * gn2.y, -0.6 * gn2.x + 0.8 * gn2.y) * 0.45 * (1.0 - smoothstep(12.0, 45.0, dist));
  gRough = 0.96;

  // ---- 远处干草斑（近处由真实草簇承担）
  float gp = smoothstep(0.47, 0.7, vn(uv / 24.0 + 5.0) * 0.6 + vn(uv / 6.5) * 0.4) * (1.0 - smoothstep(0.12, 0.3, slope));
  gp *= smoothstep(0.6, 2.2, vW.y) * smoothstep(5.0, 8.0, abs(lat));
  vec3 grassCol = mix(vec3(0.47, 0.285, 0.082), vec3(0.30, 0.175, 0.056), n3) * (0.7 + 0.6 * n4);
  col = mix(col, grassCol, gp * mix(0.3, 0.72, smoothstep(30.0, 150.0, dist)));

  // ---- 岩层露头（三平面）
  float rockW = smoothstep(0.17, 0.36, slope + (n2 - 0.5) * 0.22 + (n3 - 0.5) * 0.1) * smoothstep(5.5, 9.0, abs(lat));
  float outcrop = vData.w * smoothstep(0.42, 0.66, vn(uv / 6.0 + 61.0) * 0.55 + vn(uv / 1.9) * 0.2 + slope * 1.5);
  rockW = max(rockW, outcrop * 0.92);
  // 坡面上隐约的水平沉积层
  float lay = vn(vec2((vW.y + uv.x * 0.02 + n2 * 1.8) / 1.9, 17.5));
  float layW = smoothstep(0.05, 0.2, slope) * smoothstep(7.0, 14.0, abs(lat));
  col *= mix(vec3(1.0), vec3(1.34, 1.18, 0.98), smoothstep(0.58, 0.7, lay) * layW);
  col *= mix(vec3(1.0), vec3(0.72, 0.6, 0.55), smoothstep(0.42, 0.3, lay) * layW);
  vec3 rockOff = vec3(0.0);
  if (rockW > 0.001) {
    vec3 bw = pow(abs(ng), vec3(4.0));
    bw /= bw.x + bw.y + bw.z;
    vec3 rx = texture2D(tRock, vec2(vW.z, vW.y * 1.4) / 9.0).rgb;
    vec3 ry = texture2D(tRock, uv / 7.0).rgb;
    vec3 rz = texture2D(tRock, vec2(vW.x, vW.y * 1.4) / 9.0).rgb;
    vec3 rk = (rx * bw.x + ry * bw.y + rz * bw.z) / M_ROCK;
    rk = mix(vec3(lum(rk)), rk, 0.55);
    float band = vn(vec2((vW.y + n2 * 2.4 + uv.x * 0.035) / 1.15, uv.x / 190.0 + 3.0));
    vec3 rc = mix(vec3(0.105, 0.07, 0.052), vec3(0.31, 0.17, 0.078), smoothstep(0.34, 0.66, band));
    rc = mix(rc, vec3(0.34, 0.245, 0.14), smoothstep(0.68, 0.82, band));
    rc = mix(rc, vec3(0.07, 0.056, 0.048), smoothstep(0.55, 0.75, n1) * 0.7);
    col = mix(col, rk * rc, rockW);
    vec2 nx = texture2D(tRockN, vec2(vW.z, vW.y * 1.4) / 9.0).xy * 2.0 - 1.0;
    vec2 nz = texture2D(tRockN, vec2(vW.x, vW.y * 1.4) / 9.0).xy * 2.0 - 1.0;
    rockOff = (vec3(0.0, nx.y, nx.x) * bw.x + vec3(nz.x, nz.y, 0.0) * bw.z) * 1.3 * rockW;
    bump *= 1.0 - rockW * 0.5;
  }

  // ---- 土路
  float a = abs(lat);
  float ae = a + (vn(uv / 1.9 + 23.0) - 0.5) * 1.15 + (n5 - 0.5) * 0.3 + (vn(uv / 7.0) - 0.5) * 0.9;
  float roadW = 1.0 - smoothstep(3.35, 4.35, ae);
  float spill = (1.0 - smoothstep(3.9, 6.6, ae)) * (1.0 - roadW);
  if (roadW + spill > 0.001) {
    vec3 grA = texture2D(tGravel, uv / 2.5).rgb / M_GRAVEL;
    vec3 grB = texture2D(tGravel, rot(uv) / 4.1 + 0.19).rgb / M_GRAVEL;
    vec3 gr = mix(grA, grB, smoothstep(0.4, 0.6, n3));
    vec3 fineS = texture2D(tSand, uv / 1.7).rgb / M_SAND;
    float c = 0.95 + (vn(vec2(s / 31.0, 0.5)) - 0.5) * 0.16;
    float dl = lat + c, dr = lat - c;
    float rutL = exp(-dl * dl / 0.085), rutR = exp(-dr * dr / 0.085);
    float rut = max(rutL, rutR);
    float drift = (vn(vec2(s / 47.0, 9.5)) - 0.5) * 1.4;
    float side = exp(-pow((abs(lat - drift) - 1.9) / 0.19, 2.0)) * smoothstep(0.45, 0.65, vn(vec2(s / 23.0, 2.5)));
    float compact = clamp(rut * (0.8 + 0.4 * n3) + side * 0.6, 0.0, 1.0);

    vec3 base = mix(vec3(0.40, 0.272, 0.152), vec3(0.475, 0.345, 0.205), smoothstep(0.35, 0.65, n2));
    base = mix(base, vec3(0.30, 0.182, 0.092), smoothstep(0.55, 0.8, vn(uv / 11.0 + 31.0)) * 0.7);
    vec3 loose = mix(vec3(1.0), gr, 0.92) * base * (0.82 + 0.34 * n4);
    vec3 packed = mix(vec3(1.0), mix(fineS, gr, 0.28), 0.6) * base * vec3(0.9, 0.86, 0.8);
    vec3 rc = mix(loose, packed, compact);
    // 中脊与路边堆积的粗砾
    float ridge = exp(-lat * lat / 0.2) + exp(-pow((a - 2.6) / 0.6, 2.0));
    float stone = smoothstep(0.74, 0.86, vn(rot(uv) / 0.085)) * (1.0 - compact) * (1.0 - smoothstep(14.0, 40.0, dist));
    rc = mix(rc, rc * mix(0.5, 1.55, step(0.5, n5)), stone * clamp(0.35 + ridge, 0.0, 1.0));

    // 轮胎花纹：人字纹，远处按像素尺寸淡出
    float tl = lat < 0.0 ? dl : dr;
    float phase = (s + abs(tl) * 0.55 + vn(vec2(s / 3.0, lat)) * 0.03) / 0.19;
    float aa = 1.0 - smoothstep(0.18, 0.55, fwidth(phase));
    float inTread = (1.0 - smoothstep(0.16, 0.25, abs(tl))) * aa * smoothstep(0.3, 0.55, vn(vec2(s / 6.0, 4.5)));
    float tread = smoothstep(0.08, 0.22, fract(phase)) * (1.0 - smoothstep(0.5, 0.66, fract(phase)));
    inTread *= 0.45 + 0.55 * smoothstep(0.3, 0.7, vn(uv / 0.9 + 3.0));
    rc *= 1.0 - inTread * tread * 0.2;
    float rutEdge = exp(-pow((abs(tl) - 0.3) / 0.07, 2.0));
    rc *= 1.0 + rutEdge * 0.14 - exp(-pow((abs(tl) - 0.2) / 0.06, 2.0)) * 0.1;

    vec2 rn = texture2D(tGravelN, uv / 2.5).xy * 2.0 - 1.0;
    float latSign = sign(tl);
    float ruSlope = latSign * exp(-pow((abs(tl) - 0.27) / 0.09, 2.0));
    vec2 roadBump = rn * mix(1.25, 0.35, compact) + gn2 * 0.3 * (1.0 - smoothstep(12.0, 45.0, dist));
    roadBump.x += ruSlope * 0.35;
    roadBump.y += inTread * (tread - 0.5) * 0.55;

    col = mix(col, mix(col, mix(vec3(1.0), gr, 0.9) * base * 0.92, 0.7), spill * smoothstep(0.3, 0.7, n3 + n4 - 0.5));
    col = mix(col, rc, roadW);
    bump = mix(bump, roadBump, max(roadW, spill * 0.5));
    gRough = mix(0.96, 0.86, compact * roadW);
  }

  // ---- 湖岸：湿砂、盐碱白边、水下
  float wl = vW.y + (n3 - 0.5) * 0.28 + (n4 - 0.5) * 0.08;
  float shore = 1.0 - smoothstep(2.6, 3.4, vW.y);
  if (shore > 0.0) {
    float salt = smoothstep(0.22, 0.42, wl) * (1.0 - smoothstep(0.55, 1.25, wl)) * smoothstep(0.34, 0.66, vn(uv / 3.0 + 51.0) * 0.6 + n4 * 0.4);
    col = mix(col, vec3(0.62, 0.53, 0.385) * (0.8 + 0.4 * n5), salt * 0.75);
    float pebbly = smoothstep(1.9, 0.6, wl);
    col = mix(col, col * (0.6 + 0.85 * smoothstep(0.25, 0.75, vn(uv / 0.22))), pebbly * 0.5);
    float wet = 1.0 - smoothstep(0.04, 0.34, wl);
    col *= 1.0 - wet * 0.48;
    gRough = mix(gRough, 0.42, wet);
    if (vW.y < 0.0) {
      float dp = clamp(-vW.y / 2.2, 0.0, 1.0);
      col = mix(col, vec3(0.20, 0.31, 0.2) * lum(col) * 3.4, smoothstep(0.0, 0.35, dp));
      col *= 1.0 - 0.55 * dp;
      gRough = 0.95;
    }
  }

  diffuseColor.rgb = col;
  gNw = normalize(ng + vec3(bump.x, 0.0, -bump.y) * 0.85 + rockOff);
}
`;

function makeTerrainMaterial(uniforms) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0, envMapIntensity: 0 });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aData;\nvarying vec3 vW;\nvarying vec3 vNw;\nvarying vec4 vData;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vW = (modelMatrix * vec4(transformed, 1.0)).xyz;
vNw = normalize(mat3(modelMatrix) * objectNormal);
vData = aData;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\n${TERRAIN_PARS}`)
      .replace('#include <map_fragment>', TERRAIN_ALBEDO)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;')
      .replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(gNw, 0.0)).xyz);')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
reflectedLight.directDiffuse *= vData.z * vec3(1.08, 0.99, 0.86);
reflectedLight.directSpecular *= vData.z * 0.35;
reflectedLight.indirectDiffuse *= vData.y * vec3(1.05, 0.99, 0.92);
reflectedLight.directDiffuse *= mix(1.0, vData.y, 0.45);`);
  };
  m.customProgramCacheKey = () => 'ct-terrain';
  return m;
}

/* ------------------------------------------------------------------ 地面网格 */

const SUN = new THREE.Vector3(-0.8, 0.53, 0.38).normalize();

function bakeLighting(st) {
  const { rows, nc, x, h, ds } = st;
  const ao = new Float32Array(rows * nc), sun = new Float32Array(rows * nc), nor = new Float32Array(rows * nc * 3);
  const hl = Math.hypot(SUN.x, SUN.z);
  const sx = SUN.x / hl, sz = SUN.z / hl, rise = SUN.y / hl;
  const far = st.name.startsWith('far');
  const mid = st.name.startsWith('mid');
  const steps = far ? [12, 28, 60, 120] : mid ? [3, 7, 15, 30, 60, 110] : [0.7, 1.8, 4, 9, 20, 45, 90];
  const radii = far ? [16] : mid ? [3, 10] : [0.8, 3.5, 12];
  const base = far ? 8 : mid ? 1.5 : 0.4;
  for (let i = 0; i < rows; i++) {
    const z = -(S0 + i * ds);
    for (let j = 0; j < nc; j++) {
      const k = i * nc + j, px = x[k], y = h[k];
      const e = Math.max(far ? 8 : 0.3, Math.min(base * 2, j ? st.cols[j] - st.cols[j - 1] : st.cols[1] - st.cols[0]));
      const nx = (gridHeight(px - e, z) - gridHeight(px + e, z)) / (2 * e);
      const nz = (gridHeight(px, z - e) - gridHeight(px, z + e)) / (2 * e);
      const il = 1 / Math.sqrt(nx * nx + 1 + nz * nz);
      nor[k * 3] = nx * il;
      nor[k * 3 + 1] = il;
      nor[k * 3 + 2] = nz * il;

      let occ = 0;
      for (const r of radii) {
        const avg = (gridHeight(px - r, z) + gridHeight(px + r, z) + gridHeight(px, z - r) + gridHeight(px, z + r)) / 4;
        occ += clamp((avg - y) / r, 0, 0.6);
      }
      ao[k] = clamp(1 - occ * (far ? 1.6 : 0.95), 0.4, 1);

      let sh = 0;
      for (const t of steps) {
        const over = gridHeight(px + sx * t, z + sz * t) - (y + rise * t);
        if (over > -0.02 * t) sh = Math.max(sh, clamp((over + 0.02 * t) / (0.07 * t + 0.08), 0, 1));
      }
      sun[k] = 1 - sh * 0.92;
    }
  }
  st.ao = ao;
  st.sun = sun;
  st.nor = nor;
}

/** 石块脚下的接触阴影 / 背光投影，写进地面顶点 */
function splatShadow(cx, cz, r) {
  const st = strips.fine;
  const s = -cz;
  const hl = Math.hypot(SUN.x, SUN.z);
  const i0 = Math.max(0, Math.floor((s - r * 3 - S0) / st.ds)), i1 = Math.min(st.rows - 1, Math.ceil((s + r * 3 - S0) / st.ds));
  for (let i = i0; i <= i1; i++) {
    const z = -(S0 + i * st.ds);
    for (let j = 0; j < st.nc; j++) {
      const k = i * st.nc + j;
      const dx = st.x[k] - cx, dz = z - cz;
      if (Math.abs(dx) > r * 3) continue;
      const contact = gauss(Math.hypot(dx, dz), r * 1.15);
      st.ao[k] *= 1 - 0.42 * contact;
      const ox = dx + (SUN.x / hl) * r * 0.9, oz = dz + (SUN.z / hl) * r * 0.9;
      st.sun[k] *= 1 - 0.55 * gauss(Math.hypot(ox, oz), r * 1.05);
    }
  }
}

/** 左侧山坡的基岩出露区（与 leftLand 的岩层台阶同一掩码） */
function rockMask(x, z, p) {
  if (p > -13) return 0;
  return smooth(0.02, 0.42, fbm(x / 75 + 11, z / 75, 2)) * smooth(13, 34, -p);
}

function chunkGeometry(st, i0, i1) {
  const { nc, ds } = st;
  const rows = i1 - i0 + 1, n = rows * nc;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), data = new Float32Array(n * 4);
  let p = 0;
  for (let i = i0; i <= i1; i++) {
    const s = S0 + i * ds;
    const slope = (roadX(s + 1) - roadX(s - 1)) / 2;
    const cosT = 1 / Math.sqrt(1 + slope * slope);
    for (let j = 0; j < nc; j++, p++) {
      const k = i * nc + j;
      pos[p * 3] = st.x[k];
      pos[p * 3 + 1] = st.h[k];
      pos[p * 3 + 2] = -s;
      nor[p * 3] = st.nor[k * 3];
      nor[p * 3 + 1] = st.nor[k * 3 + 1];
      nor[p * 3 + 2] = st.nor[k * 3 + 2];
      data[p * 4] = st.cols[j] * cosT;
      data[p * 4 + 1] = st.ao[k];
      data[p * 4 + 2] = st.sun[k];
      data[p * 4 + 3] = rockMask(st.x[k], -s, st.cols[j] * cosT);
    }
  }
  const attrs = {
    position: new THREE.BufferAttribute(pos, 3),
    normal: new THREE.BufferAttribute(nor, 3),
    aData: new THREE.BufferAttribute(data, 4),
  };
  const make = (stride) => {
    const idx = new Uint32Array((rows - 1) * (nc - 1) * 6);
    let c = 0;
    for (let r = 0; r < rows - 1; r += stride) {
      const r2 = Math.min(rows - 1, r + stride);
      for (let j = 0; j < nc - 1; j++) {
        const a = r * nc + j, b = a + 1, d = r2 * nc + j, e = d + 1;
        // 深水湖床看不见，直接剔除
        if (pos[a * 3 + 1] < -5 && pos[b * 3 + 1] < -5 && pos[d * 3 + 1] < -5 && pos[e * 3 + 1] < -5) continue;
        idx[c++] = a; idx[c++] = b; idx[c++] = d; // 行向 -z、列向 +x：法线朝上
        idx[c++] = d; idx[c++] = b; idx[c++] = e;
      }
    }
    const g = new THREE.BufferGeometry();
    for (const key in attrs) g.setAttribute(key, attrs[key]);
    g.setIndex(new THREE.BufferAttribute(idx.slice(0, c), 1));
    g.computeBoundingSphere();
    return g;
  };
  return { full: make(1), half: st.name === 'fine' ? make(2) : null };
}

/* ------------------------------------------------------------------ 石块与草 */

function rockGeometry(detail, seed, flat) {
  const r = mulberry32(seed);
  const g = new THREE.IcosahedronGeometry(1, detail);
  const planes = [];
  for (let i = 0; i < 9; i++) {
    const n = new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize();
    planes.push({ n, d: 0.55 + r() * 0.35 });
  }
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = 1 + noise(v.x * 1.7 + seed, v.y * 1.7 + v.z) * 0.32 + noise(v.z * 4.1, v.x * 4.1 - v.y * 3 + seed) * 0.11;
    v.multiplyScalar(k);
    for (const pl of planes) {
      const over = v.dot(pl.n) - pl.d;
      if (over > 0) v.addScaledVector(pl.n, -over * 0.93);
    }
    v.y *= flat;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}

function makeRockMaterial(uniforms) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.94, metalness: 0, flatShading: true });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;\nvarying float vBase;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vec4 wp_ = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
wp_ = instanceMatrix * wp_;
#endif
vW = (modelMatrix * wp_).xyz;
vBase = position.y;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform sampler2D tRock, tRockN, tScree, tNoise;
varying vec3 vW;
varying float vBase;
${MEANS}`)
      .replace('#include <map_fragment>', `
vec3 fn = normalize(cross(dFdx(vW), dFdy(vW)));
vec3 bw = pow(abs(fn), vec3(3.0)); bw /= bw.x + bw.y + bw.z;
vec3 tx = texture2D(tRock, vW.zy / 2.3).rgb * bw.x + texture2D(tRock, vW.xz / 2.3).rgb * bw.y + texture2D(tRock, vW.xy / 2.3).rgb * bw.z;
tx /= M_ROCK;
float l = dot(tx, vec3(0.3, 0.6, 0.1));
vec3 grit = texture2D(tScree, (vW.xz + vW.y * 0.7) / 1.3).rgb / M_SCREE;
float nz = texture2D(tNoise, vW.xz / 90.0 + vW.y / 37.0).r;
diffuseColor.rgb *= mix(vec3(l), tx, 0.3) * mix(vec3(1.0), grit, 0.4);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.34, 0.22, 0.11) * l, smoothstep(0.45, 0.95, fn.y) * smoothstep(0.35, 0.75, nz) * 0.6);
diffuseColor.rgb *= mix(0.5, 1.0, smoothstep(-0.35, 0.2, vBase));`)
      .replace('#include <normal_fragment_maps>', `
{
  vec2 rn = texture2D(tRockN, (vW.xz + vW.y * 0.6) / 1.4).xy * 2.0 - 1.0;
  normal = normalize(normal + (viewMatrix * vec4(rn.x, rn.y * 0.5, -rn.y, 0.0)).xyz * 0.55);
}`);
  };
  m.customProgramCacheKey = () => 'ct-rock';
  return m;
}

function tuftGeometry(blades, seed, widthMul) {
  const r = mulberry32(seed);
  const pos = [], nor = [], col = [];
  const base = new THREE.Color().setRGB(0.13, 0.085, 0.032), tip = new THREE.Color().setRGB(0.72, 0.52, 0.19);
  const c = new THREE.Color();
  for (let b = 0; b < blades; b++) {
    const a = r() * Math.PI * 2, rad = Math.sqrt(r()) * 0.17;
    const bx = Math.cos(a) * rad, bz = Math.sin(a) * rad;
    const lean = 0.08 + r() * 0.5, dirA = a + (r() - 0.5) * 1.2;
    const lx = Math.cos(dirA), lz = Math.sin(dirA);
    const h = 0.2 + r() * 0.3, w = (0.0045 + r() * 0.004) * widthMul;
    const px = -lz * w, pz = lx * w;
    const shade = 0.75 + r() * 0.5;
    const pts = [0, 0.4, 0.75, 1].map((t) => ({
      t,
      x: bx + lx * lean * h * t * t * 1.4,
      y: h * (t - 0.22 * lean * t * t * t),
      z: bz + lz * lean * h * t * t * 1.4,
      w: 1 - t * 0.85,
    }));
    const push = (q, side) => {
      pos.push(q.x + px * q.w * side, q.y, q.z + pz * q.w * side);
      const nl = Math.hypot(lx * 0.45, 1, lz * 0.45);
      nor.push((lx * 0.45) / nl, 1 / nl, (lz * 0.45) / nl);
      c.copy(base).lerp(tip, Math.pow(q.t, 0.7)).multiplyScalar(shade);
      col.push(c.r, c.g, c.b);
    };
    for (let i = 0; i < 3; i++) {
      const p0 = pts[i], p1 = pts[i + 1];
      push(p0, -1); push(p0, 1); push(p1, -1);
      if (i < 2) { push(p1, -1); push(p0, 1); push(p1, 1); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeBoundingSphere();
  return g;
}

function makeGrassMaterial(uniforms) {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0, vertexColors: true, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = uniforms.uTime;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
{
  vec2 ip = instanceMatrix[3].xz;
  float gust = 0.55 + 0.45 * sin(uTime * 0.7 + ip.x * 0.045 + ip.y * 0.061);
  float sway = (sin(uTime * 2.3 + ip.x * 0.8 + ip.y * 0.6 + position.x * 9.0) * 0.35 + 0.8) * gust;
  float k = position.y * position.y * 0.3;
  transformed.x += sway * k;
  transformed.z += sway * k * 0.35;
}
#endif`);
    // 双面草叶不翻转法线，避免背面发黑
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal);');
  };
  m.customProgramCacheKey = () => 'ct-grass';
  return m;
}

const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler();
const tmpP = new THREE.Vector3(), tmpS = new THREE.Vector3();

class Scatter {
  constructor() { this.map = new Map(); }
  add(chunk, kind, x, y, z, sx, sy, sz, yaw, tiltX, tiltZ, color) {
    const key = `${chunk}|${kind}`;
    let e = this.map.get(key);
    if (!e) this.map.set(key, (e = { chunk, kind, m: [], c: [] }));
    tmpE.set(tiltX, yaw, tiltZ);
    tmpQ.setFromEuler(tmpE);
    tmpM.compose(tmpP.set(x, y, z), tmpQ, tmpS.set(sx, sy, sz));
    e.m.push(...tmpM.elements);
    e.c.push(color[0], color[1], color[2]);
  }
}

function instanced(geo, mat, e) {
  const n = e.m.length / 16;
  const mesh = new THREE.InstancedMesh(geo, mat, n);
  mesh.instanceMatrix.array.set(e.m);
  mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(e.c), 3);
  mesh.computeBoundingSphere();
  mesh.receiveShadow = true;
  mesh.matrixAutoUpdate = false;
  return mesh;
}

const ROCK_COLORS = [
  [0.13, 0.095, 0.072], [0.2, 0.138, 0.09], [0.29, 0.185, 0.102], [0.4, 0.27, 0.145], [0.5, 0.36, 0.2],
];

function rockColor(r, darkBias) {
  const c = ROCK_COLORS[Math.min(4, Math.floor(Math.pow(r(), darkBias) * 5))];
  const k = 0.82 + r() * 0.36;
  return [c[0] * k, c[1] * k, c[2] * k];
}

function roadFrame(s) {
  const slope = (roadX(s + 1) - roadX(s - 1)) / 2;
  return { rx: roadX(s), cosT: 1 / Math.sqrt(1 + slope * slope) };
}

const DETAIL = 40; // 细节分块长度

function scatterAll() {
  const out = new Scatter();
  const obstacles = [];
  const r = mulberry32(4242);
  const S_MIN = -200, S_MAX = 2900;
  const chunkOf = (s) => Math.floor((s - S_MIN) / DETAIL);
  const at = (s, p) => {
    const f = roadFrame(s);
    const x = f.rx + p / f.cosT, z = -s;
    return { x, z, y: gridHeight(x, z) };
  };
  const slopeAt = (x, z, e) => Math.hypot(gridHeight(x + e, z) - gridHeight(x - e, z), gridHeight(x, z + e) - gridHeight(x, z - e)) / (2 * e);
  const rock = (s, p, size, kind, darkBias, sink = 0.22, flat = 1) => {
    const q = at(s, p);
    if (q.y < -0.25) return null;
    const sx = size * (0.75 + r() * 0.6), sy = size * (0.6 + r() * 0.55) * flat, sz = size * (0.75 + r() * 0.6);
    out.add(chunkOf(s), kind, q.x, q.y + sy * (0.5 - sink), q.z, sx, sy, sz, r() * 6.283, (r() - 0.5) * 0.45, (r() - 0.5) * 0.45, rockColor(r, darkBias));
    return q;
  };

  for (let s = S_MIN; s < S_MAX; s += 1) {
    const ry = roadY(s);
    const sh = shoreDist(s, ry);
    // 碎石：路肩密、路中脊零星
    for (let i = 0; i < 17; i++) {
      const side = r() < 0.5 ? -1 : 1;
      const u = r();
      const p = side * (i < 9 ? 3.05 + Math.abs(r() + r() - 1) * 3.0 + u * 0.4 : 4.5 + u * u * 11);
      const size = 0.022 + Math.pow(r(), 3.2) * 0.14;
      rock(s + r(), p, size, 'pebble' + (i % 3), 0.7, 0.3, 0.8);
    }
    for (let i = 0; i < 3; i++) {
      const p = r() < 0.6 ? (r() - 0.5) * 0.9 : (r() < 0.5 ? -1 : 1) * (1.7 + r() * 1.5);
      rock(s + r(), p, 0.018 + r() * r() * 0.035, 'pebble' + i, 0.7, 0.35, 0.75);
    }

    // 石堆簇
    if (r() < 0.55) {
      const side = r() < 0.5 ? -1 : 1;
      const pc = 13.5 + Math.pow(r(), 1.8) * 85;
      const n = 2 + (r() * 9) | 0;
      const sc = s + r();
      const big = 0.18 + r() * r() * 0.65;
      for (let i = 0; i < n; i++) {
        const size = i === 0 ? big : big * (0.15 + r() * 0.5);
        const p = side * Math.max(12.8, pc + (r() - 0.5) * 6);
        if (side > 0 && p > sh + 6) continue;
        rock(sc + (r() - 0.5) * 5, p, size, 'stone' + ((r() * 3) | 0), 1.1);
      }
    }
    // 近路肩小石（4.8~12m，低矮，不参与碰撞）
    for (let i = 0; i < 2; i++) {
      if (r() < 0.6) rock(s + r(), (r() < 0.5 ? -1 : 1) * (4.8 + r() * 8), 0.09 + r() * r() * 0.15, 'stone' + ((r() * 3) | 0), 1.0, 0.3, 0.8);
    }
    // 湖岸乱石
    if (noise(s / 46, 12.2) > -0.15 && r() < 0.7) {
      for (let i = 0; i < 3; i++) {
        const p = Math.max(13, sh - 3 + (r() - 0.5) * 9);
        rock(s + r() * 2, p, 0.14 + Math.pow(r(), 3) * 1.0, 'stone' + ((r() * 3) | 0), 1.7);
      }
    }
    // 左侧岩石露头 / 巨砾
    for (let i = 0; i < 2; i++) {
      if (r() > 0.34) continue;
      const p = -(15 + Math.pow(r(), 1.5) * 230);
      const q = at(s, p);
      const steep = slopeAt(q.x, q.z, 2.5);
      const rocky = fbm(q.x / 62 + 3, q.z / 62, 2);
      if (steep < 0.3 && rocky < 0.22) continue;
      const n = 2 + ((r() * 7) | 0);
      const big = 0.55 + r() * r() * (p < -45 ? 2.4 : 1.2);
      for (let k = 0; k < n; k++) {
        const size = k === 0 ? big : big * (0.25 + r() * 0.55);
        rock(s + (r() - 0.5) * big * 3.4, Math.min(-(13 + size * 1.6), p + (r() - 0.5) * big * 3.2), size, 'boulder' + ((r() * 3) | 0), 1.6, 0.34, 0.85);
      }
    }
  }

  // 路肩大石（有碰撞）：垂距保证 |p|-r >= 5.3，且在车辆可达的 ±12m 内
  for (let s = 26; s < LENGTH; s += 11 + r() * 20) {
    const side = r() < 0.5 ? -1 : 1;
    const size = 0.48 + r() * r() * 0.5;
    const radius = size * 0.95;
    const p = side * (5.3 + radius + r() * Math.max(0, 10.8 - 5.3 - radius));
    const q = at(s, p);
    if (q.y < 0.25) continue;
    out.add(chunkOf(s), 'block' + ((r() * 3) | 0), q.x, q.y + size * 0.3, q.z, size, size * (0.72 + r() * 0.3), size, r() * 6.283, (r() - 0.5) * 0.25, (r() - 0.5) * 0.25, rockColor(r, 1.3));
    obstacles.push({ x: q.x, z: q.z, r: radius });
    splatShadow(q.x, q.z, size);
    for (let k = 0; k < 6; k++) {
      const pk = p + side * (r() * 1.3) + (r() - 0.5);
      if (Math.abs(pk) > 5) rock(s + (r() - 0.5) * 2.6, pk, 0.06 + r() * 0.13, 'stone' + ((r() * 3) | 0), 1.2);
    }
  }

  // 草簇
  const g = mulberry32(999);
  for (let s = S_MIN; s < S_MAX; s += 1) {
    const sh = shoreDist(s, roadY(s));
    for (let i = 0; i < 76; i++) {
      const side = g() < 0.5 ? -1 : 1;
      const u = g();
      const p = side * (4.15 + u * u * (i < 48 ? 24 : 68) + g() * 0.8);
      if (side > 0 && p > sh - 1) continue;
      const sj = s + g();
      const q = at(sj, p);
      const patch = noise(q.x / 13, q.z / 13) * 0.6 + noise(q.x / 4.2, q.z / 4.2) * 0.45;
      if (patch < -0.14 + g() * 0.5 && !(Math.abs(p) < 6.5 && g() < 0.1)) continue;
      if (q.y < 0.28) continue;
      if (slopeAt(q.x, q.z, 0.8) > 0.75) continue;
      const k = 0.55 + g() * 0.8 + Math.max(0, patch) * 0.55;
      const wet = g();
      const col = wet < 0.12 ? [0.62, 0.72, 0.55] : wet < 0.55 ? [1.08, 1.0, 0.82] : wet < 0.86 ? [0.95, 0.82, 0.62] : [1.3, 1.22, 1.05];
      const kk = Math.abs(p) < 5.2 ? k * 0.55 : k;
      out.add(chunkOf(sj), 'grass', q.x, q.y - 0.02, q.z, kk, kk * (0.8 + g() * 0.45), kk, g() * 6.283, 0, 0, col);
    }
  }
  return { out, obstacles };
}

/* ------------------------------------------------------------------ 水面 */

function makeWaterMaterial(uniforms) {
  return new THREE.ShaderMaterial({
    uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uniforms),
    fog: true,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */`
attribute float aDepth;
varying vec3 vW;
varying float vDepth;
#include <fog_pars_vertex>
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vW = wp.xyz;
  vDepth = aDepth;
  vec4 mvPosition = viewMatrix * wp;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`,
    fragmentShader: /* glsl */`
uniform sampler2D tWave, tNoise, tPano;
uniform float uTime, uHasPano;
uniform vec3 uSun;
varying vec3 vW;
varying float vDepth;
#include <common>
#include <fog_pars_fragment>

vec2 wave(vec2 p, float scale, vec2 vel) {
  return texture2D(tWave, p / scale + vel * uTime / scale).xy * 2.0 - 1.0;
}

vec3 sky(vec3 d) {
  vec3 result = mix(vec3(0.52, 0.6, 0.66), vec3(0.09, 0.22, 0.45), pow(clamp(d.y, 0.0, 1.0), 0.5));
  if (uHasPano > 0.5) {
    vec2 uv = vec2(fract(0.5 + atan(d.x, -d.z) / 6.2831853), 0.5 + asin(clamp(d.y, -1.0, 1.0)) / 3.14159265);
    result = textureLod(tPano, uv, 1.0).rgb;
  }
  return result;
}

void main() {
  vec2 p = vW.xz;
  vec3 toCam = cameraPosition - vW;
  float dist = length(toCam);
  vec3 V = toCam / dist;

  // 风斑：阵风掠过处波纹更密更暗，其余近镜面
  float gust = texture2D(tNoise, (p + vec2(uTime * 2.2, uTime * 0.8)) / vec2(9000.0, 3400.0)).g * 0.65
             + texture2D(tNoise, (p.yx + uTime * 1.3) / 2300.0).b * 0.35;
  float wind = 0.25 + 1.0 * smoothstep(0.38, 0.66, gust);
  vec2 g = wave(p, 9.0, vec2(0.55, 0.22)) * 0.55
         + wave(vec2(p.y, -p.x), 3.4, vec2(-0.16, 0.34)) * 0.4
         + wave(p, 31.0, vec2(0.9, 0.5)) * 0.35
         + wave(p, 1.15, vec2(0.14, -0.09)) * 0.22 * (1.0 - smoothstep(25.0, 90.0, dist));
  g *= 0.13 * wind * mix(1.0, 0.45, smoothstep(120.0, 700.0, dist));
  vec3 n = normalize(vec3(-g.x, 1.0, -g.y));

  float ndv = max(dot(n, V), 0.02);
  vec3 R = reflect(-V, n);
  R.y = abs(R.y) + 0.006;
  R = normalize(R);
  float F = 0.02 + 0.98 * pow(1.0 - ndv, 5.0);
  F = clamp(F * 0.95 + 0.025, 0.0, 0.6);

  float depth = max(vDepth, 0.0);
  float shimmer = texture2D(tNoise, p / 1900.0).r;
  vec3 body = mix(vec3(0.07, 0.40, 0.31), vec3(0.004, 0.19, 0.215), smoothstep(0.15, 2.2, depth));
  body = mix(body, vec3(0.002, 0.082, 0.16), smoothstep(2.0, 6.0, depth + (shimmer - 0.5) * 2.0));
  body *= 0.9 + 0.22 * gust;

  vec3 refl = sky(R) * vec3(0.72, 0.87, 0.98);
  float a = clamp(smoothstep(0.0, 1.5, depth) * 0.86 + 0.08, 0.0, 0.95);
  a *= smoothstep(0.0, 0.07, depth);
  float Fe = F * smoothstep(0.0, 0.12, depth);
  float alpha = 1.0 - (1.0 - a) * (1.0 - Fe);
  vec3 col = (body * a * (1.0 - Fe) + refl * Fe) / max(alpha, 0.001);

  // 阳光碎闪
  float spec = pow(max(dot(R, uSun), 0.0), 420.0) * 9.0;
  float spark = smoothstep(0.55, 0.95, texture2D(tNoise, p / 61.0 + uTime * 0.035).r * texture2D(tNoise, p / 47.0 - uTime * 0.028).g * 2.0);
  spec += pow(max(dot(R, uSun), 0.0), 40.0) * spark * 0.9;
  col += vec3(1.0, 0.82, 0.55) * spec;
  alpha = clamp(alpha + spec, 0.0, 1.0);

  // 岸线细浪亮边
  float lap = (1.0 - smoothstep(0.015, 0.11, depth)) * smoothstep(0.0, 0.015, depth)
            * smoothstep(0.35, 0.7, texture2D(tNoise, p / 140.0 + uTime * 0.01).r + 0.2 * sin(uTime * 1.4 + p.x * 0.3 + p.y * 0.2));
  col = mix(col, vec3(0.62, 0.66, 0.6), lap * 0.55);
  alpha = max(alpha, lap * 0.45);

  gl_FragColor = vec4(col, alpha);
  #include <colorspace_fragment>
  #include <fog_fragment>
}`,
  });
}

function buildWater(material) {
  const group = new THREE.Group();
  group.name = 'lake';
  const offs = graded([[0, 36, 2], [36, 110, 3.5], [110, 260, 8], [260, 520, 16], [520, 1240, 36]]);
  const ds = 4, nc = offs.length;
  for (let c = 0; c < NCHUNK; c++) {
    const rows = CHUNK / ds + 1;
    const pos = new Float32Array(rows * nc * 3), depth = new Float32Array(rows * nc);
    for (let i = 0; i < rows; i++) {
      const s = S0 + c * CHUNK + i * ds;
      for (let j = 0; j < nc; j++) {
        const x = roadX(s) + 9 + offs[j], k = i * nc + j;
        pos[k * 3] = x;
        pos[k * 3 + 1] = 0;
        pos[k * 3 + 2] = -s;
        depth[k] = -gridHeight(x, -s);
      }
    }
    const idx = [];
    for (let i = 0; i < rows - 1; i++) {
      for (let j = 0; j < nc - 1; j++) {
        const a = i * nc + j, b = a + 1, d = a + nc, e = d + 1;
        if (depth[a] < -0.6 && depth[b] < -0.6 && depth[d] < -0.6 && depth[e] < -0.6) continue;
        idx.push(a, b, d, d, b, e);
      }
    }
    if (!idx.length) continue;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aDepth', new THREE.BufferAttribute(depth, 1));
    g.setIndex(idx);
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, material);
    m.matrixAutoUpdate = false;
    group.add(m);
  }
  return group;
}

/* ------------------------------------------------------------------ 组装 */

const nextFrame = () => new Promise((res) => setTimeout(res, 0));

export async function createTerrain(scene, assets, panorama) {
  const [ground, groundN, gravel, gravelN, sand, rockT, rockN, scree] = await Promise.all([
    loadTex(assets, 'ground_diff.jpg', true), loadTex(assets, 'ground_nor.jpg', false),
    loadTex(assets, 'gravel.jpg', true), loadTex(assets, 'gravel_nor.jpg', false),
    loadTex(assets, 'sand_diff.jpg', true), loadTex(assets, 'rock_diff.jpg', true),
    loadTex(assets, 'rock_nor.jpg', false), loadTex(assets, 'scree_diff.jpg', true),
  ]);
  const noiseTex = makeNoiseTex();
  const uTime = { value: 0 };
  const uniforms = {
    tGround: { value: ground }, tGroundN: { value: groundN }, tGravel: { value: gravel }, tGravelN: { value: gravelN },
    tSand: { value: sand }, tRock: { value: rockT }, tRockN: { value: rockN }, tScree: { value: scree },
    tNoise: { value: noiseTex }, uTime,
  };

  const root = new THREE.Group();
  root.name = 'terrain';

  const g = buildGrids();
  await nextFrame();
  for (const st of Object.values(g)) {
    bakeLighting(st);
    await nextFrame();
  }
  const { out, obstacles } = scatterAll(); // 会把石块接触阴影写进细网格，须在建网格之前
  await nextFrame();

  // 地面分块
  const terrainMat = makeTerrainMaterial(uniforms);
  const fineChunks = [];
  for (const st of Object.values(g)) {
    const per = CHUNK / st.ds;
    for (let c = 0; c < NCHUNK; c++) {
      const geo = chunkGeometry(st, c * per, (c + 1) * per);
      const mesh = new THREE.Mesh(geo.full, terrainMat);
      mesh.name = `${st.name}-${c}`;
      mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false;
      root.add(mesh);
      if (geo.half) fineChunks.push({ mesh, geo });
    }
    await nextFrame();
  }

  // 石与草
  const rockMat = makeRockMaterial(uniforms);
  const grassMat = makeGrassMaterial(uniforms);
  const geos = {
    pebble: [0, 1, 2].map((i) => rockGeometry(0, 11 + i * 7, 0.85)),
    stone: [0, 1, 2].map((i) => rockGeometry(1, 101 + i * 13, 0.9)),
    block: [0, 1, 2].map((i) => rockGeometry(3, 211 + i * 17, 0.92)),
    boulder: [0, 1, 2].map((i) => rockGeometry(2, 307 + i * 19, 0.95)),
  };
  const grassNear = tuftGeometry(30, 3, 1.15), grassFar = tuftGeometry(9, 4, 3.0);
  const RANGE = { pebble: 75, stone: 300, block: 450, boulder: 1100, grass: 150 };
  const details = [];
  for (const e of out.map.values()) {
    const kind = e.kind.replace(/\d$/, '');
    const geo = kind === 'grass' ? grassNear : geos[kind][+e.kind.slice(-1)];
    const mesh = instanced(geo, kind === 'grass' ? grassMat : rockMat, e);
    mesh.castShadow = kind === 'block' || kind === 'boulder' || kind === 'stone';
    root.add(mesh);
    const sphere = mesh.boundingSphere;
    details.push({ mesh, kind, x: sphere.center.x, z: sphere.center.z, range: RANGE[kind] });
  }

  // 水面
  const pano = panorama || null;
  const water = buildWater(makeWaterMaterial({
    tWave: { value: makeWaveTex() }, tNoise: { value: noiseTex }, tPano: { value: pano },
    uHasPano: { value: pano ? 1 : 0 }, uTime, uSun: { value: SUN.clone() },
  }));
  root.add(water);
  root.updateMatrixWorld(true);
  scene.add(root);

  const camPos = new THREE.Vector3();
  function update(dt, camera) {
    uTime.value += Math.min(dt || 0, 0.1);
    if (!camera) return;
    camera.getWorldPosition(camPos);
    const cs = -camPos.z;
    for (const f of fineChunks) {
      const bs = f.geo.full.boundingSphere;
      const far = Math.abs(bs.center.z + cs) > CHUNK * 1.6;
      const want = far ? f.geo.half : f.geo.full;
      if (f.mesh.geometry !== want) f.mesh.geometry = want;
    }
    for (const d of details) {
      // 分块在路向上长 DETAIL，横向很宽：按路向距离为主裁剪
      const dz = Math.max(0, Math.abs(d.z - camPos.z) - DETAIL * 0.6);
      const dx = Math.max(0, Math.abs(d.x - camPos.x) - (d.kind === 'boulder' ? 120 : 45));
      const dist = Math.hypot(dx, dz);
      d.mesh.visible = dist < d.range;
      if (d.kind === 'grass' && d.mesh.visible) {
        const want = dist < 24 ? grassNear : grassFar;
        if (d.mesh.geometry !== want) d.mesh.geometry = want;
      }
    }
  }

  // 首帧前按起点初始化可见性
  const init = new THREE.PerspectiveCamera();
  init.position.set(roadX(0), roadY(0) + 3, 0);
  init.updateMatrixWorld(true);
  update(0, init);

  return { update, obstacles };
}
