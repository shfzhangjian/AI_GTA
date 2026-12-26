import test from 'node:test'
import assert from 'node:assert/strict'
import {
  WIDTH, HEIGHT, BEACON, ROCKS, MAX_AP, COVER_BONUS, HOLD_TO_WIN, TYPES,
  createGame, getStats, distance, inCover, damage, reachable, targets,
  canTransform, apply, endTurn, aiAction,
} from '../src/rules.js'

const find = (s, id) => s.units.find(u => u.id === id)
const at = (cells, p) => cells.find(c => distance(c, p) === 0)
const command = (state, unit, type, extra) => apply(state, { id: unit.id, type, ...extra })

test('new game has six distinct mirrored machines per side and independent state', () => {
  const s = createGame()
  const next = createGame()
  assert.equal(s.turn, 'blue')
  assert.equal(s.round, 1)
  assert.equal(s.units.length, 12)
  const roster = ['bastion', 'falcon', 'lancer', 'viper', 'atlas', 'mantis']
  assert.deepEqual(s.units.map(u => u.type), [...roster, ...roster])
  assert.equal(new Set(s.units.map(u => u.z * WIDTH + u.x)).size, s.units.length)
  for (const type of Object.keys(TYPES)) {
    const left = find(s, 'blue-' + type)
    const right = find(s, 'red-' + type)
    assert.equal(left.x + right.x, WIDTH - 1)
    assert.equal(left.z, right.z)
    assert.equal(left.ap, MAX_AP)
    assert.equal(right.ap, 0)
    assert.equal(left.hp, left.maxHp)
    assert.equal(left.hp, right.maxHp)
    assert.notEqual(getStats(left).mode, getStats({ ...left, form: 1 }).mode)
    assert.ok(!at(ROCKS, left) && !at(ROCKS, right))
  }
  command(s, s.units[0], 'transform')
  assert.deepEqual(next, createGame())
})

test('13 by 9 battlefield has symmetric cover, open flanks and a fair first move to the beacon', () => {
  assert.deepEqual([WIDTH, HEIGHT], [13, 9])
  assert.deepEqual(BEACON, { x: 6, z: 4 })
  const s = createGame()
  assert.equal(new Set(ROCKS.map(r => r.z * WIDTH + r.x)).size, 10)
  for (const r of ROCKS) {
    assert.ok(r.z > 0 && r.z < HEIGHT - 1 && r.z !== BEACON.z)
    assert.ok(at(ROCKS, { x: WIDTH - 1 - r.x, z: r.z }))
    assert.ok(at(ROCKS, { x: r.x, z: HEIGHT - 1 - r.z }))
  }
  for (const team of ['blue', 'red']) {
    const heavy = find(s, team + '-bastion')
    const path = at(reachable(s, heavy), BEACON).path
    assert.equal(path.length, 4)
    assert.ok(path.every(step => step.z === BEACON.z))
    endTurn(s)
  }
})

test('invalid orders do not alter game state', () => {
  const s = createGame()
  const id = 'blue-bastion'
  const invalid = [
    null, {}, { type: 'move' }, { id: 'red-lancer', type: 'pass' },
    { id, type: 'attack', target: 'red-bastion' },
    { id, type: 'attack', target: 'blue-falcon' },
    { id, type: 'move', x: 3, z: 2 }, { id, type: 'move', x: 2, z: 1 },
    { id, type: 'move', x: 2, z: 4 }, { id, type: 'move', x: -1, z: 2 },
    { id, type: 'move', x: 7, z: 5 }, { id, type: 'teleport' },
  ]
  for (const action of invalid) assert.equal(apply(s, action), null)
  assert.deepEqual(s, createGame())
})

test('walkers use legal shortest paths and aircraft cross units and rocks without landing on them', () => {
  const s = createGame()
  const u = find(s, 'blue-falcon')
  const blocked = [...s.units, ...ROCKS]
  const check = () => {
    const cells = reachable(s, u)
    assert.equal(new Set(cells.map(c => c.x + c.z * WIDTH)).size, cells.length)
    for (const end of cells) {
      assert.ok(!at(blocked, end))
      assert.ok(end.path.length > 0 && end.path.length <= getStats(u).move)
      let prev = u
      for (const p of end.path) {
        assert.equal(distance(prev, p), 1)
        assert.ok(p.x >= 0 && p.x < WIDTH && p.z >= 0 && p.z < HEIGHT)
        if (!getStats(u).flying) assert.ok(!at(blocked, p))
        prev = p
      }
      assert.equal(distance(prev, end), 0)
    }
    return cells
  }
  assert.ok(!at(check(), { x: 2, z: 5 }))
  command(s, u, 'transform')
  const cells = check()
  const crossing = at(cells, { x: 2, z: 5 })
  assert.equal(crossing.path.length, 4)
  assert.ok(at(crossing.path, find(s, 'blue-bastion')))
  const crossingRock = at(cells, { x: 3, z: 3 })
  assert.ok(at(crossingRock.path, ROCKS[0]))
  const e = command(s, u, 'move', { x: 2, z: 5 })
  assert.deepEqual(e.from, { x: 2, z: 1 })
  assert.deepEqual(e.path, crossing.path)
  assert.equal(u.ap, MAX_AP - 1)
})

