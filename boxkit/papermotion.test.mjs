import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,Matrix4} from 'three'
import {mover,intersects,clearTurn} from './papermotion.js'
import {fitPart} from './mechanism.js'
import {blank,addSheet,separate,group,markFold,flex,shift,tr,copy,ids} from './craftdata.js'
import {cutRegion} from './cutgeometry.js'
import {stencils} from './stencils.js'
const v=(...args)=>new Vector3(...args)
const box=(x,y,z,w=2,h=2)=>{
 const a=addSheet(blank(),0,w,h)
 a.m=new Matrix4().makeTranslation(x,y,z).toArray()
 return a
}
test('continuous drag stops at the edge and glides, including after a cut',()=>{
 const doc=blank(),p=addSheet(doc)
 const [a,b]=separate(doc,p,[[.1,-3],[.1,3]])
 const move=mover([b],[a])
 assert.equal(a.m[14],b.m[14])
 const step=move(v(-300,0,0),v(0,0,1))
 assert.ok(step.x<0&&step.x>-.5)
 shift([b],tr(step))
 assert.ok(!intersects([a],[b]))
 const glide=move(v(-2,1,0),v(0,0,1))
 assert.ok(glide.x>-.001&&glide.y>.999)
})
test('holes are empty and depth changes stop at the surface',()=>{
 const a=box(0,0,0,6,6),p=box(0,0,2,1,1)
 a.r.push([[-1,-1],[-1,1],[1,1],[1,-1]])
 assert.equal(mover([p],[a])(v(0,0,-7)).z,-7)
 p.m[12]=2
 assert.ok(Math.abs(mover([p],[a])(v(0,0,-7)).z+1.938)<.001)
})
test('a standing panel obstructs a flat part; an elevated panel can slide across',()=>{
 const panel=box(0,0,0),other=box(-2,0,0)
 panel.m=new Matrix4().makeRotationY(Math.PI/2).toArray()
 assert.ok(mover([other],[panel])(v(7,0,0)).x<1)
 other.m[14]=1.4
 assert.equal(mover([other],[panel])(v(7,0,0)).x,7)
})
test('flip is rejected if its arc clips another part despite clear end poses',()=>{
 const p=box(0,0,0),block=box(0,0,.67)
 assert.equal(clearTurn([p],[block],v(),v(0,1,0),180),false)
 assert.equal(clearTurn([p],[block],v(),v(0,0,1),180),true)
})
test('fold cannot swing through a separate raised piece',()=>{
 const doc=blank(),p=addSheet(doc)
 const l=markFold(doc,p,[0,-3],[0,3])
 const q=addSheet(doc,0,.2,.2);q.m=new Matrix4().makeTranslation(0,0,1).toArray()
 assert.equal(flex(doc,l,172,true),false)
 assert.equal(l.angle,0)
})
test('gear pitch, direction, overlap rejection, copies, and frame clearance',()=>{
 const doc=blank(),p=addSheet(doc)
 for(let x of [-1,-.19,.53])assert.equal(fitPart(doc,p,[x,0],1,0),'')
 assert.deepEqual(p.gears.map(g=>g.spin),[1,-1,1])
 assert.ok(fitPart(doc,p,[-.26,0],1,2))
 const id=copy(doc,p.id)
 assert.ok(!intersects(group(doc,id),[p]))
 assert.equal(ids(doc,id).gears.length,3)
})
test('each stencil punches exactly one intact insert and one frame',()=>{
 assert.equal(stencils.length,16)
 for(let {points,name} of stencils){
   const cut=cutRegion(box(0,0,0,6,4).r,points,true,.031)
   assert.deepEqual(cut.map(r=>r.length),[2,1],name)
 }
})
