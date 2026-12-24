// Shared by the host and both projections. The helper and the rider solve
// the same contact in the helper's joint space, with no object links in packets.
const Acro = (() => {
  const { I, A, D, M, blend, frame, pt, bend } = Ink3;
  const grounded = (p) =>
    p.hp > 0 &&
    !p.airAction &&
    !p.acro &&
    !p.dash &&
    !p.form.z &&
    p.form.age < 0 &&
    p.form.landing < 0 &&
    !p.spin &&
    !p.pendingSmash &&
    p.block.broken <= 0 &&
    p.tech?.kind !== 'riposte';
  const poleArm = (p) => p.weapon === 1 || p.weapon === 2;
  const free = (p) => !p.linkCD && grounded(p);
  function helper(g, p = g.p) {
    if (!free(p)) return null;
    let best = null,
      range = 119;
    for (const s of g.team || g.party || []) {
      const b = s.p;
      if (b === p || !free(b) || !b.block.held || b.block.opening > 0) continue;
      const d = dist(p, b);
      if (d < range && RADIUS - max(abs(b.x), abs(b.y)) > 32) {
        range = d;
        best = b;
      }
    }
    return best;
  }
  function prepare(p, kind, dir, mate = 0, pole = false) {
    const a = (p.acro = {
      kind,
      dir,
      mate,
      pole,
      t: 0,
      x0: p.x,
      y0: p.y,
      from: p.heading ?? p.aim,
      counter: '',
    });
    Technique.clear(p);
    Duel.resetHold(p);
    p.queueKick = p.queueSpin = false;
    p.queueHeavy = null;
    p.form = Martial.fresh();
    p.walk = 0;
    p.aim = dir;
    p.fire = max(p.fire, 0.2);
    return a;
  }
  function flip() {
    if (Net.action('flip')) return;
    if (!playing()) return;
    const g = G,
      p = g.p;
    if (!grounded(p) || p.cd > 0) return;
    const focus = closest(p, 229, [], true);
    const dir = focus ? angle(p, focus) : g.fp ? g.yaw - PI / 2 : p.heading;
    const a = prepare(p, 'flip', dir);
    a.foeID = focus?.uid;
    p.cd = p.cdMax = 1.64 / (1 + stat('dash') * 0.24);
    p.inv = max(p.inv, 0.48);
    g.waypoint = null;
    playSound('swish', 0.67, 0.92);
  }
  // The left deltoid rises into the boot while the head leans to the other
  // side. For long arms the crossbar spans both palms, away from the face.
  function brace(a, t) {
    const pressed = smooth(0.23, 0.31, t) * (1 - smooth(0.31, 0.4, t));
    const lift = smooth(0.32, 0.41, t),
      pole = a.pole;
    const weight = smooth(0, 0.175, t) * (1 - smooth(0.41, 0.6, t));
    const y = 22 - 6 * pressed + 6 * lift;
    const m = {
      weight,
      kind: 'block',
      s: 1,
      hip: [pole ? 0 : -1, y, -2],
      lean: (pole ? -0.12 : 0.24) - 0.13 * lift,
      bank: pole ? 0 : 0.48,
      twist: 0,
      wrist: pole ? [-8, 1 + 5 * lift, 20] : [-13, -9, 8],
      lat: pole ? PI / 2 : -1.25,
      up: pole ? 0 : 0.25,
      flat: pole ? 0 : -0.48,
      drive: 1,
      step: 7,
      trail: false,
      guard: [21, -8, 1],
      weapon: a.arm,
    };
    const spine = frame(I, m.hip, m.twist, m.lean, m.bank);
    const shoulder = pt(spine, [3.31, 15, 0]);
    if (pole) {
      const hand = Technique.weapon(m).wrist;
      m.guard = D(A(hand, [22, 0, 0]), shoulder);
      m.rest = A(hand, [11, a.arm === 2 ? 1.93 : 2.55, 0]);
    } else {
      const [elbow] = bend(shoulder, A(shoulder, m.guard), [1, 0.06, -0.13], 12.35, 11.62);
      m.rest = A(blend(shoulder, elbow, 0.74), [0, 2.9, 0]);
    }
    return m;
  }
  function support(a, t) {
    const pos = pt(frame(I, [a.bx, 0, a.by], PI / 2 - a.baseDir, 0, 0, 1.08), brace(a, t).rest);
    return { x: pos[0], y: pos[2], z: pos[1] };
  }
  function pose(p) {
    const a = p.acro;
    if (!a || p.tech || a.kind === 'flip') return null;
    if (a.kind === 'base') {
      const m = brace(a, a.t);
      const ready = a.ready;
      if (ready && (a.t < 0.18 || a.held)) {
        const amount = m.weight;
        for (const key of ['hip', 'wrist', 'guard']) m[key] = blend(ready[key], m[key], amount);
        for (const key of ['lean', 'bank', 'twist', 'lat', 'up', 'flat', 'step', 'drive'])
          m[key] = mix(ready[key], m[key], amount);
        m.weight = mix(ready.weight, 1, amount);
      }
      return m;
    }
    const t = a.t;
    const weight = smooth(0.04, 0.225, t) * (1 - smooth(0.465, 0.716, t));
    if (!weight) return null;
    const plant = smooth(0.122, 0.26, t) * (1 - smooth(0.405, 0.55, t));
    const load = smooth(0.23, 0.31, t) * (1 - smooth(0.31, 0.4, t));
    const launch = smooth(0.354, 0.51, t);
    return {
      kind: 'vault',
      s: 1,
      weight,
      hip: [1, 25 - 8 * load + 3 * launch, -2 + launch * 4],
      lean: 0.33 + load * 0.29 + 0.37 * launch,
      bank: -0.14,
      twist: -0.25,
      step: 0,
      drive: plant,
      wrist: [-16, -6, -10],
      guard: [10, 5, 15],
      lat: -1.12,
      up: 0.21,
      flat: 0.12,
      weapon: p.weapon,
      trail: false,
      feet: [
        blend([-7, 8, -20], [-7, 18, 12], plant),
        blend([6, 14, 14 - 34 * launch], [-0.36, 2.74, -1.48], plant),
      ],
    };
  }
  function pair(g, p, b) {
    const foe = (g.lock?.hp > 0 && dist(b, g.lock) < 390 ? g.lock : null) || closest(b, 357);
    const v = motionVector(),
      h = angle(b, p);
    const dir = foe ? angle(b, foe) : v.mag > 0.18 ? atan2(v.y, v.x) : angle(p, b);
    const pole = poleArm(b),
      baseDir = h + (pole ? 0 : PI / 2);
    const a = prepare(p, 'vault', dir, b.pid, pole);
    const ready = Duel.guardPose(b);
    const base = prepare(b, 'base', dir, p.pid, pole);
    base.ready = ready;
    for (const w of [a, base]) Object.assign(w, { baseDir, arm: b.weapon, bx: b.x, by: b.y });
    a.foeID = foe?.uid;
    a.pivot = support(a, 0.4);
    base.held = true;
    p.linkCD = b.linkCD = 2.65;
    p.inv = max(p.inv, 0.39);
    b.inv = max(b.inv, 0.41);
    g.waypoint = null;
    playSound('swish', 0.57, 1.19);
  }
  function jump() {
    if (G.p.acro) return true;
    if (G.p.block.held) {
      flip();
      return true;
    }
    const b = helper(G);
    if (!b) return false;
    pair(G, G.p, b);
    return true;
  }
  function counter(leg) {
    const a = G.p.acro;
    if (!a) return false;
    if (a.kind === 'base' || a.sent || a.counter) return true;
    if (a.kind === 'vault') a.counter = leg ? 'kick' : 'cut';
    else if (a.t < 0.82) a.counter = a.t > 0.535 ? 'slam' : leg || a.t < 0.3 ? 'kick' : 'cut';
    return true;
  }
  function target(g, a) {
    return g.foes.find((f) => f.uid === a.foeID && f.hp > 0 && !f.flying);
  }
  // Commit before landing. Body motion and attack timing are separate;
  // damage still requires the ordinary swept weapon/heel test to connect.
  function attack(g, p, a, dt) {
    const vault = a.kind === 'vault',
      late = a.counter === 'slam';
    const land = vault ? 0.99 : 0.73;
    if (a.sent || (!a.counter && !vault)) return;
    const kick = a.counter === 'kick' || !a.counter;
    const kind = late ? 'low' : kick ? 'flying' : 'drop';
    const strike = land + (late ? 0.115 : kick ? -0.024 : -0.045),
      duration = late ? 0.5 : 0.438;
    if (a.t + duration * Technique.profiles[kind][0] + dt < strike) return;
    a.sent = true;
    a.counter ||= 'kick';
    const f = target(g, a);
    const dir = f && dist(p, f) < 340 ? angle(p, f) : a.dir;
    const act = Technique.create(kind, a.pole ? -1 : 1, dir, p.heading);
    act.damage = (vault ? 2.88 : 2.21) * (a.evaded ? 1.28 : 1);
    act.aerial = true;
    Technique.commit(p, act, duration);
    p.fire = duration + 0.073;
    if (act.leg) p.legCD = duration + 0.2;
    else p.smash = duration + 0.22;
  }
  function finish(p) {
    const a = p.acro;
    p.acro = null;
    p.form = Martial.fresh();
    if (a.kind === 'base' && a.held && p.block.broken <= 0) {
      p.block.held = true;
      p.block.precise = false;
      p.block.age = 0.6;
      p.block.raise = a.ready?.weight || 0;
      p.block.dir = p.heading;
    }
  }
  function land(g, p, a, t, end) {
    const m = p.form;
    if (!a.down) {
      a.down = true;
      m.z = m.air = m.vz = 0;
      spray(p, ink, 9, 96, 8);
      wave(p, a.kind === 'vault' ? 76 : 48, a.counter ? gold : ink, 0.24);
      playSound('hit', 0.48, 0.8);
      if (a.kind === 'vault') Fracture.impact(p, 45, a.dir, 346, 3);
    }
    m.brace = 0.85 * sin(PI * clamp((t - end) / 0.16));
    if (t >= end + 0.16) finish(p);
  }
  function back(g, p, a, dt) {
    const m = p.form,
      t = a.t;
    const u = clamp((t - 0.09) / 0.64);
    m.brace = smooth(0, 0.082, t) * (1 - smooth(0.09, 0.19, t));
    m.z = 4 * 79 * u * (1 - u);
    m.vz = (4 * 79 * (1 - 2 * u)) / 0.64;
    m.air = smooth(0, 45, m.z);
    const turn = clamp((t - 0.09) / 0.555);
    m.turn = -TAU * smooth(0, 1, turn);
    m.tuck = smooth(0, 0.305, turn) * (1 - smooth(0.64, 1, turn));
    m.bank = -0.37 * sin(TAU * u) * m.tuck;
    if (a.evaded && !a.slowed) {
      a.slowed = true;
      g.slow = max(g.slow, 0.235);
      playSound('ping', 0.67, 1.23);
    }
    if (t > 0.09 && !a.up) {
      a.up = true;
      wave(p, 43, ink, 0.21);
    }
    const retreat = 105 * (smooth(0.09, 0.73, t) - smooth(0.09, 0.73, t - dt));
    if (!a.chase && a.counter && t >= 0.39) {
      a.chase = { x: p.x, y: p.y };
      const f = target(g, a);
      a.dir = f ? angle(p, f) : a.dir;
      const left = max(0.09, (a.counter === 'slam' ? 0.84 : 0.755) - t);
      a.d = max(0, min(left * 590, f ? dist(p, f) - (a.counter === 'cut' ? 53 : 37) : 78));
      a.start = t;
      a.until = t + left;
    }
    if (a.chase) {
      const h = a.d * (smooth(a.start, a.until, t) - smooth(a.start, a.until, t - dt));
      p.x += h * cos(a.dir);
      p.y += h * sin(a.dir);
    } else if (t < 0.73) {
      p.x -= cos(a.dir) * retreat;
      p.y -= sin(a.dir) * retreat;
    }
    attack(g, p, a, dt);
    if (t >= 0.73) land(g, p, a, t, 0.73);
  }
  // At point-blank range land on the open flank of the target circle.
  // Otherwise the rider would come straight back down on the helper.
  function landing(a, q, f) {
    if (!f) return { dir: a.dir, d: 247 };
    const r = dist(q, f),
      reach = a.counter === 'cut' ? 54 : 38,
      dir = angle(q, f);
    const d = clamp(r - reach, min(57, r + reach - 0.01), 293);
    if (r > reach + 57 || r < 0.03) return { dir, d };
    const offset = Math.acos(clamp((r * r + d * d - reach * reach) / (2 * r * d), -1, 1));
    const b = { x: a.bx, y: a.by };
    const side =
      a.flight?.side ?? (dist(at(q, dir + offset, d), b) > dist(at(q, dir - offset, d), b) ? 1 : -1);
    return { dir: dir + side * offset, d, side };
  }
  function fly(g, p, a, dt) {
    const m = p.form,
      t = a.t;
    const b = g.team.find((s) => s.id === a.mate)?.p;
    if (t < 0.4 && (!b || b.hp <= 0 || b.acro?.mate !== p.pid)) {
      p.acro = null;
      m.age = 0.16;
      m.vz = 70;
      return;
    }
    if (t <= 0.4) {
      const q = support(a, t),
        u = smooth(0.035, 0.26, t);
      const arc = clamp((t - 0.035) / 0.225);
      m.brace = sin(PI * clamp(t / 0.087));
      m.z = q.z * smooth(0, 0.84, arc) + sin(arc * PI) * 25;
      p.x = mix(a.x0, q.x, u);
      p.y = mix(a.y0, q.y, u);
      if (t >= 0.26 && !a.touch) {
        a.touch = true;
        g.slow = max(g.slow, 0.34);
        playSound(a.pole ? 'crack' : 'hit', 0.73, 0.89);
        playSound('ping', 0.79, 1.18);
        punch(2);
      }
    } else {
      const q = a.pivot,
        u = clamp((t - 0.4) / 0.59);
      if (!a.flight) {
        const f = target(g, a);
        a.flight = landing(a, q, f);
        wave(q, 93, gold, 0.34);
        playSound('sweep', 0.62, 1.22);
      }
      m.z = q.z * (1 - u) + 4 * 91 * u * (1 - u);
      m.vz = (364 * (1 - 2 * u) - q.z) / 0.59;
      const f = target(g, a);
      if (!a.sent && f) {
        const v = a.flight;
        const goal = landing(a, q, f);
        v.side ??= goal.side;
        v.dir += clamp(wrap(goal.dir - v.dir), -dt * 1.4, dt * 1.4);
        v.d = mix(v.d, goal.d, 1 - Math.exp(-dt * 14));
        a.dir += clamp(wrap(angle(p, f) - a.dir), -dt * 5, dt * 5);
      }
      const d = a.flight.d * (1.06 * u - 0.06 * u * u);
      if (t < 0.99) {
        p.x = q.x + cos(a.flight.dir) * d;
        p.y = q.y + sin(a.flight.dir) * d;
      }
      attack(g, p, a, dt);
    }
    m.air = smooth(0, 45, m.z);
    if (t >= 0.99) land(g, p, a, t, 0.99);
  }
  function tick(g, p, dt) {
    const a = p.acro;
    a.t += dt;
    p.form.age = a.t;
    p.walk = 0;
    if (a.kind === 'base') {
      const mate = g.team.find((s) => s.id === a.mate)?.p;
      if (a.t >= 0.6 || !mate || mate.hp <= 0) {
        finish(p);
        return;
      }
      p.x = a.x0;
      p.y = a.y0;
    } else if (a.kind === 'flip') back(g, p, a, dt);
    else fly(g, p, a, dt);
    if (!p.tech) {
      const dir = a.kind === 'base' ? a.baseDir : a.dir;
      p.heading = a.from + wrap(dir - a.from) * smooth(0, a.kind === 'flip' ? 0.09 : 0.2, a.t);
      if (a.kind === 'base') p.heading += wrap(a.from - p.heading) * smooth(0.405, 0.6, a.t);
    }
    p.face = cos(p.heading) < 0 ? -1 : 1;
    p.x = clamp(p.x, -RADIUS, RADIUS);
    p.y = clamp(p.y, -RADIUS, RADIUS);
  }
  return { flip, helper, pose, jump, tick, counter, support, poleArm };
})();
