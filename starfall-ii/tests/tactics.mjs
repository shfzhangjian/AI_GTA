import assert from 'node:assert/strict'
import { Match, track } from '../src/sim.js'
import { clear, d, path, obstacles, point } from '../src/nav.js'
import { detour } from '../src/tactics.js'
import { RemoteMatch, snapshot } from '../online/protocol.js'
const dt = 1 / 30
function scenario(hero = 'sun', bridge = false) {
  const m = new Match(hero, 1, () => {}, 817, bridge)
  m.nextWave = Infinity
  for (const u of m.heroes) {
    u.hp = 0
    u.respawn = 0
  }
  const put = (i, x, z) =>
    Object.assign(m.heroes[i], { hp: m.heroes[i].max, x, z, bot: true, think: 0, lane: 1, side: 0 })
  return {
    m,
    put,
    go: (n) => {
      for (let i = 0; i < n; i++) m.step(dt)
    },
  }
}
// Cross each rock at several angles, except where endpoints are inside a second rock.
const terrain = scenario()
const walker = terrain.put(1, 0, 0)
let routes = 0
for (const [x, z, r] of obstacles)
  for (let i = 0; i < 6; i++) {
    const dx = Math.cos((i * Math.PI) / 6) * (r + 2),
      dz = Math.sin((i * Math.PI) / 6) * (r + 2)
    const a = point(x + dx, z + dz),
      b = point(x - dx, z - dz)
    if (obstacles.some(([x, z, r]) => d({ x, z }, a) < r + 0.42 || d({ x, z }, b) < r + 0.42)) continue
    const route = path(a, b)
    assert(route.length > 1)
    assert(d(route.at(-1), b) < 0.1)
    for (let j = 0; j < route.length; j++) assert(clear(route[j - 1] || a, route[j]))
    Object.assign(walker, a, {
      route: [],
      goal: null,
      repath: 0,
      steerSample: null,
      bypass: null,
      passSide: 0,
    })
    for (let frame = 0; frame < 185 && d(walker, b) > 0.38; frame++) {
      terrain.m.t += dt
      walker.repath -= dt
      terrain.m.walk(walker, detour(terrain.m, walker, b), walker.speed, dt, true)
    }
    assert(d(walker, b) < 0.6, 'a valid route must be traversable with live movement')
    routes++
  }
assert(routes > 300)
for (const edge of [-46.8, 46.8]) {
  const a = point(edge, 40),
    b = point(-edge, -40)
  const route = path(a, b)
  assert(route.length && d(route.at(-1), b) < 0.1)
  for (let i = 0; i < route.length; i++) assert(clear(route[i - 1] || a, route[i]))
}
console.log('PASS', routes, 'rock crossings, no edge wrapping')
for (const team of [0, 1])
  for (const bridge of [false, true]) {
    const { m, put, go } = scenario('sun', bridge),
      s = team ? -1 : 1
    const tower = m.buildings.find((b) => b.kind === 'tower' && b.outer && b.team !== team && b.lane === 1)
    const h = put(team * 5, -s * 2, s * 2)
    go(65)
    assert.equal(h.intent, 'stage')
    const wait = point(h.x, h.z)
    go(100)
    assert(d(h, wait) < 0.2)
    assert(d(tower, h) > tower.range + h.r)
    assert.equal(tower.hp, tower.max)
    const minion = Object.assign(m.add(team, 'siege', s * 8, -s * 8), {
      side: 0,
      lane: 1,
      stun: 10,
      hp: 9000,
      max: 9000,
    })
    go(88)
    assert.equal(h.focus, tower)
    assert(tower.hp < tower.max, 'hero should push with cover')
    minion.hp = 0
    go(80)
    assert(d(tower, h) > tower.range + h.r, 'did not withdraw when cover was lost')
    assert(['withdraw', 'stage'].includes(h.intent))
  }
