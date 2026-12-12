// Headless playthroughs. Advance the same simulation as the game at 60 Hz.
// All state changes go through player input, including the optional detours.
import assert from 'node:assert/strict'
import test from 'node:test'
import {initial, movePlayer, nearby, target} from '../src/player.js'
import {bells, gate, motes, springs, islandAt, blocks, height} from '../src/land.js'

const dt = 1 / 60
function run() {
  const p = initial()
  const events = []
  const emitted = type => events.filter(e => e.type === type)
  const where = () => [p.x, p.s, p.y].map(v => v.toFixed(2)).join(', ')
  const distance = (x, s) => Math.hypot(p.x - x, p.s - s)
  function tick(input = {}) {
    movePlayer(p, {x: 0, s: 0, ...input}, dt, (type, detail) => events.push({type, detail}))
    assert.ok([p.x,p.s,p.y,p.vy,p.speed].every(Number.isFinite), 'Invalid movement')
    assert.ok(p.energy >= 0 && p.energy <= 1)
    assert.ok(p.hearts >= 0 && p.hearts <= 3)
    if (p.grounded) assert.ok(Math.abs(p.y - height(p.x,p.s) - .048) < .001, where())
  }
  function wait(frames) {
    for (let i = 0; i < frames; i++) tick()
  }
  // A proportional thumbstick input eases to a stop as the goal approaches.
  function toward(x,s) {
    const scale = Math.max(distance(x,s), 1.7)
    return {x: (x-p.x)/scale, s: (s-p.s)/scale}
  }
  function walk(x,s) {
    for (let i = 0; i < 720 && distance(x,s) > .12; i++) {
      tick(toward(x,s))
      assert.ok(p.grounded, 'Lost footing at ' + where())
    }
    assert.ok(distance(x,s) < .13, 'Blocked en route to '+[x,s]+' at '+where())
    wait(12)
  }
  function fly(x,s,isle,button='action') {
    assert.equal(nearby(p),'乘风跃起',where())
    tick({...toward(x,s), [button]:true})
    assert.ok(p.glide && p.wind && p.vy>0 && !p.grounded, 'Wind launch failed')
    // Release the wing upon arriving over the destination, then steer to land.
    for (let i=0; i<600 && !p.grounded; i++) {
      tick({...toward(x,s), jump: p.glide && distance(x,s)<1.9 && p.vy<0})
      assert.equal(p.home,0,'Fell into water at '+where())
    }
    assert.ok(p.grounded && !p.glide,'Failed to land at '+where())
    assert.equal(islandAt(p.x,p.s),isle,where())
    walk(x,s)
  }
  function ring(i) {
    assert.equal(target(p),bells[i])
    assert.equal(nearby(p),'敲响'+bells[i].name)
    tick({action:true})
    assert.ok(p.bells[i])
    assert.deepEqual(p.safe,[bells[i].x,bells[i].s])
  }
  function bridge() {
    walk(24.53,80.7)
    walk(24.53,93.93)
    const steps = new Set()
    for (let i=0; i<180 && p.s<gate.s-.1; i++) {
      tick(toward(gate.x,gate.s))
      assert.ok(p.grounded,'Lost footing on steps at '+where())
      if(p.s>94.085 && p.s<95.84) steps.add(p.y.toFixed(2))
    }
    assert.equal(steps.size,8,'Stairs should have eight walkable treads')
    assert.ok(distance(gate.x,gate.s)<.15,where())
    assert.ok(Math.abs(p.y-1.838)<.01,where())
  }
  return {p, tick, wait, walk, fly, ring, bridge, emitted, distance, toward}
}

test('Walk to the first bell, soar across the lake and awaken the sanctuary', () => {
  const {p,walk,ring,fly,bridge,tick,emitted} = run()
  walk(bells[0].x,bells[0].s)
  ring(0)
  fly(bells[1].x,bells[1].s,1)
  ring(1)
  fly(bells[2].x,bells[2].s,2,'jump')
  ring(2)
  assert.equal(target(p),gate)
  fly(24.5,77,3)
  bridge()
  assert.equal(nearby(p),'唤醒圣殿')
  tick({action:true})
  assert.ok(p.won)
  assert.equal(emitted('launch').length,3)
  assert.equal(emitted('bell').length,3)
  assert.deepEqual(emitted('land').map(e=>e.detail),[1,2,3])
  assert.equal(emitted('win').length,1)
  assert.equal(emitted('water').length,0)
})

