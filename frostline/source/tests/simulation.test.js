import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Run, Trail, courses } from '../src/simulation.js'

const RACE = 0,
  ESCAPE = 1,
  FREESTYLE = 2
const coast = () => ({})
const tuck = () => ({ tuck: true })

// Drive real runs using only keyboard-equivalent inputs. Bound the loop so a
// regression that stops forward progress fails instead of hanging the suite.
function play(id, mode, control, done = (r) => r.ended, fps = 60) {
  const events = []
  const run = new Run(id, mode, (name, data) => events.push({ name, data }))
  for (let frame = 0; frame < 180 * fps && !done(run) && !run.ended; frame++) {
    run.step(1 / fps, control(run))
  }
  assert.ok(done(run), `Goal not reached after ${run.time.toFixed(1)} s on ${run.trail.name}`)
  return { run, events }
}

// Aim at the next gate or leave room around a hazard. Release the steering
// key early to account for the time it takes to straighten up.
function steer(r, target) {
  const error = target - r.x - r.vx * 0.16 - r.turn * 1.07
  return Math.abs(error) > 0.15 ? Math.sign(error) : 0
}

function raceLine(r) {
  const f = r.trail.features.find((f) => f.s > r.s && f.kind !== 'ramp')
  let target = 0
  if (f?.kind === 'gate') target = f.x
  else if (f) target = -Math.sign(f.x || 1) * Math.max(0, f.r + 1.2 - Math.abs(f.x))
  return { turn: steer(r, target), tuck: true }
}

for (const [id, course] of courses.entries()) {
  test(`${course.name} | steering through gates wins against the field`, () => {
    const { run, events } = play(id, RACE, raceLine)
    const straight = play(id, RACE, tuck)
    assert.equal(run.s, course.length)
    assert.ok(run.bots.length > 0)
    assert.equal(run.rank, 1)
    assert.equal(run.hit, 0)
    assert.ok(run.gatesTotal > 0)
    assert.equal(run.gates, run.gatesTotal)
    assert.equal(events.filter((e) => e.name === 'gate').length, run.gates)
    assert.ok(straight.events.some((e) => e.name === 'miss'))
    assert.ok(straight.run.rank > 1)
    assert.ok(run.time < straight.run.time)
  })

  test(`${course.name} | the avalanche catches a passive skier but can be outrun`, () => {
    const caught = play(id, ESCAPE, coast).run
    assert.ok(caught.caught && caught.distance <= 0)
    assert.equal(caught.danger, 1)
    assert.ok(caught.s < course.length)
    const endTime = caught.time
    caught.step(1 / 60, { tuck: true, jump: true })
    assert.equal(caught.time, endTime)

    const escaped = play(id, ESCAPE, raceLine).run
    assert.equal(escaped.s, course.length)
    assert.ok(!escaped.caught && escaped.distance > 0)
    assert.ok(escaped.danger >= 0 && escaped.danger < 1)
  })
}

test('race progression stays consistent at 30 and 120 physics steps per second', () => {
  const [slow, fast] = [30, 120].map((fps) => play(2, RACE, raceLine, undefined, fps).run)
  assert.equal(slow.rank, fast.rank)
  assert.equal(slow.gates, fast.gates)
  assert.ok(Math.abs(slow.time - fast.time) < 0.5)
})

test('tuck accelerates, braking overrides tuck, and steering works in both directions', () => {
  const after = (control) => play(0, RACE, control, (r) => r.time >= 1.1).run
  const normal = after(coast)
  const fast = after(tuck)
  const braking = after(() => ({ brake: true, tuck: true }))
  assert.ok(fast.v > normal.v && normal.v > braking.v && braking.v > 0)
  assert.equal(braking.tuck, 0)
  const left = after(() => ({ turn: -1 }))
  const right = after(() => ({ turn: 1 }))
  assert.ok(left.x < 0 && right.x > 0)
  assert.equal(left.x, -right.x)
})

test('first gate gives an immediate speed boost which expires before the next gate', () => {
  let before = 0
  const { run } = play(
    0,
    RACE,
    (r) => {
      before = r.v
      return tuck()
    },
    (r) => r.gates > 0,
  )
  assert.ok(run.boost > 0)
  const speed = run.v
  assert.ok(speed > before + 3)
  assert.equal(run.max, speed)
  for (let i = 0; i < 180; i++) run.step(1 / 60, {})
  assert.equal(run.gates, 1)
  assert.equal(run.boost, 0)
  assert.ok(run.v < speed)
})

