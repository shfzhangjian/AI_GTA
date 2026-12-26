'use strict';
const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s));
const TAU = 2 * Math.PI,
  { PI, cos, sin, atan2, hypot, abs, min, max, floor, sqrt, round } = Math;
const clamp = (n, a = 0, b = 1) => max(a, min(b, n)),
  mix = (a, b, v) => a + (b - a) * v;
function smooth(a, b, t) {
  let s = clamp((t - a) / (b - a));
  return s * s * (3 - 2 * s);
}
const rnd = (a = 0, b = 1) => a + Math.random() * (b - a);
function randomSeed(n) {
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
}
const dist = (a, b) => hypot(b.x - a.x, b.y - a.y),
  angle = (a, b) => atan2(b.y - a.y, b.x - a.x),
  wrap = (a) => atan2(sin(a), cos(a));
const at = (v, a, r) => ({ x: v.x + cos(a) * r, y: v.y + sin(a) * r }),
  timeText = (t) => [floor(t / 60), floor(t % 60)].map((n) => String(n).padStart(2, '0')).join(':');
const ink = '#1d1917',
  scarlet = '#e8341b',
  cream = '#fff7e7',
  jade = '#048d84',
  gold = '#cd8318';
const stage = $('#stage'),
  world = $('#world'),
  score = $('#score');
let c = world.getContext('2d');
let mode = 'intro',
  panel = '',
  G = null,
  elapsed = 0,
  W = 1440,
  H = 820,
  px = 1,
  ready = false,
  muted = false,
  unlocked = false;
const preferences = {
  forge: false,
  strategy: 0,
  record: 0,
  loops: 0,
  selected: 0,
  view: true,
  mute: false,
  bond: [0, 0, 0],
};
try {
  Object.assign(preferences, JSON.parse(localStorage.getItem('inkboard-v1')) || {});
} catch {}
function save() {
  try {
    localStorage.setItem('inkboard-v1', JSON.stringify(preferences));
  } catch {}
}
preferences.forge = preferences.forge === true;
muted = preferences.mute;
const sprites = {};
const resources = ['whiteboard.jpg', 'companions.webp', 'title.webp'].map((name) => {
  const img = new Image();
  sprites[name.split('.')[0]] = img;
  img.src = 'assets/' + name;
  return img.decode();
});
function surface(w, h = w) {
  const s = document.createElement('canvas');
  s.width = w;
  s.height = h;
  return s;
}
function resize() {
  let width = stage.clientWidth,
    height = stage.clientHeight;
  if (!width || !height) return;
  H = clamp((1440 * height) / width, 780, 1160);
  W = (width / height) * H;
  px = (min(window.devicePixelRatio || 1, 2460 / width, 1750 / height) * height) / H;
  world.width = round(W * px);
  world.height = round(H * px);
  c.setTransform(px, 0, 0, px, 0, 0);
  c.lineCap = c.lineJoin = 'round';
}
window.addEventListener('resize', resize);
resize();
function line(points, color = ink, width = 2, ctx = c) {
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}
function shape(points, color = ink, edge = null, width = 1, ctx = c) {
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
  if (color != null) {
    ctx.fillStyle = color;
    ctx.fill();
  }
  if (edge) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}
function disc(x, y, r, color = ink, edge = null, width = 1, ry = r, ctx = c) {
  if (r <= 0 || ry <= 0) return;
  ctx.beginPath();
  ctx.ellipse(x, y, r, ry, 0, 0, TAU);
  if (color != null) {
    ctx.fillStyle = color;
    ctx.fill();
  }
  if (edge) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}
