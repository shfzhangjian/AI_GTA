import * as T from 'three';
import { pads } from './contact.js';
import { samples } from './source.js';
const { sin, cos, PI, sqrt, atan2, abs, min, max } = Math;
export const length = 6.4,
  hz = 120,
  face = 0.828,
  pivot = 0.26,
  offset = 0.198;
export const V = (...a) => new T.Vector3(...a),
  clamp = (x, l = 0, h = 1) => max(l, min(h, x)),
  mix = (a, b, x) => a + x * (b - a);
const rot = (yaw = 0, pitch = 0, roll = 0) =>
  new T.Quaternion().setFromEuler(new T.Euler(roll, yaw, pitch, 'YZX'));
const add = (a, b) => a.clone().add(b),
  sub = (a, b) => a.clone().sub(b);
const fr = V(1);
export function ramp(t, a, b) {
  const k = clamp((t - a) / (b - a));
  return k * k * (3 - 2 * k);
}
function phase(t, a, b, c, d) {
  return ramp(t, a, b) * (1 - ramp(t, c, d));
}
// Nonuniform Hermite interpolation with a monotone tangent. No overshoot at a key.
function row(t, keys) {
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const a = keys[i],
    b = keys[i + 1],
    dt = b[0] - a[0],
    u = clamp((t - a[0]) / dt);
  const slope = (i, k) => {
    if (i < 1 || i >= keys.length - 1) return 0;
    const [p, c, n] = keys.slice(i - 1, i + 2),
      l = (c[k] - p[k]) / (c[0] - p[0]),
      r = (n[k] - c[k]) / (n[0] - c[0]);
    return l * r > 0 ? (2 * l * r) / (l + r) : 0;
  };
  return a
    .slice(1)
    .map(
      (v, k) =>
        mix(v, b[k + 1], u * u * (3 - 2 * u)) +
        dt * u * (1 - u) * ((1 - u) * slope(i, k + 1) - u * slope(i + 1, k + 1)),
    );
}
export const seg = [
  ['pelvis', null, 0, 0, 0],
  ['spine', 'pelvis', 0, 0.14, 0],
  ['chest', 'spine', 0, 0.16, 0],
  ['neck', 'chest', 0, 0.245, 0],
  ['head', 'neck', 0, 0.155, 0],
];
for (const [s, h] of [
  ['L', -1],
  ['R', 1],
]) {
  seg.push(
    ['upperArm' + s, 'chest', 0, 0.162, h * 0.222],
    ['foreArm' + s, 'upperArm' + s, 0, -0.306, 0],
    ['hand' + s, 'foreArm' + s, 0, -0.274, 0],
    ['thigh' + s, 'pelvis', 0, 0, h * 0.112],
    ['shin' + s, 'thigh' + s, 0, -0.45, 0],
    ['foot' + s, 'shin' + s, 0, -0.442, 0],
    ['toe' + s, 'foot' + s, 0.114, -0.068, 0],
  );
}
export function rig() {
  const bones = {};
  for (const [name, parent, ...xyz] of seg) {
    const b = (bones[name] = new T.Bone());
    b.name = name;
    b.position.set(...xyz);
    if (parent) bones[parent].add(b);
  }
  return bones;
}
export function apply(bones, p) {
  for (const [name, parent] of seg) {
    const b = bones[name];
    if (!parent) {
      b.position.copy(p.pos[name]);
      b.quaternion.copy(p.q[name]);
    } else b.quaternion.copy(p.q[parent]).invert().multiply(p.q[name]);
  }
}
// Swing about the knee / elbow plane, keep a consistent twist even when nearly straight.
function links(a, b, pole, l1, l2) {
  const d = sub(b, a),
    l = clamp(d.length(), abs(l1 - l2) + 0.002, l1 + l2 - 0.00045),
    dir = d.normalize();
  const bend = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
  const x = (l * l + l1 * l1 - l2 * l2) / (2 * l);
  return [
    a
      .clone()
      .addScaledVector(dir, x)
      .addScaledVector(bend, sqrt(max(0, l1 * l1 - x * x))),
    a.clone().addScaledVector(dir, l),
  ];
}
function upright(upper, lower, lat) {
  const y = sub(upper, lower).normalize(),
    x = V().crossVectors(y, lat).normalize(),
    z = V().crossVectors(x, y);
  return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
}
const steps = [
  ['L', 0, 0.46, -2.02, -0.995],
  ['R', 0.46, 0.92, -1.53, -0.465],
  ['L', 0.92, 1.38, -0.995, 0.065],
  ['R', 2.83, 3.16, -0.465, -0.185],
  ['R', 4.37, 4.7, -0.185, -0.465],
  ['L', 4.92, 5.38, 0.065, -0.995],
  ['R', 5.38, 5.84, -0.465, -1.53],
  ['L', 5.84, 6.3, -0.995, -2.02],
];
export const strides = steps.map(([s, a, b]) => [b, s]);
// World-space footprints. During toe-off, rotate about the sole, not the ankle.
function sole(t, s, h) {
  let x = h < 0 ? -2.02 : -1.53,
    pitch = 0,
    y = 0.09,
    toe = 0;
  for (const [id, a, b, from, to] of steps) {
    if (s !== id || t < a) continue;
    if (t >= b) {
      x = to;
      continue;
    }
    const u = (t - a) / (b - a),
      v = ramp(u, 0.08, 0.92),
      sign = Math.sign(to - from),
      small = abs(to - from) < 0.4;
    const lift = (small ? 0.055 : 0.145) * sin(PI * u) ** 2;
    pitch =
      sign *
      (-0.48 * phase(u, 0, 0.24, 0.32, 0.66) + 0.14 * phase(u, 0.5, 0.78, 0.82, 1)) *
      (small ? 0.48 : 1);
    toe = -min(0, pitch) * phase(u, 0, 0.15, 0.22, 0.44);
    const pivot = pitch < 0 ? 0.19 : -0.082;
    x = mix(from, to, v) + pivot * (1 - cos(pitch)) - 0.09 * sin(pitch);
    y = lift + 0.09 * cos(pitch) - pivot * sin(pitch);
  }
  let yaw = -h * 0.12;
  if (h > 0) {
    yaw -= 0.37 * phase(t, 0.56, 0.92, 2.82, 3.15) + 0.79 * phase(t, 2.83, 3.16, 4.37, 4.7);
    const r = phase(t, 1.83, 2.09, 2.27, 2.65);
    pitch -= 0.33 * r;
    toe += 0.29 * r;
    y += 0.041 * r;
    x += 0.031 * r;
  }
  const z =
    h *
    (h > 0
      ? 0.108 + 0.036 * phase(t, 0.48, 0.9, 2.86, 3.14) + 0.036 * phase(t, 4.41, 4.68, 5.42, 5.81)
      : 0.108 + 0.036 * phase(t, 0.96, 1.36, 3.15, 3.32) + 0.036 * phase(t, 4.24, 4.4, 4.96, 5.32));
  if (h < 0 && t > 3.12 && t < 4.42) {
    const [dx, dy, dz, px, ya] = row(t, [
      [3.12, 0.065, 0.09, -0.108, 0, 0.12],
      [3.31, 0.11, 0.305, -0.132, -0.21, 0.12],
      [3.515, 0.027, 0.735, -0.149, -0.46, 0.08],
      [3.63, 0.179, 0.956, -0.144, -0.315, 0.06],
      [3.713, 0.441, 1.106, -0.093, 0.24, 0.08],
      [3.805, 0.806, 1.175, -0.038, 1.17, 0.04],
      [3.86, 0.821, 1.175, -0.038, 1.22, 0.03],
      [3.985, 0.417, 1.023, -0.061, 0.47, 0.053],
      [4.095, 0.087, 0.729, -0.104, -0.34, 0.12],
      [4.27, 0.048, 0.298, -0.135, -0.27, 0.135],
      [4.42, 0.065, 0.09, -0.108, 0, 0.12],
    ]);
    return { p: V(dx, dy, dz), q: rot(ya, px), toe: 0 };
  }
  return { p: V(x, y, z), q: rot(yaw, pitch), toe };
}
// x, y, z, pelvic turn, rib turn, forward lean, lateral inclination
const keys = [
  [0, -1.76, 0.895, 0.004, 0.17, 0.32, 0.08, 0],
  [0.23, -1.53, 0.952, 0.066, 0.05, -0.08, 0.104, 0.02],
  [0.46, -1.268, 0.899, 0, -0.22, -0.42, 0.135, 0],
  [0.69, -1, 0.95, -0.053, 0, 0.04, 0.1, -0.04],
  [0.92, -0.73, 0.89, 0, 0.19, 0.39, 0.106, 0],
  [1.15, -0.461, 0.932, 0.059, 0, 0.015, 0.1, 0.07],
  [1.395, -0.215, 0.861, -0.007, -0.38, -0.65, 0.135, 0.036],
  [1.65, -0.218, 0.852, 0.023, -0.43, -0.69, 0.132, 0.04],
  [1.871, -0.284, 0.808, 0.066, -0.53, -0.888, 0.16, 0.098],
  [1.99, -0.162, 0.831, 0.021, 0.035, -0.24, 0.127, 0.097],
  [2.09, -0.037, 0.877, -0.045, 0.51, 0.902, 0.268, 0.084],
  [2.167, -0.033, 0.878, -0.044, 0.546, 1.023, 0.295, 0.082],
  [2.225, -0.047, 0.87, -0.032, 0.505, 0.92, 0.27, 0.082],
  [2.47, -0.174, 0.826, -0.003, -0.125, -0.441, 0.19, 0.023],
  [2.74, -0.228, 0.863, 0.01, -0.398, -0.681, 0.13, 0.032],
  [2.864, -0.173, 0.836, -0.046, -0.319, -0.653, 0.165, -0.042],
  [3.091, -0.09, 0.858, -0.06, -0.26, -0.46, 0.206, -0.032],
  [3.277, -0.148, 0.899, 0.043, -0.315, -0.347, 0.128, 0.041],
  [3.517, -0.125, 0.948, 0.085, -0.45, -0.013, -0.012, 0.139],
  [3.72, -0.063, 0.946, 0.065, -0.633, 0.245, -0.215, 0.14],
  [3.834, 0.018, 0.926, 0.047, -0.784, 0.32, -0.375, 0.148],
  [3.925, -0.026, 0.913, 0.043, -0.69, 0.178, -0.312, 0.164],
  [4.119, -0.146, 0.932, 0.076, -0.472, -0.136, -0.137, 0.143],
  [4.392, -0.101, 0.857, -0.033, -0.321, -0.622, 0.14, -0.06],
  [4.556, -0.112, 0.86, -0.041, -0.354, -0.574, 0.178, -0.05],
  [4.77, -0.22, 0.846, 0.01, -0.43, -0.687, 0.141, 0.014],
  [4.92, -0.246, 0.846, 0.027, -0.436, -0.621, 0.16, 0.038],
  [5.15, -0.472, 0.925, 0.054, 0.105, 0.03, 0.18, 0.044],
  [5.38, -0.735, 0.88, -0.012, 0.19, 0.33, 0.148, 0.003],
  [5.61, -1, 0.946, -0.056, 0, 0.034, 0.112, -0.041],
  [5.84, -1.269, 0.89, 0.005, -0.22, -0.43, 0.11, 0.02],
  [6.07, -1.532, 0.951, 0.052, 0.06, -0.09, 0.105, 0.047],
  [6.3, -1.76, 0.895, 0.004, 0.17, 0.32, 0.08, 0],
  [6.4, -1.76, 0.895, 0.004, 0.17, 0.32, 0.08, 0],
];
function plan(t) {
  let [x, y, z, turn, chest, lean, tilt] = row(t, keys);
  const feet = [sole(t, 'L', -1), sole(t, 'R', 1)];
  const hip = V(x, y, z),
    pel = rot(turn, -lean * 0.2, tilt * 0.34);
  // Limit pelvis height against both finite legs instead of pulling a support foot off the floor.
  for (let i = 0; i < 2; i++) {
    const off = V(0, 0, i ? 0.112 : -0.112).applyQuaternion(pel),
      d = sub(add(hip, off), feet[i].p);
    if (d.y > 0 && d.x * d.x + d.z * d.z < 0.89 ** 2)
      hip.y = min(hip.y, feet[i].p.y - off.y + sqrt(0.89 ** 2 - d.x * d.x - d.z * d.z));
  }
  const punch = phase(t, 1.967, 2.129, 2.178, 2.462);
  const kick = phase(t, 3.26, 3.76, 3.973, 4.38);
  const guard = phase(t, 0.85, 1.46, 4.98, 5.68);
  const swing = 0.32 * cos(t <= 4.9 ? (t / 0.46) * PI : ((t - 4.92) / 0.46) * PI + PI);
  const wrists = [-1, 1].map((h, i) => {
    const f = add(hip, V(0.141 - h * swing, -0.067 + h * 0.035, 0.31 * h));
    const ready = V(
      i ? 0.249 : 0.387,
      0.537 + (i ? 0.012 : -0.042) + 0.022 * sin(t * 8 + i),
      h * (i ? 0.225 : 0.156),
    );
    if (i) {
      ready.lerp(V(0.27, 0.562, 0.136), kick);
      ready.lerp(V(0.183, 0.498, 0.325), phase(t, 1.65, 1.91, 1.95, 2.04));
    } else {
      ready.lerp(V(0.268, 0.517, -0.27), punch);
      ready.lerp(V(-0.152, 0.107, -0.43), kick);
    }
    f.lerp(add(hip, ready), guard);
    if (i) f.lerp(V(0.819, 1.48, -0.014), punch);
    return f;
  });
  return {
    hip,
    pel,
    ch: rot(chest, -lean, tilt),
    look: rot(chest * 0.14, -0.012 - 0.073 * guard, tilt * 0.28),
    feet,
    wrists,
    knees: [V(0.98, 0.125 + 0.84 * kick, -0.26), V(1, 0.07, 0.38 + 0.18 * kick)],
    elbows: [V(-0.66, -1, -0.77), V(-0.62, -1, 0.67)],
    punch,
    kick,
    guard,
  };
}

