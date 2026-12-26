// 藏地路边地标：玛尼堆、玛尼石、老木经幡杆、风马经幡、飘带、终点经幡门、旧路桩、枯草碎石。
// 坐标：世界系 y 向上，前进方向 -Z，s = -z；lateral 为离路中心的横向偏移（右/湖侧为正）。
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { roadX, roadY, LENGTH } from './route.js';
import { heightAt } from './terrain.js';

const CLEAR = 4.65;                       // 固体外缘到路中心的最小距离
const WIND = new THREE.Vector3(-0.72, 0, -0.69).normalize();
const UP = new THREE.Vector3(0, 1, 0);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roadPoint(s, lateral) {
  const dx = (roadX(s + 0.5) - roadX(s - 0.5));
  const len = Math.hypot(dx, 1);
  // forward = (dx, 0, -1)/len，right = forward × up = (1, 0, dx)/len
  return { x: roadX(s) + lateral / len, z: -s + (lateral * dx) / len };
}

function distToRoad(x, z) {
  const s0 = -z;
  let best = Infinity;
  for (let s = s0 - 45; s <= s0 + 45; s += 0.25) best = Math.min(best, Math.hypot(x - roadX(s), z + s));
  return best;
}

// ───────────────────────── 程序纹理 ─────────────────────────

function canvasTexture(w, h, draw, { repeat = false } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

const FLAG_COLORS = ['#1c64c8', '#ece6d6', '#cc3529', '#208a50', '#efb21c']; // 蓝 白 红 绿 黄
const TILE_W = 256, TILE_H = 320;
const TIB = '"Kailasa", "Noto Serif Tibetan", "Jomolhari", "Microsoft Himalaya", serif';
const MANTRAS = [
  'ༀ་མ་ཎི་པདྨེ་ཧཱུྃ༔ ༀ་མ་ཎི་པདྨེ་ཧཱུྃ༔',
  'ༀ་ཨཱཿཧཱུྃ་བཛྲ་གུ་རུ་པདྨ་སིདྡྷི་ཧཱུྃ།',
  'ༀ་ཏཱ་རེ་ཏུཏྟཱ་རེ་ཏུ་རེ་སྭཱ་ཧཱ།',
  'ༀ་ཨ་ར་པ་ཙ་ན་དྷཱིཿ ༀ་བཛྲ་པཱ་ཎི་ཧཱུྃ།',
];

// 风马（驮宝的马），以 (0,0) 为中心、约 100×80
function drawWindHorse(g) {
  g.beginPath();
  g.ellipse(-2, 4, 26, 13, -0.08, 0, Math.PI * 2);
  g.fill();
  g.beginPath(); // 颈与头
  g.moveTo(12, -4); g.quadraticCurveTo(22, -28, 36, -30); g.lineTo(47, -17);
  g.lineTo(41, -13); g.lineTo(33, -19); g.quadraticCurveTo(29, -4, 21, 9); g.closePath();
  g.fill();
  g.beginPath(); g.moveTo(32, -28); g.lineTo(34, -40); g.lineTo(39, -29); g.fill();
  g.lineWidth = 5; g.lineCap = 'round'; g.lineJoin = 'round';
  const legs = [[14, 12, 30, 20, 27, 35], [6, 14, 12, 29, 2, 36], [-17, 13, -13, 27, -23, 37], [-24, 8, -37, 20, -34, 32]];
  for (const l of legs) { g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(l[2], l[3]); g.lineTo(l[4], l[5]); g.stroke(); }
  g.lineWidth = 3.2;
  for (let i = 0; i < 4; i++) { // 飘扬的马尾
    g.beginPath(); g.moveTo(-26, 0);
    g.bezierCurveTo(-38, -14 + i * 4, -44, 2 + i * 6, -53 + i * 3, -12 + i * 10);
    g.stroke();
  }
  g.lineWidth = 2.5;
  for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(17 + i * 4, -10 - i * 4.6); g.quadraticCurveTo(8 + i * 3, -14 - i * 5, 7 + i * 3, -7 - i * 5.5); g.stroke(); }
  // 背上的如意宝与火焰
  g.fillRect(-13, -12, 22, 5);
  g.beginPath(); g.moveTo(-2, -44); g.bezierCurveTo(15, -27, 10, -14, -2, -13); g.bezierCurveTo(-15, -14, -18, -28, -2, -44); g.fill();
  g.lineWidth = 2;
  for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(-2 + sx * 14, -16); g.quadraticCurveTo(-2 + sx * 25, -27, -2 + sx * 13, -39); g.stroke(); }
}

