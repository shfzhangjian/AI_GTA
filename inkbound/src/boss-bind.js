// A co-op bind is an interrupted weapon action. The boss stays planted.
// One player holds a material point on the shaft; another must reach the
// exposed side and actually touch a body capsule to open the aerial relay.
const BossBind = (() => {
  const { A, D, M, blend, unit, pt, frame, I } = Ink3;
  const person = (g, id) => (g.team || g.party)?.find((s) => s.id === id)?.p;
  const available = (g, p, f) =>
    f &&
    f.hp > 0 &&
    !f.bind &&
    !f.rite &&
    !f.crack &&
    !g.relay &&
    !(f.ward > 0 || f.cold > 0 || f.bindCD > g.time) &&
    !f.flying &&
    !f.juggle &&
    g.team?.some((s) => s.id !== p.pid && s.p.hp > 0);
  const point = (v) => ({ x: v[0], z: v[1], y: v[2] });
  const maxReach = 166;
  function cast(g, p) {
    const f = g.boss;
    if (
      !available(g, p, f) ||
      p.hemCD > 0 ||
      p.pendingSmash ||
      p.form.z > 1 ||
      p.form.age >= 0 ||
      p.block.broken > 0 ||
      dist(p, f) > maxReach
    )
      return false;
    // Respect a player's selected regular enemy when surrounded.
    if (g.lock && g.lock !== f && g.lock.hp > 0) return false;
    if (
      !g.lock &&
      g.foes.some((e) => e !== f && e.arm && e.hp > 0 && !e.juggle && dist(p, e) + 20 < dist(p, f))
    )
      return false;
    const dir = angle(p, f);
    const s = Silk.start(g, p, dir, 1);
    s.uid = f.uid;
    s.seek = true;
    s.duration = 0.79;
    playSound('sweep', 0.56, 1.18);
    return true;
  }
  // Cast a moving hem toward the *visible* segment. A stationary axe or
  // wrist can only be caught if it is inside the travel of this cloth.
  function extend(g, p, s) {
    const f = g.boss;
    if (!available(g, p, f) || s.uid !== f.uid || s.t > 0.645 || dist(p, f) > maxReach + 18) return false;
    const m = Duel.motion(f),
      [a, b] = Snared.shaft(f, m);
    const shoulder = [p.x, 43, p.y],
      q = Clash.nearest(shoulder, shoulder, a, b);
    const goal = blend(a, b, clamp(q.v, f.arm ? 0.15 : 0.49, f.arm ? 0.89 : 0.94));
    const delta = D(goal, shoulder);
    if (abs(wrap(atan2(delta[2], delta[0]) - p.heading)) > 1.18) return false;
    const length = 142 * smooth(0.035, 0.37, s.t) * (1 - smooth(0.49, 0.65, s.t));
    const from = s.edge || s.anchor;
    const end = blend(
      s.anchor,
      A(shoulder, M(unit(delta), min(length, hypot(...delta)))),
      smooth(0.02, 0.105, s.t),
    );
    s.edge = s.anchor = end;
    if (s.t < 0.09 || s.tension < 0.75) return false;
    const half = M(s.axis, 13);
    return capture(
      g,
      p,
      f,
      [
        [from, end],
        [D(end, half), A(end, half)],
      ],
      s,
      m,
    );
  }
  function capture(g, p, f, lines, s, m) {
    if (!available(g, p, f) || dist(p, f) > 184) return false;
    const [a, b] = Snared.shaft(f, m),
      size = Clash.scale(f);
    let contact;
    for (const [x, y] of lines) {
      const q = Clash.nearest(x, y, a, b);
      if (q.gap > 3.8 + (f.arm ? 2.6 : 6.1) * size || q.v < 0.035 || q.v > 0.984) continue;
      if (!contact || q.gap < contact.gap) contact = q;
    }
    if (!contact) return false;
    const dir = angle(f, p),
      heading = Clash.facing(f, p);
    const from = Snared.capture(f, m),
      old = p.mantle ? Cloak.pose(p) : s?.motion;
    const act = s || Silk.start(g, p, angle(p, f), 1);
    const counter = !!(f.art && !f.art.sent && f.art.wind - f.art.t < 0.27);
    f.bind = {
      pid: p.pid,
      partner: 0,
      t: 0,
      wind: 0,
      impact: 0,
      point: null,
      duration: 2.4,
      dir,
      heading,
      from,
      trim: 0,
      counter,
      arm: f.arm,
      uid: f.uid,
    };
    Object.assign(act, {
      uid: f.uid,
      kind: 'bind',
      t: 0,
      duration: 2.4,
      seek: false,
      bossBind: true,
      dir: angle(p, f),
      start: p.heading,
      from: old,
      motion: old,
      grip: contact.v,
      anchor: contact.y,
      axis: unit(D(b, a)),
      tension: 1,
      queue: [],
      radius: dist(p, f),
      counter: true,
    });
    f.art = f.defense = f.repel = f.returnMove = f.follow = f.reaction = null;
    f.cast = f.walk = f.knock = f.stun = 0;
    f.heading = heading;
    p.hemCD = 4.2;
    p.airAction.dir = act.dir;
    p.inv = max(p.inv, 0.36);
    if (counter) {
      p.block.blocks++;
      p.block.parries++;
      charge(12);
    }
    const v = point(act.anchor);
    fx('parry', v, 0.34, { z: v.z, col: gold, dir: act.dir, perfect: true, broken: false });
    spray(v, gold, 16, 190, v.z);
    playSound('ping', 0.95, 0.84);
    g.slow = max(g.slow, 0.31);
    g.hitStop = max(g.hitStop, 0.064);
    punch(5);
    return true;
  }
  function hook(g, p, f, lines) {
    return available(g, p, f) && capture(g, p, f, lines, null, Duel.motion(f));
  }
  function intercept(g, p, f, s) {
    if (!available(g, p, f) || !['staff', 'thrust', 'palm', 'hook', 'tiger', 'crush'].includes(f.art?.kind))
      return false;
    const d = M(s.axis, 17);
    return capture(g, p, f, [[D(s.anchor, d), A(s.anchor, d)]], s, Duel.motion(f));
  }

  function pose(f) {
    const b = f.bind,
      t = b.t,
      a = b.from,
      s = smooth(0, 0.33, t),
      pull = sin(PI * smooth(0, 0.55, t));
    const load = b.partner ? smooth(0.12, 0.5, b.wind) : 0;
    const recoil = smooth(0, 0.22, b.impact);
    const sway = sin(t * 8) * 0.055;
    const out = {
      ...a,
      weight: 1,
      kind: f.arm ? 'thrust' : 'palm',
      s: 1,
      silk: true,
      drive: s,
      rodWeight: mix(a.rodWeight ?? 1, 1, s),
    };
    const goal = {
      hip: [3 + pull * 2, 24 - 4 * pull - 3 * load + 3 * recoil, 1 - 7 * recoil],
      twist: -0.17 - 0.39 * pull + sway + 0.32 * recoil,
      lean: 0.19 + 0.23 * pull - 0.57 * recoil,
      bank: 0.085 + 0.18 * load - 0.31 * recoil,
      guard: [18.2, -9 + 4 * pull, 10.9],
      wrist: [-11, 1 + 5 * load + 8 * recoil, 11 - 18 * recoil],
      pitch: (f.arm === 1 ? 0.43 : f.arm === 2 ? 0.55 : 0.81) + sway + 0.14 * load,
      arc: 0.43 + 0.29 * pull,
      slide: f.arm === 1 ? -8 : f.arm === 2 ? 4 : 0,
      feet: [
        [-14, 2.98, 10],
        [13, 2.98, -11],
      ],
    };
    for (const k of ['twist', 'lean', 'bank', 'pitch', 'arc', 'slide']) out[k] = mix(a[k] || 0, goal[k], s);
    for (const k of ['hip', 'guard', 'wrist']) out[k] = blend(a[k], goal[k], s);
    out.feet = a.feet.map((foot, i) => blend(foot, goal.feet[i], s));
    out.arc += b.trim || 0;
    return out;
  }

  function request(g, p) {
    const f = g.boss,
      b = f?.bind;
    if (!b) return false;
    if (b.pid === p.pid || b.partner || p.hp <= 0) return true;
    if (dist(p, f) > 264) {
      notice('靠近首领再破势', 0.7);
      return true;
    }
    if (p.form.age >= 0 || p.dash || p.acro || p.spin || p.airAction || p.form.z > 1) return true;
    const prior = Technique.state(p);
    b.partner = p.pid;
    b.wind = 0;
    const turn = wrap(angle(f, p) - b.dir);
    p.airAction = {
      breach: true,
      uid: f.uid,
      t: 0,
      dir: p.heading,
      origin: p.heading,
      from: prior,
      motion: prior,
      radius: dist(p, f),
      fromDir: b.dir + turn,
      toDir: b.dir + (turn < -0.38 ? -0.94 : 0.94),
    };
    p.pendingSmash = p.pendingCut = p.salute = p.queueHeavy = null;
    p.queueSpin = p.queueKick = false;
    p.fire = 0.25;
    p.walk = 0;
    Duel.resetHold(p);
    Technique.clear(p);
    playSound('swish', 0.63, 1.12);
    return true;
  }
  function guard(g, p, f, s) {
    const b = f.bind;
    Silk.anchor(f, s);
    const bones = Clash.body(f, p, pose(f));
    let m = Silk.solve(p, f, s);
    const load = smooth(0.015, 0.39, b.t),
      tug = sin(PI * smooth(0.06, 0.69, b.t));
    m.hip = blend(m.hip, [-2, 21 - 3 * tug, -3], load);
    m.feet = [
      [-14, 2.75, 11],
      [14, 2.75, -12],
    ];
    m.lean = mix(m.lean, -0.19 - 0.23 * tug, load);
    m.twist = mix(m.twist, -0.32 - 0.31 * tug, load);
    m.wrist = blend(m.wrist, [-18, 5, -10], load);
    m.lat = mix(m.lat, -2.62, load);
    m.up = mix(m.up, 0.84, load);
    const body = Clash.hurtboxes(p, m);
    if (f.arm) {
      const width = 2.7 * Clash.scale(f);
      const test = (delta) => {
        const op = pose(f);
        op.arc += delta;
        return Silk.nearest([...Snared.shaft(f, op), width], body).d;
      };
      let best = test(0),
        trim = 0;
      for (let i = 1; i <= 18 && best < 0.35; i++) {
        for (const sign of [1, -1]) {
          const k = sign * i * 0.04,
            q = test(k);
          if (q > best) {
            best = q;
            trim = k;
          }
        }
      }
      if (trim) {
        b.trim += trim;
        Silk.anchor(f, s);
      }
      bones.push([...Snared.shaft(f), width]);
    }
    // Leave room for the teammate's head and chest during the approach.
    for (const { p: q } of g.team) {
      if (q !== p && q.hp > 0 && dist(p, q) < 152) {
        const peer = q.airAction?.motion || Technique.sample(q.tech, Technique.part(q), q.form.z);
        if (peer) {
          const [waist, head] = Clash.hurtboxes(q, peer);
          const center = blend(waist[0], head[0], 30.8 / 27);
          bones.push(waist, [center, center, 18]);
        }
        bones.push([[q.x, q.form.z + 19, q.y], [q.x, q.form.z + 71, q.y], 19]);
      }
    }
    return Silk.clearPole(p, m, bones);
  }
  function player(g, p, dt) {
    const f = g.boss,
      s = p.silk,
      b = f?.bind;
    if (b?.pid !== p.pid) {
      Silk.end(p);
      return;
    }
    s.t = b.t;
    const k = smooth(0, 0.42, b.t);
    const radius = mix(s.radius, 44 + Clash.scale(f) * 35, k) + 7 * sin(PI * smooth(0.1, 0.86, b.t));
    const d = b.dir - 0.11 * k;
    place(p, f, d, radius);
    p.heading = p.aim = s.start + wrap(angle(p, f) - s.start) * smooth(0, 0.146, b.t);
    p.airAction.dir = p.heading;
    p.walk = 0;
    p.fire = 0.25;
    s.tension = 1 - smooth(0.105, 0.264, b.impact);
    if (!b.partner) s.tension *= 1 - smooth(b.duration - 0.19, b.duration, b.t);
    s.motion = guard(g, p, f, s);
  }
  function place(p, f, h, r) {
    p.x = clamp(f.x + r * cos(h), -RADIUS, RADIUS);
    p.y = clamp(f.y + r * sin(h), -RADIUS, RADIUS);
    p.face = p.x < f.x ? 1 : -1;
  }

  // Sweep into the near face of a bone, stop at first contact, and carry
  // that grip through the rebound. The pole and the hit share one pose.
  function attack(g, p, f, a, b) {
    const w = p.weapon,
      k = smooth(0, 0.24, b.wind),
      drive = smooth(0.245, 0.595, b.wind);
    const recoil = smooth(0.04, 0.29, b.impact),
      u = drive * (1 - recoil);
    const twist = [-0.58, 0.51, -0.46, -0.81][w] * (1 - 1.71 * u);
    const bones = Clash.body(f, p, pose(f)),
      weak = blend(bones[0][0], bones[0][1], w === 3 ? 0.13 : 0.4);
    const peers = [];
    for (const seat of g.team) {
      if (seat.p === p || seat.p.hp <= 0 || dist(p, seat.p) > 160) continue;
      peers.push(...Clash.hurtboxes(seat.p));
    }
    if (f.arm) peers.push([...Snared.shaft(f), 2.64 * Clash.scale(f)]);
    const ready = {
      kind: 'rise',
      s: 1,
      weapon: w,
      weight: 1,
      hip: [-1, 20 + 4 * u, -3 + 12 * u],
      twist,
      lean: 0.22 + 0.23 * u,
      bank: -0.18 + 0.3 * u,
      guard: [12, 6, 9],
      wrist: blend(
        [
          [-15, 8, 10],
          [-17, -6, 11],
          [-14, 3, 12],
          [-12, -10, 13],
        ][w],
        [-7, 1, 21],
        u,
      ),
      step: 11,
      feet: [
        [-13, 2.67, 12],
        [11, 2.67, -12],
      ],
      arc: 0,
      extend: u,
      drive: u,
      up: [1.13, 0.68, 0.43, -0.5][w],
      lat: [-0.67, 1.25, -0.76, -1.03][w],
      flat: 0,
      ext: w === 3 ? 0.23 + 0.77 * drive : 1,
      trail: u > 0.31,
    };
    const rod = Technique.weapon(ready);
    const dx = weak[0] - p.x,
      dy = weak[2] - p.y;
    const x = (sin(p.heading) * dx - cos(p.heading) * dy) / 1.08 - rod.wrist[0],
      z = (cos(p.heading) * dx + sin(p.heading) * dy) / 1.08 - rod.wrist[2];
    const yaw = atan2(x, z),
      pitch = atan2(weak[1] / 1.08 - rod.wrist[1], hypot(x, z));
    const shape = (h) => {
      let m = { ...ready, lat: mix(ready.lat, yaw, h), up: mix(ready.up, pitch, h) };
      m.flat = -m.up;
      if (a.from && !a.from.leg) Silk.mixPose(a.from, m, k);
      if (w === 1 || w === 2) {
        const rod = Technique.weapon(m),
          off = blend(rod.wrist, rod.tip, 16 / rod.length);
        m.guard = D(off, pt(frame(I, m.hip, m.twist, m.lean, m.bank), [3.31, 15, 0]));
      }
      return Silk.clearPole(p, m, peers);
    };
    const gap = (m) => Silk.nearest(Silk.striker(p, m, 'weapon'), bones);
    const follow = b.point ? a.stop * (1 - recoil) : u;
    let out = shape(follow);
    if (gap(out).d < 0) {
      let lo = 0,
        hi = follow;
      for (let i = 0; i < 11; i++) {
        const mid = (lo + hi) / 2;
        if (gap(shape(mid)).d < 0.035) hi = mid;
        else lo = mid;
      }
      out = shape(lo);
    }
    out = Silk.clearPole(p, out, bones.concat(peers));
    const hit = gap(out);
    if (!b.point && b.wind > 0.27 && b.wind < 0.79 && hit.d >= -0.1 && hit.d < 0.81) {
      b.point = hit.v;
      b.impact = 0.0001;
      b.margin = hit.d;
      a.stop = u;
      const target = point(hit.v);
      f.hurt = 0.083;
      p.inv = max(0.4, p.inv);
      g.slow = max(g.slow, 0.47);
      fx('spark', target, 0.31, { r: 48, z: target.z, col: gold });
      spray(target, gold, 22, 274, target.z);
      wave(target, 115, '#ffd78a', 0.26);
      g.contact = { pid: p.pid, start: g.time, heading: p.heading, strength: 6.5, kind: 'rise', sign: 1 };
      g.hitStop = max(g.hitStop, 0.09);
      punch(9);
      playSound('splitWood', 0.94, 0.78);
      charge(11);
    }
    return out;
  }
  function breaker(g, p, dt) {
    const f = g.boss,
      b = f?.bind,
      a = p.airAction;
    if (!b || b.partner !== p.pid) {
      p.airAction = null;
      return;
    }
    const t = (a.t = b.wind);
    const go = smooth(0, 0.37, t),
      drive = smooth(0.24, 0.546, t),
      recoil = smooth(0.025, 0.29, b.impact);
    const slot = a.fromDir + wrap(a.toDir - a.fromDir) * go;
    const far = Arms.reach(p.weapon) + 54 + Clash.scale(f) * 10;
    const near = Arms.reach(p.weapon) + 9 + Clash.scale(f) * 4;
    const r = mix(a.radius, far, go) - (far - near) * drive * (1 - recoil);
    place(p, f, slot, r);
    a.dir = p.heading = p.aim = a.origin + wrap(angle(p, f) - a.origin) * smooth(0, 0.24, t);
    p.walk = 0;
    p.fire = 0.3;
    if (!a.voiced && t > 0.26) {
      playSound('sweep', 0.66, 1.25);
      a.voiced = true;
    }
    a.motion = attack(g, p, f, a, b);
  }
  function release(g, f, success) {
    const b = f.bind,
      hero = person(g, b.pid),
      ally = person(g, b.partner);
    const carry = { boss: pose(f), binder: hero?.silk?.motion, breaker: ally?.airAction?.motion };
    if (hero?.silk?.bossBind) Silk.end(hero);
    if (ally?.airAction?.breach) ally.airAction = null;
    f.bind = null;
    f.bindCD = g.time + (success ? 5.25 : 1.8);
    f.stun = 0;
    if (success) {
      f.stability = 0;
      f.breath = 0.48;
      Crown.boundBreak(g, f, b.pid, b.partner, carry);
    } else {
      f.breath = 0.32;
      f.readCD = g.time + 0.26;
      playSound('swish', 0.42, 0.71);
    }
  }
  function step(g, dt) {
    const f = g.boss,
      b = f?.bind;
    if (!b) return;
    const p = person(g, b.pid),
      q = person(g, b.partner);
    if (
      !p?.silk?.bossBind ||
      p.hp <= 0 ||
      !p.airAction?.silk ||
      f.hp <= 0 ||
      f.rite ||
      g.team.filter((s) => s.p.hp > 0).length < 2 ||
      (b.partner && (!q?.airAction?.breach || q.hp <= 0))
    )
      return release(g, f, false);
    b.t += dt;
    if (b.partner) b.wind += dt;
    if (b.point) b.impact += dt;
    if (b.impact > 0.295) return release(g, f, true);
    if ((!b.partner && b.t > b.duration) || (!b.point && b.wind > 0.83)) return release(g, f, false);
    f.heading = b.heading + wrap(b.dir + 0.65 - b.heading) * smooth(0, 0.36, b.t);
    b.trim *= Math.exp(-13 * dt);
    f.hurt = max(0, f.hurt - dt);
  }
  return { cast, extend, hook, intercept, pose, step, request, player, breaker };
})();
