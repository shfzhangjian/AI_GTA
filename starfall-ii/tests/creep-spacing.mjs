// Use the same fixed step and player slots as both offline play and the LAN server.
import assert from 'node:assert/strict'
import { Match, track } from '../src/sim.js'
import { d, vec, along } from '../src/nav.js'

const dt = 1 / 30
function setup({ team = 0, lane = 1, bridge = false, online = false, side = 0 } = {}) {
  const seats = online
    ? Array.from({ length: 10 }, (_, i) => (i % 5 === 0 ? { name: 'P' + i, hero: 'sun' } : null))
    : null
  const m = new Match('sun', 1, () => {}, 401, bridge, seats)
  const h = m.heroes[5 * team],
    tr = track[lane],
    sign = team ? -1 : 1
  // Isolate the lane without disabling actual AI, movement, waves or terrain.
  for (const other of m.heroes) if (other !== h) other.stun = 10
  h.bot = false
  m.nextWave = Infinity
  for (const b of m.buildings) if (b.kind === 'tower') b.hp = 0
  const center = lane === 1 ? tr.length / 2 : 40
  const at = (step, offset = 0) => tr.at(center + step * sign, side + offset)
  const home = at(0),
    forward = vec(home, at(1))
  const progress = (u) => (u.x - home.x) * forward.x + (u.z - home.z) * forward.z
  Object.assign(h, home)
  const add = (kind, step = -3, lateral = 0, t = team) => {
    const p = at(step, lateral)
    return Object.assign(m.add(t, kind, p.x, p.z), { lane, side: side + lateral })
  }
  return { m, h, home, at, forward, progress, add }
}

let worst = 0,
  count = 0
for (const team of [0, 1])
  for (const lane of [0, 1, 2, 'bridge']) {
    const bridge = lane === 'bridge'
    for (const kind of ['soldier', 'caster', 'siege', 'wave']) {
      const { m, h, home, progress, add } = setup({
        team,
        lane: bridge ? 1 : lane,
        bridge,
        online: team === 1,
      })
      const line =
        kind === 'wave'
          ? [add('soldier', -2, -0.8), add('soldier', -2, 0.8), add('caster', -3.6), add('siege', -5.3)]
          : [add(kind)]
      for (let i = 0; i < 85; i++) {
        m.step(dt)
        worst = Math.max(worst, d(h, home))
        for (const c of line) assert(d(c, h) >= c.r + h.r - 1e-6, kind + ' intersects hero')
      }
      assert.equal(worst, 0, 'a minion moved the idle hero')
      for (const c of line) assert(progress(c) > 3, kind + ' did not pass on lane ' + lane + ' team ' + team)
      count++
    }
  }
console.log('PASS', count, 'stationary paths, max hero drift', worst)
{
  const { m, h, home, add, progress } = setup()
  const c = add('siege', -2)
  m.back()
  for (let i = 0; i < 103; i++) {
    m.step(dt)
    assert.equal(d(h, home), 0)
    assert(h.recall > 0)
  }
  assert(progress(c) > 7)
  for (let i = 0; i < 4; i++) m.step(dt)
  assert.equal(d(h, h.start), 0)
}
for (const direction of [-1, 1]) {
  const { m, h, home, forward, add, progress } = setup({ bridge: true, online: true })
  const c = add('soldier', -1.8)
  h.slow = 6
  Object.assign(h.input, { x: forward.x * direction, z: forward.z * direction })
  for (let i = 1; i <= 96; i++) {
    m.step(dt)
    assert(d(h, along(home, forward, h.speed * direction * 0.54 * i * dt)) < 1e-6, 'input changed by contact')
    assert(d(h, c) >= h.r + c.r - 1e-6)
  }
  assert(progress(c) > progress(h) + 0.5, 'failed to pass moving hero')
}
{
  const { m, h, home, add } = setup()
  const overlap = add('siege', 0)
  for (let i = 0; i < 30; i++) {
    m.step(dt)
    assert.equal(d(h, home), 0)
  }
  assert(d(h, overlap) >= overlap.r + h.r - 1e-6)
}
{
  const { m, h, home, add } = setup()
  const enemy = add('soldier', 2.5, 0, 1)
  for (let i = 0; i < 30; i++) {
    m.step(dt)
    assert.equal(d(h, home), 0)
  }
  assert(h.hp < h.max && enemy.attack > 0, 'enemy must still be able to attack')
}
console.log('PASS recall, slowed movement, head-on, overlapping spawn and combat')

// Standing heroes beside the inner and outer allied towers on both maps.
// Spawn a full siege wave from base, with actual spacing and think times.
let passed = 0
for (const bridge of [false, true]) {
  for (const mid of [14, 15, 16, 18, 19, 20, 22, 23, 24, 35, 36, 37, 38, 40, 41, 42, 43, 44]) {
    for (const side of [-2.65, -1.4, 0, 1.4, 2.65]) {
      const m = new Match('sun', 1, () => {}, 105, bridge),
        tr = track[1]
      const home = tr.at(mid, side),
        h = m.me
      if (m.buildings.some((b) => d(home, b) < b.r + h.r + 0.01)) continue
      for (const other of m.heroes) if (other !== h) other.stun = 30
      Object.assign(h, home)
      m.wave = 2
      m.waveSpawn()
      m.nextWave = Infinity
      const line = m.units.filter((e) => e.creep && e.lane === 1 && e.team === 0)
      m.units = m.units.filter((e) => !e.creep || line.includes(e))
      for (let i = 0; i < 30 * (mid / 4.35 + 2.4); i++) {
        m.step(dt)
        assert.equal(d(h, home), 0)
      }
      for (const c of line)
        assert(tr.near(c) > mid + 1, c.kind + ' stuck near tower at ' + [bridge, mid, side, tr.near(c)])
      passed++
    }
  }
}
console.log('PASS', passed, 'tower-side waves')
for (const group of [
  [-1, 1],
  [-2.8, -1.4, 0, 1.4, 2.8],
]) {
  const { m, at, add, progress } = setup({ bridge: true })
  const heroes = group.map((offset, i) => Object.assign(m.heroes[i], at(0, offset), { stun: 8 }))
  const c = add('siege', -4)
  for (let i = 0; i < 125; i++) {
    m.step(dt)
    for (const h of heroes) assert(d(c, h) >= c.r + h.r - 1e-6)
  }
  assert(progress(c) > 2)
}
console.log('PASS multiple heroes blocking the same lane')
// Unmodified spawns include the allied bots that initially cross the player's path.
for (const bridge of [false, true]) {
  for (const seats of [
    null,
    Array.from({ length: 10 }, (_, i) => (i % 5 === 0 ? { hero: 'sun', name: 'P' + i } : null)),
  ]) {
    const m = new Match('sun', 1, () => {}, 50, bridge, seats)
    const players = m.heroes.filter((h) => !h.bot)
    for (let i = 0; i < 180; i++) {
      m.step(dt)
      for (const h of players) assert.equal(d(h, h.start), 0, 'allied units moved a player at spawn')
    }
    for (const team of [0, 1]) {
      const creeps = m.units.filter((u) => u.creep && u.team === team && u.lane === 1)
      assert(creeps.length >= 3 && creeps.every((c) => d(c, m.cores[team]) > 15))
    }
  }
}
console.log('PASS live spawns on both maps, single and LAN')
