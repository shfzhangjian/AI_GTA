import assert from 'node:assert/strict'
import {fresh,makeRun,priceAt,use,goFloor,walkTo,update,diffAngle} from '../src/sim.js'
import {cashCommand,stockCommand,review,tills} from '../src/jobs.js'
import {snapshot,playback} from '../src/wire.js'
import {stepWander,wanderers} from '../src/wander.js'

const plan=fresh()
plan.queues=false
plan.floors[0].slots[4]=null
plan.floors[0].slots[0].rot=true
const setup=['shopper','stock','cashier','shopper'].map((job,i)=>({
 job,id:i?'gran':'student',cart:i?'max':'swift',nav:true
}))
const run=makeRun(plan,setup),[p,s,c,q]=run.players
const view=makeRun(plan,setup),client=playback(view),[a,b,d,e]=view.players
const shelf=(r,i)=>r.levels[0].find(o=>o.i===i)
const apple=shelf(run,10),display=shelf(view,10),melon=shelf(view,0)
const json=o=>JSON.parse(JSON.stringify(o))
function advance(t){
 for(let i=0;i<Math.round(t*90);i++){
  update(run,[],1/90)
  stepWander(run,1/90)
 }
}
function send(){
 const sent=json(snapshot(run))
 assert.equal(sent.events.length,run.events.length)
 run.events.length=0
 view.events.length=0
 client.receive(sent)
 client.frame(.05)
 assert.deepEqual(json(snapshot(view)),sent)
}
function reconnect(){
 const copy=makeRun(plan,setup)
 playback(copy).receive(json(snapshot(run)))
 assert.deepEqual(json(snapshot(copy)),json(snapshot(run)))
 return copy
}
wanderers(run,0)[0].path=[{x:-4,z:-2.65}]
advance(.1)
send()
assert.equal(a.local,display)
assert.equal(a.goal,display)
assert.equal(view.players[1],b)
const crowd=wanderers(view,0),initial=crowd[0].x
stepWander(view,.2)
assert.equal(crowd[0].x,initial)
walkTo(run,p,{x:0,z:8.6})
send()
assert.deepEqual(a.auto,{x:0,z:8.6})
p.auto=null
p.angle=Math.PI-.04
send()
const oldX=a.x
advance(.05)
p.angle=-Math.PI+.04
p.x+=.2
client.receive(json(snapshot(run)))
client.frame(.025)
assert.ok(a.x>oldX&&a.x<p.x)
assert.ok(Math.abs(diffAngle(a.angle,Math.PI))<.01)
assert.equal(crowd,wanderers(view,0))
assert.notEqual(crowd[0].x,initial)
client.frame(1)
assert.equal(a.x,p.x)
assert.equal(view.time,run.time)
const lift=run.levels[0].find(o=>o.type==='lift')
q.pin='cake'
q.step=0
advance(.05)
walkTo(run,q,lift)
send()
assert.equal(e.local,view.levels[0].find(o=>o.type==='lift'))
assert.equal(e.goal,view.levels[1][5])
assert.equal(e.auto,e.local)
use(run,q,lift)
send()
assert.equal(e.choice,1)
goFloor(run,q,1)
advance(.05)
client.receive(json(snapshot(run)))
assert.equal(e.z,q.z)
assert.equal(e.floor,1)
assert.equal(e.choice,null)
assert.equal(view.wander[1].length,5)
q.absent=true
send()
assert.equal(e.absent,true)
delete q.absent
send()
assert.equal(e.absent,undefined)

use(run,s,apple)
stockCommand(run,s,'next')
send()
assert.equal(b.adjust.o,display)
stockCommand(run,s,'use')
send()
assert.equal(priceAt(display.s,view.time),7.8)
advance(5.1)
use(run,s,apple)
stockCommand(run,s,'nav')
stockCommand(run,s,'use')
send()
assert.equal(display,shelf(view,10))
assert.equal(display.s.id,'melon')
assert.equal(display.s.rot,false)
assert.equal(melon.s.id,'apple')
assert.equal(melon.s.rot,true)
assert.equal(priceAt(melon.s,view.time),7.8)
assert.equal(priceAt(shelf(reconnect(),0).s,run.time),7.8)
advance(7)
send()
assert.equal(priceAt(melon.s,view.time),3.9)
use(run,p,shelf(run,0))
send()
const item=a.bag[0]
assert.equal(view.events[0].o,melon)
assert.equal(view.events[0].item,item)
assert.equal(view.events[0].p,a)
Object.assign(p,{x:-9,z:8,angle:Math.PI/2,cd:0})
for(let i=0;i<60;i++)update(run,[{x:1,dash:true}],1/60)
update(run,[{z:-1,dash:true}],1/60)
send()
const drop=view.drops[0]
assert.equal(drop.item,item)
assert.equal(view.events[0].o,drop)
assert.equal(view.events[0].type,'fall')
const late=reconnect()
assert.equal(late.drops.length,1)
assert.equal(late.events.length,0)
advance(.1)
send()
assert.equal(view.drops[0],drop)
assert.equal(a.goal,drop)
p.cd=0
use(run,p,run.drops[0])
send()
assert.equal(view.events[0].o,drop)
assert.equal(view.drops.length,0)
assert.equal(a.bag[0],item)
assert.equal(a.ground,true)
assert.equal(reconnect().players[0].bag[0].paid,3.9)

cashCommand(run,c,'desk')
cashCommand(run,c,'use')
send()
const till=tills(run)[1],tillView=tills(view)[1]
assert.equal(d.counterIndex,1)
assert.deepEqual(tillView.trick,{type:'double',who:c.n})
for(const player of [p,q]){
 player.bag=run.m.list.map(({id})=>({id,uid:++run.serial,paid:5}))
 Object.assign(player,{x:till.x,z:8.5,floor:0,cd:0})
}
use(run,p,till)
send()
assert.equal(a.audit.till,tillView)
assert.equal(tillView.trick,null)
assert.equal(reconnect().players[0].audit.k,p.audit.k)
review(run,p,'verify',p.audit.k)
advance(.2)
send()
assert.equal(a.reviewed,tillView)
use(run,p,till)
send()
assert.equal(a.counter,tillView)
assert.equal(view.events[0].type,'pay')
assert.equal(view.events[0].p,a)
assert.equal(view.done,false)
use(run,q,till)
// Several packets can arrive before draw consumes the queued events.
client.receive(json(snapshot(run)))
client.receive(json(snapshot(run)))
run.events.length=0
client.receive(json(snapshot(run)))
assert.deepEqual(view.events.map(event=>event.p),[a,e])
assert.equal(view.done,true)
const finished=reconnect()
assert.equal(finished.players[3].counter,tills(finished)[1])
console.log('LAN snapshots passed: paths, NPCs, lift, stock, spills, audits, payments and reconnect')
