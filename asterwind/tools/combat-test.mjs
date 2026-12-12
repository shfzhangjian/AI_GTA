import test from 'node:test'
import assert from 'node:assert/strict'
import { initial, nearby } from '../src/player.js'
import { startBattles, tick, revive, burstCD } from '../src/combat.js'
import { bells, gate, height, islandAt } from '../src/land.js'

const dt = 1/90
function run(x, s, cleared = []) {
  const p = initial(), events = []
  if (x !== undefined) Object.assign(p, {x,s,y:height(x,s)+.048})
  startBattles(p, cleared)
  const emit = (type,data) => {
    events.push({type,data})
    if (type === 'reset') revive(p)
  }
  const log = type => events.filter(e=>e.type===type)
  const d = point => Math.hypot(point.x-p.x,point.s-p.s)
  const where = () => JSON.stringify({x:p.x,s:p.s,y:p.y,pose:p.fight.pose,events:events.slice(-7).map(e=>e.type)})
  function step(input = {}) {
    tick(p,{x:0,s:0,...input},dt,emit)
    assert.ok([p.x,p.s,p.y,p.vx,p.vs,p.energy,p.fight.phase].every(Number.isFinite),where())
    assert.ok(p.hearts>=0 && p.hearts<=3 && p.energy>=0 && p.energy<=1)
    for (const e of p.enemies) assert.ok(e.hp>=0 && e.hp<=e.maxHp)
  }
  function until(goal, max=450, input=()=>({})) {
    for(let i=0;i<max && !goal();i++) step(input())
    assert.ok(goal(),'Timed out at '+where())
  }
  function wait(n){for(let i=0;i<n;i++)step()}
  // Use only combinations of cardinal movement keys. Coast to a halt when
  // the remaining distance can be covered by the player's current momentum.
  function keys({x,s}){
    function axis(d,v){return Math.abs(d-v*.064)<.14?0:Math.sign(d-v*.064)}
    return {x:axis(x-p.x,p.vx), s:axis(s-p.s,p.vs)}
  }
  function walk(point) {
    until(()=>d(point)<.42,540,()=>keys(point))
    wait(18)
    assert.ok(p.grounded && d(point)<.65,where())
  }
  function fly(point,isle) {
    assert.equal(nearby(p),'乘风跃起')
    step({...keys(point),jump:true})
    assert.ok(!p.grounded && p.wind)
    until(()=>p.grounded,730,()=>({...keys(point),jump:p.glide && d(point)<1.9 && p.vy<0}))
    assert.equal(islandAt(p.x,p.s),isle,where())
  }
  function battle(guard) {
    const live=()=>p.enemies.filter(e=>e.guard===guard && e.hp>0)
    assert.ok(live().length)
    until(()=>!live().length,1800,()=>{
      const f=p.fight
      const foes=live().sort((a,b)=>d(a)-d(b))
      const enemy=foes[0]
      if (foes.some(e=>e.phase==='windup' && e.attack!=='orb' && d(e)<e.range && e.duration-e.timer<.14)
          && !f.dodgeCD && f.pose!=='dodge') return {dodge:true}
      if (f.pose==='none' && !f.chargeLeft && !f.burstCD && !f.perfect && d(enemy)<4.55)
        return {burst:true}
      if (d(enemy)<2.98 || (f.perfect && d(enemy)<4.2)) return {chain:true}
      return keys(enemy)
    })
    until(()=>p.fight.pose==='none' && p.fight.freeze<=0)
    assert.ok(!p.home && p.grounded,where())
  }
  return {p,log,step,until,wait,walk,fly,battle}
}

test('Keyboard route from spawn through three guarded bells, both boss phases and the shrine',()=>{
  const {p,log,step,walk,fly,battle}=run()
  for(let j=0;j<3;j++){
    if(j)fly(bells[j],j)
    battle(j)
    walk(bells[j])
    step({action:true})
    assert.equal(p.bells[j],true)
    assert.deepEqual(p.safe,[bells[j].x,bells[j].s])
  }
  fly({x:24.5,s:77},3)
  battle(3)
  walk({x:24.53,s:80.75})
  walk({x:24.53,s:93.8})
  walk(gate)
  step({action:true})
  assert.ok(p.won)
  assert.equal(log('win').length,1)
  assert.equal(log('rage').length,1)
  assert.equal(log('bell').length,3)
  assert.equal(log('launch').length,3)
  assert.equal(log('reset').length,0)
  assert.equal(log('water').length,0)
  assert.deepEqual(log('defeat').map(e=>e.data.guard),[0,1,2,2,3])
  assert.ok(log('burst').length>0)
})

test('Each J press deals damage once, held J chains and releases the guard lock',()=>{
  const {p,step,until,wait,log}=run(.1,8.45)
  step({action:true})
  assert.equal(p.bells[0],false)
  assert.equal(log('hint').length,1)
  step({attack:true})
  until(()=>p.fight.pose==='none')
  assert.equal(log('hit').length,1)
  assert.equal(p.enemies[0].hp,p.enemies[0].maxHp-19)
  until(()=>!p.enemies[0].hp,240,()=>({chain:true}))
  wait(80)
  assert.deepEqual(log('hit').map(e=>e.data.stage),[1,2,3])
  assert.equal(log('defeat').length,1)
  assert.equal(p.fight.lock,-1)
})

test('A late K dodges a sweep and the next J is a perfect counter',()=>{
  const {p,step,until,log}=run(.65,4.42)
  step({s:1})
  const e=p.enemies[0]
  until(()=>e.phase==='windup' && e.duration-e.timer<.12)
  step({dodge:true,x:1})
  assert.equal(log('perfect').length,1)
  assert.ok(p.energy<1)
  until(()=>p.fight.pose==='none')
  step({attack:true})
  until(()=>log('hit').length>0)
  assert.ok(log('hit')[0].data.crit)
  assert.equal(log('hit')[0].data.amount,61)
  assert.equal(p.hearts,3)
  assert.equal(log('hurt').length,0)
})

test('L pulse spends its cooldown, hits both nearby guards, and cannot be spammed',()=>{
  const {p,step,until,wait,log}=run(14.5,56.5)
  step({burst:true})
  until(()=>log('burst').length===1)
  assert.ok(p.fight.burstCD>burstCD-.05)
  wait(80)
  assert.deepEqual(log('hit').map(e=>e.data.amount),[48,48])
  step({burst:true});wait(45)
  assert.equal(log('burst').length,1)
})

test('A seer projectile travels, hurts once, and is consumed',()=>{
  const {p,step,until,wait,log}=run(-3.1,32.8)
  step({s:1})
  until(()=>p.shots.length>0)
  const shot=p.shots[0],s=shot.s
  wait(8)
  assert.ok(shot.s<s)
  until(()=>!p.shots.length)
  assert.equal(log('block').length,1)
  assert.equal(log('hurt').length,1)
  assert.equal(p.hearts,2)
  assert.ok(p.fight.inv>0)
})

test('A fall in battle restores hearts, clears live projectiles and preserves prior victories',()=>{
  const {p,step,until,log}=run(-3.1,32.8,[true])
  step({s:1})
  until(()=>log('fallen').length>0,1500)
  assert.equal(p.hearts,0)
  assert.equal(log('hurt').length,3)
  until(()=>log('reset').length===1)
  assert.equal(p.hearts,3)
  assert.deepEqual([p.x,p.s],p.safe)
  assert.equal(p.enemies[0].phase,'dead')
  assert.equal(p.enemies[1].hp,p.enemies[1].maxHp)
  assert.equal(p.shots.length,0)
  assert.ok(p.fight.inv>0 && !p.fight.engaged)
})
