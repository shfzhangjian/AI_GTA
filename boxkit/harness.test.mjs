import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {plugs,addHarness,plugMarks,jackLeads} from './harness.js'
import {volumes} from './chassis.js'

const V=p=>new T.Vector3(...p)
const M=p=>new T.Matrix4().fromArray(p.m)
const close=(a,b,tol=1e-6)=>assert.ok(V(a).distanceTo(V(b))<tol,a+' != '+b)
function van(farMotor=false){
 const own={id:1,m:new T.Matrix4().toArray()}
 const far={id:2,m:new T.Matrix4().makeRotationX(Math.PI).setPosition(0,0,-1.44).toArray()}
 const roof={id:3,m:new T.Matrix4().makeRotationX(-Math.PI/2).setPosition(0,1.05,-.72).toArray()}
 const doc={parts:[own,far,roof]}
 const motor=farMotor?far:own
 own.power={motor:[-1.43,.02],switch:[.64,.13],battery:[-.1,0],wires:[],mounts:{}}
 for(const [panel,key,face] of [[motor,'motor',-1],[roof,'battery',-1],[own,'switch',1]]){
   const xy=own.power[key].slice()
   if(panel===far)xy[1]*=-1
   own.power.mounts[key]={pid:panel.id,xy,face}
   panel.devices??={}
   panel.devices[key]={owner:own.id,face,xy}
 }
 own.bores=[-1.43,1.43].map(x=>({xy:[x,-.76],shaft:true,gear:x<0,twin:{pid:far.id,depth:1.44},wheel:{radius:.56},back:{radius:.56}}))
 return {doc,own,far,roof}
}
function assertClear(doc,own){
 for(const t of plugs(doc,own))for(const p of doc.parts){
   const local=M(p).invert().multiply(M(own))
   for(const d of [0,.02,.04,.06,.08]){
     const q=V(t.pos).addScaledVector(V(t.normal),d).applyMatrix4(local)
     for(const v of volumes(p)){
       const dr=Math.max(0,Math.hypot(q.x-v.xy[0],q.y-v.xy[1])-v.radius)
       const dz=Math.max(0,Math.abs(q.z-v.z)-v.half)
       assert.ok(Math.hypot(dr,dz)>=.06,t.id+' touches '+v.kind+' at '+d)
     }
   }
 }
}
test('inside and outside posts are placed in the owner frame with a clear lead-in',()=>{
 const {doc,own}=van()
 const t=Object.fromEntries(plugs(doc,own).map(p=>[p.id,p]))
 close(t['M+'].pos,[-1.987,.357,-.305])
 close(t['M-'].pos,[-1.987,-.317,-.305])
 close(t['B+'].pos,[-.75,.74,-.965])
 close(t['B-'].pos,[-.064,.564,-.535])
 close(t.S1.pos,[.277,.396,.236])
 close(t.S2.pos,[1.003,.396,.236])
 close(t['M+'].normal,[0,0,-1]);close(t.S1.normal,[0,0,1]);close(t['B+'].normal,[0,-1,0])
 assertClear(doc,own)
})
test('far motor faces inward after folding and rigid assembly motion does not move local sockets',()=>{
 const {doc,own}=van(true)
 const before=plugs(doc,own)
 const m=before.find(p=>p.id==='M+')
 close(m.pos,[-1.987,-.317,-1.135])
 close(m.normal,[0,0,1])
 const rigid=new T.Matrix4().makeRotationFromEuler(new T.Euler(.25,1.03,-.24)).setPosition(3.2,1.5,-7.7)
 for(const p of doc.parts)p.m=M(p).premultiply(rigid).toArray()
 const after=plugs(doc,own)
 after.forEach((t,i)=>{close(t.pos,before[i].pos);close(t.normal,before[i].normal)})
 assertClear(doc,own)
})
test('socket hardware and camera-facing marks line up with projected pins on each face',()=>{
 const {doc,own}=van(),g=new T.Group()
 addHarness(g,doc,own)
 g.updateMatrixWorld(true)
 const posts=plugs(doc,own),leads=jackLeads(doc,own)
 posts.forEach((p,i)=>{
   assert.equal(leads[i].length,13)
   close(leads[i].at(-1),V(p.pos).addScaledVector(V(p.normal),-.054).toArray())
 })
 for(const inside of [true,false]){
   const marks=plugMarks(doc,own,'B+',inside)
   assert.equal(marks.children.length,inside?4:2)
   for(const badge of marks.children){
     const t=plugs(doc,own).find(q=>q.id===badge.name)
     assert.ok(badge.isSprite)
     assert.equal(t.face,inside?-1:1)
     close(badge.position.toArray(),t.pos)
     const socket=g.getObjectByName('socket-'+t.id)
     const tip=socket.children.find(o=>o.isGroup)
     close(tip.getWorldPosition(new T.Vector3()).toArray(),t.pos)
     close(tip.getWorldDirection(new T.Vector3()).toArray(),t.normal)
     const lead=socket.children.find(o=>o.geometry?.type==='TubeGeometry')
     if(t.id==='B-')for(const q of lead.geometry.parameters.path.getPoints(100)){
       if(q.x<=.415)assert.ok(q.z>.382,'negative lead enters cell')
     }
   }
 }
})
test('an axle gear under a diagonally mounted motor displaces a socket',()=>{
 const {doc,own}=van()
 // Keep the physical spacing of the meshed gears while turning the motor.
 const at=[-1.43+.78*Math.sin(.85),-.76+.78*Math.cos(.85)]
 own.power.mounts.motor.xy=own.devices.motor.xy=own.power.motor=at
 const m=plugs(doc,own).find(p=>p.id==='M-')
 assert.notEqual(m.pos[0],at[0]-.557)
 assertClear(doc,own)
})
test('no extra smoothing at ports, exact jacket diameter and independent pick tags',()=>{
 const {doc,own}=van(),g=new T.Group()
 const p=Object.fromEntries(plugs(doc,own).map(t=>[t.id,t.pos]))
 const path=[p.S1,[.277,.396,.316],[.15,-.15,.119],[.15,-.15,.113],[.15,-.15,-.113],[.15,-.15,-.119],[-.75,.66,-.965],p['B+']]
 own.power.wires=[['S1','B+'],['B-','M-']]
 own.power.routes=[{path,via:[{pid:1,xy:[.15,-.15],from:1}]},{path:[p['B-'],p['M-']],via:[]}]
 addHarness(g,doc,own)
 const wires=g.children.filter(o=>o.userData.carHit?.kind==='wire')
 assert.equal(wires.length,2)
 wires.forEach((o,i)=>{
   assert.deepEqual(o.userData.carHit,{pid:own.id,kind:'wire',index:i,xy:[0,0]})
   const {radius,radialSegments:n}=o.geometry.parameters
   assert.equal(radius,.043/2)
   const attr=o.geometry.getAttribute('position')
   assert.ok(attr.array.every(Number.isFinite))
   own.power.routes[i].path.forEach((a,j)=>{
     const center=new T.Vector3()
     for(let k=0;k<n;k++)center.add(new T.Vector3().fromBufferAttribute(attr,j*(n+1)+k))
     close(center.divideScalar(n).toArray(),a)
   })
 })
})