function sample(list, u) {
  const k = clamp(u) * (list.length - 1),
    lo = Math.floor(k),
    a = list[lo],
    b = list[min(list.length - 1, lo + 1)],
    o = {};
  for (const id in a) if (Array.isArray(a[id])) o[id] = V(...a[id]).lerp(V(...b[id]), k - lo);
  return o;
}
function retarget(f, x, scale, external = false) {
  const normal = sub(f.shoulderR, f.shoulderL),
    width = sub(f.hipR, f.hipL);
  const turn = atan2(width.x, width.z),
    chest = atan2(normal.x, normal.z);
  const tall = sub(f.shoulderR.clone().lerp(f.shoulderL, 0.5), f.pelvis);
  const lean = atan2(tall.x, tall.y),
    roll = atan2(tall.z, tall.y);
  const hip = f.pelvis.clone().multiplyScalar(scale);
  hip.x += x;
  if (!external) hip.y = (hip.y - 0.078) * 0.954 + 0.09;
  const q = {
    hip,
    pel: rot(turn, -lean * 0.25, roll * 0.25),
    ch: rot(chest, -lean, roll),
    look: rot(chest * 0.25, -lean * 0.32, roll * 0.32),
    feet: [],
    wrists: [],
    knees: [],
    elbows: [],
    punch: 0,
    kick: 0,
    guard: 0.6,
  };
  for (const [s, h] of [
    ['L', -1],
    ['R', 1],
  ]) {
    const toe = sub(f['toe' + s], f['foot' + s]).normalize();
    const p = f['foot' + s].clone().multiplyScalar(scale);
    p.x += x;
    if (!external) p.y += 0.0174;
    const pitch = Math.asin(clamp(toe.y, -1, 1));
    q.feet.push({ p, q: rot(-atan2(toe.z, toe.x), pitch), toe: 0 });
    const span = sub(f['hand' + s], f['shoulder' + s]);
    const w = span.multiplyScalar(external ? 1 : 0.58 / 23.97);
    const shoulder = add(hip, V(0, 0.462, 0.222 * h).applyQuaternion(q.ch));
    q.wrists.push(shoulder.add(w));
    const kn = sub(f['knee' + s], f['hip' + s].clone().lerp(f['foot' + s], 0.5)).normalize();
    q.knees.push(kn.add(V(0.14, 0.03, 0.09 * h)));
    const el = sub(f['elbow' + s], f['shoulder' + s].clone().lerp(f['hand' + s], 0.5)).normalize();
    q.elbows.push(el.add(V(-0.14, -0.04, 0.1 * h)));
  }
  return q;
}
function fade(a, b, t) {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const out = {};
  for (const k in a) {
    const v = a[k],
      n = b[k];
    if (typeof v === 'number') out[k] = mix(v, n, t);
    else if (v.isQuaternion) out[k] = v.slerp(n, t);
    else if (v.isVector3) out[k] = v.lerp(n, t);
    else if (Array.isArray(v))
      out[k] = v.map((el, i) => (el.isVector3 ? el.lerp(n[i], t) : fade(el, n[i], t)));
  }
  return out;
}
// Compare the original game keys in normalized action time at the same stride cadence.
function source(t) {
  const w = t < 3 ? clamp(t / 1.38) : clamp((6.3 - t) / 1.38);
  const walk = retarget(sample(samples.walk, (w * 1.5) % 1), mix(-1.76, -0.215, w), 0.892 / 31.26);
  const jab = retarget(sample(samples.punch, (t - 1.665) / 1.007), 0.105, 0.892 / 31.26);
  for (const v of [jab.hip, ...jab.wrists, ...jab.feet.map((f) => f.p)]) v.z -= 0.102;
  const kick = retarget(sample(samples.kick, (t - 3.125) / 1.345), -0.182, 0.892 / 31.26);
  return fade(walk, fade(jab, kick, ramp(t, 2.58, 3.055)), phase(t, 1.15, 1.65, 4.584, 5.082));
}
export function solve(d) {
  const pos = { pelvis: d.hip },
    q = {
      pelvis: d.pel,
      spine: d.pel.clone().slerp(d.ch, 0.58),
      chest: d.ch,
      neck: d.ch.clone().slerp(d.look, 0.68),
      head: d.look,
    };
  for (const [name, parent, ...off] of seg.slice(1, 5))
    pos[name] = add(pos[parent], V(...off).applyQuaternion(q[parent]));
  for (let i = 0; i < 2; i++) {
    const s = i ? 'R' : 'L',
      h = i ? 1 : -1;
    const thigh = 'thigh' + s,
      shin = 'shin' + s,
      ankle = 'foot' + s,
      toe = 'toe' + s,
      upper = 'upperArm' + s,
      fore = 'foreArm' + s,
      hand = 'hand' + s;
    const hip = (pos[thigh] = add(d.hip, V(0, 0, 0.112 * h).applyQuaternion(d.pel)));
    const [knee, foot] = links(hip, d.feet[i].p, d.knees[i], 0.45, 0.442);
    pos[shin] = knee;
    pos[ankle] = foot;
    const lat = V().crossVectors(d.knees[i], sub(hip, foot)).normalize();
    q[thigh] = upright(hip, knee, lat);
    q[shin] = upright(knee, foot, lat);
    q[ankle] = d.feet[i].q;
    q[toe] = q[ankle].clone().multiply(rot(0, d.feet[i].toe));
    pos[toe] = add(foot, V(0.114, -0.068, 0).applyQuaternion(q[ankle]));
    const shoulder = (pos[upper] = add(pos.chest, V(0, 0.162, h * 0.222).applyQuaternion(d.ch)));
    const [elbow, wrist] = links(shoulder, d.wrists[i], d.elbows[i], 0.306, 0.274);
    pos[fore] = elbow;
    pos[hand] = wrist;
    // Use the arm's bend plane to carry forearm twist past a vertical guard.
    const out = V().crossVectors(sub(shoulder, wrist), d.elbows[i]).normalize();
    q[upper] = upright(shoulder, elbow, out);
    q[fore] = upright(elbow, wrist, out);
    const twist = i ? d.punch * 0.76 : -d.kick * 0.26;
    q[hand] = q[fore].clone().multiply(rot(twist));
  }
  const com = V();
  for (const [k, m] of Object.entries({
    pelvis: 0.24,
    chest: 0.244,
    neck: 0.05,
    head: 0.08,
    thighR: 0.052,
    thighL: 0.052,
    shinR: 0.084,
    shinL: 0.084,
    foreArmL: 0.04,
    foreArmR: 0.04,
    handL: 0.017,
    handR: 0.017,
  }))
    com.addScaledVector(pos[k], m);
  return { pos, q, com, grip: 0.57 + 0.43 * d.guard };
}
export function skinPoints(p, s = 'L') {
  const a = p.pos['foot' + s],
    r = p.q['foot' + s],
    b = p.pos['toe' + s],
    q = p.q['toe' + s];
  const heel = add(a, V(-0.082, -0.09, 0).applyQuaternion(r)),
    ball = add(a, V(0.114, -0.09, 0).applyQuaternion(r)),
    tip = add(b, V(0.08, -0.018, 0).applyQuaternion(q));
  return [heel, ball, tip, add(b, V(0.08, 0.022, 0).applyQuaternion(q))];
}
export function tip(p, k) {
  if (k === 'kick') return skinPoints(p).reduce((a, b) => (a.x > b.x ? a : b));
  return add(p.pos.handR, V(0, -0.138, 0).applyQuaternion(p.q.handR));
}
export function strike(t) {
  return t > 1.66 && t < 2.57 ? 'punch' : t > 3.28 && t < 4.24 ? 'kick' : '';
}

