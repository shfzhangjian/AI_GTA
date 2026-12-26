// Host-side boss counter. Random choices (including each launch velocity)
// are sampled once, sent with the cue and never drawn from the render clock.
const Rebuff = (() => {
  const candidates = (g, f) =>
    g.team.filter(({ p }) => p.hp > 0 && !p.airAction && !p.acro && dist(p, f) < 198);
  function consider(g, f, dt, cue) {
    if (
      !g.team ||
      g.team.length < 2 ||
      g.training ||
      g.relay ||
      f.crack ||
      f.rite ||
      f.ward > 0 ||
      f.stun > 0 ||
      f.art ||
      f.defense ||
      g.time < (f.pushAgain || 0)
    )
      return;
    const crowd = candidates(g, f);
    if (crowd.length < 2) {
      f.pressed = 0;
      return;
    }
    if (!crowd.some(({ p }) => p.tech || p.mantle || g.time - p.lastActionAt < 0.75 || p.pendingSmash))
      return;
    f.pressed = (f.pressed || 0) + dt;
    if (f.pressed < 0.23) return;
    f.pressed = 0;
    const close = crowd.filter(({ p }) => dist(p, f) < 31 * Clash.scale(f) + 51);
    const blast = !close.length || Math.random() < 0.36;
    let group = blast ? g.team.filter(({ p }) => p.hp > 0 && dist(p, f) <= 485) : [];
    if (!blast) {
      const lead = close.splice(floor(rnd(0, close.length)), 1)[0];
      group.push(lead);
      if (close.length && Math.random() < 0.57) group.push(close[floor(rnd(0, close.length))]);
    }
    const targets = group.map(({ id, p }, i) => ({
      id,
      dir: angle(f, p),
      gap: dist(p, f) - 5,
      when: blast ? 0.67 : 0.42 + 0.41 * i,
      range: blast ? rnd(156, 344) : rnd(103, 262),
      flight: blast ? rnd(0.6, 0.82) : rnd(0.46, 0.71),
    }));
    const initial = f.heading ?? angle(f, g.p);
    const r = cue(g, f, 'repulse', initial, {
      blast,
      targets,
      duration: blast ? 1.17 : targets.at(-1).when + 0.39,
    });
    f.pushAgain = g.time + r.duration + rnd(4.75, 7.8);
    playSound(blast ? 'quake' : 'sweep', 0.48, blast ? 0.75 : 1.08);
    return r;
  }
  function foot(f, p) {
    const tip = Regalia.kickPoint(f);
    if (!tip) return null;
    const v = [tip.x, tip.z, tip.y],
      bones = Clash.hurtboxes(p);
    const guard = Clash.guardRod(p);
    if (guard) bones.unshift(guard);
    let best = Infinity,
      loc;
    for (const [a, b, r] of bones) {
      const q = Clash.nearest(v, v, a, b);
      const gap = q.gap - (r || 3);
      if (gap > 4.4 * Clash.scale(f) || gap >= best) continue;
      best = gap;
      const h = Ink3.blend(q.x, q.y, 0.46);
      loc = { x: h[0], z: h[1], y: h[2] };
    }
    return loc;
  }
  function launch(g, f, r, q, p, hit) {
    const a = angle(f, p);
    if (p.acro || p.airAction || p.dash || p.hp <= 0 || p.spin > 0) return;
    if (Duel.defend(f, null, f.power * 0.64, hit)) return;
    // Damage immunity prevents damage stacking. A recovery roll or guard
    // can still evade the momentum of a second enemy's blow.
    takeHit(f.power * (r.blast ? 0.49 : 0.67), { kind: 'rise', aim: a }, hit);
    if (p.hp <= 0) return;
    Duel.resetHold(p);
    Technique.clear(p);
    p.pendingSmash = p.salute = p.mantle = null;
    p.fire = 0.17;
    p.walk = 0;
    // Store the lever arm of the strike before replacing the grounded rig.
    // The same shoulder yields on every client even if the camera turns.
    const lateral = (hit.x - p.x) * sin(a) - (hit.y - p.y) * cos(a);
    const lever = clamp((hit.z - p.form.z - 25) / 28, -1, 1);
    p.airAction = {
      repulsed: true,
      dir: a,
      t: 0,
      range: q.range,
      flight: q.flight,
      z0: p.form.z,
      start: p.heading,
      blast: r.blast,
      travel: 0,
      side: abs(lateral) > 1.5 ? Math.sign(lateral) : p.pid % 2 ? -1 : 1,
      lever,
      impulse: clamp(q.range / q.flight / 510, 0.32, 1),
    };
    p.form = Martial.fresh();
    p.form.z = p.airAction.z0;
    p.inv = max(p.inv, q.flight + 0.12);
    r.points.push({ ...hit, pid: p.pid, t: g.time });
    g.hitStop = max(g.hitStop, 0.046);
    playSound('landKick', 0.67, 1.08);
    spray(hit, r.blast ? gold : scarlet, 10, 169, hit.z);
  }
  function step(g, f, r, t, dt) {
    const first = r.targets[0],
      last = r.targets.at(-1);
    if (!r.blast) {
      for (const q of r.targets) {
        const p = g.team.find((s) => s.id === q.id)?.p;
        if (!p || p.hp <= 0 || q.done) continue;
        if (t < q.when - 0.09) {
          q.dir = angle(f, p);
          q.gap = dist(f, p) - 5;
        }
        if (t > q.when - 0.32 && t < q.when - 0.075) {
          // A planted half-step, then the toe keeps its line. A last-moment
          // sidestep must not make it snap around after the moving target.
          const travel = clamp(dist(f, p) - (29 * Clash.scale(f) + 5), 0, dt * 192);
          const to = at(f, q.dir, travel);
          f.x = clamp(to.x, -RADIUS, RADIUS);
          f.y = clamp(to.y, -RADIUS, RADIUS);
          q.gap = dist(f, p) - 5;
        }
        break;
      }
      f.heading =
        r.dir +
        wrap(first.dir - r.dir) * smooth(0, 0.31, t) +
        wrap(last.dir - first.dir) * smooth(0.47, 0.743, t);
    }
    if (r.blast && !r.sent && t >= 0.67) {
      r.sent = true;
      Fracture.slam(g, f, 1.05, f.heading);
      wave(f, 485, gold, 0.46);
      punch(12);
      g.slow = max(g.slow, 0.29);
    }
    for (const q of r.targets) {
      if (q.done || t < q.when - (r.blast ? 0 : 0.046)) continue;
      const p = g.team.find((s) => s.id === q.id)?.p;
      if (!p || p.hp <= 0 || t > q.when + 0.052) {
        q.done = true;
        continue;
      }
      if (r.blast && (dist(f, p) > 485 || p.form.z > 26)) {
        q.done = true;
        continue;
      }
      const hit = r.blast ? { x: p.x, y: p.y, z: 10 } : foot(f, p);
      if (!hit) continue;
      q.done = true;
      Team.near(g, p, q.id);
      launch(g, f, r, q, p, hit);
      Team.restore(g);
    }
  }
  function fly(g, p, dt) {
    const b = p.airAction,
      m = p.form;
    b.t += dt;
    const u = clamp(b.t / b.flight),
      resist = clamp((b.t - b.flight) / 0.224);
    const len = b.range * (0.92 * u * (1.15 - 0.15 * u) + 0.08 * (1 - (1 - resist) ** 2));
    const next = at(p, b.dir, len - b.travel);
    b.travel = len;
    p.x = clamp(next.x, -RADIUS, RADIUS);
    p.y = clamp(next.y, -RADIUS, RADIUS);
    if (next.x !== p.x || next.y !== p.y) b.range = 0;
    if (!b.range) b.travel = 0;
    m.z = b.z0 * (1 - u) + 0.5 * 968 * b.flight * b.flight * u * (1 - u);
    m.vz = u < 1 ? 484 * b.flight * (1 - 2 * u) - b.z0 / b.flight : 0;
    m.air = smooth(0, 29, m.z);
    m.brace = 0.82 * sin(PI * resist);
    p.aim = b.dir + PI;
    p.heading = b.start + wrap(p.aim - b.start) * smooth(0, 0.48, u);
    p.fire = 0.14;
    p.face = cos(p.heading) > 0 ? 1 : -1;
    if (m.z < 30) Fracture.impact(p, 16, b.dir, 190, 3);
    if (u >= 1 && !b.landed) {
      b.landed = true;
      wave(p, 49, ink, 0.21);
      spray(p, ink, 8, 141, 3);
      playSound('hit', 0.39, 0.68);
      punch(2);
    }
    if (resist >= 1) {
      p.airAction = null;
      p.form = Martial.fresh();
    }
  }
  function pose(p) {
    const b = p.airAction;
    const t = clamp(b.t / b.flight),
      k = smooth(0, 0.16, t),
      rebound = sin(PI * t),
      land = clamp((b.t - b.flight) / 0.224);
    const m = Duel.stance(k * (1 - smooth(0.44, 1, land)), 0, G.time, 0, p.weapon);
    m.kind = 'stagger';
    // Shoulder, hips, then legs: use the actual flight time rather than
    // looping a tumble, so a short kick has a visibly faster recovery.
    const load = b.impulse ?? 0.68,
      lever = b.lever ?? 0;
    const jolt = sin(PI * smooth(0, 0.46, t)) * load;
    const trailing = sin(PI * smooth(0.14, 1, t));
    const toe = sin(PI * smooth(0.72, 1, t));
    const seat = sin(PI * smooth(0, 0.92, land));
    const counter = sin(PI * smooth(0.27, 1, land));
    const bend = seat * (0.77 + 0.29 * load);
    m.hip = [
      b.side * (1.8 * jolt - 2.52 * bend),
      25 - 9.7 * bend + 2.4 * trailing,
      -5 * rebound + 2.35 * bend,
    ];
    m.twist = b.side * (0.41 * rebound + 0.14 * jolt - 0.18 * counter);
    m.bank = b.side * (-0.24 * rebound - 0.14 * jolt + 0.14 * seat);
    m.lean = -0.64 * rebound - (0.19 + 0.14 * lever) * jolt + 0.65 * bend - 0.12 * counter;
    m.wrist = [-15 - 2.6 * jolt, 4 + 9 * trailing - 3 * seat, 9 + 3.2 * bend];
    m.guard = [12 + 3 * jolt, 9 * trailing - 4 * bend, 5 + 6 * bend];
    m.lat = -0.39 - 0.25 * trailing;
    m.up = 1.24 + 0.23 * jolt - 0.28 * counter;
    m.feet = [-1, 1].map((s) => {
      const late = s === b.side;
      return [
        s * (10 + 1.92 * bend),
        2.78 + (late ? 18 : 9) * trailing + (late ? 7 : 0) * toe,
        late ? -9 + 19 * trailing - 4 * toe : 11 + 7 * rebound + 2 * seat,
      ];
    });
    // Bake the grip before testing its sweep. A low pose weight would
    // otherwise bypass clearance in the first and last few frames.
    const w = m.weight;
    if (w < 1) {
      m.hip = Ink3.blend([0, 29.6, 0], m.hip, w);
      m.twist = mix(-0.11, m.twist, w);
      m.lean = mix(0.046, m.lean, w);
      m.bank *= w;
      m.wrist = Ink3.blend([-10, -11, 8], m.wrist, w);
      m.guard = Ink3.blend([7.5, -17.25, 6], m.guard, w);
      m.up = mix(1.35, m.up, w);
      m.lat = mix(-0.32, m.lat, w);
      m.feet = m.feet.map((q, i) => Ink3.blend([i ? 12.3 : -12.3, 2.65, i ? 5.4 : -5.4], q, w));
      m.weight = 1;
    }
    const f = G.boss;
    if (f && dist(f, p) < 144) return Silk.clearPole(p, m, Clash.body(f, p, Duel.motion(f)));
    return Relay.clearance(p, m);
  }
  return { consider, step, fly, pose };
})();