function drawCorner(g, x, y, kind) {
  g.save(); g.translate(x, y);
  g.lineWidth = 2;
  g.beginPath(); g.arc(0, 0, 17, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 2.4;
  g.beginPath();
  for (let a = 0; a < 12.5; a += 0.35) { // 四瑞兽：抽象云纹团花
    const r = 2 + a * 0.95;
    const q = a * (kind % 2 ? 1 : -1) + kind * 1.57;
    if (a === 0) g.moveTo(Math.cos(q) * r, Math.sin(q) * r); else g.lineTo(Math.cos(q) * r, Math.sin(q) * r);
  }
  g.stroke();
  for (let i = 0; i < 9; i++) {
    const q = (i / 9) * Math.PI * 2 + kind;
    g.beginPath(); g.arc(Math.cos(q) * 20.5, Math.sin(q) * 20.5, 1.8 + (i % 3) * 0.6, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

function drawFlagTile(g, color, variant, rnd) {
  const W = TILE_W, H = TILE_H;
  const l = 13, r = W - 13, top = 4, bot = H - 30;
  // 布身：毛边轮廓
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(l - 3, top); g.lineTo(r + 3, top);
  for (let y = top + 14; y < bot; y += 9) g.lineTo(r + (rnd() - 0.5) * 6, y);
  for (let x = r; x > l; x -= 7) g.lineTo(x, bot + (rnd() - 0.5) * 9 + Math.sin(x * 0.045 + variant) * 3);
  for (let y = bot; y > top + 14; y -= 9) g.lineTo(l + (rnd() - 0.5) * 6, y);
  g.closePath(); g.fill();

  g.save();
  g.globalCompositeOperation = 'source-atop';
  if (variant < 2) {
    // 经文印版
    const ink = color === FLAG_COLORS[0] ? 'rgba(6,12,38,0.86)' : 'rgba(34,18,14,0.8)';
    g.strokeStyle = ink; g.fillStyle = ink;
    g.lineWidth = 4; g.strokeRect(24, 34, W - 48, bot - 50);
    g.lineWidth = 1.5; g.strokeRect(31, 41, W - 62, bot - 64);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const line = (i, x, y, size, w) => { g.font = `700 ${size}px ${TIB}`; g.fillText(MANTRAS[i % 4], x, y, w); };
    line(variant, W / 2, 57, 17, W - 70);
    line(variant + 1, W / 2, 77, 15, W - 70);
    for (const [cx, cy, k] of [[55, 113, 0], [W - 55, 113, 1], [55, 210, 2], [W - 55, 210, 3]]) drawCorner(g, cx, cy, k);
    g.save(); g.translate(W / 2 - 1, 165);
    if (variant === 0) {
      drawWindHorse(g);
    } else {
      // 莲花轮
      g.lineWidth = 2.5;
      for (let i = 0; i < 8; i++) {
        g.save(); g.rotate((i * Math.PI) / 4);
        g.beginPath(); g.moveTo(0, -13); g.quadraticCurveTo(17, -29, 0, -47); g.quadraticCurveTo(-17, -29, 0, -13); g.stroke();
        g.beginPath(); g.ellipse(0, -29, 3.5, 8, 0, 0, Math.PI * 2); g.fill();
        g.restore();
      }
      g.beginPath(); g.arc(0, 0, 13, 0, Math.PI * 2); g.stroke();
      g.font = `700 20px ${TIB}`; g.fillText('ཧྲཱིཿ', 0, 1);
    }
    g.restore();
    for (let i = 0; i < 3; i++) line(variant + 2 + i, W / 2, 238 + i * 15, 13, W - 74);
    for (const side of [42, W - 42]) { // 两侧竖排小字
      for (let y = 140; y < 190; y += 12) { g.font = `700 13px ${TIB}`; g.fillText('ༀ་ཧཱུྃ', side, y, 24); }
    }
    // 雕版印刷的缺墨
    g.fillStyle = color; g.globalAlpha = 0.55;
    for (let i = 0; i < 520; i++) g.fillRect(20 + rnd() * (W - 40), 30 + rnd() * (H - 75), 1 + rnd() * 3, 1 + rnd() * 2);
    g.globalAlpha = 1;
  }
  // 经纬织纹
  for (let y = 0; y < H; y += 3) { g.fillStyle = rnd() < 0.5 ? 'rgba(255,250,235,0.09)' : 'rgba(40,22,10,0.08)'; g.fillRect(0, y, W, 1); }
  for (let x = 0; x < W; x += 3) { g.fillStyle = rnd() < 0.5 ? 'rgba(255,250,235,0.08)' : 'rgba(40,22,10,0.07)'; g.fillRect(x, 0, 1, H); }
  // 日晒褪色与尘土
  for (let i = 0; i < 16; i++) {
    const x = rnd() * W, y = rnd() * H, rad = 20 + rnd() * 70;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const light = rnd() < 0.55;
    gr.addColorStop(0, light ? 'rgba(255,246,222,0.15)' : 'rgba(78,50,28,0.11)');
    gr.addColorStop(1, light ? 'rgba(255,246,222,0)' : 'rgba(78,50,28,0)');
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  // 折痕
  for (const y of [112 + rnd() * 20, 215 + rnd() * 30]) {
    g.fillStyle = 'rgba(255,255,240,0.13)'; g.fillRect(0, y, W, 2);
    g.fillStyle = 'rgba(30,15,5,0.11)'; g.fillRect(0, y + 2, W, 2);
  }
  // 顶部缝边套绳
  g.fillStyle = 'rgba(30,18,8,0.2)'; g.fillRect(0, 0, W, 19);
  g.strokeStyle = 'rgba(245,232,200,0.75)'; g.lineWidth = 1.6; g.setLineDash([7, 5]);
  g.beginPath(); g.moveTo(10, 16); g.lineTo(W - 10, 16); g.stroke(); g.setLineDash([]);
  g.restore();

  // 半透明粗麻须边
  g.lineCap = 'round';
  const thread = (x0, y0, x1, y1, col, a, w) => {
    g.strokeStyle = col; g.globalAlpha = a; g.lineWidth = w;
    g.beginPath(); g.moveTo(x0, y0);
    g.quadraticCurveTo((x0 + x1) / 2 + (rnd() - 0.5) * 6, (y0 + y1) / 2 + (rnd() - 0.5) * 6, x1, y1);
    g.stroke();
  };
  for (let x = l; x < r; x += 3.2) {
    thread(x, bot - 4, x + (rnd() - 0.5) * 10, bot + 6 + rnd() * rnd() * 23, rnd() < 0.3 ? '#b7a283' : color, 0.5 + rnd() * 0.4, 1.4 + rnd() * 1.6);
  }
  for (let y = 26; y < bot; y += 7) {
    if (rnd() < 0.6) thread(l + 2, y, l - 3 - rnd() * 9, y + rnd() * 8, color, 0.55, 1.5);
    if (rnd() < 0.6) thread(r - 2, y, r + 3 + rnd() * 9, y + rnd() * 8, color, 0.55, 1.5);
  }
  g.globalAlpha = 1;
  // 破洞与撕口
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 3; i++) {
    const x = l + rnd() * (r - l), depth = 12 + rnd() * 26;
    g.beginPath(); g.moveTo(x - 3 - rnd() * 4, H); g.lineTo(x, bot - depth); g.lineTo(x + 3 + rnd() * 4, H); g.fill();
  }
  g.globalCompositeOperation = 'source-over';
}

// 图集：5 列颜色 × 3 行（风马印版 / 莲花印版 / 素布飘带与哈达）
function makeFlagAtlas() {
  const rnd = mulberry32(91);
  return canvasTexture(TILE_W * 5, TILE_H * 3, (g) => {
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 5; col++) {
        const tile = document.createElement('canvas');
        tile.width = TILE_W; tile.height = TILE_H;
        drawFlagTile(tile.getContext('2d'), FLAG_COLORS[col], row, rnd);
        g.drawImage(tile, col * TILE_W, row * TILE_H);
      }
    }
  });
}

function speckle(g, w, h, rnd, n, colors, min, max) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = colors[(rnd() * colors.length) | 0];
    const x = rnd() * w, y = rnd() * h, r = min + rnd() * (max - min);
    g.beginPath(); g.ellipse(x, y, r, r * (0.5 + rnd() * 0.5), rnd() * 3, 0, Math.PI * 2); g.fill();
  }
}

function makeStoneTexture() {
  const rnd = mulberry32(7);
  return canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = '#b4aea3'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, rnd, 260, ['rgba(70,65,60,0.14)', 'rgba(230,222,205,0.13)', 'rgba(120,100,80,0.12)'], 8, 42);
    speckle(g, w, h, rnd, 5200, ['rgba(35,32,30,0.45)', 'rgba(250,245,232,0.4)', 'rgba(130,105,85,0.35)'], 0.6, 2.2);
    g.strokeStyle = 'rgba(45,40,36,0.35)';
    for (let i = 0; i < 34; i++) {
      let x = rnd() * w, y = rnd() * h; g.lineWidth = 0.6 + rnd() * 1.6; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += (rnd() - 0.3) * 24; y += (rnd() - 0.5) * 14; g.lineTo(x, y); }
      g.stroke();
    }
    // 地衣
    for (let i = 0; i < 16; i++) {
      const cx = rnd() * w, cy = rnd() * h;
      const col = rnd() < 0.55 ? 'rgba(196,128,44,0.55)' : 'rgba(214,218,190,0.5)';
      for (let k = 0; k < 55; k++) {
        g.fillStyle = col;
        g.beginPath(); g.arc(cx + (rnd() - 0.5) * 30 * rnd(), cy + (rnd() - 0.5) * 30 * rnd(), 0.8 + rnd() * 2.4, 0, 7); g.fill();
      }
    }
  }, { repeat: true });
}

