// Run directly with 'node --test tests/jets.mjs'. No DOM or renderer required.
import test from 'node:test'
import assert from 'node:assert/strict'
import { Sim, SPECS } from '../src/jet/sim.js'
import { GROUND, runway, V } from '../src/jet/airframe.js'
import { visible, lockError } from '../src/jet/combat.js'

function fly(s, seconds, controls = {}) {
  for (let tick = 0; tick < Math.round(seconds * 120); tick++) {
    if (s.state === 'lost' || s.state === 'won') break
    s.step(1 / 120, typeof controls === 'function' ? controls(s, tick) : controls)
    assert.ok(Number.isFinite(s.player.pos.lengthSq()))
  }
  return s
}
function fight(s, i) {
  const distance = (t) => (t ? s.player.pos.distanceTo(t.pos) : Infinity)
  return {
    assist: true,
    gun: distance(s.target) < 1250,
    missile: s.lock === 1,
    flare: distance(s.incoming) < 1400 && i % 90 === 0,
  }
}

for (const [jet, spec] of SPECS.entries()) {
  test(spec.name + ' takeoff, balloons, approach, wheels down, braking', () => {
    const s = new Sim(0, jet, 1)
    const p = s.player
    fly(s, 5, { throttle: 1, pitch: 1 })
    assert.equal(p.onGround, true)
    fly(s, 3, { throttle: 1, pitch: 1 })
    assert.ok(!p.onGround && p.pos.y > GROUND)
    fly(s, 270, { assist: true })
    assert.equal(s.state, 'won', s.reason)
    assert.ok(s.landed && p.gear && p.onGround)
    assert.ok(p.speed < 0.4 && runway(p.pos.x, p.pos.z))
    assert.equal(s.events.filter((e) => e.type === 'pop').length, 5)
    assert.ok(s.events.some((e) => e.type === 'touchdown'))
  })
}

test('aerodynamics and g exposure respond to the input history', () => {
  const run = (c) => fly(new Sim(6, 1), 6, c)
  const level = run({}),
    turn = run({ roll: 1 }),
    dive = run({ pitch: -1 }),
    pull = run({ pitch: 1 })
  const boost = run({ throttle: 1 })
  assert.ok(turn.player.speed < level.player.speed)
  assert.ok(dive.player.speed > level.player.speed && dive.player.pos.y < level.player.pos.y)
  assert.ok(pull.player.stall && pull.player.speed < level.player.speed)
  assert.ok(boost.player.ab && boost.player.fuel < level.player.fuel)
  assert.ok(turn.gray > 0 && dive.red > 0)
  assert.equal(fly(new Sim(6, 1), 5, { roll: 1 }).gray, 0)
  assert.ok(Math.abs(turn.player.roll) < Math.PI / 2)
  assert.ok(
    fly(new Sim(6, 0), 0.32, { roll: 1 }).player.roll > fly(new Sim(6, 2), 0.32, { roll: 1 }).player.roll,
  )
  assert.ok(
    fly(new Sim(6, 2), 9, { throttle: 1 }).player.speed > fly(new Sim(6, 0), 9, { throttle: 1 }).player.speed,
  )
})

test('gun fires 2,400 rounds/min with gravity and finite ammunition', () => {
  const s = fly(new Sim(1, 1), 1, { gun: true })
  assert.equal(s.player.gun, 460)
  assert.equal(s.bullets.length, 40)
  assert.ok(s.bullets[0].vel.y < -9)
})

test('missile button always responds, with terrain masking and radar support', () => {
  const s = new Sim(3, 1)
  const p = s.player,
    t = s.target
  s.press('missile')
  assert.match(s.message, /太远/)
  s.press('weapon')
  fly(s, 0.75)
  s.press('missile')
  assert.match(s.message, /仍在锁定/)
  fly(s, 0.76)
  assert.equal(s.lock, 1)
  s.press('missile')
  assert.equal(s.missiles.length, 1)
  p.yaw = Math.PI
  fly(s, 0.05)
  assert.equal(s.missiles[0].target, null)
  assert.equal(lockError(s, p, t, 'RADAR'), '把机头对准目标')
  t.pos.copy(p.pos).addScaledVector(p.forward, 35)
  assert.equal(lockError(s, p, t, 'RADAR'), '太近')
  p.radar = 0
  s.press('missile')
  assert.match(s.message, /导弹用完了/)
  const a = V(0, 180, 4000),
    b = V(0, 180, -4000)
  assert.equal(visible(1, a, b), false)
  assert.equal(visible(1, a.setY(1600), b.setY(1600)), true)
})

test('two-on-two, canyon, intercept and guns-only duel can all be won on normal', () => {
  for (const m of [1, 2, 3, 4]) {
    const s = new Sim(m, 1, 1)
    if (m === 3) s.press('weapon')
    if (m === 1) assert.equal(s.planes.filter((p) => p.team === 0).length, 2)
    fly(s, 280, fight)
    assert.equal(s.state, 'won', 'mission ' + (m + 1) + ' ' + s.reason)
    if (m === 2) assert.equal(s.events.filter((e) => e.type === 'ring').length, 7)
    if (m === 4) assert.ok(!s.events.some((e) => e.type === 'launch'))
    assert.ok(s.landed)
    assert.ok(s.stars > 0 && s.stars <= 3)
  }
})

