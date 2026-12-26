// Combat exchanges run on the simulation clock. Holding the brush, perfect
// contact, enemy recovery and retaliation use the same state in all three views.
const Duel = (() => {
  const alive = (f) => f?.hp > 0 && !f.flying && !f.juggle;
  const openTime = 0.195;
  function fresh() {
    return {
      held: false,
      age: 0,
      raise: 0,
      brace: 0,
      posture: 100,
      broken: 0,
      cool: 0,
      perfect: false,
      recent: 0,
      opening: 0,
      flash: 0,
      dir: 0,
      line: 0,
      blocks: 0,
      parries: 0,
      counters: 0,
    };
  }
  function active(p) {
    const b = p.block;
    return b && b.broken <= 0 && (b.held || b.brace > 0) && p.dash <= 0 && p.spin <= 0;
  }
  function resetHold(p, cancel = true) {
    const b = p?.block;
    if (!b) return;
    b.held = false;
    b.brace = 0;
    if (cancel) {
      b.opening = 0;
      b.flash = 0;
      b.raise = 0;
    }
  }
  function direction(g) {
    const p = g.p;
    if (alive(g.lock)) return angle(p, g.lock);
    if (g.fp) return g.yaw - PI / 2;
    const v = motionVector();
    if (v.mag > 0.16) return atan2(v.y, v.x);
    let imminent,
      urgency = 0.77;
    for (const shot of g.shots)
      if (shot.evil && dist(shot, p) / shot.v < urgency && abs(wrap(shot.dir - angle(shot, p))) < 0.51) {
        imminent = shot;
        urgency = dist(shot, p) / shot.v;
      }
    for (const f of g.foes) {
      if (!alive(f) || !f.art || f.art.sent || (f.pursuit && f.pursuit !== p.pid)) continue;
      const time = f.art.wind - f.art.t;
      if (time < urgency) {
        imminent = f;
        urgency = time;
      }
    }
    const target = imminent || closest(p, 235);
    return target ? angle(p, target) : (p.heading ?? p.aim);
  }
  function press() {
    if (Net.action('block')) return;
    if(playing() && Paired.input(G,G.p,'block'))return;
    if (Silk.follow('palm')) return;
    if (!playing()) return;
    const g = G,
      p = g.p,
      b = p.block;
    if (
      p.airAction ||
      p.acro ||
      b.held ||
      b.broken > 0 ||
      p.dash > 0 ||
      p.form.dive ||
      p.form.z > 12 ||
      p.tech?.kind === 'riposte'
    )
      return;
    if (p.spin > 0) {
      p.spin = 0;
      Quill.tracks.delete('avatar');
    }
    Technique.clear(p);
    p.pendingSmash = null;
    p.queueHeavy = null;
    p.queueKick = false;
    p.queueSpin = false;
    b.held = true;
    b.brace = 0.205;
    b.age = 0;
    b.dir = direction(g);
    Showcase.start(g, p, 'guard', b.dir, at(p, b.dir, 28));
    b.precise = b.cool <= 0;
    b.cool = 0.35;
    p.aim = b.dir;
    p.fire = max(0.14, p.fire);
    playSound('whip', 0.28, 1.35);
  }
  function release() {
    if (Net.action('release')) return;
    if(playing() && Paired.input(G,G.p,'release'))return;
    if (!playing()) return;
    const p = G.p,
      b = p.block;
    if (p.acro?.kind === 'base') p.acro.held = false;
    if (!b.held) return;
    b.held = false;
    if (b.opening > 0) counter();
  }
  function riposteWeight(p) {
    return p.tech?.kind === 'riposte' ? sin(PI * Technique.part(p)) : 0;
  }
  function counter() {
    if (!playing()) return false;
    const g = G,
      p = g.p,
      b = p.block;
    if (b.opening <= 0 || b.broken > 0 || p.dash > 0) return false;
    const target = alive(b.target) ? b.target : closest(p, 420);
    const aim = target ? angle(p, target) : b.dir;
    const act = Technique.create('riposte', b.side, aim, p.heading);
    act.perfect = b.perfect;
    act.target = target;
    act.direction = aim;
    act.ready = Tactics.guard(p, stance(1, b.flash / 0.4, g.time, b.line));
    const duration = b.perfect ? 0.51 : 0.465;
    act.damage = b.perfect ? 2.82 : 1.68;
    const reach = target ? max(0, dist(p, target) - 50) : 12;
    act.travel = min(b.perfect ? 74 : 36, reach);
    b.counters++;
    b.opening = 0;
    b.held = false;
    b.brace = 0;
    b.raise = 0;
    Technique.commit(p, act, duration);
    Showcase.start(g, p, 'counter', aim, at(p, aim, 54));
    p.fire = duration + 0.05;
    p.inv = max(p.inv, duration * 0.94);
    p.pendingCut = {
      act,
      target: target || at(p, aim, 140),
      aim,
      range: b.perfect ? 700 : 475,
      n: b.perfect ? 3 : 1,
      width: b.perfect ? 1.78 : 1.26,
      delay: duration * act.hit,
      chain: false,
    };
    wave(p, b.perfect ? 107 : 63, b.perfect ? '#ffba20' : '#6aebe6', 0.26);
    playSound('sweep', 0.74, b.perfect ? 0.76 : 1.12);
    return true;
  }
  // Follow the incoming limb. A sweep is caught near the forward knee,
  // a falling blow over the brow. Hold this line briefly during recoil.
  const heightOf = (a) =>
    a?.kind === 'wheel'
      ? -1
      : ['crush', 'tiger'].includes(a?.kind)
        ? 1
        : a?.kind === 'leap'
          ? 0.37
          : a?.kind === 'staff'
            ? 0.29
            : 0;
  function readAttack(g, b) {
    let eta = 0.54,
      line = 0;
    for (const f of g.foes) {
      const a = f.art;
      if (
        !alive(f) ||
        !a ||
        a.sent ||
        (f.pursuit && f.pursuit !== g.p.pid) ||
        a.wind - a.t > eta ||
        abs(wrap(angle(g.p, f) - b.dir)) > 1.41
      )
        continue;
      eta = a.wind - a.t;
      line = heightOf(a);
    }
    return line;
  }
  function tick(g, dt) {
    const p = g.p,
      b = p.block;
    for (const k of ['brace', 'broken', 'cool', 'recent', 'opening', 'flash']) b[k] = max(0, b[k] - dt);
    if (b.broken <= 0 && b.posture <= 0) b.posture = 37;
    if (active(p)) {
      b.age += dt;
      b.dir += wrap(direction(g) - b.dir) * (1 - Math.exp(-17 * dt));
      if (b.flash < 0.23) b.line = mix(b.line, readAttack(g, b), 1 - Math.exp(-25 * dt));
      p.aim = b.dir;
      p.fire = max(p.fire, 0.115);
      p.face = cos(b.dir) < 0 ? -1 : 1;
    } else {
      if (b.recent <= 0 && b.broken <= 0) b.posture = min(100, b.posture + 39 * dt);
    }
    if (!b.held && b.opening > 0 && b.flash < 0.3) counter();
    b.raise = mix(b.raise, active(p) ? 1 : 0, 1 - Math.exp(-32 * dt));
    if (p.tech?.kind === 'riposte') {
      const a = p.tech,
        u = Technique.part(p);
      const l = a.travel * (smooth(0.06, 0.465, u + dt / p.swingTime) - smooth(0.06, 0.465, u));
      p.x = clamp(p.x + cos(a.direction) * l, -RADIUS, RADIUS);
      p.y = clamp(p.y + sin(a.direction) * l, -RADIUS, RADIUS);
    }
  }
  function stance(weight, flinch = 0, t = 0, line = 0, weapon = G?.p?.weapon || 0) {
    // Right hand near the pommel, other hand supporting the lacquered shaft.
    const low = max(0, -line),
      high = max(0, line),
      tilt = 0.19 + 0.14 * flinch + 0.032 * sin(t * 3.9) - 0.29 * low - 0.11 * high;
    const wrist = [-10, 1.6 + 2 * flinch + line * 12, 15 - 4 * flinch + high * 1.25];
    const m = {
      weight,
      kind: 'block',
      hip: [-2, 22 - 4 * flinch + high * 3 - low * 7, -1 - 3 * flinch],
      lean: 0.16 - 0.32 * flinch - 0.32 * line,
      bank: -0.13,
      twist: -0.11,
      leg: false,
      s: -1,
      step: 6 + 3 * low,
      drive: 0.98,
      wrist,
      lat: 1.51,
      up: tilt,
      flat: -1.27 + 0.29 * flinch + 0.91 * low - 0.96 * high,
      trail: false,
    };
    m.weapon = weapon;
    const rod = Technique.weapon(m),
      torso = Ink3.frame(Ink3.I, m.hip, m.twist, m.lean, m.bank);
    m.guard = Ink3.D(Ink3.blend(rod.wrist, rod.tip, 14 / rod.length), Ink3.pt(torso, [3.31, 15, 0]));
    return m;
  }
  function guardPose(p) {
    if(p.paired)return p.paired;
    const b = p.block;
    if (!b || p.tech || p.spin > 0 || p.dash > 0 || b.raise < 0.01) return null;
    return Tactics.guard(p, stance(b.raise, b.flash / 0.4, G.time, b.line, p.weapon));
  }
  // A miss never consumes posture. Area seals and rear attacks bypass the guard.
  function defend(source, shot = null, val = 0, contact = null) {
    const g = G,
      p = g.p,
      b = p.block;
    if (!active(p) || p.form.z > 14) return false;
    const incoming = shot ? wrap(shot.dir + PI) : angle(p, source);
    const delta = wrap(incoming - b.dir);
    if (abs(delta) > 1.41) return false;
    const precise = b.precise && b.age <= openTime;
    const attacker = shot ? shot.owner : source;
    if (!precise && b.recent > 0.292) return true;
    const loss = precise ? 0 : clamp(16 + val * 0.94, 21, 47);
    b.posture = clamp(b.posture - loss, 0, 100);
    const broken = b.posture === 0;
    if (!broken) b.blocks++;
    b.flash = 0.4;
    b.recent = 0.41;
    b.perfect = precise;
    b.precise = false;
    b.side = delta >= 0 ? 1 : -1;
    b.target = attacker;
    b.opening = broken ? 0 : precise ? 0.81 : 0.48;
    const pos = contact || at(p, incoming, 23),
      color = broken ? scarlet : precise ? '#ffb225' : '#20b7b2';
    b.line = shot ? 0 : heightOf(attacker?.art);
    fx('parry', pos, precise ? 0.43 : 0.29, {
      dir: incoming,
      z: contact?.z ?? 38 + 21 * b.line,
      col: color,
      perfect: precise,
      broken,
    });
    wave(pos, precise ? 100 : 51, color, 0.23);
    g.contact = {
      pid: p.pid,
      start: g.time,
      strength: precise ? 6 : 3.3,
      heading: incoming + PI,
      kind: 'block',
      sign: b.side,
    };
    g.hitStop = max(g.hitStop, precise ? 0.079 : 0.032);
    punch(precise ? 5 : 2.3);
    playSound('crack', 0.91, precise ? 1.23 : 0.74);
    if (broken) {
      b.broken = 1.12;
      resetHold(p);
      playSound('splitWood', 0.93, 0.69);
      return false;
    }
    Showcase.start(g, p, precise ? 'parry' : 'guard', incoming, pos);
    if (precise) {
      if (attacker === g.boss) Crown.pressure(g, attacker, 28);
      b.parries++;
      if (!shot) Crossing.open(g, p, attacker, pos);
      charge(14);
      g.slow = max(g.slow, 0.24);
      playSound('ping', 0.95, 1.4);
      if (shot) {
        shot.evil = false;
        shot.returned = true;
        shot.pid = p.pid;
        shot.target = null;
        shot.hits = [];
        shot.dir = alive(attacker) ? angle(shot, attacker) : incoming;
        shot.kind = 'blade';
        shot.dist = 770;
        shot.v = 745;
        shot.dmg = heroDamage() * 1.77;
        shot.r = 16;
        shot.pierce = 1;
        shot.age = 0;
        shot.golden = true;
      } else if (alive(attacker)) {
        attacker.stun = attacker.kind === 'boss' ? 0.45 : 0.86;
        if (attacker.art) attacker.repel = { art: attacker.art, t: 0 };
        attacker.art = null;
        attacker.returnMove = null;
        attacker.follow = null;
        attacker.knock = 137;
        attacker.push = incoming;
        attacker.cast = 0;
        attacker.reaction = { start: g.time, kind: 'rise', sign: b.side, power: 0.68 };
      }
    } else {
      charge(4);
      if (p.inv <= 0) {
        const amount = max(1, round(val * 0.22 * (1 - 0.12 * stat('guard'))));
        p.hp = max(0, p.hp - amount);
        p.inv = 0.19;
        pop(p, '−' + amount, '#147a77', 77, 16);
      }
    }
    return true;
  }
  // Each enemy commits to a heading at the end of its tell. Steps, kicks and
  // recovery are timed against the actual instant the hit is sampled.
  const styles = {
    jab: [0.41, 0.36, 50, 0.7, 11, 41],
    hook: [0.49, 0.43, 53, 1.16, 12, 44],
    wheel: [0.55, 0.5, 56, 1.33, 13, 18],
    leap: [0.51, 0.47, 55, 0.88, 57, 51],
    crush: [0.74, 0.68, 79, 0.88, 24, 46],
    palm: [0.52, 0.42, 74, 0.88, 25, 51],
    staff: [0.58, 0.58, 93, 1.36, 15, 43],
    thrust: [0.54, 0.49, 97, 0.42, 39, 46],
    tiger: [0.65, 0.65, 139, 1.24, 32, 69],
  };
  const sets = {
    walker: ['jab', 'hook', 'wheel'],
    runner: ['leap', 'wheel', 'hook'],
    brute: ['crush', 'palm'],
    guard: ['staff', 'wheel', 'palm'],
    boss: ['tiger', 'palm', 'crush', 'hook'],
  };
  function action(kind, sign, aim) {
    const [wind, rest, range, arc, step, high] = styles[kind];
    return { kind, wind, rest, range, arc, step, high, aim, sign, t: 0, sent: false };
  }
  function motion(f) {
    if(f.paired)return f.paired;
    if (f.bind) return BossBind.pose(f);
    if (f.rite) return Regalia.pose(f);
    if (f.snare || f.toss) return Snared.pose(f);
    if (f.juggle) return Relay.victim(f);
    if (f.felled != null && G.time - f.felled < 0.92) return Relay.getUp(f);
    if (f.defense) return Clash.pose(f);
    const a = f.art || f.repel?.art;
    if (!a) return null;
    const { wind, rest, kind, sign: s } = a;
    const rebound = f.repel ? 1 - smooth(0.005, 0.23, f.repel.t) : 1;
    const t = f.repel ? wind + f.repel.t * 0.42 : a.t;
    const left = t - wind;
    const prepare = smooth(0, wind * 0.48, t),
      drive =
        smooth(-0.193, 0.016, left) * (a.touch ? 1 - 0.58 * smooth(0.018, min(0.21, rest * 0.73), left) : 1),
      through = a.touch ? 0 : smooth(0, 0.21, left);
    const weight = rebound * prepare * (1 - smooth(0.31 * rest, rest, left));
    const punch = drive * (1 - smooth(0.083, 0.78 * rest, left));
    const kick = kind === 'wheel' || kind === 'leap',
      fly = kind === 'leap',
      heavy = kind === 'crush' || kind === 'tiger';
    const wide = kind === 'staff' || kind === 'hook' || kind === 'wheel';
    const jump = fly ? sin(PI * clamp((left + 0.274) / 0.464)) : 0;
    const m = {
      weight,
      s,
      kind,
      leg: kick,
      low: kick && !fly,
      fly,
      drive,
      extend: punch,
      step: wide ? 7 : 5,
      twist: s * (wide ? -0.91 + 1.26 * drive + 0.71 * through : -0.46 + 0.97 * drive),
      lean: heavy ? -0.4 + 1.11 * drive : kick ? -0.39 * punch : 0.14 + 0.28 * punch,
      bank: s * (wide ? 0.37 : 0.1) * punch,
      hip: [
        s * (drive - 0.5) * 4,
        heavy ? 28 - 13 * drive : kick ? (fly ? 24 : 14) : 23 + 2 * drive,
        4 * drive,
      ],
      wrist: [-9, 6, 8],
      guard: [9, 5, 10],
      lift: jump * 32 * rebound,
      arc: 0,
      flat: 0,
      lat: 0,
      up: 0,
    };
    if (kick) {
      m.arc = fly ? 0 : s * (1.26 * (1 - drive) - 1.1 * through);
      m.foot = Ink3.blend([s * 8, 15, 8], [3 * s + 29 * sin(m.arc), fly ? 16 : 7, 31 * cos(m.arc)], punch);
      m.wrist = [-14, 3, -8];
      m.guard = [11, 6, 9];
    } else if (heavy) {
      for (const k of [-1, 1])
        m[k < 0 ? 'wrist' : 'guard'] = [k * (7 - 3 * drive), 19 - 32 * drive, 3 + 15 * drive];
    } else if (kind === 'thrust') {
      m.wrist = [-5, 0, 16];
      m.guard = [-4, -6, -8 + 30 * punch];
      m.arc = 0.29 * s * (1 - drive);
      m.lean = 0.05 + 0.53 * punch;
    } else if (kind === 'staff') {
      m.wrist = [-11, -1, 15];
      m.guard = [-3 + 10 * s * (1 - drive - through), -7, 14];
      m.arc = s * (1.43 - 1.5 * drive - 1.43 * through);
    } else {
      const hand =
        kind === 'hook'
          ? [s * (15 - 11 * drive - 14 * through), -2, 3 + 17 * punch]
          : [s * (10 - 8 * drive), -2 + 3 * drive, 1 + 22 * punch];
      m[s < 0 ? 'wrist' : 'guard'] = hand;
      if (kind === 'palm') m[s < 0 ? 'guard' : 'wrist'] = [-s * 6, 1, 20 * punch];
    }
    if (!kick) {
      // Plant the lead boot just before extension. Lift the trailing boot
      // while gathering or recovering, never both soles at once.
      const lead = kind === 'thrust' ? 1 : s;
      const gather = smooth(0, wind * 0.42, t);
      const push = smooth(-min(0.224, wind * 0.56), -0.026, left);
      const recover = smooth(0.016, rest * 0.54, left);
      const reach = min(1, (a.stride || 0) / (15 * Clash.scale(f)));
      m.feet = [-1, 1].map((k) => {
        const front = k === lead;
        const rise = front
          ? (4 + 4 * reach) * sin(PI * push)
          : 4 * sin(PI * gather) + 5 * reach * sin(PI * recover);
        const z = front
          ? 5 + 6 * push + 3 * reach + 0.2 * (a.back || 0) * gather * (1 - push)
          : -5 - 4 * gather - 4 * reach * (1 - recover);
        return [k * (heavy ? 12 : 9.3), 2.55 + rise, z];
      });
    }
    // Keep the impact legible through a fully weighted attack pose. A hard
    // strike into a winding-up opponent turns the hips before they replant;
    // on extension, hand/foot placement is still solved against the target.
    const recoil = Technique.stagger(f);
    if (recoil && !G.paper) {
      const gain = weight * (0.94 - 0.65 * punch);
      m.hip[1] -= 9 * gain * recoil.bend;
      m.twist += gain * recoil.turn;
      m.lean += gain * recoil.lean;
      m.bank += gain * 0.36 * recoil.turn;
      if (!kick) {
        m.wrist[2] -= 4 * gain * recoil.pulse;
        m.guard[2] -= 4 * gain * recoil.pulse;
      }
    }
    return Clash.fit(f, a, m, Team.target(f) || G.p);
  }
  // Floor marks are in the attacker's local units. A short baton draws its
  // owner into the pocket, while a spear user leaves room for the shaft.
  function spacing(f, kind) {
    const stride = {
      jab: 33,
      hook: 33,
      wheel: 37,
      leap: 35,
      staff: f.arm === 3 ? 49 : 70,
      thrust: 86,
      palm: 36,
      crush: 30,
      tiger: 31,
    }[kind];
    return max(f.r + 13, stride * Clash.scale(f));
  }
  // Take turns entering the same lane. The next attacker can start winding
  // up while the first recovers, and attacks on separate teammates overlap.
  function flank(g, f, p, h, dt, eta) {
    if (g.training || f.kind === 'boss' || f.returnMove || f.follow) return false;
    let side = 0;
    for (const other of g.foes) {
      if (other === f || other.hp <= 0 || other.flying || other.pursuit !== f.pursuit) continue;
      const art = other.art;
      if (!art || art.sent) continue;
      const gap = wrap(angle(other, p) - h);
      if (abs(gap) < 0.69 || abs(art.wind - art.t - eta) < 0.19) {
        side = abs(gap) > 0.02 ? -Math.sign(gap) : f.uid % 2 ? 1 : -1;
        break;
      }
    }
    if (!side) return false;
    const step = at(f, h - side * PI * 0.53, dt * 0.64 * f.speed);
    f.x = clamp(step.x, -RADIUS, RADIUS);
    f.y = clamp(step.y, -RADIUS, RADIUS);
    f.walk = 0.55;
    return true;
  }
  function enemy(g, f, dt, d, h) {
    if (Clash.think(g, f, g.p, dt)) return true;
    const list = f.disarmed
      ? sets.walker
      : g.training && !g.training.live
        ? sets[f.kind]
        : f.arm === 2
          ? ['thrust', 'wheel', 'thrust']
          : f.arm === 1
            ? ['staff', 'palm', 'staff']
            : f.arm === 3
              ? ['staff', 'hook', 'wheel']
              : sets[f.kind];
    if (!list) return false;
    if (f.stun > 0) {
      f.stun = max(0, f.stun - dt);
      f.art = null;
      f.walk = 0;
      if (f.repel && (f.repel.t += dt) >= 0.23) f.repel = null;
      return true;
    }
    f.breath = (f.breath || 0) - dt;
    if (!f.art) {
      const follow = f.follow,
        ret = f.returnMove;
      const next =
          ret ||
          follow ||
          list[g.training && !g.training.live ? forms[g.training.i][1] : (f.combo || 0) % list.length],
        data = styles[next];
      const reach = spacing(f, next);
      const travel = data[4] + (next === 'staff' && f.arm === 3 ? 23 : 0) + (ret ? 42 : follow ? 14 : 0);
      if (d > reach + travel + 8 || f.breath > 0 || f.age < 0.24) {
        if (d > 164) {
          f.follow = null;
          f.returnMove = null;
        }
        return false;
      }
      if (flank(g, f, g.p, h, dt, data[0])) return true;
      f.art = action(next, (f.combo || 0) % 2 === 0 ? -1 : 1, h);
      f.art.distance = reach;
      f.art.range = reach + 13;
      f.art.back = clamp(reach - d, 0, f.arm ? 23 : 10);
      f.lastContact = null;
      if (ret || follow) {
        const a = f.art;
        a.wind = max(0.29, a.wind * (ret ? 0.76 : 0.72));
        a.rest *= 0.76;
        a.step += ret ? 42 : 14;
        a.returned = !!ret;
        a.link = !!follow;
        f.follow = f.returnMove = null;
        if (ret) {
          g.exchange.counters++;
          pop(f, '反', scarlet, 4 * f.r, 19);
        } else g.exchange.chains++;
      }
      if (f.arm === 3 && next === 'staff') {
        f.art.wind *= 0.86;
        f.art.step += 23;
      }
      f.combo = (f.combo || 0) + 1;
    }
    const a = f.art,
      p = g.p,
      prev = a.t;
    f.walk = 0;
    // Sample the extension pose exactly once even on a long simulation frame.
    a.t = !a.sent && prev < a.wind ? min(a.wind, prev + dt) : prev + dt;
    if (a.t < a.wind - 0.2) a.aim += wrap(h - a.aim) * (1 - Math.exp(-12 * dt));
    if (!a.mark && a.t >= a.wind - 0.115) a.mark = Clash.challenge(f, p, a);
    const lunge = (t) => smooth(a.wind - 0.225, a.wind - 0.012, t);
    const gather = (t) => smooth(0, a.wind * 0.48, t);
    const travel =
      min(
        max(0, d - (a.distance ?? spacing(f, a.kind))),
        (a.step + (a.kind === 'staff' ? 14 : 10)) * (lunge(a.t) - lunge(prev)),
      ) -
      (a.back || 0) * (gather(a.t) - gather(prev));
    f.x += cos(a.aim) * travel;
    f.y += sin(a.aim) * travel;
    if (travel > 0) a.stride = (a.stride || 0) + travel;
    if (p.silk && Silk.intercept(g, p, f)) return true;
    if (!a.sent && a.t >= a.wind) {
      if (d < 268) playSound(a.kind === 'wheel' || a.kind === 'staff' ? 'sweep' : 'swish', 0.37, 0.88);
      const flip = p.acro?.kind === 'flip' ? p.acro : null;
      const inLine = (o) => dist(o, f) <= a.range && abs(wrap(angle(f, o) - a.aim)) < a.arc;
      if (flip && !flip.sent && flip.t <= 0.48 && inLine({ x: flip.x0, y: flip.y0 })) flip.evaded = true;
      if (!p.dash && !(flip && p.inv > 0) && inLine(p) && p.form.z < a.high) {
        const power = round(f.power * (a.kind === 'crush' ? 1.16 : a.kind === 'jab' ? 0.86 : 1));
        const hit = Clash.hit(f, p, a);
        if (hit) {
          if (!defend(f, null, power, hit)) {
            if (takeHit(power, a, hit)) fx('burst', hit, 0.158, { r: 18, z: hit.z, col: scarlet });
          } else a.blocked = true;
        }
      }
      a.sent = true;
      if (!a.blocked && (a.kind === 'crush' || a.kind === 'tiger')) {
        const point = f.lastContact || at(f, a.aim, a.range * 0.66);
        wave(point, 67, scarlet, 0.24);
        Fracture.impact(point, 43, a.aim, 208, 2);
      }
    }
    const canLink =
      (!g.training || g.training.live) &&
      a.sent &&
      !a.link &&
      !f.stun &&
      f.art &&
      (a.returned || a.blocked || f.kind === 'boss' || f.combo % 3 === 0) &&
      d < 92;
    if (canLink && a.t >= a.wind + a.rest * 0.51) {
      f.follow =
        a.kind === 'wheel' ? 'hook' : a.kind === 'hook' ? 'jab' : f.kind === 'brute' ? 'palm' : 'wheel';
      f.art = null;
      f.breath = 0;
      return true;
    }
    if (a.t >= a.wind + a.rest) {
      f.art = null;
      f.breath = f.kind === 'runner' ? 0.08 : f.kind === 'boss' ? 0.65 : 0.19;
    }
    return true;
  }

  function flash(f, q, t, l) {
    const size = (f.perfect ? 44 : 29) * clamp(q.k, 0.52, 2.45);
    c.save();
    c.translate(q.x, q.y);
    const r = size * (0.41 + 0.77 * (1 - l ** 4));
    c.rotate(f.dir - eye.yaw + PI / 2);
    c.globalAlpha *= l;
    glow(0, 0, r * 1.17, f.col, 0.39);
    for (let j = 0; j < 16; j++) {
      c.rotate(TAU / 16);
      const a = r * (0.17 + 0.77 * t),
        b = r * (0.72 + 0.8 * sin(13.4 * j) ** 2);
      shape([a, -r * 0.039, b, 0, a, r * 0.02], j % 3 ? f.col : cream);
    }
    disc(0, 0, r, null, cream, 2.56 * l);
    disc(0, 0, r * 0.9, null, f.col, 2.1 * l);
    flare(0, 0, r * 0.68, '#fff9d1');
    c.restore();
  }
  function overlay(g) {
    const p = g.p,
      b = p.block;
    c.save();
    for (const f of g.foes) {
      if (f.hp <= 0 || f.flying || f.juggle || (!f.defense && !(f.restGuard > 0))) continue;
      const q = screenPoint(f, f.r * 4.5 + 11);
      if (!visible(q, 30)) continue;
      const w = clamp(q.k * 17, 13, 35),
        col = f.defense?.kind === 'slip' ? '#45b9f9' : '#0db3a8';
      line([q.x - w, q.y, q.x + w, q.y], ink, 5);
      line([q.x - w, q.y, q.x - w + 2 * w * ((f.poise ?? 100) / 100), q.y], col, 3);
      if (f.defense) groundArc(f, f.r + 10, col, 2.6, f.defense.aim + 1.24, f.defense.aim - 1.24, 2);
    }
    if (alive(g.lock) && g.fp && !(g.take?.weight > 0.35) && !(p.acro?.mate && p.acro.t < 0.62)) {
      const f = g.lock,
        q = screenPoint(f, f.r * 4.7 + (motion(f)?.lift || 0) + 6);
      if (visible(q, 6)) {
        c.save();
        c.translate(q.x, q.y);
        c.rotate(PI / 4);
        const r = clamp(8 * q.k, 9, 18);
        for (let i = 0; i < 4; i++) {
          line([-r, -0.44 * r, -r, -r, -0.44 * r, -r], ink, 4.5);
          line([-r, -0.44 * r, -r, -r, -0.44 * r, -r], '#ffdb71', 2.3);
          c.rotate(PI / 2);
        }
        c.restore();
      }
    }
    for (const f of g.foes) {
      const a = f.art;
      if (!alive(f) || !a || a.sent) continue;
      const time = a.wind - a.t,
        q = screenPoint(f, f.r * 4.24);
      if (time < 0.44 && visible(q, 40)) {
        const perfect = time < openTime;
        const col = perfect ? '#ffd544' : '#da3421';
        groundArc(f, a.range, col, perfect ? 3 : 1.8, a.aim + a.arc, a.aim - a.arc, 2);
        const hand = screenPoint(at(f, a.aim, 10), f.r * (a.kind === 'wheel' ? 1.27 : 2.4));
        flare(hand.x, hand.y, (perfect ? 15 : 8) * clamp(q.k, 0.8, 2), col);
      }
    }
    for (const s of g.shots) {
      if (!s.evil) continue;
      const d = dist(s, p),
        cross = sin(wrap(s.dir - angle(s, p))) * d,
        r = s.r + 15;
      if (abs(cross) > r || cos(wrap(s.dir - angle(s, p))) < 0) continue;
      const toHit = Math.sqrt(max(0, d * d - cross * cross)) - Math.sqrt(max(0, r * r - cross * cross));
      if (toHit > openTime * s.v || s.dist < toHit) continue;
      const tip = screenPoint(s, 37);
      if (visible(tip, 22)) flare(tip.x, tip.y, 15 * clamp(tip.k, 0.8, 2), '#ffd544');
    }
    const q = screenPoint(p, 32 + p.form.z);
    if (b.raise > 0.04 || b.opening > 0) {
      const col = b.opening > 0 && b.perfect ? '#ffb01a' : '#25c9c2';
      c.globalAlpha = clamp(b.raise * 1.6);
      groundArc(p, 36, col, 3.5, b.dir + 1.35, b.dir - 1.35, 3);
      groundArc(p, 34, cream, 1.85, b.dir + 1.24, b.dir - 1.24, 3);
      const before = at(p, b.dir, 20),
        linePts = [];
      for (let i = 0; i <= 26; i++) {
        const a = (TAU * i) / 26,
          loc = at(before, b.dir + PI / 2, 29 * cos(a));
        const node = screenPoint(loc, 38 + 19 * b.line + (29 - 12 * abs(b.line)) * sin(a));
        linePts.push(node.x, node.y);
      }
      shape(linePts, b.opening > 0 ? '#ffc03515' : '#59e6e318', col, 1.68);
      if (b.opening > 0) line(linePts, cream, 1.35 + 2 * b.flash);
    }
    if (b.posture < 99.8 || b.raise > 0.2 || b.broken > 0) {
      const pt = screenPoint(p, p.form.z);
      c.globalAlpha = 0.92;
      const w = clamp(q.k * 31, 36, 78);
      line([pt.x - w * 0.5, pt.y + 10, pt.x + w * 0.5, pt.y + 10], ink, 5.7);
      line(
        [pt.x - w * 0.5, pt.y + 10, pt.x + w * (b.posture / 100 - 0.5), pt.y + 10],
        b.posture < 30 ? scarlet : '#63f0dc',
        3,
      );
    }
    c.restore();
  }
  const forms = [
    ['walker', 0, '直拳'],
    ['runner', 0, '腾空踢'],
    ['walker', 2, '扫腿'],
    ['brute', 0, '双拳砸地'],
    ['guard', 0, '棍扫'],
    ['archer', 0, '弓箭'],
    ['walker', 1, '摆拳'],
    ['brute', 1, '推掌'],
  ];
  function practice(live = false) {
    newGame(chosen);
    const g = G;
    g.training = { live: !!live, silk: live === 'silk', i: -1, due: 0, foe: null };
    g.spawn = Infinity;
    g.buddy.fire = Infinity;
    g.p.inv = 0;
    g.p.charge = 0;
    g.seals = [];
    g.items = [];
    g.foes = [];
    g.props = g.props.filter((o) => dist(o, g.p) > 230);
    g.fp = true;
    g.view = 1;
    g.yaw = -0.67;
    g.tilt = 0;
    g.toast = 0;
    nextPartner(g);
    updateHUD();
  }
  function nextPartner(g) {
    const t = g.training,
      p = g.p;
    t.i = (t.i + 1) % forms.length;
    const [kind, combo, label] = t.silk
      ? [
          t.i === 3 || t.i === 7 ? 'guard' : 'walker',
          t.i >= 4 ? 2 : 0,
          ['齐眉棍', '红缨枪', '甩棍', '重棍卫'][t.i % 4],
        ]
      : t.live
        ? ['walker', 0, ['齐眉棍', '红缨枪', '甩棍', '拳脚'][t.i % 4]]
        : forms[t.i];
    const range = t.silk
      ? [76, 94, 58, 133][t.i % 4]
      : t.live
        ? 75
        : kind === 'archer'
          ? 250
          : kind === 'guard'
            ? 129
            : kind === 'runner'
              ? 133
              : 112;
    const h = t.i === 0 ? -PI / 2 : g.fp ? g.yaw - PI / 2 + 0.74 : p.aim;
    const enemy = spawn(kind, at(p, h, range), { x: p.x, y: p.y });
    enemy.arm = kind === 'guard' ? 1 : 0;
    enemy.combo = combo;
    enemy.cd = kind === 'archer' ? 1.15 : 2.5;
    enemy.hp = enemy.maxhp = kind === 'brute' ? 75 : 58;
    enemy.power = 10;
    if (t.live) {
      enemy.arm = (t.i + 1) % 4;
      enemy.hp = enemy.maxhp = 285;
      enemy.breath = 0.72;
      enemy.age = 0.31;
      enemy.reads = t.i % 2;
    }
    if (t.silk) {
      enemy.arm = [1, 2, 3, 1][t.i % 4];
      enemy.combo = t.i >= 4 && t.i !== 6 ? 2 : 0;
      enemy.hp = enemy.maxhp = kind === 'guard' ? 190 : 125;
      enemy.breath = 0.54;
      p.hemCD = 0;
    }
    if (t.trio) {
      enemy.readCD = Infinity;
      enemy.hp = enemy.maxhp = 265;
      enemy.breath = 1.3;
    }
    t.foe = enemy;
    t.label = label;
    t.due = g.time + (t.live ? 27 : 12);
    t.heading = h;
    if (g.fp) g.lock = enemy;
    p.hp = p.maxhp;
    wave(enemy, 43, ink, 0.28);
  }
  function spar(g) {
    const t = g.training,
      f = t.foe,
      p = g.p;
    if (g.relay || f.snare || f.toss) {
      if (t.silk && f.toss?.landed) t.bout = f.uid;
      t.due = max(t.due, g.time + 2);
      return;
    }
    if (t.silk && t.bout === f.uid && !f.toss && !f.flying && !f.snare) t.due = g.time;
    if (!t.rest && (f.hp <= 0 || f.flying || g.time >= t.due || p.hp <= 0)) {
      t.rest = g.time + 1.21;
      if (f.hp > 0 && !f.flying) {
        spray(f, ink, 10);
        f.hp = 0;
      }
      p.hp = p.maxhp;
    }
    if (t.rest && g.time >= t.rest) {
      t.rest = 0;
      g.foes = [];
      g.orbs = [];
      g.hazards = [];
      g.shots = [];
      nextPartner(g);
      if (t.cross) Crossing.arrange(g);
    }
  }
  return {
    practice,
    spar,
    fresh,
    active,
    press,
    release,
    resetHold,
    counter,
    tick,
    stance,
    guardPose,
    riposteWeight,
    enemy,
    action,
    motion,
    defend,
    flash,
    overlay,
  };
})();
