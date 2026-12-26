// Simulation uses one shared X/Z plane (the second coordinate is called y).
// Changing cameras never replaces a combat object or resets an attack timer.
const pets = [
  {
    name: '墨团',
    type: '墨猫',
    color: '#d72613',
    attr: '爆破',
    basic: '追踪墨弹，炸开成群敌人',
    ult: '烈墨天坠',
    detail: '轰击周围敌人，接连引爆三次墨浪。',
  },
  {
    name: '青岚',
    type: '三尾狐',
    color: '#047d76',
    attr: '控制',
    basic: '连锁雷电，跳跃攻击多个敌人',
    ult: '霜雷天网',
    detail: '雷击周围敌人，使其冻结 4 秒。',
  },
  {
    name: '金翎',
    type: '灵雀',
    color: '#b16a09',
    attr: '续航',
    basic: '扇形飞羽，每 5 次攻击回复生命',
    ult: '金羽归春',
    detail: '回复 38 点生命，获得 5 秒无敌。',
  },
];
const seals = [
  { name: '加法林', icon: '＋', col: '#1a8370', bonus: '生命上限 +25，回复 45 点' },
  { name: '乘方岭', icon: '×', col: '#c5371c', bonus: '劲气伤害提升 30%' },
  { name: '圆周谷', icon: 'π', col: '#8b601f', bonus: '获得一枚环绕墨刃' },
];
const upgrades = [
  ['force', '浓墨', '力', '劲气伤害提升 32%', 7, '武学'],
  ['rapid', '疾攻', '÷', '自动出招速度提升 25%', 6, '武学'],
  ['split', '一分为二', '×', '每轮额外打出一道扇形劲气', 4, '武学'],
  ['pass', '贯穿', '→', '每道劲气可再穿透 2 个敌人', 4, '武学'],
  ['crit', '点睛', '！', '暴击率增加 14%，暴击造成双倍伤害', 5, '武学'],
  ['orbit', '圆周刃', 'π', '增加一枚环绕墨刃，切割近身敌人', 5, '阵法'],
  ['shock', '等差雷', 'ϟ', '每 4 次出招召出一道连锁闪电，升级增加跳跃次数', 4, '阵法'],
  ['bloom', '落墨成花', '✳', '击倒敌人时有 24% 概率引发爆炸', 4, '阵法'],
  ['dash', '折线闪', '∠', '冲刺冷却缩短，沿途伤害提升 70%', 4, '身法'],
  ['speed', '疾书', '↟', '移速提升 13%，吸取范围增加 55', 4, '身法'],
  ['life', '益气', '＋', '生命上限增加 25，立即回复 45 点', 6, '生机'],
  ['guard', '护身符', '◇', '降低受到的伤害，每级减伤 12%', 5, '生机'],
  ['heal', '回春', '√', '每击倒 8 名敌人，回复 5 点生命', 4, '生机'],
  ['paw', '心有灵犀', '心', '灵宠伤害提升 42%，绝技充能加快', 6, '灵契'],
  ['giant', '泼墨', '∞', '劲气宽度增加 35%，射程增加 65', 4, '武学'],
].map(([id, name, mark, info, maxLvl, tag]) => ({ id, name, mark, info, maxLvl, tag }));
const curios = [
  {
    title: '1 + 1 = 3',
    name: '双发',
    text: '多发射一道劲气，这一卷的生命上限减少 18 点。',
    gift: '额外劲气 +1',
    cost: '生命上限 −18',
  },
  {
    title: '10 − 2 = ∞',
    name: '借来的时间',
    text: '灵宠的绝技充能加快一半，敌人也会加快脚步。',
    gift: '充能速度 +50%',
    cost: '敌人速度 +18%',
  },
  {
    title: 'i² = −1',
    name: '墨色反转',
    text: '将守备换成力量。你和灵宠都更强，但被击中时也会更痛。',
    gift: '全部伤害 +30%',
    cost: '承受伤害 +25%',
  },
];
const pairs = [
  { a: 'orbit', b: 'split', name: '双环', text: '额外获得一枚环绕墨刃' },
  { a: 'rapid', b: 'shock', name: '迅雷', text: '连锁雷改为每三次出招触发' },
  { a: 'bloom', b: 'giant', name: '墨海', text: '落墨成花的爆炸范围扩大一倍' },
];
const stat = (k) => G.build[k] || 0;
const heroDamage = () => 18 * (1 + 0.32 * stat('force') + 0.3 * (G.seals[1]?.done ? 1 : 0)) * G.boost;
const petDamage = () => 16 * (1 + 0.42 * stat('paw') + 0.65 * G.tier) * G.boost;
const paired = (i) => stat(pairs[i].a) && stat(pairs[i].b);
const orbitCount = () => stat('orbit') + Number(!!G.seals[2]?.done) + Number(!!paired(0));
function newGame(id, paper = false, realm = preferences.realm || 0, trial = false, scene = null) {
  G = {
    paper,
    realm,
    trial,
    ringouts: 0,
    restoreView: preferences.view,
    seed: scene?.seed ?? (Math.random() * 0xffffffff) >>> 0,
    pet: id,
    level: 1,
    exp: 0,
    need: 5,
    kills: 0,
    round: scene ? scene.round - 1 : 0,
    build: {},
    credits: 0,
    strategy: preferences.strategy || 0,
    secrets: [],
    boost: 1,
    tier: 0,
    time: 0,
    p: {
      x: 0,
      y: 0,
      hp: 100,
      maxhp: 100,
      phase: 0,
      walk: 0,
      face: 1,
      aim: -PI / 2,
      weapon: Arms.preferred(),
      fire: 0.15,
      attacks: 0,
      inv: 0,
      swing: 0,
      cd: 0,
      dash: 0,
      charge: 58,
    },
    buddy: { x: -65, y: 35, fire: 0.6, face: 1, attacks: 0, power: 0 },
    rerolls: 3,
    flash: 0,
    intensity: 0,
    view: 0,
    fp: false,
    yaw: 0,
    tilt: 0,
    slow: 0,
    toast: 0,
    bonus: 0,
  };
  mode = 'play';
  panel = '';
  nextBoard();
  displayMode();
  if (preferences.view && !paper) changeView(true);
  flashScreen();
  updateHUD();
  playSound('quake', 0.74);
}
const RADIUS = 2010;
function nextBoard() {
  const g = G,
    p = g.p;
  if (g.vows?.[0]) p.maxhp += 18;
  Object.assign(p, {
    acro: null,
    airAction: null,
    salute: null,
    relayReady: 0,
    reveal: null,
    linkCD: 0,
    reaction: null,
    form: Martial.fresh(),
    block: Duel.fresh(),
    x: 0,
    y: 0,
    hp: p.maxhp,
    dash: 0,
    dashed: [],
    downed: false,
    inv: 2,
    cd: 0,
    fire: 0.32,
    walk: 0,
    spin: 0,
    spinCD: 0,
    swing: 0,
    swingTime: 0.36,
    pendingSmash: null,
    queueHeavy: null,
    queueSpin: false,
    pendingCut: null,
    tech: null,
    autoLeg: 0,
    legCD: 0,
    queueKick: false,
    handSign: 0,
    lastMove: null,
    heading: -PI / 2,
    watch: 0,
    calm: 0,
    sector: null,
    cloak: p.cloak ?? true,
    mantle: null,
    silk: null,
    hemCD: 0,
    aim: -PI / 2,
  });
  g.relay = g.showcase = null;
  g.craters = [];
  g.vows = [false, false, false];
  g.event = null;
  g.secrets = [];
  g.bonus = 0;
  g.finishTime = 0;
  g.impact = 0;
  g.hitStop = 0;
  if (g.round) g.realm = (g.realm + 1) % 4;
  g.contact = null;
  g.exchange = Clash.stats();
  g.serial = 0;
  g.lock = null;
  g.pull = 0;
  g.high = 0;
  g.framing = 0;
  g.lookAhead = 0;
  g.lockWeight = 0;
  Companions.reset(g);
  Object.assign(g, {
    blast: null,
    flights: [],
    falls: [],
    erasures: [],
    doodleCenter: null,
    round: g.round + 1,
    age: 0,
    spawn: 0.5,
    boss: null,
    bossShot: null,
    foes: [],
    shots: [],
    orbs: [],
    fx: [],
    stains: [],
    items: [],
    land: [],
    bursts: [],
    hazards: [],
    captured: 0,
    here: null,
    won: false,
    ended: false,
    arcs: [],
  });
  const R = randomSeed(g.seed + g.round * 759),
    turn = (R() - 0.5) * 1.13 - PI / 2,
    offset = floor(R() * 3);
  g.seals = seals.map((s, i) => {
    const a = turn + (((i + offset) % 3) * TAU) / 3 + R() * 0.29,
      r = 930 + 330 * R();
    const v = {
      ...s,
      id: i,
      x: r * cos(a),
      y: r * sin(a),
      hold: 0,
      done: false,
      guardian: null,
      awake: false,
    };
    for (let j = 0; j < 10; j++) {
      const b = a + (j - 4.5) * 0.41;
      g.land.push({
        ...at(v, b, 285 + R() * 161),
        kind: [1, 0, 4][i],
        size: 112 + R() * 161,
        flip: R() > 0.5,
      });
    }
    g.land.push({ ...at(v, a, 202), kind: 3, size: 225, flip: false });
    return v;
  });
  g.land = g.land.filter((v, i) => v.kind === 3 || (i % 11 !== 2 && i % 11 !== 7 && i % 11 !== 5));
  for (let j = 0; j < 27; j++) {
    let a = turn + (TAU * j) / 27,
      r = j < 3 ? 400 + R() * 132 : 340 + R() * 1395;
    const v = { x: cos(a) * r, y: sin(a) * r };
    if (g.seals.some((s) => dist(s, v) < 260) || g.items.some((s) => dist(s, v) < 230)) continue;
    g.items.push({ ...v, type: j % 4 === 1 ? 'heal' : j % 4 === 2 ? 'ink' : 'chest', used: false });
  }
  g.items.push({ x: 165, y: -182, type: 'ink', used: false });
  for (let j = 0; j < 3; j++) {
    let v = at(p, turn + PI / 3 + (j * TAU) / 3, 535 + R() * 210);
    g.items = g.items.filter((a) => dist(a, v) > 120);
    g.items.push({ ...v, type: 'mystery', n: (j + offset) % 3, used: false });
  }
  g.land.push(
    { x: -394, y: -195, kind: 0, size: 235, flip: true },
    { x: 375, y: 236, kind: 1, size: 193, flip: false },
    { x: 418, y: -260, kind: 5, size: 153, flip: false },
    { x: 240, y: -512, kind: 4, size: 243, flip: true },
    { x: -310, y: 256, kind: 2, size: 140, flip: false },
  );
  for (let j = 0; j < 390; j++) {
    const v = { x: (R() - 0.5) * 4400, y: (R() - 0.5) * 4400 };
    if (
      hypot(v.x, v.y) < 550 ||
      g.seals.some((s) => dist(s, v) < 230) ||
      g.land.some((s) => dist(s, v) < 123)
    )
      continue;
    const kind = [0, 1, 1, 2, 2, 2, 4, 5][floor(R() * 8)];
    g.land.push({
      ...v,
      kind,
      size: (kind === 2 ? 65 : 112) + R() * (kind === 2 ? 80 : 127),
      flip: R() > 0.5,
    });
  }
  g.bits = [];
  const eq = [
    '1+1=2',
    'x²+y²=r²',
    'eⁱπ = −1',
    '3 × 3 = 9',
    'π ≈ 3.14',
    '10 − 2 = 8',
    '2+2+2=6',
    '√−1 = i',
    '1=1',
    'a² + b²',
    '1+2+3+⋯',
    '10×10=100',
    '∞',
    'i² = −1',
  ];
  for (let i = 0; i < 1150; i++) {
    let j = floor(R() * eq.length);
    g.bits.push({
      x: R() * 4200 - 2100,
      y: R() * 4200 - 2100,
      size: 15 + R() * 19,
      turn: (R() - 0.5) * 0.52,
      kind: i % 10 === 0 ? 'equation' : i % 3 === 0 ? 'grass' : 'dot',
      text: eq[j],
    });
  }
  g.bits.push(
    { x: 42, y: -121, size: 30, turn: -0.12, kind: 'equation', text: '1 + 1 = 2' },
    { x: -193, y: 167, size: 34, turn: 0.07, kind: 'equation', text: 'eⁱπ = −1' },
  );
  for (let i = 0; i < 8; i++)
    spawn(i === 1 ? 'archer' : 'walker', at(p, turn + (i * TAU) / 8, rnd(246, 463)));
  g.land.push(
    { kind: 3, x: -304, y: -427, size: 189, turn: 0.49 },
    { kind: 6, x: 624, y: -106, size: 185, turn: 0.44 },
  );
  Fracture.build(g);
  if (g.trial) {
    g.foes = [];
    g.spawn = Infinity;
    g.items = [];
    g.captured = 3;
    for (const s of g.seals) s.done = true;
    g.build = { force: 1, rapid: 1, guard: 1 };
    p.charge = 100;
    summonBoss();
  }
  g.waypoint = null;
  panel = '';
  clearInput();
  renderPanel();
  if (g.trial) {
    g.lock = g.boss;
    notice(Realms.current().hint, 2.2);
  } else if (g.paper)
    notice((touch ? '轻点' : '点敌人或按 F ') + Arms.moves[p.weapon] + '，把敌人打出白板', 2.9);
  else notice('第 ' + g.round + ' 卷  ·  任选一处封印，进入阵内', 3.3);
}
function spawn(kind, pos, seal = null) {
  const g = G;
  const [hp, speed, r, power] = {
    walker: [29, 66, 17, 10],
    runner: [21, 132, 14, 9],
    archer: [36, 56, 17, 11],
    brute: [106, 43, 26, 17],
    guard: [355, 70, 32, 15],
    boss: [3950, 85, 54, 20],
  }[kind];
  const scale =
    (1 + (g.round - 1) * 0.74) ** 1.26 * (1 + (kind === 'boss' ? g.age * 0.0016 : min(g.age, 240) * 0.0035));
  const f = {
    ...pos,
    kind,
    r,
    maxhp: round(hp * scale * Team.scale(g, kind)),
    speed: speed * rnd(0.91, 1.11) * (1 + min(0.48, g.round * 0.046)),
    power: power * (1 + 0.2 * (g.round - 1)),
    phase: rnd(0, TAU),
    cd: rnd(0.5, 1.7),
    hurt: 0,
    cold: 0,
    cast: 0,
    cycle: 0,
    age: 0,
    knock: 0,
    orbit: 0,
    seal,
  };
  f.uid = ++g.serial;
  f.arm =
    kind === 'guard'
      ? 1
      : kind === 'runner' && f.uid % 3 === 1
        ? 3
        : kind === 'walker' && f.uid % 5 === 0
          ? 2
          : kind === 'brute' && f.uid % 2 === 0
            ? 1
            : 0;
  f.combo = kind === 'runner' ? 0 : floor(f.phase * 3);
  f.hp = f.maxhp;
  g.foes.push(f);
  return f;
}
function closest(o, limit, exclude = [], priority = false) {
  if (
    priority &&
    G.fp &&
    G.lock?.hp > 0 &&
    !G.lock.flying &&
    !G.lock.juggle &&
    !exclude.includes(G.lock) &&
    dist(o, G.lock) < limit
  )
    return G.lock;
  let best = null,
    d = limit;
  for (const f of G.foes) {
    if (f.hp <= 0 || f.flying || f.juggle || exclude.includes(f)) continue;
    let gap = dist(f, o);
    if (priority && G.view > 0.5 && gap > 90 && gap < limit) {
      gap *= 1 + 1.3 * (1 - cos(angle(o, f) - G.yaw + PI / 2));
    }
    if (gap < d) {
      d = gap;
      best = f;
    }
  }
  if (!best && priority && G.view > 0.5) return closest(o, limit, exclude);
  return best;
}
function fx(type, o, duration, options = {}) {
  G.fx.push({ x: o.x, y: o.y, type, life: duration, duration, ...options });
  if (G.fx.length > 520) G.fx.splice(0, 40);
}
function spray(o, col, n = 8, force = 115, z = 28) {
  for (let j = 0; j < n; j++) {
    const a = rnd(0, TAU),
      s = rnd(0.25, 1.45) * force;
    fx(j % 3 ? 'splash' : 'spark', o, rnd(0.24, 0.58), {
      col,
      z,
      vx: cos(a) * s,
      vy: sin(a) * s,
      vz: rnd(30, 195),
      r: rnd(1.5, 5.8),
    });
  }
}
function wave(o, r, col = scarlet, d = 0.45) {
  fx('ring', o, d, { r, col });
}
function pop(o, text, col = scarlet, z = 72, size = 20) {
  fx('number', o, 0.65, { z, col, text, size, x: o.x + rnd(-13, 13) });
}
function punch(v) {
  G.intensity = max(G.intensity, v);
}
function heal(amount) {
  const p = G.p,
    change = min(p.maxhp - p.hp, amount);
  p.hp += change;
  if (change > 0) {
    pop(p, '+' + round(change), jade, 93, 24);
    wave(p, 68, jade);
  }
}
function collectFX(o, col) {
  spray(o, col, 18, 142);
  wave(o, 100, col);
  playSound('ping', 0.64);
}
function deposit(amount) {
  G.exp += amount;
}
function charge(amount) {
  G.p.charge = min(100, G.p.charge + amount * (G.vows[1] ? 1.5 : 1) * (1 + stat('paw') * 0.2));
}
function makeOrb(o, val) {
  G.orbs.push({ ...at(o, rnd(0, TAU), rnd(1, 24)), val, age: 0 });
}
function defeat(f) {
  const g = G,
    p = g.p;
  g.kills++;
  charge(f.kind === 'guard' ? 35 : 3.5);
  spray(f, ink, 9);
  spray(f, scarlet, 3);
  playSound('hit', 0.31, rnd(0.8, 1.25));
  g.stains.push({ x: f.x, y: f.y, size: f.r * 1.17, age: 0, rot: rnd(0, TAU) });
  if (g.stains.length > 140) g.stains.shift();
  if (g.training) return;
  if (f.kind === 'boss') {
    g.won = true;
    g.finishTime = 1.24;
    g.slow = 1.25;
    g.impact = 0.23;
    g.p.inv = 2;
    g.flash = 0;
    for (let i = 0; i < 4; i++) wave(f, 180 + i * 80, i % 2 ? scarlet : ink, 0.32 + 0.12 * i);
    spray(f, scarlet, 73, 387, 98);
    punch(21);
    playSound('quake', 1, 0.75);
    return;
  }
  if (g.kills % 8 === 0) heal(stat('heal') * 5);
  if (g.kills % 12 === 0 && p.hp < p.maxhp - 8) g.items.push({ x: f.x, y: f.y, type: 'heal', used: false });
  const v = f.kind === 'guard' ? 7 : f.kind === 'brute' ? 3 : 1;
  makeOrb(f, v);
  if (stat('bloom') && Math.random() < 0.24 * stat('bloom')) {
    g.bursts.push({
      x: f.x,
      y: f.y,
      in: 0.08,
      r: paired(2) ? 182 : 91,
      dmg: heroDamage() * 0.93,
      col: scarlet,
    });
  }
}
function hurtEnemy(f, amount, knock = 0, from = G.p, crit = false, impulse = 0) {
  if (f.hp <= 0 || f.flying || f.juggle || f.ward > 0) return;
  if (f.kind === 'boss' && Crown.protect(f)) return;
  amount *= G.vows[2] ? 1.3 : 1;
  f.hp -= amount;
  if (f.kind === 'boss') Crown.hit(G, f, amount);
  if (f.kind === 'boss' && !f.enraged && f.hp < f.maxhp * 0.51) {
    f.enraged = true;
    f.cold = 0;
    f.hp = f.maxhp * 0.5;
    f.cycle = 1;
    Crown.morph(G, f);
    notice(Realms.bossName(f) + '  ·  第二式', 2.1);
  }
  if (f.hurt <= 0)
    fx('burst', f, crit ? 0.34 : 0.21, {
      z: f.r * 2.1,
      r: crit ? 54 : 31,
      col: crit ? '#ffac24' : '#ef3911',
    });
  f.hurt = 0.1;
  // Pet slams, debris and dash impacts share the same directional flinch as
  // martial contacts. Preserve the traced strike's joint height when available.
  if (f.reaction?.start !== G.time && (knock || impulse)) {
    f.reaction = {
      start: G.time,
      heading: angle(from, f),
      z: f.r * 2.1,
      sign: f.uid % 2 ? 1 : -1,
      power: clamp(knock / 378, 0.18, 0.75) * (f.kind === 'boss' ? 0.33 : 1),
      kind: impulse > 1400 ? 'rise' : 'hit',
    };
  }
  if (knock && f.kind !== 'boss') {
    f.knock = knock * (f.kind === 'guard' ? 0.26 : 1);
    f.push = angle(from, f);
  }
  pop(f, (crit ? '! ' : '') + round(amount), crit ? '#c3230d' : ink, f.r * 3.8, crit ? 26 : 18);
  spray(f, crit ? scarlet : ink, crit ? 8 : 3);
  if (G.paper && Doodle.knock(f, from, impulse, crit)) return;
  if (f.hp <= 0) {
    if (G.paper) Doodle.erase(f);
    defeat(f);
  }
}
function area(o, r, dmg, col = scarlet) {
  for (const f of G.foes) if (dist(f, o) < r + f.r) hurtEnemy(f, dmg, 117, o);
  wave(o, r, col);
  spray(o, col, 15, 165);
}
function takeHit(val, strike = null, contact = null) {
  const g = G,
    p = g.p;
  if (p.inv > 0 || p.dash > 0 || p.hp <= 0 || g.won) return false;
  let amount = round(val * (g.vows[2] ? 1.25 : 1) * (1 - 0.12 * stat('guard')));
  p.hp = max(0, p.hp - amount);
  p.inv = 0.84;
  p.reaction = {
    start: g.time,
    kind: strike?.kind || 'crush',
    sign: strike?.sign || 1,
    heading: strike?.aim ?? strike?.dir ?? p.heading + PI,
    z: contact?.z ?? p.form.z + 35,
    power: clamp(val / 20, 0.53, 0.93),
  };
  g.flash = 0.4;
  punch(8);
  spray(contact || p, scarlet, 12, 115, contact?.z ?? 28);
  playSound('hit', 0.94, 0.74);
  pop(p, '−' + amount, '#bb190c', 100, 27);
  return true;
}
function launch(o, a, kind, dmg, v = 515, range = 525, opts = {}) {
  G.shots.push({
    pid: G.p.pid,
    x: o.x,
    y: o.y,
    dir: a,
    kind,
    dmg,
    v,
    dist: range,
    age: 0,
    lift: o.form?.z || 0,
    hits: [],
    ...opts,
  });
}
function sparkChain(o, num, dmg, r = 410, focus = null) {
  let chain = [];
  for (let j = 0; j < num; j++) {
    let z =
      j === 0 && focus && focus.hp > 0 && !focus.flying && !focus.juggle && dist(o, focus) < r
        ? focus
        : closest(o, j === 0 ? r : 217, chain);
    if (!z) break;
    fx('bolt', o, 0.32, { to: { x: z.x, y: z.y }, col: '#0fb9b5', z: o.z ?? 45 });
    hurtEnemy(z, dmg, 44, o);
    chain.push(z);
    o = z;
  }
}
function stepCombat(dt) {
  const g = G,
    p = g.p;
  p.fire -= dt;
  p.swing = max(0, p.swing - dt);
  Technique.tick(g, dt);
  if (p.pendingCut?.auto && !Tactics.live(p.pendingCut.target)) p.pendingCut = null;
  if (p.pendingCut && (p.pendingCut.delay -= dt) <= 0) {
    const { target, aim, range, n, width, chain, act } = p.pendingCut;
    p.pendingCut = null;
    let a = act ? act.aim : target.hp > 0 ? angle(p, target) : aim;
    for (let i = 0; i < n; i++) {
      const theta = a + (i % 2 === 0 ? -1 : 1) * Math.ceil(i / 2) * 0.235;
      const piercing = act?.kind === 'thrust';
      const start = at(p, theta, min(act?.kind === 'short' ? 10 : 22, dist(p, target) * 0.43));
      const riposte = act?.kind === 'riposte';
      launch(
        start,
        theta,
        'blade',
        heroDamage() * Arms.force[p.weapon] * (riposte ? (i === 0 ? act.damage : 0.72) : 1),
        piercing || riposte ? 895 : 670,
        range + 70,
        {
          golden: riposte,
          riposte,
          r: (piercing ? 11 : 15) * width,
          pierce: stat('pass') * 2 + Number(piercing) + (riposte ? 2 : 0),
          lift: p.form.z,
          act: i === 0 ? act : null,
          collided: i === 0 ? act?.collided : null,
        },
      );
    }
    if (chain) sparkChain(p, stat('shock') + 2, heroDamage(), range);
    if (!Ink3.enabled) fx('sweep', p, 0.25, { col: scarlet, dir: a, r: 78 * width });
    if (!act) playSound('swish', 0.32, 1.11);
  }
  if (!p.paired && !g.training && !p.airAction && !p.acro && p.fire <= 0 && p.dash <= 0 && !Duel.active(p)) {
    const range = 500 + stat('giant') * 65;
    const scope = Tactics.radius(p);
    let tar = closest(p, scope, [], true);
    if (tar && !Tactics.live(tar))
      tar = closest(
        p,
        scope,
        g.foes.filter((f) => !Tactics.live(f)),
        true,
      );
    if (g.team && tar) tar = Tactics.target(g, tar, scope);
    if (tar && !Crossing.offered(g, p) && !Paired.supporting(g,p)) {
      const a = angle(p, tar);
      p.aim = a;

      p.attacks++;
      const n = stat('split') + 1 + Number(g.vows[0]),
        width = 1 + 0.35 * stat('giant');
      p.fire = (0.47 * Arms.speed[p.weapon]) / (1 + 0.25 * stat('rapid'));
      const act = p.spin <= 0 ? Tactics.attack(g, tar, Technique.choose(g, tar)) : null;
      if (act) {
        if (act.leg) p.fire = max(p.fire, 0.41);
        Technique.commit(p, act, min(act.leg ? 0.434 : 0.391, p.fire * 0.95));
      }
      if (!act?.leg)
        p.pendingCut = {
          auto: true,
          act,
          target: tar,
          aim: a,
          range,
          n,
          width,
          delay: act ? p.swingTime * act.hit : 0,
          chain: stat('shock') && p.attacks % (paired(1) ? 3 : 4) === 0,
        };
    }
  }
  Companions.step(g, dt);
  const n = orbitCount();
  g.arcs = [];
  for (let i = 0; i < n; i++) {
    let a = g.time * 3.6 + (i * TAU) / n,
      o = at(p, a, 98);
    g.arcs.push({ ...o, dir: a });
    for (let f of g.foes)
      if (!f.paired && f.orbit <= 0 && dist(f, o) < 26 + f.r) {
        hurtEnemy(f, heroDamage() * 0.94, 60);
        f.orbit = 0.23;
      }
  }
}
function doDash() {
  if (Net.action('dash')) return;
  if (!playing()) return;
  const p = G.p;
  if (p.airAction || p.acro || p.cd > 0) return;
  Duel.resetHold(p);
  let a = motionVector();
  p.dashDir = a.mag > 0.12 ? atan2(a.y, a.x) : G.view > 0.5 ? G.yaw - PI / 2 : p.aim;
  p.cdMax = 1.95 / (1 + stat('dash') * 0.24);
  p.cd = p.cdMax;
  p.dash = Martial.rollLength;
  if (p.tech) Technique.clear(p);
  if (p.spin > 0) {
    p.form.caught = Quill.spinCurve(Quill.spinOf(p), p.weapon);
    p.spin = 0;
  }
  p.inv = max(0.38, p.inv);
  p.dashed = [];
  playSound('hit', 0.76, 1.37);
  punch(3);
  wave(p, 65, ink, 0.23);
}
function castPet() {
  if (Net.action('ult')) return;
  if (!playing()) return;
  const g = G,
    p = g.p,
    b = g.buddy;
  if (p.charge < 100) {
    notice('绝技充能中  ·  ' + floor(p.charge) + '%', 1.15);
    return;
  }
  p.charge = 0;
  b.power = 1.7;
  Showcase.cast(g, p);
  g.blast = { pet: g.pet, x: p.x, y: p.y, when: g.time, dir: g.view > 0.5 ? g.yaw - PI * 0.5 : p.aim };
  Fracture.impact(p, 425, null, 310, 5);
  p.inv = max(1.24, p.inv);
  g.slow = 0.59;
  g.impact = 0.14;
  const col = pets[g.pet].color,
    dmg = petDamage();
  punch(12);
  playSound('quake', 0.88);

  for (let j = 0; j < 3; j++) fx('ring', p, 0.38 + 0.25 * j, { col, r: 225 + j * 139 });
  if (g.pet === 0) {
    for (let j = 0; j < 3; j++)
      g.bursts.push({
        x: p.x,
        y: p.y,
        in: 0.08 + 0.36 * j,
        r: 325 + j * 86,
        dmg: dmg * 3.36,
        col,
        big: true,
      });
  } else if (g.pet === 1) {
    for (let f of g.foes)
      if (dist(p, f) < 760) {
        f.cold = 4;
        fx('bolt', p, 0.55, { to: { x: f.x, y: f.y }, col, z: 49 });
        hurtEnemy(f, dmg * 5);
      }
    g.hazards = [];
  } else {
    if (g.team) Team.bless(g, 0, 38);
    else heal(38);
    p.inv = max(p.inv, 5);
    area(p, 440, dmg * 3, gold);
  }
  g.shots = g.shots.filter((s) => !s.evil);
  spray(p, col, 48, 390, 62);
}
function movePlayer(dt) {
  const g = G,
    p = g.p;
  p.inv = max(0, p.inv - dt);
  p.cd = max(0, p.cd - dt);
  p.hemCD = max(0, (p.hemCD || 0) - dt);
  p.linkCD = max(0, p.linkCD - dt);
  charge(2 * dt);
  if (Paired.tick(g,p,dt))return;
  if (p.airAction) return Relay.player(g, p, dt);
  if (p.acro) return Acro.tick(g, p, dt);
  let v = motionVector(),
    speed = 221 * (1 + 0.13 * stat('speed'));
  if (
    p.salute &&
    (g.time - p.salute.since > 0.86 ||
      v.mag ||
      g.waypoint ||
      p.tech ||
      p.spin ||
      p.dash ||
      p.form.age >= 0 ||
      Duel.active(p))
  )
    p.salute = null;
  if (v.mag) g.waypoint = null;
  if (g.waypoint) {
    let a = angle(p, g.waypoint);
    if (dist(p, g.waypoint) < 12) g.waypoint = null;
    else v = { x: cos(a), y: sin(a), mag: 1 };
  }
  v = Martial.tick(g, dt, v);
  if (Duel.active(p)) speed *= 0.44;
  if (p.tech?.leg && p.tech.kind !== 'flying') {
    const w = Technique.state(p)?.weight || 0;
    v = { x: v.x * (1 - w), y: v.y * (1 - w), mag: v.mag * (1 - w) };
  }
  if (p.dash > 0) {
    const travel = Martial.distance(p, dt);
    p.dash = max(0, p.dash - dt);
    if (abs(cos(p.dashDir)) > 0.04) p.face = Math.sign(cos(p.dashDir));
    p.x += cos(p.dashDir) * travel;
    p.y += sin(p.dashDir) * travel;
    if (g.time - (p.lastAfter || 0) > 0.056) {
      p.lastAfter = g.time;
      fx('ghost', p, 0.173, {
        face: p.face,
        phase: p.phase,
        form: { ...p.form },
        z: p.form.z,
        dir: p.dashDir,
      });
    }
    spray(p, scarlet, 2, 60, 18);
    for (const f of g.foes)
      if (p.form.z < 39 && !f.flying && !f.juggle && !p.dashed.includes(f) && dist(p, f) < 55 + f.r) {
        p.dashed.push(f);
        hurtEnemy(f, heroDamage() * 1.8 * (1 + 0.7 * stat('dash')), 205, p, false, 1510);
      }
  } else {
    p.x += v.x * speed * dt;
    p.y += v.y * speed * dt;
    if (p.spin <= 0 && abs(v.x) > 0.1 && p.swing < 0.14) p.face = Math.sign(v.x);
  }
  p.x = clamp(p.x, -RADIUS, RADIUS);
  p.y = clamp(p.y, -RADIUS, RADIUS);
  p.walk = mix(p.walk, v.mag, min(1, dt * 13));
  if (v.mag > 0.01) p.strideDir = atan2(v.y, v.x);
  Tactics.lookout(g, p, dt);
  const toward =
    p.spin > 0
      ? p.lockHeading
      : p.dash > 0
        ? p.dashDir
        : Duel.active(p)
          ? p.block.dir
          : p.sector != null && p.watch > 0.04 && p.calm > 0.12 && p.walk < 0.19
            ? p.sector
            : g.lock && p.swing <= 0.035
              ? angle(p, g.lock)
              : p.swing > 0.035
                ? p.aim
                : p.walk > 0.22
                  ? (p.strideDir ?? p.aim)
                  : p.aim;
  p.heading ??= toward;
  if (!p.tech) p.heading += wrap(toward - p.heading) * (1 - Math.exp(-dt * 18));
  p.phase += dt * (2.4 + p.walk * 12);
  if (p.form.z < 3 && p.walk > 0.43 && g.time - (p.trail || 0) > 0.087) {
    p.trail = g.time;
    fx('step', p, 0.56, { col: ink, r: 7 });
  }
}

