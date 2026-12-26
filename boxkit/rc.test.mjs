import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Group,Vector3} from 'three'
import {cabinVan} from './cabinExample.js'
import {named} from './van.js'
import {addSheet,shift,group,copy,ids} from './craftdata.js'
import {driveInfo} from './chassis.js'
import {harnessClear} from './feedthrough.js'
import {install,controlState,remoteReady,patchLead,equipRemote,takeOff} from './rcKit.js'
import {fronts,advanceArc,rigDimensions,limit,arm} from './steering.js'
import {steerModel,steerAxle,addControls} from './rcModel.js'
import {RoomMotion,footprint} from './roommotion.js'

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' != '+b)
test('manual mechanical installation, two independent channels, unplug and refit',()=>{
 const doc=cabinVan(),p=named(doc,'near')
 p.power.on=true
 assert.ok(install(doc,p,'rod'))
 assert.ok(!p.rc&&p.power.on)
 assert.equal(install(doc,p,'servo'),'')
 assert.ok(!p.power.on)
 assert.equal(install(doc,p,'rod'),'')
 const prev=structuredClone(doc)
 assert.ok(install(doc,p,'rx',[0,5]))
 assert.deepEqual(doc,prev)
 assert.equal(install(doc,p,'rx'),'')
 assert.ok(patchLead(doc,p,'esc','ch1'))
 assert.equal(p.rc.lines.length,0)
 assert.equal(patchLead(doc,p,'ch2','esc'),'')
 assert.equal(controlState(p),'steer')
 assert.ok(!remoteReady(p))
 assert.equal(patchLead(doc,p,'ch1','servo'),'')
 assert.ok(remoteReady(p)&&harnessClear(doc,p))
 assert.ok(patchLead(doc,p,'servo','ch1'))
 p.power.on=true
 takeOff(p,'drive')
 assert.ok(!p.power.on&&!remoteReady(p))
 assert.equal(controlState(p),'drive')
 takeOff(p,'rx')
 assert.equal(controlState(p),'rx')
 assert.equal(p.rc.lines.length,0)
 takeOff(p,'all')
 assert.ok(!fronts(p)[1].kingpin&&driveInfo(doc).ready&&harnessClear(doc,p))
})
test('blocked servo, moving steering rod and wheel rim each reject installation atomically',()=>{
 for(const part of ['servo','rod','wheel']){
   const doc=cabinVan(),p=named(doc,'near'),r=rigDimensions(p)
   if(part!=='servo')assert.equal(install(doc,p,'servo'),'')
   const o=addSheet(doc,0,.11,.11)
   const xyz=part==='servo'?[r.servoX,r.servoY,-.18]:part==='rod'?[r.x-arm,r.rodY,r.z]:
     [r.x+.5,r.y,r.near+.185*Math.cos(limit)-.46*Math.sin(limit)]
   o.m=new Matrix4().fromArray(p.m).multiply(new Matrix4().makeTranslation(...xyz)).toArray()
   const prev=structuredClone(doc)
   assert.ok(install(doc,p,part==='servo'?'servo':'rod'),part)
   assert.deepEqual(doc,prev)
 }
})
test('copy, rotate and reload preserve radio connections, loose ends disable driving',()=>{
 const doc=cabinVan(),p=named(doc,'near')
 assert.equal(equipRemote(doc,p),'')
 const q=ids(doc,copy(doc,p.id))
 shift(group(doc,q.id),new Matrix4().makeRotationY(-1.1).setPosition(12,2,0))
 const saved=JSON.parse(JSON.stringify(doc)),clone=ids(saved,q.id)
 assert.ok(remoteReady(clone)&&harnessClear(saved,clone))
 clone.rc.lines[1].path[0][0]+=.1
 assert.ok(!remoteReady(clone)&&remoteReady(p))
})
test('both knuckle pins track the rod ends and the horn tracks its slot through the full stroke',()=>{
 const d=cabinVan(),p=named(d,'near'),r=rigDimensions(p)
 assert.equal(equipRemote(d,p),'')
 const car=new Group(),hub=new Group()
 hub.position.set(r.x,r.y,0);car.add(hub)
 addControls(car,p);steerAxle(hub,p,fronts(p)[1],()=>new Group(),false)
 const rod=car.getObjectByName('tie rod'),horn=car.getObjectByName('servo horn')
 const joints=hub.children.filter(o=>o.userData.yaw===1)
 assert.equal(joints.length,2)
 for(let i=-20;i<=20;i++){
   steerModel(car,i/20)
   for(const joint of joints){
     const pin=joint.localToWorld(new Vector3(-arm,-r.drop,0))
     close(pin.x,rod.position.x);close(pin.y,rod.position.y)
     close(pin.z,rod.position.z+joint.position.z-r.z)
     close(joint.rotation.y,limit*i/20)
   }
   const pin=rod.worldToLocal(horn.localToWorld(new Vector3(arm,0,0)))
   close(pin.z,r.servoZ-r.z);assert.ok(pin.x>=-.124&&pin.x<.001)
 }
})
test('reverse retraces the exact rear axle arc, including off-centre chassis origins',()=>{
 for(const k of [-1.3,0,1.3]){
   const o={x:.2,z:-.3,r:.8},next=advanceArc(o,.74,k,.07,-.33)
   close(next.r,o.r+.74*k)
   const back=advanceArc(next,-.74,k,.07,-.33)
   for(const coord of ['x','z','r'])close(back[coord],o[coord])
 }
})
const rect=(w,h)=>footprint([[-w,-h],[w,-h],[w,h],[-w,h]])
test('long frames stop short of walls, rugs remain passable and reverse releases the car',()=>{
 for(const theme of [0,1,2]){
   const car={id:1,kind:'a',x:0,z:0,s:1,r:0}
   const rug={id:2,kind:'d',idx:0,x:0,z:1.3,r:0,s:1}
   const world=new RoomMotion(theme,[car,rug],()=>rect(.23,.44))
   const moved=world.drive(car,50,0,0,-.28)
   assert.ok(moved>2.8&&moved<=2.82&&world.space(car).clear(car.x,car.z))
   close(world.drive(car,-.62,0,0,-.28),-.62)
   world.drive(car,-50,0,0,-.28)
   assert.ok(car.z>=-1.595&&car.z< -1.57)
 }
})
test('curved swept hull stops before a table even when the final pose would be clear',()=>{
 for(const s of [-1,1]){
   const car={id:1,kind:'a',x:0,z:0,s:1,r:0}
   const table={id:2,kind:'d',idx:3,x:s*1.27,z:1.08,r:.27,s:1}
   const world=new RoomMotion(0,[car,table],o=>o===table?rect(.35,.35):rect(.23,.44))
   const moved=world.drive(car,Math.PI,s,0,-.26)
   assert.ok(moved>.2&&moved<1.6&&!car.on)
   assert.ok(world.space(car).clear(car.x,car.z))
   assert.ok(world.drive(car,-.25,0,0,-.26)<0)
 }
})
