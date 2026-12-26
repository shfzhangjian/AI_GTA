import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4,Vector3} from 'three'
import {cabinVan} from './cabinExample.js'
import {named} from './van.js'
import {fitMount,fitGear} from './mounts.js'
import {driveInfo,axles,panelFrame} from './chassis.js'
import {pierce,linkCable,busy,outerFace} from './feedthrough.js'
import {cablesClear} from './cableRoute.js'
import {contains} from './cutgeometry.js'
import {carBlocked} from './papermotion.js'
import {attachCar,carPose,spinCar,switchCar} from './powertrain.js'
import {addHarness} from './harness.js'

// Use the editable folded chassis and its actual wheels, with no devices,
// holes for cables, or precomputed wire paths supplied by the example.
const layouts=[
 {
   name:'far motor, roof switch, near and roof eyelets',
   motor:['far',[-1.43,-.02]],axle:0,
   battery:['near',[.22,.12]],toggle:['roof',[.22,0]],direction:1,
   holes:[['near',[1.15,.30]],['roof',[-.65,.17]]]
 },
 {
   name:'front axle running in reverse, tail switch, far and tail eyelets',
   motor:['near',[1.43,.02]],axle:1,
   battery:['far',[-.5,-.1]],toggle:['tail',[0,0]],direction:-1,
   holes:[['far',[-1.47,-.24]],['tail',[.61,.03]]]
 },
 {
   name:'nose switch, one lead passes through roof, far wall and nose in order',
   motor:['near',[-1.43,.02]],axle:0,
   battery:['roof',[0,0]],toggle:['nose',[0,0]],direction:1,
   holes:[['roof',[1.1,.12]],['far',[1.3,-.24]],['nose',[-.73,.2]],['near',[1,.06]]]
 }
]

function checkCrossings(doc,owner){
 const paths=owner.power.routes.map(r=>r.path)
 assert.ok(cablesClear(doc,owner,paths))
 for(const {via,path} of owner.power.routes){
   let last=0
   for(const {pid,xy,from} of via){
     assert.ok(busy(owner,pid,xy))
     const panel=doc.parts.find(p=>p.id===pid),frame=panelFrame(owner,panel)
     const hole=new Vector3(...xy,0).applyMatrix4(frame)
     const entry=new Vector3(0,0,from).transformDirection(frame)
     const i=path.findIndex(pt=>new Vector3(...pt).distanceTo(hole)<1e-6)
     assert.ok(i>last&&i<path.length-1)
     assert.ok(new Vector3(...path[i-1]).sub(hole).dot(entry)>.06)
     assert.ok(new Vector3(...path[i+1]).sub(hole).dot(entry)<-.06)
     last=i
   }
 }
}

function runMotor(doc,owner,expected){
 assert.ok(driveInfo(doc).ready)
 assert.equal(driveInfo(doc).on,false)
 const model=new Group()
 for(const p of doc.parts){
   const node=new Group()
   node.userData.pid=p.id
   node.applyMatrix4(new Matrix4().fromArray(p.m))
   // Only the canvas-backed wheel artwork is stubbed in Node.
   attachCar(node,p,true,()=>new Group(),doc)
   if(p===owner)addHarness(node,doc,p)
   model.add(node)
 }
 owner.power.on=true
 const info=driveInfo(doc)
 assert.ok(info.on&&info.ready,info.reason)
 assert.equal(info.direction,expected)
 assert.ok(info.speed>0)
 const car=carPose(doc,model)
 assert.notEqual(car,model)
 switchCar(car,true)
 const hubs=[],pins=[],switches=[]
 car.traverse(o=>{
   if(o.userData.carHit?.kind==='shaft')hubs.push(o)
   if(o.name==='gear'&&o.userData.carHit?.kind==='motor')pins.push(o.getObjectByName('rotor'))
   if(o.visible&&'carSwitch' in o.userData)switches.push(o.userData.carSwitch)
 })
 assert.deepEqual(switches,[true])
 assert.equal(hubs.length,2)
 assert.equal(pins.length,1)
 const initial=hubs.map(q=>q.rotation.z)
 const travel=info.direction*info.speed*.25
 spinCar(car,travel)
 const turn=-travel/axles(owner)[0].wheel.radius
 hubs.forEach((q,i)=>assert.ok(Math.abs(q.rotation.z-initial[i]-turn)<1e-6))
 // A mirrored far motor reverses the local Z sign but drives the same axle.
 const axis=owner.power.mounts.motor.pid===owner.id?-1:1
 assert.ok(Math.abs(pins[0].rotation.z*axis+turn)<1e-6)
}

for(const layout of layouts)test(layout.name,()=>{
 const doc=cabinVan(0,false),owner=named(doc,'near')
 assert.ok(!driveInfo(doc).ready)
 function mount(kind,[name,xy],face){
   const panel=named(doc,name)
   assert.equal(fitMount(doc,owner,kind,panel,face,xy),'')
   assert.equal(owner.power.mounts[kind].pid,panel.id)
   assert.equal(panel.devices[kind].face,face)
 }
 mount('motor',layout.motor,-1)
 assert.equal(fitGear(doc,owner,axles(owner)[layout.axle]),'')
 mount('battery',layout.battery,-1)
 mount('switch',layout.toggle,1)
 for(const p of doc.parts)assert.equal(carBlocked(doc,p),false,p.van)
 const ports=layout.holes.map(([name,xy],i)=>{
   const panel=named(doc,name)
   assert.ok(contains(panel.r,xy))
   assert.equal(pierce(doc,owner,panel,xy),'')
   assert.ok(!contains(panel.r,xy))
   return {pid:panel.id,xy,from:(i%2?1:-1)*outerFace(owner,panel)}
 })
 const forward=layout.direction===1
 assert.ok(linkCable(doc,owner,'B+','S1')) // crossing the wall requires a real hole
 assert.equal(linkCable(doc,owner,'B+','S1',ports.slice(0,-1)),'')
 assert.equal(linkCable(doc,owner,'S2',forward?'M+':'M-',ports.slice(-1)),'')
 assert.equal(driveInfo(doc).ready,false)
 assert.equal(linkCable(doc,owner,forward?'M-':'M+','B-'),'')
 assert.equal(owner.power.routes.length,3)
 checkCrossings(doc,owner)
 runMotor(doc,owner,layout.direction)
})
