import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Motion} from '../src/motion.js'
import {Fight} from '../src/fight.js'
import {readFileSync} from 'node:fs'
test('GLB has a weighted 21-joint skeleton and all seven clips',()=>{
 const file=readFileSync('assets/Kai.glb')
 const model=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)))
 assert.equal(model.skins[0].joints.length,21)
 assert.deepEqual(model.animations.map(a=>a.name).sort(),['Cover','Cross','Guard','Jab','Knockdown','OneTwo','Recoil'])
 for(const mesh of model.meshes)for(const p of mesh.primitives)assert.ok(Number.isInteger(p.attributes.WEIGHTS_0))
})
test('a held arm scores once until retracted',()=>{
 const arm=new Motion()
 function pose(t,hit){
  let p=[]
  const pt=(x,y,z=0)=>({x,y,z,visibility:1})
  p[0]=pt(.5,.35);p[11]=pt(.63,.5);p[12]=pt(.37,.5)
  p[13]=pt(.63,hit?.52:.64);p[14]=pt(.37,.65)
  p[15]=hit?pt(.51,.47,-.39):pt(.60,.41,-.11);p[16]=pt(.40,.41,-.10)
  return arm.sample(p,1,t)
 }
 assert.ok(pose(0,false).ready)
 assert.equal(pose(110,true).punch,-1)
 for(let t=200;t<900;t+=100)assert.equal(pose(t,true).punch,0)
 pose(900,false)
 assert.equal(pose(1020,true).punch,-1)
 assert.equal(arm.sample([],1,1100).seen,false)
})
test('block opens counter, unguarded player can get knocked out',()=>{
 const g=new Fight(()=>{})
 for(let i=0;i<38;i++)g.tick(.1,true)
 assert.equal(g.blocks,1);assert.equal(g.player,100)
 g.jab(1);assert.equal(g.enemy,135)
 for(let i=0;i<600;i++)g.tick(.1,false)
 assert.equal(g.result,'loss');assert.equal(g.player,0)
})
test('time expires on equal remaining health',()=>{
 const g=new Fight(()=>{})
 for(let i=0;i<610;i++)g.tick(.1,true)
 assert.equal(g.result,'draw')
})

function boxer({left=.59,right=.41,ly=.39,ry=.39,elbow=.65,depth=-.16}={}){
 const p=[]
 const pt=(x,y,z=0)=>({x,y,z,visibility:1})
 p[0]=pt(.5,.35);p[11]=pt(.64,.5);p[12]=pt(.36,.5)
 p[13]=pt(.64,elbow);p[14]=pt(.36,.65)
 p[15]=pt(left,ly,depth);p[16]=pt(right,ry,-.16)
 return p
}
test('a user with moving wrist markers and flat depth can leave guard and punch on both sides',()=>{
 for(const interval of [34,68,133,220]){
   const m=new Motion()
   let t=0
   const tick=options=>m.sample(boxer(options),4/3,t+=interval)
   const n=Math.ceil(140/interval)
   for(let k=0;k<n;k++)tick()
   assert.ok(tick().guard)
   const left=tick({left:.505,ly:.43})
   assert.equal(left.punch,-1)
   assert.equal(left.guard,false)
   for(let k=0;k<Math.ceil(250/interval);k++)assert.equal(tick().punch,0)
   assert.equal(tick({right:.495,ry:.43}).punch,1)
 }
})
test('foreshortened punches use elbow lift or depth, with near-static wrists',()=>{
 for(const hit of [{elbow:.51},{depth:-.39}]){
   const m=new Motion()
   m.sample(boxer(),4/3,20)
   const result=m.sample(boxer(hit),4/3,167)
   assert.equal(result.punch,-1)
 }
})
test('guard must settle and a simultaneous high cover must not score a hit',()=>{
 const m=new Motion()
 let r
 for(let t=0;t<=1300;t+=65){
   const sway=.006*Math.sin(t)
   r=m.sample(boxer(t<500?{left:.64,right:.36}:{left:.55+sway,right:.45+sway,ly:.33,ry:.33}),4/3,t)
   assert.equal(r.punch,0)
   if(t<500)assert.equal(r.guard,false)
 }
 assert.equal(r.guard,true)
})
test('high sensitivity registers a shorter wrist path with unreliable Z',()=>{
 const m=new Motion()
 m.light=true
 m.sample(boxer(),4/3,0)
 assert.equal(m.sample(boxer({left:.535}),4/3,150).punch,-1)
})
test('low contrast wrist-led hit and no motion on a static frame',()=>{
 const m=new Motion()
 m.light=true
 m.sample(boxer(),4/3,100)
 const patches=(left,right)=>()=>Object.assign([left,right],{away:[left,right],rise:[left,right]})
 assert.equal(m.sample(boxer({left:.53}),4/3,200,undefined,patches(0,0)).punch,0)
 assert.equal(m.sample(boxer({left:.53}),4/3,240,undefined,patches(1.2,.2)).punch,-1)
})

