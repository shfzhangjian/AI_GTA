/* =====================================================================
   SKY RAIDERS — METAL STORM HD
   02_assets.js : math, RNG, procedural textures, materials, geometry cache
   ===================================================================== */
const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const clamp = (v, a, b) => v < a ? a : (v > b ? b : v);
const clamp01 = v => v < 0 ? 0 : (v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (cur, target, lambda, dt) => cur + (target - cur) * (1 - Math.exp(-lambda * dt));
const smooth01 = t => { t = clamp01(t); return t * t * (3 - 2 * t); };
const easeOut = t => 1 - Math.pow(1 - clamp01(t), 3);
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const sgn = v => v < 0 ? -1 : 1;
const $ = id => document.getElementById(id);
const fmtTime = s => { s = Math.max(0, s); const m = Math.floor(s / 60); const r = Math.floor(s % 60); return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0'); };
const fmtNum = n => Math.round(n).toLocaleString('en-US');
const hexCss = n => '#' + ('000000' + (n >>> 0).toString(16)).slice(-6);
const REDUCED_MOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* Shortest signed angle difference a-b in radians */
function angDiff(a, b) { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }

/* Closest distance between point p and segment a->b. Returns {d2, t} */
const _segAB = new THREE.Vector3(), _segAP = new THREE.Vector3();
function segPointDist2(a, b, p, out) {
  _segAB.subVectors(b, a); _segAP.subVectors(p, a);
  const l2 = _segAB.lengthSq();
  let t = l2 > 1e-9 ? _segAP.dot(_segAB) / l2 : 0;
  t = clamp01(t);
  if (out) { out.copy(a).addScaledVector(_segAB, t); return out.distanceToSquared(p); }
  _segAP.addScaledVector(_segAB, -t);
  return _segAP.lengthSq();
}

/* ============================ TEXTURES ============================ */
function canvasTex(w, h, draw, opts = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); draw(x, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (opts.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
  t.anisotropy = 4; t.needsUpdate = true;
  return t;
}

const TEX = {};

function makeSoftTex() {
  return canvasTex(64, 64, (x) => {
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.85)');
    g.addColorStop(0.7, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  });
}
function makeFlameTex() {
  return canvasTex(64, 64, (x) => {
    const g = x.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,.95)');
    g.addColorStop(0.62, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.beginPath();
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; const r = i % 2 ? 13 : 30; x.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); }
    x.closePath(); x.fill();
  });
}
function makeFlashTex() {
  return canvasTex(128, 128, (x) => {
    x.translate(64, 64);
    const g = x.createRadialGradient(0, 0, 0, 0, 0, 60);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, 58, 0, TAU); x.fill();
    x.fillStyle = 'rgba(255,255,255,.95)';
    for (let i = 0; i < 8; i++) {
      x.rotate(TAU / 8 + (i % 2 ? 0.2 : -0.1));
      const len = i % 2 ? 58 : 44;
      x.beginPath(); x.moveTo(0, -6); x.lineTo(len, 0); x.lineTo(0, 6); x.closePath(); x.fill();
    }
    x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 3;
    x.beginPath(); x.arc(0, 0, 26, 0, TAU); x.stroke();
  });
}
function makeSmokeTex() {
  return canvasTex(64, 64, (x) => {
    const rng = mulberry32(77);
    for (let i = 0; i < 18; i++) {
      const a = rng() * TAU, d = rng() * 17, r = 9 + rng() * 11;
      const g = x.createRadialGradient(32 + Math.cos(a) * d, 32 + Math.sin(a) * d, 1, 32 + Math.cos(a) * d, 32 + Math.sin(a) * d, r);
      g.addColorStop(0, 'rgba(255,255,255,.34)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.beginPath(); x.arc(32 + Math.cos(a) * d, 32 + Math.sin(a) * d, r, 0, TAU); x.fill();
    }
    // halftone dots for comic smoke
    x.fillStyle = 'rgba(0,0,0,.20)';
    for (let yy = 8; yy < 60; yy += 8) for (let xx = 8; xx < 60; xx += 8) {
      const dx = xx - 32, dy = yy - 32; if (dx * dx + dy * dy < 24 * 24) { x.beginPath(); x.arc(xx, yy, 1.4, 0, TAU); x.fill(); }
    }
  });
}
function makeRingTex() {
  return canvasTex(128, 128, (x) => {
    x.strokeStyle = '#fff'; x.lineWidth = 7; x.beginPath(); x.arc(64, 64, 46, 0, TAU); x.stroke();
    x.lineWidth = 2.5; x.globalAlpha = .55; x.beginPath(); x.arc(64, 64, 56, 0, TAU); x.stroke();
  });
}
function makeWarnTex() {
  return canvasTex(64, 64, (x) => {
    x.fillStyle = '#fff'; x.beginPath(); x.moveTo(32, 5); x.lineTo(60, 56); x.lineTo(4, 56); x.closePath(); x.fill();
    x.fillStyle = '#000'; x.font = 'bold 36px sans-serif'; x.textAlign = 'center'; x.fillText('!', 32, 50);
  });
}

/* Worn, chipped, riveted paint texture */
function makePaintTexture(baseHex, accentHex, seed = 1) {
  const key = 'paint_' + baseHex + '_' + accentHex + '_' + seed;
  if (TEX[key]) return TEX[key];
  const base = hexCss(baseHex), acc = hexCss(accentHex);
  const tex = canvasTex(256, 256, (x, w, h) => {
    const rng = mulberry32(seed * 7919 + 13);
    x.fillStyle = base; x.fillRect(0, 0, w, h);
    // broad brushed shading bands
    const lg = x.createLinearGradient(0, 0, 0, h);
    lg.addColorStop(0, 'rgba(255,255,255,.10)'); lg.addColorStop(.45, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(0,0,0,.22)');
    x.fillStyle = lg; x.fillRect(0, 0, w, h);
    // paint chips: dark bare metal + primer patches
    for (let i = 0; i < 70; i++) {
      const cx = rng() * w, cy = rng() * h, r = 2 + rng() * 11, n = 4 + Math.floor(rng() * 4);
      x.beginPath();
      for (let k = 0; k < n; k++) { const a = k / n * TAU + rng() * .6; const rr = r * (.5 + rng() * .8); x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * .7); }
      x.closePath();
      x.fillStyle = rng() < .58 ? 'rgba(32,26,37,.82)' : (rng() < .5 ? 'rgba(110,100,106,.8)' : 'rgba(255,241,209,.62)');
      x.fill();
    }
    // long scratches
    x.lineCap = 'round';
    for (let i = 0; i < 16; i++) {
      x.strokeStyle = rng() < .5 ? 'rgba(255,241,209,.34)' : 'rgba(32,26,37,.42)'; x.lineWidth = .7 + rng() * 1.6;
      x.beginPath(); const sx = rng() * w, sy = rng() * h; x.moveTo(sx, sy); x.lineTo(sx + (rng() - .5) * 70, sy + (rng() - .5) * 22); x.stroke();
    }
    // welded seams
    x.strokeStyle = 'rgba(32,26,37,.55)'; x.lineWidth = 2;
    for (const yy of [62, 126, 190]) { x.beginPath(); x.moveTo(0, yy); x.lineTo(w, yy); x.stroke(); x.strokeStyle = 'rgba(255,241,209,.22)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, yy + 2.5); x.lineTo(w, yy + 2.5); x.stroke(); x.strokeStyle = 'rgba(32,26,37,.55)'; x.lineWidth = 2; }
    // rivets along seams and edges
    for (const yy of [56, 68, 120, 132, 184, 196]) for (let xx = 8; xx < w; xx += 22) {
      x.fillStyle = 'rgba(32,26,37,.65)'; x.beginPath(); x.arc(xx, yy, 2.1, 0, TAU); x.fill();
      x.fillStyle = 'rgba(255,241,209,.55)'; x.beginPath(); x.arc(xx - .7, yy - .7, .9, 0, TAU); x.fill();
    }
    // accent stripe (faded / chipped)
    x.fillStyle = acc; x.globalAlpha = .82; x.fillRect(0, 96, w, 9); x.globalAlpha = 1;
    for (let i = 0; i < 16; i++) { x.fillStyle = base; x.fillRect(rng() * w, 96 + rng() * 7, 3 + rng() * 12, 2 + rng() * 4); }
    // halftone shading corner
    x.fillStyle = 'rgba(32,26,37,.20)';
    for (let gy = 0; gy < 14; gy++) for (let gx = 0; gx < 14; gx++) {
      if ((gx + gy) % 2) continue; const d = Math.hypot(gx, gy) / 14; if (d > .95) continue;
      x.beginPath(); x.arc(gx * 6 + 4, h - gy * 6 - 4, 1.2 * (1 - d * .5), 0, TAU); x.fill();
    }
  }, { repeat: true });
  TEX[key] = tex; return tex;
}

function makeSharkMouthTex() {
  if (TEX.shark) return TEX.shark;
  TEX.shark = canvasTex(512, 256, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    // outer mouth silhouette
    x.save();
    x.beginPath();
    x.moveTo(24, 120);
    x.bezierCurveTo(120, 40, 330, 42, 488, 118);
    x.bezierCurveTo(430, 150, 360, 160, 300, 168);
    x.bezierCurveTo(410, 180, 452, 205, 478, 232);
    x.bezierCurveTo(330, 242, 130, 224, 24, 150);
    x.closePath();
    x.fillStyle = '#7E1E1A'; x.fill();
    x.lineWidth = 12; x.strokeStyle = '#201A25'; x.stroke();
    // inner red gum
    x.beginPath(); x.moveTo(40, 132); x.bezierCurveTo(160, 80, 320, 84, 462, 132); x.bezierCurveTo(380, 160, 180, 168, 40, 132); x.closePath();
    x.fillStyle = '#C42B1E'; x.fill();
    // upper teeth
    x.fillStyle = '#FFF1D1'; x.strokeStyle = '#201A25'; x.lineWidth = 5;
    for (let i = 0; i < 9; i++) {
      const tx = 78 + i * 42; const ty = 96 + Math.sin(i * .8) * 12;
      x.beginPath(); x.moveTo(tx - 17, ty); x.lineTo(tx + 2, ty + 46 + (i % 3) * 6); x.lineTo(tx + 19, ty + 2); x.closePath(); x.fill(); x.stroke();
    }
    // lower teeth
    for (let i = 0; i < 8; i++) {
      const tx = 98 + i * 44; const ty = 214 - Math.sin(i * .7) * 10;
      x.beginPath(); x.moveTo(tx - 16, ty); x.lineTo(tx + 4, ty - 42 - (i % 2) * 8); x.lineTo(tx + 20, ty - 2); x.closePath(); x.fill(); x.stroke();
    }
    // rivets and scratches
    x.fillStyle = '#FFBF20';
    for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(70 + i * 74, 228, 5, 0, TAU); x.fill(); x.strokeStyle = '#201A25'; x.lineWidth = 3; x.stroke(); }
    x.restore();
  });
  return TEX.shark;
}

