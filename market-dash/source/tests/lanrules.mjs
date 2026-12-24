import assert from 'node:assert/strict'
import {fresh,makeRun,update,checkPlan,priceAt} from '../src/sim.js'
import {validatePlan,validatePlayer,validateSteering,dispatch,walkCommand} from '../src/lanrules.js'

const base={id:'gran',cart:'classic',nav:true}
const shopper=validatePlayer({...base,n:99,finish:1,bag:['apple']})
assert.deepEqual(shopper,{...base,job:'shopper'})
for(const bad of [null,[],{}, {id:'clerk'},{cart:'__proto__'},{job:'constructor'},{nav:'false'}]){
 assert.throws(()=>validatePlayer(bad&&Object.keys(bad).length?{...base,...bad}:bad),/玩家|人物/)
}
for(const bad of [null,[],{}, {x:1,z:Infinity},{x:NaN,z:1},{x:'1',z:1},{x:1,z:2},{x:0,z:0,dash:1}]){
 assert.equal(validateSteering(bad),null)
}
assert.deepEqual(validateSteering({x:-1,z:.7,dash:true,speed:99}),{x:-1,z:.7,dash:true})

const plan=fresh()
plan.queues=false
const copy=validatePlan(plan)
plan.floors[0].slots[0].override={price:.01,until:999}
plan.mission.list[0].paid=0
plan.players=[shopper]
assert.deepEqual(validatePlan(plan),copy)
plan.floors[0].slots[0].price=999
assert.deepEqual(copy,{...fresh(),queues:false})
for(const change of [
 v=>v.theme='constructor', v=>v.queues='false', v=>v.floors=[],v=>v.floors.length=6,
 v=>v.floors[0].slots.pop(),v=>v.floors[0].name='\n',v=>v.floors[0].name='X'.repeat(11),
 v=>v.floors[0].slots[0].id='__proto__',v=>v.floors[0].slots[0].price=NaN,
 v=>v.floors[0].slots[0].sale=99,v=>v.floors[0].slots[0].seconds=-1,v=>v.floors[0].slots[0].rot=2,
 v=>v.mission.mode='toString',v=>v.mission.list.push(v.mission.list[0]),v=>v.mission.list[0].qty=1.1,
 v=>v.mission.list[0].max=0,v=>v.mission.kinds=15,v=>v.mission.budget=Infinity
]){
 const bad=fresh();change(bad)
 assert.throws(()=>validatePlan(bad),/[\u4e00-\u9fff]/)
}
const layout=fresh()
layout.floors[0].slots.fill(null)
assert.ok(checkPlan(validatePlan(layout)))

const run=makeRun(copy,['shopper','stock','cashier'].map(job=>validatePlayer({...base,job})))
const [p,s,c]=run.players
function tick(t){for(let i=0;i<90*t;i++)update(run,[],1/90)}
const walk=t=>walkCommand(run,p,t)
const act=(action,arg)=>dispatch(run,p,action,arg)
for(const bad of [null,{},[],{floor:0,index:'0'},{floor:1,index:1},{floor:0,index:-1},
 {floor:0,index:1,uid:2},{floor:0,x:Infinity,z:0},{floor:0,x:100,z:0},{floor:0,x:0,z:0,type:'cash'},
 {floor:0,index:10,s:{id:'cake',price:0}}])assert.equal(walk(bad),false)
assert.equal(walkCommand(run,{...p},{floor:0,index:0}),false)
assert.equal(walkCommand(run,c,{floor:0,index:0}),false)
for(const a of ['desk','floor','select','verify','pin','undo','nav','__proto__']){
 for(const arg of [false,[],{},'__proto__','0x1',-1,1.2,Number.MAX_VALUE])assert.equal(act(a,arg),false)
}
assert.equal(act('floor','1'),false)
assert.equal(act('pin','melon'),false)
assert.equal(dispatch(run,s,'pin','apple'),false)
assert.equal(dispatch(run,c,'desk','2'),false)
assert.ok(dispatch(run,c,'desk','1'))
assert.equal(dispatch(run,c,'desk',1),false)
assert.equal(c.counterIndex,1)
assert.ok(dispatch(run,c,'use'))
dispatch(run,c,'undo')
assert.equal(c.actions,1)

assert.ok(walk({floor:0,x:0,z:6}))
assert.deepEqual(p.auto,{x:0,z:6})
assert.ok(act('stop'))
assert.ok(walk({floor:0,index:10}))
tick(2)
assert.equal(p.bag[0].id,'apple')
assert.equal(p.bag[0].paid,3.9)
assert.equal(p.finish,0)
assert.equal(act('pin','apple'),false)
assert.equal(act('undo',{}),false)
const item=p.bag.pop()
const drop={type:'drop',x:p.x,z:p.z,floor:0,owner:s.n,item}
run.drops.push(drop)
assert.equal(walk({floor:0,uid:item.uid}),false)
drop.owner=p.n
assert.ok(walk({floor:0,uid:item.uid}))
assert.equal(walk({floor:0,uid:item.uid}),false)
assert.deepEqual(p.bag,[item])
assert.ok(act('undo','0'))
assert.equal(p.bag.length,0)

assert.ok(walkCommand(run,s,{floor:0,index:10}))
tick(2)
assert.ok(s.adjust)
assert.equal(dispatch(run,s,'select','100'),false)
assert.ok(dispatch(run,s,'next'))
assert.ok(dispatch(run,s,'use'))
assert.equal(priceAt(run.levels[0][10].s,run.time),7.8)
assert.equal(s.actions,1)
assert.equal(dispatch(run,s,'nav'),false)

assert.ok(act('pin','cake'))
tick(8)
assert.equal(p.choice,1)
assert.equal(act('floor',2),false)
assert.ok(act('floor','1'))
assert.equal(p.floor,1)
assert.equal(act('desk',1),false)
assert.equal(walk({floor:0,index:0}),false)
tick(1)
assert.ok(act('cash'))
tick(1)
assert.ok(act('use'))
assert.equal(p.floor,0)

p.bag=run.m.list.map(({id},i)=>({id,paid:5,uid:i+2}))
assert.ok(act('desk',1))
assert.equal(p.finish,0)
tick(10)
assert.equal(p.finish,0)
assert.ok(act('use'))
assert.ok(p.audit)
assert.equal(act('verify',false),false)
assert.equal(act('undo',0),false)
assert.ok(act('verify',String(p.audit.k)))
tick(.25)
assert.ok(act('use'))
assert.ok(run.done)
assert.equal(act('undo'),false)
assert.equal(dispatch(run,c,'use'),false)
console.log('LAN setup, steering, role restrictions, mapped targets, owner-only drops, lifts, audit and checkout passed')