test('settled guard learns a short jab despite weak contrast and decreasing depth',()=>{
  const m=new Motion()
  const faint=()=>Object.assign([.8,.75],{away:[1,1],rise:[.05,.06]})
  for(let t=0;t<=450;t+=50){
    const pose=m.sample(boxer(),4/3,t,undefined,faint)
    assert.equal(pose.punch,0)
    assert.equal(pose.calibrated,t>=350)
  }
  m.clearMoves() // end of countdown must preserve calibration
  const jab=boxer({left:.544,ly:.415,elbow:.588,depth:-.11})
  m.sample(boxer(),4/3,500,undefined,faint)
  assert.equal(m.sample(jab,4/3,630,undefined,faint).punch,-1)
  for(let t=680;t<=1300;t+=50)assert.equal(m.sample(jab,4/3,t,undefined,faint).punch,0)
  m.sample(boxer(),4/3,1400,undefined,faint)
  assert.equal(m.sample(jab,4/3,1530,undefined,faint).punch,-1)
  assert.equal(m.sample(boxer(),4/3,2400).calibrated,false)
})
test('front-facing punch from chest height can lift the elbow while Z recedes',()=>{
  const m=new Motion()
  const patches=()=>Object.assign([21,27],{away:[20,28],rise:[-2,3]})
  const t0=boxer({left:.58,ly:.594,elbow:.8,depth:-.24})
  const t1=boxer({left:.51,ly:.54,elbow:.66,depth:-.17})
  assert.ok(m.sample(t0,4/3,0).ready)
  assert.equal(m.sample(t1,4/3,160,undefined,patches).punch,-1)
})
test('raising both hands from a low position and turning the body do not score',()=>{
  const m=new Motion()
  m.sample(boxer({ly:.81,ry:.80,elbow:.83}),4/3,0)
  const hands=boxer({ly:.47,ry:.48,elbow:.56})
  hands[14].y=.57
  assert.equal(m.sample(hands,4/3,150).punch,0)
  for(let t=200;t<=1600;t+=50){
    const p=boxer()
    for(const point of p)if(point)point.x+=.11*Math.sin(t/100)
    assert.equal(m.sample(p,4/3,t).punch,0)
  }
})
test('a forearm folded across the face is a block even with a raised elbow',()=>{
  const m=new Motion()
  m.sample(boxer({left:.635,ly:.427,elbow:.76}),4/3,0)
  const p=boxer({left:.55,ly:.428,elbow:.53,depth:-.15})
  p[13].x=.77
  assert.equal(m.sample(p,4/3,150).punch,0)
  assert.ok(m.sample(p,4/3,290).guard)
})
test('a still camera with fluctuating landmark estimates can finish calibration',()=>{
  const m=new Motion()
  const still=()=>Object.assign([0,0],{away:[0,0],rise:[0,0]})
  let pose
  for(let t=0;t<=500;t+=50){
    const high=t%100===0
    pose=m.sample(boxer({left:high?.60:.55,elbow:high?.66:.59}),4/3,t,undefined,still)
    assert.equal(pose.punch,0)
  }
  assert.equal(pose.calibrated,true)
  assert.equal(m.sample(boxer(),4/3,1200).calibrated,false)
})
