import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4,Vector3} from 'three'
import {readyVan,named,scoreBody,faceToFront} from './van.js'
import {fitMount,fitGear,removeGear,unmount} from './mounts.js'
import {axles,driveInfo,volumes,gearStation,distance,circle,partKeys} from './chassis.js'
import {attachCar,spinCar,switchCar} from './powertrain.js'
import {carBlocked} from './papermotion.js'
import {standardWires} from './wiring.js'
import {blank,addSheet,copy,ids,flex} from './craftdata.js'
import {traceCable,cablesClear} from './cableRoute.js'
import {plugs} from './harness.js'

const eq=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,x+' != '+y)
function build(far=false){
 const d=readyVan(),p=named(d,'near'),m=named(d,far?'far':'near'),r=named(d,'roof')
 for(const kind of partKeys)if(p.power?.[kind])assert.equal(unmount(d,p,kind),'')
 const h=axles(p)[0]
 assert.equal(fitMount(d,p,'motor',m,-1,[-1.43,far?-.12:.12]),'')
 assert.equal(fitGear(d,p,h),'')
 assert.equal(fitMount(d,p,'battery',r,-1,[-.1,0]),'')
 assert.equal(fitMount(d,p,'switch',p,1,[.64,.13]),'')
 if(!p.ports?.length){
   p.ports=[{xy:[.15,-.15]},{xy:[1.1,.2]}]
   p.r=[...p.r,...p.ports.map(q=>circle(q.xy,.094).reverse())]
 }
 return {d,p,m,r,h}
}
function wire(d,p){
 const wires=standardWires()
 const sockets=Object.fromEntries(plugs(d,p).map(k=>[k.id,k]))
 const routes=[]
 for(const [i,[a,b]] of wires.entries()){
   const via=i<2?[{pid:p.id,xy:p.ports[i].xy,from:i===0?-1:1}]:[]
   const {path,error}=traceCable(d,p,sockets[a],sockets[b],via,routes.map(r=>r.path))
   assert.ok(path,error)
   routes.push({via,path})
 }
 assert.ok(cablesClear(d,p,routes.map(r=>r.path)))
 Object.assign(p.power,{wires,routes,wired:true,on:true})
}
function render(d){
 const root=new Group(),hits=[]
 for(const p of d.parts){
   const panel=new Group()
   panel.applyMatrix4(new Matrix4().fromArray(p.m))
   attachCar(panel,p,true,()=>new Group(),d)
   root.add(panel)
 }
 root.updateMatrixWorld()
 root.traverse(o=>{if(o.userData.carHit)hits.push(o)})
 return {root,kind:k=>hits.filter(o=>o.userData.carHit.kind===k)}
}
for(const far of [false,true])test('interior pinion and driven gear share a plane on the '+(far?'far':'near')+' wall',()=>{
 const {d,p,m,r,h}=build(far)
 const axis=far?1:-1
 eq(distance(p.power.motor,h.xy),.78)
 eq(p.power.motor[1],.02)
 eq(gearStation(p).z,far?-1.102:-.338)
 assert.equal(m.devices.motor.face,-1)
 assert.equal(m.devices.motor.owner,p.id)
 assert.equal(volumes(r).filter(v=>v.kind==='battery'&&v.z<0).length,1)
 assert.equal(volumes(p).filter(v=>v.kind==='battery').length,0)
 assert.equal(volumes(m).filter(v=>v.kind==='motor'&&v.z<0).length,2)
 assert.equal(volumes(p).find(v=>v.kind==='gear').z,gearStation(p).z+.052*axis)
 assert.equal(carBlocked(d,p),false)
 assert.equal(carBlocked(d,m),false)
 wire(d,p)
 assert.ok(driveInfo(d).ready)
 const {root,kind}=render(d)
 assert.equal(kind('battery').length,1)
 assert.equal(kind('battery')[0].userData.carHit.pid,r.id)
 const wheel=kind('gear')[0],pinion=kind('motor').find(o=>o.name==='gear')
 assert.equal(kind('gear').length,1)
 assert.equal(kind('motor').length,2)
 for(const obj of [wheel,pinion]){
   assert.equal(obj.userData.carHit.pid,m.id)
   eq(obj.getWorldPosition(new Vector3()).z,gearStation(p).z)
   eq(new Vector3(0,0,1).transformDirection(obj.matrixWorld).z,axis)
 }
 eq(pinion.getWorldPosition(new Vector3()).distanceTo(wheel.getWorldPosition(new Vector3())),.78)
 const a=wheel.parent.rotation.z
 spinCar(root,.56)
 eq(wheel.parent.rotation.z-a,-1)
 eq(pinion.getObjectByName('rotor').rotation.z,axis)
 assert.equal(kind('switch').find(o=>o.visible).userData.carSwitch,true)
 switchCar(root,false)
 assert.equal(kind('switch').find(o=>o.visible).userData.carSwitch,false)
})
test('only the matched pinion at pitch distance can mesh across panels',()=>{
 const {d,p,m}=build(true)
 const device=m.devices.motor
 assert.equal(carBlocked(d,p),false)
 device.owner=123456
 assert.equal(carBlocked(d,p),true)
 device.owner=p.id
 device.xy[1]+=.035
 assert.equal(carBlocked(d,p),true)
 device.xy[1]-=.035
 const previous=m.m
 m.m=new Matrix4().makeTranslation(0,0,.02).multiply(new Matrix4().fromArray(m.m)).toArray()
 assert.equal(carBlocked(d,p),true)
 m.m=previous
 assert.equal(carBlocked(d,p),false)
})
test('failed mounts leave the previous power, devices, gears and wiring unchanged',()=>{
 const {d,p,r,h}=build()
 wire(d,p)
 const f=named(d,'far'),scrap=addSheet(d)
 const snapshot=structuredClone(d)
 for(const args of [
   ['battery',scrap,1,[0,0]],['battery',p,-1,[-1.38,.1]],
   ['battery',r,-1,[2.04,0]],['switch',p,-1,[0,.3]],
   ['motor',r,-1,[0,0]],['motor',f,1,[1.42,0]],
   ['switch',f,1,[1.43,.44]] // hits the wheel on the far outside
 ]){
   assert.ok(fitMount(d,p,...args),args[0])
   assert.deepEqual(d,snapshot)
 }
 assert.ok(fitGear(d,p,p.bores[1]))
 assert.ok(h.gear)
 assert.equal(fitMount(d,p,'battery',p,-1,[.2,.4]),'')
 assert.ok(!r.devices)
 assert.deepEqual(p.power.wires,[])
 assert.deepEqual(p.power.routes,[])
 assert.ok(!p.power.wired&&!p.power.on)
})
test('holes under a housing, a blocking scrap, and gear obstruction are detected',()=>{
 const {d,p,h}=build()
 assert.equal(fitMount(d,p,'switch',p,1,[.64,.13]),'')
 assert.ok(fitMount(d,p,'switch',p,1,[1.1,.2]))
 const sheet=addSheet(d,0,.32,.34)
 sheet.m=new Matrix4().makeTranslation(.64,.13,.18).toArray()
 assert.ok(fitMount(d,p,'switch',p,1,[.64,.13]))
 assert.equal(removeGear(p),'')
 sheet.m=new Matrix4().makeTranslation(h.xy[0]+.29,h.xy[1],-.39).toArray()
 assert.ok(fitGear(d,p,h))
 assert.ok(!h.gear)
})
test('installation follows connected panels, copies remap ids and disassembly opens the circuit',()=>{
 const {d,p,r,h}=build()
 assert.equal(fitMount(d,p,'switch',r,1,[.54,.06]),'')
 wire(d,p)
 assert.ok(driveInfo(d).ready)
 const clone=ids(d,copy(d,p.id))
 assert.notEqual(clone.power.mounts.switch.pid,r.id)
 assert.equal(ids(d,clone.power.mounts.switch.pid).devices.switch.owner,clone.id)
 assert.equal(unmount(d,p,'motor'),'')
 assert.ok(!h.gear&&!p.devices?.motor&&!p.power.mounts.motor&&!p.power.motor)
 assert.ok(!p.power.on&&!p.power.wired)
 assert.ok(clone.power.on&&clone.power.wired)
})
test('broken mounting addresses and incomplete route sets cannot run',()=>{
 for(const fault of [
   ({p})=>p.power.routes.pop(),
   ({p})=>p.power.routes[1].path=[],
   ({p})=>p.power.mounts.motor.pid=99,
   ({r})=>delete r.devices.battery,
   ({r})=>r.devices.battery.face=1,
   ({p})=>p.power.battery[0]+=1
 ]){
   const scene=build()
   wire(scene.d,scene.p)
   assert.ok(driveInfo(scene.d).ready)
   fault(scene)
   assert.ok(!driveInfo(scene.d).ready)
 }
})
test('an offset player-cut van takes its switch on the roof outside only',()=>{
 const d=blank(),sheet=addSheet(d,1)
 assert.equal(scoreBody(d,sheet,1.2),'')
 for(const link of d.links)assert.ok(flex(d,link,90,true))
 const p=named(d,'near'),roof=named(d,'roof')
 faceToFront(d,p)
 assert.ok(p.r[0].every(pt=>pt[1]<0))
 assert.ok(fitMount(d,p,'switch',roof,-1,[.2,0]))
 assert.equal(fitMount(d,p,'switch',roof,1,[.2,0]),'')
})