function makeFangTex() {
  if (TEX.fang) return TEX.fang;
  TEX.fang = canvasTex(256, 256, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.lineJoin = 'round';
    for (const s of [-1, 1]) {
      x.save(); x.translate(128 + s * 62, 128); x.scale(s, 1);
      x.beginPath(); x.moveTo(-42, -92); x.quadraticCurveTo(20, -10, 52, 100); x.quadraticCurveTo(-8, 36, -54, -34); x.closePath();
      x.fillStyle = '#FFF1D1'; x.fill(); x.strokeStyle = '#201A25'; x.lineWidth = 12; x.stroke();
      x.restore();
    }
    x.fillStyle = '#EF3618'; x.strokeStyle = '#201A25'; x.lineWidth = 8;
    x.beginPath(); x.ellipse(128, 122, 30, 22, 0, 0, TAU); x.fill(); x.stroke();
    x.fillStyle = '#201A25'; x.beginPath(); x.ellipse(128, 122, 11, 17, 0, 0, TAU); x.fill();
  });
  return TEX.fang;
}

function makeLabelTex(text, color = '#FFF1D1', bg = null, font = 'Bangers') {
  const key = 'lbl_' + text + color + bg;
  if (TEX[key]) return TEX[key];
  TEX[key] = canvasTex(512, 128, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
    x.font = `92px ${font}, Impact, sans-serif`;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.lineWidth = 16; x.strokeStyle = '#201A25'; x.lineJoin = 'round';
    x.strokeText(text, w / 2, h / 2 + 4);
    x.fillStyle = color; x.fillText(text, w / 2, h / 2 + 4);
  });
  return TEX[key];
}

