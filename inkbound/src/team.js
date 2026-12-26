// The host runs the ordinary combat simulation once, with one input and
// companion per seat. Enemies keep their chosen target through each wind-up.
const Team = (() => {
  const target = (f) => (G.team || G.party)?.find((s) => s.id === f.pursuit)?.p || G.p;
  const scale = (g, k) => 1 + (k === 'boss' ? 0 : k === 'guard' ? 0.5 : 0.18) * ((g.team?.length || 1) - 1);
  const living = (s) => s.p.hp > 0;
  const idle = () => ({ x: 0, y: 0, mag: 0 });
  function use(g, s) {
    g.activeSeat = s;
    g.p = s.p;
    g.pet = s.pet;
    g.buddy = s.buddy;
    g.fp = s.fp;
    g.view = s.view ?? +s.fp;
    g.yaw = s.yaw;
    g.waypoint = s.waypoint;
    g.lock = s.lock ? g.foes.find((f) => f.uid === s.lock && f.hp > 0) : null;
    return g.p;
  }
  function restore(g) {
    return use(g, g.training?.duo || g.support ? g.team[0] : g.team.find(living) || g.team[0]);
  }
  function spawnPoint(g) {
    const list = g.team.filter(living);
    return list.length ? use(g, list[g.serial % list.length]) : g.p;
  }
  function near(g, obj, id) {
    let best = null,
      d = Infinity;
    for (const s of g.team) {
      if (!living(s)) continue;
      if (s.id === id) return use(g, s);
      const n = dist(obj, s.p);
      if (n < d) {
        best = s;
        d = n;
      }
    }
    return best ? use(g, best) : g.p;
  }
  function hazard(g, h) {
    for (const s of g.team)
      if (living(s) && s.p.form.z < 21 && dist(s.p, h) < h.r + 3) {
        use(g, s);
        takeHit(h.power);
      }
  }
  function bless(g, increase, amount) {
    const prev = g.activeSeat;
    for (const s of g.team) {
      s.p.maxhp += increase;
      if (living(s)) {
        use(g, s);
        heal(amount);
      }
    }
    use(g, prev);
  }
  function space(g) {
    const list = g.team.filter(living);
    for (const s of list) {
      const p = s.p;
      for (const b of list) {
        if (b.id <= s.id || p.dash > 0 || b.p.dash > 0 || abs(p.form.z - b.p.form.z) > 30) continue;
        if ((p.acro?.mate === b.id && p.acro.t <= 0.45) || (b.p.acro?.mate === s.id && b.p.acro.t <= 0.45))
          continue;
        const d = dist(p, b.p);
        if (d >= 32) continue;
        const fixed = (a) => a && (a.kind === 'base' || (a.kind === 'vault' && a.t <= 0.4));
        const w = fixed(p.acro) ? 0 : fixed(b.p.acro) ? 1 : 0.5;
        const a = angle(p, b.p),
          x = cos(a) * (32 - d),
          y = sin(a) * (32 - d);
        p.x -= x * w;
        p.y -= y * w;
        b.p.x += x * (1 - w);
        b.p.y += y * (1 - w);
      }
      Clash.separate(g, p);
    }
  }
  function command(g, s, { key, val }) {
    const p = s.p;
    switch (key) {
      case 'robe':
      case 'mantle':
        Mantle.use(key === 'robe');
        break;
      case 'relay':
        Relay.request();
        break;
      case 'pair': Paired.request();break;
      case 'block':
        Duel.press();
        break;
      case 'release':
        Duel.release();
        break;
      case 'kick':
        Technique.kick();
        break;
      case 'dash':
        doDash();
        break;
      case 'flip':
        Acro.flip();
        break;
      case 'jump':
        Martial.jump();
        break;
      case 'assist':
        if (g.training?.trio || g.training?.cross || g.support) Crossing.answer(g, p);
        break;
      case 'strike':
        Fracture.strike(Number.isFinite(val) ? wrap(val) : null);
        break;
      case 'spin':
        Quill.twirl();
        break;
      case 'ult':
        castPet();
        break;
      case 'weapon':
        Arms.equip(val);
        break;
      case 'stunt':
        Stunts.trigger();
        break;
      case 'cancel':
        if (p.acro?.kind === 'base') p.acro.held = false;
        Duel.resetHold(p);
        g.waypoint = null;
        break;
      case 'realm':
        if (g.team[0] === s && (g.shift == null || g.time - g.shift > 0.6)) Realms.change();
        break;
      case 'way':
      case 'pet': {
        if (!Number.isFinite(val?.x) || !Number.isFinite(val?.y)) return;
        let q = { x: clamp(val.x, -RADIUS, RADIUS), y: clamp(val.y, -RADIUS, RADIUS) };
        if (key === 'way') {
          g.waypoint = q;
          break;
        }
        if (dist(p, q) > 408) q = at(p, angle(p, q), 408);
        const foe = g.foes.find((f) => f.uid === val.uid && dist(f, p) < 448);
        const b = g.buddy;
        b.order = { ...q, target: foe, recall: !!val.recall, life: val.recall ? 1.67 : 3.12 };
        b.seekTime = 0;
        if (foe && b.cast && !b.cast.sent) b.cast.target = foe;
        wave(q, 44, pets[s.pet].color, 0.34);
        playSound('ping', 0.45);
        break;
      }
    }
  }
  function players(g, dt) {
    const arcs = [];
    let extra = false;
    if (g.training?.duo) coach(g, dt);
    if (g.support) Crown.coach(g);
    Crossing.route(g);
    // Consume both players' inputs before the first integration step. Holding
    // guard and jumping in the same host tick works in either seat order.
    for (const s of g.team) {
      if (!living(s)) continue;
      const p = use(g, s);
      if ((s.silent += dt) > 0.5) {
        s.move = idle();
        Duel.resetHold(p);
        if (p.acro?.kind === 'base') p.acro.held = false;
      }
      if (s.queue[0]?.key === 'block') command(g, s, s.queue.shift());
    }
    for (const s of g.team) {
      if (!living(s)) continue;
      use(g, s);
      for (const c of s.queue) command(g, s, c);
      s.queue.length = 0;
      s.waypoint = g.waypoint;
    }
    for (const s of g.team) {
      const p = use(g, s);
      if (!living(s)) {
        s.queue.length = 0;
        p.hp = 0;
        if (!p.downed) {
          p.downed = true;
          p.silk = p.mantle = p.acro = p.airAction = p.salute = null;
          p.dash = 0;
          p.spin = 0;
          p.fire = 0.38;
          p.swing = 0;
          p.tech = null;
          p.block = Duel.fresh();
          p.form = Martial.fresh();
          p.pendingCut = p.pendingSmash = null;
          notice('P' + s.id + ' 倒地 · 靠近即可救援', 2);
        }
        const help = g.team.find((b) => living(b) && dist(p, b.p) < 98);
        s.revive = help ? min(1, s.revive + dt / 1.5) : 0;
        if (s.revive >= 1) {
          p.hp = round(0.46 * p.maxhp);
          p.inv = 2.3;
          p.downed = false;
          s.revive = 0;
          wave(p, 117, jade);
          playSound('ping', 0.9);
          notice('P' + help.id + ' 救起了 P' + s.id, 1.8);
        }
        continue;
      }
      Arms.tick(p, dt);
      Duel.tick(g, dt);
      Quill.tick(g, dt);
      Crossing.step(g, p, dt);
      movePlayer(dt);
      Fracture.step(g, dt, extra);
      extra = true;
      Clash.separate(g, p);
      stepCombat(dt);
      s.waypoint = g.waypoint;
      arcs.push(...g.arcs);
    }
    g.arcs = arcs;
    restore(g);
  }

  // Coached seats use the host input queue just like remote players.
  function practice(trio = false) {
    Duel.practice(true);
    const g = G,
      p = g.p;
    g.training.duo = true;
    g.training.trio = trio;
    p.pid = 1;
    const pole = p.weapon === 1 ? 2 : 1;
    const q = { ...structuredClone(p), pid: 2, weapon: trio ? Arms.cycle(p.weapon) : pole, x: -60, y: -39 };
    const seat = (p, buddy, pet) => ({
      id: p.pid,
      p,
      buddy,
      pet,
      queue: [],
      silent: 0,
      revive: 0,
      move: idle(),
      fp: true,
      yaw: 0,
      lock: null,
    });
    const human = seat(p, g.buddy, g.pet),
      partner = seat(q, {}, (g.pet + 1) % 3);
    Companions.reset({ ...g, buddy: partner.buddy, pet: partner.pet });
    partner.buddy.x = -105;
    partner.buddy.fire = Infinity;
    g.team = g.party = [human, partner];
    g.activeSeat = human;
    if (trio) {
      const z = seat(
        { ...structuredClone(p), pid: 3, weapon: Arms.cycle(p.weapon, 2), x: 106, y: -109 },
        {},
        (g.pet + 2) % 3,
      );
      Companions.reset({ ...g, buddy: z.buddy, pet: z.pet });
      Object.assign(z.buddy, { x: 139, y: -103, fire: Infinity });
      g.team.push(z);
      Object.assign(q, { x: -104, y: -93 });
      Object.assign(g.training.foe, { y: -89, readCD: Infinity, hp: 265, maxhp: 265, breath: 1.3 });
      p.charge = 100;
      g.yaw = -0.36;
      updateHUD();
      return;
    }
    q.block.held = true;
    q.block.age = 1;
    q.block.raise = 1;
    q.block.dir = -PI / 2;
    g.training.foe.y = -233;
    updateHUD();
  }
  function coach(g, dt) {
    const [s, b] = g.team,
      p = s.p,
      q = b.p;
    Object.assign(s, {
      fp: g.fp,
      view: g.view,
      yaw: g.yaw,
      lock: g.lock?.uid,
      waypoint: g.waypoint,
      silent: 0,
    });
    if (g.training.cross) return Crossing.coach(g, b);
    if (g.training.trio) return Relay.coach(g);
    b.silent = 0;
    const f = g.training.foe;
    const dir = f?.hp > 0 ? angle(p, f) : p.aim;
    const to = at(p, dir - 0.91, 74);
    const d = dist(q, to),
      h = angle(q, to);
    b.move = d > 12 ? { x: cos(h), y: sin(h), mag: 1 } : idle();
    b.yaw = (f?.hp > 0 ? angle(q, f) : dir) + PI / 2;
    b.lock = f?.uid;
    if (q.hp <= 0) q.hp = q.maxhp;
    if (p.hp <= 0) p.hp = p.maxhp;
    if (q.acro?.kind === 'base') b.swap = true;
    if (q.acro || q.tech) return;
    if (b.swap) {
      Duel.resetHold(q);
      q.weapon = q.weapon === 3 ? (p.weapon === 1 ? 2 : 1) : 3;
      b.swap = false;
    }
    if (
      p.block.held &&
      p.block.age > 0.49 &&
      !p.linkCD &&
      !q.linkCD &&
      dist(q, p) < 116 &&
      !p.block.opening
    ) {
      Duel.resetHold(q);
      b.queue.push({ key: 'jump' });
    } else if (!q.block.held && dist(q, p) < 105 && !q.linkCD) b.queue.push({ key: 'block' });
    else if (q.block.held && (dist(q, p) > 114 || q.linkCD)) b.queue.push({ key: 'release' });
    else if (q.block.opening > 0 && p.linkCD) b.queue.push({ key: 'release' });
  }
  function server() {
    let template,
      resetIn = 0;
    function place(g, s, anchor) {
      const old = s.p;
      const p = JSON.parse(template);
      p.pid = s.id;
      p.cloak = old?.cloak ?? (s.id === 1 || s.id === 3);
      p.weapon = Arms.valid(old?.weapon) ? old.weapon : s.weapon;
      if (s.id !== g.team[0].id) {
        // Spawn in an open flank of the formation, never directly between
        // the anchor and their chase camera. Keep the first pair in aid range.
        const spots = [0, PI, -0.68, PI + 0.68, 0.58, PI - 0.58].map((a) => at(anchor.p, anchor.yaw + a, 78));
        const score = (point) =>
          min(
            RADIUS - abs(point.x) + 30,
            RADIUS - abs(point.y) + 30,
            ...g.team.filter((q) => q !== s).map((q) => dist(q.p, point)),
            ...g.props.filter((o) => !o.broken && dist(point, o) < 100).map((o) => dist(point, o) - o.r + 34),
          );
        const pos = spots.sort((u, v) => score(v) - score(u))[0];
        p.x = clamp(pos.x, -RADIUS, RADIUS);
        p.y = clamp(pos.y, -RADIUS, RADIUS);
        p.maxhp = anchor.p.maxhp;
        p.hp = p.maxhp;
      }
      Object.assign(s, {
        p,
        move: idle(),
        queue: [],
        silent: 0,
        waypoint: null,
        lock: null,
        buddy: {},
        revive: 0,
      });
      use(g, s);
      Companions.reset(g);
      s.buddy.x += p.x;
      s.buddy.y += p.y;
    }
    function adjust(g, n) {
      const f = g.boss;
      if (f?.hp > 0 && n > 0) {
        const maxHP = round((f.maxhp * (1 + 0.56 * (g.team.length - 1))) / (1 + 0.56 * (n - 1)));
        f.hp = (f.hp * maxHP) / f.maxhp;
        f.maxhp = maxHP;
      }
    }
    function join(opts = {}) {
      if (G?.team?.length >= 4 || G?.ended) return 0;
      const pet = [0, 1, 2].includes(opts.pet) ? opts.pet : 0;
      const realm = [0, 1, 2, 3].includes(opts.realm) ? opts.realm : 0;
      if (!G) {
        newGame(pet, false, realm, opts.trial === true);
        G.team = [];
        template = JSON.stringify(G.p);
        resetIn = 0;
      }
      const id = [1, 2, 3, 4].find((i) => !G.team.some((s) => s.id === i));
      const weapon = Arms.valid(opts.weapon) ? opts.weapon : Arms.cycle(1, id - 1);
      const s = { id, pet, fp: true, yaw: 0, weapon };
      const anchor = G.team.find(living) || G.team[0];
      G.team.push(s);
      place(G, s, anchor);
      adjust(G, G.team.length - 1);
      restore(G);
      notice('P' + id + ' · ' + pets[pet].name + ' 加入战斗', 1.65);
      return id;
    }
    function leave(id) {
      if (!G) return;
      const n = G.team.length;
      G.team = G.team.filter((s) => s.id !== id);
      if (!G.team.length) {
        G = null;
        panel = '';
        return;
      }
      adjust(G, n);
      restore(G);
      notice('P' + id + ' 已离开', 1.5);
    }
    function input(id, msg) {
      const s = G?.team.find((s) => s.id === id);
      if (!s || !msg) return;
      const bound = (n) => (Number.isFinite(n) ? clamp(n, -1, 1) : 0);
      const x = bound(msg.x),
        y = bound(msg.y),
        m = hypot(x, y);
      s.move = { x: x / max(m, 1), y: y / max(m, 1), mag: min(m, 1) };
      s.fp = !!msg.fp;
      s.yaw = Number.isFinite(msg.yaw) ? wrap(msg.yaw) : 0;
      s.lock = Number.isInteger(msg.lock) ? msg.lock : null;
      s.silent = 0;
      if (typeof msg.key === 'string' && s.queue.length < 10) s.queue.push({ key: msg.key, val: msg.val });
    }
    function step(dt) {
      if (!G) return;
      if (G.ended) {
        if (!G.won || (resetIn += dt) < 1.18) return;
        restore(G);
        nextBoard();
        resetIn = 0;
        G.shift = null;
        template = JSON.stringify(G.p);
        for (const s of G.team) place(G, s, G.team[0]);
        restore(G);
        return;
      }
      G.slow = max(0, G.slow - dt);
      const held = min(dt, G.hitStop);
      G.hitStop -= held;
      if (dt > held) simulate((dt - held) * (G.slow > 0 ? 0.42 : 1));
    }
    return { join, leave, input, step, snapshot, empty: () => !G, done: () => G?.ended && !G.won };
  }
  // Only send the changing pose and world state. The clients generate static
  // geometry from the seed. References into other fighters never cross the wire.
  const omit = new Set([
    'noise',
    'guardian',
    'owner',
    'target',
    'hits',
    'collided',
    'dashed',
    'foe',
    'lastRead',
    'pendingCut',
    'pendingSmash',
    'latches',
    'victim',
  ]);
  function clean(key, v) {
    if (key === 'hits' && typeof v === 'number') return v;
    if (omit.has(key) || (key === 'cast' && typeof v === 'object')) return;
    if (key === 'seal') return v ? { icon: v.icon } : null;
    if (key === 'act') return v ? { kind: v.kind } : null;
    if (typeof v === 'number') return Number.isInteger(v) ? v : round(v * 1000) / 1000;
    return v;
  }
  function snapshot() {
    const g = G;
    if (!g) return null;
    const state = {};
    for (const k of [
      'seed',
      'round',
      'time',
      'age',
      'trial',
      'realm',
      'shift',
      'tier',
      'level',
      'exp',
      'need',
      'boost',
      'kills',
      'captured',
      'contact',
      'impact',
      'slow',
      'intensity',
      'flash',
      'finishTime',
      'won',
      'ended',
      'build',
      'seals',
      'blast',
      'foes',
      'items',
      'shots',
      'hazards',
      'orbs',
      'bursts',
      'arcs',
      'exchange',
      'exchangePair',
      'cross',
      'relay',
      'bossShot',
      'showcase',
      'craters',
    ])
      state[k] = g[k];
    state.party = g.team.map(({ id, p, buddy, pet, revive, waypoint }) => ({
      id,
      p,
      buddy,
      pet,
      revive,
      waypoint,
    }));
    state.fx = g.fx.slice(-100);
    state.stains = g.stains.slice(-48);
    state.debris = g.debris
      .slice(-72)
      .map(({ p, d, rot, kind, col, mat, age, life }) => ({ p, d, rot, kind, col, mat, age, life }));
    state.destroyed = [];
    g.props.forEach((o, i) => {
      if (o.broken) state.destroyed.push(i);
    });
    state.sounds = events.splice(0, 12);
    events.length = 0;
    if (g.message) {
      state.message = g.message;
      g.message = null;
    }
    return JSON.stringify(state, clean);
  }
  return { target, server, practice, players, restore, space, scale, near, spawnPoint, hazard, bless };
})();
