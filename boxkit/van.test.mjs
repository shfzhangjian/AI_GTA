import test from 'node:test'
import assert from 'node:assert/strict'
import {readyVan,scoreBody,faceToFront,named,insertThrough} from './van.js'
import {driveInfo,mountWheel,drill,wheelCount,mountShaft} from './chassis.js'
import {blank,addSheet,flex,ids,copy,group} from './craftdata.js'
import {opposite,intact} from './twinAxle.js'
import {carBlocked} from './papermotion.js'
import {connect,disconnect} from './wiring.js'

for(const width of [.86,1.2])test('original packaging folds into parallel supports '+width,()=>{
 const d=blank(),sheet=addSheet(d,2)
 sheet.ink=[{face:1,c:'#227799',w:.05,pts:[[-1,-1],[1,-1]]}]
 assert.equal(scoreBody(d,sheet,width),'')
 for(const l of d.links)assert.ok(flex(d,l,90,true))
 const p=named(d,'near'),q=named(d,'far')
 faceToFront(d,p)
 assert.equal(p.stock,2)
 assert.deepEqual(p.ink,sheet.ink)
 for(const x of [-1.65,1.65]){
   assert.equal(drill(p,[x,-1.74]),'')
   const h=p.bores.at(-1)
   assert.ok(insertThrough(d,p,h))
   assert.ok(!h.shaft)
   const mate=opposite(d,p,h.xy)
   assert.equal(mate.part,q)
   assert.ok(Math.abs(mate.depth+width)<1e-6)
   assert.equal(drill(q,mate.xy),'')
   assert.equal(insertThrough(d,p,h),'')
   assert.ok(intact(d,p,h))
   assert.equal(carBlocked(d,p),false)
 }
})
test('copy remaps both axle endpoints and owns independent wheels and connections',()=>{
 const d=readyVan(),p=named(d,'near')
 assert.equal(wheelCount(p),4)
 const i=copy(d,p.id),q=ids(d,i)
 assert.ok(intact(d,q,q.bores[0]))
 assert.notEqual(q.bores[0].twin.pid,p.bores[0].twin.pid)
 assert.ok(group(d,q.id).includes(ids(d,q.bores[0].twin.pid)))
 delete q.bores[0].back
 assert.equal(wheelCount(q),3)
 assert.equal(wheelCount(p),4)
 assert.equal(disconnect(q,1),'')
 assert.ok(!q.power.wired&&p.power.wired)
})
test('far rim clearance and both sides of each axle are required',()=>{
 const d=readyVan(),p=named(d,'near'),h=p.bores[1]
 assert.equal(carBlocked(d,p),false)
 assert.ok(driveInfo(d).ready)
 const wheel=h.back
 delete h.back
 assert.equal(driveInfo(d).ready,false)
 assert.ok(mountWheel(p,h,{...wheel,radius:.65},-1))
 assert.equal(mountWheel(p,h,wheel,-1),'')
 assert.ok(driveInfo(d).ready)
 h.back.radius=.65
 assert.ok(!driveInfo(d).ready)
 const other={xy:[1.99,-.76]}
 delete h.wheel
 assert.ok(mountShaft(p,other))
})
test('single-wire removal cuts power, reversing motor terminals reverses drive',()=>{
 const d=readyVan(),p=named(d,'near')
 p.power.on=true
 assert.equal(driveInfo(d).direction,1)
 assert.equal(disconnect(p,2),'')
 assert.ok(!driveInfo(d).ready&&!p.power.on)
 assert.equal(disconnect(p,1),'')
 assert.equal(connect(p,'S2','M-'),'')
 assert.equal(connect(p,'M+','B-'),'')
 assert.equal(driveInfo(d).direction,-1)
})
