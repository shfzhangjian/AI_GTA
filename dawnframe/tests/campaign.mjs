// Run with "node tests/campaign.mjs" from the project root. This exercises
// the production simulation at 60 Hz, without requiring a display or a GPU.
import assert from 'node:assert/strict'
import * as THREE from 'three'
import {createWorld} from '../src/world.js'
import {createHero} from '../src/hero.js'
import {disposeFoes} from '../src/foes.js'
import {missions, getStars, defaultData, pad} from '../src/campaign.js'

// Only the 2D floor texture is skipped. All obstacles, actors, camera,
// effects and mission state are the actual production implementations.
const noDraw = () => {}
const deckContext = Object.fromEntries(
  'translate scale fillRect beginPath moveTo lineTo closePath fill stroke save rotate restore'.split(' ')
    .map(key => [key,noDraw])
)
const originalDocument = globalThis.document
globalThis.document = {
  createElement(tag) {
    assert.equal(tag,'canvas')
    return {getContext(type) {
      assert.equal(type,'2d')
      return deckContext
    }}
  }
}

// Battle captures Math.random when the module loads. Install a deterministic
// PRNG first, and reset it per level so scenarios can be reproduced in isolation.
const nativeRandom = Math.random
let seed = 0
Math.random = () => ((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
let Battle
const dt = 1/60
const distance = (p,q) => Math.hypot(q.x-p.x,q.z-p.z)
const bearing = (p,q) => Math.atan2(q.x-p.x,p.z-q.z)
const clamp = THREE.MathUtils.clamp

// The bot only sends normal form, steering, focus and combat inputs.
// Limit turning speed to leave a visible interval between targets.
function drive(b, frame) {
  const input = {x:0,z:0,turn:0,tilt:0,up:0,firing:false,pulse:false,dash:false}
  const goal = b.boss || b.currentGoal()
  if (!goal) return input
  const d = distance(b.p,goal.p)
  if (b.gates.length && !b.ambush) {
    if (b.form !== goal.form) b.change(goal.form)
    input.z = 1
    input.firing = true
  } else {
    if (b.m.type==='destroy' && b.form!==2) b.change(2)
    if (b.ambush && b.form!==0) b.change(0)
    const sight = b.center(goal)
    const pitch = Math.atan2(sight.y-b.p.y-b.pivotHeight(),d)
    input.tilt = clamp(pitch-b.pitch,-2*dt,2*dt)
    input.firing = true
    input.pulse = b.charge>=100 && d<18
    input.z = d>18 ? 1 : d<11 ? -1 : 0
    input.x = b.m.type==='boss' || d<23 ? 1 : 0
    input.dash = b.danger.some(a => a.t < .8 && distance(b.p,a.p)<a.r)
    if (!b.target && frame%45===0) b.focus()
  }
  const turn = bearing(b.p,goal.p)-b.yaw
  const error = Math.atan2(Math.sin(turn),Math.cos(turn))
  if (b.form===1) {
    input.x = clamp(error*2.6,-1,1)
    if(Math.abs(error)>1) input.z=.5
  } else input.turn = clamp(error,-4*dt,4*dt)
  return input
}

function play(m, wrongForm=false) {
  seed = 0xda870000 + m.index
  const scene = new THREE.Scene()
  const world = createWorld(scene,m.index)
  const camera = new THREE.PerspectiveCamera(55,16/9,.1,500)
  const hero = createHero()
  scene.add(hero.root)
  const b = new Battle(scene,world,camera,hero,m,{...defaultData})
  const gates = [], phases = new Set()
  let shots = 0, attempted = false
  try {
    for (let frame=0; !b.result && frame<2*m.par/dt; frame++) {
      const before = b.done
      // For the negative test, walk into the first car gate as a mech
      // and stay put until the two patrolling enemies destroy the player.
      const controls = wrongForm ? {x:0,z:b.time<2?1:0,turn:0,tilt:0,up:0} : drive(b,frame)
      b.step(dt,controls)
      if (wrongForm && distance(b.p,b.gates[0].p)<3) attempted=true
      world.update(b.time,dt)
      if (b.shot===1) shots++
      if (b.boss) phases.add(b.boss.phase)
      if (b.gates.length && b.done>before) {
        assert.equal(b.form,b.gates[before].form)
        gates.push(b.form)
      }
      assert.ok(b.p.toArray().every(Number.isFinite))
      assert.ok(camera.matrixWorld.elements.every(Number.isFinite))
      assert.ok(b.hp>=0 && b.hp<=100)
      assert.ok(b.charge>=0 && b.charge<=100)
    }
    if (wrongForm) {
      assert.ok(attempted)
      assert.equal(b.done,0)
      assert.equal(b.result,'lose')
      assert.equal(b.hp,0)
      assert.equal(hero.root.visible,false)
      console.log('Verified wrong-form rejection and defeat. Retrying with the correct form.')
      return
    }
    const stars = getStars(m,b.hp,b.time,b.kills)
    const line = `${pad(m.index+1)} ${m.name}  ${b.result||'timeout'}  ${b.time.toFixed(1)}s  HP ${b.hp}  ${b.kills} kills  ${shots} shots  ${stars}★`
    console.log(line)
    assert.equal(b.result,'win',line+' at '+b.p.toArray()+' objectives '+b.done+'/'+m.count)
    assert.equal(b.done,m.count)
    assert.ok(stars>=1 && stars<=3)
    assert.ok(shots>0)
    if (b.boss) {
      assert.ok(b.boss.dead)
      assert.deepEqual([...phases],m.boss==='warden'?[0,1,2]:[0,1])
    }
    if (m.type==='race') {
      assert.ok(b.ambush && !b.foes.length)
      assert.deepEqual(gates,{1:[1,1,1],5:[2,2,2,2],9:[1,2,1,2,1]}[m.index])
    }
    if (m.type==='destroy') assert.ok(!b.foes.some(f=>f.tower))
    if (m.type==='hold') assert.ok(b.time>=m.count)
  } finally {
    b.fx.dispose()
    hero.dispose()
    disposeFoes()
    world.dispose()
    scene.traverse(o => {
      o.geometry?.dispose()
      o.material?.dispose()
    })
  }
}

try {
  // Use a distinct module record so other test suites keep their own RNG.
  Battle = (await import('../src/battle.js?campaign-test')).Battle
  // Keep UUID allocation and cosmetic particles off the gameplay RNG stream.
  Math.random = nativeRandom
  assert.equal(missions.length,12)
  for (const mission of missions) {
    if (mission.index===1) play(mission,true)
    play(mission)
  }
} finally {
  Math.random = nativeRandom
  if (originalDocument===undefined) delete globalThis.document
  else globalThis.document=originalDocument
}
