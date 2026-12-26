const Stunts = (() => {
  const names = ['滚扑', '翻雷', '翼旋'];
  function pose(o, u, id) {
    const q = smooth(0.095, 0.86, u),
      w = smooth(0.02, 0.21, u) * (1 - smooth(0.74, 0.96, u));
    // Keep the combat trajectory on q. Gather the paws before the
    // somersault, release them before impact and counterbank out of it.
    const gather = smooth(.045, .229, u) * (1 - smooth(.681, .938, u));
    const angle = smooth(.088, .868, u);
    o.curl = gather;
    o.turn = TAU * angle - .12 * sin(TAU * angle);
    o.walk = 0;
    o.sit = 0;
    o.flight = w;
    o.load = smooth(0, 0.075, u) * (1 - smooth(0.075, 0.19, u));
    o.land = sin(PI * clamp((u - 0.828) / 0.172));
    o.lift = 1 - 2 * u;
    o.reach = smooth(.63, .82, u) * (1 - smooth(.82, .99, u)) * (id === 0 ? .63 : .25);
    o.strike = id === 2 ? 0.88 * w : 0;
    o.pitch = (id === 2 ? -.31 : .34) * gather - .14 * o.reach;
    o.bank = (id === 1 ? .71 : .19) * sin(angle * TAU) - (id === 2 ? .31 * o.reach : 0);
    o.swish = sin((angle - .14) * TAU) * gather;
    o.sniff = o.wave = 0;
    return (id === 2 ? 34 : 0) + (id === 0 ? 16 : 31) * 4 * q * (1 - q);
  }
  function trigger(auto = false) {
    if (!playing() || (!auto && Net.action('stunt'))) return;
    const g = G,
      b = g.buddy;
    if (g.p.airAction?.siege || b.roll || b.rollCD > 0) return;
    const f = closest(b, 420),
      h = f ? angle(b, f) : g.p.heading;
    const d = f ? clamp(dist(b, f) + 32, 82, 223) : 120;
    b.roll = { t: 0, h, dist: d, span: [0.58, 0.7, 0.64][g.pet], z: b.z, hits: [] };
    b.rollCD = 3.2;
    b.cast = null;
    b.state = 'roll';
    b.vx = b.vy = b.vz = 0;
    playSound('sweep', 0.56, 1.36);
  }
  function step(g, b, dt) {
    b.rollCD = max(0, (b.rollCD || 0) - dt);
    if (
      !g.training &&
      !b.roll &&
      !b.rollCD &&
      !b.order &&
      g.hazards.some((h) => h.time < 0.34 && dist(b, h) < h.r + 20)
    )
      trigger(true);
    const r = b.roll,
      o = b.pose;
    if (!r) return false;
    const start = clamp(r.t / r.span);
    r.t += dt;
    const u = clamp(r.t / r.span),
      d = r.dist * (smooth(0.076, 0.9, u) - smooth(0.076, 0.9, start));
    b.h += wrap(r.h - b.h) * min(1, dt * 19);
    b.x = clamp(b.x + cos(r.h) * d, -RADIUS, RADIUS);
    b.y = clamp(b.y + sin(r.h) * d, -RADIUS, RADIUS);
    b.z = mix(r.z, pose(o, u, g.pet), smooth(0, 0.22, u));
    o.heading = b.h;
    o.flap += dt * 16;
    o.paws = null;
    if (u > 0.14 && u < 0.86) {
      if ((b.echo || 0) < g.time) {
        b.echo = g.time + 0.07;
        fx('ring', b, 0.27, { col: pets[g.pet].color, r: g.pet === 1 ? 47 : 28 });
        spray(b, pets[g.pet].color, 2, 55, 12 + b.z);
      }
      Fracture.impact(b, 14, b.h, 211, 2);
      for (const f of g.foes) {
        if (!alive(f) || r.hits.includes(f.uid) || dist(b, f) > f.r + 30) continue;
        r.hits.push(f.uid);
        o.recoil = 1;
        hurtEnemy(f, petDamage() * 2.16, 197, b, false, 1320);
        charge(5);
        punch(2.1);
        playSound('kick', 0.49, 1.32);
        if (g.pet === 1) sparkChain(b, 3, petDamage() * 0.57, 241);
      }
      if (g.pet === 2)
        for (const s of g.shots)
          if (s.evil && dist(s, b) < 72) {
            s.dir += PI;
            s.evil = false;
            s.pid = g.p.pid;
            s.returned = true;
            s.golden = true;
            s.kind = 'blade';
            s.v = 573;
            s.pierce = 1;
          }
    }
    if (u >= 1) {
      b.roll = null;
      o.turn = 0;
      o.curl = 0;
      b.z = g.pet === 2 ? 34 : 0;
      b.landTime = 0.159;
      b.latches = [];
      if (g.pet === 0) area(b, 47, petDamage() * 0.8, scarlet);
      if (g.pet === 2) heal(4);
      b.fire = min(0.16, b.fire);
      wave(b, 59, pets[g.pet].color, 0.25);
    }
    return true;
  }
  function alive(f) {
    return f.hp > 0 && !f.flying;
  }
  return { step, trigger, names, pose };
})();
