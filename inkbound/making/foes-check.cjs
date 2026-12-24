// Exercise real host combat without the rendering clock or a network port.
const { engine } = require('../lan.cjs');
const { runInContext } = require('node:vm');
const assert = require('node:assert/strict');
const { api, ctx } = engine();
api.join();
api.join();
ctx.check = assert.ok;
runInContext(
  `(() => {
  Math.random = randomSeed(257);
  const g = G, p = g.team[0].p, q = g.team[1].p;
  const dt = 1 / 60;
  function reset() {
    for (const h of [p, q]) {
      Object.assign(h, { x: 0, y: 0, hp: 100, inv: 0, heading: -PI / 2, acro: null,
        block: Duel.fresh(), form: Martial.fresh(), tech: null, reaction: null });
    }
    q.x = 900;
    g.foes = [];
    g.shots = [];
    g.hazards = [];
    g.props = [];
    g.training = null;
    g.spawn = Infinity;
    g.time = 0;
    Team.restore(g);
  }
  function foe(kind, arm, combo, d = 60) {
    const pos = { x: 0, y: -d };
    const f = spawn(kind, pos, pos);
    Object.assign(f, { arm, combo, age: 1, cd: 50, pursuit: 1 });
    return f;
  }
  const tests = [
    ['walker',0,0], ['walker',0,1], ['walker',0,2], ['runner',0,0],
    ['runner',3,0], ['walker',2,0], ['brute',0,0], ['brute',0,1],
    ['guard',1,0], ['boss',0,0], ['boss',0,1], ['boss',0,2], ['boss',0,3],
  ];
  function first(f, before) {
    for (let i = 0; i < 180; i++) {
      const a = f.art;
      g.time += dt;
      if (a && a.wind - a.t < 0.13) before?.(a);
      Duel.tick(g, dt);
      Clash.separate(g, p);
      monsterAI(dt);
      if (a?.sent) return a;
    }
    throw Error('No move for ' + f.kind);
  }
  const rows = {};
  for (const test of tests) for (const d of [38, 81]) {
    const row = [];
    for (let variant = 0; variant < 4; variant++) {
      reset();
      const f = foe(...test, d);
      const a = first(f, (a) => {
        if (variant === 1 && !p.block.held) Duel.press();
        if (variant === 2 && a.mark) p.x = 53;
        if (variant === 3) Object.assign(p.form, { air: 1, z: 73 });
      });
      const msg = [test,d,variant,a.kind].join('/');
      if (!variant) {
        check(p.hp < 100 && p.reaction?.kind === a.kind && a.touch, 'no hit ' + msg);
        check(Technique.stagger(p)?.pulse > 0, 'no recoil ' + msg);
        row.push(Math.round(dist(f,p)), Math.round(f.lastContact.z));
      } else if (variant === 1) {
        check(p.block.parries === 1 && p.hp === 100 && a.touch, 'no parry ' + msg);
        row.push(Math.round(f.lastContact.z));
      } else check(!a.touch && p.hp === 100, 'false hit ' + msg);
    }
    rows[test.join('/') + '/' + d] = row;
  }
  reset();
  const trio = [0, 1, 2].map(i => {
    const f = foe('walker',0,0);
    Object.assign(f, at(p, i * TAU / 3, 44));
    return f;
  });
  monsterAI(dt);
  check(trio.filter(f => f.art).length === 1, 'same-frame jab pile-up');
  const locked = trio.find(f => f.art);
  q.x = 18;
  monsterAI(dt);
  check(locked.pursuit === 1, 'mid-strike retarget');
  p.hp = 0;
  monsterAI(dt);
  check(!locked.art && locked.pursuit === 2 && q.hp === 100, 'redirected hit');

  reset();
  const flipFoe = foe('walker',0,0,45);
  const feint = first(flipFoe, () => {
    if (!p.acro) Acro.flip();
    Acro.tick(g, p, dt);
  });
  check(!feint.touch && p.hp === 100 && p.acro.evaded, 'flip not recognised');
  reset();
  const touching = foe('walker',0,0,0);
  p.acro = { kind: 'base', t: 0.22 };
  Clash.separate(g,p);
  check(!p.x && !p.y && dist(p,touching) > 25, 'support displaced');
  reset();
  Object.assign(p.form, { z: 60, air: 1 });
  q.x = 0; q.y = 20;
  launch({x:0,y:-30}, PI/2, 'arrow', 10, 600, 100, {evil:true,r:8});
  // A single coarse update crosses both players. Only the grounded one is struck.
  projectiles(0.11);
  check(p.hp === 100 && q.hp === 90, 'arrow hit wrong player');
  const r = { start:g.time, kind:'jab', z:39, power:.8 };
  q.reaction = {...r,heading:q.heading};
  const rear = Technique.stagger(q);
  q.reaction.heading += PI;
  check(rear.lean * Technique.stagger(q).lean < 0, 'directional recoil');
  console.log('Passed',Object.keys(rows).length * 4,'hit/parry/step/jump cases, lanes, target loss, flip, support, arrow, recoil');
})()`,
  ctx,
);
assert.ok(JSON.parse(api.snapshot()).party.length === 2);
