import {fresh,makeRun,update,walkTo,destination,goFloor,checkPlan,needed,carts,goods,report,undo,use,route,fixtures,clear} from '../src/sim.js'
import assert from 'node:assert/strict'
const setup=[{id:'mom',cart:'classic',nav:true}]
for(const mode of ['list','limit','open']){
 let plan=fresh()
 plan.mission.mode=mode
 assert.equal(checkPlan(plan),'')
 const r=makeRun(plan,setup),p=r.players[0]
 for(let n=0;n<14&&!r.done;n++){
   const {local}=destination(r,p)
   assert.ok(local)
   walkTo(r,p,local)
   for(let i=0;i<1350&&p.auto;i++)update(r,[],1/60)
   assert.ok(!p.auto,'path complete')
   if(p.choice!=null)goFloor(r,p,p.choice)
   for(let i=0;i<45;i++)update(r,[],1/60)
 }
 console.log(mode,p.bag,p.floor,p.finish)
 assert.ok(r.done)
}
let plan=fresh()
plan.mission.mode='limit'
let r=makeRun(plan,setup),p=r.players[0]
const display=r.levels[0].find(s=>s.i===10)
use(r,p,display)
assert.equal(p.bag[0].paid,3.9)
r.time=65;p.cd=0
use(r,p,display)
assert.equal(p.bag[1].paid,6.8)
assert.ok(report(r.m,p).costly)
undo(r,p)
assert.ok(!report(r.m,p).costly)
p.cart='swift';p.x=-9;p.z=8;p.angle=Math.PI/2
for(let i=0;i<60;i++)update(r,[{x:1,dash:true}],1/60)
update(r,[{z:-1,dash:true}],1/60)
assert.equal(p.spills,1)
assert.equal(r.drops.length,1)
p.cd=0;use(r,p,r.drops[0])
assert.equal(r.drops.length,0)
assert.equal(p.bag[0].paid,3.9)
plan.mission.budget=1;assert.ok(checkPlan(plan))
for(let seed=0;seed<16;seed++){
  plan.floors[0].slots.forEach((s,i)=>s.rot=!!(seed&(1<<(i%4))))
  let level=fixtures(plan,0)
  for(const obj of level){
   const path=route(level,{x:0,z:8},obj)
   const end=path.at(-1)
   assert.ok(end&&Math.abs(end.x-obj.x)<obj.w+1.3&&Math.abs(end.z-obj.z)<obj.h+1.3)
  }
}
console.log('all checks passed')
// Having the correct goods is only the first step. Check every till guard
// explicitly and make four independent players reach and pay at the counter.
const multi=makeRun(fresh(),['mom','gran','man','student'].map((id,i)=>({id,cart:['classic','max','swift','classic'][i],nav:i!==1})))
multi.queues=false
for(const v of multi.players){
 v.bag=multi.m.list.map(({id},uid)=>({id,uid,paid:goods[id].price}))
 const till=multi.levels[0].find(o=>o.type==='cash')
 v.z=-5;v.x=0
 use(multi,v,till)
 assert.equal(v.finish,0)
 v.cd=0;v.floor=1;v.x=till.x;v.z=till.z-1.8
 use(multi,v,till)
 assert.equal(v.finish,0)
 v.cd=0;v.floor=0;v.z=-8;v.x=-.25
 walkTo(multi,v,till)
 for(let step=0;v.auto&&step<2200;step++)update(multi,[],1/90)
 assert.ok(!v.auto)
 assert.equal(v.finish,0)
 assert.equal(multi.done,false)
 use(multi,v)
 assert.ok(v.finish)
}
assert.equal(multi.done,true)
assert.ok(multi.players[0].finish<multi.players[3].finish)
console.log('four players, physical delivery and separate payments passed')