console.log('PASS both teams wait, siege then disengage on both maps')
{
  const { m, put, go } = scenario('sun', true)
  const b = put(7, 1, -1)
  b.stun = 10
  const shooter = put(1, -1, 1)
  shooter.cd = [5, 5, 5]
  const original = d(b, shooter)
  go(26)
  assert(d(shooter, b) > original + 3, 'ranged bot should create space')
  assert(shooter.attack > 0)
  const held = point(shooter.x, shooter.z)
  go(55)
  assert(d(held, shooter) < 0.5)
  assert(d(shooter, b) < shooter.range + b.r)
}
console.log('PASS kiting, firing and settling in the range band')
{
  const { m, put } = scenario('sun', true)
  const exposed = put(1, 0, 0)
  exposed.bot = false
  const defender = put(3, -2, 1)
  assert.equal(defender.kind, 'jade')
  const diver = put(5, 1.8, -1.3)
  diver.focus = exposed
  const friend = put(2, -3, 2),
    farther = put(6, 4, -3)
  diver.hp = diver.max * 0.42
  exposed.hp = exposed.max * 0.35
  const initial = exposed.hp
  m.tactics.update()
  m.thinkBot(defender)
  m.thinkBot(friend)
  assert.equal(defender.job?.type, 'cover')
  assert.equal(defender.focus, diver)
  assert.equal(friend.focus, diver)
  assert(exposed.shield > 0 && exposed.hp > initial)
  assert.equal(farther.hp, farther.max)
}
console.log('PASS peel, shared focus and shield for an injured teammate')
{
  const { m, put } = scenario('sun', false)
  const hero = put(0, 0, 0),
    enemy = put(5, 1, 0)
  hero.lv = 4
  enemy.stun = 1
  m.tactics.update()
  m.thinkBot(hero)
  assert.equal(hero.cd[2], 0, 'do not stack control')
  hero.anim = 0
  enemy.stun = 0.12
  m.thinkBot(hero)
  assert(hero.cd[2] > 0)
}
{
  const { m, put } = scenario()
  const caller = put(0, 0, 0)
  caller.bot = false
  for (let i = 1; i < 5; i++) put(i, -10 - i, 10 + i)
  m.rally(caller)
  m.tactics.update()
  for (const h of m.call.responders) {
    m.thinkBot(h)
    assert.equal(h.intent, 'rally')
  }
  const diver = put(5, -36, 36)
  m.tactics.next = 0
  m.tactics.update()
  const defenders = m.heroes.filter((h) => h.team === 0 && h.job?.type === 'defend')
  assert.equal(defenders.length, 2)
  for (const h of defenders) {
    m.thinkBot(h)
    assert(d(h.destination, diver) < 8)
  }
}
console.log('PASS chained control, rally and emergency core defence')
{
  const { m, put } = scenario()
  const siege = Object.assign(m.add(0, 'siege', 8, -8), { lane: 1, side: 0 })
  Object.assign(m.add(1, 'soldier', 9, -9), { lane: 1, side: 0 })
  m.tactics.creep(siege)
  assert.equal(siege.focus.kind, 'tower')
  const soldier = Object.assign(m.add(0, 'soldier', 0, 0), { lane: 1, side: 0 })
  const bait = put(5, -2.8, 2.8)
  m.tactics.creep(soldier)
  assert.notEqual(soldier.focus, bait)
  assert(track[1].near(soldier.destination) > track[1].near(soldier))
}
console.log('PASS siege target priority and minion chase leash')
{
  const m = new Match('frost')
  for (let i = 0; i < 120; i++) m.step(dt)
  const receiver = new RemoteMatch(false, 0, () => {})
  receiver.apply(snapshot(m, []))
  for (const h of m.heroes.filter((u) => u.bot)) {
    assert(h.task)
    assert.equal(receiver.all.get(h.id).task, h.task)
  }
}
console.log('PASS AI action labels replicated through LAN snapshots')
