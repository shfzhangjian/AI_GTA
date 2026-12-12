// Run with Node.js 22 or later: node tools/test-physics.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Physics } from '../src/physics.js'

const boards = JSON.parse(readFileSync(new URL('../src/layout.json', import.meta.url), 'utf8'))

function advance(sim, frames, left = false, right = false) {
  for (let i = 0; i < frames; i++) sim.step(1 / 60, left, right)
}

function checkControls(board) {
  const events = []
  const p = new Physics(board, type => events.push(type))
  const rest = p.flippers.map(f => f.angle)
  advance(p, 10, true, true)
  assert(p.flippers[0].angle < 0 && p.flippers[1].angle > Math.PI)
  assert.deepEqual(p.ball, { x: 660, y: 914, vx: 0, vy: 0 })
  advance(p, 10)
  assert.deepEqual(p.flippers.map(f => f.angle), rest)

  for (const x of [278, 378]) {
    p.reset()
    assert(p.launch(0.5))
    assert(!p.launch(1))
    Object.assign(p.ball, { x, y: 900, vx: 0, vy: 600 })
    advance(p, 4, x < 328, x > 328)
    assert(p.ball.vy < -1100, 'a timed flip must drive the ball uphill')
    assert((328 - x) * p.ball.vx > 0, 'the shot should travel toward center')
  }
  assert(p.nudge())
  assert(!p.nudge(), 'nudge has a cooldown')
  p.reset()
  assert(!p.nudge())
  p.launch(1)
  Object.assign(p.ball, board.gems[0], {vx: 0, vy: 0})
  advance(p, 1)
  assert(p.collected[0])
  p.refill()
  advance(p, 1)
  assert(!p.collected[0], 'the ball must leave a gem before collecting it again')
  assert.equal(events.filter(t => t === 'gem').length, 1)

  p.reset()
  assert(!p.shield)
  p.launch(1)
  assert(p.shield)
  Object.assign(p.ball, {x: 328, y: 965, vx: 0, vy: 480})
  advance(p, 1)
  assert(!p.shield && p.ball.vy < 0)
  Object.assign(p.ball, {x: 328, y: 965, vx: 0, vy: 480})
  advance(p, 15)
  assert(p.drained)
  assert.equal(events.filter(t => t === 'save').length, 1)

  // A slow ball at either hinge must roll onto the flipper without a nudge.
  for (const f of board.flippers) {
    for (let d = -30; d <= 23; d += 0.5) {
      p.reset()
      p.launch()
      const y = f.y - 37 + Math.min(0, d * 0.64)
      Object.assign(p.ball, {x: f.x + f.side * d, y, vx: 0, vy: 0})
      advance(p, 36)
      assert((p.ball.x - f.x) * f.side > 36, 'ball stuck near flipper pivot')
    }
  }

  // Substepping produces identical results across common display refresh rates.
  const atFPS = fps => {
    const s = new Physics(board)
    s.launch(1)
    for (let i = 0; i < fps * 3; i++) s.step(1 / fps, false, false)
    return s.ball
  }
  assert.deepEqual(atFPS(30), atFPS(144))
}

function runSeries(board, autoPlay) {
  let total = 0, quickest = Infinity, targets = 0, flips = 0
  const gems = new Set()
  const n = autoPlay ? 12 : 101
  for (let k = 0; k < n; k++) {
    let drains = 0, holdLeft = 0, holdRight = 0
    const p = new Physics(board, (type, { power, x, y, index }) => {
      assert(power >= 0 && power <= 1 && Number.isFinite(x + y))
      if (type === 'drain') drains++
      if (type === 'bumper') targets++
      if (type === 'gem') gems.add(index)
      if (type === 'wall' && index < 0 && p.ball.vy < -500) flips++
    })
    p.launch(k / (n - 1))
    const max = autoPlay ? 25 : 55
    let apex = Infinity
    for (let i = 0; i < max * 60 && !p.drained; i++) {
      const { x, y, vx, vy } = p.ball
      assert(Number.isFinite(x + y + vx + vy))
      assert(x >= 51 && x <= 669 && y >= 41 && y <= 1050, 'escaped board')
      apex = Math.min(apex, y)
      if (autoPlay && vy > 0 && y > 900 && x > 195 && x < 461) {
        if (x < 328) holdLeft = 5
        else holdRight = 5
      }
      p.step(1 / 60, holdLeft-- > 0, holdRight-- > 0)
    }
    assert(apex < 160, 'all launch powers must clear the chute')
    total += p.time
    quickest = Math.min(quickest, p.time)
    if (!autoPlay) {
      advance(p, 10)
      assert.equal(drains, 1, 'idle ball must drain exactly once')
      assert(!p.launch(1))
      p.reset()
      assert(!p.collected.some(Boolean))
    }
  }
  assert(targets >= n)
  assert.equal(gems.size, board.gems.length)
  if (autoPlay) assert(flips >= n * 2)
  return { plays: n, meanSeconds: +(total / n).toFixed(2), shortest: +quickest.toFixed(2), targets, flips }
}

for (const [i, board] of boards.entries()) {
  checkControls(board)
  const idle = runSeries(board, false)
  const play = runSeries(board, true)
  assert(play.meanSeconds > idle.meanSeconds)
  console.log('Board', i + 1, {idle, play})
}
