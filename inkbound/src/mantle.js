// The trailing edge is articulated. Only cloth vertices that actually swept
// a target can stop an arrow or do damage. No radial area hit is applied.
const Mantle = (() => {
  const traces = new WeakMap();
  function use(toggle = false) {
    if (Net.action(toggle ? 'robe' : 'mantle')) return;
    if (!playing()) return;
    const g = G,
      p = g.p;
    if (!toggle && Silk.follow('throw')) return;
    if (p.hp <= 0 || p.airAction || p.acro || p.dash || p.spin) return;
    if (toggle) {
      p.cloak = !p.cloak;
      playSound('swish', 0.27, 0.89);
      return;
    }
    if (BossBind.cast(g, p)) return;
    if (Silk.brace(g, p)) return;
    if ((p.hemCD || 0) > 0 || p.pendingSmash || p.form.age >= 0 || Duel.active(p) || p.block.broken > 0)
      return;
    // Turn toward the threat before unfurling. Alternate the spin so the
    // shoulder which has just received the weight leads the next attack.
    p.cloak = true;
    const f = closest(p, 188, [], true);
    const dir = f ? angle(p, f) : p.heading;
    Technique.clear(p);
    p.salute = null;
    p.mantle = { t: 0, dir, side: p.lastHem === 1 ? -1 : 1, start: p.heading };
    p.lastHem = p.mantle.side;
    p.airAction = { cloth: true, dir, t: 0 };
    p.hemCD = 3.2;
    p.fire = 0.23;
    playSound('sweep', 0.71, 0.83);
  }
  const burst = (x, z, y) => {
    const hit = { x, y, z };
    spray(hit, gold, 7, 115, z);
    fx('spark', hit, 0.18, { r: 18, z, col: gold });
  };
  function reflect(g, p, s, x, y) {
    const point = [s.x, 37, s.y],
      prev = [s.x - (cos(s.dir) * s.v) / 60, 37, s.y - (sin(s.dir) * s.v) / 60];
    const h = Clash.nearest(x, y, prev, point);
    if (h.gap > 5 + s.r) return;
    s.evil = false;
    s.returned = true;
    s.pid = p.pid;
    s.kind = 'blade';
    s.golden = true;
    s.dir = s.owner?.hp > 0 ? angle(s, s.owner) : s.dir + PI;
    s.dmg = heroDamage() * 1.27;
    s.v = 658;
    s.pierce = 0;
    s.dist = 704;
    s.hits = [];
    s.target = null;
    burst(...h.x);
    charge(6);
    playSound('ping', 0.63, 1.34);
  }
  function trace(g, p, m, before, now) {
    let row = traces.get(m);
    if (!row) {
      row = { hit: new Set(), collided: new Set() };
      traces.set(m, row);
    }
    // Bi-directional sweep of the hem between substeps, including the outer ends.
    const lines = [];
    for (let j = 0; j < now.length; j++) {
      lines.push([before[j], now[j]]);
      if (j) lines.push([now[j - 1], now[j]]);
    }
    for (const f of g.foes) {
      if (!Tactics.live(f) || dist(f, p) > 175 + f.r) continue;
      if (Silk.hook(g, p, f, lines)) return;
      if (row.hit.has(f)) continue;
      const boxes = Clash.body(f, p, Duel.motion(f));
      let hit;
      for (const [from, to] of lines) {
        for (const [a, b, r] of boxes) {
          const q = Clash.nearest(from, to, a, b);
          if (q.gap > r + 4.4) continue;
          const [x, z, y] = q.x;
          hit = { x, y, z };
          break;
        }
        if (hit) break;
      }
      if (!hit) continue;
      // A glancing fold can brush the sleeve before the leading corner
      // takes the shaft. Allow the cloth to tighten before applying knockback.
      if (f.arm && f.kind !== 'boss' && m.t < 0.58) {
        row.brush ??= new Map();
        if (!row.brush.has(f)) row.brush.set(f, m.t);
        if (m.t - row.brush.get(f) < 0.036) continue;
      }
      row.hit.add(f);
      if (Clash.intercept(f, p, { kind: 'sweep', lastSample: m.t / 0.82 }, hit)) continue;
      const dir = angle(p, f);
      f.reaction = { start: g.time, sign: m.side, heading: dir, kind: 'sweep', z: hit.z, power: 0.78 };
      burst(hit.x, hit.z, hit.y);
      hurtEnemy(f, 1.52 * heroDamage(), 220, p, false, 1390);
      g.hitStop = max(g.hitStop, 0.038);
      punch(4);
      playSound('crack', 0.61, 1.14);
      charge(4);
    }
    for (const s of g.shots) {
      if (!s.evil || s.dist <= 0 || dist(p, s) > 184) continue;
      for (const [a, b] of lines)
        if (s.evil) reflect(g, p, s, a, b);
        else break;
    }
    for (let j = 0; j < now.length; j += 3) {
      const [x, z, y] = now[j];
      if (z < 45) Fracture.impact({ x, y }, 8, m.dir, 191, 1.5, row);
    }
  }
  function tick(g, p, dt) {
    const m = p.mantle;
    if (!m) {
      p.airAction = null;
      return;
    }
    const old = m.t;
    m.t += dt;
    p.airAction.t = m.t;
    p.fire = 0.16;
    p.walk *= Math.exp(-16 * dt);
    p.heading = m.start + wrap(m.dir - m.start) * smooth(0, 0.14, m.t);
    p.aim = p.heading;
    p.face = cos(p.heading) > 0 ? 1 : -1;
    const from = max(old, 0.165),
      to = min(0.64, m.t);
    if (to > from) {
      const n = Math.ceil((to - from) * 240);
      let hem = Cloak.hem(p, from);
      for (let j = 1; j <= n; j++) {
        const next = Cloak.hem(p, mix(from, to, j / n));
        trace(g, p, m, hem, next);
        if (p.silk) return;
        hem = next;
      }
    }
    if (m.t >= 0.82) p.airAction = p.mantle = null;
  }
  return { tick, use, reflect };
})();
