// Convert the three measured landmark sequences to actor space once, at build time.
// Source joints are metres in the capture frame. The array is quantized in 0.1
// stick-figure units, except angles (milliradians) and grip spacing (0.1 units).
'use strict';
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict');
process.chdir(path.join(__dirname, '..'));
const clamp = (a, l, h) => Math.max(l, Math.min(h, a)),
  len = (v) => Math.hypot(...v);
const diff = (a, b) => a.map((x, k) => x - b[k]),
  mid = (a, b) => a.map((x, k) => (x + b[k]) / 2);
const median = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const list = ['staff', 'spear', 'baton'];
function bake(id, draw = false) {
  const name = list[id - 1],
    src = 'motion-lab/references/' + name + (draw ? '/draw.json' : '/track.json');
  if (!fs.existsSync(src) && process.argv.includes('--partial')) return null;
  return compile(JSON.parse(fs.readFileSync(src,'utf8')),name);
}
function compile(take,name){
  const f=take.frames;
  assert.ok(f.length > 5 && take.hit > 0 && take.hit < 1 && take.duration > 0 && take.source && take.license);
  // Calibrate the orientation and the limb scale from the whole take, never per frame.
  const l = take.forward,
    fx = l[0] / len(l),
    fz = l[1] / len(l);
  const right = take.hand === 'R' ? 'R' : 'L',
    left = right === 'R' ? 'L' : 'R';
  const scale =
    30.8 /
    median(
      f.flatMap((q) =>
        ['L', 'R'].map(
          (k) => len(diff(q['hip' + k], q['knee' + k])) + len(diff(q['knee' + k], q['foot' + k])),
        ),
      ),
    );
  const hit = Math.round((f.length - 1) * take.hit);
  const raw = ([x, y, z]) => [(x * fz - z * fx) * scale, y * scale, (x * fx + z * fz) * scale];
  const flip = median(f.map((q) => raw(diff(q['hip' + left], q['hip' + right]))[0])) >= 0 ? 1 : -1;
  const local = (v) => {
    const a = raw(v);
    a[0] *= flip;
    return a;
  };
  const select = (q, k, side) => local(diff(q[k + side], q.pelvis));
  const floor = {};
  for (const s of [right, left])
    floor[s] = f.map((q) => q['foot' + s][1] * scale).sort((a, b) => a - b)[Math.floor(0.12 * f.length)];
  const root0 = local(f[hit].pelvis);
  const vectors = f.map((q, i) => {
    const center = local(q.pelvis),
      chest = local(diff(mid(q.shoulderL, q.shoulderR), q.pelvis));
    const shoulders = local(diff(q['shoulder' + left], q['shoulder' + right]));
    const arms = [],
      feet = [],
      legs = [];
    for (const side of [right, left]) {
      const wrist = local(diff(q['hand' + side], q['shoulder' + side]));
      const elbow = local(diff(q['elbow' + side], q['shoulder' + side]));
      arms.push(...wrist, ...elbow);
      const foot = select(q, 'foot', side),
        knee = select(q, 'knee', side);
      feet.push(foot[0], clamp(q['foot' + side][1] * scale - floor[side], 0, 13), foot[2]);
      legs.push(...diff(knee, mid(foot, select(q, 'hip', side))));
    }
    const yaw = Math.atan2(-shoulders[2], Math.max(3, shoulders[0]));
    const lean = Math.atan2(chest[2], chest[1]),
      bank = Math.atan2(-chest[0], chest[1]);
    const rod = local(diff(q['hand' + left], q['hand' + right]));
    if (rod[2] < 0) for (let j = 0; j < 3; j++) rod[j] *= -1;
    return [
      center[0] - root0[0],
      center[1] - Math.min(...Object.values(floor)),
      center[2] - root0[2],
      yaw,
      lean,
      bank,
      ...arms,
      ...feet,
      ...legs,
      len(rod),
      Math.atan2(rod[0], Math.max(2, rod[2])),
      Math.atan2(rod[1], Math.hypot(rod[0], rod[2])),
    ];
  });
  // Preserve the measured anticipation and recovery durations. The support foot
  // is the grounded, slower ankle in a window straddling full extension.
  const window = Math.max(1, Math.round(0.11 * f.length));
  const settle = [18, 21].map((j) => {
    const a = vectors.slice(Math.max(0, hit - window), hit + window + 1);
    const xyz = a.map((q) => [q[0] + q[j], q[j + 1] * 1.4, q[2] + q[j + 2]]);
    return xyz.reduce((d, p, i) => d + p[1] + (i ? len(diff(p, xyz[i - 1])) : 0), 0);
  });
  const planted = settle[0] < settle[1] ? 0 : 1;
  const samples = vectors.map((q, i) =>
    q.map((v, k) => {
      assert(Number.isFinite(v), name + ' bad joint ' + i + '/' + k);
      const filter = [1, 3, 6, 3, 1],
        angular = (k >= 3 && k < 6) || k >= 31;
      const value =
        v +
        filter.reduce((sum, w, j) => {
          const x = vectors[clamp(i + j - 2, 0, vectors.length - 1)][k] - v;
          return sum + w * (angular ? wrap(x) : x);
        }, 0) /
          14;
      return Math.round(value * (angular ? 1000 : 10));
    }),
  );
  console.log(
    name,
    f.length,
    'frames',
    take.duration,
    's, impact',
    hit,
    'plant',
    planted,
    'main',
    right,
    'scale',
    scale.toFixed(2),
    'range',
    samples[hit].slice(0, 9),
  );
  return {
    title: take.title,
    source: take.source,
    author: take.author,
    license: take.license,
    start: take.start,
    seconds: take.duration,
    hit: take.hit,
    planted,
    samples,
  };
}
module.exports = {compile};
if(require.main===module){
const takes = [null, ...list.map((_, i) => bake(i + 1)), bake(3, true)];
const output =
  '// Generated by making/bake-armed.cjs. Credit and license per measured take.\nconst ArmedTakes=' +
  JSON.stringify(takes).replaceAll('</', '<\\/') +
  ';\n';
fs.writeFileSync('src/armed-data.js', output);
}
