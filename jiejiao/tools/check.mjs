// Run with "npm test". Add "-- --balance" for a hands-off and a casual-driver comparison.
import assert from 'node:assert/strict'
import { Race, cars, items } from '../src/race.js'
import { L, HALF, distance, features, frame } from '../src/track.js'

const hz = 60, dt = 1/hz
const gas = {gas:true, steer:0, brake:false, drift:false}
const carIndex = id => cars.findIndex(c => c.id === id)
const near = (actual, expected, eps = 1e-6) =>
  assert(Math.abs(actual - expected) < eps, 'Expected ' + actual + ' ≈ ' + expected)
const has = (race,type,r=race.p) => race.events.some(e=>e.r===r && e.type===type)
function runFor(race, seconds, keys = gas) {
  for (let k=0; k<Math.round(seconds*hz); k++) race.step(dt, keys)
}

// Small controlled stretch of the actual circuit, with unrelated racers and pickups removed.
function fixture(id='trike', gap=null, dir=1) {
  const race = new Race(carIndex(id), dir, 2, 783)
  race.entries = race.entries.slice(0, gap === null ? 1 : 2)
  race.slots = []
  const [p,q] = race.entries
  Object.assign(p,{d:65, x:0, v:22, lane:0})
  if (q) Object.assign(q,{d:p.d+gap, x:0, v:22, lane:0, ai:8})
  race.order()
  return {race,p,q}
}
function equip(race, key) {
  assert(Object.hasOwn(items,key))
  const p = race.p, prev = p.used
  p.item=key
  race.use()
  assert.equal(p.item,null,key+' was not consumed')
  assert.equal(p.used,prev+1)
  race.use()
  assert.equal(p.used,prev+1,'empty slot should not fire')
}

function checkCourse() {
  assert(L>0 && Number.isFinite(L))
  near(distance(0.5,L-1),1.5)
  for (let k=-100;k<=100;k++) {
    const s = L*k/61, lane = 4*Math.sin(k)
    const a = frame(s,lane), b = frame(-s,-lane,-1), c = frame(s+L,lane)
    for (const key of ['x','y','z']) {
      near(a[key],b[key])
      near(a[key],c[key])
    }
    for (const key of ['rx','rz','grade','curve']) near(a[key],-b[key])
    near(Math.hypot(a.rx,a.rz),1,0.001)
  }
  for (const dir of [1,-1]) {
    const race = new Race(0,dir,2,5)
    assert.equal(race.slots.length,features.length)
    for (const [i,slot] of race.slots.entries()) {
      const actual = frame(slot.d,slot.x,dir), expected = frame(features[i].d,features[i].x)
      assert.equal(slot.kind,features[i].kind)
      near(actual.x,expected.x)
      near(actual.z,expected.z)
    }
    const enter = (id,kind) => {
      const {race,p} = fixture(id,null,dir)
      const slot = new Race(0,dir,2,51).slots.find(f=>f.kind===kind)
      race.slots=[slot]
      Object.assign(p,{x:slot.x,d:slot.d-0.08})
      race.step(dt,gas)
      return {race,p,slot}
    }
    const pad = enter('sedan','pad')
    assert(pad.p.boost>0 && has(pad.race,'boost'))
    assert(enter('van','pad').p.boost > pad.p.boost,'van pad bonus')
    const ramp = enter('micro','ramp')
    assert(ramp.p.y>0 && has(ramp.race,'jump') && ramp.p.boost>0)
    const {race:r,p,slot} = enter('trike','box')
    const rolled = p.item
    assert(rolled===race.city.id && slot.cool>0 && p.roll>0 && has(r,'pickup'))
    r.use()
    assert.equal(p.item,rolled,'must finish the roulette first')
    runFor(r,0.7)
    r.use()
    assert.equal(p.used,1)
    assert.equal(p.pickups,1)
    runFor(r,3)
    assert.equal(slot.cool,0)
  }
}

