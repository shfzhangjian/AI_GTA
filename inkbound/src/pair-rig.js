// Paired retargeting. No screen-space collision and no cached impact point.
// Actor frames and the rigid grip are the same transforms that Rigs uses.
const PairRig = (() => {
  const { I, frame, pt, A, D, M, unit, dot, blend, bend } = Ink3;
  const limit = (v, n = 23.68) => M(v, min(1, n / max(0.001, hypot(...v))));
  const offset = (m, k, big) =>
    pt(frame(I, m.hip, m.twist, m.lean, m.bank), [k * (big ? 6.31 : 3.31), 15, 0]);
  const size = (o) => (o.kind ? Clash.scale(o) : 1.08);
  const basis = (o) => frame(I, [o.x, 0, o.y], PI / 2 - o.heading, 0, 0, size(o));
  const local = (b, v) => b.slice(0, 3).map((n) => dot(n, D(v, b[3])) / dot(n, n));
  const key = (k) => (k > 0 ? 'guard' : 'wrist');
  const large = (o) => o.kind === 'guard' || o.kind === 'brute';
  const range = [0, 64, 84, 41];
  const thickness = [0, 3.08, 2.44, 2.12];
  const peak = 0.625;
  // Split each measured exchange at its shared impulse. The two tracks
  // never get separate phase clocks, including on a slow-motion frame.
  function sample(id, i, u) {
    const take = PairData[id],
      track = take.tracks[i];
    const phase = u < peak ? (u * take.hit) / peak : take.hit + ((u - peak) * (1 - take.hit)) / (1 - peak);
    return { q: Armed.read(track, phase), plant: track.planted, phase };
  }
  const profile = (u) => smooth(0.045, 0.56, u) * (1 - smooth(0.7, 0.996, u));
  function pose(o, track, beat, u, attack, side, delta, fade, longStep = false) {
    const id = o.kind ? o.arm : o.weapon,
      k = o.kind ? 1 : -1;
    const { q, phase, plant } = track,
      w = profile(u),
      big = large(o),
      step = sin(PI * smooth(0.01, 0.92, u));
    const slipping = side !== 0;
    const drop = [0, 3.6, 1.6, 4.6][id] + [0, 4.9, 1.9, -1, 2.3][beat];
    const hip = [
      clamp(q[0] * 0.39, -4.4, 4.4) * w + side * 3.2 * w,
      26.7 + w * (clamp(q[1], 17, 29) - 26.7) * 0.63 - drop * w,
      1 + w * (clamp(q[2] * 0.52, -4, 4) + (attack ? 4.8 : -1.4)),
    ];
    const m = {
      kind: 'paired',
      paired: true,
      phase,
      track: track.i,
      weapon: id,
      weight: 1,
      s: k,
      leg: false,
      step: 0,
      hip,
      drive: w,
      flat: attack ? k * mix(1.01, 0.07, w) : -0.89,
      trail: attack && u > 0.32 && u < 0.72,
      bank: w * clamp(0.7 * q[5] - 0.24 * side, -0.39, 0.39),
      twist: k * 0.14 + w * clamp(0.58 * q[3] + (attack ? -0.35 : 0.16) * k, -0.91, 0.91),
      lean: 0.1 + w * clamp(q[4] * 0.55 + (attack ? 0.18 : -0.14) - (slipping ? 0.3 : 0), -0.43, 0.56),
      feet: [],
      knees: [],
      elbows: [],
      ext: id === 3 ? fade : 1,
      rodWeight: id === 3 ? fade : 1,
      slide: 0,
      wrist: [0, 0, 0],
      guard: [0, 0, 0],
      up: 0,
      lat: 0,
      gripSpan: clamp(q[30], 9.2, 15.1),
    };
    for (let j = 0; j < 2; j++) {
      const leg = j ? 1 : -1,
        h = 18 + 3 * j,
        z = 24 + 3 * j,
        arm = leg === k ? 6 : 12;
      const fixed = j === plant;
      const forward = clamp(q[h + 2] * 0.38, -5, 5);
      const lift = fixed ? 0 : step * clamp(0.58 * q[h + 1] + 2.1, 1, 7.2);
      const planted = fixed ? 1 : 1 - step;
      // For a long closing step, plant the leading foot before bringing
      // the trailing foot in. Interpolate only while a foot is lifted.

      const foot = [
        leg * (10.4 + (fixed ? 0 : w * clamp(abs(q[h]) * 0.32, 1, 4))) - delta[0] * planted,
        2.75 + lift,
        leg * 6 + (fixed ? 0 : forward * w) - delta[2] * planted,
      ];
      if (longStep) {
        const lead = leg > 0;
        const carry = lead ? smooth(7, 15, delta[2]) : smooth(17.5, 27, delta[2]);
        foot[0] = leg * 10.4;
        foot[1] = 2.75 + sin(PI * carry) * 6;
        foot[2] = leg * 6 - delta[2] + carry * 19;
      }
      m.feet.push(foot);
      m.knees.push(
        blend(
          [leg * 0.39, 0.13, 1],
          unit([leg * max(2, abs(q[z])), clamp(q[z + 1], 0.1, 3.5), max(4, q[z + 2])]),
          w * 0.68,
        ),
      );
      const bendAxis = D(q.slice(arm + 3, arm + 6), M(q.slice(arm, arm + 3), 0.5));
      m.elbows.push(
        blend(
          [leg * 0.67, -0.83, -0.77],
          unit([leg * max(1, abs(bendAxis[0])), clamp(bendAxis[1], -13, 4), min(-2, bendAxis[2])]),
          w * 0.68,
        ),
      );
      const xz = hypot(foot[0] - hip[0] - leg * 2.72, foot[2] - hip[2] + leg * m.twist * 2);
      hip[1] = min(hip[1], foot[1] + sqrt(max(1, 30.9 ** 2 - xz ** 2)));
    }
    // Estimate the lead hand from its own performer's wrist. Keep it on
    // the outer side of the chest while winding and when changing height.
    const shoulder = offset(m, k, big),
      arm = q.slice(6, 9);
    const lane = attack ? 14.4 : 11.1;
    const grip = [
      k * mix(12.2, lane, w) + w * clamp(arm[0] * 0.17, -2.4, 2.4),
      36.8 + clamp(arm[1] * 0.33, -4, 4) * w + (attack ? 0 : 2.2 * w),
      16.1 + w * (clamp((arm[2] - 8) * 0.25, -2.5, 3.1) + (attack ? 2.2 : 1.6)),
    ];
    const tilt = [0.37, -0.17, -0.24, 0.2, -0.08][beat];
    if (!attack) grip[1] += w * [1, -5, 0, 2, -4][beat];
    m[key(k)] = limit(D(grip, shoulder));
    m.lat = -k * (1.48 + w * (slipping ? 0.48 : 0.04));
    m.up = mix(0.19, tilt, w);
    m[key(-k)] = limit(
      blend([-k * 9, -5, 11], [clamp(q[12], -13, 13), clamp(q[13], -13, 12), clamp(q[14], 3, 19)], w * 0.69),
    );
    return m;
  }
  function rod(o, m) {
    const k = o.kind ? 1 : -1,
      b = basis(o),
      id = m.weapon;
    const shoulder = offset(m, k, large(o));
    const hand = bend(shoulder, A(shoulder, m[key(k)]), m.elbows[k > 0 ? 1 : 0], 12.35, 11.62)[1];
    const grip = frame(b, hand, m.lat, PI / 2 - m.up);
    const pole = Arms.mount(grip, id, m.ext, m.slide);
    const palm = pt(b, hand),
      a = pt(pole, [0, -Arms.butt[id], 0]),
      tip = pt(pole, [0, Arms.reach(id, m.ext), 0]);
    return { a, tip, palm, hand, b, axis: unit(D(tip, palm)), r: thickness[id] * size(o) };
  }
  function support(o, m, r) {
    const k = o.kind ? 1 : -1;
    if (m.weapon === 3) return;
    const off = offset(m, -k, large(o)),
      axis = unit(D(local(r.b, r.tip), r.hand)),
      v = D(off, r.hand);
    const c = dot(v, axis),
      reach = 23.66 ** 2 - dot(v, v) + c * c;
    if (reach <= 0) return;
    const lo = max(6.7, c - sqrt(reach)),
      hi = min(c + sqrt(reach), range[m.weapon] - m.slide - 5);
    // A drawn-in spear may put the back grip behind the leading hand.
    const revLo = max(-Arms.butt[m.weapon] - m.slide + 4, c - sqrt(reach)),
      revHi = min(-6.7, c + sqrt(reach));
    let len;
    if (lo <= hi) len = clamp(m.gripSpan, lo, hi);
    else if (revLo <= revHi) len = clamp(-m.gripSpan, revLo, revHi);
    if (len != null) {
      m[key(-k)] = D(A(r.hand, M(axis, len)), off);
      m.heldBoth = true;
    }
  }
  function arms(o, m) {
    const b = basis(o),
      rad = (large(o) ? 3.5 : o.kind === 'runner' ? 1.85 : o.kind ? 2.34 : 2.83) * size(o);
    return [-1, 1].flatMap((k) => {
      const start = offset(m, k, large(o));
      const [e, w] = bend(start, A(start, m[key(k)]), m.elbows[k === 1 ? 1 : 0], 12.35, 11.62);
      return [
        [pt(b, start), pt(b, e), rad],
        [pt(b, e), pt(b, w), rad],
      ];
    });
  }
  function bodies(o, m) {
    const out = o.kind ? Clash.body(o, G.p, m).filter((_, i) => i !== 4 && i !== 7) : Clash.hurtboxes(o, m);
    const top = pt(frame(basis(o), m.hip, m.twist, m.lean, m.bank), [0, 30.8, 0]);
    out[1] = [top, top, (large(o) ? 15.8 : 14.4) * size(o)];
    return out;
  }
  function gap(r, volumes) {
    let best = { margin: Infinity };
    for (const [a, b, rad] of volumes) {
      const q = Clash.nearest(r.a, r.tip, a, b),
        margin = q.gap - rad - r.r;
      if (margin < best.margin) best = { margin, q, rad };
    }
    return best;
  }
  function safe(o, m, others = []) {
    const volumes = bodies(o, m).concat(others),
      k = o.kind ? 1 : -1;
    // Contact normals move the whole hand goal, then an angular correction
    // handles a distal tip without asking the forearm to stretch.
    for (let i = 0; i < 9; i++) {
      const line = rod(o, m),
        { margin, q } = gap(line, volumes);
      if (margin > 0.035) return line;
      const dir = unit(D(q.x, q.y)),
        step = 0.14 - margin;
      const h = line.b.slice(0, 3).map((a) => dot(unit(a), dir));
      const lever = dot(D(q.x, line.palm), line.axis) / size(o);
      const dx = lever * (h[0] * cos(m.lat) - h[2] * sin(m.lat)) * cos(m.up);
      const dy = lever * (h[1] * cos(m.up) - sin(m.up) * (h[0] * sin(m.lat) + h[2] * cos(m.lat)));
      const amt = step / (size(o) * (225 + dx * dx + dy * dy));
      m[key(k)] = limit(A(m[key(k)], M(h, 225 * amt)));
      m.up += dy * amt;
      m.lat += dx * amt;
    }
    return rod(o, m);
  }
  // Stop at first contact with a capsule, sliding a rigid long shaft
  // through the grip. The rear length grows by exactly the lost front length.
  function contact(o, m, line, volumes) {
    let hit = null,
      first = 1;
    for (const [a, b, rad, kind] of volumes) {
      const touch = (t) => Clash.nearest(line.palm, blend(line.palm, line.tip, t), a, b);
      const width = rad + line.r + 0.019;
      if (touch(1).gap > width + 0.001) continue;
      let lo = 0,
        hi = 1;
      for (let j = 0; j < 16; j++) {
        const mid = (lo + hi) * 0.5;
        if (touch(mid).gap > width) lo = mid;
        else hi = mid;
      }
      if (hi > first) continue;
      first = lo;
      const q = touch(lo);
      hit = { kind, point: blend(q.x, q.y, line.r / width), gap: q.gap - width };
    }
    if (hit) {
      const shift = ((1 - first) * hypot(...D(line.palm, line.tip))) / size(o);
      if (m.weapon === 3) {
        const arm = key(o.kind ? 1 : -1);
        m[arm] = limit(D(m[arm], M(unit(D(local(line.b, line.tip), line.hand)), shift)));
      } else m.slide += shift;
    }
    return hit;
  }
  function solve(g, p, f, r, u) {
    const beat = r.beat,
      turn = beat === 2 || beat === 4;
    const a = turn ? p : f,
      d = turn ? f : p;
    const id = a.kind ? a.arm : a.weapon;
    const take = PairData[id];
    if (!take) return null;
    const event = take.events?.find((e) => abs(e.t - take.hit) < 0.025);
    const ai = event?.kind === 'guard' ? 1 - event.by : 0;
    const at = sample(id, ai, u),
      dt = sample(id, 1 - ai, u);
    at.i = ai;
    dt.i = 1 - ai;
    const swing = smooth(0.13, peak, u) * (1 - smooth(0.68, 0.98, u));
    const dodge = beat === 2;
    const guard = turn ? beat === 2 : beat === 0 || r.held || r.cover > g.time;
    const fade = smooth(0, 0.23, r.age);
    const offsetFrom = (o, start) => local(basis(o), [start.x, 0, start.y]).map((x) => clamp(-x, -14, 32));
    const am = pose(
      a,
      at,
      beat,
      u,
      true,
      0,
      offsetFrom(a, turn ? r.home : r.away),
      fade,
      beat === 4 && id === 3 && large(d),
    );
    const dm = pose(d, dt, beat, u, false, dodge ? 1 : 0, offsetFrom(d, turn ? r.away : r.home), fade);
    if (r.impactPhase) {
      const yieldPose = smooth(0, 0.084, u - r.impactPhase) * (1 - smooth(0.71, 0.96, u));
      const shock = yieldPose * (r.done === 'block' ? 0.52 : 1);
      dm.lean -= shock * 0.29;
      dm.twist += shock * 0.28 * (beat === 1 ? -1 : 1);
      dm.hip[1] -= shock * 1.83;
      dm.bank += shock * (beat === 1 ? 0.13 : -0.12);
      const hand = key(d.kind ? 1 : -1);
      dm[hand] = limit(A(dm[hand], [0, shock * 2.9, shock * 2]));
    }
    if (!guard || dodge || (!turn && r.open > 0)) {
      const slip = smooth(0.08, 0.42, u) * (1 - smooth(0.78, 0.99, u)) * (turn ? 1 : (r.open ?? 1));
      dm.lat = mix(dm.lat, d.kind ? -1.64 : 1.64, slip);
      dm.up = mix(dm.up, 0.07, slip);
      dm[key(d.kind ? 1 : -1)][1] += 15 * slip;
      dm[key(d.kind ? 1 : -1)][0] += (d.kind ? 1 : -1) * 5 * slip;
      dm[key(d.kind ? 1 : -1)] = limit(dm[key(d.kind ? 1 : -1)]);
    }
    const allies = [];
    for (const s of g.team || []) {
      const q = s.p;
      if (q === p || q.hp <= 0 || (dist(p, q) > 190 && dist(f, q) > 190)) continue;
      allies.push(
        [[q.x, q.form.z + 13, q.y], [q.x, q.form.z + 46, q.y], 12],
        [[q.x, q.form.z + 57, q.y], [q.x, q.form.z + 65, q.y], 17],
      );
    }
    if (dm.weapon === 3) {
      const k = d.kind ? -1 : 1;
      dm[key(k)][2] -= 6 * profile(u);
      dm[key(k)][1] -= 5 * profile(u);
    }
    // Turn the butt out to catch a heavy downward cut. A short baton
    // coming in overhand is steered past the supporting wrist.
    let lane = dm.weapon === 3 ? 9 : 11;
    if (id === 3) lane = beat === 0 ? 21 : 16;
    if (id === 3 && dm.weapon === 2 && beat === 3) lane = -11;
    if (large(a) && beat === 1) lane = dm.weapon === 3 ? -6.5 : -13;
    const def = safe(d, dm, allies),
      target =
        guard && !dodge
          ? A(def.palm, M(def.axis, lane * size(d)))
          : pt(frame(basis(d), dm.hip, dm.twist, dm.lean, dm.bank), [
              0,
              large(d) ? 3 : d.kind === 'runner' ? 5 : 10,
              0,
            ]);
    const start = rod(a, am),
      v = D(local(start.b, target), start.hand),
      k = a.kind ? 1 : -1;
    const aim = atan2(v[0], v[2]),
      elev = atan2(v[1], hypot(v[0], v[2]));
    // A spear slides forward on its axis. A staff sweeps in from one
    // side; the baton checks high, then whips over the outside wrist.
    const lift = sin(PI * swing);
    am.lat = mix(
      id === 2 ? am.lat * (1 - 0.26 * lift) : am.lat,
      aim + (dodge ? 0.61 : 0),
      smooth(0.078, 0.48, u) * (1 - smooth(0.7, 0.97, u)),
    );
    am.up =
      mix(am.up, elev, smooth(0.13, 0.49, u) * (1 - smooth(0.7, 0.94, u))) +
      lift * (1 - smooth(0.24, 0.47, u)) * [0, 0.23, 0.045, 0.65][id] * (beat === 1 ? -0.58 : 1);
    const load =
      smooth(0.055, 0.31, u) * (1 - smooth(0.46, 0.602, u)) +
      smooth(0.684, 0.802, u) * (1 - smooth(0.82, 0.99, u));
    if (id === 2) am.slide = (d.kind === 'runner' ? 62 : 52) * load;
    if (id === 1) am.slide = (large(a) || d.kind === 'runner' ? 47 : 39) * load;
    if (id === 3) {
      // Keep the segments out once snapped open. Draw the elbow back
      // instead of telescoping the weapon at each change of direction.
      am[key(k)][2] -= 14 * load;
      am[key(k)][0] += k * load * 3.2;
      am[key(k)] = limit(am[key(k)]);
      am.ext = am.rodWeight = fade;
    }
    const ar = safe(a, am, allies);
    support(d, dm, def);
    const blocks = [
      [def.a, def.tip, def.r, 'pole'],
      ...bodies(d, dm)
        .concat(arms(d, dm))
        .map((x) => [...x.slice(0, 3), 'body']),
    ];
    const strike = contact(a, am, ar, blocks);
    // A bind can slide out of a glancing contact under recoil. Keep its
    // travel limit until withdrawal so it cannot jump from rod to torso.
    if (id !== 3 && r.done === 'block' && r.stopSlide != null) {
      const bound = r.stopSlide * (1 - smooth(0.7, 0.82, u));
      if (am.slide < bound) {
        am.slide = bound;
        safe(a, am, allies);
      }
    }
    const final = rod(a, am);
    support(a, am, final);
    a.paired = am;
    d.paired = dm;
    return { strike, guard, dodge, turn, attacker: final, defender: def, am, dm, actor: a, other: d };
  }
  return { solve, rod, arms, bodies, gap, peak, profile, size };
})();