function makeManiTexture() {
  const rnd = mulberry32(23);
  return canvasTexture(512, 1024, (g) => {
    for (let v = 0; v < 2; v++) {
      g.save(); g.translate(0, v * 512);
      g.fillStyle = v ? '#4b4a47' : '#57524b'; g.fillRect(0, 0, 512, 512);
      speckle(g, 512, 512, rnd, 3600, ['rgba(15,14,12,0.4)', 'rgba(220,212,196,0.2)', 'rgba(130,104,80,0.3)'], 0.6, 3);
      const carve = (text, x, y, size, color, width) => {
        g.font = `700 ${size}px ${TIB}`; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillStyle = 'rgba(8,6,4,0.9)'; g.fillText(text, x - 3, y - 4, width);
        g.fillStyle = 'rgba(255,250,235,0.35)'; g.fillText(text, x + 3, y + 4, width);
        g.fillStyle = color; g.fillText(text, x, y, width);
      };
      g.strokeStyle = '#c9c0ad'; g.lineWidth = 5; g.strokeRect(54, 76, 404, 360);
      if (v === 0) {
        const syl = ['ༀ', 'མ', 'ཎི', 'པ', 'དྨེ', 'ཧཱུྃ'];
        const col = ['#f1ecdf', '#3fae63', '#e8b62b', '#4a9bdc', '#d8483a', '#7db4f0'];
        syl.forEach((s, i) => carve(s, 128 + (i % 3) * 128, 185 + Math.floor(i / 3) * 145, 100, col[i], 112));
      } else {
        for (let i = 0; i < 4; i++) carve('ༀ་མ་ཎི་པདྨེ་ཧཱུྃ།', 256, 130 + i * 84, 56, i % 2 ? '#d9d2c0' : '#eee8da', 370);
      }
      speckle(g, 512, 512, rnd, 700, ['rgba(80,74,66,0.6)', 'rgba(60,55,48,0.5)'], 1, 4);
      g.restore();
    }
  });
}

function makeWoodTexture() {
  const rnd = mulberry32(5);
  return canvasTexture(256, 1024, (g, w, h) => {
    g.fillStyle = '#85715a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      let x = rnd() * w, y = rnd() * h;
      g.strokeStyle = ['rgba(45,32,22,0.5)', 'rgba(188,172,148,0.4)', 'rgba(105,84,62,0.55)'][(rnd() * 3) | 0];
      g.lineWidth = 0.6 + rnd() * 2.6; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 5; k++) { x += (rnd() - 0.5) * 5; y += 8 + rnd() * 30; g.lineTo(x, y); }
      g.stroke();
    }
    g.strokeStyle = 'rgba(20,13,8,0.85)';
    for (let i = 0; i < 26; i++) {
      let x = rnd() * w, y = rnd() * h; g.lineWidth = 1 + rnd() * 3; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 7; k++) { x += (rnd() - 0.5) * 5; y += 14 + rnd() * 12; g.lineTo(x, y); }
      g.stroke();
    }
    for (let i = 0; i < 9; i++) {
      const x = rnd() * w, y = rnd() * h;
      g.fillStyle = 'rgba(40,26,16,0.8)'; g.beginPath(); g.ellipse(x, y, 6, 13, 0, 0, 7); g.fill();
    }
  }, { repeat: true });
}

function makeRopeTexture() {
  return canvasTexture(64, 64, (g, w, h) => {
    g.fillStyle = '#8b7454'; g.fillRect(0, 0, w, h);
    g.lineWidth = 7;
    for (let i = -w; i < w * 2; i += 16) {
      g.strokeStyle = '#4e3d29'; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 32, h); g.stroke();
      g.strokeStyle = '#c4ad86'; g.beginPath(); g.moveTo(i + 8, 0); g.lineTo(i + 40, h); g.stroke();
    }
  }, { repeat: true });
}

function makePostTexture() {
  const rnd = mulberry32(41);
  return canvasTexture(128, 512, (g, w, h) => {
    g.fillStyle = '#d9d4c6'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ab3a2c'; g.fillRect(0, 0, w, 135); g.fillRect(0, 232, w, 62);
    speckle(g, w, h, rnd, 360, ['rgba(110,98,82,0.45)', 'rgba(70,60,50,0.35)', 'rgba(235,230,215,0.4)'], 1, 6);
    const gr = g.createLinearGradient(0, h * 0.65, 0, h);
    gr.addColorStop(0, 'rgba(105,82,56,0)'); gr.addColorStop(1, 'rgba(105,82,56,0.85)');
    g.fillStyle = gr; g.fillRect(0, h * 0.65, w, h * 0.35);
  });
}

function makeAOTexture() {
  return canvasTexture(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    gr.addColorStop(0, 'rgba(0,0,0,0.62)');
    gr.addColorStop(0.5, 'rgba(0,0,0,0.38)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  });
}

// ───────────────────────── 风动着色器 ─────────────────────────

const SWAY_GLSL = /* glsl */`
uniform float uTime;
attribute vec3 aRope;   // u, phase, amp
attribute vec3 aWindN;
vec3 ropeSway(float u) {
  float w = sin(uTime * 1.25 + aRope.y) + 0.4 * sin(uTime * 2.3 + aRope.y * 1.7);
  return aWindN * (aRope.z * sin(3.14159265 * clamp(u, 0.0, 1.0)) * w);
}
`;

const FLAG_GLSL = SWAY_GLSL + /* glsl */`
attribute vec4 aFlag;   // 离绳距离, 横向距离, 相位, 布长
attribute vec3 aHang;
attribute vec3 aTan;
vec3 flagPos(vec3 top, float d, float a) {
  float ph = aFlag.z;
  float v = clamp(d / aFlag.w, 0.0, 1.0);
  float gust = 0.5 + 0.5 * sin(uTime * 0.8 + ph * 0.21 + top.x * 0.19 + top.z * 0.13);
  float lift = 0.12 + 0.52 * gust * gust + 0.10 * sin(uTime * 2.6 + ph) + 0.11 * sin(ph * 5.0);
  float th = lift * smoothstep(0.0, 0.8, v);
  float wave = 0.7 * sin(uTime * 7.4 - d * 12.0 + a * 8.0 + ph) + 0.3 * sin(uTime * 11.3 - a * 17.0 - d * 7.0 + ph * 2.0);
  float amp = (0.022 + 0.062 * gust) * v;
  float fold = (0.026 * sin(a * 19.0 + ph * 3.0 + d * 4.0) + 0.05 * sin(ph * 7.0) * v * (a / 0.4 - 0.5)) * smoothstep(0.0, 0.3, v);
  return top + aHang * (d * cos(th)) + aWindN * (d * sin(th) + wave * amp + fold)
       + aTan * (0.014 * v * sin(uTime * 3.7 + ph + d * 6.0)) + ropeSway(aRope.x);
}
`;

function patchFlag(material, uniforms, lit) {
  material.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = uniforms.uTime;
    let vs = sh.vertexShader.replace('#include <common>', '#include <common>\n' + FLAG_GLSL + (lit ? 'attribute float aAge;\nvarying float vAge;\n' : ''));
    vs = vs.replace('#include <begin_vertex>', 'vec3 transformed = flagPos(position, aFlag.x, aFlag.y);');
    if (lit) {
      vs = vs.replace('#include <beginnormal_vertex>', /* glsl */`
        vec3 p0 = flagPos(position, aFlag.x, aFlag.y);
        vec3 pd = flagPos(position, aFlag.x + 0.02, aFlag.y) - p0;
        vec3 pa = flagPos(position + aTan * 0.02, aFlag.x, aFlag.y + 0.02) - p0;
        vec3 objectNormal = normalize(cross(pd, pa));
        vAge = aAge;
      `);
      // 逐面日晒褪色
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vAge;')
        .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.56, 0.50, 0.40), vAge);');
      // 薄布透光
      sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.17;');
    }
    sh.vertexShader = vs;
  };
  material.customProgramCacheKey = () => (lit ? 'tibet-flag' : 'tibet-flag-depth');
}

