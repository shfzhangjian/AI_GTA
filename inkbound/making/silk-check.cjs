// Exercise the host at 60 Hz, using normal player inputs. The harness
// positions one armed sparring partner, then only observes the exchange.
const { engine } = require('../lan.cjs'),
  { runInContext } = require('node:vm');
const assert = require('node:assert/strict');
const { ctx, api } = engine();
const run = (code) => runInContext(code, ctx);
const sim = run(`(()=>{
const {D,blend}=Ink3;
function arrange(arm,kind,dir,dist,stance){
  G.foes=[]; G.props=[];G.spawn=Infinity;G.shots=[];
  const p=G.p; Object.assign(p,{x:0,y:0,aim:dir,heading:dir,fire:20,inv:0,hp:150});
  for(const s of G.team){s.buddy.fire=Infinity;s.p.fire=20;}
  const f=spawn(kind,at(p,dir,dist));Object.assign(f,{age:1,combo:0,arm,heading:dir+PI,hp:555,maxhp:555,readCD:10,breath:stance?10:0});
  return {f,p,g:G};
}
function measure(f,p){
 const s=p.silk,pose=Snared.pose(f),[a,b]=Snared.shaft(f,pose);
 const q=Clash.nearest(s.anchor,s.anchor,a,b);
 const enemy=Clash.body(f,p,pose);
 const own=Clash.hurtboxes(p);
 function depth(l,bodies){
   return Math.min(...bodies.map(([x,y,r])=>Clash.nearest(l[0],l[1],x,y).gap-r-l[2]));
 }
 const w=Silk.striker(p,s.motion,'weapon');
 const theirs=[a,b,2.1*Clash.scale(f)];
 return {d:q.gap,enemy:depth(w,enemy),hero:depth(theirs,own),shaft:depth(w,own),bodies:Math.min(...own.map(v=>depth(v,enemy))),span:hypot(...D([p.x,40,p.y],s.anchor))};
}
return {arrange,measure,seed:n=>Math.random=randomSeed(n)};
})()`);

function one(weapon, arm, kind, dir, spin = false, delay = 0.242, order = ['block', 'kick', 'strike']) {
  sim.seed(334);
  api.join({ weapon, pet: 0, realm: 0 });
  const dist = kind === 'guard' ? 124 : arm === 3 ? 49 : arm === 1 ? 69 : 83;
  const { g, p, f } = sim.arrange(arm, kind, dir, dist, spin);
  const inputs = order.slice(),
    kinds = [],
    hits = [],
    stats = { enemy: 999, hero: 999, shaft: 999, bodies: 999, span: 0, d: 0 };
  let caught,
    launched,
    landed,
    sent = false,
    bad = {};
  for (let i = 0; i < 460; i++) {
    const send = (key) => api.input(1, { key, lock: f.uid });
    if (!sent && (spin || (f.art && f.art.wind - f.art.t <= delay))) {
      send('mantle');
      sent = true;
    }
    if (p.silk && kinds.at(-1) !== p.silk.kind) {
      kinds.push(p.silk.kind);
      if (p.silk.kind === 'catch') caught = i;
      if (!['parry', 'throw'].includes(p.silk.kind) && inputs.length) send(inputs.shift());
    }
    api.step(1 / 60);
    if (p.silk?.last && !hits.includes(p.silk.last.kind)) hits.push(p.silk.last.kind);
    if (f.snare && p.silk?.motion && p.silk.t >= 0.025) {
      const q = sim.measure(f, p);
      for (const k in stats) {
        if (k === 'd' || k === 'span' ? q[k] > stats[k] : q[k] < stats[k]) {
          stats[k] = q[k];
          bad[k] = p.silk.kind + '-' + p.silk.t.toFixed(3);
        }
      }
    }
    if (f.toss && !launched) {
      launched = i;
    }
    if (f.toss?.landed && !landed) landed = i;
    if (landed && !f.toss) break;
    if (!caught && i > 120) break;
    if (i % 8 === 0) JSON.parse(api.snapshot());
  }
  api.leave(1);
  return { weapon, arm, kind, kinds, hits, caught, launched, landed, bad, stats };
}
for (const kind of ['walker', 'guard'])
  for (const arm of kind === 'guard' ? [1] : [1, 2, 3])
    for (let w = 0; w < 4; w++) {
      const z = one(w, arm, kind, -Math.PI / 2);
      assert.deepEqual(z.hits, ['palm', 'kick', 'weapon']);
      assert(z.landed > z.launched && z.launched > z.caught);
      assert(z.stats.d < 1e-6);
      for (const key of ['shaft', 'hero', 'enemy', 'bodies'])
        assert(z.stats[key] >= -0.0001, key + ' ' + JSON.stringify(z));
      console.log(
        kind,
        w,
        arm,
        z.kinds.join('/'),
        z.hits.join('/'),
        z.landed,
        Object.keys(z.stats)
          .map((k) => k + '=' + z.stats[k].toFixed(2) + '@' + z.bad[k])
          .join(' '),
      );
    }
for (let id = 1; id <= 3; id++) {
  const z = one(id, id, 'walker', 0.4, true);
  if (id !== 3) assert(z.landed && z.hits.length === 3);
  else assert(!z.caught, 'A folded baton outside the hem should not latch');
  console.log('spin', id, z.kinds, z.hits, z.landed);
}
const auto = one(0, 1, 'walker', 0, false, 0.242, []);
assert.deepEqual(auto.hits, ['palm', 'weapon']);
const fast = one(1, 1, 'walker', 0.5, false, 0.242, ['mantle']);
assert(fast.landed && fast.hits.length === 0);
console.log('Automatic counter, early release passed');
sim.seed(334);
api.join({ weapon: 1 });
api.join({ weapon: 2 });
const { g, p, f } = sim.arrange(1, 'walker', 0, 69, false);
Object.assign(g.team[1].p, { x: 435, y: 382 });
let sent = false;
for (let i = 0; i < 120 && !f.snare; i++) {
  if (!sent && f.art && f.art.wind - f.art.t <= 0.242) {
    api.input(1, { key: 'mantle', lock: f.uid });
    sent = true;
  }
  api.step(1 / 60);
}
assert(f.snare);
api.step(1 / 60);
const snapshot = JSON.parse(api.snapshot());
assert.equal(snapshot.foes.find((x) => x.uid === f.uid).snare.pid, 1);
assert.equal(snapshot.party[0].p.silk.uid, f.uid);
api.leave(1);
for (let i = 0; i < 12; i++) api.step(1 / 60);
assert(!f.snare && !f.juggle);
api.leave(2);
console.log('Two-seat snapshot and disconnect release passed');
for (let spacing of [36, 43, 52, 58, 68, 81]) {
  sim.seed(334);
  api.join({ weapon: 1 });
  const { g, p, f } = sim.arrange(0, 'walker', 0, spacing, false);
  let fired = false;
  for (let i = 0; i < 105; i++) {
    if (!fired && f.art && f.art.wind - f.art.t <= 0.242) {
      api.input(1, { key: 'mantle', lock: f.uid });
      fired = f.art.kind;
    }
    api.step(1 / 60);
    if (p.block.blocks > 0 || p.hp < 150) break;
  }
  assert.equal(p.block.parries, 1);
  assert.equal(p.hp, 150);
  assert(!f.snare && !p.silk);
  console.log('guard', spacing, fired, p.block.blocks, p.block.parries, p.hp, p.silk?.kind, !!f.snare);
  api.leave(1);
}