test('manual jump cannot be relaunched midair and lands before the first ramp', () => {
  const { run, events } = play(
    0,
    FREESTYLE,
    (r) => ({
      jump: r.time >= 0.6 && (!r.h || r.vy > 2),
    }),
    (r) => r.jumps > 0,
  )
  assert.deepEqual(
    events.map((e) => e.name),
    ['jump', 'land'],
  )
  assert.equal(events[0].data, false)
  assert.ok(run.s < run.trail.features[0].s)
  assert.equal(run.h, 0)
  assert.ok(run.points > 0)
})

test('ramps launch automatically and a landed spin earns a bonus and combo multiplier', () => {
  function twoRamps(spin) {
    const { run, events } = play(
      0,
      FREESTYLE,
      (r) => {
        const ramp = r.trail.features.find((f) => f.kind === 'ramp' && f.s > r.s)
        if (r.h > 0) return { tuck: true, turn: spin && r.airtime < 0.1 ? 1 : 0 }
        return { tuck: true, turn: steer(r, ramp.x) }
      },
      (r) => r.jumps === 2,
    )
    const jumps = events.filter((e) => e.name === 'jump')
    const landings = events.filter((e) => e.name === 'land').map((e) => e.data)
    assert.deepEqual(
      jumps.map((e) => e.data),
      [true, true],
    )
    assert.equal(run.combo, 2)
    assert.equal(run.points, landings[0].score + landings[1].score)
    assert.equal(landings[1].score, 2 * landings[0].score)
    return landings
  }
  const spins = twoRamps(true)
  const plain = twoRamps(false)
  assert.ok(spins[0].spin && !plain[0].spin)
  assert.equal(spins[0].score - plain[0].score, 360)
})

test('a timed manual jump clears a rock that would slow a grounded skier', () => {
  const rock = new Trail(0, RACE).features.find((f) => f.kind === 'rock' && Math.abs(f.x) < f.r)
  const crossed = (r) => r.s >= rock.s
  const grounded = play(0, RACE, coast, crossed).run
  assert.equal(grounded.hit, 1)
  const jumper = play(
    0,
    RACE,
    (r) => ({
      jump: !r.h && rock.s - r.s < r.v * 0.6,
    }),
    crossed,
  ).run
  assert.ok(jumper.h > 0)
  assert.equal(jumper.hit, 0)
  assert.ok(jumper.v > grounded.v)
})

test('a course-edge collision slows the skier, records one hit and clears the boost', () => {
  let before = 0,
    boost = 0
  const { run, events } = play(
    0,
    RACE,
    (r) => {
      before = r.v
      boost = r.boost
      return { tuck: true, turn: r.gates ? 1 : 0 }
    },
    (r) => r.hit > 0,
  )
  assert.ok(run.v < before * 0.6 && run.stun > 0)
  assert.ok(boost > 0)
  assert.equal(run.boost, 0)
  assert.equal(events.filter((e) => e.name === 'hit').length, 1)
  for (let i = 0; i < 100; i++) run.step(1 / 60, { tuck: true, turn: -1 })
  assert.equal(run.stun, 0)
  assert.ok(run.v > before * 0.6)
})

test('a freestyle crash breaks the combo but keeps banked points', () => {
  const { run, events } = play(
    0,
    FREESTYLE,
    (r) => ({
      turn: r.jumps ? 1 : 0,
      tuck: true,
    }),
    (r) => r.hit > 0,
  )
  assert.equal(run.combo, 0)
  assert.ok(run.points > 0)
  assert.equal(run.points, events.find((e) => e.name === 'land').data.score)
})

test('coasting after the finish slows the player while leaving the result locked', () => {
  const r = play(0, RACE, raceLine).run
  const result = [r.rank, r.time, r.s, r.max]
  const speed = r.v
  for (let frame = 0; frame < 120; frame++) r.coast(1 / 120)
  assert.deepEqual([r.rank, r.time, r.s, r.max], result)
  assert.ok(r.v < speed * 0.25 && r.rollout > 0 && r.brake > 0.5)
})
