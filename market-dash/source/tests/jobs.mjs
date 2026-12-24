import {fresh,makeRun,walkTo,update,use,focus,priceAt} from '../src/sim.js'
import {stockCommand,cashCommand,review,setupError} from '../src/jobs.js'
import assert from 'node:assert/strict'
let plan=fresh()
plan.queues=false
const setup=['shopper','stock','cashier'].map((job,i)=>({job,cart:'classic',id:'gran',nav:true}))
assert.ok(setupError(setup.slice(1)))
let run=makeRun(plan,setup),[p,s,c]=run.players
const target=run.levels[0][10],other=run.levels[0][0],desk=run.levels[0].find(o=>o.type==='cash')
function advance(t){for(let i=0;i<t*90;i++)update(run,[],1/90)}
walkTo(run,s,target)
advance(1)
assert.ok(s.adjust)
stockCommand(run,s,'next');stockCommand(run,s,'use')
assert.equal(priceAt(target.s,run.time),7.8)
assert.equal(priceAt(plan.floors[0].slots[10],run.time),3.9)
advance(13)
assert.equal(priceAt(target.s,run.time),3.9)
use(run,s,target);stockCommand(run,s,'nav');stockCommand(run,s,'use')
assert.equal(target.s.id,'melon');assert.equal(other.s.id,'apple')
cashCommand(run,c,'use')
p.bag=run.m.list.map(({id},uid)=>({id,uid,paid:5}))
walkTo(run,p,desk);advance(1);use(run,p)
assert.ok(p.audit);assert.equal(p.finish,0);assert.equal(p.audit.extra,5)
review(run,p,'verify',(p.audit.k+1)%4)
assert.ok(p.audit);advance(2)
review(run,p,'verify',p.audit.k);advance(.22)
assert.equal(p.audit,null);assert.equal(p.finish,0)
use(run,p)
assert.equal(run.done,true)
console.log('staff controls, temporary repricing, swapping, saved layout isolation, correction before payment passed')
