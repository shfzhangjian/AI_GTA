// The opening is a local three-seat drill using the ordinary input queue.
// All strikes, guard checks, recovery and launch windows belong to combat.
const Troupe = (() => {
  function start(highAngle = false) {
    Team.practice(true);
    const g = G,
      t = g.training,
      center = t.foe;
    t.company = true;
    t.highAngle = highAngle;
    g.yaw = -0.12;
    g.props = g.props.filter((o) => dist(o, g.p) > 275);
    const lanes = g.team.map((seat, i) => {
      const p = seat.p;
      const side = [0, -1, 1][i];
      Object.assign(p, {
        x: side * 130,
        y: side ? -78 : 0,
        weapon: i + 1,
        cloak: false,
        heading: -PI / 2,
        aim: -PI / 2,
      });
      const f = i ? spawn('walker', { x: side * 135, y: i === 1 ? -166 : -153 }) : center;
      Object.assign(f, {
        arm: [2, 1, 3][i],
        combo: 0,
        readCD: Infinity,
        age: 0.36,
        hp: i ? 32 : 320,
        maxhp: i ? 32 : 320,
        breath: [1.22, 0.24, 0.79][i],
        pursuit: seat.id,
        heading: angle(f, p),
      });
      const pace = f.speed;
      f.speed = [8, 29, 26][i];
      seat.lock = f.uid;
      seat.yaw = angle(p, f) + PI / 2;
      return { seat, f, pace };
    });
    t.troupe = { t: 0, lanes };
    updateHUD();
  }
  function release(g) {
    const t = g.training?.troupe;
    if (!t) return;
    for (const { seat, f, pace, guard } of t.lanes) {
      if (guard && seat.p.block.held && !(t.cancelled && seat.id === 1)) Duel.resetHold(seat.p);
      f.speed = pace;
    }
    g.training.troupe = null;
  }
  // No input lock. A manual command hands the whole formation back immediately.
  function interrupt(e) {
    if (!G?.training?.troupe || G.training.troupe.cancelled || !playing()) return;
    if (e.code === 'KeyB') return;
    if (e.type === 'keydown' && !/^(Key[A-Z]|Digit[0-9]|Arrow\w+|Space|Escape)$/.test(e.code)) return;
    if (e.type === 'pointerdown' && e.target.closest?.('[data-act="sound"],[data-act="full"]')) return;
    const t = G.training.troupe;
    const lead = t.lanes[0];
    if (lead.guard && lead.seat.p.block.held) Duel.resetHold(lead.seat.p);
    lead.f.speed = lead.pace;
    t.cancelled = true;
  }
  addEventListener('keydown', interrupt, true);
  addEventListener('pointerdown', interrupt, true);
  function wings(g) {
    const t = g.training.troupe;
    t.t = g.time;
    const [lead] = t.lanes;
    if (
      t.cancelled &&
      (lead.seat.p.airAction || g.training.slot || t.t > 2.2 || t.lanes.slice(1).every((l) => l.f.hp <= 0))
    ) {
      release(g);
      return Relay.coach(g);
    }
    for (const lane of t.lanes) {
      if (lane === lead && t.cancelled) continue;
      const { seat, f } = lane,
        p = seat.p,
        a = f.art;
      if (seat !== lead.seat) {
        seat.silent = 0;
        seat.move = { x: 0, y: 0, mag: 0 };
        const target = f.hp > 0 ? f : lead.f;
        seat.lock = target.uid;
        seat.yaw = angle(p, target) + PI / 2;
        if (f.hp <= 0 && !p.tech) {
          const dir = angle(g.p, lead.f);
          const to = at(lead.f, dir + (seat.id === 2 ? -1 : 1) * 1.48, seat.id === 2 ? 105 : 124);
          const h = angle(p, to),
            mag = clamp((dist(p, to) - 3) * 0.065);
          seat.move = { x: cos(h) * mag, y: sin(h) * mag, mag };
        }
      }
      if (!lane.guard && a && !a.sent && f.pursuit === seat.id && a.wind - a.t <= 0.167) {
        seat.queue.push({ key: 'block' });
        lane.guard = t.t;
      }
      if (lane.guard && !lane.released && (p.block.opening > 0 || t.t - lane.guard > 0.31)) {
        seat.queue.push({ key: 'release' });
        lane.released = t.t;
      }
    }
    if (t.cancelled) return;
    const p = lead.seat.p;
    if (t.t > 3.75 || lead.f.hp <= 0 || g.relay) return release(g);
    if (
      ((lead.released && t.t - lead.released > 0.58) || t.t > 2.67) &&
      !p.tech &&
      !p.airAction &&
      !p.block.held &&
      !p.block.broken &&
      dist(p, lead.f) < 177 &&
      !g.team.some((s) => s.p.tech)
    ) {
      lead.seat.queue.push({ key: 'relay' });
      release(g);
    }
  }
  return { start, wings };
})();
