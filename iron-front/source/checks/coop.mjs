// Exercise the server simulation and the real client state decoder in memory.
// Each connection receives its own JSON copy just as on a WebSocket.
import assert from 'node:assert/strict'
import test from 'node:test'
import { Duel, roomSettings } from '../lan/duel.js'
import { Network } from '../src/network.js'
import { Match, TYPES } from '../src/sim.js'
import { MAPS } from '../src/terrain.js'
import { visibleTo } from '../src/fog.js'

function session(map = 0, options = {}) {
  const events = [[], []],
    messages = [[], []],
    states = []
  const clients = []
  const duel = new Duel(
    map,
    (seat, payload) => {
      const m = JSON.parse(JSON.stringify(payload))
      if (m.type === 'state') {
        states[seat] = m
        clients[seat].receive(m)
      } else messages[seat].push(m)
    },
    { coop: true, ...options },
  )
  const g = duel.g
  for (const seat of [0, 1]) {
    const team = duel.teams[seat]
    const game = new Match(
      g.w,
      (type, u) => {
        if (type === 'spawn') u.team ^= team
      },
      g.difficulty,
      true,
      { cash: g.banks[team].money, coop: duel.coop },
    )
    const event = (type, u) => events[seat].push({ type, id: u?.id })
    game.events = event
    const socket = { readyState: 1, send: (json) => duel.input(seat, JSON.parse(json)) }
    clients.push(
      Object.assign(Object.create(Network.prototype), {
        app: { game, toast() {}, event },
        socket,
        seat,
        coop: duel.coop,
        sent: 0,
      }),
    )
  }
  const tick = (frames = 2) => {
    for (let i = 0; i < frames; i++) duel.tick(1 / 30)
  }
  const unit = (seat, id) => clients[seat].app.game.units.find((u) => u.id === id)
  tick()
  return { duel, g, clients, states, messages, events, tick, unit }
}

test('房主可选择初始资金、合作难度和自定义战区，未核准的地图字段不能传给对方', () => {
  const map = { ...MAPS[0], i: -1, name: '<北岭>营地', seed: 5050, extra: 'private' }
  const settings = roomSettings({ map, coop: true, cash: 0, difficulty: 2 })
  assert.equal(settings.map.name, '北岭营地')
  assert.ok(!Object.hasOwn(settings.map, 'extra'))
  assert.equal(settings.map.mines.length, 4)
  const d = new Duel(settings.map, () => {}, settings)
  assert.equal(d.g.coop, true)
  assert.equal(d.g.fog, true)
  assert.equal(d.g.difficulty, 2)
  assert.equal(d.g.money, 0)
  assert.equal(d.g.w.m.seed, 5050)
  assert.deepEqual(
    d.g.mines.map((m) => [m.x, m.z]),
    settings.map.mines,
  )
  for (const cash of [-1, 0.5, 100000, null, '5000']) assert.throws(() => roomSettings({ map: 0, cash }))
  for (const invalid of [null, -1, 6, { ...map, seed: -1 }, { ...map, sites: [] }])
    assert.throws(() => roomSettings({ map: invalid }))
  assert.throws(() => roomSettings({ map: 1, coop: 'true' }))
  assert.throws(() => roomSettings({ map: 1, coop: true, difficulty: -1 }))
  const pvp = new Duel(map, () => {}, { cash: 99999 })
  assert.deepEqual(
    pvp.g.banks.map((bank) => bank.money),
    [99999, 99999],
  )
  assert.deepEqual(pvp.teams, [0, 1])
})

test('六个战区均可双人指挥南方基地，共享生产队列和资金但独立驾驶', () => {
  for (const map of MAPS) {
    const {
      duel,
      g,
      clients: [a, b],
      states,
      messages,
      tick,
    } = session(map.i, { cash: 7300 })
    assert.equal(g.cpu, true)
    assert.equal(a.team, 0)
    assert.equal(b.team, 0)
    assert.deepEqual(states[0].units, states[1].units)
    assert.deepEqual(states[0].bank, states[1].bank)
    const initial = g.money
    b.send('buy', { kind: 'tank' })
    assert.equal(g.money, initial - TYPES.tank.cost)
    tick()
    assert.equal(a.app.game.queue[0].kind, 'tank')
    a.send('cancel', { index: 0 })
    tick()
    assert.equal(b.app.game.queue.length, 0)
    assert.deepEqual(states[0].bank, states[1].bank)
    const tank = g.hero,
      foot = g.mobile.find((u) => u.kind === 'rifle')
    const x = foot.x,
      z = tank.z
    a.send('drive', { id: tank.id, speed: 1, look: 0 })
    b.send('drive', { id: foot.id, strafe: 1, look: 0 })
    tick(8)
    assert.ok(tank.z < z && foot.x > x, map.name)
    assert.equal(a.partnerId, foot.id)
    assert.equal(b.partnerId, tank.id)
    b.send('drive', { id: tank.id, speed: -1 })
    assert.equal(messages[1].at(-1).type, 'busy')
    assert.equal(duel.drivers[0], tank)
    assert.equal(duel.drivers[1], foot)
    a.send('order', { ids: [foot.id], mode: 'hold' })
    a.send('skill', { ids: [foot.id] })
    assert.ok(!foot.hold && !foot.skillCD)
    b.send('skill', { ids: [foot.id] })
    assert.ok(foot.skillCD > 0)
    a.send('drive', { id: 0 })
    b.send('drive', { id: tank.id, speed: 1 })
    tick()
    assert.equal(duel.drivers[1], tank)
    assert.equal(b.partnerId, 0)
    assert.equal(a.partnerId, tank.id)
    assert.deepEqual(states[0].units, states[1].units)
  }
})

