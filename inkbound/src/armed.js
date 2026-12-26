// Takes are immutable. Pose sampling is pure, shared by WebGL, Canvas, the
// headless host and its clients. No decoder or network dependency at runtime.
const Armed = (() => {
  const { A, D, M, blend, unit, pt, frame, I, dot } = Ink3;
  const kinds = ['', 'sweep', 'thrust', 'short'];
  const eligible = (a) =>
    a &&
    !a.leg &&
    !a.relayStep &&
    !a.siege &&
    !a.link &&
    (a.kind === kinds[a.weapon] || a.kind === 'riposte') &&
    ArmedTakes[a.weapon];
  function read(take, phase) {
    const rows = take.samples,
      pos = clamp(phase) * (rows.length - 1);
    const i = floor(pos),
      w = pos - i;
    const key = (n) => rows[clamp(n, 0, rows.length - 1)];
    const a = key(i - 1),
      b = key(i),
      c = key(i + 1),
      d = key(i + 2);
    // Hermite curves retain real pauses. Monotone tangents cannot overshoot a planted ankle.
    const slope = (x, y) => (x * y <= 0 ? 0 : (2 * x * y) / (x + y));
    return b.map((q, k) => {
      const span = c[k] - q;
      const x =
        mix(q, c[k], w * w * (3 - 2 * w)) +
        w * (1 - w) * ((1 - w) * slope(q - a[k], span) - w * slope(span, d[k] - c[k]));
      return x / ((k >= 3 && k < 6) || k >= 31 ? 1000 : 10);
    });
  }
  const limited = (v, m) => M(v, min(1, m / max(0.001, hypot(...v))));
  const idx = (v, n) => v.slice(n, n + 3);
  // Preserve a single plant through the force transfer. The pivot is selected
  // from the measured ankle velocity and lift, not from the attacker's facing.
  function apply(a, m, u, z) {
    const take = eligible(a);
    if (!take || z > 3) return m;
    const phase =
      u < a.hit ? (u * take.hit) / a.hit : take.hit + ((u - a.hit) * (1 - take.hit)) / (1 - a.hit);
    const q = read(take, phase),
      peak = read(take, take.hit),
      id = a.weapon;
    const counter = a.kind === 'riposte',
      side = a.sign,
      power = counter ? 0.39 : 1;
    const alpha = (1 - smooth(0.79, 1, u)) * smooth(0, 0.12, u) * power;
    const impact = smooth(a.hit - 0.16, a.hit, u) * (1 - smooth(a.hit, a.hit + 0.17, u));
    const shoulder = alpha * (0.79 - 0.36 * impact);
    const front = take.planted,
      anchor = 18 + front * 3;
    const weight = alpha * (1 - smooth(0, 3, z));
    if (weight <= 0.001) return m;
    m.captured = id;
    m.phase = phase;
    // Match the opening wrist flick to the real extension window, then
    // hand off to the full-body recovery cut before the contact window.
    if (id === 3 && !counter && u < 0.32) {
      const draw = ArmedTakes[4],
        lead = read(draw, draw.hit * clamp(u / 0.19));
      const blendIn = 1 - smooth(0.13, 0.32, u);
      for (let j = 6; j < 12; j++) q[j] = mix(q[j], lead[j], blendIn);
    }
    const steps = [
      [-11, 2.75, -5],
      [11, 2.75, 5],
    ];
    const feet = [],
      knees = [];
    for (let i = 0; i < 2; i++) {
      const k = i * 2 - 1,
        j = 18 + i * 3;
      const floor = clamp((q[j + 1] - 0.58) * 0.82, 0, 8.2);
      const fixed = i === front;
      const lead = clamp(0.64 * peak[j + 2] + k * 3.4, -14, 14);
      const spread = clamp(k * peak[j] * 0.6 + 6, 7, 14.5);
      const cross = fixed ? 0 : clamp((q[0] + q[j] - peak[j]) * 0.61, -4.2, 4.2);
      const advance = fixed ? 0 : clamp((q[2] + q[j + 2] - peak[j + 2]) * 0.73, -12, 12);
      const slide = clamp((floor + 0.3) * 0.62);
      feet.push(
        blend(
          steps[i],
          [k * spread + cross * slide, 2.75 + (fixed ? 0 : floor), lead + advance * slide],
          weight,
        ),
      );
      const knee = idx(q, 24 + 3 * i);
      knees.push(
        blend(
          [k * 0.35, 0.16, 1],
          unit([k * max(1, abs(knee[0])), clamp(knee[1], 0.4, 3), max(4, knee[2])]),
          0.7 * weight,
        ),
      );
    }
    const shift = clamp((peak[anchor] - q[anchor]) * 0.62, -5, 5);
    const travel = clamp((peak[anchor + 2] - q[anchor + 2]) * 0.76, -9, 8);
    const hips = [
      clamp(0.4 * q[0] + shift, -6.1, 6.1),
      clamp(q[1] * 1.02, 15.5, 27.7),
      clamp(0.37 * q[2] + travel + 3.4 * m.drive, -7, 9),
    ];
    m.hip = blend(m.hip, hips, weight * 0.79);
    m.feet = feet;
    m.knees = knees;
    m.lean = mix(m.lean, clamp(q[4], -0.34, 0.81), 0.72 * weight);
    m.bank = mix(m.bank, clamp(q[5], -0.48, 0.48), 0.72 * weight);
    m.twist = mix(m.twist, side * clamp(q[3], -1.15, 1.15), 0.69 * weight);
    // Limit pelvis height to the intersection of the two leg reach spheres.
    // Lowering the hips preserves sole contact even at maximum stance width.
    for (let i = 0; i < 2; i++) {
      const k = i * 2 - 1,
        foot = feet[i];
      const horiz = hypot(foot[0] - (m.hip[0] + k * 2.72), foot[2] - (m.hip[2] - k * m.twist * 2));
      m.hip[1] = min(m.hip[1], foot[1] + sqrt(max(1, 30.9 ** 2 - horiz ** 2)));
    }
    // The capture supplies joint trajectories; the impact tangent retains
    // the committed target. No wrist landmark is interpreted as a weapon tip.
    const hand = (j) =>
      limited([clamp(q[j], -19, 19), clamp(q[j + 1], -17, 17), clamp(q[j + 2], -8, 23)], 23.5);
    const grip = hand(6);
    if (side < 0) grip[0] = -grip[0];
    m.wrist = limited(blend(m.wrist, grip, shoulder), 23.68);
    m.guard = limited(blend(m.guard, hand(12), shoulder), 23.6);
    m.elbows = [0, 1].map((i) => {
      const k = i * 2 - 1,
        j = 6 + i * 6,
        bend = D(idx(q, j + 3), M(idx(q, j), 0.5));
      return blend(
        [k * 0.54, -0.8, -1],
        unit([k * max(1, abs(bend[0])), clamp(bend[1], -13, 4), min(-1, bend[2])]),
        0.61 * weight,
      );
    });
    if (id !== 3) {
      const spread = clamp(q[30], 8, 17);
      m.gripSpan = spread;
      const rod = alpha * (1 - impact);
      m.up = mix(m.up, clamp(q[32], -0.81, 0.83), rod * (id === 2 ? 0.47 : 0.35));
      m.lat += rod * clamp(wrap(q[31] - peak[31]), -0.87, 0.87) * side * (id === 1 ? 0.53 : 0.34);
      if (id === 2 && a.kind === 'thrust')
        m.slide = clamp(m.slide + clamp(peak[30] - q[30], -6, 6) * rod, 0, 48);
    } else {
      const forearm = D(idx(q, 6), idx(q, 9));
      m.up = mix(m.up, clamp(atan2(forearm[1], max(2, abs(forearm[2]))), -0.64, 1.22), 0.37 * shoulder);
    }
    // Preserve the side of the body that the pole passes on. A nearest-
    // point projection alone can exchange the two sides between adjacent
    // samples (especially when the counterweight passes behind the ribs).
    const spine = frame(
      I,
      m.hip,
      mix(-0.11, m.twist, m.weight),
      mix(0.046, m.lean, m.weight),
      m.bank * m.weight,
    );
    const socket = pt(spine, [-3.31, 15, 0]);
    const rib = pt(spine, [0, 11, 0]);
    const guide = smooth(0.025, 0.15, u) * (1 - smooth(0.8, 0.99, u));
    if (id !== 3) {
      const lunge = id === 2 && !counter;
      const channel = -1;
      if (lunge) {
        m.up = mix(m.up, -0.068, 0.81 * impact);
        m.lat = mix(m.lat, atan2(13.8 + m.hip[0] - rib[0], a.pass ? 78 : 86), impact);
        m.wrist[1] = mix(m.wrist[1], -6.4, impact * 0.76);
      }
      const t = min(u / (a.hit * 0.54), (1 - u) / 0.26, 1);
      const flow = t * t * (3 - 2 * t);
      m.wrist = blend([-12, -6, 11], m.wrist, flow);
      m.up = mix(0.08, m.up, flow);
      m.lat = mix(0.14, clamp(m.lat, -1.86, 1.86), flow);
      const n = [cos(m.lat) * channel, 0, -sin(m.lat) * channel];
      const v = D(A(socket, m.wrist), rib);
      const margin = dot(n, v);
      const shift = max(0, (lunge ? 12.8 : 13.6) - margin);
      m.wrist = limited(A(m.wrist, M(n, shift)), 23.68);
    } else if (!counter) {
      const chamber = 1 - smooth(0.09, a.hit, u);
      const transfer = 1 - smooth(a.hit + 0.02, 0.77, u);
      const advance = mix(17, 6, chamber);
      const aim = clamp(-side * 11.5 + rib[0] - socket[0], -17, 16);
      const path = [aim, clamp(m.wrist[1], -12, -4.5), advance];
      m.wrist = limited(blend(m.wrist, path, guide * (0.58 + 0.33 * transfer)), 23.68);
      m.up = mix(m.up, 0.055, 0.86 * impact);
      m.lat = mix(m.lat, 0.32 * side, impact);
    }
    if (id === 3) {
      const t = smooth(0, 0.17, u) * (1 - smooth(0.73, 1, u));
      m.wrist = blend([-12, -6, 11], m.wrist, t);
      m.lat = mix(0.14, m.lat, t);
      m.up = mix(0.08, m.up, t);
      const path = sin(PI * t);
      m.wrist[2] += path * (side < 0 ? 11 : 6);
      m.wrist = limited(m.wrist, 23.68);
    }
    m.flat += clamp(q[4] - 0.1, -0.34, 0.48) * weight * (1 - impact) * 0.57;
    return m;
  }
  // Clamp the support grip to the portion of the rigid shaft inside the
  // shoulder's reach sphere. If there is no such segment, open the free hand.
  function support(m, weapon, shoulder) {
    const axis = unit(D(weapon.tip, weapon.wrist)),
      v = D(shoulder, weapon.wrist);
    const center = dot(v, axis),
      delta = 23.68 ** 2 - dot(v, v) + center * center;
    if (delta < 0) return null;
    const r = sqrt(delta),
      minGrip = m.weapon === 2 ? -23 : 6.8,
      maxGrip = m.weapon === 2 ? -6.8 : 19;
    const lo = max(minGrip, center - r),
      hi = min(maxGrip, center + r);
    if (lo > hi) return null;
    return A(weapon.wrist, M(axis, clamp((m.weapon === 2 ? -1 : 1) * m.gripSpan, lo, hi)));
  }
  function timing(a, duration) {
    const take = eligible(a);
    if (!take || a.kind === 'riposte' || !a.heavy) return duration;
    a.hit = clamp(mix(a.hit, take.hit, 0.47), 0.34, 0.55);
    return clamp(mix(duration, take.seconds, 0.32), a.weapon === 3 ? 0.35 : 0.46, 0.69);
  }
  return { apply, support, timing, eligible, read };
})();
