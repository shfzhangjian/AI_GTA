// Branch a real parry into a second player's weapon-specific answer.
// Only local coached partners receive movement orders. The LAN host records
// an opportunity; a human wing still needs to step into reach and press F.
const Crossing = (() => {
  const fighter = (g, id) => (g.team || g.party)?.find((q) => q.id === id)?.p;
  const free = (p) =>
    p?.hp > 0 &&
    !p.acro &&
    !p.airAction &&
    !p.spin &&
    !p.dash &&
    !p.silk &&
    !p.mantle &&
    !p.pendingSmash &&
    p.form.age < 0 &&
    !p.block.broken &&
    !Duel.active(p);
  const foe = (g, a) =>
    g.foes.find(
      (f) => f.uid === a.uid && f.hp > 0 && !f.rite && !f.juggle && !f.flying && !f.snare && !f.bind,
    );
  const reach = (p) => Arms.reach(p.weapon) + [0, 10, 10, 12][p.weapon];
  function open(g, p, f, contact) {
    if (
      !g.team ||
      g.team.length < 2 ||
      g.relay ||
      g.training?.troupe ||
      (g.training && !g.training.trio && !g.training.cross) ||
      (g.cross && g.time - g.cross.since < 1.1) ||
      !f?.uid ||
      f.rite ||
      f.bind ||
      f.hp <= 0
    )
      return;
    let best = null;
    for (const { p: q } of g.team) {
      if (q === p || !free(q) || dist(q, f) > reach(q) + 73) continue;
      const d = dist(q, f),
        arc = wrap(angle(f, q) - angle(f, p));
      if (abs(arc) < 0.75 || abs(arc) > 2.78) continue;
      const score = abs(1.69 - abs(arc)) * 15 + abs(d - reach(q)) + (q.tech ? 26 : 0);
      if (!best || score < best.score) best = { score, id: q.pid, arc };
    }
    if (!best) return;
    g.cross = {
      guard: p.pid,
      wing: best.id,
      uid: f.uid,
      since: g.time,
      side: Math.sign(best.arc),
      x: contact?.x ?? f.x,
      y: contact?.y ?? f.y,
      z: contact?.z ?? 36,
    };
  }
  function offered(g, p) {
    const r = g.cross;
    return (
      !!r &&
      r.wing === p.pid &&
      !r.committed &&
      g.time - r.since < 0.83 &&
      !g.relay &&
      !!foe(g, r) &&
      fighter(g, r.guard)?.hp > 0
    );
  }
  function answer(g, p) {
    if (!offered(g, p) || !free(p) || p.tech || g.time - g.cross.since < 0.045) return false;
    const r = g.cross,
      f = foe(g, r),
      q = fighter(g, r.guard);
    const d = dist(p, f),
      dir = angle(p, f);
    if (d > reach(p) + 27 || d < 31 || abs(wrap(dir - angle(q, f))) < 0.68) return false;
    // A prop or a third ally in the lane vetoes the assist. No snapping.
    const blocked = (o, width) => {
      const a = wrap(angle(p, o) - dir),
        x = dist(p, o);
      return x * cos(a) > 0 && x * cos(a) < d && abs(x * sin(a)) < width;
    };
    if (
      g.props.some((o) => !o.broken && blocked(o, o.r + 5)) ||
      g.team.some((s) => s.p !== p && s.p.hp > 0 && blocked(s.p, 19))
    )
      return false;
    const a = Technique.create(['', 'sweep', 'thrust', 'short'][p.weapon], -r.side, dir, p.heading);
    a.weapon = p.weapon;
    a.pass = r.uid;
    a.travel = clamp(d - reach(p) + 10, 0, 28);
    a.damage = 1.37;
    a.ready = Relay.station(p);
    p.pendingCut = null;
    Technique.commit(p, a, [0, 0.54, 0.51, 0.43][p.weapon]);
    p.fire = max(p.fire, p.swingTime + 0.075);
    r.committed = g.time;
    return true;
  }
  function route(g) {
    const r = g.cross;
    if (!r) return;
    const f = foe(g, r),
      p = fighter(g, r.wing),
      guard = fighter(g, r.guard);
    const t = g.time - r.since;
    if (!p || !guard || t > 1.17 || g.relay || (!f && !r.hit) || p.hp <= 0 || guard.hp <= 0) {
      g.cross = null;
      return;
    }
    if (!f || (!g.training?.trio && !g.training?.cross && !g.support) || p.pid === 1 || !free(p)) return;
    const seat = g.team.find((s) => s.p === p);
    const h = angle(f, guard) + r.side * (r.hit ? 1.91 : 1.56);
    const to = at(f, h, reach(p) + (r.hit ? 31 : -5));
    const d = dist(p, to),
      a = angle(p, to);
    const mag = p.tech ? 0 : clamp((d - 4) * 0.053);
    seat.move = { x: cos(a) * mag, y: sin(a) * mag, mag };
    seat.yaw = angle(p, f) + PI / 2;
    seat.lock = f.uid;
    if (t > 0.16 && !r.committed && t < 0.77 && !p.tech && dist(p, f) < reach(p) + 18)
      seat.queue.push({ key: 'assist' });
  }
  function step(g, p, dt) {
    const a = p.tech;
    if (!a?.pass || a.stopped || p.form.z > 2) return;
    const t = Technique.part(p),
      d = a.travel * (smooth(0.07, a.hit, t + dt / p.swingTime) - smooth(0.07, a.hit, t));
    p.x += cos(a.aim) * d;
    p.y += sin(a.aim) * d;
  }
  function hit(g, p, a, f, where) {
    const r = g.cross;
    if (!r || r.hit || a.pass !== f.uid || r.uid !== f.uid || r.wing !== p.pid) return;
    Object.assign(r, where, { hit: g.time });
    g.hitStop = max(g.hitStop, 0.066);
    g.slow = max(g.slow, 0.22);
    fx('parry', where, 0.24, { dir: a.aim, z: where.z, col: '#ffb847', perfect: true });
    playSound('ping', 0.43, 0.82);
  }
  // The training partner reads the wind-up and sends a guard command.
  // No pre-awarded stagger, pose overrides or damage in the drill.
  function practice() {
    Team.practice();
    const g = G;
    g.training.cross = true;
    arrange(g);
    updateHUD();
  }
  function arrange(g) {
    const t = g.training,
      f = t.foe,
      front = g.team[1],
      q = front.p,
      p = g.team[0].p;
    const side = t.i % 2 === 0 ? 1 : -1;

    Object.assign(f, {
      x: 0,
      y: -68,
      arm: [1, 2, 3][t.i % 3],
      pursuit: 2,
      combo: 0,
      breath: 0.46,
      speed: 18,
      heading: PI / 2,
      readCD: Infinity,
    });
    Object.assign(q, { x: 0, y: 0, heading: -PI / 2, aim: -PI / 2, block: Duel.fresh(), hp: q.maxhp });
    q.weapon = Arms.cycle(p.weapon);
    p.x = side * (reach(p) + 9);
    p.y = f.y;
    p.aim = p.heading = angle(p, f);
    g.yaw = p.aim + PI / 2 + side * 0.44;
    g.lock = f;
    g.cross = null;
    // Alternate a two-contact bind and a free read. A wing still has to
    // step in and deliver the next strike with the selected weapon.
    t.pairCoach = t.i%2===0;
    if(t.pairCoach){
      front.queue.push({key:'pair'});
      f.y=p.y=-(q.weapon===3||f.arm===3?72:min(q.weapon,f.arm)===1?88:104);
    }
    t.due = g.time + 7;
    front.lock = f.uid;
    for (const s of g.team) {
      s.p.fire = 0.12;
      s.p.cloak = false;
      s.p.pendingCut = s.p.pendingSmash = null;
      Technique.clear(s.p);
    }
  }
  function coach(g, s) {
    const p = s.p,
      f = g.training.foe;
    s.silent = 0;
    s.lock = f.uid;
    s.yaw = angle(p, f) + PI / 2;
    const d = dist(p, f),
      h = angle(p, f);
    const mag = !p.paired && !s.queue.some(v=>v.key==='pair') && f.hp > 0 && !g.relay && !p.airAction && !f.art && !g.cross ? clamp((d - 64) / 26) : 0;
    s.move = { x: cos(h) * mag, y: sin(h) * mag, mag };
    const attack = f.art;
    if (
      f.pursuit === p.pid &&
      attack &&
      !attack.sent &&
      attack.wind - attack.t < 0.16 &&
      !p.block.held &&
      !p.block.broken
    )
      s.queue.push({ key: 'block' });
    if (p.block.held && (p.block.age > 0.44 || g.cross?.hit)) s.queue.push({ key: 'release' });
  }
  return { open, offered, answer, route, step, hit, practice, arrange, coach };
})();