test('endless waves progress and an empty magazine cannot deadlock a wave', () => {
  const s = fly(new Sim(5, 1), 20, fight)
  assert.ok(s.wave >= 2 && s.kills >= 1)
  const stranded = new Sim(5, 2, 0)
  stranded.player.gun = stranded.player.ir = stranded.player.radar = 0
  fly(stranded, 8.2)
  assert.ok(stranded.player.gun > 0 && stranded.player.ir > 0 && stranded.player.radar > 0)
  s.press('finish')
  assert.equal(s.state, 'won')
})

test('free flight remains unarmed and turns back at the edge of the sheet', () => {
  const s = fly(new Sim(6, 2), 180.1, { gun: true, missile: true })
  assert.equal(s.bullets.length + s.missiles.length, 0)
  assert.equal(s.state, 'playing')
  s.press('finish')
  assert.equal(s.stars, 3)
})

test('different display rates produce the same fixed-step path', () => {
  function run(rate) {
    const s = new Sim(6, 0),
      step = 1 / 120
    let residual = 0
    for (let frame = 0; frame < rate * 10; frame++) {
      residual += 1 / rate
      while (residual + 1e-10 >= step) {
        s.step(step, {
          throttle: s.time < 2 ? 1 : 0,
          roll: s.time < 6 ? 0.28 : 0,
          pitch: s.time < 1 ? 0.09 : 0,
        })
        residual -= step
      }
    }
    return s.player.pos
  }
  const base = run(60)
  for (const fps of [24, 30, 75, 90, 144]) assert.ok(run(fps).distanceTo(base) < 1e-7)
})

test('landing checks reject missing gear and excessive sink rates', () => {
  for (const [gear, velocity, word] of [
    [false, 3, '起落架'],
    [true, 16, '着陆过重'],
  ]) {
    const s = new Sim(6, 1)
    const p = s.player
    p.pos.set(0, 22, 8500)
    p.speed = 80
    p.gear = gear
    p.gamma = -Math.asin(velocity / 80)
    fly(s, 0.45)
    assert.equal(s.state, 'lost')
    assert.ok(s.reason.includes(word), s.reason)
  }
})

test('engine lapse, afterburner threshold and IR decoy heat penalty', async () => {
  const { flare } = await import('../src/jet/combat.js')
  const { integrate } = await import('../src/jet/airframe.js')
  function accelerate(alt, throttle) {
    const s = new Sim(6, 0)
    const p = s.player
    p.pos.y = alt
    p.speed = 90
    p.throttle = throttle
    integrate(s, p, 1 / 120, {})
    return p
  }
  const normal = accelerate(2500, 0.88),
    ab = accelerate(2500, 0.881)
  assert.ok(!normal.ab && ab.ab && ab.fuel < normal.fuel)
  assert.ok(normal.speed > accelerate(8000, 0.88).speed)
  for (const afterburner of [false, true]) {
    const s = new Sim(1, 0),
      p = s.player
    p.ab = afterburner
    s.rnd = () => 0.72
    const missile = { pos: p.pos.clone(), kind: 'IR', target: p }
    s.missiles.push(missile)
    assert.ok(flare(s, p))
    assert.equal(missile.target === p, afterburner)
    assert.equal(p.flares, 23)
  }
})

test('radar lock fails behind a ridge and the ridge intercepts a launched missile', async () => {
  const { projectiles } = await import('../src/jet/combat.js')
  const s = new Sim(2, 0)
  const p = s.player
  p.pos.set(0, 170, 4400)
  const target = { pos: V(3650, 160, 4200), hp: 100, vel: V() }
  p.forward.subVectors(target.pos, p.pos).normalize()
  assert.equal(lockError(s, p, target, 'RADAR'), '在山丘后面')
  const m = {
    target: null,
    age: 0,
    pos: p.pos.clone(),
    prev: p.pos.clone(),
    vel: V(760, 0, 0),
    kind: 'RADAR',
    travel: 0,
    owner: p,
  }
  s.missiles.push(m)
  for (let i = 0; i < 380 && s.missiles.length; i++) projectiles(s, 1 / 120)
  assert.equal(s.missiles.length, 0)
  assert.ok(s.events.some((e) => e.type === 'explosion' && e.pos.x < target.pos.x))
})

test('each fighter spawns with its own name, loading, limits and working firing controls', () => {
  const profiles = [
    ['J-10C', 420, 4, 2, 24, 9],
    ['J-35', 500, 4, 4, 30, 9],
    ['J-20', 600, 4, 6, 40, 8.5],
  ]
  for (const [index, profile] of profiles.entries()) {
    const sim = new Sim(1, index, 1)
    const p = sim.player
    assert.deepEqual([p.name, p.gun, p.ir, p.radar, p.flares, p.limit], profile)
    assert.equal(p.jet, index)
    fly(sim, 1.7)
    assert.equal(sim.lock, 1)
    sim.press('missile')
    assert.equal(p.ir, 3)
    assert.equal(sim.missiles[0].owner, p)
    sim.press('flare')
    assert.equal(p.flares, profile[4] - 1)
    sim.press('weapon')
    fly(sim, 1.7)
    assert.equal(sim.weapon, 'RADAR')
    assert.equal(sim.lock, 1)
    sim.press('missile')
    assert.equal(p.radar, profile[3] - 1)
  }
})
