import {initialFlight,step,startReturn,targetOf,toggleGear} from "../src/flight.js"
import {strict as assert} from "node:assert"
const controls={throttle:1,pitch:0,roll:0,rudder:0,fire:false,follow:false}
const log=(s)=>console.log(s.phase,s.time.toFixed(1),Math.round(s.speed),s.pos.toArray().map(Math.round),s.yaw.toFixed(1),s.bank.toFixed(1),s.kill,s.hull,s.fail)
function simulate(s,seconds,control,dt=1/120){
  for(let f=0;f<seconds/dt;f++){
    step(s,typeof control==='function'?control(s):control,dt)
    if(s.events.find(e=>['down','takeoff','crash','land'].includes(e.type))||process.argv.includes('verbose')&&f%360===0)log(s)
    assert(Number.isFinite(s.pos.y)&&Math.abs(s.bank)<1.6)
    s.events=[]
    if(['lost','landed','clear'].includes(s.phase)&&s.end>=2)break
  }
  return s
}
let s=simulate(initialFlight(),9,controls)
assert.equal(s.phase,'combat')
assert.equal(s.enemies.length,3)
s=simulate(initialFlight(false),16,controls)
assert.equal(s.phase,'lost')
s=simulate(initialFlight(false),10,s=>({...controls,pitch:s.speed>35?1:0}))
assert.equal(s.phase,'combat')
toggleGear(s);simulate(s,3,controls)
assert(s.gear<.1)
s=simulate(initialFlight(),33,s=>({...controls,throttle:s.air>0?-1:1}))
assert.equal(s.phase,'lost')
for(const t of [0,5,11,17]){
  s=simulate(initialFlight(),180,s=>({...controls,throttle:s.air>0?0:1,follow:s.air>t,fire:s.air>t}))
  log(s)
  assert.equal(s.phase,'clear')
  assert.equal(s.kill,3)
  startReturn(s)
  simulate(s,180,{...controls,throttle:0,follow:true})
  log(s)
  assert.equal(s.phase,'landed')
}
console.log('All flight checks passed')