test('transform is reversible and free once while active each turn, deployed artillery is stationary', () => {
  const s = createGame()
  const u = find(s, 'blue-lancer')
  assert.equal(command(s, u, 'transform').form, 1)
  assert.equal(u.ap, MAX_AP)
  assert.equal(canTransform(s, u), false)
  assert.deepEqual(reachable(s, u), [])
  assert.equal(command(s, u, 'transform'), null)
  endTurn(s)
  assert.equal(s.turn, 'red')
  assert.equal(u.ap, 0)
  assert.equal(canTransform(s, u), false)
  endTurn(s)
  assert.equal(s.round, 2)
  assert.equal(canTransform(s, u), true)
  assert.equal(command(s, u, 'transform').form, 0)
  assert.ok(reachable(s, u).length > 0)
  command(s, u, 'pass')
  assert.equal(u.ap, 0)
  assert.equal(command(s, u, 'pass'), null)
  assert.equal(canTransform(s, s.units[0]), true)
})

test('Viper gains seven-square mobility but must route around blocked cells', () => {
  const s = createGame()
  const bike = find(s, 'blue-viper')
  Object.assign(find(s, 'blue-falcon'), { x: 1, z: 0 })
  const flank = { x: 5, z: 0 }
  assert.ok(!at(reachable(s, bike), flank))
  command(s, bike, 'transform')
  const cells = reachable(s, bike)
  assert.equal(at(cells, flank).path.length, 7)
  assert.equal(at(cells, { x: 4, z: 2 }).path.length, 6)
  for (const p of cells) assert.ok(!p.path.some(step => at([...s.units, ...ROCKS], step)))
})

test('Atlas tunnels through obstacles and units but must emerge on open ground for its drill attack', () => {
  const s = createGame()
  const drill = find(s, 'blue-atlas')
  const ally = find(s, 'blue-mantis')
  const enemy = find(s, 'red-viper')
  Object.assign(ally, { x: 2, z: 5 })
  Object.assign(enemy, { x: 5, z: 4 })
  const end = { x: 5, z: 5 }
  assert.ok(!at(reachable(s, drill), end))
  command(s, drill, 'transform')
  const stats = getStats(drill)
  assert.ok(stats.burrowing && !stats.flying)
  const cells = reachable(s, drill)
  const path = at(cells, end).path
  assert.ok(at(path, ally) && at(path, { x: 4, z: 5 }))
  assert.ok(!at(cells, ally) && !at(cells, { x: 4, z: 5 }))
  command(s, drill, 'move', end)
  assert.deepEqual(targets(s, drill), [enemy])
  const event = command(s, drill, 'attack', { target: enemy.id })
  assert.equal(event.damage, 56 - getStats(enemy).armor)
})

test('Mantis swaps point-blank scythe attacks for mobile medium-range fire', () => {
  const s = createGame()
  const spider = find(s, 'blue-mantis')
  const near = find(s, 'red-atlas')
  const far = find(s, 'red-viper')
  Object.assign(near, { x: 1, z: 8 })
  Object.assign(far, { x: 4, z: 8 })
  assert.deepEqual(targets(s, spider), [near])
  command(s, spider, 'transform')
  assert.deepEqual(targets(s, spider), [far])
  assert.equal(getStats(spider).move, 5)
  assert.ok(reachable(s, spider).length > 0)
})

test('minimum range, maximum range, cover and attack lock apply in both forms', () => {
  const s = createGame()
  const gun = find(s, 'blue-lancer')
  const close = find(s, 'red-falcon')
  const far = find(s, 'red-lancer')
  const tank = find(s, 'red-bastion')
  Object.assign(close, { x: 1, z: 6 }) // two squares from the gun
  Object.assign(tank, { x: 8, z: 6 }) // seven squares and behind cover
  tank.form = 1
  assert.deepEqual(targets(s, gun), [close])
  command(s, gun, 'transform')
  assert.equal(distance(gun, far), 8)
  assert.deepEqual(targets(s, gun), [tank, far])
  assert.equal(inCover(s, tank), true)
  assert.equal(inCover(s, close), false)
  const hit = getStats(gun).attack - getStats(tank).armor - COVER_BONUS
  assert.equal(damage(s, gun, tank), hit)
  const e = command(s, gun, 'attack', { target: tank.id })
  assert.equal(e.damage, hit)
  assert.equal(e.killed, false)
  assert.equal(tank.hp, tank.maxHp - hit)
  assert.equal(gun.ap, MAX_AP - 1)
  assert.equal(command(s, gun, 'attack', { target: tank.id }), null)
  assert.deepEqual(targets(s, gun), [])
  endTurn(s)
  endTurn(s)
  assert.equal(gun.attacked, false)
  assert.ok(targets(s, gun).includes(tank))
})

