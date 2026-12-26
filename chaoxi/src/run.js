import * as T from 'three';

// In-place, +Z forward. All soldiers sharing one source clip can use the same
// baked keyframes. Each AnimationAction owns its own clock and blend weights.
const cache = new WeakMap();
const duration = 0.68;
const samples = 40;
const tau = 2 * Math.PI;

// Phase, ankle advance, sole clearance, boot pitch. The fixed-velocity part
// between touchdown and toe-off keeps the planted foot still under translation.
const stride = [
  [0, 0.308, 0, -0.086],
  [0.067, 0.153, 0, 0],
  [0.16, -0.062, 0, 0],
  [0.246, -0.254, 0, 0.176],
  [0.323, -0.397, 0, 0.68],
  [0.405, -0.477, 0.095, 1.026],
  [0.517, -0.408, 0.232, 1.19],
  [0.611, -0.253, 0.204, 1.03],
  [0.725, 0.042, 0.094, 0.56],
  [0.832, 0.32, 0.066, 0.037],
  [0.914, 0.381, 0.069, -0.174],
];

// Periodic cubic Hermite interpolation preserves the velocity at the loop seam.
function ankle(phase, axis) {
  const n = stride.length;
  let i = n - 1;
  while (i && stride[i][0] > phase) --i;
  const [a, b, c, d] = [-1, 0, 1, 2].map((j) => stride[(n + i + j) % n]);
  const span = (c[0] - b[0] + 1) % 1;
  const t = (phase - b[0]) / span;
  const slope = (l, r) =>
    (span * (r[axis] - l[axis])) / ((1 + r[0] - l[0]) % 1);
  return (
    T.MathUtils.lerp(b[axis], c[axis], t * t * (3 - 2 * t)) +
    t * (1 - t) * ((1 - t) * slope(a, c) - t * slope(b, d))
  );
}

const pitch = (v) =>
  new T.Quaternion(Math.sin(v * 0.5), 0, 0, Math.cos(v * 0.5));
const yaw = (v) => new T.Quaternion(0, Math.sin(v * 0.5), 0, Math.cos(v * 0.5));
const roll = (v) =>
  new T.Quaternion(0, 0, Math.sin(v * 0.5), Math.cos(v * 0.5));
const acos = (x) => Math.acos(T.MathUtils.clamp(x, -1, 1));