function constrain(d, id, x) {
  if (!id) return;
  if (id === 'kick') d.feet[0].p.x -= x;
  else d.wrists[1].x -= x;
}

export function run(upgrade, stiffness = 1) {
  const list = [],
    events = [];
  let theta = 0,
    w = 0,
    prior = null,
    last = '',
    roll = 0,
    tw = 0,
    compression = 0;
  const dt = 1 / hz,
    probe = pads(rig, upgrade ? 1 : 0.828, face, offset, pivot);
  for (let i = 0; i <= hz * length; i++) {
    const t = i * dt,
      move = strike(t);
    const d = upgrade ? plan(t) : source(t);
    let p = solve(d);
    // Damped angular spring about the gimbal. Support stock has its own yaw spring.
    w += dt * (-theta * 94 * stiffness - w * 7.1);
    theta += w * dt;
    tw += dt * (-roll * 152 - tw * 8);
    roll += tw * dt;
    compression *= 0.82;
    let gap = 1;
    const contact = move && probe(p, move, theta, roll);
    if (contact) {
      let a = contact.tip,
        v = prior ? (a.x - prior.x) / dt : 0;
      prior = a.clone();
      const h = a.y - pivot;
      const penetration = contact.depth;
      gap = -penetration;
      if (penetration >= 0 && abs(a.z) < 0.209 && a.y > 0.81 && a.y < 1.68 && last !== move && v > 0) {
        const inertia = 12.4,
          mass = move === 'kick' ? 8.45 : 4.3;
        const dv = max(0.01, v - w * h);
        const impulse = (1.17 * dv) / (1 / mass + (h * h) / inertia);
        w += (impulse * h) / inertia;
        tw -= (impulse * a.z) / 1.64;
        compression = min(penetration, clamp(impulse * 0.00086, 0.003, 0.018));
        const hit = contact.surface;
        events.push({ move, t, i, hit, impulse, v, h });
        last = move;
      }
      if (last === move && penetration > 0 && abs(a.z) < 0.236) {
        // A finite compressive contact drives the same gimbal even when only a few frames are drawn.
        const correction = min(max(0, penetration - compression), 0.024);
        const accel = min(110, correction * 2500);
        w += accel * dt;
        let test = contact;
        if (penetration > compression) {
          // Clamp by a one-dimensional sweep. The wrist can rotate and move the
          // leading knuckle, so re-solve the limb for each tested position.
          let lo = 0,
            hi = 0,
            cur = 0;
          for (let n = 0; n < 17; n++) {
            const error = test.depth - compression;
            if (error > 0) lo = cur;
            else hi = cur;
            const next = hi > 0 ? (lo + hi) / 2 : cur + max(0.002, error * 1.45);
            constrain(d, move, next - cur);
            cur = next;
            p = solve(d);
            test = probe(p, move, theta, roll) || test;
            if (test.depth <= compression && compression - test.depth < 0.000008) break;
          }
        }
        gap = compression - test.depth;
      }
    } else prior = move ? tip(p, move) : null;
    list.push({ ...p, t, theta, roll, compression, gap, move });
  }
  return { list, events };
}
export function poseAt(record, t) {
  const a = record.list,
    u = clamp(t * hz, 0, a.length - 1),
    k = Math.floor(u),
    x = u - k,
    l = a[k],
    r = a[min(k + 1, a.length - 1)];
  if (x < 0.000001) return l;
  const out = { ...l, q: {}, pos: {} };
  for (const [name, parent, ...off] of seg) {
    out.q[name] = l.q[name].clone().slerp(r.q[name], x);
    out.pos[name] = parent
      ? add(out.pos[parent], V(...off).applyQuaternion(out.q[parent]))
      : l.pos[name].clone().lerp(r.pos[name], x);
  }
  out.com = l.com.clone().lerp(r.com, x);
  for (const key of ['theta', 'roll', 'compression', 'grip']) out[key] = mix(l[key], r[key], x);
  return out;
}
export function videoTrack(data, correct = true) {
  const list = [];
  let prev = null,
    anchor = [null, null],
    shift = V();
  for (let i = 0; i <= hz * data.duration; i++) {
    const t = i / hz,
      f = sample(data.frames, t / data.duration),
      d = retarget(f, 0, 1, true);
    if (correct) {
      const n = V();
      let count = 0;
      for (let k = 0; k < 2; k++) {
        const a = d.feet[k],
          speed = prev ? prev[k].distanceTo(a.p) * hz : 0;
        if (a.p.y < 0.15 && speed < 0.78) {
          if (!anchor[k]) anchor[k] = add(a.p, shift);
          n.add(sub(anchor[k], a.p));
          count++;
        } else if (a.p.y > 0.19 || speed > 1.15) anchor[k] = null;
      }
      prev = d.feet.map((a) => a.p.clone());
      if (count) shift.lerp(n.divideScalar(count), 0.1);
      else shift.multiplyScalar(0.98);
      shift.y = 0;
      shift.clampLength(0, 0.22);
      d.hip.add(shift);
      d.wrists.forEach((p) => p.add(shift));
      for (let k = 0; k < 2; k++) {
        const a = d.feet[k];
        a.p.add(shift);
        if (anchor[k]) {
          a.p.lerp(anchor[k], 0.95);
          a.p.y = 0.09;
          const v = fr.clone().applyQuaternion(a.q);
          a.q = rot(-atan2(v.z, v.x));
        }
        a.p.y = max(0.09, a.p.y);
      }
    }
    list.push({ ...solve(d), t, theta: 0, roll: 0, compression: 0, move: '' });
  }
  return { list, events: [] };
}
