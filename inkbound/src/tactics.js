// The host staggers automatic attacks only. Plans and real contacts live off
// the wire; an interrupted attack is never a setup for a damage bonus.
const Tactics = (() => {
  const waits = new WeakMap(),
    plans = new WeakMap(),
    contacts = new WeakMap();
  const near = (p, q) => q !== p && q.hp > 0 && dist(p, q) < 265;
  function marked(p, f) {
    if (p.pendingCut?.target === f || p.tech?.target === f) return true;
    return !!p.tech && plans.get(p.tech) === f;
  }
  const mates = (g, tar) =>
    g.team
      .map((s) => s.p)
      .filter((q) => q !== g.p && q.hp > 0 && (dist(g.p, q) < 265 || (marked(q, tar) && dist(g.p, q) < 525)));
  function target(g, tar, range) {
    const p = g.p;
    if (!tar || !g.team || p.spin > 0 || p.form.age >= 0 || p.acro) return tar;
    const allies = mates(g, tar);
    if (!allies.length) return tar;

    // Separate wind-ups by roughly a fifth of one weapon cycle. Manual input
    // can interrupt the wait, and a waiting fighter cannot keep losing its turn.
    const interval = min(0.096, (0.095 * Arms.speed[p.weapon]) / (1 + 0.25 * stat('rapid')));
    let wait = 0;
    for (const q of allies) {
      if (!q.tech || q.tech.stopped || q.tech.landed) continue;
      wait = max(wait, interval - (q.swingTime - q.swing));
    }
    const urgent = tar.art && !tar.art.sent && tar.pursuit === p.pid && tar.art.wind - tar.art.t < 0.26;
    const left = 0.26 - (g.time - (waits.get(p) ?? g.time));
    if (wait > 0.003 && !urgent && left > 0.003) {
      if (!waits.has(p)) waits.set(p, g.time);
      p.fire = min(wait, left);
      return null;
    }
    waits.delete(p);
    if (tar === g.lock || urgent) return tar;

    // Keep a front line, cover a teammate's exposed back during a vault
    // or block, and avoid wasting all four cuts on one minor target.
    let best = Infinity;
    for (const f of g.foes) {
      if (!live(f)) continue;
      const d = dist(p, f);
      if (d >= range) continue;
      let score = d + (f.ward > 0 ? 190 : 0);
      if (g.fp && d > 90) score += min(d, 96) * (1 - cos(angle(p, f) - g.yaw + PI / 2));
      if (f.art && !f.art.sent && f.pursuit === p.pid) score -= 65;
      for (const q of allies) {
        if (f.pursuit === q.pid && (f.art || f.cast || dist(f, q) < 108)) {
          if (q.acro || Duel.active(q) || q.block.broken > 0) score -= 92;
          else if (abs(wrap(angle(q, f) - q.heading)) > 1.45) score -= 49;
        }
        if (marked(q, f)) {
          score += f.kind === 'boss' || f.kind === 'guard' ? -16 : 78;
        }
      }
      if (score < best) {
        best = score;
        tar = f;
      }
    }
    return tar;
  }

  const styles = [
    ['rise', 'slash', 'chop', 'thrust'],
    ['sweep', 'reverse', 'rise', 'chop'],
    ['thrust', 'chop', 'slash', 'sweep'],
    ['short', 'rise', 'slash', 'reverse'],
  ];
  function attack(g, tar, act) {
    const p = g.p;
    if (!g.team || !act || p.acro || p.form.age >= 0) return act;
    const allies = mates(g, tar);
    if (!allies.length) return act;
    const used = new Set(allies.map((q) => q.tech?.kind).filter(Boolean));
    const cover = allies.some((q) => q.acro || Duel.active(q));
    const d = dist(p, tar);
    const style = styles[p.weapon];
    const follow = [];
    if (used.has('rise') || used.has('low')) follow.push('chop', 'thrust');
    if (used.has('thrust') || used.has('riposte')) follow.push('sweep', 'slash');
    if (used.has('chop') || used.has('sweep')) follow.push('rise', 'thrust');
    if (cover) follow.push(d < 104 + tar.r ? 'sweep' : 'thrust');
    // Preserve the situational move if a wall or tight turn constrains the swing.
    const edge = RADIUS - max(abs(p.x), abs(p.y)) < 68;
    const tight = edge || g.props.some((o) => !o.broken && dist(o, p) < o.r + 65);
    const turn = abs(wrap(act.aim - act.start));
    if (!tight && turn < 1.58 && (used.has(act.kind) || (follow.length && !act.leg))) {
      const choices = [...follow, ...style, 'slash', 'thrust', 'sweep', 'rise', 'chop'];
      const kind = choices.find(
        (k) => !used.has(k) && k !== p.lastMove && (k !== 'short' || d < 100) && (k !== 'reverse' || d < 135),
      );
      if (kind && kind !== act.kind) {
        const partner = allies.find((q) => q.tech && abs(wrap(angle(q, tar) - act.aim)) < 1.5);
        const sign = partner?.tech.sign ? -partner.tech.sign : act.sign;
        act = Technique.create(kind, sign, act.aim, act.start);
      }
    }
    plans.set(act, tar);
    return act;
  }

  // Only a real, unblocked second melee contact counts. No bonus on a
  // projectile, a different victim or a simultaneous copy of the same move.
  function power(g, a, f, amount) {
    if (!g.team || g.team.length < 2) return amount;
    const p = g.p,
      prev = contacts.get(f);
    contacts.set(f, { p, time: g.time, kind: a.kind });
    const relay =
      prev &&
      prev.kind !== a.kind &&
      g.time - prev.time >= 0.05 &&
      g.time - prev.time < 0.46 &&
      near(p, prev.p) &&
      g.team.some((s) => s.p === prev.p);
    const rescue =
      !relay &&
      g.team.some(
        ({ p: q }) =>
          near(p, q) &&
          q.block.target === f &&
          q.block.flash > 0 &&
          q.block.broken <= 0 &&
          q.block.flash < 0.36,
      );
    if (!relay && !rescue) return amount;
    const q = a.contact || f;
    fx('spark', q, 0.18, { r: 14, col: rescue ? '#60ffec' : '#ffcb50', z: q.z ?? 34 });
    return amount * 1.16;
  }

  // Low horse, forward lunge, high narrow and angled guards. Re-solve
  // the two hands in the changed torso frame so the rod never moves.
  // hip x/y, twist, lean, bank, foot span, lead leg
  const stances = [
    [-2.4, -3.6, -0.4, 0.13, -0.13, 10, -1],
    [2.0, -1.8, 0.42, 0.19, 0.17, 9, 1],
    [-0.8, 2.8, 0.31, -0.08, 0.21, 3, -1],
    [2.6, -0.9, -0.51, 0.11, 0.25, 5, 1],
  ];
  function guard(p, m) {
    if (!m || !p.pid || !((G.team || G.party)?.length > 1)) return m;
    const { frame, pt, I, A, D } = Ink3;
    const [x, y, twist, lean, bank, step, s] = stances[p.pid - 1];
    const body = frame(I, m.hip, m.twist, m.lean, m.bank);
    const left = [-3.31, 15, 0],
      right = [3.31, 15, 0];
    const wrist = A(pt(body, left), m.wrist),
      hand = A(pt(body, right), m.guard);
    // Deep sweeps and overhead blocks already consume most of the reach.
    const w = 1 - smooth(0.16, 0.93, abs(p.block.line));
    const hip = A(m.hip, [w * x, w * y, 0]);
    const next = frame(I, hip, m.twist + w * twist, m.lean + w * lean, m.bank + w * bank);
    const grip = D(wrist, pt(next, left)),
      support = D(hand, pt(next, right));
    if (max(hypot(...grip), hypot(...support)) <= 23.96) {
      m.hip = hip;
      m.twist += w * twist;
      m.lean += w * lean;
      m.bank += w * bank;
      m.wrist = grip;
      m.guard = support;
    }
    m.s = s;
    m.step = mix(m.step, step, 0.55 + 0.45 * w);
    return m;
  }
  // A ranged ink wave can travel farther than the distance at which the
  // fighter volunteers a stroke. Explicit attacks and counters stay manual.
  const sectors = new WeakMap();
  const radius = (p) => 158 + Arms.reach(p.weapon) + min(38, stat('giant') * 14);
  const live = (f) => !f?.paired &&
    f && f.hp > 0 && !f.flying && !f.juggle && !(f.ward > 0) && !(f.kind === 'boss' && Crown.protect(f));
  function lookout(g, p, dt) {
    if (g.training) return;
    const within = radius(p),
      threshold = within + 12;
    let wake = false;
    for (const f of g.foes)
      if (f.hp > 0 && !f.flying && dist(f, p) < threshold) {
        wake = true;
        break;
      }
    const resting =
      !wake &&
      !p.tech &&
      !p.pendingSmash &&
      !p.airAction &&
      !p.salute &&
      !p.acro &&
      p.dash <= 0 &&
      p.spin <= 0 &&
      !Duel.active(p) &&
      p.form.age < 0 &&
      p.hp > 0 &&
      !p.form.z;
    const rank = p.pid || 1;
    p.calm = resting ? (p.calm || 0) + dt : 0;
    const hold = resting && p.walk < 0.19 && p.calm > 0.12 + 0.052 * (rank % 4);
    p.watch = mix(p.watch || 0, hold ? 1 : 0, 1 - Math.exp(-dt * (hold ? 9 : 19)));
    if (p.watch < 0.002 && !hold) {
      p.watch = 0;
      p.sector = null;
    }
    if (!hold) return;
    const seats = (g.team || []).filter((s) => s.p.hp > 0);
    if (seats.length > 1) {
      // The same stable permutation runs on the host for all seats. Keeping
      // the bearing fixed prevents jitter when two teammates walk past.
      const centre = seats.reduce(
        (m, s) => ({ x: m.x + s.p.x / seats.length, y: m.y + s.p.y / seats.length }),
        { x: 0, y: 0 },
      );
      const lead = seats[0].p;
      const bearing = dist(centre, lead) > 9 ? angle(centre, lead) : -PI / 2;
      let formation = sectors.get(g);
      const ids = seats.map((s) => s.id).join(',');
      if (
        !formation ||
        formation.ids !== ids ||
        (formation.last < g.time - 0.45 && !seats.some((s) => s.p.watch > 0.1))
      ) {
        const sorted = seats
          .slice()
          .sort(
            (a, b) => wrap(angle(centre, a.p) - bearing) - wrap(angle(centre, b.p) - bearing) || a.id - b.id,
          );
        const directions = new Map();
        const front = sorted.findIndex((s) => s.p === lead);
        sorted.forEach((s, i) => directions.set(s.id, bearing + (TAU * (i - front)) / sorted.length));
        formation = { ids, directions };
        sectors.set(g, formation);
      }
      formation.last = g.time;
      p.sector = formation.directions.get(p.pid);
    } else p.sector = g.lock ? angle(p, g.lock) : p.heading;
    p.aim = p.sector;
  }
  function sentry(p) {
    if (G?.training?.trio || G?.relay) {
      const receiving = Relay.station(p);
      if (receiving) return receiving;
    }
    if (
      !p.watch ||
      p.hp <= 0 ||
      p.dash ||
      p.spin ||
      p.airAction ||
      p.acro ||
      p.tech ||
      Duel.active(p) ||
      p.form.age >= 0
    )
      return null;
    const w = p.watch,
      id = p.weapon,
      seq = (p.pid || 1) - 1;
    const breath = sin(G.time * (2.27 + 0.13 * seq) + seq * 1.97);
    const m = Duel.stance(w, 0, G.time, [-0.14, 0.07, -0.32, 0.42][id] + 0.046 * breath, id);
    m.kind = 'watch';
    m.lat = [1.22, 1.46, 0.48, 1.03][id];
    m.up = [0.98, 0.38, 0.34, 1.17][id] + 0.043 * breath;
    m.step = [4, 9, 8, 6][id];
    m.hip[1] += 0.58 * breath;
    m.twist += [-0.32, 0.38, -0.24, 0.51][seq];
    m.s = seq % 2 ? -1 : 1;
    m.wrist = [-10, [4, 1, -2, 6][id], 16];
    const tip = Technique.weapon(m);
    const root = Ink3.frame(Ink3.I, m.hip, m.twist, m.lean, m.bank);
    m.guard =
      id === 0 || id === 3
        ? [10, 7 + breath, 11]
        : Ink3.D(Ink3.blend(tip.wrist, tip.tip, 14 / tip.length), Ink3.pt(root, [3.31, 15, 0]));
    return m;
  }
  return { target, attack, guard, power, radius, lookout, sentry, live };
})();
