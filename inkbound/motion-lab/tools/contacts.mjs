import assert from 'node:assert/strict';
import { rig, run, apply, face, offset, pivot, seg } from '../src/motion.js';
import { armor } from '../src/automaton.js';
import * as T from 'three';
const b = rig(),
  a = armor(b),
  v = new T.Vector3();
for (const k of [0, 1]) {
  const seq = run(k);
  let prev = null,
    bad = {},
    maxrot = {},
    events = [];
  for (const p of seq.list) {
    apply(b, p);
    for (const s of ['L', 'R']) a.setGrip(s, p.grip);
    b.pelvis.updateMatrixWorld();
    if (prev)
      for (const [s] of seg) {
        const degrees = (prev.q[s].angleTo(p.q[s]) * 180) / Math.PI;
        if (!maxrot[s] || degrees > maxrot[s][0]) maxrot[s] = [+degrees.toFixed(1), p.t];
      }
    prev = p;
    const bag = new T.Matrix4()
      .makeRotationY(-p.roll)
      .multiply(new T.Matrix4().makeRotationZ(p.theta))
      .multiply(new T.Matrix4().makeTranslation(-face - offset, -pivot, 0));
    let longest = -999,
      lowest = 99,
      base = 0,
      forward = 'none';
    for (const m of a.meshes) {
      const g = m.geometry.attributes.position;
      const foot = /toe|foot/.test(m.parent.name),
        hand = /hand|finger/.test(m.parent.name);
      const wp = m.matrixWorld.elements;
      if (!foot && !hand) continue;
      if (hand && wp[12] < 0.46) continue;
      for (let j = 0; j < g.count; j++) {
        v.fromBufferAttribute(g, j).applyMatrix4(m.matrixWorld);
        if (foot) {
          lowest = Math.min(lowest, v.y);
          if (v.y < 0.154) base = Math.max(base, 0.382 * 0.85 - Math.hypot(v.x - 1.026, v.z));
        }
        if (v.x < 0.34) continue;
        v.applyMatrix4(bag);
        if (v.y < 0.554 || v.y > 1.454 || Math.abs(v.z) > 0.2115) continue;
        const dz = Math.max(0, Math.abs(v.z) - 0.1735),
          dy = Math.max(0, Math.abs(v.y - 0.701 - Math.round((v.y - 0.701) / 0.303) * 0.303) - 0.109);
        const rad = 0.038 ** 2 - dy * dy - dz * dz;
        if (rad < 0) continue;
        v.x -= 0.038 - Math.sqrt(rad);
        if (v.x + offset - p.compression > longest) {
          longest = v.x + offset - p.compression;
          forward = m.parent.name;
        }
      }
    }
    function metric(n, val, tag) {
      if (!bad[n] || val > bad[n][0]) bad[n] = [+(val * 1000).toFixed(3) / 1000, p.t, tag];
    }
    metric('ground', -1000 * lowest);
    metric('base', 1000 * base);
    if (longest > -1) metric(p.move || 'other', 1000 * longest, forward);
    if (seq.events.find((e) => e.t === p.t)) events.push([p.t, Math.round(longest * 1000), forward]);
  }
  assert.equal(events.length, 2);
  for (const [t, gap] of events) assert(Math.abs(gap) < 1, 'contact gap @ ' + t);
  for (const [name, [mm]] of Object.entries(bad)) assert(mm < 0.1, 'interpenetration ' + name);
  for (const [name, [degrees]] of Object.entries(maxrot)) assert(degrees < 15, 'rotation step ' + name);
  console.log(
    'total',
    k,
    bad,
    'contact mm',
    events,
    'angle peak',
    Object.entries(maxrot).filter(([s, v]) => v[0] > 14),
  );
}