function patchRope(material, uniforms, key) {
  material.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = uniforms.uTime;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n' + SWAY_GLSL)
      .replace('#include <begin_vertex>', 'vec3 transformed = position + ropeSway(aRope.x);');
  };
  material.customProgramCacheKey = () => key;
}

// ───────────────────────── 几何 ─────────────────────────

function geometryBuilder(layout) {
  const data = {};
  for (const k in layout) data[k] = [];
  const index = [];
  let count = 0;
  return {
    vertex(values) { for (const k in layout) data[k].push(...values[k]); return count++; },
    tri(a, b, c) { index.push(a, b, c); },
    get count() { return count; },
    build() {
      const g = new THREE.BufferGeometry();
      for (const k in layout) g.setAttribute(k, new THREE.Float32BufferAttribute(data[k], layout[k]));
      g.setIndex(index);
      return g;
    },
  };
}

function hash3(x, y, z) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}

function makeStoneGeometry(seed) {
  const rnd = mulberry32(seed);
  const g = new THREE.IcosahedronGeometry(1, 2);
  const p = g.attributes.position;
  const planes = [];
  for (let i = 0; i < 9; i++) planes.push({ n: V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(), d: 0.62 + rnd() * 0.3 });
  planes.push({ n: V(0, 1, 0), d: 0.62 }, { n: V(0, -1, 0), d: 0.6 });
  const v = V(0, 0, 0);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let r = 1.08;
    for (const pl of planes) { const c = v.dot(pl.n); if (c > 0) r = Math.min(r, pl.d / c); } // 劈裂面
    const q = (n) => Math.round(n * 1000) / 1000;
    r *= 0.92 + 0.16 * hash3(q(v.x) + seed, q(v.y), q(v.z));
    v.multiplyScalar(r);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); // 非索引几何 → 硬朗的平面法线
  const uv = g.attributes.uv, nor = g.attributes.normal, col = [];
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(nor.getX(i)), ay = Math.abs(nor.getY(i)), az = Math.abs(nor.getZ(i));
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (ay >= ax && ay >= az) uv.setXY(i, x * 0.36 + 0.5, z * 0.36 + 0.5);
    else if (ax >= az) uv.setXY(i, z * 0.36 + 0.2, y * 0.36 + 0.3);
    else uv.setXY(i, x * 0.36 + 0.7, y * 0.36 + 0.6);
    const ao = THREE.MathUtils.clamp(0.72 + y * 0.55, 0.34, 1); // 底缝压暗
    col.push(ao, ao, ao);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}

