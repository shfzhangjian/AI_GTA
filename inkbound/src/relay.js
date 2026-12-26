// Shot cues live on the simulation clock. A cast pose is cancellable by movement
// or any other action. Repeated chip damage cannot restart the same shot.
const Showcase = (() => {
  function start(g, p, kind, dir, q) {
    const prev = p.reveal;
    const opening = kind === 'guard' && q.z == null;
    if (
      prev &&
      prev.pid === p.pid &&
      ((kind === 'guard' && g.time - prev.since < (prev.opening && !opening ? 0.23 : 0.89)) ||
        (prev.kind === 'ultimate' && g.time - prev.since < 0.56))
    )
      return;
    p.reveal = g.showcase = { pid: p.pid, kind, opening, since: g.time, dir, x: q.x, y: q.y, z: q.z ?? 38 };
  }
  function cast(g, p) {
    const dir = g.lock?.hp > 0 ? angle(p, g.lock) : g.view > 0.5 ? g.yaw - PI / 2 : p.aim;
    start(g, p, 'ultimate', dir, at(p, dir, 49));
    if (
      p.form.z ||
      p.airAction ||
      p.acro ||
      p.dash ||
      p.spin ||
      p.pendingSmash ||
      Duel.active(p) ||
      p.tech?.kind === 'riposte'
    )
      return;
    p.salute = { since: g.time, dir, ready: Technique.state(p) };
    Technique.clear(p);
    p.fire = max(p.fire, 0.65);
    p.aim = dir;
  }
  function pose(p) {
    if (!p.salute || p.airAction || p.acro || p.dash || p.spin || p.form.z || Duel.active(p)) return null;
    const u = (G.time - p.salute.since) / 0.86;
    if (u >= 1 || u < 0) return null;
    const rise = smooth(0.11, 0.44, u),
      end = smooth(0.68, 1, u),
      sink = sin(PI * smooth(0, 0.49, u));
    const m = {
      kind: 'salute',
      s: 1,
      weapon: p.weapon,
      ext: Arms.deploy(p),
      leg: false,
      drive: rise,
      weight: smooth(0, 0.15, u) * (1 - end),
      hip: [2 * rise, 25 - 7 * sink + 3 * rise, 2 * sink],
      wrist: [-16 + 7 * rise, -7 + 26 * rise, 9 + 5 * rise],
      guard: [12, -2 + 6 * rise, 15 - 28 * rise],
      twist: -0.61 + 1.03 * rise,
      lean: 0.31 * sink - 0.19 * rise,
      bank: 0.09 * rise,
      lat: -1.17 + 0.66 * rise,
      up: 0.14 + 1.14 * rise,
      flat: -0.71,
      step: 9,
      trail: u > 0.16 && u < 0.56,
    };
    const from = p.salute.ready;
    if (from && u < 0.2) {
      const k = smooth(0, 0.2, u);
      for (const key of ['hip', 'wrist', 'guard']) m[key] = Ink3.blend(from[key], m[key], k);
      for (const key of ['twist', 'lean', 'bank', 'lat', 'up', 'flat', 'weight'])
        m[key] = mix(from[key] || 0, m[key], k);
    }
    return m;
  }
  return { start, cast, pose };
})();

