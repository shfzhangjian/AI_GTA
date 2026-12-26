import * as T from 'three';
import { armor } from './automaton.js';
// In the demonstration all attack silhouettes are rigid during contact.
// Extract their support vertices from the final moving knuckles and split shoe.
// No object IDs or collision meshes are authored independently of the costume.
export function pads(rig, grip, face, offset, pivot) {
  const r = rig(),
    m = armor(r);
  m.setGrip('R', grip);
  r.pelvis.updateMatrixWorld(true);
  const gather = (name, deep = false) => {
    const root = r[name],
      local = root.matrixWorld.clone().invert();
    const out = [],
      v = new T.Vector3();
    root.traverse((o) => {
      if (!o.isMesh || (!deep && o.parent !== root)) return;
      const pos = o.geometry.attributes.position,
        t = local.clone().multiply(o.matrixWorld);
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(t);
        out.push(v.x, v.y, v.z);
      }
    });
    return [name, out];
  };
  const punch = [gather('handR', true)],
    kick = [gather('footL'), gather('toeL')];
  const x = new T.Vector3(),
    scale = new T.Vector3(1, 1, 1),
    joint = new T.Matrix4(),
    inv = new T.Matrix4(),
    z = new T.Matrix4();
  return (p, move, theta, yaw) => {
    inv
      .makeRotationY(-yaw)
      .multiply(z.makeRotationZ(theta))
      .multiply(z.makeTranslation(-face - offset, -pivot, 0));
    let depth = -Infinity;
    const best = new T.Vector3();
    for (const [k, vs] of move === 'punch' ? punch : kick) {
      joint.compose(p.pos[k], p.q[k], scale).premultiply(inv);
      for (let j = 0; j < vs.length; j += 3) {
        x.fromArray(vs, j).applyMatrix4(joint);
        const edgeZ = Math.max(0, Math.abs(x.z) - 0.1735);
        let local = x.x + offset;
        if (edgeZ > 0.038 || x.y < 0.554 || x.y > 1.454 || local <= depth) continue;
        const row = Math.round((x.y - 0.701) / 0.303);
        const edgeY = Math.max(0, Math.abs(x.y - 0.701 - row * 0.303) - 0.109);
        const rad = 0.038 * 0.038 - edgeZ * edgeZ - edgeY * edgeY;
        if (rad < 0) continue;
        local -= 0.038 - Math.sqrt(rad);
        if (local > depth) {
          depth = local;
          best.copy(x);
        }
      }
    }
    if (!Number.isFinite(depth)) return null;
    const matrix = inv.invert(),
      tip = best.clone().applyMatrix4(matrix);
    best.x -= depth;
    return { tip, depth, surface: best.applyMatrix4(matrix) };
  };
}
