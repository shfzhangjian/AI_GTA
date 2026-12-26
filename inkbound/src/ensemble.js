// A relay retains the order in which players volunteered. Each link reacts
// to the last confirmed blow. The solve runs for the collision substeps too.
const Ensemble = (() => {
  const labels = ['点墨', '扫堂', '贯甲', '截腕'];
  const colors = ['#36ddd9', '#ffae31', '#ff4628', '#baaaff'];
  function prepare(p, b, role, finish, r) {
    const w = p.weapon,
      prev = r.lastArm;
    const rising = prev === 1 || prev === 3,
      high = prev === 0 || prev === 2;
    const lift = r.bound && !finish && r.index === 0;
    const kind = lift
      ? 'rise'
      : finish
        ? ['drop', 'chop', 'thrust', 'rise'][w]
        : [rising ? 'rise' : 'slash', high ? 'sweep' : 'chop', 'thrust', rising ? 'short' : 'rise'][w];
    const a = Technique.create(kind, b.lane % 2 === 0 ? 1 : -1, angle(p, G.boss), p.heading);
    a.weapon = w;
    a.siege = true;
    if (r.bound) {
      a.bound = true;
      a.launch = lift;
    }
    a.relayStep = role;
    a.closer = finish;
    a.hit = finish ? [0.54, 0.58, 0.52, 0.47][w] : [0.53, 0.59, 0.5, 0.46][w];
    a.after = prev ?? -1;
    a.height = finish
      ? [0.83, 0.78, 0.51, 0.31][w]
      : [0.62, 0.34, 0.56, 0.28][w] + (rising ? 0.14 : high ? -0.13 : 0);
    if (lift) a.height = 0.24;
    return a;
  }
  // Local key poses at the end of the backswing. The feet and off-hand
  // follow the grip, rather than rotating the entire fighter as a sprite.
  function fit(a, m, u, z) {
    const w = a.weapon,
      fin = a.closer,
      t = u / a.hit,
      sign = a.sign;
    const r = a.ready;
    const lift = smooth(0, 0.46, t);
    const drive = smooth([0.41, 0.46, 0.49, 0.4][w], 0.98, t);
    const side = a.after === 2 ? -1 : 1;
    const upstroke = a.kind === 'rise';
    // wrist, azimuth, elevation, waist turn, lean, hip height
    const bend = fin
      ? [
          [[-13, 14, 8], -0.64, 1.44, -0.62, -0.33, 29],
          [[-13, 10, 13], 0.79, 1.24, 0.66, -0.31, 24],
          [[-13, -6, 12], 1.16, -0.21, -0.67, 0.16, 20],
          [[-11, -11, 7], -0.75, -0.55, -0.63, 0.48, 15],
        ]
      : [
          [[-14, upstroke ? -10 : 8, 14], -0.95, upstroke ? -0.57 : 0.67, -0.54, 0.04, upstroke ? 18 : 25],
          [
            [-15, a.kind === 'chop' ? 11 : -4, 14],
            a.kind === 'chop' ? 0.54 : 1.18,
            a.kind === 'chop' ? 1.16 : 0.03,
            0.76,
            0.19,
            18,
          ],
          [[-14, -4, 11], 0.98, 0.16, -0.72, 0.08, 22],
          [[-11, upstroke ? -9 : 7, 7], -0.87, upstroke ? -0.53 : 0.89, -0.86, 0.38, 17],
        ];
    const [cock, az, el, coil, lean, level] = a.launch
      ? [[-13, -10, 11], -0.59, -0.44, -0.58, 0.44, 15]
      : bend[w];
    const mix3 = (x, y, k) => mix(mix(x, y, lift), k, drive);
    const grip = [
      [-9, -3, 18],
      [-11, -6, 17],
      [-6, 0, 22],
      [-10, -4, 18],
    ][w];
    const hip = [
      [-2, 22, 4],
      [1, 16, 4],
      [-1, 21, 9],
      [3, 18, 4],
    ][w];
    m.hip = Ink3.blend(Ink3.blend(r.hip, [sign * 3, level, -2], lift), hip, drive);
    m.weight = 1;
    m.slide = 0;
    m.wrist = Ink3.blend(Ink3.blend(r.wrist, cock, lift), grip, drive);
    if (a.bound && w === 0 && !fin) m.wrist[0] -= 4.2 * sin(PI * drive);
    m.twist = mix3(r.twist, coil, [0.48, -0.6, 0.36, 0.78][w]);
    m.lean = mix3(r.lean, lean, [fin ? 0.61 : 0.22, 0.44, 0.56, 0.1][w]);
    m.bank = mix3(r.bank, -0.22 * sign, [0.18, -0.23, -0.05, 0.28][w]);
    m.step = mix3(r.step, w === 1 ? 10 : 6, [7, 9, 13, 8][w]);
    m.drive = drive;
    const arm = Technique.weapon(m, z);
    const run = max(2, (a.gap || 80) / 1.08 - arm.wrist[2]);
    const yaw = atan2(-arm.wrist[0], run);
    const pitch = atan2((a.level ?? 34) / 1.08 - arm.wrist[1], hypot(run, arm.wrist[0]));
    m.lat = mix3(r.lat, az + (w === 0 ? (a.bound && !fin ? 0.21 : 0.23 * side) : 0), yaw);
    m.up = mix3(r.up, el, pitch);
    m.trail = t > 0.34;
    if (w === 1 || w === 2) {
      const hand = Technique.weapon(m, z);
      const off = Ink3.blend(hand.wrist, hand.tip, (w === 2 ? 15 : 17) / hand.length);
      m.guard = Ink3.D(off, Ink3.pt(Ink3.frame(Ink3.I, m.hip, m.twist, m.lean, m.bank), [3.31, 15, 0]));
    } else m.guard = Ink3.blend(r.guard, [13, 7, -11], lift);
    const legs = [
      [
        [-11, 15, 12],
        [9, 5, -18],
      ],
      [
        [-14, 7, -15],
        [12, 11, 14],
      ],
      [
        [-10, 5, -22],
        [10, 8, 18],
      ],
      [
        [-8, 16, 14],
        [9, 12, -16],
      ],
    ][w];
    const foot = [
      [8, 11],
      [16, 9],
      [9, 18],
      [12, 8],
    ][w];
    m.feet = legs.map((q, i) => {
      const k = i ? 1 : -1;
      const fixed = [k * (12 + 3 * lift * (w === 1)), 2.78, k * mix(6, foot[1], lift)];
      // Each weapon has a different load-transfer time. Step off the
      // rear boot before driving the front one. In flight the legs oppose
      // the torso torque, then fold inward to prepare for contact.
      const front = q[2] > 0;
      const wind = sin(PI * lift),
        plant = sin(PI * drive);
      const air = smooth(1, 39, z);
      const start = r.feet?.[i] || [k * 12, 2.64, k * 6];
      const ground = Ink3.blend(start, fixed, lift);
      ground[1] += front ? wind * 3.1 : plant * 2.6;
      ground[2] += (front ? 1 : -1) * (drive - wind) * [2, 4.1, 5.8, 2.3][w];
      const arc = sin(PI * smooth(0.1, 1, t));
      const recoil = fin ? 1.3 : 1;
      const airborne = [
        q[0] + k * arc * 1.9,
        q[1] + (front ? 5.4 : 2.7) * arc * recoil,
        q[2] + (front ? -1 : 1) * arc * [5, 7, 3, 8][w],
      ];
      const target = Ink3.blend(ground, airborne, air);
      // An unsecured target can turn inside the final arc. Plant before
      // contact so the rear knee cannot lever the short weapon into its head.
      if (fin && !a.bound) return Ink3.blend(target, Ink3.blend(fixed, q, air), smooth(0.1, 0.55, t));
      return target;
    });
    return m;
  }
  function impact(g, p, a, r, q) {
    const id = p.weapon;
    const mixHit = a.after >= 0 && a.after !== id;
    if (!a.closer) {
      r.lastArm = id;
      r.handoffs = (r.handoffs || 0) + Number(mixHit);
      if (a.after === 0) charge(5);
      if (a.after === 1 && (!a.bound || q.z < 57)) Fracture.impact(q, 73, a.aim, 160, 1);
      if (a.after === 3) g.slow = max(g.slow, 0.155);
    }
    fx('spark', q, 0.23, { z: q.z, r: [23, 30, 18, 22][id], col: colors[id] });
    spray(q, colors[id], mixHit ? 10 : 6, 179, q.z);
    if (id === 1) wave(q, 80, colors[id], 0.19);
    return (mixHit ? 1.18 : 1) * (a.after === 2 ? 1.19 : 1);
  }
  return { prepare, fit, impact, labels };
})();
