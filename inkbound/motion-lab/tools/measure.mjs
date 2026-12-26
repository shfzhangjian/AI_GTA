import assert from 'node:assert/strict';
import { run, seg, rig, hz, apply } from '../src/motion.js';
import { armor } from '../src/automaton.js';
const b = rig(),
  m = armor(b);
const summary = {
  fps: hz,
  framesPerTake: 0,
  avatar: { bones: 0, triangles: 0, batches: 0, drawings: 0, dualUV: true },
};
b.pelvis.traverse((o) => {
  if (o.isBone) summary.avatar.bones++;
  if (!o.isMesh) return;
  summary.avatar.batches++;
  summary.avatar.triangles += o.geometry.index.count / 3;
  summary.avatar.drawings += o.geometry.userData.parts.length;
  for (let key of ['uv', 'uv1'])
    summary.avatar.dualUV &&= o.geometry.attributes[key]?.count === o.geometry.attributes.position.count;
});
assert(summary.avatar.dualUV);
for (const [k, id] of ['A', 'B'].entries()) {
  const sim = run(k);
  summary.framesPerTake = sim.list.length;
  assert.equal(sim.list.length, 769);
  assert.deepEqual(
    sim.events.map((e) => e.move),
    ['punch', 'kick'],
  );
  const drift = (t0, t1, s) => {
    const vs = sim.list.filter((p) => p.t >= t0 && p.t <= t1).map((p) => p.pos['foot' + s]);
    let peak = 0;
    for (const a of vs) for (const b of vs) peak = Math.max(peak, Math.hypot(a.x - b.x, a.z - b.z));
    return Math.round(peak * 10000) / 100;
  };
  let peakAngle = 0,
    lenError = 0;
  for (const pose of sim.list) {
    for (const [name, parent, ...off] of seg) {
      const d = pose.pos[name],
        q = pose.q[name];
      assert(d.toArray().every(Number.isFinite));
      assert(Math.abs(q.length() - 1) < 1e-6);
      if (parent)
        lenError = Math.max(lenError, Math.abs(d.distanceTo(pose.pos[parent]) - Math.hypot(...off)));
    }
    peakAngle = Math.max(peakAngle, (Math.abs(pose.theta) * 180) / Math.PI);
  }
  assert(lenError < 0.00001);
  const support = drift(3.38, 4.27, 'R');
  if (k) assert(support < 0.1);
  summary[id] = {
    maxBoneLengthErrorM: lenError,
    peakDeflectionDeg: +peakAngle.toFixed(2),
    rightSupportDriftCm: support,
    hits: sim.events.map((e) => ({
      timeSec: +e.t.toFixed(4),
      type: e.move,
      impactHeightM: +e.hit.y.toFixed(3),
      estimatedImpulseNs: +e.impulse.toFixed(2),
    })),
  };
}
console.log(JSON.stringify(summary, null, 2));
