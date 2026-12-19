import { Match } from '../src/sim.js'
import { IDS } from '../src/data.js'
import assert from 'node:assert/strict'
for (let id of IDS) {
  let m = new Match(id, 1)
  let a = m.me,
    b = m.heroes[5]
  a.lv = 3
  b.max = b.hp = 9000
  for (let i = 0; i < 3; i++) {
    a.anim = 0
    b.x = a.x + 2
    b.z = a.z
    assert(m.cast(i))
    assert(a.cd[i] > 0)
    for (let j = 0; j < 42; j++) m.step(0.033)
  }
  assert(m.buy(0))
  assert(!m.buy(0))
  m.sell(0)
  assert.equal(a.bag.length, 0)
}
let results = []
for (let n = 0; n < +(process.argv[2] || 3); n++) {
  let m = new Match(IDS[n % 6], 1, () => {}, 473298 + n)
  m.autoplay = true
  let peak = 0
  for (let j = 0; j < 30 * 690 && m.winner == null; j++) {
    m.step(1 / 30)
    peak = Math.max(peak, m.units.length)
    if (j % 1800 === 0 && process.env.VERBOSE)
      console.log(
        Math.floor(m.t),
        m.score,
        m.buildings.map((u) => Math.floor(u.hp / 100)).join(','),
        m.units.length,
        m.heroes.map((u) => [u.kind, ~~u.x, ~~u.z, ~~u.hp].join(':')).join(' '),
      )
  }
  console.log(
    n,
    m.winner,
    ~~m.t,
    m.score,
    peak,
    m.heroes.map((u) => u.kills),
  )
  assert(m.units.every((u) => Number.isFinite(u.x + u.z + u.hp)))
  results.push(m.winner)
}
assert(results.includes(0) || results.includes(1))
