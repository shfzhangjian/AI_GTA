// Boss choreography is simulated on the host. All cues are data keyed to
// game time. The client can switch projection without changing a contact.
const Crown = (() => {
  const times = { enter: 1.86, morph: 1.61, cast: 1.32, break: 2.6, chain: 0.6, finish: 1.31, fall: 1.02 };
  const roster = (g) => g.team || g.party || [];
  const living = (g) => roster(g).filter((s) => s.p.hp > 0);
  const get = (g, id) => roster(g).find((s) => s.id === id && s.p.hp > 0)?.p;
  const cooperative = (g) => living(g).length >= 2;
  const active = (r) => r && ['break', 'chain', 'finish', 'fall'].includes(r.kind);
  function cue(g, f, kind, dir, extra = {}) {
    f.art = f.defense = f.follow = f.returnMove = f.repel = f.reaction = null;
    f.cast = f.stun = f.knock = f.cold = f.walk = 0;
    f.heading = dir;
    return (g.bossShot = f.rite =
      {
        uid: f.uid,
        variant: f.variant || 0,
        kind,
        since: g.time,
        duration: times[kind],
        x: f.x,
        y: f.y,
        dir,
        pid: 0,
        members: [],
        points: [],
        ...extra,
      });
  }
  function enter(g, f) {
    f.stability = 100;
    f.cd = 0.73;
    cue(g, f, 'enter', angle(f, g.p));
    f.ward = 1.84;
  }
  function morph(g, f) {
    f.stability = 100;
    f.crack = null;
    f.ward = 1.58;
    f.cd = 0.38;
    cue(g, f, 'morph', angle(f, g.p));
    g.slow = max(g.slow, 0.36);
  }
  function cast(g, f, p) {
    f.cycle++;
    const d = angle(f, p);
    cue(g, f, 'cast', d, { mark: p.pid || 0, aimX: p.x, aimY: p.y });
    f.cd = 2;
    playSound('sweep', 0.61, 0.68);
  }
  function release(g, f, r) {
    const p = { x: r.aimX, y: r.aimY },
      furious = !!f.enraged;
    f.strike = g.time;
    const a = r.dir;
    if (f.variant) Realms.cast(g, f, p, a, furious);
    else {
      if (furious && f.cycle % 3 === 0) {
        enemyVolley(f, a, 7, 0.176, 310);
        danger(p, 147, 0.86, f.power);
      } else if (f.cycle % 2) {
        danger(p, 119, 0.96, f.power);
        for (let j = 0; j < 4; j++) danger(at(p, a + (j * PI) / 2, 172), 69, 1.13 + 0.05 * j, f.power);
      } else {
        const n = furious ? 20 : 14;
        enemyVolley(f, a, n, TAU / n, 225);
        wave(f, 140, scarlet, 0.6);
        if (furious) for (let k = 0; k < 3; k++) spawn('runner', at(p, a + (TAU * k) / 3, 100));
      }
      f.cd = furious ? 1.86 : 2.52;
    }
    wave(f, 218, Realms.list[r.variant].sky[1], 0.49);
    punch(7);
    playSound('quake', 0.76, 1.16);
  }
  function protect(f) {
    const r = f.rite;
    return !!(
      f.bind ||
      f.crack ||
      (r &&
        (r.kind === 'chain' || r.kind === 'finish' || r.kind === 'fall' || (r.kind === 'break' && r.shared)))
    );
  }
  // Damage, a successful parry and an actual guard break all reduce guard.
  // The last opening can be declined. Normal play can always end the fight.
  function pressure(g, f, loss = 0, amount = 0) {
    if (!f || f !== g.boss || f.hp <= 0 || f.ward > 0 || protect(f)) return;
    const low = f.enraged && f.hp <= f.maxhp * 0.27 && !f.lastChance && cooperative(g);
    if (low) {
      f.lastChance = true;
      f.crack = 'execute';
    } else if (!f.enraged && !f.firstBreak) {
      f.stability = max(0, (f.stability ?? 100) - loss - (amount / f.maxhp) * 347);
      if (!f.stability) {
        f.crack = 'stun';
        f.firstBreak = true;
      }
    }
  }
  function hit(g, f, amount) {
    if (f !== g.boss) return;
    if (f.enraged && !f.lastChance && f.hp <= 0 && cooperative(g)) f.hp = 1;
    if (f.hp > f.maxhp * 0.51 || f.enraged) pressure(g, f, 0, amount);
  }
  function open(g, f) {
    const finishing = f.crack === 'execute';
    f.crack = null;
    const r = cue(g, f, 'break', f.heading ?? angle(f, g.p), {
      finishing,
      shared: cooperative(g),
      links: 0,
      landed: [],
    });
    if (!r.shared) r.duration = 0.95;
    f.poise = 0;
    f.stability = 0;
    f.restGuard = 0;
    g.slow = max(g.slow, 0.65);
    g.hitStop = max(g.hitStop, 0.062);
    g.exchange.breaks++;
    playSound('splitWood', 0.91, 0.73);
    punch(7);
    wave(f, 174, gold, 0.48);
    spray(f, gold, 17, 225, 29 * Clash.scale(f));
  }
  // This is entered only after a second player's weapon contacts the exposed
  // guard. Keep the old grips and the azimuth of the bind for the first beat.
  function boundBreak(g, f, binder, breaker, previous = {}) {
    const first = get(g, binder),
      second = get(g, breaker);
    if (!first || !second || first === second || f !== g.boss || f.hp <= 0 || f.rite) return false;
    const finishing = !!f.enraged && f.hp <= 0.5 * f.maxhp;
    if (!f.enraged) f.firstBreak = true;
    f.crack = finishing ? 'execute' : 'stun';
    open(g, f);
    const r = f.rite;
    Object.assign(r, {
      bound: true,
      binder,
      breaker,
      joined: g.time,
      prior: previous.boss,
      members: [binder, breaker],
    });
    for (const { id, p } of living(g)) {
      if (!r.members.includes(id) && dist(f, p) < 253 && !p.airAction && !p.acro) r.members.push(id);
      if (r.members.includes(id) && mark(g, p, r)) {
        const old =
          id === binder
            ? previous.binder
            : id === breaker
              ? previous.breaker
              : previous.boss && !p.airAction.previous && dist(p, f) < 220
                ? coverLane(p, f)
                : null;
        if (old?.hip && old.wrist && old.guard && !old.leg) p.airAction.previous = old;
      }
    }
    return true;
  }
  function inherit(r) {
    if (!r.bound) return {};
    return { bound: true, binder: r.binder, breaker: r.breaker, flight: r.flight };
  }
  // Every confirmed upward blow adds momentum at the current height. Store
  // only the starting conditions so the client and the host see the same arc.
  function altitude(r, now) {
    const a = r?.flight;
    if (!a) return 0;
    const t = max(0, now - a.at);
    return max(0, a.z + t * (a.speed - 0.5 * a.gravity * t));
  }
  function loft(g, f, r, q) {
    const z = altitude(r, g.time);
    const last = r.index === 3;
    const duration = last ? r.duration - (g.time - r.since) + times.finish : 0.6;
    const goal = last ? 74 : [62, 80, 66][r.index] + [8, 0, -5, 12][r.variant];
    const gravity = last ? 142 : 725;
    // The centre of mass changes velocity at contact. The joints catch
    // up a little later, starting from the old velocity on the very same frame.
    const incoming = r.flight ? r.flight.speed - r.flight.gravity * (g.time - r.flight.at) : 0;
    r.flight = { at: g.time, z, gravity, incoming, speed: (goal - z) / duration + 0.5 * gravity * duration };
    if (!r.index) {
      g.slow = max(g.slow, 0.32);
      wave(f, 118, gold, 0.27);
      spray(q, gold, 13, 173, q.z);
    }
  }
  function request(g, p) {
    const f = g.boss,
      r = f?.rite;
    if (!active(r) || !r.shared) return false;
    if (r.kind !== 'break' || r.formed || p.hp <= 0 || r.members.includes(p.pid)) return true;
    if (dist(p, f) > 464) {
      notice('靠近首领再加入合击', 0.84);
      return true;
    }
    r.members.push(p.pid);
    r.joined = g.time;
    playSound('click', 0.6, 1 + 0.15 * r.members.length);
    return true;
  }
  function label(g, p) {
    const r = g.bossShot;
    if (!active(r) || !r.shared) return null;
    if (r.bound && r.members.includes(p.pid))
      return r.kind === 'break'
        ? '挑空'
        : r.kind === 'chain'
          ? r.index
            ? '空接'
            : '挑起'
          : r.kind === 'finish'
            ? r.finishing
              ? '处决'
              : '合击'
            : '破地';
    if (r.kind === 'break' && !r.members.includes(p.pid)) {
      if (r.formed) return '接力中';
      if (dist(p, g.boss) > 464) return '靠近';
    }
    if (r.kind === 'break') return r.members.includes(p.pid) ? '已就位' : r.finishing ? '处决' : '合击';
    return r.kind === 'chain' ? r.links + '连' : r.kind === 'finish' ? '合刃' : '收势';
  }
  function mark(g, p, r) {
    if (p.airAction?.siege) return true;
    if (p.form.z || p.form.age >= 0 || p.dash || p.acro || p.spin || p.pendingSmash || p.airAction)
      return false;
    const previous = p.tech && !p.tech.leg && Technique.state(p);
    p.airAction = { siege: true, uid: r.uid, dir: p.heading, t: 0, previous, role: 0 };
    p.pendingCut = p.salute = p.queueHeavy = null;
    p.queueSpin = p.queueKick = false;
    p.fire = 0.29;
    Duel.resetHold(p);
    Technique.clear(p);
    return true;
  }
  function free(g) {
    for (const { p } of roster(g))
      if (p.airAction?.siege) {
        p.airAction = null;
        Technique.clear(p);
        p.form = Martial.fresh();
        p.fire = 0.19;
        p.walk = 0;
      }
  }
  function close(g, f) {
    const r = f.rite;
    if (active(r)) {
      free(g);
      f.poise = 64;
      f.breath = 0.44;
      f.readCD = g.time + 0.58;
    }
    f.ward = 0;
    f.rite = g.bossShot = null;
  }
  // Build a sorted fan in front of the shoulders, with an open sector
  // behind the back wheel. Each approach stays on its own circular lane.
  function form(g, f, r) {
    const marked = r.members.map((id) => get(g, id)).filter((p) => p?.airAction?.siege);
    if (marked.length < 2) return false;
    const d = r.dir;
    marked.sort((a, b) => wrap(angle(f, a) - d) - wrap(angle(f, b) - d));
    const step = [0, 0, 1.83, 1.2, 0.989][marked.length];
    for (const [i, p] of marked.entries()) {
      const b = p.airAction;
      b.slot = d + step * (i - (marked.length - 1) * 0.5);
      b.lane = i;
      b.rest = Arms.reach(p.weapon) + 68;
      b.radius = dist(p, f);
    }
    r.members = r.members.filter((id) => marked.some((p) => p.pid === id));
    r.formed = g.time;
    return true;
  }
  function strike(g, f, p, role, finish = false) {
    const b = p.airAction;
    const a = Ensemble.prepare(p, b, role, finish, f.rite);
    a.uid = f.uid;
    a.ready = stance(p) || Technique.state(p);
    b.role = role;
    b.hit = false;
    b.strike = g.time;
    b.fin = finish;
    Technique.commit(p, a, finish ? 0.86 : 0.597);
  }
  function chain(g, f, old, i) {
    const members = old.members.filter((id) => get(g, id)?.airAction?.siege);
    if (members.length < 2) return close(g, f);
    const pid = members[i % members.length],
      p = get(g, pid);
    const r = cue(g, f, 'chain', old.dir, {
      members,
      pid,
      index: i,
      arm: p.weapon,
      lastArm: old.lastArm,
      handoffs: old.handoffs || 0,
      links: old.links,
      landed: old.landed,
      shared: true,
      finishing: old.finishing,
      ...inherit(old),
    });
    const role = [2, 1, 3, 4][i % 4];
    strike(g, f, p, role);
    if (!i) playSound('swish', 0.48, 1.2);
    return r;
  }
  function finish(g, f, old) {
    const members = old.members.filter((id) => get(g, id)?.airAction?.siege && old.landed.includes(id));
    if (members.length < 2) return close(g, f);
    const r = cue(g, f, 'finish', old.dir, {
      members,
      shared: true,
      finishing: old.finishing,
      ...inherit(old),
      links: old.links,
      handoffs: old.handoffs || 0,
      lastArm: old.lastArm,
    });
    for (const id of members) {
      const p = get(g, id),
        b = p.airAction;
      b.high = [66, 52, 31, 40][p.weapon] + Clash.scale(f) * 10 + (b.lane % 2) * 4;
      b.role = 0;
    }
    playSound('sweep', 0.8, 0.69);
    wave(f, 158, gold, 0.48);
    g.slow = max(g.slow, 0.39);
    return r;
  }
  function valid(g, p, a, f) {
    const r = f.rite;
    return (
      f === g.boss &&
      f.uid === a.uid &&
      p.airAction?.siege &&
      !p.airAction.hit &&
      ((r?.kind === 'chain' && r.pid === p.pid) || (r?.kind === 'finish' && r.members.includes(p.pid)))
    );
  }
  function contact(g, p, a, f, q, m) {
    const b = p.airAction,
      r = f.rite;
    b.hit = true;
    b.touch = g.time;
    a.contact = q;
    a.brake = m;
    a.stopped = a.lastSample;
    Technique.impact(a, f, angle(p, f), q.z, false, q);
    a.recoil = 0;
    f.flinchAt = g.time;
    f.hurt = 0.09;
    r.points.push({ x: q.x, y: q.y, z: q.z, pid: p.pid, t: g.time, arm: p.weapon });
    const mult = Ensemble.impact(g, p, a, r, q);
    r.links++;
    if (r.kind === 'chain') {
      if (r.bound) loft(g, f, r, q);
      if (!r.landed.includes(p.pid)) r.landed.push(p.pid);
      f.hp = max(
        r.finishing ? 1 : min(f.hp, 0.523 * f.maxhp),
        f.hp - heroDamage() * 1.38 * Arms.force[p.weapon] * mult,
      );
      g.hitStop = max(g.hitStop, [0.05, 0.073, 0.044, 0.033][p.weapon]);
    } else {
      g.hitStop = max(g.hitStop, 0.07);
      g.slow = max(g.slow, 0.49);
      spray(q, gold, 10, 202, q.z);
    }
    charge(6);
  }
  function resolve(g, f, r) {
    const hits = r.points.filter((q) => get(g, q.pid)?.airAction?.siege);
    if (hits.length < 2) return close(g, f);
    g.hitStop = max(g.hitStop, 0.1);
    punch(12);
    playSound('landKick', 0.97, 0.74);
    if (!r.finishing && !r.bound) {
      f.hp = max(f.maxhp * 0.512, f.hp - f.maxhp * (0.053 + 0.023 * hits.length + 0.008 * r.handoffs));
      close(g, f);
      wave(f, 216, gold, 0.4);
      f.stun = 0.39;
      return;
    }
    const down = cue(g, f, 'fall', r.dir, {
      members: r.members,
      points: r.points,
      shared: true,
      ...inherit(r),
      finishing: r.finishing,
      links: r.links,
      handoffs: r.handoffs,
    });
    if (r.bound) {
      const z = altitude(r, g.time);
      // Finish the current arc without a second upward hitch. Solve the
      // downward acceleration from the remaining height and the slam cue.
      const incoming = r.flight ? r.flight.speed - r.flight.gravity * (g.time - r.flight.at) : 0;
      const speed = clamp(incoming, -z / 0.42, 0);
      const gravity = (2 * (z + 0.42 * speed)) / (0.42 * 0.42);
      down.flight = { at: g.time, z, incoming, gravity, speed };
    }
    if (r.finishing) f.hp = 1;
    g.slow = max(g.slow, 0.46);
    return down;
  }
  // Keep a high, close guard in the fan: a horizontal pole would occupy
  // the next attacker's lane. Keep the free hand attached to the new grip.
  function watch(id, low) {
    const m = Duel.stance(1, 0, G.time, low ? -0.24 : 0.22, id);
    m.up = 1.016;
    m.lat = 1.22;
    m.wrist = [-10, 4.7, 16];
    const w = Technique.weapon(m);
    const a = Ink3.frame(Ink3.I, m.hip, m.twist, m.lean, m.bank);
    m.guard = Ink3.D(Ink3.blend(w.wrist, w.tip, 13 / w.length), Ink3.pt(a, [3.31, 15, 0]));
    return m;
  }
  function recover(a, v, z) {
    const m = { ...a.brake },
      fin = a.relayStep === 4;
    const rest = watch(a.weapon, fin);
    const k = smooth(0.03, 0.76, v),
      body = smooth(0.088, 0.93, v);
    m.weight = 1;
    m.trail = v < 0.39;
    for (const key of ['up', 'lat']) m[key] = mix(m[key], rest[key], k);
    for (const key of ['twist', 'bank', 'lean', 'flat', 'step', 'drive'])
      m[key] = mix(m[key], rest[key], body);
    for (const key of ['guard', 'hip', 'wrist']) m[key] = Ink3.blend(m[key], rest[key], body);
    // Release the blade on the hit normal before recovering overhead.
    const clear = sin(PI * smooth(0, 0.46, v));
    if (a.bound && a.weapon === 3) {
      if (!a.closer) m.up -= 0.38 * sin(PI * smooth(0.08, 0.71, v));
      m.wrist[0] -= 6.2 * clear;
      m.wrist[2] -= 1.5 * clear;
    } else m.wrist[2] -= 6.7 * clear;
    if (m.feet)
      m.feet = m.feet.map((q, i) => Ink3.blend([i ? 11 : -11, 2.64, i ? 7 : -8], q, smooth(0, 32, z)));
    if (a.bound) {
      // Decelerate the grip before the elbow and counter-rotate the pelvis.
      // A heavy staff takes longer to settle than the telescoping baton.
      const stress = sin(PI * smooth(0.15, [0.73, 0.96, 0.84, 0.58][a.weapon], v));
      const footfall = smooth(0.58, 0.81, v) * (1 - smooth(0.81, 1, v)) * (1 - smooth(0, 30, z));
      const torque = stress * a.sign * [0.07, 0.14, 0.056, 0.095][a.weapon];
      m.hip[1] -= footfall * (a.closer ? 4.6 : 3.4);
      m.lean += 0.16 * footfall - 0.055 * stress;
      m.twist -= torque;
      m.bank += torque * 0.48;
      if (m.feet) {
        const trailing = a.sign > 0 ? 0 : 1;
        m.feet[trailing][1] += 3.8 * stress + 2.8 * footfall;
        m.feet[trailing][2] -= 4.7 * stress;
      }
    }
    return m;
  }
  // When a break interrupts a cut, bake the current idle/attack blend
  // into the grip before projecting its counterweight out of the chest.
  function interrupted(p, m) {
    const binding = G.boss?.bind && dist(p, G.boss) < 220;
    if (
      !m ||
      (!binding && m.leg) ||
      p.spin ||
      p.form.z ||
      (!binding && (G.bossShot?.kind !== 'break' || !G.bossShot.shared))
    )
      return m;
    const w = m.weight;
    m.hip = Ink3.blend([0, 29.6, 0], m.hip, w);
    m.wrist = Ink3.blend([-10, -11, 8], m.wrist, w);
    m.guard = Ink3.blend([7.5, -17, 6], m.guard, w);
    m.lat = mix(-0.32, m.lat, w);
    m.up = mix(1.35, m.up, w);
    m.lean = mix(0.046, m.lean, w);
    m.bank *= w;
    m.twist = mix(-0.11, m.twist, w);
    m.drive *= w;
    m.weight = 1;
    return binding ? avoid(p, G.boss, m) : Relay.clearance(p, m);
  }
  // A runner cuts across the outside of the formation to hit the exposed
  // shoulder. Fold idle long weapons up before that lane becomes occupied.
  function coverLane(p, f) {
    const m = watch(p.weapon, false);
    m.up = 1.46;
    m.lat = -0.04;
    m.wrist = [-14, 7, -6];
    m.lean = 0.12;
    m.hip = [-1, 25, -4];
    return avoid(p, f, m);
  }
  function avoid(p, f, m) {
    const other = Clash.body(f, p, Duel.motion(f));
    function include(q, pose) {
      const [waist, head] = Clash.hurtboxes(q, pose);
      const center = q.airAction?.siege ? head[0] : Ink3.blend(waist[0], head[0], 30.8 / 27);
      other.push(waist, [center, center, 15.7]);
    }
    include(p, m);
    for (const { p: q } of roster(G)) {
      if (q === p || q.hp <= 0 || dist(p, q) > 155) continue;
      const pose = q.silk?.motion || q.airAction?.motion;
      if (pose) include(q, pose);
      else other.push([[q.x, q.form.z + 16, q.y], [q.x, q.form.z + 68, q.y], 19]);
    }
    const out = Silk.clearPole(p, m, other);
    const hand = Technique.weapon(out);
    out.guard = Ink3.D(
      Ink3.blend(hand.wrist, hand.tip, 11 / hand.length),
      Ink3.pt(Ink3.frame(Ink3.I, out.hip, out.twist, out.lean, out.bank), [3.31, 15, 0]),
    );
    return out;
  }
  function stance(p) {
    const b = p.airAction;
    if (
      G.boss?.bind &&
      !b &&
      !p.tech &&
      !p.dash &&
      !p.spin &&
      !p.acro &&
      p.form.z < 1 &&
      dist(p, G.boss) < 220
    )
      return coverLane(p, G.boss);
    if (!b?.siege || p.tech) return null;
    const phase = G.bossShot;
    const exit =
      phase && (phase.kind === 'fall' || (phase.kind === 'finish' && !phase.finishing && !phase.bound))
        ? 1 - smooth(phase.duration - 0.18, phase.duration, G.time - phase.since)
        : 1;
    const s = watch(p.weapon, b.fin);
    const t = smooth(0, 0.17, b.t) * exit;
    if (b.previous && b.t < 0.17) {
      const prior = b.previous;
      for (const key of ['hip', 'wrist', 'guard']) s[key] = Ink3.blend(prior[key], s[key], t);
      for (const key of ['up', 'lat', 'twist', 'lean', 'bank', 'step', 'drive', 'flat'])
        s[key] = mix(prior[key] ?? s[key], s[key], t);
      s.slide = (prior.slide || 0) * (1 - t);
      s.up = mix(prior.up, s.up, smooth(0, 0.52, t));
      s.wrist[0] -= 4.2 * sin(PI * t);
      return Relay.clearance(p, s);
    }
    // Wind the pole past the outside of the shoulder before turning inward.
    s.hip = Ink3.blend([0, 29.6, 0], s.hip, t);
    s.wrist = Ink3.blend([-10, -11, 8], s.wrist, t);
    s.wrist[0] -= 6.4 * sin(PI * t);
    s.guard = Ink3.blend([7.5, -17.25, 6], s.guard, t);
    s.lat = mix(-0.32, s.lat, smooth(0.37, 1, t));
    s.up = mix(1.35, s.up, t);
    s.lean = mix(0.046, s.lean, t);
    s.bank *= t;
    s.drive *= t;
    return phase?.kind === 'break' ? Relay.clearance(p, s) : s;
  }
  function player(g, p, dt) {
    const b = p.airAction,
      r = g.bossShot,
      f = g.boss,
      m = p.form;
    if (!r || !f) return free(g);
    b.t += dt;
    p.fire = 0.22;
    p.inv = max(p.inv, 0.18);
    const finish = r.kind === 'finish' && r.members.includes(p.pid);
    const t = g.time - r.since;
    const q = p.tech,
      role = q?.relayStep;
    const u = q ? clamp((g.time - b.strike + dt) / p.swingTime) : 0;
    let drive = q ? smooth(0, 0.42, u) * (1 - smooth(0.56, 1, u)) : 0;
    if (finish) {
      const launch = [0.275, 0.322, 0.386, 0.361][p.weapon];
      const hang = 1.2 - launch;
      const j = clamp((t - launch) / hang);
      m.z = max(0, 4 * j * (1 - j) * b.high);
      m.air = smooth(0, 38, m.z);
      m.vz = j > 0 && j < 1 ? ((4 * b.high) / hang) * (1 - 2 * j) : 0;
      m.brace = 0.78 * sin(PI * clamp((t - 0.118) / 0.233)) + 0.57 * sin(PI * clamp((t - 1.204) / 0.17));
    } else if (q && (p.weapon === 0 || p.weapon === 3)) {
      const height = p.weapon === 0 ? 26 : 14;
      m.z = height * sin(PI * u);
      if (r.bound) m.vz = u > 0 && u < 1 ? (PI * height * cos(PI * u)) / p.swingTime : 0;
      m.air = smooth(0, 40, m.z);
      m.brace = 0.47 * sin(PI * clamp((u - 0.82) / 0.18));
    } else {
      m.z = m.air = m.vz = 0;
      m.brace = 0.21 * sin(PI * drive);
    }
    if (r.bound && r.flight && (finish || (q && r.kind === 'chain' && r.index > 0))) {
      // Offset the whole attacking rig in world space. The wrist solver
      // below still uses the moving torso and each weapon's actual reach.
      const extra = altitude(r, g.time);
      const start = finish ? 0.21 : 0,
        end = finish ? 1.22 : p.swingTime;
      const j = clamp((t - start) / (end - start));
      const lift = 4 * j * (1 - j);
      m.z += extra * lift;
      m.air = smooth(0, 38, m.z);
      if (j > 0 && j < 1) {
        m.vz +=
          ((4 * extra) / (end - start)) * (1 - 2 * j) +
          lift * (r.flight.speed - r.flight.gravity * (g.time - r.flight.at));
      }
    }
    const h = angle(f, p),
      rad = dist(f, p),
      slot = b.slot ?? h;
    const span = Arms.reach(p.weapon);
    const near = max(
      26 + Clash.scale(f) * 16.5,
      span * (finish ? 0.9 : 0.995) + [14, 13, 20, 8][p.weapon] + Clash.scale(f) * 5.7,
    );
    const retreat = r.kind === 'fall' ? 46 * smooth(0.07, 0.47, t) : 0;
    if (q?.stopped) drive *= 1 - smooth(q.stopped, q.stopped + 0.235, u);
    const desired = mix(b.rest ?? clamp(rad, span + 65, 168), near, drive) + retreat;
    const turn = clamp(wrap(slot - h), -dt * 4.91, dt * 4.91);
    const len = rad + clamp(desired - rad, -dt * 548, dt * 473);
    const past = { x: p.x, y: p.y };
    const to = at(f, h + turn, len);
    p.x = clamp(to.x, -RADIUS, RADIUS);
    p.y = clamp(to.y, -RADIUS, RADIUS);
    p.walk = mix(p.walk, clamp(dist(p, past) / max(1, dt * 227)), min(1, dt * 22));
    p.strideDir = angle(past, p);
    p.phase += dt * (2 + 13 * p.walk);
    const line = angle(p, f);
    b.dir = line;
    if (!q) {
      p.heading += wrap(line - p.heading) * (1 - Math.exp(-18 * dt));
      p.aim = line;
      p.face = cos(line) >= 0 ? 1 : -1;
      return;
    }
    if (!q.stopped) {
      // Aim at the actual posed torso segment. Never use the boss origin
      // as a hit by itself. The sweep may first meet a hand, leg or shoulder.
      const [a, c] = Clash.body(f, p, Duel.motion(f))[0];
      const center = Ink3.blend(a, c, q.height);
      const point = { x: center[0], y: center[2] };
      q.aim = p.aim = angle(p, point);
      q.gap = dist(p, point);
      q.level = center[1] - m.z;
    }
  }

  function step(g, dt) {
    const f = g.boss;
    if (!f || f.hp <= 0 || f.bind) return;
    if (!f.rite && f.crack && !g.relay) open(g, f);
    if (!f.rite) Rebuff.consider(g, f, dt, cue);
    const r = f.rite;
    if (!r) return;
    f.hurt -= dt;
    f.ward = max(0, (f.ward || 0) - dt);
    const t = g.time - r.since;
    if (r.kind === 'repulse') Rebuff.step(g, f, r, t, dt);
    else if (r.kind === 'break' && r.shared) {
      if (!r.formed) {
        for (const id of r.members) {
          const p = get(g, id);
          if (p) mark(g, p, r);
        }
        if (r.members.length >= 2 && (g.time - r.joined >= 0.38 || t + 0.15 >= r.duration)) form(g, f, r);
      }
      if (r.formed) {
        if (
          g.time - r.formed >= 0.4 &&
          (g.time - r.formed > 0.77 ||
            r.members.every((id) => {
              const p = get(g, id);
              return !p || abs(wrap(angle(f, p) - p.airAction.slot)) < 0.081;
            }))
        )
          chain(g, f, r, 0);
        return;
      }
    } else if (r.kind === 'chain') {
      if (t >= r.duration) {
        if (r.index + 1 < (r.bound || r.members.length === 2 ? 4 : r.members.length))
          chain(g, f, r, r.index + 1);
        else finish(g, f, r);
      }
      return;
    } else if (r.kind === 'finish') {
      if (!r.sent && t >= 0.4) {
        r.sent = true;
        for (const id of r.members) {
          const p = get(g, id);
          if (p?.airAction?.siege) strike(g, f, p, 4, true);
        }
      }
      if (t >= r.duration) resolve(g, f, r);
      return;
    } else if (!r.sent) {
      if (r.kind === 'enter' && t >= 1.03) {
        r.sent = true;
        punch(9);
        playSound('landKick', 0.85, 0.77);
        wave(f, 193, ink, 0.54);
        spray(f, gold, 21, 220, 3);
        Fracture.impact(f, 128, null, 260, 4);
      } else if (r.kind === 'morph' && t >= 1.02) {
        r.sent = true;
        wave(f, 361, scarlet, 0.8);
        spray(f, ink, 33, 355);
        punch(14);
        g.impact = 0.15;
        playSound('quake', 1, 0.79);
        // Telegraph the same signature geometry as the awakening animation.
        const a = r.dir,
          mark = at(f, a, min(212, dist(f, g.p)));
        if (!r.variant) {
          for (let i = 0; i < 10; i++) {
            const t = (i * TAU) / 10,
              atSide = at(mark, a + PI / 2, 158 * sin(t));
            danger(at(atSide, a, 91 * sin(t * 2)), 44, 1 + i * 0.067, f.power);
          }
        } else if (r.variant === 1) {
          for (const side of [-1, 1])
            for (let i = 1; i <= 4; i++) danger(at(f, a + side * 0.27, 81 * i), 38, 0.88 + i * 0.12, f.power);
        } else if (r.variant === 2) {
          Fracture.impact(f, 152, a, 243, 4);
          for (let j = 0; j < 7; j++) danger(at(f, a + (j * TAU) / 7, 160), 60, 1.1 + 0.055 * j, f.power);
        } else {
          for (const side of [-1, 1])
            for (let j = -2; j <= 2; j++)
              danger(at(mark, a + (side * PI) / 4, 84 * j), 38, 1.2 + j * 0.115, f.power);
        }
      } else if (r.kind === 'cast' && t >= 0.83) {
        r.sent = true;
        release(g, f, r);
      } else if (r.kind === 'fall' && t >= 0.42) {
        r.sent = true;
        Fracture.slam(g, f, [1.41, 1.22, 1.6, 1.08][r.variant], r.dir);
        wave(f, [300, 245, 335, 254][r.variant], [gold, '#99eaff', scarlet, jade][r.variant], 0.56);
        punch(13);
        playSound(
          ['quake', 'splitWood', 'quake', 'sweep'][r.variant],
          0.92,
          [0.92, 1.33, 0.71, 0.88][r.variant],
        );
        g.hitStop = max(g.hitStop, 0.083);
      }
    }
    if (t >= r.duration) {
      close(g, f);
      if (r.kind === 'fall') {
        if (r.bound && !r.finishing) {
          const floor = f.enraged ? 1 : min(f.hp, 0.512 * f.maxhp);
          f.hp = max(floor, f.hp - f.maxhp * (0.057 + 0.025 * r.points.length + 0.008 * (r.handoffs || 0)));
          f.stun = 0.54;
          f.ward = 0.19;
          return;
        }
        f.hp = 0;
        defeat(f);
      }
    }
  }
  function party(i) {
    newGame(preferences.selected, false, i, true);
    const g = G;
    g.support = true;
    g.fp = true;
    g.view = 1;
    g.yaw = angle(g.p, g.boss) + PI / 2;
    g.lock = g.boss;
    g.p.pid = 1;
    g.team = g.party = [1, 2, 3].map((id) => {
      const pet = (g.pet + id - 1) % 3;
      const p =
        id === 1
          ? g.p
          : {
              ...structuredClone(g.p),
              pid: id,
              cloak: id === 3,
              weapon: Arms.cycle(g.p.weapon, id - 1),
              ...at(g.p, g.yaw + (id === 2 ? 0 : PI), 90),
            };
      const buddy = id === 1 ? g.buddy : {};
      if (id !== 1) {
        Companions.reset({ ...g, p, buddy, pet });
        Object.assign(buddy, { x: p.x, y: p.y + 43 });
      }
      return {
        id,
        p,
        buddy,
        pet,
        queue: [],
        silent: 0,
        revive: 0,
        move: { x: 0, y: 0, mag: 0 },
        fp: true,
        yaw: g.yaw,
        lock: g.boss.uid,
      };
    });
    g.activeSeat = g.team[0];
    Realms.boss(g.boss, g);
    updateHUD();
  }
  function coach(g) {
    const [lead, ...allies] = g.team,
      f = g.boss;
    Object.assign(lead, {
      fp: g.fp,
      view: g.view,
      yaw: g.yaw,
      lock: g.lock?.uid,
      waypoint: g.waypoint,
      silent: 0,
    });
    if (f.bind && f.bind.t > 0.34 && !f.bind.partner) {
      const partner = allies
        .filter(
          (s) =>
            s.id !== f.bind.pid &&
            s.p.hp > 0 &&
            !s.p.airAction &&
            dist(s.p, f) <= 264 &&
            s.p.form.age < 0 &&
            !s.p.dash &&
            !s.p.acro &&
            !s.p.spin,
        )
        .sort((a, b) => dist(a.p, f) - dist(b.p, f))[0];
      if (partner) partner.queue.push({ key: 'relay' });
    }
    for (const s of allies) {
      s.silent = 0;
      const q = s.p,
        r = f.rite;
      const assist = r?.kind === 'break' && r.members.includes(lead.id);
      if (assist && !r.members.includes(s.id) && dist(q, f) < 464) s.queue.push({ key: 'relay' });
      const cover = lead.p.hp <= 0 || (!assist && dist(lead.p, f) > 550);
      const dest = cover
        ? lead.p
        : at(f, angle(f, lead.p) + (s.id === 2 ? 1.17 : -1.17), Arms.reach(q.weapon) + 34);
      const h = angle(q, dest);
      s.move = dist(q, dest) > 12 && !q.airAction ? { x: cos(h), y: sin(h), mag: 1 } : { x: 0, y: 0, mag: 0 };
      s.yaw = angle(q, f) + PI / 2;
      s.lock = f.uid;
    }
  }
  return {
    step,
    boundBreak,
    altitude,
    enter,
    morph,
    cast,
    protect,
    pressure,
    hit,
    request,
    label,
    valid,
    contact,
    player,
    stance,
    interrupted,
    recover,
    coach,
    party,
  };
})();