function checkItems() {
  assert.deepEqual(Object.keys(items).sort(),['bubble','dance','flour','rind','rush','shoe','soda','spring'])
  const collected = new Set()
  const {race: lottery,p:driver} = fixture()
  for (const rank of [1,3,6]) for (let k=0;k<100;k++) {
    driver.rank=rank
    const last=driver.last
    lottery.collect(driver)
    assert.notEqual(driver.item,last)
    collected.add(driver.item)
    driver.item=null
  }
  assert.deepEqual([...collected].sort(), Object.keys(items).sort())
  {
    const {race,p}=fixture()
    equip(race,'soda')
    runFor(race,1)
    assert(p.v>p.car.top && p.boost>0)
    runFor(race,2)
    assert.equal(p.boost,0)
  }
  {
    const {race,p,q}=fixture('medic',-16)
    equip(race,'rind')
    assert.equal(race.traps.length,3)
    assert(race.traps.every(t=>t.d<p.d && t.by===p))
    runFor(race,0.66)
    assert.equal(p.hits,1)
    assert(has(race,'hit',q) && q.stun>0 && !p.stun)
  }
  for (const k of ['shoe','flour']) {
    const {race,p,q}=fixture('micro',14)
    equip(race,k)
    assert.equal(race.shots[0].target,q)
    runFor(race,0.6)
    assert.equal(race.shots.length,0)
    assert.equal(p.hits,1)
    assert(k==='shoe' ? q.stun>0 : q.flour>0 && q.slow>0)
    const leader=fixture()
    equip(leader.race,k)
    assert(leader.p.boost>0 && !leader.race.shots.length)
  }
  {
    const {race,p,q}=fixture('tow',-8)
    equip(race,'dance')
    assert(q.stun>0 && p.hits===1 && has(race,'horn'))
    const far=fixture('tow',42)
    equip(far.race,'dance')
    assert(far.p.boost>0 && !far.p.hits && !far.q.stun)
  }
  {
    const {race,p,q}=fixture('sedan',12)
    equip(race,'bubble')
    assert(p.shield>0 && !race.hit(p,q,'flour'))
    assert(!p.shield && !p.flour && !q.hits)
    assert(!race.hit(p,q,'shoe'),'short grace period after shield breaks')
    runFor(race,1.4)
    assert(race.hit(p,q,'shoe') && p.stun>0)
  }
  {
    const {race,p,q}=fixture('van',23)
    p.x=4
    equip(race,'rush')
    runFor(race,1.1,{gas:false,steer:1,brake:true})
    assert(p.rush>0 && p.v>p.car.top && Math.abs(p.x)<1)
    assert(!race.hit(p,q,'shoe'))
    runFor(race,3.5)
    assert.equal(p.rush,0)
  }
  {
    const {race,p,q}=fixture('trike',17)
    equip(race,'spring')
    runFor(race,0.5)
    assert(p.y>2 && p.boost>0 && !race.hit(p,q,'rind'))
    runFor(race,0.75)
    assert(has(race,'jump') && has(race,'land') && !p.y && !p.vy)
  }
}

function checkHandling() {
  const drift = id => {
    const {race,p}=fixture(id)
    runFor(race,0.95,{...gas,steer:0.59,drift:true})
    const charged = p.charge
    assert(p.drift && has(race,'skid') && charged>0)
    race.step(dt,gas)
    assert.equal(p.drifts,1)
    assert(!p.drift && !p.charge && p.boost>0)
    runFor(race,2,{gas:false,brake:true,steer:0})
    near(p.v,0)
    return charged
  }
  assert(drift('trike')>drift('sedan'))
  for (const sign of [-1,1]) {
    const {race,p}=fixture('micro')
    p.x=sign*(HALF-p.car.width/2-0.2)
    p.vx=sign*7
    race.step(dt,{...gas,steer:sign})
    assert(p.v<22 && sign*p.vx<0)
    assert(race.events.some(e=>e.type==='bump' && e.side===sign))
    assert(Math.abs(p.x)+p.car.width/2<HALF)
  }
  {
    const {race,p,q}=fixture('tow',0.5)
    Object.assign(p,{v:30,x:-0.3})
    Object.assign(q,{v:12,x:0.3})
    race.step(dt,gas)
    assert(p.v<30 && q.v>12 && p.x<-.3 && q.x>.3)
    assert(-p.vx<q.vx && p.vx<0,'heavier vehicle should receive less kick')
    assert(p.bump>0 && q.bump>0 && has(race,'bump'))
  }
  {
    const {race,p,q}=fixture('medic',10)
    race.toot()
    const speed=q.v
    race.toot()
    assert(has(race,'siren') && p.horn>0 && q.vx!==0 && speed<22)
    near(q.v,speed)
    const other=fixture('sedan',7)
    other.race.toot()
    assert(has(other.race,'horn') && other.q.vx===0)
  }
}