function path(d, fill, stroke = null, w = 1) {
  const p = new Path2D(d);
  if (fill) {
    c.fillStyle = fill;
    c.fill(p);
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = w;
    c.stroke(p);
  }
}
function label(
  s,
  x,
  y,
  size,
  col = ink,
  border = null,
  family = 'Arial, "PingFang SC",sans-serif',
  align = 'center',
) {
  c.font = `900 ${size}px ${family}`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  if (border) {
    c.strokeStyle = border;
    c.lineWidth = max(2.5, size * 0.18);
    c.strokeText(s, x, y);
  }
  c.fillStyle = col;
  c.fillText(s, x, y);
}
function glow(x, y, r, rgb, opacity = 0.4) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgb);
  g.addColorStop(1, rgb + '00');
  c.save();
  c.globalAlpha *= opacity;
  disc(x, y, r, g);
  c.restore();
}
function flare(x, y, r, col = '#ffe272') {
  c.save();
  c.translate(x, y);
  c.rotate(0.18);
  glow(0, 0, r * 1.6, col, 0.6);
  shape(
    [
      -r,
      0,
      -r * 0.12,
      -r * 0.13,
      0,
      -1.3 * r,
      r * 0.12,
      -r * 0.12,
      r,
      0,
      r * 0.12,
      r * 0.12,
      0,
      1.3 * r,
      -r * 0.12,
      r * 0.13,
    ],
    '#fffceb',
  );
  c.restore();
}
function artMaterials() {
  const R = randomSeed(1013),
    s = surface(920, 220),
    p = s.getContext('2d');
  p.lineCap = 'round';
  for (let i = 0; i < 820; i++) {
    let y = 22 + R() * 176,
      m = abs(110 - y) / 90,
      l = R() ** 3 * 100 + 26 + m * m * 42 - (y - 110) * 0.23,
      r = 885 - R() ** 4 * 127 - m * m * 28 - (y - 110) * 0.4;
    p.globalAlpha = 0.45 + R() * 0.55;
    line(
      [l, y + R() * 6, l + 110, y + R() * 5, 430, y + R() * 3 - 2, r - 82, y + R() * 4 - 5, r, y - 9 + R() * 8],
      'black',
      1 + R() ** 2 * 13,
      p,
    );
  }
  for (let i = 0; i < 130; i++) {
    const x = R() < 0.5 ? R() * 124 : 762 + R() * 150,
      y = R() * 219;
    disc(x, y, 0.1 + R() ** 4 * 5, ink, null, 0, 0.5 + R() * 3, p);
  }
  p.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 105; i++) {
    const x = R() < 0.5 ? R() * 120 : 740 + R() * 170,
      y = R() * 210;
    line([x, y, x + R() * 95, y - 2 - R() * 4], ink, R() ** 3 * 4, p);
  }
  const grain = surface(206),
    g = grain.getContext('2d');
  for (let i = 0; i < 21000; i++) {
    g.fillStyle = R() < 0.5 ? '#824c140a' : '#ffffff1a';
    g.fillRect(R() * 206, R() * 206, R() * 2, 0.55 + R());
  }
  const avatar = surface(160),
    a = avatar.getContext('2d');
  a.lineJoin = a.lineCap = 'round';
  disc(80, 80, 78, ink, null, 0, 78, a);
  disc(80, 80, 71, '#f0b564', null, 0, 71, a);
  shape([18, 92, 35, 137, 81, 150, 142, 114, 130, 86, 116, 60], scarlet, ink, 6, a);
  disc(76, 67, 52, cream, ink, 7, 50, a);
  shape([34, 64, 64, 82, 59, 87, 48, 81], ink, null, 0, a);
  shape([76, 83, 111, 52, 100, 75, 83, 88], ink, null, 0, a);
  line([49, 117, 83, 125, 118, 104], ink, 3, a);
  for (const [key, v] of Object.entries({
    brush: s,
    grain,
    avatar,
    pets: sprites.companions,
  })) {
    stage.style.setProperty('--' + key, 'url("' + (v.src || v.toDataURL()) + '")');
  }
}
const cues = {
  whip: [12.174, 0.33, 0.74],
  crack: [13.971, 0.26, 0.72],
  sweep: [18.06, 0.8, 0.78],
  kick: [18.16, 0.65, 0.98],
  landKick: [24.101, 0.62, 1],
  splitWood: [21.98, 0.68, 0.78],
  splat: [24.073, 0.62, 0.92],
  click: [0, 0.32, 0.66],
  swish: [0.985, 0.4, 0.58],
  hit: [2.423, 0.43, 0.61],
  ping: [3.965, 0.59, 0.72],
  quake: [6.48, 2.63, 0.78],
  cat: [10.48, 0.6, 0.92],
};
let ac = null,
  fxBuffer = null;
