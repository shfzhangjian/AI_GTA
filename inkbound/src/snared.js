// Mantle grapples live in the same actor coordinates as Rigs and Clash.
// A grip always names the right wrist, including when the baton is folded.
const Snared = (() => {
  const { I, A, D, M, pt, frame, blend, bend } = Ink3;
  const big = (f) => f.kind === 'guard' || f.kind === 'brute' || f.kind === 'boss';
  const floor = 2.97;
  function torso(m) {
    return frame(I, m.hip, m.twist, m.lean, m.bank);
  }
  function arm(m, k, large) {
    const shoulder = pt(torso(m), [k * (large ? 6.31 : 3.31), 15, 0]);
    return bend(shoulder, A(shoulder, k < 0 ? m.wrist : m.guard), [k * 0.54, -0.8, -1], 12.35, 11.62);
  }
  // Bake walking, the idle breathing cycle and any partially weighted attack.
  // This also measures an idle guard before the catch has created a pose.
  function joints(f, m) {
    const w = m?.weight || 0;
    if (w === 1 && m.feet && !m.leg) return m;
    const walk = f.walk || 0,
      phase = f.phase || 0,
      large = big(f);
    const time = f.cold > 0 ? 0 : G.time,
      g = G;
    const hit = max(0, f.hurt || 0) * 10;
    const pull = f.cast
      ? smooth(0.62, 0.025, f.cd)
      : !m && !g.training && (f.kind === 'guard' || f.kind === 'boss')
        ? smooth(0.75, 0.1, f.cd ?? 1)
        : 0;
    const cast = large
      ? sin(PI * clamp((G.time - (f.strike ?? -9)) / 0.42))
      : smooth(105, 32, dist(f, g.p)) * (0.53 + 0.47 * sin(G.time * 12));
    const stagger = Technique.stagger(f),
      stun = f.stun > 0;
    const squat = pull * 0.56 + (stagger?.bend || 0) + (stun ? 0.58 : 0) + cast * 0.51;
    const jump = clamp((m?.lift || 0) / 18);
    const h =
      29.6 +
      (abs(sin(phase)) * 3.7 - 2.7) * walk +
      sin(3.36 * time) * 0.65 -
      squat * 10.1 -
      cast * 0.72 * 3.7;
    const idle = [sin(phase) * 0.87 * walk, h, -squat * 2 + cast * 0.72 * 2.66];
    const hip = m ? blend(idle, m.hip, w) : idle;
    const twist = mix(
      cast * 0.5 + (stagger?.turn || 0) + 0.21 * sin(phase) * walk + pull * 0.48,
      m?.twist || 0,
      w,
    );
    const lean = mix(
      0.046 +
        0.25 * walk +
        0.32 * jump +
        0.19 * squat +
        0.21 * cast * 0.72 -
        hit * 0.42 +
        (stagger?.lean || 0) +
        (stun ? 0.72 : 0),
      m?.lean || 0,
      w,
    );
    const bank = mix(0.07 * sin(phase) * walk, m?.bank || 0, w);
    const hands = [-1, 1].map((k) => {
      const swing = sin(phase) * -k * walk;
      const rest = large
        ? [k * (13 + 7 * pull), -10 + 23 * pull + 15 * cast, 9 + 6 * cast]
        : [
            k * (7.5 + 3 * walk + cast * 2),
            -17.25 + 6 * walk + swing * 4 + cast * 15,
            6 + swing * 15 + cast * 16,
          ];
      return m ? blend(rest, k < 0 ? m.wrist : m.guard, w) : rest;
    });
    const feet = [-1, 1].map((k, j) => {
      const step = phase + (k === 1 ? 0 : PI);
      const rest = [
        k * mix(12.3 + 4 * squat + 2.592 * cast, 5.3, walk),
        2.55 + max(0, cos(step)) ** 1.65 * 12.5 * walk,
        mix(k * 5.4, 14.5 * sin(step), walk) + k * cast * 5.76,
      ];
      const goal = m?.feet?.[j] || (m?.leg ? Technique.legs(m, k, hip, jump).toe : null);
      return goal ? blend(rest, goal, w) : rest;
    });
    return { hip, twist, lean, bank, wrist: hands[0], guard: hands[1], feet };
  }
  function shaft(f, m = Duel.motion(f)) {
    const scale = Clash.scale(f);
    const height = f.toss?.z ?? f.juggle?.z ?? Technique.stagger(f)?.z ?? 0;
    const base = frame(
      I,
      [f.x, height + (m?.lift || 0) * scale, f.y],
      PI / 2 - Clash.facing(f, G.p),
      0,
      0,
      scale,
    );
    const tr = roll(base, f, m);
    const [elbow, wrist] = arm(joints(f, m), 1, big(f));
    if (!f.arm) return [pt(tr, elbow), pt(tr, wrist)];
    const pole = Clash.shaftFrame(tr, wrist, m, f.arm);
    return [
      pt(pole, [0, -Arms.butt[f.arm], 0]),
      pt(pole, [0, Arms.reach(f.arm, m?.rodWeight ?? m?.weight ?? 0), 0]),
    ];
  }
  function blank() {
    return {
      silk: true,
      kind: 'thrust',
      leg: false,
      s: 1,
      step: 0,
      drive: 0,
      lift: 0,
      extend: 0,
      weight: 1,
      slide: 0,
      arc: 0,
      pitch: 1.66,
    };
  }
  // Resolve the starting hand and pole in the same frame as Arms.mount.
  // In particular, an interrupted thrust may already be choked up the shaft.
  function initial(f, source) {
    if (source?.silk) return source;
    const base = joints(f, source);
    const m = {
      ...blank(),
      hip: base.hip,
      feet: base.feet,
      twist: base.twist,
      bank: base.bank,
      lean: base.lean,
      wrist: base.wrist,
      guard: base.guard,
      slide: source?.slide || 0,
    };
    if (f.arm) {
      const hand = arm(m, 1, big(f))[1];
      const world = frame(I, Ink3.zero, 0, 0, 0, Clash.scale(f));
      const axis = Clash.shaftFrame(world, hand, source, f.arm)[1];
      m.rodWeight = source?.weight || 0;
      m.pitch = atan2(hypot(axis[0], axis[2]), axis[1]);
      m.arc = atan2(axis[0], axis[2]);
    }
    return m;
  }
  function transition(a, b, k) {
    if (k >= 1) return b;
    const m = { ...b };
    for (const key of ['lean', 'bank', 'twist', 'pitch', 'slide', 'arc', 'drive'])
      m[key] = mix(a[key] || 0, b[key] || 0, k);
    for (const key of ['hip', 'wrist', 'guard']) m[key] = blend(a[key], b[key], k);
    m.feet = b.feet.map((foot, i) => blend(a.feet[i], foot, k));
    return m;
  }
  // Keep the long end outside the silhouette. Move the shoulder only as far
  // as the elbow solver allows. Pay for lateral reach with depth, not stretch.
  function outside(f, m, amount) {
    const wide = big(f);
    const local = torso(m);
    const head = pt(local, [0, 30.8, 0]);
    for (const k of [-1, 1]) {
      const base = pt(local, [k * (wide ? 6.31 : 3.31), 15, 0]);
      const hand = m[k < 0 ? 'wrist' : 'guard'];
      if (k === 1 && f.arm) {
        const buffer = max(21.8, head[0] + 17.5, 18.7 / Clash.scale(f));
        const x = clamp(mix(hand[0], max(hand[0], buffer - base[0]), amount), -23.2, 23.2);
        const yz = min(1, sqrt(23.94 ** 2 - x * x) / max(0.01, hypot(hand[1], hand[2])));
        m.guard = [x, hand[1] * yz, hand[2] * yz];
      }
      const offset = m[k < 0 ? 'wrist' : 'guard'];
      if (!f.toss) {
        const low = (wide ? 6.1 : 3.48) - base[1];
        offset[1] = max(offset[1], low);
      }
    }
    return m;
  }

  function bound(f, b) {
    const t = max(0, b.t || 0),
      u = clamp(t / max(0.01, b.duration || 0.47)),
      k = b.side || 1;
    const m = blank();
    m.s = k;
    m.hip = [1.5, 22, -6];
    m.lean = 0.31;
    m.twist = -0.17;
    m.bank = -0.09;
    m.wrist = [-14, 1, 12];
    m.guard = [19, -10, 9];
    m.feet = [
      [-13, floor, 9],
      [12, floor, -10],
    ];
    m.slide = f.arm === 1 ? 6 : f.arm === 2 ? 14 : 0;
    let take = smooth(0, 0.106, t);
    if (b.kind === 'catch') {
      // The cloth yanks the weapon hand first. The rear sole slips forward,
      // followed by the pelvis and finally the unbound shoulder.
      const snatch = sin(PI * smooth(0.025, 0.94, u));
      const step = smooth(0.15, 0.84, u);
      m.hip = [2 + snatch * 1.2, 24 - 5 * snatch, -5 - 2 * snatch];
      m.lean = 0.25 + 0.18 * snatch;
      m.twist = -0.21 - 0.28 * snatch;
      m.bank = -0.11 + 0.14 * k * snatch;
      m.wrist = [-13 - 5 * snatch, -3 + 12 * snatch, 10 - 8 * snatch];
      m.guard = [18 + 3 * snatch, -6 - 5 * snatch, 12 - 4 * snatch];
      m.pitch = 1.55 + 0.25 * snatch;
      m.feet = [
        [-13, floor + 6 * snatch, 4 + 6 * step],
        [13, floor, -11],
      ];
      take = smooth(0, min(0.117, 0.63 * b.duration), t);
    } else if (b.kind === 'seize') {
      // The disarming twist straightens the weapon arm. After separation
      // the now-empty wrist recoils and the trailing heel catches the weight.
      const lunge = smooth(0.04, 0.3, u),
        skid = smooth(0.3, 0.67, u),
        flinch = sin(PI * smooth(0.29, 0.81, u));
      m.hip = [2 + 3 * flinch, 24 - 5 * lunge + 5 * skid, -6 + 6 * lunge - 10 * skid];
      m.twist = -0.2 - 0.59 * lunge + 0.77 * skid;
      m.lean = 0.26 + 0.23 * lunge - 0.81 * flinch - 0.28 * skid;
      m.bank = -0.09 - 0.15 * lunge + 0.31 * flinch;
      m.wrist = [-14 - 6 * flinch, -5 + 14 * flinch, 9 - 7 * skid];
      m.guard = [20 - 9 * skid, -7 + 11 * lunge - 10 * skid + 6 * flinch, 10 + 4 * lunge - 8 * skid];
      m.pitch = 1.64 - 0.35 * lunge;
      m.arc = 0.1 * lunge;
      m.slide = (b.arm === 1 ? 6 : b.arm === 2 ? 14 : 0) * (1 - lunge);
      m.feet = [
        [-12, floor + 6 * sin(PI * lunge), 8 + 6 * lunge],
        [13, floor + 12 * flinch, -9 - 7 * skid],
      ];
      m.drive = flinch;
    } else if (b.kind === 'throw') {
      const v = clamp(t / (b.release || 0.435));
      const coil = smooth(0.08, 0.58, v),
        spill = smooth(0.49, 1, v);
      m.hip = [1 + 3 * k * coil, 22 - 7 * coil + 9 * spill, -6 - 4 * coil + 6 * spill];
      m.twist = -0.27 - 0.39 * k * coil + 0.47 * k * spill;
      m.lean = 0.32 + 0.19 * coil - 0.14 * spill;
      m.bank = -0.15 + 0.23 * k * coil - 0.17 * k * spill;
      m.wrist = [-17, -5 - 6 * coil + 14 * spill, 12 - 9 * spill];
      m.guard = [19, -9 - 4 * coil + 6 * spill, 6 + 5 * spill];
      // Flick the trapped tip upright before launching. The opponent can
      // now pass the player's shoulder without sweeping a horizontal blade.
      m.pitch = 1.7 + 0.21 * coil - 1.67 * spill;
      m.slide = mix(m.slide, f.arm === 1 ? -11 : f.arm === 2 ? -4 : 0, spill);
      m.feet = [
        [-14, floor + 5 * spill, 10],
        [12, floor + 13 * spill, -10 - 6 * spill],
      ];
      m.drive = spill;
    } else {
      // Keep the anticipation clock independent of the contact clock.
      // The first posed frame after a hit agrees with the last frame before
      // contact. A missed strike leaves the actor bracing against the bind.
      const hit = clamp((b.release ?? b.duration * 0.435) / b.duration, 0.24, 0.65);
      const load = smooth(0, hit, u);
      const react = Number.isFinite(b.struck) ? clamp((t - b.struck) / max(0.092, b.duration - b.struck)) : 0;
      const shock = sin(PI * smooth(0, 0.59, react));
      const result = smooth(0, 0.31, react) * (1 - smooth(0.345, 1, react));
      const skid = sin(PI * smooth(0, 0.71, react));
      const parry = b.kind === 'parry',
        kick = b.kind === 'kick',
        palm = b.kind === 'palm';
      const recoil = (kick ? 0.79 : palm ? 0.54 : parry ? 0.32 : 0.46) * result;
      m.hip = [
        1 + 2 * k * shock,
        23 - 5 * load + (kick ? 7 : 3) * result - 2 * shock,
        -6 - 4 * recoil - 2 * load,
      ];
      m.lean = 0.32 - recoil - 0.19 * shock;
      m.twist = -0.26 + k * (parry ? 0.37 : palm ? 0.26 : 0.59) * result;
      m.bank = -0.1 + k * (parry ? 0.22 : 0.33) * shock;
      m.wrist = [-14 - 6 * result, -3 + (parry ? 11 : 7) * load + 5 * shock, 11 - 8 * result];
      m.guard = [20, -10 + (parry ? 5 : -2) * load + 8 * result, 9 - 8 * result];
      m.pitch = 1.64 + (parry ? 0.06 : 0.25) * load - 0.69 * shock;
      m.feet = [
        [-14, floor + (kick ? 12 : 5) * skid, 9 + 7 * shock],
        [13, floor, -11 - 7 * result],
      ];
      m.drive = result;
    }
    const source = initial(f, b.from);
    const out = transition(source, m, take);
    if (f.arm === 3) out.rodWeight = mix(source.rodWeight ?? 1, 1, take);
    if (b.kind === 'catch' && f.arm) {
      // Draw the shaft back before it crosses the defender's centre line.
      // The wrapping point remains on the same piece of the shaft.
      out.arc *= 1 - smooth(0.013, 0.077, t);
      const owner = G.team?.find((s) => s.id === b.pid)?.p || G.party?.find((s) => s.id === b.pid)?.p || G.p;
      const hand = arm(out, 1, big(f))[1];
      const front = max(7, (dist(f, owner) - 22) / Clash.scale(f) - max(0, hand[2]));
      const retreat = smooth(0, 0.022, t) * (1 - smooth(0.064, 0.147, t));
      out.slide += retreat * max(0, Arms.reach(f.arm, out.rodWeight ?? 1) - front - out.slide);
    }
    out.arc += b.trim || 0;
    return outside(f, out, smooth(0.003, 0.031, t));
  }

  function thrown(f, b) {
    const t = max(0, b.t),
      u = clamp(t / b.flight),
      land = max(0, t - b.flight);
    const side = b.side || 1;
    const curl = sin(PI * smooth(0.02, 0.94, u)),
      fall = smooth(0.52, 0.92, u),
      impact = sin(PI * smooth(-0.04, 0.11, t - b.flight)),
      rise = smooth(0.06, 0.31, land);
    // Resist, tuck, open, take the impact on the back shoulder, then draw
    // one knee under the body. The grip counter-rotates to cushion the pole.
    const m = blank();
    m.hip = [1.9 * side * curl, 25 - 3 * curl + 2 * rise, -2 * rise];
    m.lean = 0.16 + 0.39 * curl - 0.082 * fall + 0.47 * rise;
    m.bank = -0.1 + 0.27 * side * curl + 0.08 * side * impact;
    m.twist = 0.12 * side + 0.33 * side * curl - 0.19 * side * fall;
    m.wrist = [-16 - 4 * fall, -3 + 13 * curl - 5 * fall, 6 + 6 * curl];
    m.guard = [20, -5 + 4 * curl, 6 + 3 * curl];
    m.feet = [
      [-12, floor + 13 * curl + 5 * fall * (1 - rise), 9 + 8 * curl],
      [9 + 5 * fall, floor + 19 * curl, -8 - 5 * curl + 12 * fall - 8 * rise],
    ];
    const turn = 1.56 * PI * smooth(0.005, 0.967, u) - 0.107 * impact + 0.44 * PI * rise;
    m.pitch = 1.47 + 0.48 * curl + 0.13 * fall - 0.21 * rise;
    m.slide = f.arm === 1 ? 6 : f.arm === 2 ? 13 : 0;
    const origin = initial(f, b.from);
    const out = transition(origin, m, smooth(0, 0.19, u));
    out.pitch = mix(origin.pitch, m.pitch, smooth(0.08, 0.38, u));
    out.slide = mix(origin.slide, m.slide, smooth(0.08, 0.38, u));
    out.pitch -= wrap(turn);
    out.rotation = turn;
    out.sink = fall * (1 - rise) * (12 + 2.4 * impact);
    out.weight = 1 - smooth(0.231, 0.32, land);
    return outside(f, out, smooth(0, 0.12, u));
  }

  // The root is also used by Clash and by shaft(). Clamp its actual support
  // points in world space; a tall guard must clear the floor even at the apex.
  function roll(base, f, m) {
    if (!f.toss || !m?.rotation || m.rotation >= TAU - 0.00001) return base;
    const pivot = A(m.hip, [0, -m.sink, 0]);
    const tr = frame(frame(base, pivot, 0, m.rotation), M(m.hip, -1));
    const body = frame(tr, m.hip, m.twist, m.lean, m.bank);
    const wide = big(f),
      size = Clash.scale(f);
    let bottom = pt(body, [0, 30.8, 0])[1] - size * (wide ? 13.56 : 13.1);
    const check = (p, r) => {
      bottom = min(bottom, pt(tr, p)[1] - r * size);
    };
    check(m.hip, wide ? 7.35 : 5.7);
    const sole = 3.03 + 3.45 * abs(sin(m.rotation));
    for (const k of [-1, 1]) {
      const [elbow, wrist] = arm(m, k, wide);
      check(elbow, wide ? 4.4 : 3.04);
      check(wrist, wide ? 6 : 3.48);
      const hip = A(m.hip, [k * 2.72, 0, -k * m.twist * 2]);
      const [knee, ankle] = bend(hip, m.feet[k === 1 ? 1 : 0], [k * 0.35, 0.16, 1], 15.9, 15.36);
      check(knee, wide ? 3.9 : 2.67);
      check(ankle, sole);
    }
    tr[3][1] += max(0, 0.09 - bottom);
    return tr;
  }
  function pose(f) {
    return f.toss ? thrown(f, f.toss) : f.snare ? bound(f, f.snare) : null;
  }
  return { pose, shaft, roll, capture: initial };
})();