test('a wreck frees its cell, breaking control without letting the attacker fire again', () => {
  const s = createGame()
  const u = find(s, 'blue-bastion')
  const t = find(s, 'red-falcon')
  u.x = BEACON.x - 3
  Object.assign(t, BEACON, { hp: 1 })
  s.hold.red = 1
  const e = command(s, u, 'attack', { target: t.id })
  assert.ok(e.killed)
  assert.equal(t.hp, 0)
  assert.equal(s.hold.red, 0)
  assert.ok(at(reachable(s, u), BEACON))
  command(s, u, 'transform')
  assert.equal(u.attacked, true)
  assert.deepEqual(targets(s, u), [])
  command(s, u, 'move', BEACON)
  endTurn(s)
  assert.equal(t.ap, 0)
  assert.deepEqual(reachable(s, t), [])
})

test('leaving and returning immediately resets the hold streak', () => {
  const s = createGame()
  const u = find(s, 'blue-bastion')
  command(s, u, 'move', BEACON)
  endTurn(s)
  assert.equal(s.hold.blue, 0)
  endTurn(s)
  assert.equal(s.hold.blue, 1)
  command(s, u, 'move', { x: BEACON.x, z: BEACON.z + 1 })
  command(s, u, 'move', BEACON)
  assert.equal(s.hold.blue, 0)
  endTurn(s)
  endTurn(s)
  assert.equal(s.hold.blue, 1)
  assert.equal(s.winner, null)
})

for (const team of ['blue', 'red']) {
  test(team + ' must survive two opponent turns on the beacon', () => {
    const s = createGame()
    if (team === 'red') endTurn(s)
    const holder = find(s, team + '-bastion')
    command(s, holder, 'move', BEACON)
    for (let i = 0; i < HOLD_TO_WIN; i++) {
      endTurn(s)
      assert.equal(s.hold[team], i)
      assert.equal(s.winner, null)
      endTurn(s)
    }
    assert.equal(s.winner, team)
    assert.equal(s.reason, 'beacon')
    assert.equal(s.hold[team], HOLD_TO_WIN)
    assert.equal(aiAction(s), null)
  })
}

test('elimination is immediate and terminal', () => {
  const s = createGame()
  const u = find(s, 'blue-bastion')
  const last = find(s, 'red-bastion')
  for (const t of s.units) if (t.team === 'red') t.hp = 0
  u.x = BEACON.x - 3
  Object.assign(last, BEACON, { hp: 3 })
  command(s, u, 'attack', { target: last.id })
  assert.equal(s.winner, 'blue')
  assert.equal(s.reason, 'elimination')
  const final = structuredClone(s)
  assert.equal(aiAction(s), null)
  assert.equal(command(s, u, 'transform'), null)
  assert.deepEqual(reachable(s, u), [])
  endTurn(s)
  assert.deepEqual(s, final)
})

test('AI interrupts an imminent beacon win even with another kill available', () => {
  const s = createGame()
  const defender = find(s, 'blue-bastion')
  const holder = find(s, 'red-atlas')
  const decoy = find(s, 'red-viper')
  Object.assign(holder, BEACON, { hp: 15 })
  Object.assign(decoy, { x: 3, z: 4, hp: 1 })
  defender.x = 4
  s.hold.red = 1
  for (const u of s.units) if (u !== defender) u.ap = 0
  while (defender.ap && holder.hp) {
    const action = aiAction(s)
    assert.ok(apply(s, action))
  }
  assert.equal(s.hold.red, 0)
  assert.equal(decoy.hp, 1)
})

test('AI completes both sides of a match with bounded, legal, nonmutating decisions', () => {
  for (const redStarts of [true, false]) {
    const s = createGame()
    if (redStarts) endTurn(s)
    const shifted = new Set()
    while (!s.winner && s.round < 20) {
      let count = 0
      const acting = new Set()
      let last
      for (;;) {
        const before = structuredClone(s)
        const action = aiAction(s)
        assert.deepEqual(s, before)
        if (!action) break
        assert.ok(++count <= Object.keys(TYPES).length * (1 + MAX_AP))
        if (action.id !== last) {
          assert.ok(!acting.has(action.id))
          acting.add(action.id)
          last = action.id
        }
        assert.ok(apply(s, action))
        if (action.type === 'transform') shifted.add(find(s, action.id).type)
      }
      assert.ok(s.winner || s.units.every(u => !u.ap))
      endTurn(s)
    }
    assert.ok(s.winner)
    assert.equal(shifted.size, Object.keys(TYPES).length)
  }
})