// Sample digital controls ten times per second, using only the road and current vehicle state.
function controls(race, mode) {
  if (mode==='gas') return gas
  const p=race.p, curve=frame(p.d+10,0,race.dir).curve
  const error = curve*p.v*p.v*0.066 - p.x - p.vx*0.24
  const steer = Math.abs(error)>0.36 ? Math.sign(error) : 0
  const drift = mode==='drift' && Math.abs(curve)>0.009 && p.charge<1.36
  if ((mode==='drift' || mode==='items') && p.item && !p.roll) race.use()
  return {...gas,steer,drift}
}
function complete(car,dir,mode,seed) {
  const race = new Race(car.i,dir,2,seed)
  const p=race.p
  let keys=gas, walls=0, bumps=0, laps=0, ends=0
  const label = car.id+' '+dir+' '+mode
  for(let k=0;k<180*hz && !p.finish;k++) {
    if (k%6===0) keys=controls(race,mode)
    const before=p.d
    race.step(dt,keys)
    assert(p.d>=before && p.d<=race.goal,label)
    if (k%6===0) for (const r of race.entries) {
      assert(Number.isFinite(r.d+r.v+r.x+r.y+r.vy+r.angle+r.vx),label)
      assert(r.v>=0 && r.y>=0 && Math.abs(r.x)+r.car.width/2<=HALF,label)
    }
    for (const e of race.events) if(e.r===p) {
      if(e.type==='bump') e.side ? walls++ : bumps++
      if(e.type==='lap') laps++
      if(e.type==='finish') ends++
    }
    race.events.length=0
  }
  assert(p.finish>0 && p.finish<=race.time,label+' timed out')
  assert.equal(p.d,race.goal)
  assert.equal(p.lap,2)
  assert.equal(p.splits.length,2)
  assert.equal(laps,1)
  assert.equal(ends,1)
  near(p.splits[0]+p.splits[1],p.finish,dt*1.5)
  assert.equal(race.sorted[p.rank-1],p)
  assert.equal(race.sorted.length,cars.length)
  assert.deepEqual(race.sorted.map(r=>r.rank),[1,2,3,4,5,6])
  assert(p.used<=p.pickups)
  const t=race.time
  race.step(dt,gas)
  assert.equal(race.time,t)
  return {car:car.id,dir,mode,time:+p.finish.toFixed(2),rank:p.rank,items:p.used,drifts:p.drifts,walls,bumps,hits:p.hits}
}

checkCourse()
checkItems()
checkHandling()
console.log('PASS   Course alignment, pickups, pads, ramps, all 8 items, drift, brake, contact, walls and horn')
const modes=process.argv.includes('--balance') ? ['drift','items','steer','gas'] : ['drift']
for(const mode of modes) {
  const rows=cars.flatMap(car=>[1,-1].map(dir=>complete(car,dir,mode,5515+car.i*10+dir)))
  console.table(rows)
  if(mode==='drift') {
    assert(rows.every(r=>r.items>0 && r.drifts>0))
    assert(rows.some(r=>r.hits>0))
  }
  const mean = key => (rows.reduce((s,r)=>s+r[key],0)/rows.length).toFixed(2)
  console.log('PASS   '+rows.length+' full two-lap races, '+mode+', mean '+mean('time')+' s, rank '+mean('rank')+', walls '+mean('walls'))
}
