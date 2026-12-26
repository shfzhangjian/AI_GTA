// One articulated body per player. All coordinates are in the same space
// as the combat IK, including the shoulder socket and weapon grip.
const Forge = (() => {
  const { A, D, M, unit, cross, dot, blend, dir, frame, pt, emit, ball, stick, bend, along, X } = Ink3;
  const pins = new Map();
  const active = () =>
    Ink3.enabled && preferences.forge === true && mode !== 'intro' && !G?.paper && !G?.training?.company;
  function part(name, f, w, h, d, color) {
    emit('forge' + name, f, [w, h, d], color, -1, 0, 1);
  }
  function body(f, accent) {
    part('pelvis', f, 0.031, 0.033, 0.033, accent);
    part('spine', frame(f, [0, 4.62, 0]), 0.033, 0.033, 0.033, accent);
    part('chest', frame(f, [0, 9.9, 0]), 0.03, 0.033, 0.032, accent);
    part('neck', frame(f, [0, 18, 0]), 0.034, 0.045, 0.034, accent);
  }
  function helmet(f, accent) {
    part('head', f, 0.052, 0.052, 0.052, accent);
  }
  function limb(f, k, arm, a, b, c, accent) {
    const side = k < 0 ? 'R' : 'L';
    // The hinge normal is shared by both links, keeping kneecaps facing out
    // through a hook kick. Retain the bind orientation when fully extended.
    const v = D(b, a),
      w = D(c, b);
    let axis = arm ? cross(w, v) : cross(v, w);
    if (dot(axis, axis) < 1e-5) axis = X;
    const cut = (bone, p, q, length, r) => {
      const u = along(f, q, p, unit(axis));
      u[3] = pt(f, p);
      part(bone + side, u, r, hypot(...D(q, p)) / length, r, accent);
    };
    if (arm) {
      cut('upperArm', a, b, 306, 0.035);
      cut('foreArm', b, c, 274, 0.036);
    } else {
      cut('thigh', a, b, 450, 0.034);
      cut('shin', b, c, 442, 0.034);
    }
  }
  function boot(f, k, accent, pitch) {
    const side = k < 0 ? 'R' : 'L';
    part('foot' + side, f, 0.037, 0.0283, 0.034, accent);
    const arch = frame(f, [0, -68 * 0.0283, 114 * 0.034], 0, -max(0, pitch) * 0.72);
    part('toe' + side, arch, 0.037, 0.0283, 0.034, accent);
  }
  // Slide the mechanical shoulder on the clavicle. Keep the wrist produced
  // by combat IK fixed, even for cross-body and pole-assisted attacks.
  function shoulder(torso, k, base, wrist, elbowPole) {
    let socket = pt(torso, [k * 6.53, 15.25, 0]);
    const v = D(socket, wrist),
      l = hypot(...v);
    if (l > 23.94) socket = A(wrist, M(v, 23.94 / l));
    const shift = D(socket, base);
    const pole = A(elbowPole, M(shift, 0.091));
    return [socket, bend(socket, wrist, pole, 12.35, 11.62)[0]];
  }
  // A support foot keeps its world anchor during the stance arc. Release
  // at toe-off, turns, take-off, corrections from the host or a new move.
  function foot(f, id, k, t, step, amount, base, target, pitch) {
    const key = id + ':' + k,
      now = pt(f, target),
      old = pins.get(key);
    let weight = amount * smooth(0, 0.32, -cos(step));
    if (weight > 0.001) {
      if (!old || t < old.t || t - old.t > 0.14 || hypot(...D(now, old.world)) > 14) {
        pins.set(key, { world: now, t });
      } else {
        old.t = t;
        const diff = D(old.world, now);
        const local = f.slice(0, 3).map((v) => dot(diff, v) / dot(v, v));
        target = A(target, M(local, weight * min(1, 7 / (hypot(...local) || 1))));
      }
    } else pins.delete(key);
    // Pivot about the lowest end of the boot. Avoid moving the planted
    // ankle up when the target falls outside the horizontal reach circle.
    const floor =
      pitch > 0
        ? 1.925 * cos(pitch) + 3.876 * sin(pitch) + 0.625 * cos(0.28 * pitch) + 2.72 * sin(0.28 * pitch)
        : 2.55 * cos(pitch) - 2.788 * sin(pitch);
    target[1] = max(target[1], floor);
    const v = D(target, base),
      reach = sqrt(max(0.04, 31.24 ** 2 - v[1] ** 2));
    const r = hypot(v[0], v[2]);
    if (r > reach && v[1] < 0) {
      target[0] = base[0] + (v[0] * reach) / r;
      target[2] = base[2] + (v[2] * reach) / r;
    }
    return target;
  }
  // Free palm. The local bind axis of each phalanx is -Y. Thumb opposes
  // the closing index independently when blocking, tumbling or catching.
  function hand(f, k, elbow, wrist, amount, accent) {
    const side = k < 0 ? 'R' : 'L',
      s = -k,
      a = clamp(amount);
    const align = along(f, wrist, elbow);
    const root = frame(align, [0, 2.42, 0], k * 0.47, 0, 0, 0.048);
    part('hand' + side, root, 1, 1, 1, accent);
    const sizes = [
      [41, 27],
      [43, 29],
      [40, 28],
      [36, 23],
      [33, 29],
    ];
    for (let i = 0; i < 5; i++) {
      const thumb = i === 4;
      let b = root;
      for (let j = 0; j < 3; j++) {
        const p = j
          ? [0, -sizes[i][j - 1], 0]
          : thumb
            ? [12 * s, -29, 41]
            : [-22 * s, -84 + max(0, i - 1) * 4, 35 - i * 23];
        const flex = thumb
          ? [0.24 + 0.51 * a, 0.11 - 0.18 * a, 0.07 - 0.32 * a][j]
          : [0.06 + a * (0.44 + 0.025 * i), 0.07 + 1.45 * a, 0.1 + 1.36 * a][j];
        const spread = thumb
          ? [0.65 - 0.37 * a, -0.32 - 0.6 * a, -0.39 - 0.41 * a][j]
          : j
            ? 0
            : (1 - a) * (0.13 - 0.08 * i);
        b = frame(frame(b, p, 0, 0, s * flex), [0, 0, 0], 0, -spread);
        part('finger' + side + i + j, b, 1, 1, 1, accent);
      }
    }
  }
  function hinge(f, a, b, c, k, tint) {
    const axis = unit(cross(D(b, a), D(c, b)));
    if (dot(axis, axis) < 0.8) return;
    const p = A(b, M(axis, 4.32)),
      q = A(b, M(axis, -4.32));
    stick(f, p, q, 3.15, 0x433840, 1, 0.12);
    for (const pt of [p, q]) {
      ball(f, pt, [2.08, 2.08, 2.08], 0xf5b744, 1, 0.08);
      ball(f, A(pt, M(D(pt, b), 0.33)), [1, 1, 1], tint, 2, 0.02);
    }
  }
  return { active, body, helmet, limb, boot, shoulder, foot, hand, hinge };
})();
