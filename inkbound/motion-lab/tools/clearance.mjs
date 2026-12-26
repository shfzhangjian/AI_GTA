import { run, rig, apply, seg } from '../src/motion.js';
import { armor } from '../src/automaton.js';
import * as T from 'three';
const r = rig(),
  m = armor(r),
  near = {};
const a = new T.Vector3(),
  Q = new T.Matrix4(),
  S = new T.Matrix4();
const helmet = m.meshes.filter((o) => o.parent === r.head);
const box = new T.Box3();
for (let g of helmet) box.expandByObject(g);
console.log('helmet', box.min.toArray(), box.max.toArray());
for (const p of run(1).list) {
  apply(r, p);
  m.setGrip('L', p.grip);
  m.setGrip('R', p.grip);
  r.pelvis.updateMatrixWorld();
  Q.copy(r.head.matrixWorld).invert();
  for (const ob of m.meshes) {
    const name = ob.parent.name;
    if (!/hand|finger|foreArm/.test(name)) continue;
    const id = name.startsWith('finger') ? 'digits' + name[6] : name;
    const mat = ob.matrixWorld,
      origin = mat.elements;
    if (p.pos.head.y - origin[13] > 0.422) continue;
    S.multiplyMatrices(Q, mat);
    const attr = ob.geometry.attributes.position;
    for (let i = 0; i < attr.count; i++) {
      a.fromBufferAttribute(attr, i).applyMatrix4(S);
      let d = Math.sqrt(((a.x - 0.012) / 0.157) ** 2 + ((a.y + 0.002) / 0.151) ** 2 + (a.z / 0.144) ** 2);
      if (!near[id] || near[id][0] > d) near[id] = [d, p.t, a.toArray()];
    }
  }
}
for (let [k, v] of Object.entries(near))
  console.log(
    k,
    +v[0].toFixed(3),
    v[1],
    v[2].map((x) => +x.toFixed(3)),
  );
for (const [name, [factor]] of Object.entries(near))
  if (factor < 1) throw Error('Helmet clearance failed for ' + name);
