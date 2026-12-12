// node tests/flight.mjs
import assert from 'node:assert/strict'
import { Flight, maps, defaults, base, stats, clamp, wrap, course } from '../src/flight.js'
import { createWorld } from '../src/world.js'

// Only stub the pine texture's draw calls. Use the game's actual terrain, tree
// placement, addLandmarks collision boxes and world.crash in every flight.
function buildWorld(scene, low) {
  const noop = () => {}
  const context = { fillRect: noop, beginPath: noop, moveTo: noop, lineTo: noop, fill: noop }
  globalThis.document = { createElement: () => ({ getContext: () => context }) }
  try {
    return createWorld(scene, course(scene, 'race'), false, low)
  } finally {
    delete globalThis.document
  }
}

function launch(scene, world, mode, seat = 0, spec = base) {
  const events = []
  const f = new Flight({ scene, world, mode, seat, settings: defaults, spec, notify: e => events.push(e) })
  return { f, events }
}

const idle = { forward: 0, strafe: 0, turn: 0, lift: 0, boost: false }
const ahead = { ...idle, forward: 1 }

// A simple virtual pilot. All movement, including braking at rescue points,
// goes through the same normalized stick inputs as human flight.
function pilot(f) {
  let target = f.target
  if (f.scene === 'zone' && f.mode === 'rescue' && f.index === 3) {
    // Cross the block in the gap between the two rows of buildings.
    if (f.z < -177) target = { x: -24, y: 6, z: -170 }
    else if (f.x < 22) target = { x: 28, y: 6, z: -170 }
  }
  const dx = target.x - f.x, dz = target.z - f.z
  const d = Math.hypot(dx, dz)
  const bearing = wrap(Math.atan2(dx, -dz) - f.yaw)
  const speed = d * 1.45 + (f.mode === 'rescue' ? 0 : 6)
  const amount = clamp(speed / f.stats.speed, 0, 0.86)
  return {
    forward: amount * Math.max(0, Math.cos(bearing)),
    strafe: clamp(amount * Math.sin(bearing) / 0.72, -1, 1),
    turn: d > 1 ? clamp(bearing * 1.9, -1, 1) : 0,
    lift: clamp((target.y - f.y) * 0.22, -1, 1),
    boost: false
  }
}

function runCourse(scene, world, mode, seat, fps) {
  const { f, events } = launch(scene, world, mode, seat)
  const label = [scene, mode, 'seat ' + seat, fps + ' Hz'].join(' / ')
  const count = mode === 'rescue' ? 5 : maps[scene].path.length
  assert.equal(f.gates.length, count)
  for (let step = 0; step < 90 * fps && f.passed < count; step++) {
    const before = f.passed, hold = f.hold
    f.tick(1 / fps, pilot(f))
    assert.equal(f.hits, 0, label + ' collision before checkpoint ' + (before + 1))
    if (f.passed > before) {
      assert.equal(f.passed, before + 1)
      if (mode === 'rescue') {
        assert.ok(f.speed < 4 && hold > 0.95, label + ' must slow down and hold')
      }
    }
  }
  assert.equal(f.passed, count, label)
  assert.ok(f.battery > 0 && f.battery < 100)
  assert.ok(f.distance > 500 && Object.values(f.pose()).every(Number.isFinite))
  const expected = Array(count).fill('pass')
  if (mode === 'free') {
    assert.equal(f.index, 0)
    assert.equal(f.done, false)
  } else {
    expected[count - 1] = 'finish'
    assert.equal(f.done, true)
    const finalPose = f.pose()
    f.tick(1 / fps, ahead)
    assert.deepEqual(f.pose(), finalPose)
  }
  assert.deepEqual(events, expected, label)
}

function controls(scene, world) {
  const { f, events } = launch(scene, world, 'free')
  const start = [f.x, f.y, f.z]
  const position = () => [f.x, f.y, f.z]
  // Passing the first plane well above the ring must not count as a gate.
  for (let i = 0; i < 210; i++) f.tick(1 / 60, i < 60 ? { ...idle, lift: 1 } : ahead)
  assert.ok(f.z < f.target.z && f.passed === 0)
  f.spawn()
  assert.deepEqual(position(), start)
  assert.equal(f.speed, 0)
  for (let i = 0; i < 240 && !f.passed; i++) f.tick(1 / 60, { ...ahead, boost: true })
  assert.equal(f.passed, 1)
  assert.ok(f.charge < 1 && f.speed > f.stats.speed)
  for (let i = 0; i < 100 && !f.hits; i++) f.tick(1 / 60, { ...idle, lift: -1 })
  assert.deepEqual(events, ['boost', 'pass', 'crash'])
  assert.equal(f.hits, 1)
  assert.equal(f.speed, 0)
  assert.deepEqual(position(), maps[scene].path[0])
  for (let i = 0; i < 1000 && events.at(-1) !== 'boundary'; i++) f.tick(1 / 60, { ...idle, lift: 1 })
  assert.equal(events.at(-1), 'boundary')
  assert.equal(f.charge, 1)
  assert.deepEqual(position(), maps[scene].path[0])
}

function systems(world) {
  const { f, events } = launch('zone', world, 'free')
  // A straight line at constant altitude meets a real building past gate one.
  for (let i = 0; i < 420 && !f.hits; i++) f.tick(1 / 60, ahead)
  assert.deepEqual(events, ['pass', 'crash'])
  assert.deepEqual([f.x, f.y, f.z], maps.zone.path[0])

  const fly = spec => {
    const { f } = launch('zone', world, 'free', 0, spec)
    for (let i = 0; i < 60; i++) f.tick(1 / 60, ahead)
    return f
  }
  const stock = fly(base)
  const fast = fly({ ...base, motor: 1 })
  const long = fly({ ...base, cell: 2 })
  assert.ok(fast.speed > stock.speed && fast.battery < stock.battery)
  assert.ok(long.speed < stock.speed && long.battery > stock.battery)
  assert.ok(stats({ ...base, prop: 1 }).response > stock.stats.response)
  assert.ok(stats({ ...base, prop: 2 }).endurance > stock.stats.endurance)

  const depleted = launch('zone', world, 'free', 0, { ...base, motor: 1, prop: 1, cell: 1 })
  for (let i = 0; i < 9000 && !depleted.events.length; i++) depleted.f.tick(1 / 30, idle)
  assert.deepEqual(depleted.events, ['swap'])
  assert.equal(depleted.f.battery, 100)
  assert.equal(depleted.f.speed, 0)

  const rescue = launch('zone', world, 'rescue')
  for (let i = 0; i < 180; i++) rescue.f.tick(1 / 60, ahead)
  assert.ok(rescue.f.z < rescue.f.target.z && rescue.f.passed === 0, 'A high-speed flyby cannot complete a rescue')
}

for (const scene of Object.keys(maps)) {
  for (const low of [true, false]) {
    const world = buildWorld(scene, low)
    for (const mode of ['race', 'rescue', 'free']) {
      for (let seat = 0; seat < 6; seat++) runCourse(scene, world, mode, seat, low ? 30 : 60)
    }
    controls(scene, world)
    if (scene === 'zone') systems(world)
    world.dispose()
  }
  console.log('PASS', scene, 'all 6 seats, 30/60 Hz, race, rescue, free, reset, ground contact and boundaries')
}
console.log('PASS landmark collision, upgrades, battery swap and rescue speed limit')
