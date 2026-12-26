// Contextual attacks. One committed action supplies animation, contact geometry,
// release timing and recoil, independently of which camera happens to be active.
const Technique = (() => {
  const { A, frame, pt, bend, blend, I } = Ink3;
  // Yaw and elevation of the brush, relative wrist path, torso coil and
  // forward inclination at preparation, impact and follow-through.
  const paths = {
    heavy: [
      [-0.34, 1.21, -11, 11, 10, -0.61, -0.22],
      [0.03, -0.14, -4, -3, 21, 0.15, 0.54],
      [0.34, -0.53, -7, -11, 8, 0.56, 0.57],
    ],
    riposte: [
      [1.51, 0.23, -10, 1, 14, -0.19, -0.13],
      [0.19, 0.12, -7, -4, 23, -0.71, 0.39],
      [-1.93, 0.68, -17, 4, 3, -1.38, 0.21],
    ],
    slash: [
      [-1.19, 0.61, -15, 1, 3, -0.47, -0.03],
      [0.36, 0.012, -13, -7, 15, 0.39, 0.21],
      [1.24, -0.28, 12, -9, 10, 0.91, 0.35],
    ],
    rise: [
      [-0.95, -0.29, -15, -11, 6, -0.68, 0.27],
      [0.27, 0.34, -9, -13, 14, 0.5, -0.19],
      [0.87, 1.04, 8, 9, 14, 0.8, -0.17],
    ],
    short: [
      [-0.68, 0.77, -8, -3, -8, -0.49, -0.16],
      [0.33, 0.28, -10, -12, 8, 0.67, 0.31],
      [0.74, 0.55, 4, 3, 8, 0.46, -0.13],
    ],
    thrust: [
      [-0.29, 0.24, -11, -7, -9, -0.69, -0.15],
      [0.07, 0.01, -3, -4, 23, 0.39, 0.41],
      [0.11, 0.13, -6, -5, 18, 0.31, 0.33],
    ],
    sweep: [
      [-1.72, 0.11, -17, -6, -3, -0.96, 0.18],
      [0.46, -0.15, -16, -10, 9, 0.56, 0.52],
      [1.82, 0.19, 16, -6, -4, 1.14, 0.24],
    ],
    reverse: [
      [-1.86, -0.1, -15, -8, -9, -1.21, 0.13],
      [-0.27, 0.04, 11, 2, 16, 0.85, 0.04],
      [1.54, 0.39, 14, 1, 2, 1.34, 0.09],
    ],
    chop: [
      [-0.29, 1.34, -9, 15, 6, -0.43, -0.25],
      [0.08, -0.18, -5, -5, 22, 0.16, 0.36],
      [0.28, -0.49, -5, -10, 13, 0.54, 0.63],
    ],
    drop: [
      [-0.57, 1.22, -13, 12, 6, -0.57, -0.19],
      [0.11, -0.85, -5, -8, 20, 0.19, 0.46],
      [0.86, -1.16, 7, -11, 10, 0.75, 0.71],
    ],
  };
  const kicks = ['push', 'low', 'flying'];
  const profiles = {
    riposte: [0.392, 0.074, 8.5, 346, 2.82, 'landKick', 1.22],
    // contact fraction, hit stop, camera impulse, knockback, damage, foley and pitch
    short: [0.33, 0.022, 2.4, 108, 1.04, 'crack', 1.25],
    thrust: [0.42, 0.023, 2.6, 85, 1, 'crack', 1.18],
    sweep: [0.45, 0.026, 3.8, 139, 0.94, 'hit', 1.1],
    reverse: [0.49, 0.036, 4, 172, 1.06, 'hit', 0.93],
    chop: [0.49, 0.047, 5.2, 165, 1.12, 'crack', 0.81],
    drop: [0.46, 0.04, 5, 150, 1.13, 'hit', 0.81],
    rise: [0.44, 0.031, 3, 130, 1, 'crack', 1.09],
    slash: [0.41, 0.024, 2.8, 93, 1, 'hit', 1.22],
    push: [0.43, 0.053, 6.4, 308, 1.47, 'kick', 1.02],
    low: [0.49, 0.036, 4.6, 174, 1.17, 'kick', 1.29],
    flying: [0.47, 0.075, 8.3, 401, 1.98, 'landKick', 0.94],
    heavy: [0.32, 0.06, 6.8, 212, 1.46, 'splat', 0.88],
  };
  const alive = (f) => f?.hp > 0 && !f.flying;
  const part = (p) => (p.swing > 0 ? clamp(1 - p.swing / p.swingTime) : 0);
  function create(kind, sign, aim = 0, start = aim) {
    const leg = kicks.includes(kind);
    return {
      kind,
      sign,
      aim,
      start,
      leg,
      weapon: G?.p?.weapon || 0,
      hit: profiles[kind][0],
      hits: [],
      collided: new Set(),
      lastU: 0,
    };
  }
  function choose(g, target, manual = false) {
    const p = g.p,
      head = p.heading ?? p.aim,
      d = target ? dist(p, target) : Infinity;
    const a = target ? angle(p, target) : g.fp ? g.yaw - PI * 0.5 : p.walk > 0.25 ? p.strideDir : head;
    let neighbours = 0,
      feet = 0,
      row = 0,
      side = 0,
      blocked = false,
      nearWall = false;
    for (const f of g.foes) {
      if (!alive(f)) continue;
      const range = dist(f, p),
        offset = wrap(angle(p, f) - a),
        x = range * cos(offset),
        y = range * sin(offset);
      if (range < 115 + f.r && abs(offset) < 1.88) {
        neighbours++;
        side += sin(offset);
      }
      if (range < 43 + f.r && abs(offset) < 1.52) feet++;
      if (x > 0 && x < 550 && abs(y) < f.r + 12) row++;
    }
    for (const o of g.props) {
      if (o.broken || abs(p.x - o.x) > 113 || abs(p.y - o.y) > 113) continue;
      const x = (o.x - p.x) * cos(a) + (o.y - p.y) * sin(a),
        y = (o.y - p.y) * cos(a) - (o.x - p.x) * sin(a);
      if (x > 0 && x < min(87 + o.r, d) && abs(y) < o.r + 8) blocked = true;
      else if (abs(y) < o.r + 66 && x > -31 && x < 64) {
        nearWall = true;
        side += Math.sign(y) * 2;
      }
    }
    const edge = RADIUS - max(abs(p.x), abs(p.y)) < 68;
    if (g.paper) {
      const e = Doodle.view(g);
      nearWall ||= !Doodle.inside(Doodle.toScreen(p, e, 25), e.rect, 60 * e.rect.k);
    }
    const turn = wrap(a - head),
      close = d < (target?.r || 0) + 39;
    const raised = p.form.z > 10 || (p.form.age >= 0 && p.form.vz > 0);
    let kind;
    if (manual) kind = raised ? 'flying' : feet >= 2 && !nearWall ? 'low' : 'push';
    else if (raised) kind = 'drop';
    else if (blocked) kind = 'chop';
    else if (close && p.autoLeg <= 0 && !p.form.brace && abs(turn) < 1.68)
      kind = feet >= 2 && !nearWall ? 'low' : 'push';
    else if (nearWall || edge) kind = d < 100 ? 'short' : 'thrust';
    else if (abs(turn) > 1.58) kind = 'reverse';
    else if (neighbours >= 2 && row < neighbours) kind = 'sweep';
    else if (d < 80) kind = 'short';
    else if (row >= 2) kind = 'thrust';
    else if ((target?.kind === 'runner' && d < 200) || (p.walk > 0.57 && d < 192)) kind = 'rise';
    else if (target?.kind === 'brute' || target?.kind === 'boss')
      kind = p.lastMove === 'chop' ? 'rise' : 'chop';
    else kind = p.lastMove === 'slash' ? 'rise' : 'slash';
    if (!manual && !raised && !blocked && !nearWall && kind !== 'reverse' && !kicks.includes(kind)) {
      if (p.weapon === 1 && neighbours >= 1 && d > 38)
        kind = p.lastMove === 'sweep' ? (neighbours >= 2 ? 'reverse' : 'rise') : 'sweep';
      if (p.weapon === 2 && d > 40)
        kind =
          neighbours >= 2 && row < neighbours
            ? 'sweep'
            : d < 110 && p.lastMove === 'thrust'
              ? 'rise'
              : 'thrust';
      if (p.weapon === 3 && d < 100 && !kicks.includes(kind))
        kind = p.lastMove === 'short' ? 'rise' : 'short';
    }
    let sign = abs(side) > 0.36 ? Math.sign(side) : p.handSign === 1 ? -1 : 1;
    if (kind === 'reverse') sign = turn > 0 ? 1 : -1;
    if (nearWall) sign = -sign;
    return create(kind, sign, a, head);
  }
  function commit(p, act, duration) {
    duration = Armed.timing(act, duration);
    p.tech = act;
    p.lastActionAt = G.time;
    p.aim = act.aim;
    p.swingTime = duration;
    p.swing = duration;
    p.lastMove = act.kind;
    p.handSign = act.sign;
    if (act.leg) p.autoLeg = 1.3;
    if (act.kind !== 'reverse') p.face = cos(act.aim) >= 0 ? 1 : -1;
  }
  function clear(p) {
    p.tech = null;
    p.pendingCut = null;
    p.swing = 0;
  }
  function kick() {
    if (Net.action('kick')) return;
    if (Silk.follow('kick')) return;
    if (!playing()) return;
    const p = G.p;
    if (p.airAction || Acro.counter(true) || Duel.counter() || p.legCD > 0) return;
    Duel.resetHold(p);
    if (p.pendingSmash || p.dash > 0 || p.spin > 0) {
      p.queueKick = true;
      return;
    }
    // A rear foe closing one step faster during takeoff must not flip a
    // forward kick around. Keep explicit lock priority, then favor facing.
    const reach = p.form.age >= 0 ? 129 : 92,
      forward = G.fp ? G.yaw - PI / 2 : (p.heading ?? p.aim);
    let tar = null,
      best = Infinity;
    for (const f of G.foes) {
      if (f.hp <= 0 || f.flying || f.juggle) continue;
      const d = dist(p, f);
      if (d >= reach) continue;
      if (G.fp && G.lock === f) {
        tar = f;
        break;
      }
      const delta = wrap(angle(p, f) - forward);
      if (G.fp && abs(delta) > 1.12) continue;
      const score = d + 14 * (1 - cos(delta));
      if (score < best) {
        tar = f;
        best = score;
      }
    }
    const act = choose(G, tar, true);
    clear(p);
    commit(p, act, act.kind === 'low' ? 0.55 : act.kind === 'flying' ? 0.49 : 0.44);
    p.fire = max(p.fire, p.swingTime + 0.031);
    p.legCD = 0.74;
  }
  function facing(p) {
    const a = p.tech;
    if (!a) return p.aim;
    const u = part(p);
    return a.start + wrap(a.aim - a.start) * smooth(0, a.hit * (a.kind === 'reverse' ? 0.98 : 0.77), u);
  }
  // The same two-bone solve is used for kick contacts and rendered feet.
  function sample(a, u, airHeight = 0) {
    if (!a || u >= 1) return null;
    if (a.brake && u >= a.stopped) return Relay.follow(a, u, airHeight);
    if (a.stopped && u > a.stopped) u = a.stopped * (1 - smooth(a.stopped + 0.04, 1, u));
    if (u <= 0) return a.ready || null;
    const { sign: s, kind, leg, hit } = a,
      low = kind === 'low',
      fly = kind === 'flying';
    const weight = smooth(0, hit * 0.49, u) * (1 - smooth(0.68, 1, u));
    const drive = smooth(hit * 0.49, hit + 0.033, u);
    const follow = smooth(hit + 0.018, 0.731, u);
    const extend = drive * (1 - smooth(hit + 0.1, 0.83, u));
    const pivot = sin(PI * smooth(0.06, 0.92, u));
    const recoil = a.recoil || 0;
    const height = low ? 14 : fly ? 25 : 27;
    const arc = low ? s * (1.32 - 1.32 * drive - 1.32 * follow) : 0;
    if (leg) {
      const hip = [-s * (low ? 2.1 : 4.8), height + 2 * extend, low ? 2 : 3.6 * extend];
      const h = low ? 6.3 : fly ? max(7.5, 25 - airHeight * 0.32) : 31 + 4 * extend;
      const chamber = [s * 7, low ? 7 : 18, 10];
      const goal = [3 * s + sin(arc) * (low ? 30 : 0), h, cos(arc) * (fly ? 32 : low ? 30 : 34)];
      const foot = blend(chamber, goal, low ? smooth(0.14, 0.38, u) * (1 - smooth(0.65, 0.91, u)) : extend);
      const angle = low ? s * (-0.83 + 1.26 * drive + 0.69 * follow) : s * (0.36 - 0.99 * extend);
      const lean = low ? 0.53 : -0.16 - extend * (fly ? 0.63 : 0.46) + 0.08 * recoil;
      return {
        kind,
        s,
        leg,
        low,
        fly,
        weight,
        drive,
        extend,
        hip,
        foot,
        arc,
        twist: angle,
        lean,
        bank: s * (low ? 0.65 : 0.24) * pivot,
        wrist: [-15, 3, -9 - 4 * extend],
        guard: [s * 13, 6, 10],
        lat: -1.37,
        up: 0.51,
        flat: -2.53,
        step: 0,
        trail: false,
      };
    }
    const keys = paths[kind],
      r = keys[0].map((x, i) => mix(mix(x, keys[1][i], drive), keys[2][i], follow));
    const [yaw, elev, side, y, z, coil, lean] = r;
    const long = kind === 'thrust',
      wide = kind === 'sweep' || kind === 'reverse';
    const lowDip =
      kind === 'rise'
        ? 8 * (1 - drive)
        : kind === 'sweep'
          ? 9.5
          : kind === 'reverse'
            ? 2
            : kind === 'chop'
              ? 4 * drive
              : 0;
    const hip = [
      s * (drive - 0.5) * (wide ? 10 : 3.1),
      28.8 - 4.8 * drive - lowDip,
      (long ? 8 : 3.9) * drive,
    ];
    const wrist = [s * side, y, z - 3 * recoil];
    const flat = clamp(atan2(sin(a.aim) * 0.84, abs(cos(a.aim))), -1.21, 1.21);
    const lift = kind === 'drop' ? -0.01 : kind === 'chop' ? -0.1 : 0;
    const targetTilt = kind === 'rise' ? 0.24 : kind === 'chop' ? -0.46 : 0;
    const pose = {
      weapon: a.weapon,
      ext: a.link ? 1 - smooth(0.76, 1, u) : Arms.extension(u),
      kind,
      slide: a.weapon === 2 && long ? weight * (46 - 43 * extend) : a.weapon === 1 && wide ? weight * 8 : 0,
      s,
      leg,
      weight,
      drive,
      extend,
      hip,
      twist: s * coil,
      lean: lean - 0.085 * recoil,
      bank: s * (drive - 0.4) * (wide ? 0.4 : 0.18),
      wrist,
      guard: [10 + 4 * drive, 4 - 10 * drive, 10 - 22 * drive],
      lat: yaw * s,
      up: elev + lift + 0.084 * recoil,
      step: long ? 9 : wide ? 5 : 4,
      flat: flat + (long ? -0.3 * (1 - drive) : -elev + targetTilt + 0.47 * yaw * s),
      trail: u > 0.18 && u < 0.74,
    };
    Armed.apply(a, pose, u, airHeight);
    if (a.ready && u < hit * 0.58) {
      const t = smooth(0, hit * 0.58, u);
      for (const k of ['wrist', 'hip', 'guard']) pose[k] = blend(a.ready[k], pose[k], t);
      for (const k of ['lean', 'bank', 'twist', 'lat', 'up', 'step', 'drive', 'flat'])
        pose[k] = mix(a.ready[k], pose[k], t);
      pose.weight = 1;
    }
    return a.relayStep ? Relay.fit(a, pose, u, airHeight) : pose;
  }
  function state(p) {
    if(p.paired)return p.paired;
    if (p.silk) return Silk.pose(p);
    if (p.airAction?.breach) return p.airAction.motion;
    if (p.mantle) return Cloak.pose(p);
    if (p.airAction?.repulsed) return Rebuff.pose(p);
    const m = sample(p.tech, part(p), p.form.z);
    if (m?.captured && (G.boss?.bind || G.bossShot?.kind === 'break')) return Crown.interrupted(p, m);
    return p.tech?.relayStep || m?.captured
      ? Relay.clearance(p, m)
      : Crown.interrupted(p, m) || Crown.stance(p) || Showcase.pose(p) || Tactics.sentry(p);
  }
  function legs(m, k, hip, air = 0) {
    const front = k === m.s;
    const base = A(hip, [k * 2.72, 0, -k * m.twist * 2]);
    let goal = front ? m.foot : [k * 8, 2.55, -4.2];
    if (!front && m.fly) goal = blend(goal, [k * 7, 15, -19], air);
    const pole = front ? [k * 0.33, 1, 0.47] : [k * 0.72, 0.07, 1];
    const [knee, toe] = bend(base, goal, pole, 15.9, 15.36);
    const angle = front ? m.arc : k * (0.24 + 0.76 * m.extend);
    const pitch = front ? (m.low ? -0.26 : -1.17 * m.extend) : 0;
    const shoe = frame(I, toe, angle, pitch);
    return { base, knee, toe, angle, pitch, point: pt(shoe, [k * 0.36, -1.18, 5.8]) };
  }
  function weapon(m, airHeight = 0) {
    const basis = frame(I, m.hip, m.twist, m.lean, m.bank);
    const shoulder = pt(basis, [-3.31, 15, 0]);
    const [elbow, wrist] = bend(
      shoulder,
      A(shoulder, m.wrist),
      m.elbows?.[0] || [-0.54, -0.8, -1],
      12.35,
      11.62,
    );
    // Limit downward reach at the floor and keep the counterweight clear.
    const length = Arms.reach(m.weapon || 0, m.ext) - (m.slide || 0),
      butt = Arms.butt[m.weapon || 0] + (m.slide || 0);
    const up = clamp(
      m.up,
      -Math.asin(clamp((airHeight / 1.08 + wrist[1] - 2) / length)),
      Math.asin(clamp((airHeight / 1.08 + wrist[1] - 1) / butt)),
    );
    const tip = pt(frame(I, wrist, m.lat, PI / 2 - up, 0), [0, length, 0]);
    return { elbow, wrist, tip, up, length };
  }
  function impact(a, f, heading, z, remote = false, where = null) {
    if (!a || f.ward > 0) return;
    const [, freeze, strength, , , voice, pitch] = profiles[a.kind],
      g = G;
    const power = remote ? 0.56 : 1;
    const sweep = ['low', 'reverse', 'sweep'].includes(a.kind),
      hard = a.kind === 'riposte' || a.kind === 'heavy' || a.kind === 'flying' || a.kind === 'chop';
    const first = !a.landed;
    a.landed = true;
    if (first) {
      g.hitStop = max(g.hitStop, remote ? 0 : freeze);
      if (!remote)
        g.contact = { pid: g.p.pid, start: g.time, strength, heading, sign: a.sign, sweep, kind: a.kind };
      punch(strength * power);
      playSound(voice, (a.leg || hard ? 0.87 : 0.61) * power, pitch);
      if (!remote && a.kind === 'flying') playSound('hit', 0.7, 0.72);
      a.recoil = power;
    }
    f.reaction = {
      start: g.time,
      kind: a.kind,
      sign: a.sign,
      heading,
      z,
      power: strength * 0.09 * power * (f.kind === 'boss' ? 0.36 : 1),
    };
    const atHit = where || at(f, heading, -f.r * 0.45);
    fx('accent', atHit, hard ? 0.244 : 0.18, {
      dir: heading,
      z,
      sz: (hard ? 52 : sweep ? 37 : 29) * power,
      wide: sweep,
      high: a.kind === 'rise',
      hard,
      leg: a.leg,
      sign: a.sign,
    });
    if (hard || a.leg) wave(f, a.kind === 'low' ? 53 : 70, hard ? gold : scarlet, 0.22);
  }
  // The camera recoils along the force, banks a little on a sweep, and
  // decays in the simulation clock so it cannot run ahead of a hit stop.
  function reaction(g, yaw = 0) {
    const a = g.contact;
    if (!a) return null;
    const u = (g.time - a.start) / 0.214;
    if (u >= 1) return null;
    const k = a.strength * (1 - u) ** 2 * cos(u * 6.4);
    const up = a.kind === 'rise' ? -1.5 : ['chop', 'drop', 'heavy'].includes(a.kind) ? 1.45 : 0;
    const direction = a.heading - yaw;
    return {
      x: k * (a.sweep ? a.sign * 1.44 : cos(direction)),
      y: k * (up || sin(direction)),
      bank: a.sweep ? a.sign * k * 0.004 : 0,
      zoom: k * (a.sweep ? 0.0014 : 0.0037),
    };
  }
  function stagger(f) {
    if(f.paired)return null;
    if (f.juggle) return null;
    const r = f.reaction;
    if (!r) return null;
    const hero = !f.kind;
    const u = clamp((G.time - r.start) / (hero ? 0.295 : 0.34));
    if (u >= 1) return null;
    const pulse = (1 - u) ** 2;
    const wave = min(0.89, (0.15 * pulse + sin(PI * u ** 0.54) * (1 - u)) * r.power);
    const z = ((r.z ?? 35) - (f.form?.z || 0)) / (hero ? 1.08 : Clash.scale(f)),
      low = r.kind === 'low' || r.kind === 'wheel' || z < 17,
      high = z > 47,
      up = r.kind === 'rise' || r.kind === 'flying',
      down = ['crush', 'tiger', 'chop', 'drop'].includes(r.kind);
    // Project the blow into the victim's frame: a rear strike pitches forward,
    // a flank strike turns the shoulders and a shin strike folds the knees.
    const facing = hero ? (f.heading ?? f.aim) : Clash.facing(f, G.p);
    const delta = (r.heading ?? facing + PI) - facing;
    const moment = sin(delta) + (r.sign || 1) * (low || r.kind === 'sweep' ? 1.12 : 0.31);
    return {
      pulse,
      lean: wave * (low ? 0.69 : down ? 0.56 : cos(delta) * (up || high ? 1.13 : 0.77)),
      turn: wave * moment,
      bend: wave * (low || down ? 1.3 : high ? 0.04 : 0.36),
      z: hero ? 0 : wave * (up ? 24 : low ? 4 : 0),
    };
  }
  function trace(g, a, m, heading) {
    const p = g.p;
    const local = frame(I, [p.x, p.form.z, p.y], PI / 2 - heading, 0, 0, 1.08);
    let start, end;
    if (a.leg) {
      const { knee, toe, point } = legs(m, m.s, m.hip, p.form.air);
      start = pt(local, blend(knee, toe, 0.58));
      end = pt(local, point);
    } else {
      if (a.relayStep || m.captured) Relay.clearance(p, m, true, heading);
      const arm = weapon(m, p.form.z);
      start = pt(local, arm.wrist);
      end = pt(local, arm.tip);
    }
    const dx = end[0] - start[0],
      dy = end[2] - start[2];
    const radius = a.leg ? 9 : 7 + stat('giant') * 2;
    function overlap(f, top) {
      const t = clamp(((f.x - start[0]) * dx + (f.y - start[2]) * dy) / (dx * dx + dy * dy + 0.001));
      const z = mix(start[1], end[1], t);
      if (z > top + radius || hypot(f.x - start[0] - dx * t, f.y - start[2] - dy * t) > f.r + radius)
        return null;
      return { x: start[0] + dx * t, y: start[2] + dy * t, z };
    }
    for (const f of g.foes) {
      if (!alive(f) || f.ward > 0 || a.hits.includes(f)) continue;
      if (a.relayStep ? !Relay.valid(g, p, a, f) : f.juggle) continue;
      if (dist(p, f) > 138 + f.r * 1.9) continue;
      const contactRadius = a.relayStep
        ? [3.85, 3.6, 2.9, 2.62][a.weapon]
        : a.leg
          ? 6.8
          : 4.8 + stat('giant');
      const loc = Clash.contact(start, end, contactRadius, f, p);
      if (loc && Clash.intercept(f, p, a, loc)) {
        a.hits.push(f);
        if (a.stopped) return;
        continue;
      }
      if (!loc) continue;
      a.hits.push(f);
      if (a.relayStep) return Relay.onContact(g, p, a, f, loc, m);
      const crit = Math.random() < 0.06 + stat('crit') * 0.14;
      const spec = profiles[a.kind];
      const impulse =
        a.kind === 'riposte'
          ? 1890
          : a.leg
            ? a.kind === 'flying'
              ? 1870
              : a.kind === 'low'
                ? 1210
                : 1530
            : 0;
      const dir = angle(p, f) - (m.low ? a.sign * 0.32 : 0);
      impact(a, f, dir, loc.z, false, loc);
      a.contact = loc;
      if (a.pass) Crossing.hit(g, p, a, f, loc);
      if (
        a.pass ||
        (m.captured && (a.heavy || f.kind === 'boss' || f.kind === 'guard')) ||
        !['sweep', 'reverse', 'riposte', 'low'].includes(a.kind)
      )
        a.stopped = a.lastSample;
      hurtEnemy(
        f,
        heroDamage() *
          Tactics.power(g, a, f, a.damage ?? spec[4]) *
          (a.leg ? 1 : Arms.force[a.weapon || 0]) *
          (crit ? 2 : 1),
        spec[3] * (crit ? 1.32 : 1),
        at(f, dir, -35),
        crit,
        impulse,
      );
      if (a.stopped) return;
    }
    if (a.relayStep) return;
    for (const o of g.props) {
      if (o.broken || a.collided.has(o) || abs(p.x - o.x) > 129 || abs(p.y - o.y) > 129) continue;
      const q = overlap(o, [31, 57, 66, 46][o.type]);
      if (!q) continue;
      const dir = angle(p, o);
      impact(a, o, dir, q.z);
      Fracture.impact(q, radius, dir, a.leg ? 363 : 208, a.leg || a.kind === 'chop' ? 3 : 1, a);
    }
    if (a.leg && (!a.point || dist(a.point, { x: end[0], y: end[2] }) > 3)) {
      const here = { x: end[0], y: end[2], z: end[1] };
      if (a.point) fx('shoeTrail', here, 0.108, { prev: a.point, z: here.z });
      a.point = here;
    }
  }
  function tick(g, dt) {
    const p = g.p;
    p.legCD = max(0, p.legCD - dt);
    p.autoLeg = max(0, p.autoLeg - dt);
    if (p.queueKick && p.dash <= 0 && !p.pendingSmash && p.spin <= 0) {
      p.queueKick = false;
      kick();
    }
    const a = p.tech;
    if (!a) return;
    a.recoil = (a.recoil || 0) * Math.exp(-28 * dt);
    const u = p.swing > 0 ? part(p) : 1;
    if (p.pendingCut && alive(p.pendingCut.target) && u < a.hit) {
      const delta = wrap(angle(p, p.pendingCut.target) - a.aim);
      a.aim += clamp(delta, -dt * 4.6, dt * 4.6);
      p.aim = a.aim;
    }
    if (a.weapon === 3 && !a.leg && a.lastU < 0.2 && u >= 0.2) playSound('click', 0.7, 1.57);
    if (a.lastU < a.hit * 0.7 && u >= a.hit * 0.7) {
      const wide = a.kind === 'low' || a.kind === 'sweep' || a.kind === 'reverse';
      playSound(
        wide ? 'sweep' : a.leg ? 'swish' : 'whip',
        a.leg ? 0.64 : 0.37,
        wide ? 0.98 : a.leg ? 1.23 : 1.06,
      );
    }
    const low = a.kind === 'low';
    const from = max(a.lastU, a.relayStep ? a.hit * 0.55 : low ? 0.33 : a.hit * 0.74),
      to = min(u, low ? 0.704 : a.leg ? a.hit + 0.185 : 0.659);
    if (to > from) {
      // Substep the fast arc even on a frame that straddles impact.
      const n = Math.ceil((to - from) / (a.leg ? 0.013 : 0.006));
      for (let i = 1; i <= n; i++) {
        const v = mix(from, to, i / n);
        const heading =
          a.start + wrap(a.aim - a.start) * smooth(0, a.hit * (a.kind === 'reverse' ? 0.98 : 0.77), v);
        if (a.stopped) break;
        a.lastSample = v;
        trace(g, a, sample(a, v, p.form.z), heading);
      }
    }
    a.lastU = u;
    p.heading = facing(p);
    p.face = cos(p.heading) >= 0 ? 1 : -1;
    if (u >= 1) {
      p.heading = a.aim;
      p.tech = null;
      if (a.weapon === 3 && a.heavy && a.contact && p.nextArm == null && !p.queueKick && !p.queueSpin) {
        const b = create('rise', -a.sign, a.aim, p.heading);
        b.link = true;
        b.damage = 0.93;
        commit(p, b, 0.244);
        p.fire = max(0.27, p.fire);
      }
    }
  }
  const names = {
    push: '前蹬',
    low: '扫堂腿',
    flying: '腾空飞踢',
    slash: '斜斩',
    sweep: '横扫',
    thrust: '直刺',
    rise: '上挑',
    reverse: '回身斩',
    short: '贴身短打',
    chop: '立劈',
    drop: '凌空下击',
  };
  function demo(t, leg, arm = 0) {
    const set = leg
      ? kicks
      : [
          ['slash', 'sweep', 'thrust', 'rise', 'reverse', 'short', 'chop'],
          ['sweep', 'reverse', 'rise', 'chop'],
          ['thrust', 'rise', 'reverse', 'drop'],
          ['short', 'rise', 'slash', 'reverse'],
        ][arm];
    const i = floor(t / 2.33),
      kind = set[i % set.length];
    return { ...create(kind, i % 2 === 0 ? 1 : -1), weapon: arm };
  }
  return {
    names,
    reaction,
    choose,
    kick,
    sample,
    state,
    legs,
    weapon,
    commit,
    clear,
    part,
    tick,
    profiles,
    impact,
    stagger,
    demo,
    create,
  };
})();