function makeGrassTuft(rnd) {
  const b = geometryBuilder({ position: 3, normal: 3, color: 3 });
  for (let i = 0; i < 34; i++) {
    const a = rnd() * Math.PI * 2, r = rnd() * 0.13;
    const bx = Math.cos(a) * r, bz = Math.sin(a) * r;
    const h = 0.14 + rnd() * 0.26, bend = 0.05 + rnd() * 0.2;
    const side = V(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(0.006 + rnd() * 0.004);
    const ids = [];
    for (let k = 0; k <= 2; k++) {
      const t = k / 2, w = 1 - t * 0.92;
      const x = bx + Math.cos(a) * bend * t * t, y = h * t * (1 - 0.18 * t), z = bz + Math.sin(a) * bend * t * t;
      const c = [0.16 + 0.38 * t, 0.11 + 0.29 * t, 0.045 + 0.12 * t];
      for (const s of [-1, 1]) ids.push(b.vertex({ position: [x + side.x * w * s, y, z + side.z * w * s], normal: [Math.cos(a) * 0.3, 0.95, Math.sin(a) * 0.3], color: c }));
    }
    for (let k = 0; k < 2; k++) { const o = k * 2; b.tri(ids[o], ids[o + 1], ids[o + 2]); b.tri(ids[o + 1], ids[o + 3], ids[o + 2]); }
  }
  return b.build();
}

// ───────────────────────── 主体 ─────────────────────────

export function createLandmarks(scene) {
  const rnd = mulberry32(2026);
  const range = (a, b) => a + (b - a) * rnd();
  const group = new THREE.Group();
  group.name = 'tibetan-landmarks';
  const obstacles = [];
  const aoSpots = [];
  const uniforms = { uTime: { value: 0 } };

  const flags = geometryBuilder({ position: 3, uv: 2, aFlag: 4, aHang: 3, aTan: 3, aWindN: 3, aRope: 3, aAge: 1 });
  const ropes = geometryBuilder({ position: 3, normal: 3, uv: 2, aRope: 3, aWindN: 3 });
  // 按路段分批，便于视锥裁剪
  const flagBatches = [], ropeBatches = [];
  let curFlags = flags, curRopes = ropes;

  const stoneVariants = [11, 12, 13, 14, 15, 16].map(makeStoneGeometry);
  const stoneRecords = stoneVariants.map(() => []);
  const woodGeoms = [], wrapGeoms = [], slabGeoms = [], faceGeoms = [], postGeoms = [];
  const grassRecords = [];

  const STONE_TONES = ['#77716a', '#625d57', '#8b8175', '#55534f', '#9a9184', '#6e655b'].map((c) => new THREE.Color(c));
  const WHITE_STONE = new THREE.Color('#e8e3d6');
  const RED_STONE = new THREE.Color('#9a5f4a');

  function addStone(pos, sx, sy, sz, yaw, tiltX = 0, tiltZ = 0, color) {
    const m = new THREE.Matrix4().compose(pos, new THREE.Quaternion().setFromEuler(new THREE.Euler(tiltX, yaw, tiltZ)), V(sx, sy, sz));
    const tone = color || STONE_TONES[(rnd() * STONE_TONES.length) | 0];
    stoneRecords[(rnd() * stoneVariants.length) | 0].push({ m, color: tone });
  }

  // 所有固体唯一入口：网格与碰撞来自同一条记录
  function solid(x, z, r) {
    if (distToRoad(x, z) - r < CLEAR) return false;
    obstacles.push({ x, z, r });
    aoSpots.push({ x, z, r });
    return true;
  }

  // ── 经幡串 ──
  function addString(A, B, opt = {}) {
    let a = A.clone(), b = B.clone();
    // 让印版正面朝向来车方向（+Z）
    if (b.x - a.x < 0) [a, b] = [b, a];
    const chord = a.distanceTo(b);
    const sag = opt.sag ?? chord * 0.075;
    const point = (u) => a.clone().lerp(b, u).addScaledVector(UP, -sag * 4 * u * (1 - u));
    if (!opt.overRoad) {
      for (let i = 0; i <= 12; i++) { const q = point(i / 12); if (distToRoad(q.x, q.z) < 4.9) return; }
    }
    const tan = b.clone().sub(a).normalize();
    let windN = V(-tan.z, 0, tan.x).normalize();
    if (windN.dot(WIND) < 0) windN.negate();
    const phase = rnd() * 6.28;
    const amp = opt.sway ?? Math.min(0.1, chord * 0.006);
    const rope = [windN.x, windN.y, windN.z];

    // 绳
    const SEG = Math.max(16, Math.ceil(chord * 2.5)), SIDES = 5, radius = opt.radius ?? 0.014;
    const base = curRopes.count;
    const side = V(0, 0, 0).crossVectors(tan, UP).normalize();
    const nUp = V(0, 0, 0).crossVectors(side, tan).normalize();
    for (let i = 0; i <= SEG; i++) {
      const u = i / SEG, c = point(u);
      for (let k = 0; k <= SIDES; k++) {
        const q = (k / SIDES) * Math.PI * 2;
        const n = side.clone().multiplyScalar(Math.cos(q)).addScaledVector(nUp, Math.sin(q));
        curRopes.vertex({
          position: [c.x + n.x * radius, c.y + n.y * radius, c.z + n.z * radius],
          normal: [n.x, n.y, n.z], uv: [(u * chord) / 0.12, k / SIDES], aRope: [u, phase, amp], aWindN: rope,
        });
      }
    }
    for (let i = 0; i < SEG; i++) {
      for (let k = 0; k < SIDES; k++) {
        const p = base + i * (SIDES + 1) + k, q = p + SIDES + 1;
        curRopes.tri(p, p + 1, q); curRopes.tri(p + 1, q + 1, q);
      }
    }

    // 幡布：蓝白红绿黄循环
    const scale = opt.size ?? 1;
    let along = 0.22 + rnd() * 0.15;
    let colorIdx = opt.colorStart ?? ((rnd() * 5) | 0);
    while (along < chord - 0.6) {
      const w = range(0.36, 0.41) * scale, len = w * range(1.18, 1.34);
      if (along + w > chord - 0.2) break;
      const col = colorIdx % 5;
      colorIdx++;
      const u0 = along / chord, u1 = (along + w) / chord;
      along += w + range(0.012, 0.065);
      const mid = point((u0 + u1) / 2);
      if (mid.y - len - 0.08 < heightAt(mid.x, mid.z)) continue;
      const row = rnd() < 0.68 ? 0 : 1;
      const ph = rnd() * 6.28;
      // 悬垂方向：垂直于绳与竖直向下的混合
      const perp = UP.clone().negate().addScaledVector(tan, tan.y).normalize();
      const hang = perp.lerp(V(0, -1, 0), 0.55).normalize();
      const NX = 5, NY = 6, start = curFlags.count;
      const skew = (rnd() - 0.5) * 0.09;
      const age = rnd() < 0.16 ? range(0.18, 0.32) : range(0, 0.09);
      for (let j = 0; j <= NY; j++) {
        const v = j / NY;
        for (let i = 0; i <= NX; i++) {
          const s = i / NX;
          const u = THREE.MathUtils.lerp(u0, u1, s);
          const top = point(u).addScaledVector(tan, skew * v);
          curFlags.vertex({
            position: [top.x, top.y + 0.006, top.z],
            uv: [(col + 0.004 + s * 0.992) / 5, 1 - (row + 0.002 + v * 0.996) / 3],
            aFlag: [v * len, s * w, ph, len],
            aHang: [hang.x, hang.y, hang.z], aTan: [tan.x, tan.y, tan.z],
            aWindN: rope, aRope: [u, phase, amp], aAge: [age],
          });
        }
      }
      for (let j = 0; j < NY; j++) {
        for (let i = 0; i < NX; i++) {
          const p = start + j * (NX + 1) + i, q = p + NX + 1;
          curFlags.tri(p, q, p + 1); curFlags.tri(p + 1, q, q + 1);
        }
      }
    }
  }

  // ── 垂挂飘带 / 哈达 ──
  function addStreamer(top, colorIndex, length, width) {
    const tan = V(1, 0, range(-0.6, 0.6)).normalize();
    let windN = V(-tan.z, 0, tan.x).normalize();
    if (windN.dot(WIND) < 0) windN.negate();
    const NX = 2, NY = 16, start = curFlags.count, ph = rnd() * 6.28;
    for (let j = 0; j <= NY; j++) {
      const v = j / NY;
      for (let i = 0; i <= NX; i++) {
        const s = i / NX;
        const p = top.clone().addScaledVector(tan, (s - 0.5) * width * (0.45 + 0.55 * Math.min(1, v * 3)));
        curFlags.vertex({
          position: [p.x, p.y, p.z],
          uv: [(colorIndex + 0.08 + s * 0.84) / 5, 1 - (2 + 0.07 + v * 0.91) / 3],
          aFlag: [v * length, s * width, ph, length],
          aHang: [0, -1, 0], aTan: [tan.x, 0, tan.z], aWindN: [windN.x, 0, windN.z], aRope: [0, 0, 0], aAge: [0.05],
        });
      }
    }
    for (let j = 0; j < NY; j++) {
      for (let i = 0; i < NX; i++) {
        const p = start + j * (NX + 1) + i, q = p + NX + 1;
        curFlags.tri(p, q, p + 1); curFlags.tri(p + 1, q, q + 1);
      }
    }
  }

  function addWrap(pos, r, thick = 0.018) {
    const g = new THREE.TorusGeometry(r, thick, 5, 12);
    g.rotateX(Math.PI / 2 + range(-0.12, 0.12));
    g.translate(pos.x, pos.y, pos.z);
    wrapGeoms.push(g);
  }

  // ── 老木杆 ──
  function addPole(s, lateral, height, opt = {}) {
    const { x, z } = roadPoint(s, lateral);
    const baseR = opt.baseR ?? 0.62;
    if (!solid(x, z, baseR)) return null;
    const ground = heightAt(x, z);
    const topY = opt.topY ?? Math.max(ground + height, roadY(s) + height * 0.92);
    const y0 = ground - 0.35, h = topY + 0.22 - y0;
    const thick = opt.thick ?? 1;
    const g = new THREE.CylinderGeometry(0.052 * thick, 0.102 * thick, h, 11, 18);
    const p = g.attributes.position;
    const lx = range(-0.02, 0.02), lz = range(-0.02, 0.02), bend = rnd() * 6;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) + h / 2, t = y / h;
      const k = 1 + 0.13 * (hash3(Math.round(p.getX(i) * 300), Math.round(y * 4), Math.round(p.getZ(i) * 300)) - 0.5) + 0.07 * Math.sin(y * 3.1 + bend);
      // 顶端回到挂绳点
      p.setXYZ(i, p.getX(i) * k + Math.sin(t * Math.PI) * (lx * 3), y, p.getZ(i) * k + Math.sin(t * Math.PI) * (lz * 3));
    }
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * h * 0.28);
    g.computeVertexNormals();
    g.translate(x, y0, z);
    woodGeoms.push(g);
    for (const f of [0.015, 0.14, 0.55]) addWrap(V(x, topY - f, z), 0.066 * thick);
    // 杆脚石堆
    for (let i = 0; i < 17; i++) {
      const upper = i >= 11;
      const a = (i / (upper ? 6 : 11)) * Math.PI * 2 + rnd() * 0.4;
      const rr = (upper ? 0.17 : 0.37) * (baseR / 0.62);
      const sx = range(0.14, 0.24) * (baseR / 0.62);
      const px = x + Math.cos(a) * rr, pz = z + Math.sin(a) * rr;
      addStone(V(px, heightAt(px, pz) + (upper ? 0.21 : 0.06), pz), sx, sx * range(0.55, 0.8), sx * range(0.7, 1), rnd() * 6, range(-0.25, 0.25), range(-0.25, 0.25));
    }
    scatterGrass(x, z, baseR + 0.1, baseR + 1.4, 12);
    return { x, z, ground, top: V(x, topY, z), at: (drop) => V(x, topY - drop, z) };
  }

  // 地锚
  function addAnchor(x, z) {
    if (!solid(x, z, 0.3)) return null;
    const y = heightAt(x, z);
    const g = new THREE.CylinderGeometry(0.028, 0.045, 0.55, 7);
    g.translate(x, y + 0.12, z);
    woodGeoms.push(g);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.3, px = x + Math.cos(a) * 0.13, pz = z + Math.sin(a) * 0.13;
      addStone(V(px, heightAt(px, pz) + 0.05 + (i === 4 ? 0.1 : 0), pz), range(0.1, 0.15), range(0.07, 0.1), range(0.09, 0.13), rnd() * 6);
    }
    scatterGrass(x, z, 0.3, 1.1, 5);
    return V(x, y + 0.33, z);
  }

  // ── 玛尼石板 ──
  function addManiSlab(x, z, y, w, h, faceYaw, variant) {
    const pts = [[-0.5, 0], [0.48, 0], [0.52, 0.55], [0.4, 0.9], [0.13, 1], [-0.2, 0.96], [-0.45, 0.83], [-0.52, 0.45]]
      .map(([px, py]) => new THREE.Vector2((px + range(-0.03, 0.03)) * w, py * h + (py ? range(-0.025, 0.025) * h : 0)));
    const shape = new THREE.Shape(pts);
    const body = new THREE.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.022, bevelSegments: 1 });
    const face = new THREE.ShapeGeometry(shape);
    face.scale(0.985, 0.985, 1);
    face.translate(0, 0.004, 0.129);
    const fuv = face.attributes.uv, fp = face.attributes.position;
    for (let i = 0; i < fuv.count; i++) {
      fuv.setXY(i, fp.getX(i) / (w * 1.06) + 0.5, (fp.getY(i) / h) * 0.5 + (variant ? 0 : 0.5));
    }
    const buv = body.attributes.uv;
    for (let i = 0; i < buv.count; i++) buv.setXY(i, buv.getX(i) * 0.8, buv.getY(i) * 0.8);
    // 石板正面是局部 +Z，向后斜靠
    const m = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.24, faceYaw, range(-0.05, 0.05), 'YXZ')), V(1, 1, 1));
    body.applyMatrix4(m); face.applyMatrix4(m);
    slabGeoms.push(body); faceGeoms.push(face);
  }

  // ── 玛尼堆 ──
  function addCairn(s, lateral, R, H, opt = {}) {
    const { x, z } = roadPoint(s, lateral);
    if (!solid(x, z, R + 0.45)) return null;
    const gc = heightAt(x, z);
    let y = 0, layer = 0;
    while (y < H) {
      const t = y / H;
      const size = THREE.MathUtils.lerp(0.34, 0.16, t) * Math.min(1, 0.45 + R * 0.45);
      const ring = R * Math.pow(1 - t, 0.75) + 0.1 - size * 0.65;
      const rings = [Math.max(0, ring)];
      if (ring > size * 1.5) rings.push(ring - size * 1.55);
      if (ring > size * 3.1) rings.push(ring - size * 3.1);
      for (const rr of rings) {
        const n = Math.max(1, Math.round((Math.PI * 2 * rr) / (size * 1.55)));
        for (let i = 0; i < n; i++) {
          const a = ((i + (layer % 2) * 0.5) / n) * Math.PI * 2 + range(-0.15, 0.15);
          const px = x + Math.cos(a) * rr, pz = z + Math.sin(a) * rr;
          const gy = THREE.MathUtils.lerp(heightAt(px, pz), gc, t);
          const sx = size * range(0.85, 1.25);
          const pick = rnd();
          addStone(V(px, gy + y + size * 0.2, pz), sx, size * range(0.45, 0.66), size * range(0.75, 1.05), -a + Math.PI / 2 + range(-0.35, 0.35),
            range(-0.12, 0.12), range(-0.12, 0.12), pick < 0.035 ? WHITE_STONE : pick < 0.07 ? RED_STONE : undefined);
        }
      }
      y += size * 0.56;
      layer++;
    }
    const top = V(x, gc + y + 0.1, z);
    addStone(top.clone(), 0.2, 0.17, 0.16, rnd() * 6, 0.1, -0.1, WHITE_STONE);

    // 斜靠的彩字玛尼石，面向来车与道路
    const rp = roadPoint(s - 14, 0);
    const toView = Math.atan2(rp.x - x, rp.z - z); // +Z 正面
    const offs = opt.slabs ?? [-0.55, 0.12, 0.72];
    offs.forEach((o, i) => {
      const a = toView + o;
      const d = R * 0.99 + 0.06;
      const px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d;
      const w = range(0.52, 0.78) * (i === 1 ? 1.2 : 1);
      addManiSlab(px, pz, heightAt(px, pz) - 0.05, w, w * range(0.72, 0.9), a, i % 2 === 0 ? 0 : 1);
    });
    for (let i = 0; i < 26 * R; i++) {
      const a = rnd() * 6.28, d = R + range(-0.05, 0.4);
      const px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, sc = range(0.04, 0.12);
      addStone(V(px, heightAt(px, pz) + sc * 0.2, pz), sc, sc * 0.65, sc * 0.85, rnd() * 6, range(-0.3, 0.3), range(-0.3, 0.3));
    }
    // 顶上的旧经杆与哈达
    const stick = new THREE.CylinderGeometry(0.02, 0.035, 1.05, 7);
    stick.translate(x, top.y + 0.4, z);
    woodGeoms.push(stick);
    const tip = V(x, top.y + 0.9, z);
    addWrap(tip, 0.028, 0.014);
    addStreamer(tip, 1, range(0.9, 1.15), 0.2);
    addStreamer(tip.clone().add(V(0.035, -0.05, 0.02)), opt.tipColor ?? 4, range(0.55, 0.8), 0.11);
    scatterGrass(x, z, R + 0.35, R + 2.4, Math.round(32 * R));
    return { x, z, top: tip };
  }

  function scatterGrass(x, z, r0, r1, n) {
    for (let i = 0; i < n; i++) {
      const a = rnd() * 6.28, d = range(r0, r1);
      const px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
      if (distToRoad(px, pz) < 5.1) continue;
      grassRecords.push({ x: px, z: pz, s: range(0.6, 1.25) });
    }
  }

  function poleStreamers(pole, colors) {
    colors.forEach((c, i) => addStreamer(pole.at(0.04 + i * 0.05).add(V((i - 1) * 0.07, 0, 0.07)), c, range(0.7, 1.5), range(0.09, 0.14)));
  }

  function batch(build) {
    curFlags = geometryBuilder({ position: 3, uv: 2, aFlag: 4, aHang: 3, aTan: 3, aWindN: 3, aRope: 3, aAge: 1 });
    curRopes = geometryBuilder({ position: 3, normal: 3, uv: 2, aRope: 3, aWindN: 3 });
    build();
    if (curFlags.count) flagBatches.push(curFlags.build());
    if (curRopes.count) ropeBatches.push(curRopes.build());
  }

  const link = (p, dp, q, dq, opt) => { if (p && q) addString(p.at(dp), q.at(dq), opt); };
  const guy = (p, drop, s, lateral, opt) => {
    if (!p) return;
    const q = roadPoint(s, lateral);
    const an = addAnchor(q.x, q.z);
    if (an) addString(p.at(drop), an, opt);
  };

  // ① 起点左侧路肩（最重要）
  batch(() => {
    const A = addPole(4.6, -6.3, 6.6, { thick: 1.2 });
    const B = addPole(21, -9.4, 5.2);
    const C = addPole(10, -15.5, 5.6);
    const D = addPole(-3.5, -11.5, 4.8);
    const big = { size: 1.12 };
    link(A, 0.04, B, 0.05, { ...big, sag: 1.05, colorStart: 0 });
    link(A, 0.6, B, 1.5, { ...big, sag: 1.25, colorStart: 3 });
    link(A, 0.1, C, 0.08, { ...big, sag: 0.85, colorStart: 1 });
    link(A, 0.35, D, 0.06, { ...big, sag: 0.9, colorStart: 2 });
    link(C, 0.3, B, 0.4, { sag: 0.8 });
    link(D, 0.5, C, 1.1, { sag: 0.95 });
    guy(A, 1.15, 12.5, -7.2, { ...big, sag: 0.35, colorStart: 4 });
    guy(A, 0.75, -0.8, -6.6, { ...big, sag: 0.3, colorStart: 1 });
    guy(C, 0.2, 19, -19, { sag: 0.45 });
    if (A) poleStreamers(A, [1, 2, 0]);
    if (B) poleStreamers(B, [4, 3]);
    addCairn(13.5, -9.1, 1.4, 1.85, { slabs: [-0.5, 0.1, 0.68] });
    addCairn(3.2, -9.6, 0.62, 0.7, { slabs: [0.2] });
  });

  // ② s≈720：中央高杆的伞形经幡 + 玛尼堆
  batch(() => {
    const M = addPole(724, -11.6, 9.2, { thick: 1.5, baseR: 0.85 });
    if (M) {
      const c = roadPoint(724, -11.6);
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * Math.PI * 2 + 0.2;
        const px = c.x + Math.cos(a) * 5.9, pz = c.z + Math.sin(a) * 6.6;
        const an = addAnchor(px, pz);
        if (an) addString(M.at(0.08 + (i % 3) * 0.14), an, { sag: 0.55, colorStart: i });
      }
      poleStreamers(M, [1, 2, 4, 0, 3]);
    }
    addCairn(709, -8.6, 1.35, 1.8);
    addCairn(734, -7.4, 0.7, 0.85, { slabs: [0] });
  });

  // ③ s≈1550：层层长幡 + 一列立幡 + 湖侧矮玛尼堆
  batch(() => {
    const A = addPole(1538, -7.2, 5.8);
    const B = addPole(1570, -8.4, 6.4, { thick: 1.15 });
    const C = addPole(1553, -19, 7.2, { thick: 1.2 });
    for (let k = 0; k < 3; k++) link(A, 0.04 + k * 0.62, B, 0.05 + k * 0.7, { sag: 1.3 + k * 0.12, colorStart: k * 2 });
    link(A, 0.1, C, 0.1, { sag: 1.1 });
    link(C, 0.3, B, 0.2, { sag: 1.2 });
    link(C, 1.4, B, 1.5, { sag: 1.1 });
    guy(A, 0.3, 1527, -8.5, { sag: 0.3 });
    guy(C, 0.2, 1546, -25, { sag: 0.4 });
    // 竖幡：长幅单色布沿杆垂挂
    for (let i = 0; i < 4; i++) {
      const P = addPole(1579 + i * 4.2, -6.4 - i * 0.55, 4.9 - i * 0.25, { baseR: 0.46, thick: 0.85 });
      if (!P) continue;
      addStreamer(P.at(0.08).add(V(0.17, 0, 0.03)), [2, 1, 4, 0][i], 3.1, 0.34);
      addStreamer(P.at(0.02), [4, 3, 2, 1][i], 0.65, 0.13);
    }
    addCairn(1550, 8.2, 0.85, 0.95, { slabs: [0.1, -0.6] });
    addCairn(1531, -10.2, 1.2, 1.5);
  });

  // ④ 终点经幡门
  batch(() => {
    const topY = roadY(LENGTH) + 7.7;
    const gate = { thick: 1.55, baseR: 0.7, topY };
    const L0 = addPole(LENGTH - 3, -6.1, 7.7, gate);
    const R0 = addPole(LENGTH - 3, 6.1, 7.7, gate);
    const L1 = addPole(LENGTH + 3, -6.1, 7.7, gate);
    const R1 = addPole(LENGTH + 3, 6.1, 7.7, gate);
    const over = { overRoad: true, sway: 0.05, radius: 0.018, size: 1.12 };
    link(L0, 0.02, R0, 0.02, { ...over, sag: 0.55, colorStart: 0 });
    link(L0, 0.7, R0, 0.7, { ...over, sag: 0.75, colorStart: 2 });
    link(L1, 0.05, R1, 0.05, { ...over, sag: 0.8, colorStart: 4 });
    link(L0, 0.15, R1, 0.35, { ...over, sag: 0.65, colorStart: 1 });
    link(R0, 0.35, L1, 0.15, { ...over, sag: 0.65, colorStart: 3 });
    for (const [P, side] of [[L0, -1], [R0, 1], [L1, -1], [R1, 1]]) {
      if (!P) continue;
      const near = P === L0 || P === R0;
      guy(P, 0.3, LENGTH + (near ? -11 : 11), side * 9.5, { sag: 0.6 });
      guy(P, 1.1, LENGTH + (near ? -3 : 3), side * 12.5, { sag: 0.55 });
      poleStreamers(P, near ? [1, 2, 0] : [1, 4, 3]);
    }
    addCairn(LENGTH + 1, -10.2, 1.5, 2.0);
    addCairn(LENGTH - 7, 8.8, 1.1, 1.3);
    addCairn(LENGTH + 10, -8.0, 0.75, 0.85, { slabs: [0] });
  });

  // ── 零星旧路桩（弯道外侧） ──
  for (const [s, n] of [[168, 3], [455, 2], [985, 3], [1362, 2], [1890, 3], [2262, 2]]) {
    const curv = roadX(s + 8) - 2 * roadX(s) + roadX(s - 8);
    const side = curv > 0 ? -1 : 1; // 右弯外侧在左
    for (let i = 0; i < n; i++) {
      const { x, z } = roadPoint(s + i * 4.6, side * range(4.92, 5.1));
      if (!solid(x, z, 0.1)) continue;
      const g = new THREE.BoxGeometry(0.12, 0.86, 0.12);
      g.applyMatrix4(new THREE.Matrix4().compose(V(x, heightAt(x, z) + 0.3, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(range(-0.09, 0.09), range(-0.4, 0.4), range(-0.09, 0.09))), V(1, 1, 1)));
      postGeoms.push(g);
      scatterGrass(x, z, 0.15, 0.7, 4);
    }
  }

  // ── 路缘零星枯草与碎石（非固体） ──
  for (let s = -40; s < LENGTH + 80; s += range(3.5, 11)) {
    const lat = (rnd() < 0.5 ? -1 : 1) * range(5.3, 11);
    const c = roadPoint(s, lat);
    scatterGrass(c.x, c.z, 0, 0.9, 2 + ((rnd() * 5) | 0));
    if (rnd() < 0.5) {
      for (let i = 0; i < 4; i++) {
        const px = c.x + range(-0.6, 0.6), pz = c.z + range(-0.6, 0.6), sc = range(0.03, 0.11);
        if (distToRoad(px, pz) < 4.8) continue;
        addStone(V(px, heightAt(px, pz) + sc * 0.15, pz), sc, sc * 0.6, sc * 0.8, rnd() * 6);
      }
    }
  }

  // ───────── 材质与合批 ─────────
  const add = (mesh, name, cast = true, receive = true) => {
    mesh.name = name;
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    group.add(mesh);
    return mesh;
  };

  const atlas = makeFlagAtlas();
  const flagMat = new THREE.MeshStandardMaterial({ map: atlas, roughness: 0.86, metalness: 0, side: THREE.DoubleSide, alphaTest: 0.34, alphaToCoverage: true });
  patchFlag(flagMat, uniforms, true);
  const flagDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: atlas, alphaTest: 0.34, side: THREE.DoubleSide });
  patchFlag(flagDepth, uniforms, false);

  flagBatches.forEach((g, i) => {
    g.computeBoundingSphere();
    g.boundingSphere.radius += 3.5;
    const mesh = add(new THREE.Mesh(g, flagMat), `prayer-flags-${i}`);
    mesh.customDepthMaterial = flagDepth;
    mesh.userData.noAO = true; // 顶点动画+镂空：AO 法线预通道应隐藏
  });

  const ropeMat = new THREE.MeshStandardMaterial({ map: makeRopeTexture(), roughness: 1 });
  patchRope(ropeMat, uniforms, 'tibet-rope');
  const ropeDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  patchRope(ropeDepth, uniforms, 'tibet-rope-depth');
  ropeBatches.forEach((g, i) => {
    g.computeBoundingSphere();
    g.boundingSphere.radius += 0.5;
    add(new THREE.Mesh(g, ropeMat), `ropes-${i}`).customDepthMaterial = ropeDepth;
  });

  const stoneTex = makeStoneTexture();
  const stoneMat = new THREE.MeshStandardMaterial({ map: stoneTex, vertexColors: true, roughness: 0.94 });
  // 石头按路段分成实例批次
  stoneRecords.forEach((recs, v) => {
    const buckets = new Map();
    for (const r of recs) {
      const key = Math.floor(-r.m.elements[14] / 300);
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(r);
    }
    for (const [key, list] of buckets) {
      const im = new THREE.InstancedMesh(stoneVariants[v], stoneMat, list.length);
      list.forEach((r, i) => { im.setMatrixAt(i, r.m); im.setColorAt(i, r.color); });
      im.computeBoundingSphere();
      add(im, `stones-${v}-${key}`);
    }
  });

  const merged = (list, mat, name) => {
    if (!list.length) return;
    add(new THREE.Mesh(mergeGeometries(list, false), mat), name);
    list.forEach((g) => g.dispose());
  };
  merged(woodGeoms, new THREE.MeshStandardMaterial({ map: makeWoodTexture(), roughness: 0.93 }), 'old-wood');
  merged(wrapGeoms, new THREE.MeshStandardMaterial({ color: '#8f7654', roughness: 1 }), 'rope-wraps');
  merged(slabGeoms, new THREE.MeshStandardMaterial({ map: stoneTex, color: '#6b655d', roughness: 0.95 }), 'mani-slabs');
  merged(faceGeoms, new THREE.MeshStandardMaterial({ map: makeManiTexture(), roughness: 0.9 }), 'mani-inscriptions');
  merged(postGeoms, new THREE.MeshStandardMaterial({ map: makePostTexture(), roughness: 0.9 }), 'road-posts');

  // 枯草
  const grassGeom = makeGrassTuft(mulberry32(77));
  const grassMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide });
  // 保持竖直偏上的法线，避免背面发黑
  grassMat.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\nnormal *= faceDirection;');
  };
  grassMat.customProgramCacheKey = () => 'tibet-grass';
  const grassBuckets = new Map();
  for (const r of grassRecords) {
    const key = Math.floor(-r.z / 200);
    if (!grassBuckets.has(key)) grassBuckets.set(key, []);
    grassBuckets.get(key).push(r);
  }
  for (const [key, list] of grassBuckets) {
    const im = new THREE.InstancedMesh(grassGeom, grassMat, list.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    list.forEach((r, i) => {
      q.setFromAxisAngle(UP, rnd() * 6.28);
      m.compose(V(r.x, heightAt(r.x, r.z) - 0.02, r.z), q, V(r.s, r.s * range(0.8, 1.2), r.s));
      im.setMatrixAt(i, m);
    });
    im.computeBoundingSphere();
    add(im, `dry-grass-${key}`, false, true).userData.noAO = true;
  }

  // 贴地接触 AO
  const aoGeoms = aoSpots.map(({ x, z, r }) => {
    const size = r * 3.1;
    const g = new THREE.PlaneGeometry(size, size, 8, 8);
    g.rotateX(-Math.PI / 2);
    g.translate(x, 0, z);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, heightAt(p.getX(i), p.getZ(i)) + 0.035);
    return g;
  });
  if (aoGeoms.length) {
    const mesh = add(new THREE.Mesh(mergeGeometries(aoGeoms, false), new THREE.MeshBasicMaterial({
      map: makeAOTexture(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    })), 'contact-ao', false, false);
    mesh.userData.noAO = true;
    aoGeoms.forEach((g) => g.dispose());
  }

  scene.add(group);

  return {
    update(dt) { uniforms.uTime.value += Math.min(Math.max(dt || 0, 0), 0.1); },
    obstacles,
  };
}