export function runClip(model, walk) {
  if (cache.has(walk)) return cache.get(walk);
  const bone = (name) => model.getObjectByName(name);
  const times = Float32Array.from(
    { length: samples + 1 },
    (_, i) => (i * duration) / samples,
  );
  const values = new Map();
  const store = (name, q) => {
    const key = name + (q.isQuaternion ? '.quaternion' : '.position');
    if (!values.has(key)) values.set(key, []);
    q.toArray(values.get(key), values.get(key).length);
  };
  const rest = {};
  model.traverse((n) => {
    if (n.isBone) rest[n.name] = n.quaternion.clone();
  });
  const hips = bone('Hips').position;
  const legs = ['L', 'R'].map((side, i) => ({
    side,
    sign: i ? -1 : 1,
    thigh: bone('Shin' + side).position.length(),
    shin: bone('Foot' + side).position.length(),
    offset: bone('Thigh' + side).position.x,
  }));
  for (let i = 0; i <= samples; i++) {
    const u = (i % samples) / samples;
    const sin = Math.sin(tau * u),
      cos = Math.cos(tau * u);
    const rebound = Math.cos(2 * tau * (u - 0.13));
    const twist = -0.071 * cos;
    const y = hips.z - 0.06 - 0.039 * rebound;
    store('Hips', new T.Vector3(hips.x - 0.016 * sin, hips.y, y));
    store('Hips', rest.Hips.clone().multiply(yaw(twist)));
    // Two-handed carry. Arms and rifle keep their shared bind-space offsets
    // from the chest, while the neck compensates for the forward lean.
    store(
      'Spine',
      yaw(-twist * 0.85)
        .multiply(pitch(0.299 + 0.024 * rebound))
        .multiply(roll(0.027 * sin))
        .multiply(rest.Spine),
    );
    store(
      'Chest',
      yaw(0.069 * cos)
        .multiply(pitch(-0.039 - 0.014 * rebound))
        .multiply(rest.Chest),
    );
    store(
      'Neck',
      pitch(-0.144)
        .multiply(roll(-0.018 * sin))
        .multiply(rest.Neck),
    );
    store(
      'Head',
      yaw(-0.043 * cos)
        .multiply(pitch(-0.075 - 0.011 * rebound))
        .multiply(rest.Head),
    );
    for (const { side, sign, thigh, shin, offset } of legs) {
      const phase = (u + (sign === 1 ? 0 : 0.5)) % 1;
      const angle = ankle(phase, 3);
      const clearance = Math.max(0, ankle(phase, 2));
      // Boot profile from the figure mesh, measured from ankle to sole,
      // heel and toe. Contact rolls from the heel onto the toe.
      const height =
        0.005 +
        0.104 * Math.cos(angle) +
        (angle > 0 ? 0.196 : -0.091) * Math.sin(angle) +
        clearance;
      const dz = ankle(phase, 1) + offset * Math.sin(twist);
      const bank = -0.037 * sign + 0.016 * sin;
      const drop = (y - height) / Math.cos(bank);
      const reach = Math.hypot(dz, drop);
      const upper =
        -Math.atan2(dz, drop) -
        acos(
          (thigh * thigh + reach * reach - shin * shin) / (2 * thigh * reach),
        );
      const bend = acos(
        (reach * reach - thigh * thigh - shin * shin) / (2 * thigh * shin),
      );
      const thighQ = pitch(Math.PI + upper);
      const shinQ = pitch(bend);
      const restFoot = rest['Thigh' + side]
        .clone()
        .multiply(rest['Shin' + side])
        .multiply(rest['Foot' + side]);
      store('Thigh' + side, yaw(-twist).multiply(roll(bank)).multiply(thighQ));
      store('Shin' + side, shinQ);
      store(
        'Foot' + side,
        roll(bank)
          .multiply(thighQ)
          .multiply(shinQ)
          .invert()
          .multiply(pitch(angle))
          .multiply(restFoot),
      );
    }
  }
  // Retain even static channels so fading to Fire or Idle also restores
  // the hand, rifle, root and clavicle transforms from the source animation.
  const tracks = walk.tracks.map((track) => {
    const keys = values.get(track.name);
    if (keys) return new track.constructor(track.name, times, keys);
    return new track.constructor(
      track.name,
      [0],
      track.values.slice(0, track.getValueSize()),
    );
  });
  const clip = new T.AnimationClip('Run', duration, tracks);
  cache.set(walk, clip);
  return clip;
}

// Quaternion cross-fades can briefly straighten a bent knee. Compute the
// lowest sole in model space after the mixer runs, before stage placement.
// Only the two leg chains are evaluated, never the full skinned mesh.
const feetByModel = new WeakMap();
const boneLocal = new T.Matrix4();
const sole = new T.Matrix4();
export function runGround(model) {
  let feet = feetByModel.get(model);
  if (!feet) {
    feet = [];
    let skeleton;
    model.traverse((o) => {
      if (o.isSkinnedMesh && !skeleton) skeleton = o.skeleton;
    });
    if (skeleton)
      for (const side of ['L', 'R']) {
        const index = skeleton.bones.findIndex((o) => o.name === 'Foot' + side);
        if (index < 0) continue;
        const chain = [];
        for (let b = skeleton.bones[index]; b && b !== model; b = b.parent)
          chain.unshift(b);
        const inv = skeleton.boneInverses[index];
        const x = new T.Matrix4().copy(inv).invert().elements[12];
        feet.push({ chain, inv, x });
      }
    feetByModel.set(model, feet);
  }
  let floor = 0;
  for (const { chain, inv, x } of feet) {
    sole.identity();
    for (const b of chain)
      sole.multiply(boneLocal.compose(b.position, b.quaternion, b.scale));
    const e = sole.multiply(inv).elements;
    const y =
      e[13] +
      e[1] * x +
      e[9] * 0.052 -
      Math.abs(e[1]) * 0.061 -
      Math.abs(e[9]) * 0.143;
    floor = Math.min(floor, y);
  }
  return floor < -0.0001 ? -floor : 0;
}
