import {test} from 'node:test'
import assert from 'node:assert/strict'
import {shotClock,cast,boxAt,aimRatio,rifle,resolve,V} from '../src/math.js'
test('sustained fire cadence across display rates',()=>{
 for(const fps of [30,60,144]){
   let count=0,next=0
   for(let frame=0;frame<10*fps;frame++)next=shotClock(frame/fps,next,()=>++count)
   assert.equal(count,100)
 }
})
test('collision and occlusion after opening a wall',()=>{
 const near=boxAt(0,1,-1.1,2,2,.2),far=boxAt(0,1,-9,3,2,1)
 const volume=boxAt(0,1,-3,3,2,2,{gone:true})
 const trace=()=>cast([near,volume,far],V(0,1,0),V(0,0,-1))
 assert.equal(trace().target,near);assert.equal(trace().dist,1)
 const player=V(0,0,-.9)
 resolve(player,[near],.32)
 assert.ok(Math.abs(player.z+.68)<.001)
 near.gone=true;assert.equal(trace().target,far)
 player.z=-1.1;resolve(player,[near],.32);assert.equal(player.z,-1.1)
})
test('sensitivities scale with vertical field of view',()=>{
 assert.equal(aimRatio(65,65),1)
 assert.ok(Math.abs(aimRatio(65,34)-.48)<.001)
})
test('fictional AX-7 game balance at three distances',()=>{
 const rows=[]
 for(const d of [10,42,70])for(const hp of [100,135,160]){
  const secs=mult=>(Math.ceil(hp/(rifle.power(d)*mult))-1)/rifle.rate
  rows.push({hp,d,head:secs(rifle.head),body:secs(1),legs:secs(rifle.leg)})
  assert.ok(secs(1)>=.2&&secs(1)<=.5)
 }
 console.table(rows)
})