// The host owns a single airborne victim. Players request a role, but only
// a swept contact advances the exchange. All clocks below are in game seconds.
const Relay = (() => {
  const gravity = 870;
  const steps = { rise: '破空挑飞', air: '双式追击', smash: '凌空蓄势', fall: '千钧坠', land: '震地' };
  const fighter = (g, id) => g.team?.find((s) => s.id === id && s.p.hp > 0)?.p;
  const target = (g, uid) => g.foes.find((f) => f.uid === uid && f.hp > 0 && !f.flying);
  const change = (g, r, stage) => {
    r.stage = stage;
    r.since = g.time;
  };
  const free = (p) =>
    p &&
    p.hp > 0 &&
    !p.airAction &&
    !p.acro &&
    !p.dash &&
    !p.form.z &&
    p.form.age < 0 &&
    !p.spin &&
    !p.pendingSmash &&
    !p.block.broken &&
    p.tech?.kind !== 'riposte';
  const canFinish = (g, p, r) =>
    p.pid !== r.assist && (p.pid !== r.by || (g.team || g.party).filter((s) => s.p.hp > 0).length === 2);
  const pending = (g) =>
    (g.team || g.party || []).find((s) => s.p.airAction?.role === 1 && !s.p.airAction.hit);
  const positions = [
    [1, 2, 3],
    [2, 1, 3],
    [2, 3, 1],
  ];
  const roles = (g) => positions[g.training?.slot || 0];
  // A receiving stance is visual, never a held block or a queued attack. A
  // real player keeps control of their root, heading and the request window.
  function station(p, recovering = false) {
    const g = G,
      r = g.relay,
      drill = g.training?.trio;
    if (
      (!drill && !r) ||
      p.hp <= 0 ||
      p.dash ||
      p.spin ||
      p.acro ||
      p.pendingSmash ||
      p.salute ||
      Duel.active(p) ||
      p.form.age >= 0 ||
      (!recovering && (p.tech || (p.airAction && !p.airAction.role)))
    )
      return null;
    const order = drill ? roles(g) : [r.by, r.assist, r.finisher];
    const role = order.indexOf(p.pid);
    if (role < 0) return null;
    const w = p.weapon,
      side = p.pid === 2 ? -1 : 1;
    const t = r ? g.time - r.started : 0,
      stage = r ? g.time - r.since : 0;
    const volley = r ? g.time - r.last : 0;
    const ready =
      role === 1
        ? smooth(0, 0.23, t)
        : role === 2 && r?.hits >= 2
          ? smooth(0, 0.34, g.time - (r.passAt ?? r.last))
          : 0;
    const away =
      role === 0
        ? smooth(0.08, 0.4, t)
        : role === 1 && r?.hits >= 3
          ? smooth(0, 0.38, g.time - (r.leaveAt ?? r.last))
          : 0;
    const settle = r?.stage === 'land' ? smooth(0.22, 0.8, stage) : 0;
    const load = ready * (1 - away) * (1 - settle),
      yieldLane = away * (1 - settle);
    const ripple = r?.stage === 'land' ? sin(PI * smooth(0, 0.26, stage)) : 0;
    const breath = sin(g.time * (2.55 + 0.09 * role) + p.pid * 2.24);
    const react = r ? sin(PI * smooth(0, 0.24, volley)) : 0;
    const left = w === 1 ? 1 : w === 2 ? -1 : side;
    const pose = {
      kind: 'relayReady',
      leg: false,
      s: left,
      weapon: w,
      ext: Arms.deploy(p),
      weight: 1,
      drive: 0,
      hip: [
        left * (1.8 + 1.7 * load) - side * yieldLane,
        23 + role * 1.5 - 6.5 * load - 4 * ripple - 2 * yieldLane + 0.6 * breath,
        1.8 * load - 3 * yieldLane,
      ],
      twist: [-0.21, 0.42, -0.52, 0.58][w] + side * (0.27 * load - 0.46 * yieldLane),
      lean: 0.11 + 0.27 * load - 0.14 * yieldLane + 0.19 * ripple,
      bank: side * (0.1 + 0.14 * yieldLane - 0.1 * load),
      wrist: [
        -13 - 2 * yieldLane,
        [2, -2, -1, 6][w] + 3 * yieldLane + 1.6 * react - 3 * load,
        [14, 16, 16, 10][w] + 1.6 * load,
      ],
      guard: [13 - 3 * load, 3 + 2 * load - 7 * yieldLane, 12 - 20 * yieldLane],
      lat: [-0.52, -0.48, -0.34, -0.97][w] + side * 0.12 * load,
      up: [0.79, 0.26, 0.56, 1.11][w] + 0.28 * yieldLane + 0.19 * load + 0.04 * breath,
      flat: -1.02,
      step: 0,
      slide: 0,
      trail: false,
    };
    // Transfer the weight to the trailing leg without sliding a planted
    // heel. Follow the gait phase when the host has requested an actual step.
    const stride = p.walk || 0,
      turn = p.heading - (p.strideDir ?? p.aim);
    pose.feet = [-1, 1].map((k) => {
      const phase = p.phase + (k === 1 ? 0 : PI),
        advance = 13.4 * sin(phase);
      const fixed = [k * (w === 1 ? 15 : 11), 2.75, k * left * (w === 2 ? 12 : 8)];
      return Ink3.blend(
        fixed,
        [k * 6 + sin(turn) * advance, 2.75 + 10 * max(0, cos(phase)) ** 1.65, cos(turn) * advance],
        stride,
      );
    });
    if (!drill) pose.weight = smooth(0, 0.12, t) * (1 - settle);
    return recovering ? pose : clearance(p, pose);
  }
  function rotate() {
    if (!playing() || !G.training?.trio || G.relay || pending(G)) return;
    G.training.slot = ((G.training.slot || 0) + 1) % 3;
    updateHUD();
    playSound('click', 0.48, 1.21);
  }
  function label(g, p) {
    if (g.boss?.bind) {
      const r = g.boss.bind;
      return p.pid === r.pid ? '牵制' : r.partner ? '破势中' : dist(p, g.boss) > 264 ? '靠近' : '破势';
    }
    const cue = Crown.label(g, p);
    if (cue) return cue;
    const r = g.relay;
    if (g.training?.trio && g.training.slot && p.pid === 1 && !r) return pending(g) ? '起势' : '起招';
    if (g.training?.trio && g.training.slot === 2 && r?.stage === 'rise' && !r.assist) return '待接';
    if (!r) return pending(g) ? (p.airAction ? '起势' : '追击') : p.relayReady > g.time ? '调息' : '挑飞';
    if (r.stage === 'rise' && p.pid !== r.by && !r.assist && g.time - r.since < 0.63) return '追击';
    if (
      (r.stage === 'air' || (r.stage === 'rise' && r.assist)) &&
      !r.finisher &&
      canFinish(g, p, r) &&
      (r.hits < 3 || g.time - r.last < 0.43)
    )
      return '重砸';
    if (r.finisher === p.pid && r.stage !== 'land') return '蓄势';
    return r.stage === 'land' ? '收势' : r.hits + '击';
  }
  function request() {
    if (Net.action('relay')) return;
    if (playing() && BossBind.request(G, G.p)) return;
    if (playing() && Crown.request(G, G.p)) return;
    if (!playing() || !G.team || G.team.filter((s) => s.p.hp > 0).length < 2) return;
    const g = G,
      p = g.p,
      r = g.relay;
    if (g.training?.trio && g.training.slot && p.pid === 1) {
      // The trainee calls the opener, then plays their own link on cue.
      if (!r) {
        const lead = g.team[1];
        if (!pending(g) && !lead.queue.some((c) => c.key === 'relay')) lead.queue.push({ key: 'relay' });
        return;
      }
      if (g.training.slot === 2 && !r.assist) return;
    }
    if (!r) {
      const first = pending(g);
      if (first) {
        if (first.p !== p && free(p)) p.followLaunch = first.p.airAction.uid;
        return;
      }
      if (!free(p) || p.relayReady > g.time) return;
      const valid = (f) =>
        f.hp > 0 && !f.flying && !f.juggle && !(f.ward > 0) && f.kind !== 'boss' && dist(p, f) < 179;
      const f =
        g.lock && valid(g.lock) ? g.lock : g.foes.filter(valid).sort((a, b) => dist(a, p) - dist(b, p))[0];
      if (!f) {
        notice('靠近普通敌人或精英再挑飞', 0.94);
        return;
      }
      begin(g, p, f, 1);
      p.relayReady = g.time + 1.38;
      return;
    }
    if (!['rise', 'air'].includes(r.stage) || dist(p, r) > 314 || p.hp <= 0) return;
    if (r.stage === 'rise' && !r.assist && p.pid !== r.by && free(p) && g.time - r.since < 0.63) {
      r.assist = p.pid;
    } else if (r.assist && !r.finisher && canFinish(g, p, r) && (free(p) || p.airAction?.role === 1)) {
      r.finisher = p.pid;
    }
  }
  function strike(p, f, role, ready) {
    const dir = angle(p, f);
    const a = Technique.create(
      ['', 'rise', 'slash', 'rise', 'drop'][role],
      role === 3 ? -1 : 1,
      dir,
      p.heading,
    );
    a.weapon = p.weapon;
    a.hit = [0, 0.53, 0.56, 0.51, 0.58][role];
    a.relayStep = role;
    a.uid = f.uid;
    if (ready?.kind === 'relayReady') a.receive = ready;
    else a.ready = ready;
    a.link = role === 3;
    Technique.commit(p, a, [0, 0.61, 0.65, 0.49, 0.75][role]);
  }
  function begin(g, p, f, role) {
    const high = role > 1;
    const a = angle(p, f);
    // Approach along an unoccupied sector. Interpolate on a circle rather
    // than driving the helper straight through the victim or the first jumper.
    const reach = Arms.reach(p.weapon);
    const radius = 1.08 * (role === 4 ? reach * 0.79 + 13 : reach + 9);
    const score = (h) => {
      const q = at(f, h, -radius);
      const separation = min(85, ...g.team.filter((s) => s.p !== p && s.p.hp > 0).map((s) => dist(s.p, q)));
      return min(separation, RADIUS - abs(q.x), RADIUS - abs(q.y)) - abs(wrap(h - a)) * 32;
    };
    const h = high
      ? [a, a + 0.46, a - 0.46, a + 0.96, a - 0.96, a + 1.34, a - 1.34].sort((u, v) => score(v) - score(u))[0]
      : a;
    const ready = Duel.guardPose(p) || Technique.state(p);
    Duel.resetHold(p);
    Technique.clear(p);
    p.queueSpin = p.queueKick = false;
    p.salute = p.queueHeavy = null;
    g.waypoint = null;
    const b = (p.airAction = { role, uid: f.uid, t: 0, dir: h, h0: a, d: dist(p, f), radius, hit: false });
    if (high) {
      const j = f.juggle,
        time = role === 2 ? 0.34 : 0.4;
      const z = max(24, j.z + j.vz * time - gravity * time * time * 0.5) + (role === 4 ? 47 : -4);
      b.load = 0.064;
      b.air = time - b.load;
      b.zGoal = z;
      b.liftSpeed = (2 * z) / b.air;
      p.inv = max(p.inv, 0.38);
      playSound('swish', 0.57, role === 4 ? 0.74 : 1.17);
    }
    p.fire = max(p.fire, 0.48);
    strike(p, f, role, ready);
  }
  function valid(g, p, a, f) {
    if (a.siege) return Crown.valid(g, p, a, f);
    if (f.uid !== a.uid || p.airAction?.role !== a.relayStep) return false;
    if (a.relayStep === 1) return !g.relay && !f.juggle && !(f.ward > 0);
    const r = g.relay;
    return (
      !!f.juggle &&
      r?.uid === a.uid &&
      r.hits === a.relayStep - 1 &&
      (a.relayStep === 4
        ? r.finisher === p.pid && r.stage === 'smash'
        : r.assist === p.pid && r.stage === 'air')
    );
  }
  // The sweep test starts at 55% of the way to impact. Finish the
  // preparation by that boundary, preserving its reach, arc and timing.
  function gather(a, m, u) {
    const v = u / a.hit;
    if (v >= 0.55) return;
    const role = a.relayStep;
    const k = smooth(0.02, 0.29, v) * (1 - smooth(0.29, 0.55, v));
    const ready = a.receive || a.ready;
    if (a.receive) {
      const entry = smooth(0, 0.5, v);
      for (const key of ['hip', 'guard', 'wrist']) m[key] = Ink3.blend(ready[key], m[key], entry);
      for (const key of ['bank', 'twist', 'lean', 'lat', 'up', 'flat', 'step', 'drive'])
        m[key] = mix(ready[key], m[key], entry);
      m.weight = mix(ready.weight, 1, entry);
      if (ready.feet)
        m.feet = ready.feet.map((q, i) => {
          const side = i ? 1 : -1;
          const next = m.feet?.[i] || [side * (12.3 + m.step * 0.35), 2.75, side * 5.4];
          const foot = Ink3.blend(q, next, entry);
          if (!m.feet && i === 1) foot[1] += 3.6 * k;
          return foot;
        });
    }
    // Low sweep to loaded staff, split-leg half turn to crossed spear,
    // high outside chamber for the baton. The free hand counterbalances.
    if (role === 1 && a.weapon === 1) {
      m.hip[1] -= 4.3 * k;
      m.hip[0] -= 2.5 * k;
      m.hip[2] -= 2 * k;
      m.twist -= 0.4 * k;
      m.lean += 0.18 * k;
      m.wrist[2] += 4 * k;
      m.wrist[1] += 4 * k;
      m.up -= 0.13 * k;
    } else if ((role === 2 || role === 3) && a.weapon === 2) {
      const side = role === 2 ? 1 : -1;
      m.hip[0] += 2.7 * k * side;
      m.hip[1] -= k * (role === 2 ? 5 : 2);
      m.twist -= side * 0.45 * k;
      m.bank += side * 0.27 * k;
      m.wrist[1] += k * (role === 2 ? 4 : -4);
      m.wrist[0] -= 3 * k;
      m.lean += k * (role === 2 ? 0.15 : -0.12);
    } else if (role === 4 && a.weapon === 3) {
      m.twist -= 0.51 * k;
      m.bank += 0.29 * k;
      m.lean -= 0.21 * k;
      m.wrist[1] += 4 * k;
      m.wrist[2] -= 3 * k;
      m.guard = Ink3.blend(m.guard, [15, -6, -13], k);
      m.hip[0] -= 2.5 * k;
      m.hip[1] -= 4.6 * k;
    }
  }
  // Correct the late wrist arc against the target's current rib cage. Tip
  // direction is solved in the same grip frame used by the rendered rig.
  function fit(a, m, u, z) {
    if (a.siege) return Ensemble.fit(a, m, u, z);
    const role = a.relayStep;
    const w = smooth(a.hit * 0.47, a.hit * 0.97, u);
    if (role === 2) m.wrist[2] += 14 * (1 - w) * smooth(0, 0.16, u);
    if (role === 3 && !a.ready) m.wrist[2] += 12 * (1 - w);
    // Switch leading legs through a bent-knee gather. Link from the
    // preceding contact instead of snapping into a split at altitude.
    if (role > 1 && z > 0) {
      const gather = smooth(0, 0.48 * a.hit, u);
      const arc = smooth(4, 74, z);
      const sweep = smooth(0.12, 0.91, u / a.hit);
      const carry = role === 3 && a.ready?.feet;
      const positions = [
        [
          [-10, 14, -20],
          [8, 21, 17],
        ],
        [
          [-11, 19, 10],
          [10, 13, -20],
        ],
        [
          [-10, 11, -22],
          [9, 14, 12],
        ],
      ][role - 2];
      m.feet = positions.map((q, i) => {
        const k = i ? 1 : -1;
        const start = carry?.[i] || [k * 10, k > 0 ? 16 : 9, k > 0 ? 9 : -20];
        const tuck = [k * (role === 4 ? 7.6 : 9), 14 + arc * 5 + i * 2, k * 5 - 2];
        const extend = [q[0], q[1] + (role === 4 ? 3 : 0) * (1 - w), q[2]];
        const airborne = Ink3.blend(Ink3.blend(start, tuck, gather), extend, sweep);
        return Ink3.blend([k * 12.3, 2.55, k * 5.4], airborne, smooth(0, 25, z));
      });
    }
    const route = smooth(0.08, 0.47, u / a.hit);
    const winding = [m.lat, m.up];
    m.slide = 0;
    if (role === 4) {
      m.lean = mix(m.lean, 0.74, w);
      m.bank = mix(m.bank, -0.21, w);
    }
    if (role === 3) m.wrist[0] = mix(m.wrist[0], -10, w);
    if (role === 4) m.wrist[0] -= 4 * (1 - w) * route;
    const wrist = Technique.weapon(m, z).wrist;
    const run = max(3, (a.gap || 80) / 1.08 - wrist[2]);
    const yaw = atan2(-wrist[0], run);
    const pitch = atan2((a.level || 34) / 1.08 - wrist[1], hypot(run, wrist[0]));
    const s = role === 3 ? -1 : 1;
    m.lat = mix(winding[0], mix(role === 2 ? -1.57 : role === 4 ? -0.34 : -0.87 * s, yaw, w), route);
    m.up = mix(winding[1], mix(role === 2 ? 0.41 : role === 4 ? 1.42 : -0.61, pitch, w), route);
    gather(a, m, u);
    m.trail = u > a.hit * 0.36;
    return m;
  }
  // A short contact hold gives way to rotation around the grip. A rising
  // stroke lifts out of the collision, a descending stroke follows the fall.
  function follow(a, u, z) {
    const role = a.relayStep,
      fin = role === 4;
    const v = clamp((u - a.stopped) / (1 - a.stopped));
    if (a.siege) return Crown.recover(a, v, z);
    const k = smooth(0.06, 0.65, v),
      end = smooth(0.45, 1, v);
    const m = { ...a.brake };
    m.weight = 1 - end;
    m.trail = v < 0.52;
    m.up = mix(m.up, fin ? -1.18 : role === 2 ? 0.19 : 1.04, k);
    m.lat = mix(m.lat, fin ? 0.61 : role === 2 ? 1.32 : role === 3 ? -0.32 : 0.95, k);
    m.twist += k * (role === 3 ? -0.27 : 0.28);
    m.wrist = Ink3.blend(
      m.wrist,
      fin ? [-10, -12, 13] : role === 2 ? [-9, -5, 16] : role === 3 ? [-13, 9, 18] : [-13, 9, 10],
      k,
    );
    const retract = clamp(1 - (v - 0.16) ** 2 * 27) * smooth(0, 0.105, v);
    m.wrist[2] -= retract * (role === 1 ? 9 : 6);
    if (role > 1 && m.feet && z < 32)
      m.feet = m.feet.map((q, i) => Ink3.blend([i ? 11 : -11, 2.64, i ? 7 : -8], q, smooth(0, 32, z)));
    m.ext = role === 2 ? 1 : 1 - smooth(0.77, 0.99, u);
    return m;
  }
  // Back ends of long weapons must clear the wielder as well. Project the
  // grip out of the closest limb capsule, limiting each correction by arm
  // reach. The pose after a hit also respects the moving hurt surface.
  function clearance(p, m, trace = false, heading = p.heading) {
    // While lowering the weapon, interpolate back to the actual receiving
    // stance instead of dropping through a neutral frame between exchanges.
    if (!trace && m && p.tech?.brake && !p.tech.siege && m.weight < 1) {
      const q = station(p, true);
      if (q) {
        const fade = 1 - m.weight;
        for (const key of ['hip', 'guard', 'wrist']) m[key] = Ink3.blend(m[key], q[key], fade);
        for (const key of ['bank', 'twist', 'lean', 'lat', 'up', 'step', 'drive', 'flat'])
          m[key] = mix(m[key], q[key], fade);
        m.feet = q.feet.map((v, i) => Ink3.blend(m.feet?.[i] || [i ? 12 : -12, 2.75, i ? 7 : -7], v, fade));
        m.weight = mix(1, q.weight, fade);
      }
    }
    if (!m || (!m.captured && m.weight < 0.58)) return m;
    const { I, pt, frame, blend, D, M, A, unit } = Ink3;
    const z = p.form.z,
      h = PI / 2 - heading;
    const base = frame(I, [p.x, z, p.y], h, 0, 0, 1.08);
    const own = Clash.hurtboxes(p, m);
    const bones = [...own];
    if (m.captured) {
      const [waist, head] = own;
      const center = blend(waist[0], head[0], 30.8 / 27);
      bones.push([center, center, 17.37 + 1.7 * (1 - smooth(0.77, 1, m.weight))]);
      for (const { p: ally } of G?.team || G?.party || []) {
        if (ally === p || ally.hp <= 0 || dist(p, ally) > 143) continue;
        const { x, y, form } = ally;
        bones.push(
          [[x, form.z + 13, y], [x, form.z + 46, y], 11.5],
          [[x, form.z + 55, y], [x, form.z + 62, y], 16],
        );
      }
    }
    if (!trace && G.bossShot?.kind === 'break' && G.bossShot.shared) {
      const f = G.boss;
      if (f) bones.push(...Clash.body(f, p, Duel.motion(f)));
      for (const { p: other } of G.team || G.party || []) {
        if (p === other || other.hp <= 0 || dist(p, other) > 152) continue;
        const y = other.form.z;
        bones.push(
          [[other.x, y + 23, other.y], [other.x, y + 50, other.y], 10],
          [[other.x, y + 56, other.y], [other.x, y + 66, other.y], 18],
        );
      }
    } else if (!trace && p.tech?.stopped) {
      const f = target(G, p.tech.uid);
      if (f?.juggle) bones.push(...Clash.body(f, p, victim(f)));
      else if (f?.rite && p.tech.siege) bones.push(...Clash.body(f, p, Duel.motion(f)));
    }
    const rad = [2.9, 3.1, 2.37, 2.12][p.weapon] + (m.captured ? 0.52 : 0);
    const factor = m.captured ? 1 : smooth(0.58, 0.94, m.weight);
    const bracing = !trace && G.bossShot?.kind === 'break' && G.bossShot.shared;
    const exchange = !trace && !bracing && (m.kind === 'relayReady' || (p.tech?.relayStep && !p.tech.siege));
    if (exchange) {
      // Carry the butt outside the leading knee during the two aerial
      // turns. Keep this separate from the authoritative sweep.
      if (p.weapon !== 3 && p.tech?.relayStep === 2 && !p.tech.stopped) {
        const t = Technique.part(p);
        const open = smooth(0, 0.25, t) * (1 - smooth(0.34, 0.45, t));
        m.wrist = [m.wrist[0] - 8 * open, m.wrist[1], m.wrist[2] - 8 * open];
        m.lat += 0.9 * open;
      }
      if (p.weapon !== 3 && p.tech?.relayStep === 3 && !p.tech.stopped) {
        const t = Technique.part(p);
        const guard = smooth(0, 0.18, t) * (1 - smooth(0.27, 0.47, t));
        m.wrist = blend(m.wrist, [-18, -4, 11], guard);
      }
      // Conservative lane bounds don't query another actor's current
      // weapon pose, so two players receiving together cannot recurse.
      for (const { p: q } of G.team || G.party || []) {
        if (q === p || q.hp <= 0 || dist(p, q) > 138) continue;
        const y = q.form.z;
        bones.push(
          [[q.x, y + 11, q.y], [q.x, y + 27, q.y], 23],
          [[q.x, y + 27, q.y], [q.x, y + 62, q.y], 18],
        );
      }
      if (p.tech?.relayStep > 1 && !p.tech.stopped && Technique.part(p) < p.tech.hit * 0.55) {
        const f = target(G, p.tech.uid);
        if (f?.juggle) bones.push(...Clash.body(f, p, victim(f)));
      }
    }
    for (let step = 0; step < (bracing || exchange || m.captured ? 10 : 5); step++) {
      // If a neighbour pins the tip while the butt approaches the
      // wielder, rotate about the grip instead of translating it again.
      if (bracing && step === 6) {
        const up = m.up,
          lat = m.lat;
        let best = Infinity,
          solved;
        for (const da of [0, 0.1, -0.1, 0.22, -0.22, 0.36, -0.36, 0.53, -0.53]) {
          for (const dh of [0, 0.13, -0.13, 0.26, -0.26]) {
            const cost = da * da + dh * dh;
            if (cost >= best) continue;
            const rod = Technique.weapon({ ...m, up: up + da, lat: lat + dh }, z);
            const tip = pt(base, rod.tip),
              wrist = pt(base, rod.wrist);
            const tail = blend(wrist, tip, -(Arms.butt[p.weapon] + (m.slide || 0)) / rod.length);
            let gap = 0;
            for (const [x, y, r] of bones) gap = max(gap, rad + r - Clash.nearest(tail, tip, x, y).gap);
            const score = cost + 0.26 * gap * gap;
            if (score < best) {
              best = score;
              solved = [up + da, lat + dh];
            }
          }
        }
        [m.up, m.lat] = solved;
        break;
      }
      const w = Technique.weapon(m, z);
      const a = pt(base, w.wrist),
        b = pt(base, w.tip),
        c = blend(a, b, -(Arms.butt[p.weapon] + (m.slide || 0)) / w.length);
      let penetration = 0.03,
        lever = 0,
        normal;
      for (let i = 0; i < bones.length; i++) {
        const [x, y, r] = bones[i];
        const near = Clash.nearest(c, b, x, y);
        const margin = (i < own.length ? rad + 0.14 : rad * 0.75) + r - near.gap;
        if (margin <= penetration) continue;
        normal = unit(D(near.x, near.y));
        lever = near.u * w.length - (1 - near.u) * (Arms.butt[p.weapon] + (m.slide || 0));
        penetration = margin;
      }
      if (!normal) break;
      const [x, y, v] = normal;
      const offset = [x * cos(h) - v * sin(h), y, v * cos(h) + x * sin(h)];
      let move = penetration * factor;
      if (exchange || m.captured) {
        // Split a correction between the arm and a pivot around the grip.
        // A negative lever reverses the pivot when the butt grazes a knee.
        const [dx, dy, dz] = offset;
        const yaw = lever * cos(w.up) * (dx * cos(m.lat) - dz * sin(m.lat));
        const pitch = lever * (dy * cos(w.up) - sin(w.up) * (dx * sin(m.lat) + dz * cos(m.lat)));
        const amount = move / (144 + yaw * yaw + pitch * pitch);
        m.lat += yaw * amount;
        m.up = w.up + pitch * amount;
        move = 144 * amount;
      }
      const hand = A(m.wrist, M(offset, move));
      m.wrist = M(hand, min(1, 23.86 / max(0.001, hypot(...hand))));
    }
    return m;
  }
  function victim(f) {
    const j = f.juggle,
      t = G.time - j.since;
    const fall = j.down ? smooth(0, 0.13, t) : 0,
      kick = smooth(0, 0.052, t) * Math.exp(-6 * t),
      s = j.side;
    const curl = clamp(-j.vz / 370) * (1 - fall);
    const sink = j.down ? 1 - smooth(0, 78, j.z) : 0;
    const pose = {
      s,
      kind: 'launched',
      drive: 1,
      weight: smooth(0, 0.083, G.time - j.start),
      hip: [0, 27 - 4 * fall - 13 * sink, 1],
      twist: s * (0.29 + 0.47 * kick - 0.26 * fall),
      bank: s * (0.12 + 0.33 * kick + 0.11 * fall) * (1 - sink),
      lean: mix(-0.69 - 0.38 * kick + 0.62 * curl, 1.41, fall),
      feet: [
        [-9, 8 + 5 * fall, 13 - 37 * fall],
        [11, 15 + 6 * fall - 12 * sink, -15 + 7 * curl - 5 * fall],
      ],
      wrist: [-15, 5 + 9 * kick, -8],
      guard: [19, -3 + 6 * kick, -9],
      lift: 0,
      step: 0,
      up: 0.45,
      lat: 1.9,
      flat: 0.3,
      leg: false,
    };
    if (j.before && t < 0.094) {
      const k = smooth(0, 0.094, t);
      for (const key of ['lean', 'twist', 'bank']) pose[key] = mix(j.before[key], pose[key], k);
      for (const key of ['hip', 'wrist', 'guard']) pose[key] = Ink3.blend(j.before[key], pose[key], k);
      pose.feet = pose.feet.map((v, i) => Ink3.blend(j.before.feet[i], v, k));
    }
    return pose;
  }
  function getUp(f) {
    const t = G.time - f.felled;
    if (t < 0 || t > 0.92) return null;
    const push = smooth(0.18, 0.61, t),
      plant = smooth(0.3, 0.79, t);
    const rebound = sin(PI * clamp(t / 0.22)) * 4;
    return {
      kind: 'launched',
      s: 1,
      weight: 1 - smooth(0.64, 0.92, t),
      leg: false,
      hip: [0, 10 + rebound + 12 * plant, 1],
      twist: -0.14 + 0.38 * push,
      bank: -0.12 * push,
      lean: 1.41 - 0.88 * push,
      feet: [
        [-9, 5, -22 + 16 * plant],
        [10, 5, -19 + 29 * plant],
      ],
      wrist: [-12, -10 - 6 * push, 5],
      guard: [18, -8, 0],
      lift: 0,
      step: 0,
      drive: 1,
      lat: 1.2,
      up: 0.2,
      flat: 0,
    };
  }
  function onContact(g, p, a, f, q, m) {
    if (a.siege) return Crown.contact(g, p, a, f, q, m);
    const role = a.relayStep,
      b = p.airAction;
    const dir = angle(p, f);
    a.contact = q;
    a.brake = m;
    a.stopped = a.lastSample;
    b.hit = true;
    b.when = b.t;
    Technique.impact(a, f, dir, q.z, false, q);
    a.recoil = 0;
    if (role === 1) {
      f.art = f.returnMove = f.defense = f.repel = f.follow = null;
      f.felled = null;
      f.cast = f.knock = f.walk = f.cold = 0;
      f.heading = dir + PI;
      f.juggle = { z: 0, start: g.time, damage: 0 };
      g.relay = {
        uid: f.uid,
        by: p.pid,
        assist: 0,
        finisher: 0,
        dir,
        started: g.time,
        since: g.time,
        stage: 'rise',
        hits: 0,
        x: f.x,
        y: f.y,
        z: 0,
      };
      g.showcase = p.reveal = null;
      g.slow = max(g.slow, 0.86);
    }
    const j = f.juggle,
      r = g.relay;
    r.hits++;
    r.last = g.time;
    r.point = { x: q.x, y: q.y, z: q.z, dir };
    if (role > 1) j.before = victim(f);
    j.since = g.time;
    j.down = role === 4;
    j.side = role === 2 ? -1 : 1;
    j.vz = [0, 466, 142, 283, -819][role];
    j.vx = cos(dir) * [0, 72, 52, 38, 65][role];
    j.vy = sin(dir) * [0, 72, 52, 38, 65][role];
    const amount = heroDamage() * Arms.force[p.weapon] * [0, 1.05, 0.86, 1.18, 2.15][role];
    j.damage += amount;
    f.hurt = 0.075;
    spray(q, role === 4 ? gold : scarlet, role === 4 ? 15 : 6, 169, q.z);
    charge(5);
    p.inv = max(p.inv, 0.22);
    if (role === 2) {
      r.passAt = g.time;
      b.secondAt = b.t + 0.128;
      p.form.vz = 114;
      g.slow = max(g.slow, 0.34);
    } else if (role === 3) {
      r.leaveAt = g.time;
      p.form.vz = 75;
      g.slow = max(g.slow, 0.71);
    } else if (role === 4) {
      change(g, r, 'fall');
      r.axis = dir;
      p.form.vz = -308;
      g.hitStop = max(g.hitStop, 0.088);
      g.slow = max(g.slow, 0.23);
      playSound('landKick', 0.95, 0.78);
    }
  }

  function player(g, p, dt) {
    if (p.airAction?.breach) return BossBind.breaker(g, p, dt);
    if (p.airAction?.silk) return Silk.tick(g, p, dt);
    if (p.airAction?.cloth) return Mantle.tick(g, p, dt);
    if (p.airAction?.repulsed) return Rebuff.fly(g, p, dt);
    if (p.airAction?.siege) return Crown.player(g, p, dt);
    const b = p.airAction,
      m = p.form,
      f = target(g, b.uid);
    b.t += dt;
    if (b.secondAt && b.t >= b.secondAt && f?.juggle && g.relay.hits === 2) {
      b.secondAt = 0;
      b.role = 3;
      b.hit = false;
      strike(p, f, 3, Technique.state(p));
    }
    const high = b.role > 1,
      fin = b.role === 4;
    p.walk = 0;
    p.fire = max(p.fire, 0.15);
    if (high) {
      const t = b.t - b.load;
      m.brace = 0.7 * sin(PI * clamp(b.t / b.load));
      if (t > 0 && !b.landed) {
        if (!b.launched) {
          b.launched = true;
          m.vz = b.liftSpeed;
          fx('step', p, 0.28, { col: fin ? gold : jade, r: 36 });
        }
        const h = min(dt, t);
        const pull =
          (b.role === 2 && !b.hit && t < b.air) || (fin && !b.hit && t < b.air)
            ? b.liftSpeed / b.air
            : fin && b.hit
              ? 1670
              : gravity;
        m.z = max(0, m.z + (m.vz - 0.5 * pull * h) * h);
        m.vz -= pull * h;
        m.air = smooth(0, 39, m.z);
        if (!m.z && !b.landed) {
          b.landed = b.t;
          m.vz = 0;
          fx('step', p, 0.31, { r: fin ? 51 : 26, col: fin ? gold : ink });
        }
      }
      if (b.landed) m.brace = 0.74 * sin(PI * clamp((b.t - b.landed) / 0.21));
    }
    if (f && !b.landed && (b.role === 1 || f.juggle)) {
      const k = smooth(0.02, high ? (fin ? 0.35 : 0.29) : 0.25, b.t);
      const dir = b.h0 + wrap(b.dir - b.h0) * k;
      const withdraw = b.hit ? min(1, (b.t - b.when) / 0.25) : 0;
      const d = mix(b.d, b.radius, k) + withdraw * (b.role === 2 ? 6 : 15);
      const q = at(f, dir, -d);
      const h = angle(p, q),
        stride = min(dist(p, q), dt * (high ? 1130 : 571));
      p.x = clamp(p.x + cos(h) * stride, -RADIUS, RADIUS);
      p.y = clamp(p.y + sin(h) * stride, -RADIUS, RADIUS);
      if (p.tech && !p.tech.stopped) {
        const a = p.tech;
        a.aim = p.aim = angle(p, f);
        a.gap = dist(p, f);
        a.level = (f.juggle?.z || 0) + Clash.scale(f) * 35 - m.z;
      }
    }
    if (!p.tech && (!high || (b.landed && b.t - b.landed > 0.19))) {
      p.form = Martial.fresh();
      p.airAction = null;
      p.fire = max(0.1, p.fire);
    }
  }
  function ground(g, r, f, j) {
    const smash = r.stage === 'fall';
    f.juggle = null;
    f.stun = smash ? 1.12 : 0.54;
    f.breath = 0.56;
    f.reaction = {
      start: g.time,
      kind: 'crush',
      sign: j.side,
      power: smash ? 1.33 : 0.8,
      heading: r.dir,
      z: 8,
    };
    if (smash) {
      change(g, r, 'land');
      f.felled = g.time;
      const power = clamp(-j.vz / 775, 0.84, 1.55);
      Fracture.slam(g, f, power, r.axis);
      g.impact = max(g.impact, 0.12);
      g.hitStop = max(g.hitStop, 0.079);
      g.slow = max(g.slow, 0.33);
      punch(11);
      wave(f, 137 * power, gold, 0.45);
      wave(f, 187 * power, scarlet, 0.56);
      for (const q of g.foes) {
        if (q === f || q.hp <= 0 || q.flying) continue;
        const falloff = clamp(1 - dist(q, f) / (170 * power + q.r));
        if (falloff) hurtEnemy(q, heroDamage() * 3.2 * falloff, 442 * falloff, f, falloff > 0.61);
      }
      if (g.training?.trio) g.team[0].p.charge = 100;
    } else {
      g.relay = null;
      wave(f, 58, ink, 0.27);
      playSound('hit', 0.44, 0.78);
    }
    // Settle the hit debt exactly once, including ordinary gravity landings.
    hurtEnemy(f, j.damage + (smash ? heroDamage() * 3.25 : 0), 0, g.p, smash);
  }
  function step(g, dt) {
    if (g.showcase && g.time - g.showcase.since > 1.5) g.showcase = null;
    if (g.team) {
      for (const s of g.team) if (g.time - s.p.reveal?.since > 1.5) s.p.reveal = null;
    } else if (g.time - g.p.reveal?.since > 1.5) g.p.reveal = null;
    const r = g.relay;
    if (!r) {
      if (g.team && !pending(g)) for (const s of g.team) s.p.followLaunch = 0;
      return;
    }
    if (r.stage === 'land') {
      if (g.time - r.since > 0.86 || (g.time - r.since > 0.38 && g.showcase?.since > r.since)) g.relay = null;
      return;
    }
    const f = target(g, r.uid);
    if (!f?.juggle) {
      g.relay = null;
      return;
    }
    const j = f.juggle;
    f.hurt = max(0, f.hurt - dt);
    f.x = clamp(f.x + j.vx * dt, -RADIUS, RADIUS);
    f.y = clamp(f.y + j.vy * dt, -RADIUS, RADIUS);
    j.vx *= Math.exp(-1.97 * dt);
    j.vy *= Math.exp(-1.97 * dt);
    j.z = max(0, j.z + dt * (j.vz - 0.5 * gravity * dt));
    j.vz -= dt * gravity;
    r.x = f.x;
    r.y = f.y;
    r.z = j.z;
    if (j.z === 0) return ground(g, r, f, j);
    if (r.stage === 'rise') {
      for (const { p } of g.team)
        if (p.followLaunch === r.uid) {
          p.followLaunch = 0;
          if (free(p) && dist(p, f) < 314) {
            if (!r.assist && p.pid !== r.by) r.assist = p.pid;
            else if (!r.finisher && canFinish(g, p, r)) r.finisher = p.pid;
          }
        }
      const q = fighter(g, r.assist);
      if (!q || dist(q, f) > 330) {
        r.assist = r.finisher = 0;
        return;
      }
      if (free(q) && g.time - r.since >= 0.16 && g.time - r.since < 0.65) {
        change(g, r, 'air');
        begin(g, q, f, 2);
      }
    } else if (r.stage === 'air' && r.hits === 3 && g.time - r.last >= 0.09) {
      const q = fighter(g, r.finisher);
      if (!q || dist(q, f) > 330) {
        r.finisher = 0;
        return;
      }
      if (free(q) && g.time - r.last < 0.43) {
        change(g, r, 'smash');
        g.slow = max(g.slow, 0.54);
        begin(g, q, f, 4);
      }
    }
  }
  function coach(g) {
    if (g.training.troupe && !g.relay) return Troupe.wings(g);
    const f = g.training.foe,
      r = g.relay,
      p = g.team[0].p;
    const dir = f?.hp > 0 ? angle(p, f) : p.aim;
    for (const seat of g.team) {
      const q = seat.p;
      if (q.hp <= 0) q.hp = q.maxhp;
      if (q === p) continue;
      seat.silent = 0;
      const side = seat.id === 2 ? -1 : 1;
      const slot = roles(g).indexOf(seat.id);
      const t = r ? g.time - r.started : 0;
      const enter =
        slot === 1 ? smooth(0, 0.23, t) : slot === 2 && r?.passAt ? smooth(0, 0.27, g.time - r.passAt) : 0;
      const exit =
        slot === 0
          ? smooth(0.02, 0.5, t)
          : slot === 1 && r?.leaveAt
            ? smooth(0, 0.44, g.time - r.leaveAt)
            : 0;
      const settle = r?.stage === 'land' ? smooth(0.2, 0.86, g.time - r.since) : 0;
      const rear = exit * (1 - settle),
        lead = enter * (1 - exit) * (1 - settle);
      // The incoming wing turns into the opening as the outgoing fighter
      // circles out. Only the simulated partners receive locomotion input.
      const to = at(
        f,
        dir + side * (1.48 + 0.28 * rear - 0.16 * lead),
        (seat.id === 2 ? 105 : 124) + 27 * rear - 16 * lead,
      );
      const a = angle(q, to);
      const gap = dist(q, to);
      const velocity = clamp((gap - 3) * 0.09);
      seat.move =
        gap > 3 && f?.hp > 0 && !q.airAction
          ? { x: cos(a) * velocity, y: sin(a) * velocity, mag: velocity }
          : { x: 0, y: 0, mag: 0 };
      seat.yaw = angle(q, f) + PI / 2;
      seat.lock = f.uid;
      if (!r) continue;
      if (
        (seat.id === roles(g)[1] && r.stage === 'rise' && !r.assist && g.time - r.since > 0.23) ||
        (seat.id === roles(g)[2] && r.stage === 'air' && !r.finisher && r.hits >= 2)
      )
        seat.queue.push({ key: 'relay' });
    }
  }
  return {
    steps,
    station,
    request,
    rotate,
    valid,
    onContact,
    fit,
    follow,
    clearance,
    victim,
    getUp,
    player,
    step,
    coach,
    label,
  };
})();
