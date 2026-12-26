import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Vector3} from 'three'
import {addSheet,blank,bounds,copy,flex,ids,markFold,separate} from './craftdata.js'
import {carBlocked,intersects,mover} from './papermotion.js'
import {circle,drill,fitDevice,installGear,mountShaft,mountWheel,offset,partKeys} from './chassis.js'

function axle(p,xy,r=0){
 assert.equal(drill(p,xy),'')
 const h=p.bores.at(-1)
 assert.equal(mountShaft(p,h),'')
 if(r)assert.equal(mountWheel(p,h,{r:[circle([0,0],r)],xy:[0,0],radius:r,ink:[],stock:0}),'')
 return h
}
function built(){
 const d=blank(),p=addSheet(d)
 const h=axle(p,[-1,-.6],.5)
 axle(p,[1,-.6],.5)
 assert.equal(fitDevice(p,'motor',[-1,.18]),'')
 assert.equal(fitDevice(p,'battery',[.25,.67]),'')
 assert.equal(fitDevice(p,'switch',[1.68,.85]),'')
 assert.equal(installGear(p,h),'')
 p.power.wired=p.power.on=true
 return {d,p}
}
test('cut keeps bores and equipment on their own pieces and opens a severed circuit',()=>{
 const {d,p}=built()
 const pieces=separate(d,p,[[.62,-3],[.62,3]])
 assert.equal(pieces.length,2)
 assert.deepEqual(pieces.map(q=>q.bores.length),[1,1])
 for(const k of partKeys)assert.equal(pieces.filter(q=>q.power?.[k]).length,1)
 assert.ok(pieces[0].bores[0].gear)
 assert.ok(pieces[1].power.switch)
 for(const q of pieces){
   assert.ok(q.bores[0].wheel)
   assert.equal(q.power.on,false);assert.equal(q.power.wired,false)
 }
})
test('folding a bare tab preserves one intact circuit and one set of axles',()=>{
 const {d,p}=built(),h=markFold(d,p,[2.56,-3],[2.56,3])
 const base=ids(d,h.b),tab=ids(d,h.a)
 assert.equal(base.bores.length,2)
 assert.equal(base.power.wired,true);assert.equal(base.power.on,true)
 assert.ok(!tab.power&&!tab.bores)
 assert.equal(flex(d,h,48,true),true)
})
test('a tilted wheel contributes its entire radius to copy and layer spacing',()=>{
 const d=blank(),p=addSheet(d)
 axle(p,[2.72,0],1.32)
 p.m=new Matrix4().makeRotationY(-Math.PI/2).toArray()
 const b=bounds([p])
 assert.ok(b.max.z>=4.04)
 const q=ids(d,copy(d,p.id))
 assert.equal(intersects([p],[q]),false)
 assert.ok(bounds([q]).min.z>b.max.z)
 const sheet=addSheet(d)
 assert.ok(sheet.m[14]>bounds([q]).max.z)
})
test('a candidate wheel checks both faces, exempting only a consumed cutout',()=>{
 const d=blank(),p=addSheet(d),q=addSheet(d,0,.2,.2)
 const next=structuredClone(p)
 axle(next,[0,0],.7)
 for(const side of [-1,1]){
   q.m=new Matrix4().makeTranslation(.55,0,side*offset).toArray()
   assert.equal(carBlocked(d,next),true)
   assert.equal(carBlocked(d,next,[q.id]),false)
   assert.equal(carBlocked(d,next,[q]),false)
 }
 assert.equal(p.bores,undefined)
 q.m=new Matrix4().makeTranslation(1.5,0,offset).toArray()
 assert.equal(carBlocked(d,next),false)
 const step=mover([q],[next])(new Vector3(-80,0,0))
 assert.ok(step.x<0&&step.x>-.8)
})
test('on a shared crease, paper contact is allowed but installed shaft contact is blocked',()=>{
 for(const x of [.35,-.35]){
   const d=blank(),p=addSheet(d)
   axle(p,[x,0])
   const h=markFold(d,p,[0,-3],[0,3])
   assert.ok(flex(d,h,72,true))
   assert.equal(flex(d,h,143,true),false)
   assert.equal(h.angle,72)
 }
})
test('installation tests the neighboring folded panel without counting the crease itself',()=>{
 const d=blank(),p=addSheet(d)
 const h=markFold(d,p,[0,-3],[0,3])
 assert.equal(flex(d,h,135,true),true)
 for(const [x,blocked] of [[.4,true],[1.5,false]]){
   const candidate=structuredClone(ids(d,h.a))
   axle(candidate,[x,0])
   assert.equal(carBlocked(d,candidate),blocked)
 }
})
test('a drive component cannot pass through a fitting already on the same face',()=>{
 const d=blank(),p=addSheet(d)
 p.gears=[{xy:[0,0],kind:0,face:1}]
 const next={...p,power:{battery:[0,0]}}
 assert.equal(carBlocked(d,next),true)
 p.gears[0].face=-1
 assert.equal(carBlocked(d,next),false)
})
