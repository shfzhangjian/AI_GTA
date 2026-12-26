import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4,Vector3} from 'three'
import {blank,addSheet} from './craftdata.js'
import {carExample} from './carExample.js'
import {axles,drill,driveInfo,gearDepth,innerZ,outerZ,mountWheel,mountShaft,fitDevice,installGear,circle,wheelFrom,distance} from './chassis.js'
import {attachCar,carPose,spinCar,switchCar} from './powertrain.js'
import {contains} from './cutgeometry.js'

test('drilling cuts a through hole, snaps to the center and captures the drawn piece',()=>{
 const d=blank(),p=addSheet(d,3)
 p.r=[circle([1,.78],.62)]
 p.ink=[{c:'#222222',face:1,pts:[[1,.3],[1,.5]],w:.03}]
 assert.equal(wheelFrom(p),null)
 assert.equal(drill(p,[1.14,.7]),'')
 assert.equal(contains(p.r,[1,.78]),false)
 assert.ok(drill(p,[1,.78]))
 const wheel=wheelFrom(p)
 assert.equal(wheel.stock,3)
 assert.ok(distance(wheel.xy,[1,.78])<1e-7)
 p.ink[0].pts[0][1]=0
 assert.equal(wheel.ink[0].pts[0][1],.3)
 assert.equal(wheel.r.length,2)
 const empty=addSheet(d)
 assert.ok(drill(empty,[-2.96,0]))
 assert.ok(mountShaft(empty,null))
 assert.equal(drill(empty,[-1,-1]),'')
 assert.equal(drill(empty,[1,-1.08]),'')
 assert.equal(empty.bores[1].xy[1],-1)
 assert.equal(mountShaft(empty,empty.bores[0]),'')
 assert.equal(mountWheel(empty,empty.bores[0],wheel),'')
 assert.ok(drill(empty,[-1.4,-1]))
})
test('drive requires power components, aligned gear, two wheel pairs and ground clearance',()=>{
 const base=carExample()
 assert.ok(driveInfo(base).ready)
 assert.ok(!driveInfo(base).on)
 assert.equal(gearDepth(base.parts[0]),outerZ)
 for(const change of [
   p=>delete p.power.motor,p=>delete p.power.switch,p=>delete p.power.battery,
   p=>p.power.wired=false,p=>p.bores[0].gear=false,p=>p.bores[1].shaft=false,
   p=>delete p.bores[0].wheel,p=>p.power.motor[1]+=.4,p=>p.r[0][2][1]=-3
 ]){
   const d=structuredClone(base)
   change(d.parts[0])
   assert.ok(!driveInfo(d).ready)
   assert.ok(driveInfo(d).reason)
 }
 const p=base.parts[0],a=axles(p)
 assert.ok(installGear(p,a[1]))
 assert.ok(fitDevice(p,'switch',p.power.battery))
 assert.equal(fitDevice(p,'motor',[1.68,-.04]),'')
 assert.ok(!p.power.wired&&!a[0].gear)
 assert.equal(installGear(p,a[1]),'')
 a[1].wheel.outer=.9
 assert.equal(gearDepth(p),innerZ)
})
test('different wheel radii set the contact plane, with no unglued scraps in the driving model',()=>{
 const d=carExample(),p=d.parts[0]
 p.bores[1].wheel.radius=.73
 const scrap=addSheet(d)
 p.m=new Matrix4().makeRotationX(.9).setPosition(2,3,1).toArray()
 const model=new Group()
 for(const q of [p,scrap]){
   const n=new Group()
   n.userData.pid=q.id;n.applyMatrix4(new Matrix4().fromArray(q.m));model.add(n)
 }
 const car=carPose(d,model)
 assert.equal(model.children.length,1)
 car.updateMatrixWorld()
 const [a,b]=p.bores.map(h=>new Vector3(...h.xy,0).applyMatrix4(model.children[0].matrixWorld))
 assert.ok(Math.abs(b.y-a.y-.10)<1e-6&&b.z>a.z)
})
test('one wheel revolution produces one opposite motor revolution; switch is per instance',()=>{
 const d=carExample(),p=d.parts[0],g=new Group()
 attachCar(g,p,true,()=>new Group())
 const rotating=[]
 g.traverse(o=>{if(o.userData.roll)rotating.push(o)})
 const initial=rotating.map(o=>o.rotation.z)
 assert.equal(rotating.length,4)
 spinCar(g,.63*2*Math.PI)
 rotating.forEach((o,i)=>{
   const change=o.rotation.z-initial[i]
   assert.ok(Math.abs(change-(o.userData.roll.rate>0?1:-1)*2*Math.PI)<1e-6)
 })
 const other=g.clone(true)
 switchCar(other,true)
 const visible=t=>t.children.find(q=>'carSwitch' in q.userData&&q.visible).userData.carSwitch
 assert.equal(visible(g),false)
 assert.equal(visible(other),true)
})
