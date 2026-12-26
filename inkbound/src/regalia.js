// Every stance lives in the same local frame as the duel solver. No screen
// transform is involved in landing, bending the knees or reaching for a seal.
const Regalia = (() => {
  const { I, frame, pt, blend, emit, solid, along, A, D, M } = Ink3;
  const foot = 2.87;
  // Each school has its own timing. The only shared landmarks are the four
  // authoritative contacts in Crown.step. All angles are in the skeleton's space.
  const bell = (t, a, b) => sin(PI * smooth(a, b, t));
  const phase = (t, a, b, c, d) => smooth(a, b, t) * (1 - smooth(c, d, t));

  function infinite(m, mode, t) {
    if (mode === 'enter') {
      const land = smooth(0.43, 1.03, t),
        fold = 1 - smooth(0.57, 0.96, t),
        open = phase(t, 0.46, 0.91, 1.19, 1.63),
        push = bell(t, 0.94, 1.49);
      m.lift = 68 * (1 - land) + 2.4 * sin(t * 5) * fold;
      m.hip = [0, 27 - 8 * push, 0];
      m.feet = [-1, 1].map((k) => [k * (13 - 8 * fold), foot + 17 * fold, 9 * fold - 6 * k]);
      m.lean = -0.11 * open + 0.44 * push;
      m.bank = 0.08 * fold;
      m.twist = -0.31 * fold + 0.16 * push;
      m.guard = [0.7 + 20 * open, 3.4 + 2.6 * open - 16 * push, 19 - 15 * open];
      m.wrist = [-m.guard[0], m.guard[1], m.guard[2]];
    } else if (mode === 'morph') {
      // Fold both palms at heart level. The ring opens only when the palms split.
      const fold = smooth(0.04, 0.36, t),
        rise = phase(t, 0.29, 0.93, 1.12, 1.53),
        spread = smooth(0.74, 1.02, t),
        brace = bell(t, 1.22, 1.57);
      m.hip = [0, 26 - 7 * fold + 9 * rise + 7 * spread * (1 - rise) - 2 * brace, -3 * fold + 3 * spread];
      m.lift = 19 * rise;
      m.lean = 0.39 * fold - 0.59 * rise - 0.31 * spread * (1 - rise) + 0.22 * brace;
      m.feet = [-1, 1].map((k) => [k * (13 - 6 * rise), foot + 8 * rise, -5 * k]);
      const x = 13 - 12.15 * fold + 20 * spread,
        y = -9 + 6 * fold + 13 * rise * spread - 4 * spread,
        z = 9 + 11 * fold - 17 * spread;
      m.wrist = [-x, y, z];
      m.guard = [x, y, z];
    } else {
      const gather = phase(t, 0.05, 0.5, 0.52, 0.81),
        thrust = phase(t, 0.54, 0.83, 0.92, 1.19);
      m.lift = 10 * gather;
      m.hip = [0, 26 + gather - 6 * thrust, -4 * gather + 5 * thrust];
      m.lean = -0.3 * gather + 0.53 * thrust;
      m.feet = [
        [-13, foot + 9 * gather, 12 + 9 * thrust],
        [13, foot + 5 * gather, -10],
      ];
      m.drive = thrust;
      const x = 11 + 9 * gather - 8 * thrust,
        y = -6 + 10 * gather + 4 * thrust,
        z = 9 - 13 * gather + 13.6 * thrust;
      m.wrist = [-x, y, z];
      m.guard = [x, y, z];
    }
  }

  function plantSpear(f, m, weight) {
    // Slide the fingers along the vertical shaft until its ferrule kisses
    // the stone. The foot and spear use the same ground height.
    const origin = pt(frame(I, m.hip, m.twist, m.lean, m.bank), [6.31, 15, 0]);
    const height = origin[1] + m.guard[1] + m.lift;
    const reach = (height - 2.9 / Clash.scale(f)) / cos(m.pitch);
    m.slide = clamp(reach - Arms.butt[f.arm], -7, 12) * weight;
  }
  function glacier(m, mode, t, f) {
    if (mode === 'enter') {
      // Stop the spear first. The raised foot and the free hand have staggered
      // recoveries so the knees absorb the impact before the chin rises.
      const drop = smooth(0.13, 1.03, t),
        knee = 1 - smooth(0.87, 1.23, t),
        land = bell(t, 0.92, 1.42),
        plant = phase(t, 0.46, 1.0, 1.19, 1.63);
      m.lift = 46 * (1 - drop * drop);
      m.feet = [
        [-15 + 7 * knee, foot + 19 * knee, 15],
        [11, foot, -7],
      ];
      m.hip = [3 * knee, 27 - 8 * land, 1.5 * land];
      m.lean = 0.13 + 0.41 * land - 0.18 * knee;
      m.twist = 0.31 * knee - 0.19 * plant;
      m.bank = 0.1 * knee + 0.08 * land;
      m.wrist = [-18 + 10 * land, 6 - 15 * drop, 10 + 8 * land];
      m.guard = [17.7, 10 - 9 * plant, 6];
      m.pitch = 0.57 - 0.51 * plant;
      plantSpear(f, m, plant);
      m.arc = 0.04;
    } else if (mode === 'morph') {
      const set = phase(t, 0.07, 0.41, 0.42, 0.75),
        lift = phase(t, 0.39, 0.77, 0.78, 1.02),
        plant = phase(t, 0.77, 1.02, 1.11, 1.47),
        settle = smooth(1.09, 1.41, t);
      m.lift = 4 * lift;
      m.hip = [-2 * set + 2 * lift, 27 - 9 * set - 9 * plant, 2 * set + 3 * plant];
      m.feet = [
        [-14, foot + 15 * lift, 14],
        [12, foot, -10],
      ];
      m.lean = 0.47 * set - 0.18 * lift + 0.59 * plant;
      m.twist = 0.46 * set - 0.24 * lift + 0.15 * plant;
      m.bank = -0.12 * set + 0.13 * plant;
      m.wrist = [-15 - 6 * lift, -8 + 2 * set + 15 * lift + 2 * plant, 12 + 4 * plant - 15 * lift];
      m.guard = [18 + 2 * plant, 1 + 13 * lift, 7 - 6 * lift];
      m.pitch = 0.64 + 0.2 * set - 0.52 * lift - 0.57 * plant - 0.22 * settle;
      m.arc = 0.08;
      plantSpear(f, m, plant);
    } else {
      const coil = phase(t, 0.01, 0.42, 0.56, 0.82),
        thrust = phase(t, 0.56, 0.83, 0.94, 1.24);
      m.drive = thrust;
      m.hip = [-3 * thrust, 26 - 6 * coil - 6 * thrust, -3 * coil + 5 * thrust];
      m.feet = [
        [-11, foot + 7 * bell(t, 0.43, 0.81), 9 + 11 * smooth(0.42, 0.79, t)],
        [12, foot, -10],
      ];
      m.lean = -0.15 * coil + 0.67 * thrust;
      m.twist = -0.64 * coil + 0.36 * thrust;
      m.bank = 0.07 * coil - 0.12 * thrust;
      m.wrist = [-16 + 4 * coil, -6 + 7 * coil + 12 * thrust, 10 + 6 * coil - 4 * thrust];
      m.guard = [18 - 3 * thrust, 4 - 6 * thrust, 6 - 10 * coil + 13 * thrust];
      m.pitch = 0.42 + 0.49 * coil + 1.26 * thrust;
      m.arc = 0.09 * coil - 0.048 * thrust;
      m.slide = -6 * coil - 3 * thrust;
    }
  }

  function cinder(m, mode, t) {
    if (mode === 'morph') {
      const brace = phase(t, 0.02, 0.4, 0.53, 0.98),
        rise = phase(t, 0.54, 1.02, 1.1, 1.51);
      m.feet = [
        [-16, foot, 9],
        [14, foot, -7],
      ];
      m.hip = [-2 * brace, 27 - 11 * brace, 2 * brace];
      m.lean = 0.73 * brace - 0.18 * rise;
      m.twist = 0.4 * brace - 0.27 * rise;
      m.bank = 0.16 * brace - 0.14 * rise;
      m.wrist = [-13 - 7 * rise, -9 - 5 * brace + 17 * rise, 12 - 9 * rise];
      m.guard = [19 + brace - 5 * rise, 1 + 16 * rise, 13 - 8 * rise];
      m.pitch = 0.54 + 0.63 * brace - 0.34 * rise;
      m.arc = 0.03;
      m.slide = -5 * brace + 7 * rise;
    } else {
      // Rotate the long staff through the leading wrist. Arms.mount stops
      // the head at the paving stones, followed by a delayed shoulder rebound.
      const arrival = mode === 'enter';
      const raised = arrival ? 1 - smooth(0.69, 1.03, t) : phase(t, 0.03, 0.45, 0.53, 0.83);
      const crash = arrival ? phase(t, 0.7, 1.03, 1.2, 1.63) : phase(t, 0.54, 0.83, 0.91, 1.21);
      const spring = arrival ? bell(t, 1.03, 1.36) : bell(t, 0.83, 1.08);
      const high = arrival ? 1 - smooth(0.33, 1.03, t) ** 2 : raised;
      m.lift = (arrival ? 69 : 15) * high;
      m.feet = [
        [-14, foot + 9 * high, 16],
        [12, foot + 17 * high, -10],
      ];
      m.hip = [-2 * crash, 26 - 9 * crash + 1.6 * spring, -2 * raised + 4 * crash];
      m.lean = -0.21 * raised + 0.69 * crash + 0.13 * spring;
      m.twist = 0.21 * raised - 0.31 * crash;
      m.bank = -0.12 * raised + 0.15 * crash;
      m.wrist = [-17 + 3 * raised, -6 + 13 * raised - 4 * crash, 8 + 6 * raised + 2 * crash];
      m.guard = [18 - 3 * raised, 3 + 13 * raised - 10 * crash, 9 - 9 * raised + 8 * crash];
      m.pitch = 0.58 - 0.48 * raised + 1.59 * crash;
      m.arc = 0.09 - 0.045 * crash + (arrival ? 0 : 0.32 * raised);
      m.slide = 4 * raised - 5 * crash;
      m.drive = crash;
    }
  }

  function feather(m, mode, t) {
    if (mode === 'enter') {
      const dive = smooth(0.3, 1.03, t),
        extend = phase(t, 0.18, 0.67, 0.92, 1.24),
        slip = bell(t, 0.84, 1.43),
        right = 1 - smooth(1, 1.42, t);
      m.lift = 59 * (1 - dive);
      m.hip = [-4 * slip, 25 - 9 * slip, 3 * slip];
      m.feet = [
        [-15, foot + 17 * (1 - dive), 14],
        [15 + 3 * slip, foot + 9 * (1 - dive), -11],
      ];
      m.lean = 0.41 * extend + 0.53 * slip;
      m.twist = -0.71 * right + 0.92 * dive * right;
      m.bank = -0.4 * extend + 0.35 * slip;
      m.wrist = [-15 - 7 * extend, -7 + 11 * extend - 6 * slip, 12 - 9 * extend];
      m.guard = [17 + 3 * extend, 1 + 9 * extend - 9 * slip, 8 - 7 * extend];
      m.pitch = 0.48 + 0.62 * extend + 0.86 * slip;
      m.arc = 0.13 + 0.81 * extend + 0.12 * slip;
    } else if (mode === 'morph') {
      const charge = phase(t, 0.06, 0.28, 0.28, 0.58),
        fly = phase(t, 0.29, 0.91, 1.04, 1.52),
        wings = phase(t, 0.63, 1.02, 1.14, 1.51),
        sweep = bell(t, 0.28, 1.02);
      m.lift = 29 * fly;
      m.hip = [-2 * sweep, 25 - 9 * charge + 2 * fly, 1];
      m.feet = [
        [-13 + 6 * fly, foot + 19 * fly, 7 + 7 * fly],
        [11, foot + 3 * fly, -8 - 6 * fly],
      ];
      m.lean = 0.59 * charge + 0.28 * sweep - 0.16 * wings;
      m.twist = 0.42 * charge - 0.82 * sweep + 0.3 * wings;
      m.bank = 0.23 * sweep - 0.13 * wings;
      m.wrist = [-13 - 8 * wings, -10 + 16 * wings, 13 - 13 * wings];
      m.guard = [17 + 4 * wings, -7 + 15 * wings, 12 - 11 * wings];
      m.pitch = 0.61 + 0.81 * wings + 0.41 * charge;
      m.arc = 0.16 + 1.08 * wings;
    } else {
      const coil = phase(t, 0.02, 0.39, 0.47, 0.81),
        slice = phase(t, 0.43, 0.83, 0.92, 1.25),
        airborne = bell(t, 0.18, 1.07);
      m.lift = 22 * airborne;
      m.feet = [
        [-12 - 7 * airborne, foot + 7 * airborne, 9 + 5 * airborne],
        [11, foot + 16 * airborne, -11],
      ];
      m.hip = [-4 * slice, 25 - 5 * coil - 2 * slice, 3 * slice];
      m.lean = 0.12 * coil + 0.31 * slice;
      m.twist = -0.95 * coil + 0.84 * slice;
      m.bank = -0.27 * coil + 0.38 * slice;
      m.wrist = [-15 - 6 * slice, 2 - 8 * slice, 15 - 14 * slice];
      m.guard = [18 + 2 * coil, 8 - 5 * slice, 3 + 11 * slice];
      m.pitch = 0.65 + 0.38 * coil + 0.85 * slice;
      m.arc = 0.23 + 1.06 * coil - 0.36 * slice;
      m.drive = slice;
    }
  }
  const schools = [infinite, glacier, cinder, feather];

  function repulse(m, f, row, t) {
    if (row.blast) {
      const coil = phase(t, 0.04, 0.24, 0.26, 0.57),
        rise = phase(t, 0.24, 0.46, 0.48, 0.67),
        crush = phase(t, 0.46, 0.67, 0.76, 1.06),
        bounce = bell(t, 0.67, 0.89);
      m.weight = smooth(0, 0.105, t) * (1 - smooth(0.986, 1.17, t));
      m.hip = [0, 27 - 8 * coil - 12 * crush + 1.9 * bounce, -2 * coil + 3 * crush];
      m.lift = 9 * rise;
      m.lean = 0.37 * coil - 0.23 * rise + 0.72 * crush;
      m.bank = 0.08 * rise;
      m.twist = -0.21 * coil + 0.13 * rise;
      m.feet = [
        [-14, foot + 9 * rise, 11],
        [14, foot + 3 * rise, -7],
      ];
      m.wrist = [-16, -6 + 19 * rise - 12 * crush, 11];
      m.guard = f.arm ? [19, 3 + 9 * rise, 7] : [16, m.wrist[1], 11];
      m.pitch = 0.41 - 0.26 * rise - 0.24 * crush;
      m.slide = f.arm !== 3 ? -(f.arm === 1 ? 12 : 5) * crush : 0;
      m.drive = crush;
      return;
    }
    const list = row.targets || [],
      second = !!list[1] && t > (list[0].when + list[1].when) * 0.5;
    const q = list[second ? 1 : 0] || {},
      at = q.when ?? 0.42;
    const delta = t - at,
      side = second ? 1 : -1;
    // Each kick returns to the same planted support before the next chamber.
    const up = phase(delta, second ? -0.203 : -0.34, -0.095, 0.02, 0.204);
    const strike = phase(delta, -0.15, -0.003, 0.017, 0.151);
    const gap = clamp((q.gap ?? f.r) / Clash.scale(f), 14, 31);
    m.weight = smooth(0, 0.112, t) * (1 - smooth(row.duration - 0.16, row.duration, t));
    m.leg = true;
    m.low = true;
    m.feet = null;
    m.s = side;
    m.extend = strike;
    m.drive = strike;
    m.hip = [-side * 3.6 * up, 26 - 3 * up + 2 * strike, clamp(gap - 34, -7, -2) * strike];
    m.twist = side * (0.22 * up - 0.42 * strike);
    m.bank = 0.08 * side * up;
    m.lean = -0.14 * up - 0.16 * strike;
    m.wrist = [-16, -6 + 12 * strike, 7 - 7 * strike];
    m.guard = [18, -4 + 7 * strike, 6 - 6 * strike];
    m.pitch = 0.25 - 0.17 * strike;
    m.slide = f.arm === 1 ? -7 : 0;
    const chamber = [side * (8 + 2 * up), foot + 11 * up, -4.2 + 12.4 * up];
    const tip = [
      -0.36 * side,
      13.65 + 1.18 * cos(0.26) - 5.8 * sin(0.26),
      gap - 1.18 * sin(0.26) - 5.8 * cos(0.26),
    ];
    m.foot = blend(chamber, tip, strike);
  }
  function kickPoint(f, m = pose(f)) {
    if (!m?.leg) return null;
    const point = Technique.legs(m, m.s, m.hip).point;
    const root = frame(I, [f.x, 0, f.y], PI / 2 - (f.heading ?? f.rite.dir), 0, 0, Clash.scale(f));
    const [x, z, y] = pt(root, point);
    return { x, y, z };
  }
  function pose(f) {
    const row = f.rite;
    if (!row || f.kind !== 'boss') return null;
    const t = max(0, G.time - row.since),
      id = f.variant || 0,
      u = clamp(t / row.duration);
    const m = {
      kind: 'thrust',
      s: 1,
      leg: false,
      drive: 0,
      weight: 1,
      hip: [0, 28.5, 0],
      twist: 0,
      lean: 0.05,
      bank: 0,
      feet: [
        [-11, foot, 5],
        [11, foot, -4],
      ],
      wrist: [-12, -11, 10],
      guard: [14, -8, 8],
      lift: 0,
      pitch: 0.36,
      arc: 0,
      step: 0,
    };
    if (row.kind === 'repulse') repulse(m, f, row, t);
    else if (row.kind === 'enter' || row.kind === 'morph' || row.kind === 'cast') {
      m.weight = (row.kind === 'enter' ? 1 : smooth(0, 0.145, t)) * (1 - smooth(0.842, 1, u));
      schools[id](m, row.kind, t, f);
    } else if (['break', 'chain', 'finish', 'fall'].includes(row.kind)) {
      const start = row.kind === 'break',
        fall = row.kind === 'fall';
      const hit = G.time - (f.flinchAt ?? -3),
        snap = hit >= 0 ? sin(PI * clamp(hit / 0.216)) ** 2 : 0;
      const side = (row.pid || 0) % 2 ? -1 : 1;
      const drop = fall ? smooth(0.09, 0.42, t) : 0;
      const pulse = fall ? sin(PI * smooth(0.005, 0.27, t)) : 0;
      const bounce = fall ? sin(PI * smooth(0.42, 0.68, t)) : 0;
      const sinking = start ? 1 - smooth(0.025, 0.24, t) : 0,
        shock = start ? sin(PI * smooth(0, 0.31, t)) : 0;
      m.weight = start ? smooth(0, 0.097, t) * (row.formed ? 1 : 1 - smooth(0.885, 1, u)) : 1;
      m.feet = [
        [-15, foot, 14],
        [8.5, foot, -15],
      ];
      m.hip = [
        -0.6 + 1.32 * side * snap,
        16 + 10 * sinking - 1.15 * shock + 1.1 * snap + 3.6 * pulse - 7.65 * drop + 2 * bounce,
        -2 - 2 * pulse + 2 * drop,
      ];
      m.lean = 0.46 - 0.1 * snap - 0.74 * sinking + 0.24 * shock - 0.38 * pulse + 0.69 * drop - 0.17 * bounce;
      m.twist = -0.13 + side * 0.19 * snap - 0.18 * pulse + 0.27 * drop;
      if (row.kind === 'finish' && !row.finishing && !row.bound) {
        const stand = smooth(1.06, 1.31, t);
        m.hip[1] += stand * 7.6;
        m.lean += stand * 0.285;
        m.twist *= 1 - stand;
      }
      m.bank = 0.068 + 0.094 * side * snap + 0.11 * shock + 0.23 * drop;
      m.wrist = [-14, -15 + 8 * snap + 13 * pulse + 8 * drop, 7 + 6 * drop];
      // As the knees fold, slide the long grip towards the butt. This
      // keeps the pole behind the shoulder without forcing its tip forward
      // into a jumping attacker when Arms.mount applies the floor stop.
      if (f.arm) {
        const tuck = row.kind === 'finish' ? sin(PI * smooth(0.27, 1.08, t)) : 0;
        m.guard = [
          17.6 + 3.3 * drop + 1.8 * shock,
          (f.arm === 1 ? 8.2 : f.arm === 2 ? 1 : -8) + 6 * drop - 2 * pulse,
          -10.7 + 2.3 * drop + 1.86 * shock - 1.16 * tuck,
        ];
        m.pitch = (f.arm === 3 ? -0.12 : 0.026) + 0.043 * snap + 0.094 * drop;
        m.arc = 0.13;
        if (f.arm !== 3) m.slide = -(6.8 + 13.8 * drop) * m.weight;
      } else m.guard = [13, -15 + 4 * snap + 8 * drop, 7];
      if (row.kind === 'finish') {
        // Anticipations end before the first blade can touch the torso.
        const warning = bell(t, 0, 0.49);
        const raise = [
          [-11, 1, 19],
          [-13, 5, 15],
          [-18, 4, 9],
          [-21, 8, 1],
        ][id];
        m.wrist = blend(m.wrist, raise, warning);
        m.bank += [-0.06, 0.075, -0.04, 0.13][id] * warning;
      }
      if (fall) {
        // Wait until the last contact before moving the protected ribs.
        // The final impact always arrives at .42 but each fighter yields to
        // it differently. Keep the long weapons downstage of the back wheel.
        const brace = bell(t, 0.01, 0.39),
          yieldToHit = smooth(0.15, 0.42, t);
        if (id === 0) {
          // The closing mudra breaks apart and the hands arrest the fall.
          m.hip[1] += 1.8 * brace;
          m.lean -= 0.27 * brace;
          m.bank *= 1 - yieldToHit;
          m.twist *= 1 - yieldToHit;
          const hands = phase(t, 0.005, 0.14, 0.19, 0.4);
          m.wrist = blend(m.wrist, [-0.35, -3, 20], hands);
          m.guard = blend(m.guard, [0.35, -3, 20], hands);
          for (const h of [m.wrist, m.guard]) h[1] -= 1.25 * yieldToHit;
        } else if (id === 1) {
          // The spear butt stays down while the spearman buckles to its side.
          m.lean -= 0.36 * yieldToHit;
          m.bank -= 0.65 * yieldToHit;
          m.hip[0] += 4.5 * yieldToHit;
          m.hip[1] += 1.4 * yieldToHit;
          m.twist += 0.16 * brace;
          m.wrist[1] += 6.2 * brace;
          m.wrist[0] -= 6 * yieldToHit;
          m.guard[1] += 7 * yieldToHit;
          m.guard[2] += 4 * yieldToHit;
          m.pitch += 0.11 * yieldToHit;
        } else if (id === 2) {
          // Shoulder winds back; the burned-out staff recoils after impact.
          m.lean += 0.13 * yieldToHit;
          m.twist += 0.42 * brace;
          m.hip[1] += 1.6 * yieldToHit;
          m.bank += 0.21 * yieldToHit;
          m.wrist = blend(m.wrist, [-2, -2, 19], brace);
          m.wrist[0] -= 1.25 * yieldToHit;
          m.guard[2] += 6 * yieldToHit;
          m.pitch += 0.36 * yieldToHit - 0.19 * bounce;
        } else {
          // A trailing leg drags across the stone as the wings fold.
          m.bank += 0.39 * yieldToHit;
          m.twist -= 0.47 * yieldToHit;
          m.hip[0] -= 4 * yieldToHit;
          m.hip[1] += 2.2 * yieldToHit;
          m.lean -= 0.13 * yieldToHit;
          m.feet[1][0] += 8 * yieldToHit;
          m.wrist[0] -= 6.7 * brace + 7.1 * yieldToHit;
          m.wrist[1] += 1.7 * yieldToHit;
          m.wrist[2] -= 9.5 * yieldToHit;
          m.guard[2] += 14 * yieldToHit;
          m.guard[0] += 3 * yieldToHit;
          m.pitch += 0.72 * yieldToHit;
          m.arc += 0.39 * yieldToHit;
        }
      }
    } else return null;
    if (row.bound) skyPose(f, m, row, t, id);
    react(f, m, row, t, id);
    return m;
  }
  // The contact point is in world coordinates. Resolve it once against the
  // facing of this cue, so players on opposite flanks produce opposite torque.
  // The planted foot stays down while the unweighted leg takes a catch step.
  function react(f, m, row, t, id) {
    const mode = row.kind;
    if (mode === 'chain' && row.points?.length) {
      const hit = row.points[0],
        age = G.time - hit.t;
      const side = clamp(
        ((hit.x - f.x) * sin(row.dir) - (hit.y - f.y) * cos(row.dir)) / (12 * Clash.scale(f)),
        -1,
        1,
      );
      const load = bell(age, 0.008, 0.226),
        lag = bell(age, 0.048, 0.31);
      const torque = side * [0.85, 1, 0.72, 1.16][id];
      const free = side > 0 ? 0 : 1;
      m.hip[0] -= torque * 1.7 * load;
      m.hip[1] -= (1.25 + 0.38 * (hit.arm === 1)) * lag;
      m.bank += torque * 0.1 * load;
      m.twist -= torque * 0.116 * lag;
      m.lean -= 0.086 * load - 0.052 * lag;
      m.wrist[0] -= 2.15 * lag;
      m.feet[free][1] += lag * (row.bound ? 5 : 3);
      m.feet[free][2] -= lag * 5;
      if (f.arm) m.pitch += 0.067 * lag;
    }
    const at = { enter: 1.03, morph: 1.02, cast: 0.83, fall: 0.42, repulse: 0.67 }[mode];
    if (!at || !m.feet) return;
    const delay = [0.021, 0, 0.035, 0.008][id];
    const force = mode === 'fall' ? 1 : mode === 'repulse' ? 0.83 : mode === 'cast' ? 0.44 : 0.76;
    const load = bell(t, at, at + 0.225) * force;
    const settle = bell(t, at + 0.109, at + 0.346) * force;
    const slow = bell(t, at + delay, at + 0.288 + delay) * force;
    const free = [0, 0, 1, 1][id],
      side = free * 2 - 1;
    const shift = load - 0.27 * settle;
    if (mode !== 'fall') {
      m.hip[1] -= 2.38 * shift;
      m.hip[0] -= side * 1.31 * load;
      m.lean += 0.087 * shift;
      m.bank -= side * 0.066 * slow;
      m.wrist[1] -= 2.7 * slow;
      m.wrist[2] += 1.41 * settle;
    } else {
      // Catch the rebound with the inside knee. Avoid lifting the planted
      // spear by flexing the trailing leg instead of translating the root.
      m.hip[0] -= side * 1.24 * shift;
      m.hip[1] -= 1.1 * shift;
      m.twist += side * 0.072 * slow;
      m.bank -= side * 0.045 * slow;
      m.wrist[0] -= 1.46 * settle;
    }
    m.feet[free][1] += (id === 2 ? 2.6 : 4.2) * slow;
    m.feet[free][2] -= side * 3.42 * slow;
  }
  function skyPose(f, m, row, t, id) {
    if (row.kind === 'break' && row.prior) {
      const q = row.prior,
        k = smooth(0, 0.164, t);
      m.weight = 1;
      for (const key of ['hip', 'wrist', 'guard']) if (q[key]) m[key] = blend(q[key], m[key], k);
      if (q.feet) m.feet = m.feet.map((v, i) => blend(q.feet[i], v, k));
      for (const key of ['lean', 'twist', 'bank', 'pitch', 'arc', 'slide'])
        m[key] = mix(q[key] || 0, m[key] || 0, k);
      return;
    }
    if (!row.flight) return;
    const height = Crown.altitude(row, G.time);
    m.lift = height / Clash.scale(f);
    const air = smooth(0, 58, height),
      drop = row.kind === 'fall' ? smooth(0, 0.35, t) : 0;
    const dt = G.time - row.flight.at;
    const velocity = row.flight.speed - dt * row.flight.gravity;
    const v = clamp(mix(row.flight.incoming ?? velocity, velocity, smooth(0, 0.106, dt)) / 250, -1, 1);
    const pull = air * (1 - drop);
    const side = [1, -1, 1, -1][id];
    m.hip[1] += 6.3 * pull;
    m.lean -= pull * (0.29 + v * 0.135);
    m.bank += side * pull * (0.11 + 0.064 * v);
    m.twist += side * 0.09 * pull;
    m.feet = m.feet.map((point, i) => {
      const high = i === id % 2;
      return blend(
        point,
        [i ? 10 : -12, high ? 9 + 4 * v : 4, high ? 14 : -16 + 3 * v],
        air * (1 - 0.68 * drop),
      );
    });
    m.wrist[1] += pull * (6.2 + 2 * v);
    if (f.arm) m.guard[2] -= 1.2 * pull;
    if (row.kind === 'fall' && !row.finishing) {
      const recover = smooth(0.65, 0.99, t);
      m.weight = 1 - recover;
      m.lean *= 1 - recover * 0.48;
      m.hip[1] += recover * 15;
    }
  }
  const palettes = [
    [0xfa9625, 0xffe79e, 0x8f2522, 0x33182b],
    [0x41dbff, 0xedffff, 0x146991, 0x0d2744],
    [0xff4e18, 0xffcf56, 0xaf1c29, 0x431729],
    [0x12e7ac, 0xd0ffbd, 0x12796c, 0x122e38],
  ];
  function sliver(root, a, b, width, col, depth = width, shape = 'blade', mat = 2) {
    const h = hypot(...D(a, b));
    if (h > 0.01 && width > 0.003 && depth > 0.003)
      emit(shape, along(root, a, b), [width, h, depth], col, mat, 0, 0);
  }
  const polar = (r, a, h = 0) => [sin(a) * r, h, cos(a) * r];
  function arc(root, r, a, sweep, line, color, n, mat = 2) {
    let prev = polar(r, a);
    for (let k = 1; k <= n; k++) {
      const next = polar(r, a + (sweep * k) / n);
      sliver(root, prev, next, line, color, line, 'shaft', mat);
      prev = next;
    }
  }
  // Both the theatrical armor and the physical wheel are bound to the
  // character skeleton. Their time comes from the raid host, even on replays.
  function power(f, t) {
    return f.rite?.kind === 'morph' ? smooth(0.54, 1.043, t - f.rite.since) : f.enraged ? 1 : 0;
  }
  function inkArmor(pose, p, t, colors) {
    const [tint, light, enamel, metal] = colors;
    const { head, spine } = pose;
    const gold = 0xffb451;
    for (const k of [-1, 1]) {
      const mask = frame(head, [k * 6.3, 0, 10.6], k * 0.54, 0, 0, p);
      for (let j = 0; j < 2; j++) {
        const y = 4.12 - 9.4 * j;
        sliver(mask, [-k * 5.4, y, 0.7], [k * 7.6, y + (j ? -3.5 : 4.45), -1.9], 1.09, j ? tint : gold, 0.86);
      }
      const plate = frame(spine, [k * 5, 15.7, 3.2], k * 0.15, 0, k * 0.28, p);
      for (let j = 0; j < 3; j++) {
        const m = frame(plate, [k * (5.9 - j * 1.51), -j * 2.18, -1.5], k * 0.2, j * 0.13);
        solid(m, 'box', [0, 0, 0], [5.2, 1.9, 4.95], j === 1 ? enamel : metal, 1, 0.16);
        solid(m, 'box', [0, -0.79, 0], [5.4, 0.37, 5.13], j === 1 ? tint : gold, 1, 0.07);
      }
      const edge = frame(spine, [0, 12.68, 6.4], 0, 0, 0, p);
      sliver(edge, [0, -4, 1.2], [6.8 * k, 2.93, 0.4], 1.36, gold, 0.71, 'tip', 1);
      sliver(edge, [0, -6, 1], [6 * k, -0.4, 0.6], 0.72, tint);
    }
    const gem = frame(spine, [0, 10.42, 8.9], 0, 0, PI / 4, p);
    emit('box', gem, [2.29, 2.29, 1.13], enamel, 1, 0.12);
    emit('box', frame(gem, [0, 0, 1.17]), [1.51, 1.51, 0.6], light, 2, 0.08);
    const helm = frame(head, [0, 8.88, 10.42], 0, -0.42, 0, p);
    sliver(helm, [0, -3, 1], [0, 15, 1], 2.81, enamel, 1.63, 'blade', 1);
    sliver(helm, [0, -2, 2.94], [0, 14, 3.3], 1.33, tint);
    solid(helm, 'box', [0, 2, 3.8], [1.78, 1.78, 0.7], light, 2, 0.08, [0, 0, t * 1.81], 0);
  }
  // A capped bearing with a recessed luminous race. All axles point along
  // local Y, including the wheel behind the shoulders.
  function bearing(base, radius, depth, shell, trim, light, spin) {
    emit('shaft', base, [radius, depth, radius], shell, 1, 0.09, 0);
    const rim = frame(base, [0, depth, 0], spin);
    emit('halo', rim, [radius * 0.86, radius * 0.88, radius * 0.86], trim, 1, 0.05, 0);
    emit('shaft', rim, [radius * 0.57, 0.22, radius * 0.57], 0x111322, 1, 0.05, 0);
    solid(rim, 'box', [0, 0.32, 0], [radius * 0.36, 0.18, radius * 0.36], light, 2, 0.02, null, 0);
  }
  const trimMetal = [0xffc470, 0xc7e5f5, 0xff9b44, 0xd5e9bb];
  // Segment the mask around the eye slits. The moving jaw yields after the
  // chest absorbs a blow. The two temple rotors drive separate brow plates.
  function faceplate(head, k, id, colors, p, lag, t) {
    const [tint, light, enamel, metal] = colors,
      trim = trimMetal[id];
    const eye = frame(head, [k * 6.12, 0, 11.21], k * 0.5, 0, k * (0.21 + lag * 0.036));
    const brow = frame(eye, [0, 3.52, 1.1], 0, -0.14);
    solid(brow, 'box', [0, 0, -0.54], [5.54, 1.06, 1.15], metal, 1, 0.15);
    solid(brow, 'box', [0, 0.58, 0.61], [5.46, 0.24, 0.16], trim, 1, 0.03);
    sliver(brow, [-4.3 * k, -0.78, 0.72], [5.12 * k, -0.46, 0.72], 0.32, tint, 0.26);
    // A separate brow silhouette keeps each school legible even without
    // a weapon on screen. Anchor each crest between temple and crown.
    const ridge = frame(head, [0, 6.4, 11.85], 0, -0.5);
    if (id === 0) {
      sliver(ridge, [0, 0, 1], [k * 9.81, 5.76, -1.91], 1.34, trim, 0.74, 'blade', 1);
    } else if (id === 1) {
      sliver(ridge, [k * 1.61, -1.64, 0.38], [k * 9.4, 13, -1.56], 2.48, metal, 1.24, 'blade', 1);
      sliver(ridge, [k * 1.61, -1.64, 1.38], [k * 9.4, 13, -1.16], 1.47, tint, 0.83);
      sliver(ridge, [k * 7.16, -0.6, -1.5], [k * 14.31, 8.71, -3.29], 1.63, trim, 0.9, 'blade', 1);
    } else if (id === 2) {
      for (let j = 0; j < 3; j++) {
        const tooth = frame(
          head,
          [k * (2.57 + 3.05 * j), 9.33 - j * 0.68, 8.93 - 1.28 * j],
          k * 0.27,
          -0.57,
          k * -0.19,
        );
        solid(tooth, 'box', [0, 0, 0], [1.67, 3.73, 1.41], metal, 1, 0.08);
        solid(tooth, 'box', [0, -0.14, 1.48], [0.98, 2.21, 0.21], enamel, 1, 0.03);
        solid(tooth, 'box', [0, -0.75, 1.72], [0.51, 1.13, 0.18], tint, 2, 0, null, 0);
      }
    } else {
      const wing = frame(head, [k * 2, 4.3, 12.19], k * 0.62, -0.18, k * (0.33 + 0.12 * p));
      for (let i = 0; i < 2; i++) {
        const tip = [k * (18.51 - i * 4), 2.57 + i * 6.32, -4.78 - i * 2.62];
        sliver(wing, [0, i * 1.46, 0], tip, 2.6, enamel, 1.4, 'blade', 1);
        sliver(wing, [k * 1.89, i * 1.46, 1.31], A(tip, [0, 0, 0.6]), 1.32, tint, 0.68);
      }
    }
    const chin = frame(head, [k * 5.35, -5.76 - 0.64 * lag, 10.81], k * 0.39, 0.45, -k * 0.09);
    solid(chin, 'box', [0, 0, 0], [4.16, 2.01, 1.07], metal, 1, 0.13);
    sliver(chin, [-4.14 * k, -1, 1.2], [4.67 * k, 1.54, 1.1], 1.32, enamel, 0.67, 'blade', 1);
    for (let i = 0; i < 3; i++)
      solid(
        chin,
        'box',
        [(i * 0.98 - 2.7) * k, -0.53 + i * 0.36, 1.43],
        [0.21, 0.52, 0.14],
        i === 2 ? light : tint,
        2,
        0,
        null,
        0,
      );
    const hub = frame(head, [k * 12.1, 0.72, -0.1], 0, 0, (-k * PI) / 2);
    bearing(hub, 4.02 + 0.35 * p, 2.26, metal, trim, tint, k * (0.68 + t * 0.37));
    const hinge = frame(head, [k * 12.51, 2.1, -0.5], k * 0.17, -0.38, k * (0.1 - 0.25 * p + 0.06 * lag));
    const top = [
      [4.1, 10, -0.5],
      [6.4, 16, 1],
      [6, 9, -6],
      [5.8, 5, -10],
    ][id];
    const tip = [k * top[0], top[1] * (1 + 0.18 * p), top[2]];
    sliver(hinge, [0, 0, 0], tip, 1.84, metal, 2.37, 'blade', 1);
    sliver(hinge, [0, 0.85, 2], A(tip, [0, 0.02, 0.97]), 0.69, trim, 0.58, 'blade', 1);
    sliver(hinge, [0, 2, 2.16], A(tip, [0, -0.62, 1.1]), 0.34, tint);
  }
  // Distinct shoulder tools share the same socket: stepped lamellae, spear
  // fins, a vented turbine and a folding fan. No input to the IK chains.
  function pauldron(spine, k, id, colors, p, load, lag, t) {
    const [tint, light, enamel, metal] = colors,
      trim = trimMetal[id];
    const shoulder = frame(spine, [k * 9.02, 15.42, 1.93], k * 0.31, -load * 0.07, k * (0.12 + load * 0.09));
    const mount = frame(shoulder, [0, 0, 3.07], 0, PI / 2);
    bearing(mount, id === 2 ? 4.42 : 3.32, 1.37, metal, trim, light, k * (t * 0.81 + load * 0.42));
    const hinge = frame(
      shoulder,
      [k * 1.6, 1.8, -1.04],
      k * 0.12,
      0.035,
      -k * (0.11 + 0.18 * lag - 0.29 * p),
    );
    if (id === 0) {
      for (let i = 0; i < 3; i++) {
        const plate = frame(
          hinge,
          [k * (2.2 + i * 1.29), 2.7 - i * 2.28, -0.06 - i * 0.9],
          k * 0.05,
          i * 0.14,
          -k * i * 0.09,
        );
        solid(plate, 'box', [0, 0, 0], [4.73 - i * 0.5, 1.11, 4.2], i === 1 ? enamel : metal, 1, 0.14);
        solid(plate, 'box', [0, -0.52, 0], [4.91 - i * 0.5, 0.29, 4.38], trim, 1, 0.04);
        solid(plate, 'box', [k * 2, 0.32, 4.29], [1.5, 0.2, 0.17], tint, 2, 0.03, null, 0);
      }
    } else if (id === 1) {
      for (let i = 0; i < 3; i++) {
        const start = [1.2 * k, 1, i * 3.2 - 2.9];
        const tip = [k * (8.2 + i * 2.5), 6.4 + i * 2.33 + 4.7 * p, -4 + i * 2.51];
        sliver(hinge, start, tip, 2.33, metal, 1.36, 'blade', 1);
        sliver(hinge, A(start, [0, 0, 1.16]), A(tip, [0, 0, 0.26]), 1.2, trim, 0.61, 'blade', 1);
        sliver(hinge, A(start, [k * 1.27, 0, 1.52]), A(tip, [0, -0.3, 0.6]), 0.46, tint);
      }
    } else if (id === 2) {
      const vent = frame(hinge, [k * 3, 0.1, 0], 0, 0.12, -k * 0.13);
      solid(vent, 'box', [0, 0, 0], [4.37, 3.74, 4.85], enamel, 1, 0.16);
      solid(vent, 'box', [0, 0.15, 0], [4.54, 3.1, 5.01], metal, 1, 0.12);
      for (let i = -1; i <= 1; i++) {
        const lid = frame(vent, [0.86 * k, 1.87 * i, 5], 0, 0.2 + 0.61 * p + 0.27 * lag);
        solid(lid, 'box', [0, 0, 0], [2.77, 0.46, 0.27], tint, 2, 0, null, 0);
        solid(lid, 'box', [0, 0.61, 0.23], [2.93, 0.27, 0.61], trim, 1, 0.05);
      }
    } else {
      for (let i = 0; i < 4; i++) {
        const feather = frame(
          hinge,
          [1.3 * k, 0, -i * 1.28],
          k * (0.17 + 0.05 * i),
          0,
          k * (0.32 - i * 0.19 + lag * 0.14),
        );
        const tip = [k * (12.3 + 1.17 * i + 3.13 * p), 7.4 - i * 1.32, -4];
        sliver(feather, [0, 0, 0], tip, 2.36, metal, 1.24, 'blade', 1);
        sliver(feather, [1.71 * k, 0, 1.08], A(tip, [0, 0, 0.61]), 1.34, enamel, 0.82, 'blade', 1);
        sliver(feather, [1.4 * k, 0.25, 1.83], A(tip, [0, -0.15, 0.73]), 0.41, tint);
      }
    }
  }
  function armor(f, rig, p, t, colors, age) {
    const [tint, light, enamel, metal] = colors;
    const id = f.variant || 0,
      trim = trimMetal[id];
    const { head, spine } = rig;
    const mode = f.rite?.kind;
    const cue = { enter: 1.03, morph: 1.02, cast: 0.83, fall: 0.42, break: 0, repulse: 0.67 }[mode];
    const dt = min(t - (f.flinchAt ?? -8), age >= cue ? age - cue : 8);
    const load = bell(dt, 0, 0.209),
      lag = bell(dt, 0.049, 0.352);
    for (const k of [-1, 1]) {
      faceplate(head, k, id, colors, p, lag, t);
      pauldron(spine, k, id, colors, p, load, lag, t);
      const ribs = frame(spine, [k * 4.66, 10.7, 3.15], k * 0.38, 0, -k * (0.037 + 0.08 * load));
      for (let i = 0; i < 3; i++) {
        const plate = frame(ribs, [0, 3.76 - i * 2.9, -i * 0.05], 0, -0.03, k * (0.19 + i * 0.11));
        solid(plate, 'box', [0, 0, 0], [3.5 - i * 0.39, 1.45, 1.26], i === 0 ? enamel : metal, 1, 0.12);
        solid(
          plate,
          'box',
          [0, -0.97, 1.23],
          [3.39 - i * 0.39, 0.24, 0.19],
          i === 1 ? tint : trim,
          i === 1 ? 2 : 1,
          0.02,
          null,
          0,
        );
      }
      sliver(spine, [k * 5.14, 2.6, 3.93], [k * 7.75, 10.08, 2.09], 1.04, trim, 1.06, 'rod', 1);
      sliver(spine, [k * 3.38, 2.01, 5.45], [k * 5.68, 6.19, 3.86], 0.72, tint, 0.64, 'rod');
    }
    const core = frame(spine, [0, 10.95, 4.94 - 0.52 * load], 0, PI / 2);
    bearing(core, 4.48, 1.43, metal, trim, load > 0.55 ? 0xffffff : light, t * (0.76 + p * 2));
    // Open four iris blades over the sternum. At full charge the aperture
    // exposes the inner light and the blades nest behind the breastplate.
    for (let i = 0; i < 4; i++) {
      const jaw = frame(core, [0, 1.69, 0], (i * PI) / 2 + 0.45 * p);
      solid(jaw, 'box', [0.24, 0, 2.51 + p * 0.73 - 0.29 * lag], [1.58, 0.29, 0.5], enamel, 1, 0.07);
      solid(jaw, 'box', [0, 0.32, 2.38 + p * 0.73 - 0.29 * lag], [1.42, 0.13, 0.15], tint, 2, 0, null, 0);
    }
    if (p > 0.008) {
      const helm = frame(head, [0, 8.88, 10.42], 0, -0.42, 0, p);
      sliver(helm, [0, -3, 1], [0, 15, 1], 2.81, enamel, 1.63, 'blade', 1);
      sliver(helm, [0, -2, 2.94], [0, 14, 3.3], 1.33, tint);
      solid(helm, 'box', [0, 2, 3.8], [1.78, 1.78, 0.7], light, 2, 0.08, [0, 0, t * 1.81], 0);
    }
  }
  // Use wheelFrame's floor-safe bearing plane. Counter-rotate the housing to
  // keep the two telescoping links bolted to the armour as the disc spins.
  function transmission(f, rig, ring, t, p, colors) {
    const [tint, light, enamel, metal] = colors,
      id = f.variant || 0;
    const stator = frame(ring, Ink3.zero, -0.37 * t);
    const s = hypot(...stator[1]);
    const collapse = 1 - opacity(f, t);
    const shock = bell(t - (f.flinchAt ?? -2), 0, 0.29);
    for (const k of [-1, 1]) {
      const a = pt(rig.spine, [5.2 * k, 13.64, -4.15]);
      const b = pt(stator, [6.43 * k, 2.6, 0]);
      const end = blend(a, b, 1 - collapse * 0.68);
      // Rod and sleeve share an axis, overlap by a constant fraction and
      // slide with the true distance between spine and rising hub.
      sliver(I, a, blend(a, end, 0.61), 1.63 * s, metal, 1.63 * s, 'shaft', 1);
      sliver(I, blend(a, end, 0.51), end, 0.99 * s, trimMetal[id], 0.99 * s, 'shaft', 1);
      sliver(I, blend(a, end, 0.52), blend(a, end, 0.59), 1.8 * s, tint, 1.8 * s, 'shaft');
    }
    if (collapse > 0.998) return;
    const axle = frame(stator, [0, -4.1, 0]);
    bearing(axle, 6.82, 7.24, enamel, trimMetal[id], light, t);
    // Exposed rear clutch: the boss turns away often on a second kick.
    const clutch = frame(stator, [0, -4, 0], 0, PI);
    bearing(clutch, 6.26, 1.03, metal, trimMetal[id], tint, -t * 0.96);
    for (let i = 0; i < 6; i++) {
      const pawl = frame(clutch, [0, 1.1, 0], (i * TAU) / 6 - t * 0.96);
      solid(pawl, 'box', [0, 0, 4.14], [0.71, 0.43, 0.72], trimMetal[id], 1, 0.04, null, 0);
    }
    const n = [8, 6, 5, 9][id];
    const rotor = frame(ring, Ink3.zero, [0.29, -0.93, 0.78, -1.31][id] * t + shock * 0.12);
    for (let i = 0; i < n; i++) {
      const seat = frame(rotor, Ink3.zero, (i * TAU) / n);
      const gap = 3.34 * p + 3.17 * shock;
      const sweep = [4, -3, 6, -9][id];
      const start = [0, 0, 5],
        end = [sweep, 0, 32.8];
      sliver(seat, start, end, 1.23, metal, 0.98, 'rod', 1);
      sliver(seat, [0, 1.04, 6.1], [sweep * 0.87, 0.91, 28.5], 0.41, trimMetal[id], 0.45, 'blade', 1);
      const piston = frame(seat, [0.66 * sweep, 0, 21.5 + gap], 0.033 * sweep);
      solid(piston, 'box', Ink3.zero, [1.85, 1.54, 3.57], enamel, 1, 0.12);
      solid(piston, 'box', [0, 0, 1.26], [2.03, 1.68, 0.45], tint, 2, 0.01, null, 0);
    }
  }
  // Open a second layer of tapered vanes behind the hub. Bias long points
  // toward the sky so they clear the floor even in a kneeling stance.
  function vanes(ring, p, t, colors, mode, age, row, school) {
    const [tint, light, enamel, metal] = colors;
    const open = mode === 'enter' ? smooth(0.3, 1.03, age) : 1;
    const release = mode === 'cast' ? sin(PI * smooth(0.13, 1.06, age)) : 0;
    const breakage =
      mode === 'break'
        ? smooth(0.01, 0.29, age) * (1 - (row.formed ? 0 : smooth(0.9, 1, age / row.duration)))
        : ['chain', 'finish', 'fall'].includes(mode)
          ? 1
          : 0;
    const out = mode === 'fall' ? smooth(0.34, 0.87, age) : 0;
    const grow = max(p, release, (mode === 'enter' ? 1 - smooth(1.04, 1.53, age) : 0) * open);
    if (grow < 0.003 && !breakage) return;
    const spin = [-0.81, -0.34, 0.58, -1.13][school];
    const disperse = [-3.12, 0.14, 0.67, 2.61][school];
    const disc = frame(ring, [0, -2, 0], spin * t - open * 0.8 - 2.25 * release + out * disperse);
    const scale = hypot(...disc[1]);
    const n = [12, 12, 10, 16][school];
    for (let j = 0; j < n; j++) {
      const a = (j * TAU) / n;
      const yaw = frame(disc, Ink3.zero, a);
      const limit = max(0, yaw[2][1] / scale);
      const scatter = [-33, 26 + 18 * sin(7 * j), 18 + 17 * (j % 2), 11 + 29 * limit][school];
      const reach = 38 + breakage * (4.4 + sin(23 * j + 2 * t) * 2.8) + out * scatter;
      const clearance = disc[3][1] / scale - 7.4 - out * 6.52;
      const r = min(reach, clearance / max(0.12, -yaw[2][1] / scale));
      const h = limit ** 0.61;
      const m = frame(yaw, [0, -out * 25, r], breakage * 0.38 * sin(3 * j) + out * 2.01);
      const b = max(grow, breakage) * smooth(0.14, 9.5, m[3][1] / scale) * (school === 0 ? 1 - out : 1);
      if (b < 0.003) continue;
      const len = (5 + 26 * h + (j % 2 ? 0 : 11 * h) + release * 9 * h) * b;
      let tip = [[-7 - 4 * h, 0, 6 + 1.6 * sin(t * 17 + j), -16 - 7 * h][school] * b, -3.3 * b, len];
      const down = m[3][1] - pt(m, tip)[1];
      if (down > 0) tip = M(tip, clamp((m[3][1] - scale * 2.35) / down));
      sliver(m, [0, 0, 0], tip, 4.34 * b, metal, 1.85 * b, 'blade', 1);
      sliver(m, [0.68, 0.97, 0], A(tip, [1.5, 0.68, 0]), 2.33 * b, tint, 0.99 * b);
      sliver(m, [1.1, 1.48, 0], A(tip, [1.23, 1.4, -1]), 0.66 * b, light);
      const pivot = frame(m, [0, 1.45, 2], PI / 4);
      emit('box', pivot, [2.1 * b, 1.8 * b, 2.1 * b], enamel, 1, 0.07, 0);
      emit('box', frame(pivot, [0, 1.83, 0]), [1.23 * b, 0.63 * b, 1.23 * b], light, 2, 0, 0);
      if (!breakage) arc(disc, 44.62, a + 0.028, 3.6 / n, 0.42 * b, light, 4);
    }
  }
  // A floor imprint is built of actual radial prisms and broken strokes.
  // It is pinned to the paving stones rather than the levitating root.
  function seal(f, root, colors, age, impact, t) {
    const [tint, light, enamel] = colors;
    const p = smooth(0, impact * 0.58, age) * (1 - smooth(impact, impact + 0.41, age));
    if (p < 0.003) return;
    const burst = smooth(impact - 0.015, impact + 0.4, age);
    const s = hypot(...root[1]);
    const floorM = frame(I, [f.x, 1.2, f.y], t * 0.78 + burst * 0.48, 0, 0, s);
    const r = (49 + 7 * sin(t * 4.2) + burst * 48) * (1.24 - 0.24 * p);
    for (let j = 0; j < 8; j++) {
      const a = (j * TAU) / 8;
      const disc = frame(floorM, Ink3.zero, a);
      arc(disc, r, 0.081, 0.56, 1.61 * p, enamel, 5, 1);
      arc(disc, r - 1.8, 0.081, 0.56, 0.73 * p, light, 5);
      arc(disc, r - 15, 0.022, 0.696, 0.58 * p, tint, 5);
      for (let h = 0; h < 3; h++) {
        const z = r + 4 + 3 * h;
        if (j & (1 << h)) {
          for (let q of [-1, 1])
            sliver(disc, [q * 1.5, 0, z], [q * 6.1, 0, z], p * 0.77, tint, p * 0.77, 'shaft');
        } else sliver(disc, [-6.1, 0, z], [6.1, 0, z], p * 0.77, tint, p * 0.77, 'shaft');
      }
      const angle = a + 0.78;
      const v = smooth(impact - 0.24, impact, age);
      const h = (25 + 13 * sin(13 * j)) * p * (1 - v * 0.92);
      const u = polar(r - 6, angle);
      if (h > 1) sliver(floorM, u, A(u, [0, h, 0]), 1.22 * p, j % 2 ? tint : light, 0.97 * p);
    }
  }
  function gather(palm, t, mode, age, impact, colors) {
    const [tint, light, enamel] = colors;
    const p = smooth(0.023, 0.54, age) * (1 - smooth(impact, impact + 0.22, age));
    if (p < 0.005) return;
    const release = smooth(impact - 0.02, impact + 0.21, age);
    const center = frame(palm, [0, 1.3, 3.8 + release * 21], -0.16, PI * 0.47 + 0.26 * sin(t * 4), 0, p);
    const r = 10 + 1.33 * sin(t * 13) + 22 * release;
    const orb = frame(center, [0, 1.5, 0], t * 3.2);
    for (let i = 0; i < 3; i++) {
      const section = frame(orb, [0, 0, 0], (TAU * i) / 3, 0.46);
      arc(section, r, 0.05, 1.37, 1.52, enamel, 6, 1);
      arc(section, r + 0.37, 0.05, 1.52, 0.88, light, 6);
      solid(section, 'box', [0, 0, r], [1.8, 1.24, 1.8], tint, 2, 0.07, [PI / 4, 0, 0], 0);
    }
    const core = 4.3 + 1.39 * sin(t * 11);
    emit('pearl', frame(center, [0, 3, 0]), [core, core, core], light, 2, 0, 0);
    if (mode === 'cast') {
      const z = release * 63;
      for (let j = 0; j < 6; j++) {
        const angle = t * 5.32 + (j * TAU) / 6;
        sliver(
          center,
          polar(r + 1.2, angle, 0),
          polar(r + z * 0.47, angle + release * 0.5, z),
          1.4,
          j % 2 ? tint : light,
        );
      }
    }
  }

  // A single contact point in host coordinates seeds a deterministic fan.
  // Travel and gravity use game time so sparks remain attached in slow motion.
  function impactFx(f, q, age, colors, heavy) {
    const duration = heavy ? 0.46 : 0.28;
    if (age < 0 || age > duration) return;
    const [tint, light, enamel] = colors;
    const origin = [q.x, q.z, q.y],
      t = age / duration;
    const normal = atan2(q.x - f.x, q.y - f.y);
    const tr = frame(I, origin, normal, 0, 0, heavy ? 1.33 : 1);
    const fresh = 1 - smooth(0.025, 0.112, age);
    if (fresh > 0) {
      emit('pearl', tr, [7 * fresh, 7 * fresh, 7 * fresh], light, 2, 0, 0);
      for (let i = 0; i < 4; i++) {
        const a = (i * PI) / 2 + 0.55;
        sliver(tr, [0, 0, 0], [cos(a) * 31 * fresh, sin(a) * 31 * fresh, 4 * fresh], 2.35 * fresh, tint);
      }
    }
    for (let j = 0; j < (heavy ? 21 : 14); j++) {
      const a = 2.4 * j + (q.pid || 0),
        r = 21 + 61 * (0.5 + 0.5 * sin(j * 43.5));
      const v = 1 - smooth(0.21 + 0.2 * sin(31 * j), 1, t);
      const dir = [cos(a) * r, sin(a) * r * 0.79 + 14, 7 + 19 * abs(cos(a * 4))];
      const fly = (u) => A(M(dir, u), [0, -31 * u * u, 0]);
      const point = fly(t);
      if (pt(tr, point)[1] < 1.5) continue;
      sliver(
        tr,
        point,
        fly(max(0, t - 0.22)),
        (j % 3 ? 0.88 : 1.8) * v,
        [light, enamel, tint][j % 3],
        0.86 * v,
      );
    }
  }

  // When two or more blades actually connect, a crack runs around the
  // outside of the wheel for each landing, in player order. Keep the path
  // behind the shoulders so the players' reactions remain legible.
  function rupture(row, ring, t, colors) {
    if (row.points?.length < 2) return;
    const [tint, light] = colors;
    const n = row.points.length;
    for (let i = 0; i < n; i++) {
      const stamp = row.points[i];
      const u = clamp((t - stamp.t) / 0.5);
      const burst = 1 - smooth(0.33, 1, u);
      if (!burst) continue;
      const start = (TAU * i) / n;
      const sweep = (i % 2 ? 1 : -1) * smooth(0, 0.55, u) * 1.87;
      const edge = frame(ring, [0, 2, 0], start);
      const radius = 38 + 4 * u;
      arc(edge, radius, 0, sweep, 1.48 * burst, light, 9);
      for (let j = -1; j <= 1; j++) {
        const m = frame(edge, polar(radius, sweep), sweep + 0.23 * j);
        const intensity = burst * (j ? 0.72 : 1);
        sliver(m, [0, 0, 0], [j * 9, 1, 23 * intensity], 1.63 * intensity, j ? tint : light);
      }
    }
  }
  function scatter(f, root, colors, age, mode) {
    const [tint, light, enamel] = colors;
    const fall = mode === 'fall',
      breakage = mode === 'break';
    const span = fall ? 0.59 : 0.54;
    if (age < 0 || age >= span) return;
    const progress = age / span,
      v = 1 - smooth(0.43, 1, progress);
    const size = hypot(...root[1]),
      m = frame(I, [f.x, 1.38, f.y], PI / 2 - f.rite.dir, 0, 0, size);
    const height = breakage ? 41 : mode === 'morph' ? 55 : 3;
    for (let j = 0; j < 32; j++) {
      const a = j * 2.4;
      const initial = breakage ? polar(37, a, -24) : polar(12, a);
      const start = breakage ? [initial[0], height + initial[2], -24] : [initial[0], height, initial[2]];
      const speed = 43 + 28 * cos(2.06 * j);
      const velocity = polar(speed, a, (fall ? 48 : 35) + 31 * cos(j * 23.21));
      const travel = (u) => A(start, A(M(velocity, u), [0, -67 * u * u, 0]));
      const point = travel(progress);
      if (point[1] < 1.9) continue;
      if (j % 3) sliver(m, point, travel(max(0, progress - 0.18)), 1.42 * v, j % 2 ? light : tint, 0.84 * v);
      else
        solid(
          m,
          'chip',
          point,
          [1.8 * v, 5.75 * v, 1.74 * v],
          enamel,
          1,
          0.06,
          [a, progress * 9, progress * 3],
          0,
        );
    }
    for (let i = 0; i < 6; i++) {
      const r = 14 + 95 * sqrt(progress);
      arc(m, r, (i * PI) / 3 + 0.31 * progress, 0.71, v, tint, 7);
    }
  }
  function opacity(f, t) {
    const row = f.rite;
    if (!row) return 1;
    const age = t - row.since;
    if (row.kind === 'break')
      return (
        1 - 0.68 * smooth(0.04, 0.24, age) * (1 - (row.formed ? 0 : smooth(0.88, 1, age / row.duration)))
      );
    if (row.kind === 'chain' || row.kind === 'finish') return 0.32;
    if (row.bound && row.kind === 'fall' && !row.finishing) return 0.32 + 0.68 * smooth(0.49, 0.98, age);
    if (row.kind === 'fall') return 0.32 * (1 - smooth(0.15, 0.42, age));
    if (row.kind === 'enter') return smooth(0.015, 0.46, age);
    return 1;
  }
  function armature(f, root, rig, m) {
    const base = pt(rig.spine, [6.31, 15, 0]);
    const grip = blend([13, -10, 9], m.guard, m.weight);
    const hand = [
      root[0],
      root[1],
      root[2],
      A(base, Ink3.dir(root, M(grip, min(1, 23.965 / hypot(...grip))))),
    ];
    if (!f.arm) return hand;
    return Clash.shaftFrame(hand, Ink3.zero, m, f.arm);
  }
  function radiant(f, root, rig, socket, ground, age, mode, hit, colors) {
    const [tint, light, enamel] = colors,
      fall = mode === 'fall';
    if (!fall) seal(f, root, colors, age, hit, G.time);
    const size = phase(age, 0, hit * 0.51, hit + 0.022, hit + 0.38);
    if (size < 0.004) return;
    const push = smooth(hit - 0.04, hit + 0.34, age);
    const center = blend(pt(root, rig.palm), socket[3], 0.5);
    const both = [...root.slice(0, 3), center];
    const stage = frame(both, [0, fall ? 1 : -4.3, 9 + push * 34], 0, 0.05, 0.06 * sin(5 * age));
    const radius =
      (mode === 'cast' ? 25 : mode === 'enter' ? 16 : 21) * (fall ? 1 - push : 1 + push * 1.56) * size;
    let prev;
    for (let j = 0; j <= 52; j++) {
      const a = (TAU * j) / 52;
      const point = [radius * sin(a), radius * 0.36 * sin(2 * a), 3 * cos(a)];
      if (j) {
        sliver(stage, prev, point, (j % 13 ? 1.11 : 1.54) * size, enamel, 0.94 * size, 'shaft', 1);
        sliver(
          stage,
          A(prev, [0, 0, 0.86]),
          A(point, [0, 0, 0.86]),
          0.56 * size,
          j % 4 ? light : tint,
          0.56 * size,
          'shaft',
        );
      }
      prev = point;
    }
    if (mode === 'cast') {
      for (const palm of [frame(root, rig.palm), socket]) gather(palm, G.time, mode, age, hit, colors);
    } else {
      for (let j = 0; j < 6; j++) {
        const a = age * 5 + (j * TAU) / 6;
        const p = [radius * sin(a), radius * 0.36 * sin(2 * a), 3 * cos(a) + 1.6];
        solid(stage, 'box', p, [1.71 * size, 1.71 * size, 1.71 * size], light, 2, 0.06, [0, 0, a], 0);
      }
    }
    if (fall) {
      const collapse = smooth(0.16, 0.83, age);
      for (let j = 0; j < 6; j++)
        arc(ground, 76 * (1 - collapse) + 6, 0.33 * age + (j * PI) / 3, 0.88, size, light, 7);
    }
  }

  function icicle(root, pos, end, r, colors) {
    const [cyan, white, blue, navy] = colors;
    sliver(root, pos, end, r, blue, 0.88 * r, 'blade', 1);
    sliver(root, A(pos, [0.41 * r, 0, 0.31 * r]), end, 0.68 * r, cyan, 0.64 * r, 'blade', 1);
    sliver(root, A(pos, [0.42 * r, 0, 0.81 * r]), end, 0.18 * r, white);
  }
  function frost(f, root, rig, shaft, ground, age, mode, hit, colors) {
    const cast = mode === 'cast',
      fall = mode === 'fall',
      morph = mode === 'morph';
    const release = age - hit;
    const power = phase(age, 0.04, hit * 0.76, hit + 0.03, hit + 0.47);
    if (power < 0.002) return;
    const head = Arms.reach(f.arm);
    if (!fall) {
      const collar = frame(shaft, [0, head - 16, 0], age * 7);
      for (let j = 0; j < 6; j++) {
        const a = (TAU * j) / 6;
        const r = (6 + 3 * sin(age * 6)) * power;
        icicle(collar, polar(r * 0.41, a), polar(r, a, 13 * power), 1.64 * power, colors);
      }
    }
    const base = pt(shaft, [0, -Arms.butt[f.arm], 0]);
    const anchor = [...ground.slice(0, 3), [base[0], 1.42, base[2]]];
    const count = cast ? 10 : 12;
    for (let j = 0; j < count; j++) {
      const angle = (TAU * j) / count;
      const delay = cast ? j * 0.019 : 0.03 * sin(j * 2);
      const growth = cast ? smooth(-0.018, 0.086, release - delay) : smooth(-0.021, 0.147, release - delay);
      const ice = power * (cast ? growth : 0.23 + 0.77 * growth);
      if (ice < 0.002) continue;
      const back = 1 - smooth(-0.45, 0.75, cos(angle));
      const basis = cast
        ? frame(ground, [0, 0, 22 + 10 * j])
        : frame(morph || fall ? ground : anchor, Ink3.zero, angle);
      const x = cast ? (j % 2 ? 1 : -1) * (4 + 2 * cos(j)) : 0;
      const z = cast ? 0 : fall ? 39 : morph ? 48 : 26;
      const h = cast ? 23 + 9 * sin(j) : morph ? 11 + 44 * back : fall ? 5 + 32 * back : 12 + 22 * back;
      const tip = [x + (cast ? x * 0.43 : 2), h * ice, z + ice * (cast ? 10 : 7)];
      icicle(basis, [x, 0, z], tip, ice * (morph ? 6 : 4.28), colors);
      if (!cast) {
        const frost = power * (1 - growth) + 0.18 * power;
        sliver(basis, [0, 0, 4], [0, 0, z], frost, colors[0], frost, 'shaft');
        for (const k of [-1, 1])
          sliver(basis, [0, 0, z * 0.47], [k * z * 0.14, 0, z * 0.68], 0.72 * frost, colors[1]);
      }
    }
    for (let j = 0; j < 22; j++) {
      const theta = j * 2.4;
      const burst = clamp(release / 0.5);
      const p = polar(
        27 + burst * 35 + 12 * sin(42 * j),
        theta + 0.7 * age,
        38 + 26 * sin(age * 3 + j) + 36 * burst,
      );
      const r = 1.62 * power;
      solid(
        ground,
        'chip',
        p,
        [r, 2.8 * r, r],
        j % 2 ? colors[0] : colors[1],
        1,
        0.1,
        [theta, 7 * age, 3 * age],
        0,
      );
    }
  }

  function flame(base, p, r, h, t, j, colors) {
    const [red, gold, enamel] = colors;
    const flare = [
      sin(t * 14 + j) * h * 0.26,
      h * (1 + 0.21 * cos(t * 25 + 3.8 * j)),
      cos(t * 15 + j) * h * 0.27,
    ];
    const shoulder = A(p, M(flare, 0.59));
    for (let k of [-1, 1]) {
      const root = A(p, [k * r * 0.67, 0, r * 0.29]);
      const wick = A(shoulder, [-k * r * 1.26, h * (k > 0 ? 0.26 : 0.12), 0]);
      sliver(base, root, wick, 0.49 * r, red, 0.45 * r);
      sliver(base, A(root, [0, 0, 0.41 * r]), blend(root, wick, 0.73), 0.26 * r, gold, 0.2 * r);
    }
    sliver(base, p, A(p, flare), r, enamel, 0.87 * r, 'blade', 1);
    sliver(base, A(p, [0, 0, 0.43 * r]), A(p, M(flare, 1.02)), r * 0.73, red, 0.77 * r, 'tip');
    sliver(base, A(p, [0, 0, 1.06 * r]), A(p, M(flare, 0.84)), 0.47 * r, gold);
  }
  function ember(f, root, rig, shaft, ground, age, mode, hit, colors) {
    const morph = mode === 'morph',
      fall = mode === 'fall',
      cast = mode === 'cast';
    const begin = phase(age, 0.06, hit * 0.43, hit + 0.087, hit + 0.43);
    if (begin < 0.002) return;
    const rise = smooth(hit - 0.02, hit + 0.22, age);
    const tip = Arms.reach(f.arm);
    const contact = pt(shaft, [0, tip, 0]);
    const fireRoot = fall || morph ? ground : [...ground.slice(0, 3), [contact[0], 1.4, contact[2]]];
    const spin = frame(shaft, [0, tip - 13, 0], G.time * 5);
    if (!fall) {
      for (let j = 0; j < 6; j++) {
        const a = (TAU * j) / 6;
        sliver(
          spin,
          polar(3.25, a, -13),
          polar((6 + (j % 2) * 3) * begin, a + 0.6, 12),
          1.67 * begin,
          j % 2 ? colors[0] : colors[1],
        );
      }
    }
    if (!morph && !fall && rise < 0.002) return;
    const n = cast ? 14 : 10;
    for (let j = 0; j < n; j++) {
      const a = (TAU * j) / n;
      const base = frame(fireRoot, Ink3.zero, a + 0.13 * rise);
      const h = morph ? 13 + 27 * (1 - smooth(-0.6, 0.84, cos(a))) : fall ? 8 : 10 + 12 * sin(12 * j) ** 2;
      const p = begin * (morph || fall ? 1 : rise);
      const spread = morph ? 39 : fall ? 33 : (cast ? 43 : 22) * rise;
      flame(base, [0, 1, spread], p * (j % 2 ? 3.3 : 5.7), p * h, age, j, colors);
      const start = polar(spread * 0.38, a, 0.7);
      sliver(
        fireRoot,
        start,
        polar(spread + 17 * rise, a + 0.18, 0.7),
        p * 1.3,
        j % 2 ? colors[0] : colors[1],
      );
      if (!fall) arc(base, spread + 5, 0.05, 0.33, 0.65 * p, colors[1], 4);
      for (let i = 0; i < 2; i++) {
        const u = (age * 1.35 + j * 0.46 + i * 0.56) % 1,
          size = (1 - u) * begin;
        const pos = polar(spread + u * 9, 0.27 * u * sin(41 * j), 2 + u * 47);
        sliver(base, pos, A(pos, [1, 5, 0]), 0.91 * size, i ? colors[0] : colors[1]);
      }
    }
  }

  function jade(f, root, rig, shaft, ground, age, mode, hit, colors, m) {
    const fall = mode === 'fall',
      cast = mode === 'cast',
      morph = mode === 'morph';
    const power = phase(age, 0, hit * 0.56, hit + 0.045, hit + 0.42);
    if (power < 0.003) return;
    const kick = smooth(hit - 0.09, hit + 0.34, age);
    const count = cast ? 10 : 18;
    const fan = frame(root, [0, 32, -15], age * (cast ? 5.4 : 2.3));
    for (let j = 0; j < count; j++) {
      const a = (TAU * j) / count,
        drift = sin(7 * j),
        size = power * (0.71 + 0.38 * drift);
      const base = frame(fan, Ink3.zero, a);
      const r = 46 + 9 * drift + kick * (fall ? 34 : 29);
      const y = 13 * sin(3 * a + age * 3) + (fall ? 29 * kick : 0);
      const start = [0, y, r],
        end = [(17 + drift * 8) * size, y + (fall ? 13 : 4) * size, r + 12 * size];
      sliver(base, start, end, 2.88 * size, j % 2 ? colors[2] : colors[3], 1.21 * size, 'blade', 1);
      sliver(base, [0, y + 1.23, r], A(end, [0.33, 1.3, 0.64]), 1.12 * size, colors[0]);
      if (j % 2) arc(frame(base, [0, y, 0]), r, -0.37, 0.36, 0.48 * size, colors[0], 4);
    }
    if (fall) return;
    const w = phase(age, morph ? 0.41 : 0.16, hit - 0.12, hit, hit + 0.33);
    if (w < 0.015) return;
    const alpha = Ink3.fade;
    Ink3.fade = alpha * w * (morph ? 0.44 : 0.32);
    // Two smaller, fully articulated shadows. Delayed balance lets the
    // silhouettes peel away from the real wrist at different times.
    for (let side of [-1, 1]) {
      const lag = clamp(age - (side > 0 ? 0.14 : 0.235), 0, f.rite.duration);
      const echo = { ...m };
      feather(echo, mode, lag);
      const x = side * ((morph ? 49 : 38) + 17 * kick);
      const ghost = frame(
        root,
        [x, 5 + side * 4, -8 - 18 * kick],
        side * (0.32 + 0.49 * kick),
        0,
        side * 0.13,
        0.73,
      );
      Rigs.fighter(ghost, {
        kind: 'boss',
        arm: f.arm,
        variant: f.variant,
        tech: echo,
        jump: clamp(echo.lift / 18),
        walk: 0,
        phase: 0,
        close: false,
        t: G.time - 0.151,
      });
    }
    Ink3.fade = alpha;
  }
  const pageants = [radiant, frost, ember, jade];

  function repelFx(f, m, root, ground, row, age, colors) {
    if (row.blast) {
      const impact = age - 0.67;
      scatter(f, root, colors, impact, 'repulse');
      const surge = smooth(-0.014, 0.39, impact),
        charge = smooth(-0.54, -0.046, impact),
        power = charge * (1 - smooth(0.03, 0.45, impact));
      if (power > 0.003) {
        const r = 54 - 38 * charge + 111 * surge;
        for (let j = 0; j < 12; j++) {
          const a = (j * TAU) / 12;
          const line = frame(ground, Ink3.zero, a);
          arc(line, r, 0.03, 0.37, 1.38 * power, colors[1], 5);
          sliver(line, [0, 0, r], [0, 6 + 13 * power, r + surge * 18], 2.74 * power, colors[0]);
        }
      }
      return;
    }
    const point = kickPoint(f, m);
    if (!point || m.extend < 0.06) return;
    const toe = [...root.slice(0, 3), [point.x, point.z, point.y]];
    const pivot = frame(toe, [0, 0, 1], 0, PI / 2, m.s * 0.25);
    // A three-strand wake follows the solved foot on either side. Stop
    // drawing it as the leg retracts so it can't read as a second hit.
    for (let k = -1; k <= 1; k++) {
      const line = frame(toe, [m.s * 4.1, k * 2.6, -1], 0, -0.12 * k, 0, m.extend);
      sliver(line, [0, 0, 0], [m.s * 3, 3, -12 - 5 * (1 - abs(k))], 0.92, k ? colors[0] : colors[2]);
      sliver(line, [0, 0.76, 0], [m.s * 3, 3.6, -12 - 5 * (1 - abs(k))], 0.46, colors[1]);
    }
    for (let n = 0; n < 3; n++) {
      const radius = 4 + 7 * m.extend;
      arc(pivot, radius, (n * TAU) / 3 + age * 9, 1.12, 0.71 * m.extend, colors[1], 5);
    }
  }

  function effects(f, root, rig, ring, t) {
    const row = f.rite,
      mode = row?.kind,
      age = row ? t - row.since : 0;
    const p = power(f, t),
      colors = palettes[f.variant || 0];
    if (typeof Forge !== 'undefined' && Forge.active()) {
      armor(f, rig, p, t, colors, age);
      const saved = Ink3.fade;
      Ink3.fade = saved * opacity(f, t);
      transmission(f, rig, ring, t, p, colors);
      Ink3.fade = saved;
    } else if (p > 0.006) inkArmor(rig, p, t, colors);
    if (!row && !p) return;
    const alpha = Ink3.fade;
    Ink3.fade = alpha * (mode === 'fall' && (!row.bound || row.finishing) ? 1 - smooth(0.39, 0.82, age) : 1);
    vanes(ring, p, t, colors, mode, age, row, f.variant || 0);
    Ink3.fade = alpha;
    if (!row) return;
    const at = { enter: 1.03, morph: 1.02, cast: 0.83, break: 0.042, fall: 0.42 }[mode];
    if (at !== undefined || mode === 'repulse') {
      const m = pose(f);
      const ground = [...root.slice(0, 3), [f.x, 1.4, f.y]];
      if (mode === 'repulse') repelFx(f, m, root, ground, row, age, colors);
      else if (mode !== 'break') {
        const socket = armature(f, root, rig, m);
        pageants[f.variant || 0](f, root, rig, socket, ground, age, mode, at, colors, m);
      }
      if (mode === 'break' || (!f.variant && mode !== 'repulse')) scatter(f, root, colors, age - at, mode);
    }
    if (mode === 'finish' || mode === 'fall') rupture(row, ring, t, colors);
    for (const point of row.points || [])
      impactFx(f, point, t - point.t, colors, mode === 'finish' || mode === 'fall');
  }
  return { pose, effects, opacity, kickPoint };
})();