function seekGoal() {
  const g = G,
    targets = g.boss ? [g.boss] : g.seals.filter((s) => !s.done);
  return targets.sort((a, b) => dist(a, g.p) - dist(b, g.p))[0];
}
function summonBoss() {
  const g = G,
    p = g.p;
  let a = angle(p, { x: 0, y: 0 });
  g.boss = spawn('boss', at(p, a, 415));
  Realms.boss(g.boss, g);
  Crown.enter(g, g.boss);
  wave(g.boss, 195, ink, 1);
  spray(g.boss, scarlet, 38, 296);
  punch(10);
  g.waypoint = null;
  notice(Realms.bossName(g.boss) + '  ·  现身', 3);
  playSound('quake', 1, 0.83);
}
function zoneStep(dt) {
  const g = G;
  let p = g.p;
  g.here = null;
  for (const s of g.seals) {
    if (s.done) continue;
    if (g.team) p = Team.near(g, s);
    const d = dist(s, p);
    if (d < 165) {
      g.here = s;
      s.hold = min(6, s.hold + dt);
      if (!s.awake) {
        s.awake = true;
        s.guardian = spawn('guard', at(s, angle(p, s), 92), s);
        for (let j = 0; j < 5; j++) spawn(j < 3 ? 'walker' : 'runner', at(s, (TAU * j) / 5, 245));
        wave(s, 178, s.col, 0.72);
        playSound('quake', 0.58);
        notice('留在圈内  ·  击败守卫', 2.2);
      }
      if (s.hold >= 6 && s.guardian.hp <= 0) {
        s.done = true;
        g.captured++;
        g.here = null;
        g.bonus++;
        if (g.team) Team.bless(g, s.id === 0 ? 25 : 0, s.id === 0 ? 45 : 16);
        else if (s.id === 0) {
          p.maxhp += 25;
          heal(45);
        } else heal(16);
        spray(s, s.col, 36, 270);
        wave(s, 250, s.col, 0.72);
        punch(7);
        charge(25);
        playSound('ping', 0.96);
        notice(s.name + '  ·  ' + s.bonus, 2.9);
        if (g.captured === 3) summonBoss();
      }
    }
  }
  for (let v of g.items) {
    if (v.used) continue;
    if (g.team) p = Team.near(g, v);
    if (dist(p, v) > 52) continue;
    if (v.type === 'heal' && p.hp >= p.maxhp) continue;
    v.used = true;
    if (v.type === 'mystery') {
      if (g.team) g.bonus++;
      else g.secrets.push(v.n);
      collectFX(v, scarlet);
    }
    if (v.type === 'ink') {
      collectFX(v, gold);
      deposit(3);
      charge(15);
    }
    if (v.type === 'chest') {
      collectFX(v, gold);
      g.bonus++;
      g.rerolls++;
    }
    if (v.type === 'heal') {
      collectFX(v, jade);
      heal(26);
    }
  }
  for (const o of g.orbs) {
    o.age += dt;
    if (g.team) p = Team.near(g, o);
    let d = dist(o, p);
    if (d < 156 + stat('speed') * 55 || o.age > 12 || o.val > 5) o.magnet = true;
    if (o.magnet) {
      const amt = min(1, (dt * (540 + 200 / (d / 85 + 1))) / max(d, 1));
      o.x = mix(o.x, p.x, amt);
      o.y = mix(o.y, p.y, amt);
      if (d < 22) {
        deposit(o.val);
        o.used = true;
        playSound('ping', 0.17, 1.32);
      }
    }
  }
  g.orbs = g.orbs.filter((o) => !o.used);
}
function danger(pos, r, delay, power) {
  G.hazards.push({ x: pos.x, y: pos.y, r, time: delay, full: delay, power });
}
function enemyVolley(f, angle, count, spread, speed) {
  for (let j = 0; j < count; j++) {
    const a = angle + (j - (count - 1) / 2) * spread;
    launch(at(f, a, f.r * 0.7), a, f.kind === 'archer' ? 'arrow' : 'evil', f.power, speed, 890, {
      evil: true,
      owner: f,
      r: 8,
    });
  }
  if (dist(G.p, f) < 500) playSound('swish', 0.28, 0.64);
}
function monsterAI(dt) {
  const g = G;
  let p = g.p;
  g.spawn -= dt;
  if (g.spawn <= 0 && g.foes.length < 73) {
    if (g.team) p = Team.spawnPoint(g);
    const n = 1 + floor(min(3, g.age / 53 + Math.random() * 0.94 + (g.round - 1) * 0.3));
    for (let i = 0; i < n; i++) {
      let a = rnd(-PI, PI);
      if (g.view > 0.55 && Math.random() < 0.55) a = g.yaw - PI / 2 + rnd(-1.04, 1.04);
      const pos = at(p, a, rnd(605, 779)),
        q = Math.random();
      if (abs(pos.x) > RADIUS + 120 || abs(pos.y) > RADIUS + 120) continue;
      let kind =
        q < 0.12 && g.age > 17
          ? 'brute'
          : q < 0.26 && g.age > 5
            ? 'archer'
            : q < 0.45 && g.age > 8
              ? 'runner'
              : 'walker';
      spawn(kind, pos);
    }
    g.spawn =
      (max(0.39, 0.96 - g.age * 0.004 - (g.round - 1) * 0.074) * (g.boss ? 1.5 : 1)) /
      (1 + 0.36 * ((g.team?.length || 1) - 1));
  }
  for (let i = 0; i < g.foes.length; i++) {
    let f = g.foes[i];
    if (f.hp <= 0 || f.flying || f.juggle || f.bind || f.rite || f.crack) continue;
    if (g.team) {
      // Don't turn a committed attack toward a bystander on target loss.
      const previous = g.team.find((s) => s.id === f.pursuit && s.p.hp > 0)?.p;
      if (!previous && f.pursuit) {
        f.art = f.follow = f.returnMove = f.defense = null;
        f.cast = 0;
        f.breath = 0.21;
      }
      p = Team.near(g, f);
      if (previous && p !== previous && (f.art || f.defense || f.cast || dist(f, previous) < dist(f, p) + 16))
        p = Team.near(g, f, previous.pid);
      f.pursuit = p.pid;
    }
    let d = dist(f, p),
      a = angle(f, p),
      isBoss = f.kind === 'boss',
      elite = isBoss || f.kind === 'guard';
    f.age += dt;
    f.hurt -= dt;
    f.cold -= dt;
    f.orbit -= dt;
    if(f.paired)continue;
    if (f.cold > 0) continue;
    if (d > 1390 && !elite) {
      f.hp = 0;
      continue;
    }
    f.cd -= dt;
    f.phase += dt * (f.speed * 0.135);
    let speed = f.speed * (g.vows[1] ? 1.18 : 1);
    if (f.ward > 0) {
      f.ward -= dt;
      continue;
    }
    if (f.knock > 0) {
      f.x += cos(f.push) * f.knock * dt;
      f.y += sin(f.push) * f.knock * dt;
      f.knock *= Math.exp(-11 * dt);
    }
    for (let j = 0; j < i; j++) {
      const q = g.foes[j],
        dx = f.x - q.x,
        dy = f.y - q.y,
        r = (f.r + q.r) * 0.94;
      if (abs(dx) > r || abs(dy) > r || q.hp <= 0 || q.flying || q.juggle || q.bind) continue;
      const gap = hypot(dx, dy);
      if (gap < r) {
        const planted = (o) => o.kind === 'boss' || (o.art && abs(o.art.wind - o.art.t) < 0.18);
        const weight = planted(f) === planted(q) ? 0.5 : planted(f) ? 0.12 : 0.88;
        const step = (r - gap) * min(1, dt * 35);
        const sx = (gap ? dx / gap : cos(f.uid)) * step,
          sy = (gap ? dy / gap : sin(f.uid)) * step;
        f.x += sx * weight;
        f.y += sy * weight;
        q.x -= sx * (1 - weight);
        q.y -= sy * (1 - weight);
      }
    }
    d = dist(f, p);
    a = angle(f, p);
    if (f.felled == null || g.time - f.felled > 0.81) f.heading = a;
    if (isBoss && f.cd <= 0 && !f.art && !f.defense && d < 760 && !g.relay && !(f.stun > 0)) {
      Crown.cast(g, f, p);
      continue;
    }
    if (Duel.enemy(g, f, dt, d, a)) continue;
    if (f.kind === 'archer') {
      if (d < 344) speed = d < 196 ? -38 : 0;
      if (d < 496 && f.cd < 0.62) {
        speed = 0;
        if (!f.cast) {
          f.cast = 0.62;
          f.aim = a;
        }
        if (f.cd <= 0) {
          enemyVolley(f, f.aim, 1, 0, 288);
          f.cd = 2.6;
          f.cast = 0;
        }
      } else f.cast = 0;
    }
    if (!g.training && elite && d < (isBoss ? 737 : 420)) {
      if (!isBoss && f.cd <= 0) {
        f.cycle++;
        f.strike = g.time;
        f.cd = 2.4;
        if (f.cycle % 2) danger(p, 82, 0.96, f.power);
        else enemyVolley(f, a, 3, 0.31, 255);
      }
      if (d < (isBoss ? (f.variant ? 84 : 232) : 88))
        speed *= isBoss ? (d < (f.variant ? 66 : 168) ? -0.73 : 0.1) : 0.36;
    }
    if (d < f.r + 13 && speed > 0) speed = -max(4, (f.r + 13 - d) * 4);
    f.x += cos(a) * speed * dt;
    f.y += sin(a) * speed * dt;
    f.walk = clamp(abs(speed) / f.speed);
    if (!g.training && f.kind === 'guard' && dist(f, f.seal) > 152) {
      const locked = at(f.seal, angle(f.seal, f), 152);
      f.x = locked.x;
      f.y = locked.y;
    }
  }
}
function projectiles(dt) {
  const g = G;
  let p = g.p;
  for (let s of g.shots) {
    if (s.dist <= 0) continue;
    if (s.target && s.target.hp > 0) s.dir += wrap(angle(s, s.target) - s.dir) * min(1, dt * 9);
    s.age += dt;
    let n = s.v * dt;
    s.x += cos(s.dir) * n;
    s.y += sin(s.dir) * n;
    s.dist -= n;
    if (g.team && !s.evil) p = Team.near(g, s, s.pid);
    if (s.lift && s.age < 0.21) s.liftNow = s.lift * (1 - smooth(0, 0.21, s.age));
    else s.liftNow = 0;
    if (s.liftNow < 35)
      Fracture.impact(s, s.r || 7, s.dir, s.smash ? 352 : s.evil ? 108 : 172, s.smash ? 4 : 1, s);
    if (s.evil) {
      // A leaping player can clear the arrow without shielding a grounded ally.
      let hit = null,
        id;
      if (g.team) {
        for (const seat of g.team) {
          const contact = Clash.missile(seat.p, s, n);
          if (contact && (!hit || contact.u < hit.u)) {
            hit = contact;
            id = seat.id;
          }
        }
        if (hit) p = Team.near(g, s, id);
      } else hit = Clash.missile(p, s, n);
      if (hit) {
        if (!Duel.defend(s.owner, s, s.dmg, hit.point)) takeHit(s.dmg, s, hit.point);
        if (s.evil) s.dist = -1;
      }
      continue;
    }
    for (let f of g.foes) {
      if (
        f.hp <= 0 ||
        f.flying ||
        f.juggle ||
        s.hits.includes(f) ||
        s.act?.hits.includes(f) ||
        dist(s, f) > f.r + s.r
      )
        continue;
      if (
        s.kind === 'blade' &&
        Clash.intercept(f, p, s.act, { x: s.x, y: s.y, z: 34 + (s.liftNow || 0) }, s)
      ) {
        s.hits.push(f);
        if (f.defense?.kind === 'slip') continue;
        s.dist = -1;
        break;
      }
      if (s.kind === 'flame') {
        area(s, 84 + g.tier * 22, s.dmg, scarlet);
        s.dist = -1;
        break;
      }
      const crit = Math.random() < 0.06 + stat('crit') * 0.14;
      if (s.act) {
        Technique.impact(s.act, f, s.dir, 1.89 * f.r, dist(f, p) > 102);
        s.act.hits.push(f);
      }
      hurtEnemy(
        f,
        s.dmg * (crit ? 2 : 1),
        s.riposte ? 305 : s.smash ? 229 : crit ? 180 : 60,
        p,
        crit,
        s.riposte ? 1820 : s.smash ? 1750 : s.returned ? 1490 : 0,
      );
      s.hits.push(f);
      if (crit) punch(2.5);
      if (s.hits.length > s.pierce) {
        s.dist = -1;
        break;
      }
    }
  }
  g.shots = g.shots.filter((s) => s.dist > 0);
  for (let h of g.hazards) {
    h.time -= dt;
    if (h.time <= 0) {
      Fracture.impact(h, h.r, null, 225, 4);
      if (g.team) Team.hazard(g, h);
      else if (p.form.z < 21 && dist(p, h) < h.r + 3) takeHit(h.power);
      spray(h, scarlet, 15, 183, 1);
      wave(h, h.r, ink, 0.32);
      punch(3);
      playSound('hit', 0.4, 0.67);
    }
  }
  g.hazards = g.hazards.filter((h) => h.time > 0);
  for (const h of g.bursts) {
    h.in -= dt;
    if (h.in <= 0) {
      area(h, h.r, h.dmg, h.col);
      if (h.big) {
        punch(12);
        playSound('quake', 0.48, 1.35);
        fx('column', h, 0.4, { col: h.col, z: 280 });
      }
    }
  }
  g.bursts = g.bursts.filter((h) => h.in > 0);
}
const plans = [
  {
    name: '均衡',
    list: [
      'rapid',
      'force',
      'split',
      'crit',
      'orbit',
      'paw',
      'life',
      'bloom',
      'guard',
      'heal',
      'shock',
      'pass',
      'giant',
      'dash',
      'speed',
    ],
  },
  {
    name: '强攻',
    list: [
      'split',
      'rapid',
      'force',
      'pass',
      'shock',
      'bloom',
      'giant',
      'crit',
      'orbit',
      'speed',
      'paw',
      'heal',
      'dash',
      'guard',
      'life',
    ],
  },
  {
    name: '灵契',
    list: [
      'paw',
      'orbit',
      'guard',
      'heal',
      'life',
      'rapid',
      'split',
      'force',
      'crit',
      'speed',
      'bloom',
      'shock',
      'giant',
      'pass',
      'dash',
    ],
  },
  { name: '手选', list: [] },
];
// Picking up a reward never touches the input state, active panel or camera.
function grantSkill(bonus) {
  G.credits++;
  if (G.strategy !== 3) resolveCredits(bonus);
  else playSound('ping', 0.4);
}
function resolveCredits(bonus = false) {
  const rank = plans[G.strategy].list;
  while (G.credits > 0 && G.strategy !== 3) {
    if (!G.offer?.length && !deal(bonus)) continue;
    const best = G.offer.reduce((a, b) => (rank.indexOf(a.id) < rank.indexOf(b.id) ? a : b));
    learn(G.offer.indexOf(best), true);
  }
}
function offer(isBonus = false) {
  if (!G.credits) return;
  if (G.offer?.length || deal(isBonus)) openPanel('upgrade');
  else if (panel) renderPanel();
}
function deal(isBonus = false) {
  const pool = upgrades.filter((u) => stat(u.id) < u.maxLvl);
  const list = [];
  while (pool.length && list.length < 3) list.push(pool.splice(floor(rnd(0, pool.length)), 1)[0]);
  if (!list.length) {
    if (G.team) Team.bless(G, 8, 25);
    else {
      G.p.maxhp += 8;
      heal(25);
    }
    G.boost *= 1.045;
    notice('全武学精通  ·  生命与伤害提升');
    G.credits = max(0, G.credits - 1);
    G.offer = null;
    return false;
  }
  G.offer = list;
  G.reward = isBonus;
  return true;
}
function learn(i, auto = false) {
  if ((!auto && panel !== 'upgrade') || !G.offer?.[i] || G.credits <= 0) return;
  G.credits--;
  const item = G.offer[i];
  const combo = pairs.find(
    (pair) =>
      !stat(item.id) && ((pair.a === item.id && stat(pair.b)) || (pair.b === item.id && stat(pair.a))),
  );
  G.build[item.id] = stat(item.id) + 1;
  if (combo) {
    notice('合式「' + combo.name + '」  ·  ' + combo.text, 3);
    punch(4);
    charge(35);
  }
  if (item.id === 'life') {
    if (G.team) Team.bless(G, 25, 45);
    else {
      G.p.maxhp += 25;
      heal(45);
    }
  }
  G.p.inv = max(0.63, G.p.inv);
  G.offer = null;
  playSound('ping', auto ? 0.42 : 0.76);
  wave(G.p, auto ? 52 : 150, gold, auto ? 0.34 : 0.6);
  if (!auto) {
    if (G.credits) offer();
    else closePanel();
  }
}
function finish(won) {
  let g = G;
  if (g.ended) return;
  g.ended = true;
  g.won = won;
  preferences.record = max(preferences.record, g.kills);
  preferences.loops = max(preferences.loops, g.round - 1 + Number(won));
  preferences.bond[g.pet] += g.kills - (g.lastKills || 0);
  g.lastKills = g.kills;
  save();
  playSound(won ? 'ping' : 'quake', 0.9, won ? 1 : 0.74);
  openPanel(won ? 'win' : 'lose');
}
function simulate(dt) {
  const g = G;
  g.time += dt;
  Paired.sweep(g);
  g.age += dt;
  g.intensity *= Math.exp(-14 * dt);
  g.flash = max(0, g.flash - dt);
  g.toast = max(0, g.toast - dt);
  g.impact = max(0, g.impact - dt);
  for (const e of g.fx) e.life -= dt;
  g.fx = g.fx.filter((e) => e.life > 0);
  for (const e of g.stains) e.age += dt;
  if (g.won) {
    Fracture.settle(g, dt);
    g.finishTime -= dt * 2.38;
    if (g.finishTime <= 0 || g.slow <= 0) finish(true);
    return;
  }
  Silk.step(g, dt);
  BossBind.step(g, dt);
  Relay.step(g, dt);
  Crown.step(g, dt);
  if (g.won) return;
  if (g.team) Team.players(g, dt);
  else {
    Arms.tick(g.p, dt);
    Duel.tick(g, dt);
    Quill.tick(g, dt);
    movePlayer(dt);
    Fracture.step(g, dt);
    if (g.paper || g.flights.length || g.falls.length || g.erasures.length) Doodle.tick(g, dt);
    Clash.separate(g, g.p);
    stepCombat(dt);
  }
  monsterAI(dt);
  if (g.team) Team.space(g);
  else Clash.separate(g, g.p);
  projectiles(dt);
  if (g.training?.duo) Team.restore(g);
  if (g.training) Duel.spar(g);
  else zoneStep(dt);
  if (g.team) Team.restore(g);
  g.foes = g.foes.filter((f) => f.hp > 0);
  if (g.training) return;
  if (g.won) return;
  if (g.p.hp <= 0) {
    finish(false);
    return;
  }
  if (g.buddy.power > 0.45) return;
  if (g.bonus > 0) {
    g.bonus--;
    grantSkill(true);
    return;
  }
  if (g.exp >= g.need) {
    g.exp -= g.need;
    g.level++;
    g.need = min(54, round(4 + g.level * 2.12));
    if (g.level === 4 || g.level === 7) {
      g.tier++;
      charge(100);
      spray(g.buddy, pets[g.pet].color, 25, 220);
      notice(pets[g.pet].name + '  ·  灵宠进化至 ' + (g.tier + 1) + ' 阶', 3);
    }
    grantSkill(false);
  }
}
