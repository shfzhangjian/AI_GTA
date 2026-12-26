import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,Matrix4} from 'three'
import {cabinVan} from './cabinExample.js'
import {driveInfo,drill} from './chassis.js'
import {pierce,closePort,busy,linkCable,unlinkCable,harnessClear,wiringClear} from './feedthrough.js'
import {ids,copy,group,shift,addSheet,blank,flex} from './craftdata.js'
import {named,scoreBody,faceToFront,insertThrough} from './van.js'
import {motorSeat,fitMount,fitGear} from './mounts.js'
import {contains} from './cutgeometry.js'
import {equipRemote,remoteReady,takeOff} from './rcKit.js'

test('complete example uses real cutouts, interior mounts and one switch outside',()=>{
 const d=cabinVan(),p=named(d,'near'),q=named(d,'roof')
 assert.ok(driveInfo(d).ready&&!driveInfo(d).on)
 assert.equal(p.devices.motor.face,-1)
 assert.equal(q.devices.battery.face,-1)
 assert.equal(p.devices.switch.face,1)
 assert.ok(wiringClear(d))
 assert.equal(p.ports.length,2)
 for(const {xy} of p.ports){
   assert.ok(busy(p,p.id,xy))
   assert.ok(!contains(p.r,xy)&&contains([p.r[0]],xy))
   assert.ok(closePort(p,p,xy))
 }
 const before=structuredClone(d)
 for(const at of [[.64,.13],[-1.43,.02],[2.28,0],p.ports[0].xy,p.bores[0].xy]){
   assert.ok(pierce(d,p,p,at))
   assert.deepEqual(before,d)
 }
 const loose=addSheet(d,2)
 assert.ok(pierce(d,p,loose,[0,0]))
})
test('crossing a wall requires a real unused port, the correct side and no repeats',()=>{
 const d=cabinVan(),p=named(d,'near'),xy=p.ports[0].xy
 const past={pid:p.id,xy,from:-1}
 p.power.on=true
 assert.equal(unlinkCable(p,0),'')
 assert.ok(!busy(p,p.id,xy)&&!p.power.on&&!driveInfo(d).ready&&wiringClear(d))
 const snap=structuredClone(d)
 for(const via of [[],[{...past,xy:[.1,.2]}],[{...past,from:1}],[{...past,xy:p.ports[1].xy}],[past,{...past,from:1},past]]){
   assert.ok(linkCable(d,p,'B+','S1',via))
   assert.deepEqual(d,snap)
 }
 assert.equal(closePort(p,p,xy),'')
 assert.ok(contains(p.r,xy))
 assert.equal(pierce(d,p,p,xy),'')
 assert.equal(linkCable(d,p,'S1','B+',[{...past,from:1}]),'')
 assert.ok(wiringClear(d)&&driveInfo(d).ready)
})
test('copies retain the sockets, routes and port owners after rotating, moving and saving',()=>{
 const d=cabinVan(),p=named(d,'near'),q=ids(d,copy(d,p.id))
 const c=group(d,q.id)
 assert.equal(c.length,5)
 assert.ok(q.power.routes.every(r=>r.via.every(v=>v.pid===q.id)))
 assert.ok(c.some(v=>v.devices?.battery?.owner===q.id))
 shift(c,new Matrix4().makeRotationY(-1.12).setPosition(9,3,0))
 assert.ok(wiringClear(JSON.parse(JSON.stringify(d))))
 assert.ok(!unlinkCable(q,1))
 assert.equal(q.power.routes.length,2)
 assert.equal(p.power.routes.length,3)
 assert.ok(wiringClear(d))
})
test('editing check catches a displaced end, a removed port and a new obstruction',()=>{
 const d=cabinVan(),p=named(d,'near'),path=p.power.routes[2].path
 const first=path[0].slice()
 path[0][0]+=.02
 assert.ok(!harnessClear(d,p))
 path[0]=first
 const port=p.ports.pop()
 assert.ok(!harnessClear(d,p))
 p.ports.push(port)
 assert.ok(harnessClear(d,p))
 const obstacle=addSheet(d,0,.39,.39)
 obstacle.m=new Matrix4().setPosition(new Vector3(...path[Math.floor(path.length/2)])).toArray()
 assert.ok(!harnessClear(d,p))
})
for(const depth of [.86,1.2])test('hand folded sheet has a usable motor snap and wiring at width '+depth,()=>{
 const d=blank(),sheet=addSheet(d)
 assert.equal(scoreBody(d,sheet,depth),'')
 for(const l of d.links)assert.ok(flex(d,l,90,true))
 const p=named(d,'near'),q=named(d,'far'),r=named(d,'roof')
 faceToFront(d,p)
 const y=-1.748,c=-(2.025+depth/2)*.5
 const source=named(cabinVan(0,false),'near')
 for(const x of [-1.86,1.86]){
   assert.equal(drill(p,[x,y]),'')
   assert.equal(drill(q,[x,-y]),'')
   assert.equal(insertThrough(d,p,p.bores.at(-1)),'')
   for(const key of ['wheel','back'])p.bores.at(-1)[key]=structuredClone(source.bores[0][key])
 }
 const snapshot=structuredClone(d),xy=motorSeat(d,p,p,-1,p.bores[0])
 assert.deepEqual(d,snapshot)
 assert.ok(xy)
 if(depth===1.2)assert.ok(xy[0]>-1.86)
 assert.equal(fitMount(d,p,'motor',p,-1,xy),'')
 assert.equal(fitGear(d,p,p.bores[0]),'')
 assert.equal(fitMount(d,p,'battery',r,-1,[-.1,0]),'')
 assert.equal(fitMount(d,p,'switch',p,1,[.64,c+.13]),'')
 const via=[[.15,c-.15],[1.24,c+.08]].map((xy,i)=>{
   assert.equal(pierce(d,p,p,xy),'')
   return {pid:p.id,xy,from:i?1:-1}
 })
 assert.equal(linkCable(d,p,'B+','S1',[via[0]]),'')
 assert.equal(linkCable(d,p,'S2','M+',[via[1]]),'')
 assert.equal(linkCable(d,p,'M-','B-'),'')
 assert.ok(driveInfo(d).ready&&wiringClear(d))
 assert.equal(equipRemote(d,p),'')
 assert.ok(remoteReady(p)&&wiringClear(d))
 assert.ok(!takeOff(p,'rx',d)&&wiringClear(d))
 assert.ok(!takeOff(p,'all',d)&&wiringClear(d))
})