test('Optional route collects all eight crystals and proves the last bell is required', () => {
  const {p,walk,fly,tick,ring,bridge,emitted} = run()
  walk(...motes[0])
  walk(...motes[1])
  walk(bells[0].x,bells[0].s)
  ring(0)
  for (let j=0; j<springs.length; j++) {
    const [x,s] = motes[j+2]
    fly(x,s,j<5 ? j+4 : 3)
    assert.ok(p.motes[j+2],'Missing crystal '+(j+3))
    walk(...springs[j])
    if (j===1) {
      fly(bells[1].x,bells[1].s,1)
      ring(1)
    }
  }
  assert.ok(p.motes.every(Boolean))
  assert.equal(emitted('mote').length,8)
  bridge()
  assert.equal(nearby(p),'还需点亮风铃')
  tick({action:true})
  assert.ok(!p.won)
  assert.equal(emitted('hint').length,1)
  // No soft lock: walk back to the last updraft and recover the missing bell.
  walk(24.53,80.7)
  walk(...springs[5])
  fly(bells[2].x,bells[2].s,2)
  ring(2)
  fly(24.5,77,3)
  bridge()
  tick({action:true})
  assert.ok(p.won && p.motes.every(Boolean))
  assert.equal(emitted('mote').length,8)
  assert.equal(emitted('water').length,0)
})

test('Water recovers at the last lit bell, then returns home after three falls', () => {
  const {p,walk,ring,tick,wait,emitted} = run()
  walk(bells[0].x,bells[0].s)
  ring(0)
  for(let i=0;i<3;i++){
    for(let k=0;k<350 && p.home<=0;k++) tick({s:1})
    assert.equal(p.hearts,2-i)
    assert.ok(p.home>0)
    wait(42)
    assert.ok(p.grounded && !p.glide && !p.home)
    assert.deepEqual([p.x,p.s], i===2 ? [-2.12,0] : [bells[0].x,bells[0].s])
    assert.ok(p.bells[0])
  }
  assert.equal(p.hearts,3)
  assert.equal(emitted('water').length,3)
  assert.equal(emitted('reset').length,3)
})

test('The oak blocks sprinting. Stamina recovers, jump opens and folds the wing', () => {
  const {p,tick,wait,distance,toward,emitted} = run()
  const [x,s,r] = blocks[0]
  for(let i=0;i<445;i++) {
    tick({...toward(x,s),fast:true})
    assert.ok(distance(x,s)>=r+.294,'Entered the tree trunk')
  }
  assert.ok(p.exhausted && p.energy<.2)
  wait(255)
  assert.ok(!p.exhausted && p.energy===1)
  tick({jump:true})
  for (let i=0;i<18;i++) tick({hold:true})
  assert.ok(p.glide && !p.grounded && p.energy<1)
  tick({jump:true})
  assert.ok(!p.glide && !p.grounded)
  wait(100)
  assert.ok(p.grounded)
  for (const e of ['jump','glide','land']) assert.equal(emitted(e).length,1)
})

test('Digital movement reaches the second bell without manually folding the wing', () => {
  const {p,ring,tick,wait,emitted} = run()
  // East, then north, then release both keys to interact.
  for (let i=0;i<15;i++) tick({x:1})
  for (let i=0;i<121;i++) tick({s:1})
  wait(18)
  ring(0)
  tick({jump:true})
  for (let i=0;i<15;i++) tick({x:-1})
  for (let i=0;i<160;i++) tick({s:1})
  assert.ok(p.glide && !p.grounded)
  wait(280)
  assert.ok(p.grounded && !p.glide)
  assert.deepEqual(emitted('land').map(e=>e.detail),[1])
  ring(1)
})
