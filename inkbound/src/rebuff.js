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
      side: p.pid % 2 ? -1 : 1,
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
    m.hip = [0, 25 - 10 * sin(PI * land), -5 * rebound];
    m.twist = 0.4 * b.side * rebound;
    m.bank = -0.28 * b.side * rebound;
    m.lean = -0.75 * rebound + 0.68 * sin(PI * land);
    m.wrist = [-14, 5 + 8 * rebound, 10];
    m.guard = [13, 8 * rebound, 5];
    m.lat = -0.49;
    m.up = 1.19;
    m.feet = [
      [-12, 2.75 + 10 * rebound, 11 + 8 * rebound],
      [9, 2.75 + 18 * rebound, -7 + 14 * rebound],
    ];
    return m;
  }
  return { consider, step, fly, pose };
})();