test('战争迷雾隐藏敌军、弹道和目标编号，重新侦察时恢复模型', () => {
  for (const coop of [true, false]) {
    const { g, clients, events, states, tick, unit } = session(0, { coop })
    const enemy = g.units.find((u) => u.team === 1 && u.kind === 'rifle')
    const scout = g.hero
    const hidden = { x: enemy.x, y: enemy.y, z: enemy.z }
    assert.equal(unit(0, enemy.id), undefined)
    assert.equal(visibleTo(g, 0, enemy), false)
    assert.equal(
      events[0].some((e) => e.type === 'destroy'),
      false,
    )
    clients[0].send('order', { ids: [scout.id], mode: 'attack', enemy: enemy.id })
    assert.ok(!scout.target && !scout.path.length)
    clients[0].send('drive', { id: scout.id, fire: true, enemy: enemy.id, ...hidden })
    g.fire(enemy, { x: enemy.x, y: enemy.y, z: enemy.z + 1 }, null)
    tick(4)
    assert.equal(scout.cd, 0)
    assert.equal(
      events[0].some((e) => e.type === 'fire' || e.type === 'impact'),
      false,
    )
    clients[0].send('drive', { id: 0 })
    for (const u of g.units) u.cd = 100
    const reveal = () => {
      Object.assign(enemy, { x: scout.x, y: scout.y, z: scout.z - 16 })
      tick()
      assert.equal(unit(0, enemy.id).team, 1)
      assert.equal(unit(1, enemy.id).team, coop ? 1 : 0)
      assert.equal(states[0].units.filter((row) => row[0] === enemy.id).length, 1)
      assert.equal(clients[0].app.game.seq, g.seq)
    }
    reveal()
    events[0].length = 0
    Object.assign(enemy, hidden)
    tick()
    assert.equal(unit(0, enemy.id), undefined)
    assert.ok(events[0].some((e) => e.type === 'hide' && e.id === enemy.id))
    assert.equal(
      events[0].some((e) => e.type === 'destroy'),
      false,
    )
    const clientGame = clients[0].app.game
    clientGame.shots.push({ left: 0.03, serial: -1 })
    clients[0].update(0.05)
    assert.equal(
      clientGame.shots.some((s) => s.serial === -1),
      false,
    )
    reveal()
    enemy.hp = 1
    scout.cd = 0
    g.fire(scout, enemy, enemy)
    tick(12)
    assert.equal(unit(0, enemy.id), undefined)
    assert.equal(events[0].filter((e) => e.type === 'destroy' && e.id === enemy.id).length, 1)
  }
})

test('矿车装卸、矿量与回款同步，手动驾驶没有武器', () => {
  const { g, clients, tick, unit } = session()
  const miner = g.units.find((u) => !u.team && u.kind === 'miner')
  const mine = g.mines[0]
  const local = clients.map((c) => c.app.game.mines[0])
  clients[1].send('drive', { id: miner.id, fire: true, x: miner.x, y: miner.y, z: miner.z - 10 })
  tick(4)
  assert.equal(miner.mining, 'manual')
  assert.equal(
    g.shots.some((s) => s.u === miner),
    false,
  )
  clients[1].send('drive', { id: 0 })
  clients[0].send('order', { ids: [miner.id], mode: 'move', x: mine.x, z: mine.z })
  for (let i = 0; i < 25 && miner.cargo === 0; i++) tick(30)
  assert.ok(miner.cargo > 0 && mine.ore < mine.max)
  for (const seat of [0, 1]) {
    const copy = unit(seat, miner.id)
    assert.equal(copy.cargo, miner.cargo)
    assert.equal(copy.mineId, 0)
    assert.equal(copy.mining, miner.mining)
    assert.equal(clients[seat].app.game.mines[0], local[seat])
    assert.equal(local[seat].ore, mine.ore)
  }
  for (let i = 0; i < 30 && !g.bank.mined; i++) tick(30)
  assert.ok(g.bank.mined > 0)
  for (const c of clients) {
    assert.equal(c.app.game.bank.mined, g.bank.mined)
    assert.equal(c.app.game.money, g.money)
  }
  mine.ore = 0
  mine.regen = 9
  tick()
  for (const m of local) assert.ok(m.regen > 8 && m.regen < 9)
})

test('合作模式有电脑增援，双方共同收到胜负结果', () => {
  for (const expected of ['win', 'lost']) {
    const { g, duel, states, tick } = session(0, { difficulty: 2 })
    const before = g.units.filter((u) => u.team === 1).length
    g.waveIn = 0.02
    tick()
    assert.equal(g.wave, 1)
    assert.ok(g.units.filter((u) => u.team === 1).length > before)
    assert.equal(states[1].wave, 1)
    const defender = expected === 'win' ? 1 : 0
    const hq = g.units.find((u) => u.kind === 'hq' && u.team === defender)
    const shooter = g.spawn('tank', 1 - defender, hq.x, hq.z + 24)
    hq.hp = 1
    g.fire(shooter, hq, hq)
    tick(20)
    assert.ok(duel.finished)
    assert.equal(states[0].result, expected)
    assert.equal(states[1].result, expected)
  }
})
