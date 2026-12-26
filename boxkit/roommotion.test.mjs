import test from 'node:test'
import assert from 'node:assert/strict'
import {RoomMotion,footprint} from './roommotion.js'
const box=(w,d)=>footprint([[-w,-d],[w,-d],[w,d],[-w,d]])
const shapes=[box(1.86,1.15),box(1.8,1.15),box(1.32,.74),box(.75,.75),box(.55,.55),box(.44,.44),box(.5,.4),box(.36,.23),box(.65,.32)]
const make=(id,idx,x,z,s=1,r=0)=>({id,kind:'d',idx,x,z,s,r})
const room=(...objects)=>new RoomMotion(0,objects,o=>shapes[o.idx])
test('a single huge pointer jump cannot tunnel through a toy, even along a diagonal',()=>{
 const a=make(1,6,-3,0),b=make(2,6,0,0)
 const m=room(a,b)
 assert.equal(m.move(a,100,0),false)
 assert.ok(a.x< -1&&a.x> -1.04)
 assert.equal(m.move(a,3,.4),false)
 assert.ok(a.x< -1&&Math.abs(.4-a.z)<1e-5)
 assert.equal(m.move(a,-3,0),true)
 assert.ok(m.space(a).clear(a.x,a.z))
})
test('boundaries include rotated extents, rugs are permeable and stay inside',()=>{
 const rug=make(1,0,0,0),o=make(2,2,-2,0,1,.65)
 const m=room(o,rug)
 assert.equal(m.move(o,2,0),true)
 assert.equal(m.move(o,-90,-90),false)
 const [l,r,back]=m.space(o).bounds
 assert.ok(Math.abs(l-o.x)<1e-5&&Math.abs(o.z-back)<1e-5)
 assert.equal(m.move(rug,4,4),false)
 assert.ok(rug.x<=4.78-1.86+1e-6&&rug.z<=3.26-1.15+1e-6)
})
test('reject rotation and expansion through adjacent furniture',()=>{
 const a=make(1,2,0,0),b=make(2,6,0,1.23)
 const m=room(a,b)
 assert.equal(m.turn(a,Math.PI/2),false)
 assert.equal(m.turn(a,0,1.4),false)
 assert.equal(a.r,0);assert.equal(a.s,1)
 assert.equal(m.turn(a,0,.84),true)
})
test('small decoration snaps on a free table and moves with it, then can slide off',()=>{
 const a=make(1,7,-2,0),t=make(2,3,0,0),b=make(3,7,3,0)
 assert.equal(room(a,t,b).move(a,0,0),true)
 assert.equal(a.on,t.id)
 assert.equal(room(a,t,b).move(t,.9,.5),true)
 assert.ok(a.x===t.x&&a.z===t.z)
 assert.equal(room(a,t,b).move(b,.9,.5),false)
 assert.equal(b.on,undefined)
 assert.equal(room(a,t,b).move(a,.87,.6),false)
 assert.equal(room(a,t,b).move(a,-2,.5),true)
 assert.equal(a.on,undefined)
})
test('new objects find space outside crowded areas',()=>{
 const items=[make(1,2,0,0)]
 for(let i=2;i<24;i++){
   const o=make(i,6,0,0)
   const m=room(...items)
   assert.ok(m.place(o,[[0,0]]));assert.ok(m.space(o).clear(o.x,o.z))
   items.push(o)
 }
 let seed=74;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let k=0;k<700;k++){
    let item=items[Math.floor(rand()*items.length)]
    const m=room(...items)
    m.move(item,rand()*14-7,rand()*10-5)
    assert.ok(m.space(item).clear(item.x,item.z))
 }
})
