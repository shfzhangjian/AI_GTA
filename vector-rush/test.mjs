import test from 'node:test'
import assert from 'node:assert/strict'
import {course,grid,step,sorted,time} from './public/sim.mjs'
import fs from 'node:fs'
for(const i of [0,1,2]){
 const c=course(i)
 test('Circuit '+i+' stays continuous through the vertical loop',()=>{
  assert(c.frames.some(f=>f.u.y<-.96))
  for(let k=0;k<c.L;k++){
   const a=c.frames[k],b=c.frames[(k+1)%c.L]
   assert(a.p.distanceTo(b.p)<1.4)
   assert(a.r.dot(b.r)>.97)
  }
  const b=fs.readFileSync(new URL('./public/Circuit'+i+'.glb',import.meta.url))
  const gltf=JSON.parse(b.subarray(20,b.readUInt32LE(12)+20))
  const road=gltf.meshes[gltf.nodes.find(n=>n.name.startsWith('SM_Asphalt')).mesh]
  const attr=gltf.accessors[road.primitives[0].attributes.POSITION]
  const view=gltf.bufferViews[attr.bufferView],start=28+b.readUInt32LE(12)+(view.byteOffset||0)+(attr.byteOffset||0)
  const points=new Set()
  for(let j=0;j<attr.count;j++){
   const p=start+j*(view.byteStride||12)
   points.add([0,4,8].map(offset=>Math.round(b.readFloatLE(p+offset)*10)).join())
  }
  for(let k=0;k<c.L;k+=24){
   const f=c.frames[k]
   for(let d of [-11,11]){
    let a=f.p.clone().addScaledVector(f.r,d).toArray()
    const close=[-1,0,1]
    assert(close.some(x=>close.some(y=>close.some(z=>points.has([x,y,z].map((v,j)=>Math.round(10*a[j])+v).join())))))
   }
  }
 })
 test('Eight racers complete 3 laps in order on circuit '+i,()=>{
  const r=grid(Array.from('abcdefgh'),3)
  for(let j=0;j<60*330&&!r.players.every(p=>p.finish!=null);j++)step(r,c,[],1/60)
  assert(r.players.every(p=>p.finish&&p.best&&p.best<p.finish))
  assert(sorted(r)[0].finish<=sorted(r)[7].finish)
 })
 test('Pad and barrier on circuit '+i,()=>{
  for(const boost of [true,false]){
   const item=c.items.find(a=>a.boost===boost)
   const r=grid(['p'],1);r.elapsed=1
   const p=r.players[0];Object.assign(p,{s:item.s-.3,v:88,x:item.x})
   step(r,c,[],1/60)
   assert(boost?p.jet>0:p.hit>0&&p.v<50)
  }
 })
}
test('clock rolls over',()=>assert.equal(time(59.999),'01:00.00'))

test('Fleet selection and AI variety',()=>{
 const r=grid(['A','B'],1,[4,6])
 assert.deepEqual(r.players.map(p=>p.model),[4,6,0,1,2,3])
})
test('Module pickup, swapping, activation and recharge',()=>{
 const c=course(0),r=grid(['A','B'],1),[a,b]=r.players
 r.elapsed=2
 const pickup=kit=>{
  const drop=c.drops.find(d=>d.kit===kit)
  Object.assign(a,{s:drop.s-.15,v:100,x:drop.x})
  step(r,c,[],1/60)
  assert.equal(a.kit,kit);assert.equal(a.cool,0)
 }
 pickup(0)
 for(let i=0;i<80;i++)step(r,c,[{skill:true}],1/60)
 assert(a.v>165&&a.active>0&&a.cool>5)
 pickup(1)
 const hazard=c.items.find(k=>!k.boost)
 Object.assign(a,{s:hazard.s-.5,x:hazard.x,v:100})
 step(r,c,[{skill:true}],1/60)
 assert(a.v>=99&&a.active>3)
 pickup(2)
 Object.assign(b,{s:a.s+8,v:100,kit:-1})
 step(r,c,[{skill:true}],1/60)
 assert(b.stun>1&&b.v<75)
 const original=a.cool
 step(r,c,[],1/60);step(r,c,[{skill:true}],1/60)
 assert(a.cool<original)
 pickup(2)
 Object.assign(b,{s:a.s+8,v:100,kit:1,active:2,stun:0})
 step(r,c,[{skill:true}],1/60)
 assert.equal(b.stun,0)
})

