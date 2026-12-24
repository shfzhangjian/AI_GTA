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
 const s=p.silk,m=s.motion,r=Ink3.frame(Ink3.I,[p.x,p.form.z,p.y],PI/2-p.heading,0,0,1.08);
 const [a,b]=s.releasedPole?Seize.ends(r,m.transfer):Snared.shaft(f);
 const grip=Clash.nearest(s.anchor,s.anchor,a,b).gap;
 const own=Clash.hurtboxes(p,m),foe=Clash.body(f,p,Snared.pose(f));
 const gap=Silk.nearest([a,b,3.1*(s.releasedPole?1.08*m.transfer.scale:Clash.scale(f))],own.concat(foe.slice(0,-1))).d;
 const margin=own.map(bone=>Silk.nearest(bone,foe).d);
 const hand=Ink3.pt(r,Technique.weapon(m).wrist);
 const handGap=s.taken?Clash.nearest(hand,hand,a,b).gap:0;
 return {grip,gap,body:min(...margin),handGap,ground:min(a[1],b[1])};
}
return {arrange,measure,seed:n=>Math.random=randomSeed(n)};
})()`);
function one(arm, weapon, kind, dir) {
  sim.seed(334);
  api.join({ weapon, pet: 0, realm: 0 });
  const dist = kind === 'guard' ? 124 : arm === 3 ? 49 : arm === 1 ? 69 : 83;
  const { p, f } = sim.arrange(arm, kind, dir, dist, false);
  let sent = false,
    request = false,
    caught = false,
    n = 0;
  const stats = { grip: 0, handGap: 0, body: 99, gap: 99, ground: 99 },
    bad = {};
  for (let i = 0; i < 400; i++) {
    const send = (key) => api.input(1, { key, lock: f.uid });
    if (!sent && f.art && f.art.wind - f.art.t <= 0.242) {
      send('mantle');
      sent = true;
    }
    if (!request && p.silk?.kind === 'catch') {
      send('weapon');
      request = true;
    }
    api.step(1 / 60);
    const s = p.silk;
    if (s?.kind === 'seize') {
      n++;
      assert.equal(f.arm, s.releasedPole ? 0 : arm);
      assert.equal(p.weapon, s.taken ? arm : weapon);
      caught ||= !!s.taken;
      const q = sim.measure(f, p);
      for (const key in q) {
        if (['grip', 'handGap'].includes(key) ? q[key] > stats[key] : q[key] < stats[key]) {
          stats[key] = q[key];
          bad[key] = s.t.toFixed(3);
        }
        assert(Number.isFinite(q[key]));
      }
      if (i % 3 === 0) JSON.parse(api.snapshot());
    }
    if (!s && caught) break;
  }
  assert(caught && p.lastSeize);
  assert(
    stats.gap >= 0 && stats.ground > 2 && stats.body >= 0 && stats.grip < 1e-6 && stats.handGap < 1e-6,
    JSON.stringify(stats),
  );
  assert(!f.arm && f.disarmed && !f.snare && !f.juggle && !p.silk && !p.airAction);
  assert.equal(p.weapon, arm);
  console.log(
    kind,
    arm,
    weapon,
    n,
    ...Object.keys(stats).map((k) => k + '=' + stats[k].toFixed(3) + '@' + bad[k]),
  );
  api.leave(1);
}
for (const k of ['walker', 'guard'])
  for (const a of k === 'walker' ? [1, 2, 3] : [1]) for (let w = 0; w < 4; w++) one(a, w, k, 0.63);
