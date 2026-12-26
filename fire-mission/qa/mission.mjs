import assert from 'node:assert/strict'
import {Mission} from '../src/game.js'
globalThis.localStorage={setItem(){},getItem(){return null}}
const build=i=>new Mission(i,()=>{})
const snapshot=g=>JSON.stringify([g.hp,g.risk,g.time,g.spent,g.units,g.terrain,g.kills,g.step,g.ammo,g.result])
for(let i=0;i<7;i++){
  for(let repeat=0;repeat<60;repeat++){
    const g=build(i)
    for(let j=0;j<14&&!g.result;j++){
      const count=g.remaining.length
      g.lock()
      g.smoke=g.objective===3
      g.count=count>=3?6:count===2?3:1
      g.shoot()
      assert(g.film)
      g.filmStep(0,true)
      const saved=snapshot(g)
      g.replay()
      for(let i=0;i<300&&g.film;i++)g.tick(.1)
      assert.equal(saved,snapshot(g))
      if(!g.result&&g.incoming){g.defend('move');g.tick(5.1)}
    }
    assert(g.result?.success,JSON.stringify([i,g.step,g.ammo]))
  }
}
const g=build(6)
const challenge=new Mission(2,()=>{},true)
challenge.tick(37);assert.equal(challenge.result.success,false)
g.setAim(-10,36);g.shoot();assert(!g.film)
g.started=true
for(let i=0;i<135;i++)g.tick(.1)
assert(g.drone)
g.defend('jam');assert(!g.drone)
g.risk=91;g.tick(.1);assert(g.incoming)
g.defend('move');g.tick(5.5);assert(!g.incoming&&!g.risk&&g.moves===1)
g.risk=91;g.tick(.1);g.defend('hide')
g.tick(11);assert.equal(g.hp,92)
g.defend('hide')
for(let i=0;i<3;i++){g.risk=99;g.tick(.3);g.tick(10)}
assert(g.result&&!g.result.success)
console.log('420 campaign simulations, replay equivalence, friendly lockout, drone, jamming, relocation, suppression, loss passed')
