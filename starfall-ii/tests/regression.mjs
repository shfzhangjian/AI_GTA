import { strict as assert } from 'node:assert'
import { Match } from '../src/sim.js'
import { d } from '../src/nav.js'
const m = new Match('frost'),
  a = m.me,
  b = m.camps[1]
a.x = b.x - 6
a.z = b.z
b.hp = 1
m.shoot(a, b)
m.hit(m.heroes[5], a, 10000)
for (let i = 0; i < 20; i++) m.step(1 / 30)
assert.equal(b.hp, 0)
assert.equal(a.hp, 0)
assert(a.respawn > 0)
for (let i = 0; i < 220; i++) m.step(1 / 30)
assert(a.hp > 0)
assert.equal(a.respawn, 0)
for (let n of [1, 55]) {
  let m = new Match('frost'),
    a = m.me,
    b = m.camps[1]
  a.x = b.x - 11
  a.z = b.z
  b.stun = 5
  m.input.fire = true
  for (let i = 0; i < 80; i++) {
    if (i === n) m.input.fire = false
    m.step(1 / 30)
  }
  assert(d(a, b) > 7)
  assert.equal(a.route.length, 0)
  if (n === 1) assert(d(a, b) > 10)
}
{
  let m = new Match('sun')
  let a = m.me
  let core = m.cores[1]
  assert(core.locked)
  m.hit(a, core, 40000)
  assert.equal(core.hp, core.max)
  for (let outer of [true, false]) {
    let next = m.buildings.find((t) => t.team === 1 && t.lane === 1 && t.outer === outer)
    assert(!next.locked)
    m.hit(a, next, 40000)
  }
  assert(!core.locked)
  m.hit(a, core, 40000)
  assert.equal(m.winner, 0)
}
{
  let m = new Match('storm', 1, () => {}, 100, true)
  let a = m.me,
    p = m.shrines[0]
  a.x = p.x
  a.z = p.z
  a.hp = 100
  m.step(1 / 30)
  assert(a.hp > 300 && a.shield > 0 && p.cd > 21)
  m.score[0] = 34
  m.hit(a, m.heroes[6], 1e5)
  assert.equal(m.winner, 0)
}
{
  let m = new Match(),
    a = m.me
  m.order({ x: -5, z: 5 })
  for (let i = 0; i < 250; i++) m.step(1 / 30)
  assert(d(a, { x: -5, z: 5 }) < 1, 'Route should pass two towers')
  m.back()
  m.step(1 / 30)
  assert(a.recall > 0)
  m.hit(m.heroes[5], a, 2)
  assert.equal(a.recall, 0)
}
console.log(
  'OK: neutral kill after death, ranged spacing, respawn, fort locks, match resolution, bridge heal, 35 kills, path, recall',
)
{
  let m = new Match('jade'),
    a = m.me
  m.rally()
  let first = m.call
  assert(first.responders.length === 2)
  m.rally()
  assert(m.call === first)
  for (let i = 0; i < 401; i++) m.step(1 / 30)
  assert.equal(m.call, null)
  assert(m.signalAt > m.t)
  console.log('OK: rally response, duration and cooldown')
}
