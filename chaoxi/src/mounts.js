import * as T from 'three';

// Keep the original hand animation, replace only vertices weighted to the rigid Rifle bone.
// Blender +Y in the collection becomes -Z in the separately exported long arms.
const stripped = new WeakMap();
export function carry(model, asset) {
  const bone = model.getObjectByName('Rifle');
  if (!bone || !asset) return;
  model.traverse((o) => {
    if (!o.isSkinnedMesh) return;
    const id = o.skeleton.bones.indexOf(bone);
    if (id < 0) return;
    const g = o.geometry;
    if (!stripped.has(g)) {
      const body = g.clone(),
        index = g.index,
        skin = g.getAttribute('skinIndex'),
        kept = [];
      for (let i = 0; i < index.count; i += 3) {
        const a = index.getX(i),
          b = index.getX(i + 1),
          c = index.getX(i + 2);
        if (skin.getX(a) !== id && skin.getX(b) !== id && skin.getX(c) !== id)
          kept.push(a, b, c);
      }
      body.setIndex(kept);
      stripped.set(g, body);
    }
    o.geometry = stripped.get(g);
    const forward = new T.Vector3(0.81, 0.528, 0.348).normalize();
    const right = new T.Vector3(-0.348, 0, 0.81).normalize();
    const up = new T.Vector3().crossVectors(right, forward);
    const m = new T.Matrix4().makeBasis(right, up, forward.clone().negate());
    m.setPosition(
      new T.Vector3(-0.384, 0.914, 0.129).addScaledVector(forward, 0.363),
    );
    asset.applyMatrix4(m.premultiply(o.skeleton.boneInverses[id]));
  });
  bone.add(asset);
}

// Split moving groups from the consolidated GLB, preserving its original normals and colors.
const cuts = new WeakMap();
function partition(source, locate) {
  if (cuts.has(source)) return cuts.get(source);
  const lists = [[], [], []],
    p = source.getAttribute('position'),
    idx = source.index;
  const pt = new T.Vector3(),
    v = new T.Vector3();
  for (let i = 0; i < idx.count; i += 3) {
    const a = idx.getX(i),
      b = idx.getX(i + 1),
      c = idx.getX(i + 2);
    pt.fromBufferAttribute(p, a)
      .add(v.fromBufferAttribute(p, b))
      .add(v.fromBufferAttribute(p, c))
      .multiplyScalar(1 / 3);
    lists[locate(pt)].push(a, b, c);
  }
  const parts = lists.slice(1).some((arr) => arr.length)
    ? lists.map((arr) => {
        if (!arr.length) return null;
        const g = source.clone();
        g.setIndex(arr);
        return g;
      })
    : [source];
  cuts.set(source, parts);
  return parts;
}
export function mountGuns(asset, key) {
  const tank = key === 'hago',
    double = key === 'dingyuan';
  if (!tank && !double && key !== 'cruiser') return null;
  let centers = tank
    ? [[-0.14, 2, -0.29]]
    : double
      ? [
          [-4.35, 7.3, -15],
          [4.35, 7.3, -6],
        ]
      : [
          [0, 6, -35],
          [0, 6, 35],
        ];
  const pivots = centers.map((v) => {
    let g = new T.Group();
    g.position.set(...v);
    return g;
  });
  const locate = ({ x, y, z }) => {
    if (tank)
      return y > 1.765 ||
        (y > 1.68 && Math.abs(x + 0.14) < 0.76 && Math.abs(z + 0.29) < 0.76)
        ? 1
        : 0;
    if (double) {
      for (let i = 0; i < 2; i++) {
        const [cx, , cz] = centers[i];
        if (
          y > 6.56 &&
          y < 8.54 &&
          Math.abs(x - cx) < 4.16 &&
          z < cz - 2.25 &&
          z > cz - 9.12 &&
          Math.abs(x) > 1.08 &&
          (Math.abs(x - cx) > 1.05 || z < cz - 4.1)
        )
          return i + 1;
      }
      return 0;
    }
    return Math.abs(z) > 35.2 &&
      Math.abs(z) <= 42.1 &&
      Math.abs(x) < 0.38 &&
      y > 5.58 &&
      y < 6.74
      ? z < 0
        ? 1
        : 2
      : 0;
  };
  const meshList = [];
  asset.traverse((o) => {
    if (o.isMesh) meshList.push(o);
  });
  for (const o of meshList) {
    const pieces = partition(o.geometry, locate);
    if (pieces.length === 1) continue;
    for (let i = 1; i < pieces.length; i++) {
      if (!pieces[i]) continue;
      const m = new T.Mesh(pieces[i], o.material);
      m.position.copy(pivots[i - 1].position).negate();
      m.castShadow = m.receiveShadow = true;
      pivots[i - 1].add(m);
    }
    if (pieces[0]) o.geometry = pieces[0];
    else o.visible = false;
  }
  for (const g of pivots) asset.add(g);
  return (angle, recoil) => {
    const q = Math.atan2(Math.sin(angle), Math.cos(angle));
    for (let i = 0; i < pivots.length; i++) {
      const rot = pivots[i],
        side = i ? 1 : -1;
      let turn = tank
        ? -q
        : double
          ? -side * (Math.max(0.25, Math.min(2.47, q * side)) - 0.278)
          : i
            ? Math.max(
                -1.47,
                Math.min(
                  1.47,
                  Math.atan2(Math.sin(Math.PI - q), Math.cos(Math.PI - q)),
                ),
              )
            : -Math.max(-1.47, Math.min(1.47, q));
      rot.rotation.y = turn;
      rot.position.z =
        centers[i][2] + (tank ? 0.028 : 0.14) * Math.cos(q) * recoil;
      rot.position.x =
        centers[i][0] - (tank ? 0.028 : 0.14) * Math.sin(q) * recoil;
    }
  };
}
