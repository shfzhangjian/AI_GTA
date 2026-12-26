// Segment/capsule intersections in the same X, height, Z space as Rigs.
// Short sweeps are sampled by Technique.tick. Once a cut stops, reverse its
// travel to recover instead of playing the blade through the opponent.
const Clash = (() => {
  const { frame, I, A, D, M, pt, blend, dot, bend } = Ink3;
  function nearest(a, b, c, d) {
    const u = D(b, a),
      v = D(d, c),
      w = D(a, c);
    const uu = dot(u, u),
      vv = dot(v, v),
      uv = dot(u, v),
      uw = dot(u, w),
      vw = dot(v, w);
    let s = clamp((uv * vw - vv * uw) / max(0.00001, uu * vv - uv * uv));
    let t = clamp((uv * s + vw) / max(0.00001, vv));
    s = clamp((uv * t - uw) / max(0.00001, uu));
    t = clamp((uv * s + vw) / max(0.00001, vv));
    const x = blend(a, b, s),
      y = blend(c, d, t);
    return { x, y, gap: hypot(...D(x, y)), u: s, v: t };
  }
  const spot = (v) => ({ x: v[0], y: v[2], z: v[1] });
  const scale = (f) => (f.r / 18) * (f.kind === 'boss' ? 0.82 : 1);
  const facing = (f, p) =>
    f.defense?.aim ?? f.art?.aim ?? f.repel?.art?.aim ?? (f.cast ? f.aim : (f.heading ?? angle(f, p)));
  function root(f, p, m) {
    const base = frame(
      I,
      [f.x, (f.juggle?.z || Technique.stagger(f)?.z || 0) + (m?.lift || 0) * scale(f), f.y],
      PI / 2 - facing(f, p),
      0,
      0,
      scale(f),
    );
    return f.toss ? Snared.roll(base, f, m) : base;
  }
  function arm(m, k, big) {
    const torso = frame(I, m.hip, m.twist, m.lean, m.bank);
    const shoulder = pt(torso, [k * (big ? 6.31 : 3.31), 15, 0]);
    return bend(shoulder, A(shoulder, k === -1 ? m.wrist : m.guard), m.elbows?.[k===1?1:0] || [k * 0.54, -0.8, -1], 12.35, 11.62);
  }
  function body(f, p, m) {
    const s = scale(f),
      base = root(f, p, m),
      big = ['guard', 'brute', 'boss'].includes(f.kind);
    const w = m?.weight || 0,
      recoil = Technique.stagger(f);
    const rest = [0, 29.6 - (recoil?.bend || 0) * 10.1 - (f.stun > 0 ? 5.86 : 0), 0];
    const hip = m ? blend(rest, m.hip, w) : rest;
    const twist = mix(recoil?.turn || 0, m?.twist || 0, w);
    const lean = mix(0.046 + (recoil?.lean || 0) + (f.stun > 0 ? 0.72 : 0), m?.lean || 0, w);
    const spine = frame(base, hip, twist, lean, w * (m?.bank || 0));
    const top = pt(spine, [0, f.rite ? 30.8 : 27, 0]);
    const bones = [
      [pt(spine, [0, -1, 0]), pt(spine, [0, 18, 0]), (big ? 9 : 5.8) * s],
      [top, top, 13.6 * s],
    ];
    for (const k of [-1, 1]) {
      const joint = A(hip, [k * 2.72, 0, -k * twist * 2]);
      const phase = f.phase + (k === 1 ? 0 : PI),
        walk = f.walk || 0;
      const foot = [
        k * mix(12.3, 5.3, walk),
        2.55 + max(0, cos(phase)) ** 1.65 * 12.5 * walk,
        mix(k * 5.4, 14.5 * sin(phase), walk),
      ];
      if (m && !m.leg && !m.feet) {
        foot[0] += k * m.step * 0.35 * w;
        foot[2] += (k === m.s ? 1.13 : -0.5) * m.step * w * m.drive;
      }
      const goal = m?.feet ? blend(foot, m.feet[k === 1 ? 1 : 0], w) : foot;
      const pole = m?.feet ? blend([k * 0.39, 0.065, 0.9], m.knees?.[k===1?1:0] || [k * 0.35, 0.16, 1], w) : [k * 0.39, 0.065, 0.9];
      const [knee, toe] = bend(joint, goal, pole, 15.9, 15.36);
      const leg = m?.leg ? Technique.legs(m, k, hip, m.lift / 18) : null;
      const ankle = pt(base, leg ? blend(toe, leg.toe, w) : toe);
      const hinge = pt(base, leg ? blend(knee, leg.knee, w) : knee);
      bones.push([ankle, hinge, 4.2 * s], [hinge, pt(base, joint), 4.5 * s]);
      if (leg) bones.push([ankle, pt(base, leg.point), 3.6 * s]);
      if (w > 0.48) {
        const [elbow, hand] = arm(m, k, big);
        bones.push([pt(base, elbow), pt(base, hand), (big ? 6.1 : 3.6) * s]);
      }
    }
    return bones;
  }
  function contact(start, end, r, f, p) {
    const m = Duel.motion(f),
      guard = f.defense?.kind === 'guard',
      s = scale(f);
    const bones = body(f, p, m);
    if (guard) {
      const b = root(f, p, m);
      const [el, hand] = arm(m, 1, ['guard', 'boss', 'brute'].includes(f.kind));
      const h = pt(b, hand);
      if (f.arm) {
        const shaft = shaftFrame(b, hand, m, f.arm);
        bones.unshift([pt(shaft, [0, -Arms.butt[f.arm], 0]), pt(shaft, [0, Arms.reach(f.arm), 0]), 3.1 * s]);
      }
      bones.unshift([pt(b, el), h, 6 * s]);
    }
    let best;
    for (const [a, b, r2] of bones) {
      const q = nearest(start, end, a, b);
      if (q.gap > r + r2 || (best && q.u > best.u)) continue;
      best = { ...spot(blend(q.x, q.y, r / max(0.1, r + r2))), u: q.u };
    }
    return best;
  }
  function shaftFrame(base, hand, m, id) {
    if(m?.paired)return Arms.mount(frame(base,hand,m.lat,PI/2-m.up),id,m.ext,m.slide);
    const striking = m?.kind === 'staff' || m?.kind === 'thrust';
    const w = m?.weight || 0;
    const tilt = striking ? (m.pitch ?? (id === 2 ? 1.69 : 1.84)) : m?.kind === 'cover' ? 0.98 : 0.36;
    const theta = striking ? m.arc : m?.kind === 'cover' ? 1.5 : 0;
    // Keep the weapon of a falling enemy outside their face, aligned
    // with the shoulder roll. Arms.mount also constrains the tip at ground level.
    const grip =
      m?.kind === 'launched'
        ? frame(base, hand, PI + 0.15, mix(0.36, 1.19 + 0.27 * m.lean, w), 0)
        : frame(base, hand, theta * w, mix(0.36, tilt, w), striking ? 0.08 * (1 - w) : 0.08);
    return Arms.mount(grip, id, id === 3 ? w : 1, m?.slide || 0);
  }
  function guardRod(p) {
    const m = Duel.guardPose(p);
    if (!m || !Duel.active(p)) return null;
    const arm = Technique.weapon(m, p.form.z),
      rot = frame(I, [p.x, p.form.z, p.y], PI / 2 - p.heading, 0, 0, 1.08);
    const wrist = pt(rot, arm.wrist),
      tip = pt(rot, arm.tip);
    return [blend(wrist, tip, -Arms.butt[p.weapon || 0] / arm.length), tip];
  }
  // Rebuild the defender's spine, knees and feet from the same stance used by
  // Rigs.fighter. A raised knee is not a solid column reaching to the floor.
  function hurtboxes(p, pose) {
    const z = p.form.z,
      tuck = p.form.tuck || 0,
      jump = p.form.air * (1 - tuck),
      walk = p.walk * (1 - max(p.form.air, tuck));
    const m = pose || (p.acro && Acro.pose(p)) || Duel.guardPose(p) || Technique.state(p),
      w = m?.weight || 0;
    const world = Martial.pivot(
      frame(I, [p.x, z, p.y], PI / 2 - p.heading + (m?.spinYaw || 0), 0, 0, 1.08),
      p.form,
    );
    const height =
      29.6 + (abs(sin(p.phase)) * 3.7 - 2.7) * walk - (p.form.brace * (1 - tuck) + 0.94 * tuck) * 10.1;
    const idle = [sin(p.phase) * 0.87 * walk, height, -2 * p.form.brace];
    const hip = m ? blend(idle, m.hip, w) : idle;
    const lean = mix(0.046 + 0.25 * walk + 0.32 * jump + 0.19 * p.form.brace + 0.97 * tuck, m?.lean || 0, w);
    const twist = mix(-0.11 + 0.21 * sin(p.phase) * walk, m?.twist || 0, w);
    const spine = frame(world, hip, twist, lean, w * (m?.bank || 0));
    const head = pt(spine, [0, p.airAction?.siege ? 30.8 : 27, 0]),
      waist = pt(world, hip);
    const bones = [
      [waist, pt(spine, [0, 18, 0]), 6.7],
      [head, head, 14.6],
    ];
    for (const k of [-1, 1]) {
      const phase = p.phase + (k === 1 ? 0 : PI),
        step = mix(k * 5.4, sin(phase) * 14.5, walk);
      const shift = p.heading - (p.strideDir ?? p.aim);
      const foot = [
        mix(k * mix(12.3, 5.3, walk) + sin(shift) * step, k * 10, jump),
        mix(2.55 + max(0, cos(phase)) ** 1.65 * 12.5 * walk, k > 0 ? 16 : 9, jump),
        mix(cos(shift) * step, k > 0 ? 9 : -20, jump),
      ];
      if (tuck) {
        const curled = blend(foot, [k * 7.35, k === -1 ? 16 : 12, k === -1 ? 14 : 9], tuck);
        foot.splice(0, 3, ...curled);
      }
      const base = A(hip, [k * 2.72, 0, -k * twist * 2]);
      const leg = m?.leg ? Technique.legs(m, k, hip, jump) : null;
      if (m && !leg && !m.feet) {
        foot[0] += k * m.step * 0.35 * w;
        foot[2] += (k === m.s ? 1.13 : -0.5) * m.step * w * m.drive;
      }
      const goal = leg?.toe || m?.feet?.[k === 1 ? 1 : 0];
      let pole = [k * 0.39 + sin(shift) * 0.63, 0.065, 0.9];
      if (m?.feet) pole = blend(pole, m.knees?.[k === 1 ? 1 : 0] || [k * 0.35, 0.16, 1], w);
      if (leg) pole = blend(pole, k === m.s ? [k * 0.33, 1, 0.47] : [k * 0.72, 0.07, 1], w);
      const [knee, toe] = bend(base, goal ? blend(foot, goal, w) : foot, pole, 15.9, 15.36);
      const hinge = pt(world, knee);
      bones.push([pt(world, toe), hinge, 4.3], [hinge, pt(world, base), 4.6]);
    }
    return bones;
  }
  function challenge(f, p, a) {
    const rod = guardRod(p);
    const level = a.kind === 'wheel' ? 12 : a.kind === 'leap' ? 47 : a.kind === 'hook' ? 50 : 39;
    const center = [p.x, level + min(p.form.z, a.kind === 'wheel' ? 0 : 8), p.y];
    if (!a.sent && rod && abs(wrap(angle(p, f) - p.block.dir)) < 1.41) {
      const point = nearest(center, center, ...rod);
      return point.y;
    }
    if (a.mark) return a.mark;
    if (a.kind === 'wheel' && p.form.z < 6) {
      const legs = hurtboxes(p),
        from = [f.x, 12, f.y];
      const left = nearest(from, from, ...legs[2]),
        right = nearest(from, from, ...legs[4]);
      return left.gap < right.gap ? left.y : right.y;
    }
    return center;
  }
  // Sweep the current arrow step across each eligible defender. Return
  // distance along the segment so an ally behind the first contact is safe.
  function missile(p, shot, travel) {
    if (
      p.hp <= 0 ||
      p.dash > 0 ||
      (p.acro?.kind === 'flip' && p.inv > 0) ||
      p.form.z >= 37 + shot.r ||
      dist(shot, p) > 49 + travel
    )
      return null;
    const head = [shot.x, 37, shot.y];
    const prev = [shot.x - travel * cos(shot.dir), 37, shot.y - travel * sin(shot.dir)];
    const rod = guardRod(p);
    if (rod && abs(wrap(shot.dir + PI - p.block.dir)) < 1.41) {
      const q = nearest(prev, head, ...rod);
      if (q.gap <= shot.r + 5.3) return { u: q.u, point: spot(q.y) };
    }
    let best = null;
    for (const [a, b, r] of hurtboxes(p)) {
      const q = nearest(prev, head, a, b);
      if (q.gap > r + shot.r || (best && q.u >= best.u)) continue;
      best = { u: q.u, point: spot(blend(q.x, q.y, shot.r / (shot.r + r))) };
    }
    return best;
  }
  // Guide the approaching fist or sole onto the guard. Two-bone IK still
  // limits reach. A roll, a high jump or a late sidestep can leave it short.
  function fit(f, a, m, p) {
    const mixIn = smooth(-0.17, -0.006, a.t - a.wind) * (1 - smooth(0.01, 0.19, a.t - a.wind));
    if (!mixIn || !p) return m;
    const target = a.touch || challenge(f, p, a);
    const dx = target[0] - f.x,
      dy = target[2] - f.y,
      scaleF = scale(f);
    const h = a.aim,
      forward = (dx * cos(h) + dy * sin(h)) / scaleF;
    let side = (dx * sin(h) - dy * cos(h)) / scaleF;
    const y = (target[1] - (f.juggle?.z || Technique.stagger(f)?.z || 0)) / scaleF - m.lift;
    side = clamp(side, -10, 10);
    if (m.leg) {
      m.foot = blend(m.foot, [side, clamp(y, 4, 32), min(31, forward - 6)], mixIn);
    } else if (m.kind === 'staff' || m.kind === 'thrust') {
      const big = ['guard', 'brute', 'boss'].includes(f.kind);
      const shoulder = pt(frame(I, m.hip, m.twist, m.lean, m.bank), [big ? 6.31 : 3.31, 15, 0]);
      // Retract the lead grip when crowded. Lift it to the line of the parry
      // rather than pointing up so steeply that the butt pierces the ground.
      m.guard[2] = mix(m.guard[2], min(m.guard[2], max(5, forward - shoulder[2] - 26)), mixIn);
      m.guard[1] = mix(m.guard[1], clamp(y - shoulder[1] - 3, -16, 13), mixIn);
      const hand = arm(m, 1, big)[1];
      const goal = atan2(side - hand[0], max(4, forward - hand[2]));
      m.arc = mix(m.arc, clamp(goal, -0.85, 0.85), mixIn);
      const run = hypot(side - hand[0], forward - hand[2]);
      m.pitch = mix(1.84, PI / 2 - atan2(y - hand[1], max(5, run)), mixIn);
      const reach = Arms.reach(f.arm || 1);
      const extension = hypot(side - hand[0], y - hand[1], forward - hand[2]) - 3.1;
      m.slide = clamp(reach - extension, 0, f.arm === 3 ? 5 : reach * 0.77) * mixIn;
    } else {
      const torso = frame(I, m.hip, m.twist, m.lean, m.bank);
      const big = ['brute', 'boss', 'guard'].includes(f.kind);
      const both = ['palm', 'crush', 'tiger'].includes(a.kind);
      for (const k of [-1, 1]) {
        if (!both && k !== m.s) continue;
        const key = k < 0 ? 'wrist' : 'guard';
        const base = pt(torso, [k * (big ? 6.31 : 3.31), 15, 0]);
        const goal = [side + (both ? k * 4 : 0), max(5, y), forward - (big ? 6 : 4) - 2.2 / scaleF];
        m[key] = blend(m[key], D(goal, base), mixIn);
      }
    }
    return m;
  }
  function hit(f, p, a) {
    const m = Duel.motion(f),
      s = scale(f),
      rootF = root(f, p, m),
      big = ['brute', 'guard', 'boss'].includes(f.kind);
    const target = challenge(f, p, a),
      rod = guardRod(p);
    const guard = rod && abs(wrap(angle(p, f) - p.block.dir)) < 1.41;
    const bones = guard ? [[...rod, 5.3]] : hurtboxes(p);
    let best;
    function test(from, to, radius) {
      for (const [a1, a2, width] of bones) {
        const q = nearest(from, to, a1, a2);
        if (q.gap > radius + width || (best && best.u <= q.u)) continue;
        best = { u: q.u, point: spot(guard ? q.y : blend(q.x, q.y, radius / (radius + width))) };
      }
    }
    if (m.leg) {
      const { knee, toe, point } = Technique.legs(m, m.s, m.hip, m.lift / 18);
      test(pt(rootF, blend(knee, toe, 0.69)), pt(rootF, point), 5 * s);
    } else {
      const w = m.kind === 'staff' || m.kind === 'thrust';
      const both = ['palm', 'crush', 'tiger'].includes(m.kind);
      for (const k of both ? [-1, 1] : [w ? 1 : m.s]) {
        const [elbow, hand] = arm(m, k, big);
        if (w) {
          const shaft = shaftFrame(rootF, hand, m, f.arm || 1);
          test(pt(rootF, hand), pt(shaft, [0, Arms.reach(f.arm || 1), 0]), 3 * s);
        } else test(pt(rootF, blend(elbow, hand, 0.84)), pt(rootF, hand), (big ? 6.2 : 4.2) * s);
      }
    }
    if (!best) return null;
    a.touch = target;
    f.lastContact = best.point;
    return best.point;
  }
  function pose(f) {
    const b = f.defense;
    if (!b) return null;
    const avoid = b.kind === 'slip',
      u = clamp(b.t / b.duration),
      s = b.side;
    const weight = smooth(0, 0.065, b.t) * (1 - smooth(0.74, 1, u));
    const dip = avoid ? sin(PI * u) : 0,
      flinch = clamp((b.spark || 0) / 0.16);
    return {
      kind: avoid ? 'slip' : 'cover',
      weight,
      s,
      leg: false,
      hip: [s * (1 + 5 * dip), 21 - 7 * dip - 3 * flinch, -3 - 3 * dip],
      lean: 0.13 - 0.6 * dip - 0.32 * flinch,
      bank: s * 0.64 * dip,
      twist: s * (0.31 + 0.82 * dip),
      step: 8 + 8 * dip,
      drive: 1,
      wrist: avoid ? [-14, 5, -5] : [9, 7 + b.line * 9, 14 - 3 * flinch],
      guard: avoid ? [12, -4, 12] : [-10, -2 + 10 * b.line, 17 - 3 * flinch],
      arc: 0,
      up: 0,
      lat: 0,
      lift: dip * 4,
      extend: 0,
      flat: 0,
    };
  }
  const stats = () => ({ blocks: 0, dodges: 0, breaks: 0, counters: 0, chains: 0 });
  function start(f, p, kind, track) {
    const h = angle(f, p),
      side = (f.reads || 0) % 2 ? 1 : -1;
    f.reads = (f.reads || 0) + 1;
    const b = (f.defense = {
      kind,
      side,
      aim: h,
      t: 0,
      line: track?.leg ? -1 : track?.kind === 'heavy' ? 1 : 0,
      duration: kind === 'slip' ? 0.405 : 0.47,
    });
    if (kind === 'slip') {
      for (const o of G.props)
        if (!o.broken && dist(at(f, h + (side * PI) / 2, 43), o) < o.r + f.r + 3) {
          b.side *= -1;
          break;
        }
      G.exchange.dodges++;
      playSound('swish', 0.36, 1.13);
      fx('step', f, 0.32, { col: jade, r: 23 });
    }
  }
  function think(g, f, p, dt) {
    if (
      f.bind ||
      (g.training && !g.training.live) ||
      f.cold > 0 ||
      f.stun > 0 ||
      f.flying ||
      f.hp <= 0 ||
      f.ward > 0
    )
      return false;
    const elite = f.kind === 'boss' || f.kind === 'guard' || g.training?.live;
    f.poise = min(100, (f.poise ?? 100) + (f.restGuard > 0 ? 0 : dt * 19));
    f.restGuard = max(0, (f.restGuard || 0) - dt);
    if (f.defense) {
      const b = f.defense,
        old = b.t;
      b.t += dt;
      b.spark = max(0, (b.spark || 0) - dt);
      f.walk = 0;
      if (b.kind === 'slip') {
        const delta = 58 * (smooth(0.015, 0.254, b.t) - smooth(0.015, 0.254, old));
        const pos = at(f, b.aim + b.side * PI * 0.56, delta);
        f.x = clamp(pos.x, -RADIUS, RADIUS);
        f.y = clamp(pos.y, -RADIUS, RADIUS);
      }
      if (b.t >= b.duration) {
        f.defense = null;
        f.readCD = g.time + (elite ? 0.74 : 1.53);
        if ((b.stopped || b.kind === 'slip') && dist(f, p) < 166) {
          if (f.kind === 'archer') {
            f.cd = 0.38;
            f.cast = 0;
            G.exchange.counters++;
          } else
            f.returnMove =
              f.kind === 'runner' || b.kind === 'slip'
                ? 'leap'
                : f.arm === 2
                  ? 'thrust'
                  : f.arm
                    ? 'staff'
                    : f.kind === 'brute'
                      ? 'palm'
                      : 'hook';
          f.breath = 0;
        }
      }
      return true;
    }
    if (f.art || f.returnMove || f.follow || f.age < 0.22 || g.time < (f.readCD || 0) || dist(f, p) > 272)
      return false;
    const act = p.tech;
    const close =
      act &&
      !act.landed &&
      !act.stopped &&
      Technique.part(p) < act.hit - 0.03 &&
      dist(p, f) < (act.leg ? 82 : 120) + f.r &&
      abs(wrap(act.aim - angle(p, f))) < 1.02;
    const shot =
      !close &&
      g.shots.find(
        (s) =>
          !s.evil &&
          s.kind === 'blade' &&
          !s.returned &&
          dist(s, f) < s.v * 0.19 + f.r &&
          abs(wrap(angle(s, f) - s.dir)) < 0.24,
      );
    if (!close && !shot) return false;
    const strike = close ? act : shot;
    if (strike === f.lastRead) return false;
    f.lastRead = strike;
    const n = (f.decisions = (f.decisions || 0) + 1);
    if (!elite && (f.uid * 13 + n * 7) % 5 >= (f.kind === 'runner' ? 3 : 2)) return false;
    const slip = g.training?.live
      ? f.reads % 2 === 1
      : f.kind === 'archer' ||
        f.kind === 'runner' ||
        (f.kind !== 'brute' && ((f.reads || 0) + f.uid) % 3 === 2);
    start(f, p, slip ? 'slip' : 'guard', act);
    return true;
  }
  function intercept(f, p, a, point, shot = null) {
    const b = f.defense;
    if (!b || b.t < 0.035 || f.stun > 0) return false;
    if (b.kind === 'slip') return b.t > 0.064 && b.t < 0.275 && a?.kind !== 'low' && a?.kind !== 'sweep';
    if (abs(wrap((shot ? shot.dir + PI : angle(f, p)) - b.aim)) > 1.29) return false;
    const strong = a?.heavy || a?.kind === 'riposte' || a?.kind === 'heavy' || shot?.smash;
    const loss = strong ? 76 : a?.leg ? 58 : shot ? 23 : 33;
    f.poise = max(0, (f.poise ?? 100) - loss);
    f.restGuard = 1.4;
    const broken = !f.poise || a?.perfect;
    const contact = point || { x: f.x, y: f.y, z: f.r * 1.98 };
    fx('parry', contact, 0.265, {
      dir: b.aim,
      z: contact.z || 34,
      col: broken ? '#ef3b18' : '#35e2da',
      broken,
      perfect: false,
    });
    b.spark = 0.16;
    gSound();
    function gSound() {
      punch(broken ? 6 : 3);
      playSound(broken ? 'splitWood' : 'crack', 0.71, broken ? 0.81 : 1.04);
    }
    G.hitStop = max(G.hitStop, broken ? 0.069 : 0.043);
    if (broken) {
      if (f === G.boss) Crown.pressure(G, f, 100);
      else G.exchange.breaks++;
      f.defense = null;
      f.returnMove = null;
      f.stun = 0.88;
      f.poise = 46;
      f.readCD = G.time + 1.53;
      pop(f, '破势', scarlet, 3.9 * f.r, 20);
      return false;
    }
    b.stopped = true;
    b.duration = min(b.duration, b.t + 0.15);
    G.exchange.blocks++;
    if (!shot) {
      a.stopped = a.lastSample || Technique.part(p);
      a.landed = true;
      p.pendingCut = null;
      if (p.pendingSmash) p.pendingSmash = null;
      for (const s of G.shots) if (s.act === a) s.dist = -1;
      p.fire = max(p.fire, 0.31);
    }
    f.knock = strong ? 131 : 61;
    f.push = b.aim + PI;
    return true;
  }
  function separate(g, p) {
    if (p.form.z > 45 || p.dash > 0) return;
    const anchored = p.acro?.t <= 0.4 && (p.acro.kind === 'base' || p.acro.kind === 'vault');
    for (const f of g.foes) {
      if (f.hp <= 0 || f.flying || f.juggle) continue;
      const d = dist(p, f),
        r = 13.8 + scale(f) * 15.4;
      // As a polearm drops into the planted guard, the front line gives
      // the shaft room. Use the same hand transform and floor stop as Rigs.
      if (f.arm && f.rite?.kind === 'break' && d < 163) {
        const pose = Duel.motion(f),
          w = pose.weight;
        const base = root(f, p, pose);
        // During the initial guard transition the visible grip is still
        // between the idle arm and the kneeling pose. Blend before solving
        // the elbow, just as fighter3 does, so the swept pole follows it.
        const hand = arm(
          {
            hip: blend([0, 29.6, 0], pose.hip, w),
            twist: pose.twist * w,
            lean: mix(0.046, pose.lean, w),
            bank: pose.bank * w,
            guard: blend([13, -10, 9], pose.guard, w),
          },
          1,
          true,
        )[1];
        const rod = shaftFrame(base, hand, pose, f.arm);
        const a = pt(rod, [0, -Arms.butt[f.arm], 0]),
          b = pt(rod, [0, Arms.reach(f.arm), 0]);
        const v = [p.x, 23 + p.form.z, p.y],
          u = [p.x, 61 + p.form.z, p.y];
        const q = nearest(a, b, v, u);
        const dx = p.x - q.x[0],
          dy = p.y - q.x[2],
          gap = hypot(dx, dy);
        if (q.gap < 35 && w > 0.14 && gap > 0.01) {
          const n = min(6, (35 - q.gap) * 0.82) / gap;
          p.x = clamp(p.x + n * dx, -RADIUS, RADIUS);
          p.y = clamp(p.y + n * dy, -RADIUS, RADIUS);
        }
      }
      if (d >= r) continue;
      const h = d > 0.01 ? angle(p, f) : p.heading,
        push =
          f.rite || f.bind ? 1 : anchored ? 0 : f.kind === 'boss' ? 0.97 : f.kind === 'guard' ? 0.62 : 0.32;
      const gap = r - d;
      p.x = clamp(p.x - cos(h) * gap * push, -RADIUS, RADIUS);
      p.y = clamp(p.y - sin(h) * gap * push, -RADIUS, RADIUS);
      f.x += cos(h) * gap * (1 - push);
      f.y += sin(h) * gap * (1 - push);
    }
  }
  return {
    scale,
    body,
    hurtboxes,
    facing,
    nearest,
    contact,
    missile,
    shaftFrame,
    pose,
    challenge,
    guardRod,
    fit,
    hit,
    start,
    think,
    intercept,
    separate,
    stats,
  };
})();
