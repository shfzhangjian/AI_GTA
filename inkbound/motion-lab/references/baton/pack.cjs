'use strict';
const fs = require('node:fs');
const { track, good, frames } = JSON.parse(fs.readFileSync('work/draw.json'));
const avg = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const confidence = (n) =>
  track.map((row) => Math.min(row.image?.[n]?.visibility || 0, row.image?.[n]?.presence ?? 1));
const json = (name, v) =>
  fs.writeFileSync(
    name,
    JSON.stringify(v, (_, v) => (typeof v === 'number' ? +v.toFixed(5) : v)),
  );
const meta = {
  source:
    'https://www.dvidshub.net/video/856919/security-forces-train-protect-and-defend-using-non-lethal-force',
  title: 'Security forces train to protect and defend using non-lethal force',
  author: 'Master Sgt. Arthur Wright, 113th Wing D.C. Air National Guard, via DVIDS',
  license:
    'Public domain (United States), DVIDS 220910-F-PL327-621. https://www.dvidshub.net/about/copyright',
  start: 29.65,
  duration: (frames.length - 1) / 24,
  hit: 12 / (frames.length - 1),
  forward: [0.6, 0.8],
  hand: 'R',
  frames,
};
json('draw.json', meta);
const stats = {
  type: 'ASP 伸缩棍练习，开棍后立定。hit 表示腕部外摆的换向点，无碰撞。',
  video: '3840×2160',
  fps: 24,
  phases: [0, 6, 12, 17, 23, 31],
  count: frames.length,
  usable: good.filter(Boolean).length,
  filled: good.flatMap((q, i) => (q ? [] : [i])),
  wrist: avg(confidence(16)),
  ankles: [avg(confidence(27)), avg(confidence(28))],
  jointCount: Object.keys(frames[0]).length,
};
json('draw-quality.json', stats);
console.log(stats);
// 2D right elbow and wrist from the visible drill. Where the grip is
// momentarily behind the other participant use interpolation, not a second
// arm generated from the foreground stick.
const drill = require('./work/drill.json');
const marks = [
  [60, 193, 204, 249, 257],
  [61, 195, 201, 268, 265],
  [62, 196, 202, 279, 246],
  [63, 194, 198, 287, 218],
  [64, 201, 176, 282, 169],
  [65, 196, 151, 287, 125],
  [66, 202, 117, 280, 72],
  [67, 204, 105, 271, 42],
  [68, 207, 98, 263, 31],
  [69, 212, 95, 261, 31],
  [70, 205, 90, 256, 48],
  [71, 193, 96, 237, 81],
  [72, 189, 100, 229, 92],
  [73, 175, 125, 193, 124],
  [74, 158, 142, 154, 148],
  [77, 133, 154, 111, 146],
  [80, 121, 157, 103, 130],
  [82, 122, 152, 128, 100],
  [83, 113, 145, 137, 89],
  [85, 106, 145, 136, 79],
];
const sub = (a, b) => a.map((v, i) => v - b[i]),
  add = (a, b) => a.map((v, i) => v + b[i]),
  lerp = (a, b, t) => a.map((v, i) => v + t * (b[i] - v));
const grid = Array.from({ length: 26 }, (_, i) => {
  const n = i + 60,
    b = marks.find((v) => v[0] >= n),
    a = marks.findLast((v) => v[0] <= n);
  return lerp(a, b, (n - a[0]) / (b[0] - a[0] || 1));
});
const points = grid.map((a, i) => lerp(a, lerp(grid[i - 1] || a, grid[i + 1] || a, 0.5), 0.42));
function segment(x, y, length) {
  const k = 0.00322;
  const v = [x * k, -y * k, Math.sqrt(Math.max(0.045 ** 2, length * length - (x * x + y * y) * k * k))];
  return v.map((x) => (x * length) / Math.hypot(...v));
}
const raw = drill.frames.slice(60, 86);
const motion = raw.map((f, i) => {
  const [, ex, ey, hx, hy] = points[i],
    p = drill.track[i + 60].image[12];
  const e = add(f.shoulderR, segment(ex - p.x * 430, ey - p.y * 576, 0.31)),
    h = add(e, segment(hx - ex, hy - ey, 0.255));
  const q = { ...f, elbowR: e, handR: h };
  if (i >= 3 && i <= 11)
    for (const key of ['handL', 'elbowL'])
      q[key] = add(
        f.pelvis,
        lerp(sub(raw[2][key], raw[2].pelvis), sub(raw[12][key], raw[12].pelvis), (i - 2) / 10),
      );
  return q;
});
json('track.json', {
  source: 'https://www.dvidshub.net/video/599446/balikatan-18-baton-drills',
  title: 'Balikatan 18: Baton Drills',
  author: 'Sgt. Natalie Guidone, III Marine Expeditionary Force, via DVIDS',
  license:
    'Public domain (United States), DVIDS 180510-M-YL007-0001. https://www.dvidshub.net/about/copyright',
  start: 28.38 + 60 / 24,
  duration: 25 / 24,
  hit: 13 / 25,
  forward: [-0.6, 0.8],
  hand: 'R',
  frames: motion,
});
const conf = (n) =>
  drill.track.slice(60, 86).map((q) => Math.min(q.image[n].visibility ?? 1, q.image[n].presence ?? 1));
const steps = motion.slice(1).map((f, i) => Math.hypot(...sub(f.handR, motion[i].handR)));
const quality = {
  fps: 24,
  count: motion.length,
  usable: drill.good.slice(60, 86).filter(Boolean).length,
  rawWristMean: avg(conf(16)),
  anklesMean: [avg(conf(27)), avg(conf(28))],
  manual: marks.length,
  interpolated: grid.length - marks.length,
  maxWristStep: Math.max(...steps),
  contact: 'Visual swing across centerline at +13/24 s. No physical target.',
  manualRightElbowWrist: marks,
};
json('quality.json', quality);
console.log({ ...quality, manualRightElbowWrist: undefined });