const lastSound = {};
function prepareSfx() {
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    const src = 'assets/marks.mp3';
    if (src.startsWith('data:')) {
      const bytes = Uint8Array.from(atob(src.split(',')[1]), (ch) => ch.charCodeAt(0));
      ac.decodeAudioData(bytes.buffer).then((b) => (fxBuffer = b));
    } else if (location.protocol !== 'file:')
      fetch(src)
        .then((r) => r.arrayBuffer())
        .then((b) => ac.decodeAudioData(b))
        .then((b) => (fxBuffer = b))
        .catch(() => {});
  } catch {}
}
function playSound(name, vol = 1, rate = 1) {
  if (muted || !unlocked || document.hidden) return;
  const now = performance.now();
  if (now - (lastSound[name] || -500) < (name === 'hit' ? 75 : 44)) return;
  lastSound[name] = now;
  if (typeof ForgeFX !== 'undefined') ForgeFX.strike(name, vol, rate);
  const [start, len, gain] = cues[name];
  if (fxBuffer) {
    const b = ac.createBufferSource(),
      v = ac.createGain();
    b.buffer = fxBuffer;
    b.playbackRate.value = rate;
    v.gain.value = vol * gain;
    b.connect(v);
    v.connect(ac.destination);
    b.start(0, start, len);
  } else {
    const sound = new Audio('assets/marks.mp3');
    sound.volume = min(1, vol * gain);
    sound.playbackRate = rate;
    sound.currentTime = start;
    sound
      .play()
      .then(() => setTimeout(() => sound.pause(), (len / rate) * 1000))
      .catch(() => {});
  }
}
// Four natural breaks in the original recording. Duck the outgoing cue,
// move the playhead in the quiet lead-in and let the new downbeat through.
const soundtrack = (() => {
  const regions = { wake: [0, 23.94], fight: [23.97, 63.97], duel: [63.99, 87.91], win: [87.94, 95.94] };
  let current = '',
    fade = 1;
  function advance(dt) {
    if (!unlocked || muted || document.hidden || score.readyState < 1) return;
    const name = mode !== 'play' ? 'wake' : G?.won ? 'win' : G?.boss ? 'duel' : 'fight';
    if (current !== name) {
      fade = current ? max(0, fade - dt * 6.5) : 0;
      if (fade === 0) {
        current = name;
        score.currentTime =
          name === 'wake' ? (mode === 'intro' ? min(11.7, introTime) : 11.96) : regions[name][0];
        fade = 0.86;
      }
    } else {
      const [start, end] = regions[name];
      fade = min(1, fade + dt * 6);
      if (score.currentTime >= end) score.currentTime = name === 'wake' ? 11.96 : start;
    }
    const gain = mode === 'play' && !panel ? (G?.boss ? 0.52 : 0.44) : panel && mode === 'play' ? 0.185 : 0.34;
    const duck = G?.hitStop > 0 || G?.impact > 0.074 ? 0.71 : 1;
    score.volume = clamp(mix(score.volume, gain * duck * fade, clamp(dt * 29)));
  }
  return {
    advance,
    restart() {
      current = '';
    },
    get cue() {
      return current;
    },
  };
})();
function updateAudio() {
  soundtrack.advance(0.02);
  const silence = muted || !unlocked;
  $$('[data-act=sound]').forEach((el) => {
    el.innerHTML =
      icon(silence ? 'muted' : 'sound') +
      (el.classList.contains('round') ? '' : silence ? '开启声音' : '关闭声音');
    el.title = el.ariaLabel = silence ? '开启声音' : '关闭声音';
  });
  if (silence || document.hidden) {
    score.pause();
    if (typeof ForgeFX !== 'undefined') ForgeFX.stop();
    if (ac?.state === 'running') ac.suspend().catch(() => {});
    return;
  }
  if (!ac) prepareSfx();
  if (ac?.state === 'suspended') ac.resume().catch(() => {});
  if (score.paused) score.play().catch(() => {});
}
function unlock() {
  if (!unlocked) {
    unlocked = true;
    updateAudio();
  }
}
const breeze = Array.from({ length: 92 }, (_, i) => ({
  x: rnd(),
  y: rnd(),
  size: rnd(1, 6),
  speed: rnd(0.02, 0.11),
  i,
}));
function petals(t, amount = 1) {
  for (let p of breeze) {
    let x = W * (1.12 - ((p.x + t * p.speed * 0.65) % 1.28)),
      y = H * (((p.y + t * p.speed * 0.47) % 1.18) - 0.09) + sin(t * 0.75 + p.i * 0.4) * 35;
    const s = p.size * (1 + 0.3 * cos(p.i + t * 1.35));
    c.save();
    c.globalAlpha *= amount * (0.33 + 0.46 * (p.i % 3 !== 0)) * (x < W * 0.38 ? 0.44 : 1);
    c.translate(x, y);
    c.rotate(t * 1.6 + p.i);
    c.scale(s, s * (0.22 + 0.8 * abs(cos(t + p.i))));
    if (p.i % 4 === 0) disc(0, 0, 0.46, ink);
    else if (p.i % 5 === 0) shape([-1.8, 0, 0, -0.5, 1.7, 0.2, 0.5, 0.7], '#fff5de', '#987557', 0.085);
    else
      path('M-1.7 .2 Q-.3 -1.25 1.45 -.35 L.92 0 1.45 .15 Q.15 1.12 -1.7 .2Z', p.i % 2 ? '#e4311b' : '#d84222');
    c.restore();
  }
}
