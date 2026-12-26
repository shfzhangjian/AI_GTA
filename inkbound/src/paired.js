// A live exchange, advanced by the host. Only the two incoming strikes
// are committed at entry. The feint and the riposte each require input.
const Paired = (() => {
  const durations = [0.73, 0.58, 0.69, 0.62, 0.78];
  const spacing = [0, 93, 111, 78];
  const owner = (g, r) => (g.team ? g.team.find((s) => s.p.pid === r.pid)?.p : g.p);
  const other = (g, r) => g.foes.find((o) => o.uid === r.uid);
  const owns = (r, p) => r && r.pid === (p.pid || 1);
  function stop(g) {
    const r = g.exchangePair;
    if (!r) return;
    const p = owner(g, r),
      f = other(g, r);
    if (p) {
      p.paired = null;
      p.fire = max(p.fire, 0.15);
      p.pairReady = g.time + 0.49;
    }
    if (f) {
      f.paired = null;
      f.breath = 0.35;
      f.cd = 0.36;
    }
    if (g.training?.paired) g.training.lastPair = r.marks;
    g.exchangePair = null;
  }
  const busy = (g, p) =>
    p.hp <= 0 ||
    p.dash > 0 ||
    p.spin > 0 ||
    p.silk ||
    p.airAction ||
    p.acro ||
    p.mantle ||
    p.form.z > 1 ||
    p.form.tuck > 0.03 ||
    p.tech ||
    p.pendingCut ||
    p.pendingSmash ||
    g.relay ||
    g.bossShot;
  const valid = (f) =>
    f &&
    f.hp > 0 &&
    Arms.valid(f.arm) &&
    !f.juggle &&
    !f.flying &&
    !f.snare &&
    !f.toss &&
    !f.rite &&
    !f.cast &&
    !f.bind &&
    !f.repel &&
    !f.crack &&
    f.kind !== 'boss' &&
    f.cold <= 0;
  const reach = (p, f) =>
    max(
      f.r >= 26 ? 105 : f.kind === 'runner' ? 64 : 0,
      min(p.weapon === 3 ? 73 : spacing[p.weapon], spacing[f.arm] * PairRig.size(f)),
    );
  function supporting(g, p) {
    const r = g.exchangePair;
    if (!r || !g.team || r.beat > 1 || owns(r, p)) return false;
    const f = other(g, r);
    if (!f || dist(f, p) > 165) return false;
    const side = abs(wrap(angle(f, p) - r.dir - PI));
    return side > 0.75 && side < 2.78;
  }
  function begin(g, p, auto = false) {
    if (
      g.exchangePair ||
      busy(g, p) ||
      !Arms.valid(p.weapon) ||
      p.block.broken > 0 ||
      p.pairReady > g.time ||
      (g.training && !g.training.paired && !g.training.live)
    )
      return false;
    const f = g.foes
      .filter((f) => valid(f) && abs(dist(p, f) - reach(p, f)) < 39 && dist(p, f) > 39 && !f.art?.sent)
      .sort((a, b) => dist(a, p) - dist(b, p))[0];
    if (!f) return false;
    const dir = angle(p, f),
      d = dist(p, f);
    if (
      g.props.some(
        (o) => !o.broken && dist(at(p, dir, clamp(dist(o, p) * cos(angle(p, o) - dir), 0, d)), o) < o.r + 20,
      )
    )
      return false;
    const bracing = p.block.held;
    Duel.resetHold(p);
    g.waypoint = null;
    p.salute = null;
    p.walk = f.walk = 0;
    p.aim = p.heading = dir;
    f.heading = dir + PI;
    f.art = f.follow = f.returnMove = f.defense = null;
    const r = (g.exchangePair = {
      pid: p.pid || 1,
      uid: f.uid,
      age: 0,
      beat: 0,
      u: 0,
      t: 0,
      dir,
      held: true,
      bracing,
      auto,
      weapon: p.weapon,
      cover: g.time + 0.52,
      at: -5,
      marks: [],
      home: { x: p.x, y: p.y },
      away: at(p, dir, reach(p, f)),
    });
    if (!PairRig.solve(g, p, f, r, 0)) {
      stop(g);
      return false;
    }
    return true;
  }
  function sweep(g) {
    const r = g.exchangePair;
    if (!r) return;
    const p = owner(g, r),
      f = other(g, r);
    if (
      !p ||
      !valid(f) ||
      busy(g, p) ||
      p.weapon !== r.weapon ||
      dist(p, f) > 159 ||
      (g.cross?.uid === r.uid && g.cross.hit)
    )
      stop(g);
  }
  function request() {
    if (Net.action('pair') || !playing()) return;
    if (G.training?.paired) return practice(G.p.weapon, false);
    if (!G.exchangePair && !begin(G, G.p)) notice('收招后靠近持械敌人，按 O 拆招', 1.1);
  }
  function input(g, p, k) {
    const r = g.exchangePair;
    if (!owns(r, p)) return false;
    r.auto = false;
    if (k === 'block') {
      r.bracing = r.held = true;
      r.cover = g.time + 0.45;
    }
    if (k === 'release') r.bracing = r.held = false;
    if (k === 'strike') {
      if (r.beat === 1) r.feint = true;
      if (r.beat === 3) r.returning = true;
    }
    return true;
  }
  function mark(g, p, f, r, result) {
    const { strike, guard, turn, dodge } = result;
    if (r.done || r.u < 0.29 || r.u > 0.78) return;
    if (!strike) {
      if (dodge && r.u >= PairRig.peak) {
        if (!g.team) g.slow = max(g.slow, 0.29);
        r.done = 'evade';
        r.marks.push({ kind: r.done, u: r.u });
        playSound('swish', 0.46, 1.36);
      }
      return;
    }
    const [x, z, y] = strike.point,
      loc = { x, y, z };
    const block = strike.kind === 'pole';
    r.impactPhase = r.u;
    r.stopSlide = result.am.slide;
    r.done = block ? 'block' : turn ? 'counter' : 'hurt';
    r.point = loc;
    r.at = g.time;
    r.marks.push({ kind: r.done, u: r.u, loc, gap: strike.gap });
    if (block) {
      const perfect = guard && !turn && r.beat > 0;
      const col = perfect ? '#ffb225' : '#20b7b2';
      if (!turn) {
        p.block.blocks++;
        if (perfect) p.block.parries++;
        charge(perfect ? 7 : 3);
        if (r.beat === 1) {
          Crossing.open(g, p, f, loc);
          if (!g.team) g.slow = max(g.slow, 0.38);
        }
      }
      fx('parry', loc, 0.29, { dir: r.dir, z, col, perfect });
      wave(loc, perfect ? 59 : 39, col, 0.21);
      playSound('crack', 0.84, [0.93, 1.24, 1.33, 0.8, 1.17][r.beat]);
      punch(perfect ? 3.9 : 2.1);
      g.hitStop = max(g.hitStop, perfect ? 0.055 : 0.033);
    } else if (turn) {
      p.block.counters++;
      hurtEnemy(f, heroDamage() * 2.24 * Arms.force[p.weapon], 0, p, true);
      spray(loc, scarlet, 9);
      wave(loc, 81, gold, 0.27);
      fx('parry', loc, 0.31, { dir: r.dir, z, col: '#fd6029', perfect: true });
      punch(6);
      playSound('crack', 0.99, 0.72);
      g.slow = max(g.slow, g.team ? 0.21 : 0.42);
      g.hitStop = max(g.hitStop, 0.075);
    } else takeHit(f.power, { kind: 'staff', aim: f.heading }, loc);
  }
  function move(o, goal, dt) {
    const d = dist(o, goal);
    if (d > 0) Object.assign(o, at(o, angle(o, goal), min(210 * dt, d)));
  }
  function tick(g, p, dt) {
    const r = g.exchangePair;
    if (!owns(r, p)) return false;
    const f = other(g, r);
    if (!valid(f) || busy(g, p) || motionVector().mag > 0.24) {
      stop(g);
      return false;
    }
    p.fire = max(0.19, p.fire);
    const time = durations[r.beat] * [1, 1, 1.06, 0.91][r.weapon];
    const n = max(1, Math.ceil(dt * 180)),
      step = dt / n;
    for (let i = 0; i < n; i++) {
      r.age += step;
      r.t += step;
      r.u = clamp(r.t / time);
      const b = r.beat,
        w = PairRig.profile(r.u),
        evade = b === 2;
      const toward =
        [-0.8, -3.2, 6, -1.9, 9][b] +
        (b === 4 && f.r >= 26 && p.weapon === 3 ? 23 : 0) -
        (b === 4 && f.kind === 'runner' && p.weapon !== 3 ? 10 : 0);
      const away =
        [-6.9, -7.4, 5, -7.8, 1][b] +
        (f.arm === 3 && b !== 2 && b !== 4 ? 3 : 0) -
        (r.open || 0) * (f.arm === 3 && b !== 2 && b !== 4 ? 7 : 0);
      move(p, at(r.home, r.dir, w * toward), step);
      move(
        f,
        at(at(r.away, r.dir, w * away), r.dir + PI / 2, evade ? min(13, 13 * PairRig.size(f)) * w : 0),
        step,
      );
      p.aim = p.heading = r.dir;
      f.heading = r.dir + PI;
      if (b === 3 && !r.auto) r.held = r.bracing;
      const exposed = b > 0 && !r.held && r.cover <= g.time;
      if (!r.done) r.open = clamp((r.open || 0) + (exposed ? 1 : -1) * step * 9);
      if (r.u >= 0.255 && r.soundBeat !== b) {
        r.soundBeat = b;
        const weapon = b === 2 || b === 4 ? p.weapon : f.arm;
        playSound(
          ['', 'sweep', 'swish', 'whip'][weapon],
          b === 4 ? 0.64 : 0.44,
          [1, 0.96, 1.12, 1.28][weapon],
        );
      }
      const hit = PairRig.solve(g, p, f, r, r.u);
      mark(g, p, f, r, hit);
      if (r.u >= 1) {
        if (!r.auto && ((b === 1 && !r.feint) || (b === 3 && !r.returning)) && r.t < time + 0.24) continue;
        if (
          b === 4 ||
          !r.done ||
          r.done === 'hurt' ||
          (!r.auto && ((b === 1 && !r.feint) || (b === 3 && !r.returning)))
        ) {
          stop(g);
          return true;
        }
        r.u = 0;
        r.t = 0;
        r.beat++;
        r.impactPhase = 0;
        r.done = null;
        break;
      }
    }
    return true;
  }
  function practice(id = 1, auto = true) {
    Duel.practice(true);
    const g = G,
      p = g.p,
      f = g.training.foe;
    g.training.paired = true;
    p.weapon = f.arm = id;
    g.yaw = 1.28;
    p.cloak = false;
    g.training.label = Arms.names[id];
    f.age = 0.52;
    Object.assign(f, at(p, -PI / 2, spacing[id]));
    begin(g, p, auto);
    updateHUD();
  }
  function hint(g, touch) {
    const r = g.exchangePair;
    if (!r) return touch ? '格挡时点出招' : 'O 重练 · 按住 L，二挡后按 F';
    const guard = touch ? '格挡' : 'L 守',
      cut = touch ? '出招' : 'F';
    return (
      (r.auto ? '示范 · ' : '') +
      ['高架　' + guard, '低截　' + cut + ' 变招', '闪身　' + guard, '回架　' + cut + ' 反击', '反击　落步'][
        r.beat
      ]
    );
  }
  return { supporting, request, input, begin, tick, sweep, practice, stop, hint };
})();
