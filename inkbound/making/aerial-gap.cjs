const { engine } = require('../lan.cjs'),
  vm = require('node:vm');
for (let w = 0; w < 4; w++) {
  const { api, ctx } = engine();
  for (let n = 0; n < 3; n++) api.join({ weapon: w });
  const g = vm.runInContext('G', ctx);
  const scan = vm.runInContext(
    `(()=>{
 const g=G;
 Math.random=randomSeed(211); g.foes=[];g.props=[];g.spawn=1000;
 const f=spawn('walker',{x:0,y:-84});
 Object.assign(f,{hp:500,cold:6});
 for(const s of g.team){s.buddy.fire=s.p.fire=99;}
 Object.assign(g.team[1].p,{x:-108,y:-94});
 Object.assign(g.team[2].p,{x:110,y:-108});
 return (p)=>{
 const m=Technique.state(p),a=p.tech,j=p.airAction;
 if(!j||!a||!m||m.weight<.8) return [];
 const w=Technique.weapon(m,p.form.z),base=Ink3.frame(Ink3.I,[p.x,p.form.z,p.y],PI/2-p.heading,0,0,1.08);
 const A=Ink3.pt(base,w.wrist),B=Ink3.pt(base,w.tip),C=Ink3.blend(A,B,-Arms.butt[p.weapon]/w.length);
 const out=[];
 function touch(name,bones){
 let gap=Infinity,s=0,k=-1;
 bones.forEach(([x,y,r],i)=>{const d=Clash.nearest(C,B,x,y);if(d.gap-r<gap){gap=d.gap-r;s=d.u;k=i;}});
 if(gap < 1.5)out.push([j.role+'-'+name,+gap.toFixed(2),+Technique.part(p).toFixed(2),+s.toFixed(2), k]);
 }
 touch('self',Clash.hurtboxes(p));
 touch('victim',Clash.body(f,p,Duel.motion(f)));
 for(const s of g.team)if(s.p!==p)touch('ally',Clash.hurtboxes(s.p));
 return out;
 }
})()`,
    ctx,
  );
  const score = {};
  api.input(1, { key: 'relay', fp: true });
  let two = false,
    three = false;
  for (let i = 0; i < 291; i++) {
    if (g.relay?.stage === 'rise' && !two) {
      api.input(2, { key: 'relay', fp: true });
      two = true;
    }
    if (g.relay?.stage === 'air' && !three) {
      api.input(3, { key: 'relay', fp: true });
      three = true;
    }
    api.step(1 / 60);
    for (let s of g.team)
      for (const d of scan(s.p)) {
        if (!score[d[0]] || d[1] < score[d[0]][1]) score[d[0]] = d;
      }
  }
  if (g.craters.length !== 1) throw Error('Missing impact');
  if (Object.values(score).some((s) => s[1] < 0))
    throw Error('Weapon axis overlaps capsule ' + JSON.stringify(score));
  console.log(
    'Weapon',
    w,
    'no centerline penetration in sampled windup, active and recovery poses. Margins under 1.5',
    JSON.stringify(Object.values(score)),
  );
}