function initTextures() {
  TEX.soft = makeSoftTex();
  TEX.flame = makeFlameTex();
  TEX.flash = makeFlashTex();
  TEX.smoke = makeSmokeTex();
  TEX.ring = makeRingTex();
  TEX.warn = makeWarnTex();
  TEX.shark = makeSharkMouthTex();
  TEX.fang = makeFangTex();
}

/* ============================ MATERIALS ============================ */
let GRAD;
const OUTLINE_MAT = new THREE.MeshBasicMaterial({ color: 0x201A25, side: THREE.BackSide });
const INK_LINE_MAT = new THREE.LineBasicMaterial({ color: 0x201A25, transparent: true, opacity: 0.92 });

function makeGradientMap() {
  const d = new Uint8Array([0, 0, 0, 255, 0, 0, 0, 255, 0, 0, 0, 255, 0, 0, 0, 255, 0, 0, 0, 255, 0, 0, 0, 255]);
  // 3-step ramp encoded in RGB (use 6 pixels, pairs per band)
  const vals = [92, 92, 92, 176, 176, 176, 255, 255, 255];
  const arr = new Uint8Array(vals.length * 4);
  for (let i = 0; i < vals.length; i++) { arr[i * 4] = vals[i]; arr[i * 4 + 1] = vals[i]; arr[i * 4 + 2] = vals[i]; arr[i * 4 + 3] = 255; }
  const t = new THREE.DataTexture(arr, vals.length, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true;
  return t;
}

const MAT_CACHE = new Map();
function toonMat(color, opts = {}) {
  const key = 'toon_' + color + '_' + (opts.map ? opts.map.uuid : '') + '_' + (opts.emissive || 0) + '_' + (opts.opacity || 1);
  if (!opts.unique && MAT_CACHE.has(key)) return MAT_CACHE.get(key);
  const m = new THREE.MeshToonMaterial({ color, gradientMap: GRAD, map: opts.map || null, side: THREE.DoubleSide, transparent: opts.opacity !== undefined, opacity: opts.opacity ?? 1 });
  if (opts.emissive) { m.emissive = new THREE.Color(opts.emissive); m.emissiveIntensity = opts.emissiveIntensity ?? 0.5; }
  if (!opts.unique) MAT_CACHE.set(key, m);
  return m;
}
function basicMat(color, opts = {}) {
  return new THREE.MeshBasicMaterial({ color, ...opts });
}
function glowMat(color, opacity = 1, additive = true) {
  return new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
}
const MAT = {};
function initMaterials() {
  GRAD = makeGradientMap();
  MAT.ink = basicMat(0x201A25);
  MAT.steel = toonMat(0x6B6878);
  MAT.darkSteel = toonMat(0x3B3747);
  MAT.dark = toonMat(0x26212D);
  MAT.brass = toonMat(0xE0A21C);
  MAT.gold = toonMat(0xFFBF20);
  MAT.ivory = toonMat(0xFFF1D1);
  MAT.red = toonMat(0xEF3618);
  MAT.teal = toonMat(0x1E9C9D);
  MAT.cyanGlow = basicMat(0x7FF5FF);
  MAT.goldGlow = basicMat(0xFFD45A);
  MAT.redGlow = basicMat(0xFF4B2A);
  MAT.greenGlow = basicMat(0x6CFF8A);
  MAT.leather = toonMat(0x5A3A26);
  MAT.leatherDark = toonMat(0x33231A);
  MAT.glass = new THREE.MeshBasicMaterial({ color: 0xA8F0F4, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });
  MAT.flameGlow = glowMat(0xFF8A1E, 0.9);
  MAT.engineGlow = glowMat(0xFF7A1A, 0.95);
}

/* ============================ GEOMETRY CACHE ============================ */
const GEO = new Map();
function gBox(w, h, d) { const k = `b_${w}_${h}_${d}`; if (!GEO.has(k)) GEO.set(k, new THREE.BoxGeometry(w, h, d)); return GEO.get(k); }
function gCyl(rt, rb, h, seg = 8, open = false) { const k = `c_${rt}_${rb}_${h}_${seg}_${open}`; if (!GEO.has(k)) GEO.set(k, new THREE.CylinderGeometry(rt, rb, h, seg, 1, open)); return GEO.get(k); }
function gCone(r, h, seg = 8) { const k = `co_${r}_${h}_${seg}`; if (!GEO.has(k)) GEO.set(k, new THREE.ConeGeometry(r, h, seg)); return GEO.get(k); }
function gSph(r, ws = 10, hs = 7) { const k = `s_${r}_${ws}_${hs}`; if (!GEO.has(k)) GEO.set(k, new THREE.SphereGeometry(r, ws, hs)); return GEO.get(k); }
function gIco(r, detail = 1) { const k = `i_${r}_${detail}`; if (!GEO.has(k)) { const g = new THREE.IcosahedronGeometry(r, detail).toNonIndexed(); g.computeVertexNormals(); GEO.set(k, g); } return GEO.get(k); }
function gDod(r) { const k = `d_${r}`; if (!GEO.has(k)) { const g = new THREE.DodecahedronGeometry(r, 0).toNonIndexed(); g.computeVertexNormals(); GEO.set(k, g); } return GEO.get(k); }
function gTorus(r, tube, rs = 8, ts = 20, arc = TAU) { const k = `t_${r}_${tube}_${rs}_${ts}_${arc}`; if (!GEO.has(k)) GEO.set(k, new THREE.TorusGeometry(r, tube, rs, ts, arc)); return GEO.get(k); }
function gCircle(r, seg = 24) { const k = `ci_${r}_${seg}`; if (!GEO.has(k)) GEO.set(k, new THREE.CircleGeometry(r, seg)); return GEO.get(k); }
function gPlane(w, h) { const k = `pl_${w}_${h}`; if (!GEO.has(k)) GEO.set(k, new THREE.PlaneGeometry(w, h)); return GEO.get(k); }

/* Cylinder aligned along Z (length h), centered. radius at -Z = rFront, +Z = rRear */
function gCylZ(rRear, rFront, len, seg = 10) {
  const k = `cz_${rRear}_${rFront}_${len}_${seg}`;
  if (!GEO.has(k)) { const g = new THREE.CylinderGeometry(rRear, rFront, len, seg); g.rotateX(Math.PI / 2); GEO.set(k, g); }
  return GEO.get(k);
}
/* Cone pointing along -Z, base at z=0, tip at z=-len */
function gConeZ(r, len, seg = 8) {
  const k = `cnz_${r}_${len}_${seg}`;
  if (!GEO.has(k)) { const g = new THREE.ConeGeometry(r, len, seg); g.rotateX(-Math.PI / 2); g.translate(0, 0, -len / 2); GEO.set(k, g); }
  return GEO.get(k);
}
/* Tapered wing. span along +X (or -X), chord along Z, thickness along Y. Root leading edge at z=-0.4*rc */
function gWing(span, rc, tc, sweep, thick, side = 1) {
  const k = `w_${span}_${rc}_${tc}_${sweep}_${thick}_${side}`;
  if (GEO.has(k)) return GEO.get(k);
  const s = new THREE.Shape();
  s.moveTo(0, rc * 0.4);
  s.lineTo(span, sweep + tc * 0.4);
  s.lineTo(span, sweep - tc * 0.6);
  s.lineTo(0, -rc * 0.6);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: false, steps: 1, curveSegments: 1 });
  g.translate(0, 0, -thick / 2);
  g.rotateX(-Math.PI / 2); // shape y -> z = -y ; extrusion z -> y
  if (side < 0) g.scale(-1, 1, 1);
  g.computeVertexNormals();
  GEO.set(k, g); return g;
}
/* Vertical fin: height +Y, chord along Z, thickness X. sweep positive = swept back */
function gFin(height, rc, tc, sweep, thick) {
  const k = `f_${height}_${rc}_${tc}_${sweep}_${thick}`;
  if (GEO.has(k)) return GEO.get(k);
  const g = gWing(height, rc, tc, -sweep, thick, 1).clone();
  g.rotateZ(Math.PI / 2);
  GEO.set(k, g); return g;
}
/* Flat octagonal plate (for platforms) lying in XZ, thickness h */
function gOctPlate(r, h) {
  const k = `oct_${r}_${h}`;
  if (GEO.has(k)) return GEO.get(k);
  const g = new THREE.CylinderGeometry(r, r * 0.82, h, 8); g.computeVertexNormals(); GEO.set(k, g); return g;
}

/* Part helper: adds a mesh to parent */
function P(parent, geo, mat, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  if (o.rx || o.ry || o.rz) m.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0);
  if (o.sx !== undefined || o.sy !== undefined || o.sz !== undefined) m.scale.set(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1);
  if (o.outline) { const ol = new THREE.Mesh(geo, OUTLINE_MAT); ol.scale.setScalar(1 + o.outline); ol.renderOrder = -1; m.add(ol); }
  if (o.edges) { const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 26), INK_LINE_MAT); m.add(e); }
  if (o.renderOrder !== undefined) m.renderOrder = o.renderOrder;
  parent.add(m); return m;
}
function G(parent, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }
