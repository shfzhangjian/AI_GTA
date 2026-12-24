// Deterministic integration checks for LAN attack handoffs and shield contacts.
const assert = require('node:assert/strict');
const { runInContext } = require('node:vm');
const { engine } = require('../lan.cjs');

function setup(n) {
  const { api, ctx } = engine();
  const run = (body) => runInContext('(() => {' + body + '})()', ctx);
  run('Math.random=randomSeed(422)');
  for (let i = 0; i < n; i++) api.join({ weapon: 0 });
  run('G.foes=[]; G.props=[]; G.shots=[]');
  return { api, run };
}

for (const distance of [45, 125, 214, 246]) {
  // Same weapon, same target and identical cooldowns. Only the host's ordinary
  // move selection should separate these timings and poses.
  const { api, run } = setup(4);
  const entries = run(`
    const f=spawn('walker',{x:0,y:0});
    f.hp=9999;
    for (const s of G.team) {
      const a = s.id * PI/2, p=s.p;
      Object.assign(p, at(f,a,${distance}), {fire:0,heading:a+PI});
      s.lock=f.uid;
    }
    const out=[];
    for (let frame=1;frame<=24;frame++) {
      G.time+=1/60;
      Team.players(G,1/60);
      for (const s of G.team) {
        if (s.p.tech && s.p.swing===s.p.swingTime) out.push([s.id,frame,s.p.tech.kind]);
      }
    }
    return out;`);
  // A brush volunteers attacks up to 215. Keeping the old 246-unit
  // scenario also checks restraint, even with a target lock.
  if (distance === 246) {
    assert.equal(entries.length, 0);
    console.log('No unsolicited attack', distance);
    continue;
  }
  assert.equal(new Set(entries.map((e) => e[0])).size, 4);
  assert.equal(new Set(entries.map((e) => e[1])).size, 4);
  assert.equal(new Set(entries.map((e) => e[2])).size, 4);
  assert.equal(JSON.parse(api.snapshot()).party.length, 4);
  console.log('Coordinated swings', distance, entries);
}

{
  const { run } = setup(4);
  const result = run(`
    let maxDrift=0, maxReach=0, count=0;
    const stances=new Set();
    for (const {p} of G.team) for(let arm=0;arm<4;arm++) {
      p.weapon=arm;p.block.raise=1;
      for(let i=-20;i<=20;i++) for(let k=0;k<6;k++) {
        p.block.flash=k*.08;p.block.line=i*.05;
        const a = Duel.guardPose(p), original=Duel.stance(1,k*.2,G.time,p.block.line,arm);
        const old=Technique.weapon(original), now=Technique.weapon(a);
        maxDrift=max(maxDrift,hypot(...Ink3.D(old.wrist,now.wrist)),hypot(...Ink3.D(old.tip,now.tip)));
        maxReach=max(maxReach,hypot(...a.wrist),hypot(...a.guard));
        if(!i&&!k) stances.add([a.step,a.s,a.twist,a.lean].join(','));
        count++;
      }
    }
    return {maxDrift,maxReach,count,stances:stances.size};`);
  assert.equal(result.stances, 4);
  assert.ok(result.maxDrift < 1e-8 && result.maxReach < 23.965);
  console.log('Guards', result);
}

{
  const { run } = setup(2);
  assert.equal(
    run(`
    const partner=G.team[1].p;
    G.fp=false;
    const near=spawn('walker',{x:45,y:0}), flank=spawn('walker',{x:104,y:0});
    flank.pursuit=partner.pid;
    flank.art={sent:false};
    partner.acro={kind:'base'};
    const cover=Tactics.target(G,near,500);
    G.lock=near;
    const locked=Tactics.target(G,near,500);
    return cover===flank && locked===near;`),
    true,
  );
  const damage = run(`
    const target=G.foes[0];
    function apply(who,kind) {
      G.time+=.1;
      G.p=G.team[who].p;
      return round(100*Tactics.power(G,{kind},target,1));
    }
    const series = [apply(0,'chop'),apply(0,'rise'),apply(1,'rise'),apply(0,'thrust')];
    G.time+=.7;
    series.push(apply(1,'sweep'));
    Object.assign(G.team[0].p.block,{target,flash:.2});
    series.push(apply(1,'low'));
    G.team[0].p.hp=0;
    series.push(apply(1,'low'));
    return series;`);
  assert.deepEqual([...damage], [100, 100, 100, 116, 100, 116, 100]);
  console.log('Contact multipliers (%)', damage);
}
{
  const { run } = setup(1);
  assert.equal(
    run(`
    const f=spawn('walker',{x:100,y:0}), act=Technique.choose(G,f);
    const pose=Duel.stance(1);
    return Tactics.target(G,f,500)===f && Tactics.attack(G,f,act)===act &&
        Tactics.guard(G.p,pose)===pose && Tactics.power(G,act,f,1)===1;`),
    true,
  );
}
