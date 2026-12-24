// Host controls, independent sectors, dynamic cloth contacts, reflection, cooldown.
'use strict';
const { engine } = require('../lan.cjs');
const assert = require('node:assert/strict');
const vm = require('node:vm');
function create(n, id = 0) {
  const { api, ctx } = engine();
  const run = (code) => vm.runInContext(code, ctx);
  run('Math.random=randomSeed(155)');
  for (let i = 0; i < n; i++) api.join({ weapon: (i + id) % 4, pet: i % 3, realm: 0 });
  run('G.foes=[];G.spawn=Infinity;G.props=[];G.shots=[];for(const s of G.team){s.buddy.fire=99;s.p.fire=0}');
  const step = (frames = 1) => {
    for (let i = 0; i < frames; i++) api.step(1 / 60);
  };
  return { api, run, step, g: run('G') };
}
for (let n = 1; n <= 4; n++) {
  const { api, g, run, step } = create(n);
  step(150);
  for (const { p } of g.team) {
    assert.ok(p.watch > 0.99 && !p.tech && !p.attacks && !p.block.held && !p.pendingCut);
    assert.ok(Math.cos(p.heading - p.sector) > 0.9999);
    for (const { p: q } of g.team) if (p !== q) assert.ok(Math.cos(q.heading - p.heading) < 0.0001);
  }
  assert.ok(JSON.parse(api.snapshot()).party.every((s) => s.p.watch > 0.99));
  run("spawn('walker',at(G.p,0,96))");
  step(4);
  assert.ok(g.p.tech || g.p.attacks);
  console.log(n, 'players cover separate sectors and resume on approach');
}
for (let w = 0; w < 4; w++) {
  const { api, g, run, step } = create(1, w);
  const p = g.p;
  const send = (key) => {
    api.input(1, { key });
    step();
  };
  const old = p.cloak;
  send('robe');
  assert.equal(p.cloak, !old);
  const near = run("spawn('walker',at(G.p,0,95))"),
    far = run("spawn('walker',at(G.p,Math.PI,168))");
  for (const f of [near, far]) Object.assign(f, { hp: 9999, stun: 99, speed: 0, cd: 99 });
  send('mantle');
  assert.ok(p.cloak && p.mantle && p.airAction.cloth);
  assert.ok(JSON.parse(api.snapshot()).party[0].p.mantle);
  const side = p.mantle.side;
  const shot = run(
    "(()=>{const [x,h,y]=Cloak.hem(G.p,.32)[9];launch({x,y},0,'arrow',9,0,880,{r:5,evil:true});return G.shots.at(-1)})()",
  );
  const control = run(
    "(()=>{launch(at(G.p,1,170),0,'arrow',9,0,880,{r:5,evil:true});return G.shots.at(-1)})()",
  );
  step(47);
  assert.ok(near.hp < 9999, 'near miss ' + w);
  assert.equal(far.hp, 9999);
  assert.ok(shot.returned && !shot.evil && shot.pid === 1 && control.evil);
  step(12);
  assert.ok(!p.mantle && !p.airAction);
  send('mantle');
  assert.ok(!p.mantle);
  run('G.foes=[];G.shots=[]');
  step(210);
  send('mantle');
  assert.equal(p.mantle.side, -side);
  console.log('weapon', w, 'near damage', 9999 - near.hp, 'far spared, reflected, reverse spin');
}
