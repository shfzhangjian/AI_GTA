import assert from 'node:assert/strict'
import test from 'node:test'
import { Duel } from '../lan/duel.js'
import { visibleTo } from '../src/fog.js'
import { Network } from '../src/network.js'
import { Match } from '../src/sim.js'
import { STRIKE_COST, STRIKE_CD } from '../src/strike.js'

// Run a server and both client decoders. Serialize both directions so the
// server, the two controllers and their views never share mutable units.
function session(coop) {
  const clients = [],
    states = [],
    events = [[], []],
    notes = [[], []]
  const duel = new Duel(
    0,
    (seat, packet) => {
      const m = JSON.parse(JSON.stringify(packet))
      if (m.type === 'state') {
        states[seat] = m
        clients[seat].receive(m)
      } else if (m.type === 'note') notes[seat].push(m.message)
    },
    { coop },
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
      { coop, fog: true },
    )
    const event = (type, data) => events[seat].push({ type, data })
    game.events = event
    const socket = { readyState: 1, send: (json) => duel.input(seat, JSON.parse(json)) }
    clients.push(
      Object.assign(Object.create(Network.prototype), {
        app: { game, toast() {}, event },
        socket,
        seat,
        coop,
        sent: 0,
      }),
    )
  }
  const tick = (frames = 2) => {
    for (let i = 0; i < frames; i++) duel.tick(1 / 30)
  }
  // Keep autonomous fire out of the scripted scenarios.
  for (const u of g.units) u.cd = 100
  tick()
  const team = duel.teams[1]
  const own = (kind) => g.units.find((u) => u.team === team && u.kind === kind)
  const local = (seat, u) => clients[seat].app.game.units.find((v) => v.id === u.id)
  const seen = (seat, type) => events[seat].filter((e) => e.type === type).map((e) => e.data)
  const shelter = (kind) =>
    g.covers.find((c) => c.kind === kind && visibleTo(g, team, c) && !visibleTo(g, 1 - team, c))
  const hp = (seat, c) => clients[seat].app.game.covers.find((v) => v.id === c.id).hp
  return { g, team, tick, clients, states, notes, own, local, seen, shelter, hp }
}

for (const coop of [false, true]) {
  const mode = coop ? '合作' : '对抗'
  test(mode + ' · 进驻、守备、接管与撤离均保留单位归属', () => {
    const { g, team, tick, clients, own, local, shelter } = session(coop)
    const [other, peer] = clients
    const u = own('rifle')
    const tank = own('tank')
    const enemy = g.units.find((v) => v.team !== team && v.def.foot)
    const ids = [u.id, u.id, tank.id, enemy.id]
    const hidden = g.covers.find((c) => !visibleTo(g, team, c))
    peer.send('enter', { ids, cover: hidden.id })
    peer.send('bombard', { ids, cover: hidden.id })
    assert.equal(u.enterId, 0)
    assert.equal(tank.attackCoverId, 0)
    for (const kind of ['house', 'trench']) {
      const c = shelter(kind)
      // Start outside the appropriate entrance, not inside a collision volume.
      const x = c.x + (kind === 'house' ? 0 : c.w / 2 + 5)
      const z = c.z + (kind === 'house' ? c.d / 2 + 5 : 0)
      Object.assign(u, { x, z, y: g.w.heightAt(x, z) })
      peer.send('enter', { ids, cover: c.id })
      tick()
      assert.equal(local(1, u).enterId, c.id)
      assert.equal(tank.enterId, 0)
      assert.equal(enemy.enterId, 0)
      if (coop) assert.equal(local(0, u).enterId, c.id)
      else assert.equal(local(0, u), undefined)
      tick(120)
      assert.equal(u.enterId, 0)
      assert.equal(u.coverId, c.id)
      assert.equal(local(1, u).coverId, c.id)
      if (coop) assert.equal(local(0, u).coverId, c.id)
      peer.send('drive', { id: u.id })
      other.send('leave', { ids: [u.id] })
      other.send('bombard', { ids: [u.id], cover: shelter(kind === 'house' ? 'trench' : 'house').id })
      tick()
      assert.equal(u.coverId, c.id)
      assert.equal(u.attackCoverId, 0)
      peer.send('leave', { ids: [u.id] })
      tick()
      assert.equal(u.coverId, 0)
      assert.equal(local(1, u).coverId, 0)
      if (coop) assert.equal(local(0, u).coverId, 0)
      peer.send('drive', { id: 0 })
    }
  })

  test(mode + ' · 指令炮击与手动射击命中墙面，迷雾遮蔽损伤', () => {
    const { g, tick, clients, states, own, local, seen, shelter, hp } = session(coop)
    const [other, peer] = clients
    const c = shelter('house')
    const u = own('tank')
    const x = c.x + 1.85,
      z = c.z + c.d / 2 + 10
    Object.assign(u, { x, z, y: g.w.heightAt(x, z), yaw: 0, aim: 0 })
    peer.send('bombard', { ids: [u.id], cover: c.id })
    tick()
    assert.equal(local(1, u).attackCoverId, c.id)
    if (coop) assert.equal(local(0, u).attackCoverId, c.id)
    peer.send('drive', { id: u.id })
    other.send('bombard', { ids: [u.id], cover: c.id })
    assert.equal(u.attackCoverId, 0)
    u.cd = 0
    const p = { x, y: c.y + 1.6, z: c.z + c.d / 2 }
    Object.assign(peer.app, {
      driver: local(1, u),
      control: () => ({ fire: true, tap: true, speed: 0 }),
      look: 0,
      pitch: 0,
      view: { target: () => ({ p, coverId: c.id }) },
    })
    peer.update(1 / 30)
    tick(12)
    assert.ok(c.hp < c.max && c.hp > 0)
    assert.equal(hp(1, c), c.hp)
    assert.equal(seen(1, 'fire').length, 1)
    assert.equal(seen(1, 'impact').length, 1)
    assert.equal(hp(0, c), coop ? c.hp : c.max)
    assert.equal(seen(0, 'impact').length, coop ? 1 : 0)
    assert.equal(states[0].covers[g.covers.indexOf(c)], coop ? c.hp : null)
    // A forged building ID on a distant ground shot must not redirect damage.
    const before = c.hp
    u.cd = 0
    peer.send('drive', { id: u.id, fire: true, tap: true, x: x + 17, y: u.y, z, coverId: c.id })
    tick(12)
    assert.equal(c.hp, before)
    peer.send('drive', { id: 0 })
    u.cd = 0
    peer.send('bombard', { ids: [u.id], cover: c.id })
    tick(18)
    assert.ok(c.hp < before)
    assert.equal(hp(1, c), c.hp)
  })

  test(mode + ' · 战术导弹由服务器核准并扣款，爆炸与坍塌只播放一次', () => {
    const { g, team, tick, clients, states, notes, own, seen, shelter, hp } = session(coop)
    const [other, peer] = clients
    const c = shelter('house')
    const target = { x: c.x, z: c.z }
    const hidden = g.units.find((u) => u.team !== team && u.kind === 'hq')
    const hq = own('hq')
    const bank = g.banks[team]
    const balance = bank.money
    function reject(point, reason) {
      const funds = bank.money
      peer.send('strike', point)
      assert.equal(bank.money, funds)
      assert.match(notes[1].at(-1), reason)
      assert.equal(g.side, 0)
    }
    reject({ x: 175, z: 0 }, /战场/)
    reject({ x: NaN, z: 0 }, /战场/)
    reject({ x: hidden.x, z: hidden.z }, /迷雾/)
    hq.work = 3
    reject(target, /指挥中心/)
    hq.work = 0
    own('power').work = 3
    reject(target, /电力/)
    own('power').work = 0
    bank.money = STRIKE_COST - 1
    reject(target, /资金/)
    bank.money = balance
    const launchedAt = g.time
    peer.send('strike', target)
    assert.equal(bank.money, balance - STRIKE_COST)
    assert.equal(bank.strikeCD, STRIKE_CD)
    reject(target, /准备/)
    if (coop) other.send('strike', target)
    assert.equal(bank.money, balance - STRIKE_COST)
    tick()
    assert.equal(peer.app.game.bank.strikeCD, bank.strikeCD)
    assert.equal(other.app.game.bank.strikeCD, coop ? bank.strikeCD : 0)
    const missile = seen(1, 'launch')[0]
    assert.equal(missile.launchedAt, launchedAt)
    assert.equal(missile.team, 0)
    assert.equal(seen(0, 'launch')[0].team, coop ? 0 : 1)
    assert.equal(c.hp, c.max)
    assert.equal(g.strikes.length, 1)
    tick(Math.ceil(missile.flight * 15) * 2 + 4)
    assert.equal(g.strikes.length, 0)
    assert.equal(c.hp, 0)
    for (const seat of [0, 1]) {
      const launches = seen(seat, 'launch')
      assert.equal(launches.length, 1)
      assert.deepEqual(seen(seat, 'detonate'), launches)
      assert.equal(seen(seat, 'impact').length, 0)
      assert.equal(clients[seat].app.game.strikes.length, 0)
      assert.equal(seen(seat, 'collapse').filter((v) => v.id === c.id).length, seat || coop ? 1 : 0)
      assert.equal(hp(seat, c), seat || coop ? 0 : c.max)
      assert.equal(states[seat].covers[g.covers.indexOf(c)], seat || coop ? 0 : null)
    }
    if (!coop) {
      // Revealing old rubble updates the model silently, without replaying
      // destruction or revealing the previous occupants.
      const scout = g.spawn('ifv', 0, c.x + 14, c.z)
      scout.cd = 100
      tick()
      assert.equal(hp(0, c), 0)
      assert.equal(seen(0, 'collapse').length, 0)
    }
  })
}

for (const coop of [false, true]) {
  test((coop ? '合作' : '对抗') + ' · 空中侦察视野、空袭预警、共享冷却及伞兵运输', () => {
    const { g, team, clients, notes, states, seen, tick, own, local } = session(coop)
    const [other, pilot] = clients
    const rival = g.units.find((u) => u.team !== team && u.kind === 'hq')
    const target = { x: rival.x, z: rival.z, axis: 'ns' }
    const bank = g.banks[team],
      balance = bank.money
    const reject = (op, p, reason) => {
      const old = bank.money
      pilot.send(op, p)
      assert.match(notes[1].at(-1), reason)
      assert.equal(g.side, 0)
      assert.equal(bank.money, old)
    }
    reject('scan', { x: '0', z: 10 }, /战场/)
    reject('raid', { x: 160, z: 10, axis: 'ew' }, /航线/)
    reject('raid', { ...target, axis: 'wrong' }, /航向/)
    reject('raid', target, /迷雾/)
    own('airfield').work = 3
    reject('scan', target, /机场/)
    own('airfield').work = 0
    own('power').work = 3
    reject('scan', target, /电力/)
    own('power').work = 0
    bank.money = 500
    reject('scan', target, /资金/)
    bank.money = balance
    assert.ok(!local(1, rival))
    pilot.send('scan', target)
    assert.equal(bank.money, balance - 600)
    assert.ok(visibleTo(g, team, rival))
    reject('scan', target, /准备/)
    if (coop) other.send('scan', target)
    assert.equal(bank.money, balance - 600)
    tick()
    assert.ok(local(1, rival))
    assert.equal(seen(1, 'scan').length, 1)
    assert.equal(seen(0, 'scan').length, coop ? 1 : 0)
    assert.equal(!!states[0].bank.scan, coop)
    const funds = bank.money,
      hp = rival.hp
    pilot.send('raid', target)
    assert.equal(bank.money, funds - 1500)
    reject('raid', target, /准备/)
    if (coop) other.send('raid', target)
    assert.equal(bank.money, funds - 1500)
    tick(110)
    assert.equal(rival.hp, hp)
    assert.equal(seen(1, 'raid')[0].team, 0)
    assert.equal(seen(0, 'raid')[0].team, coop ? 0 : 1)
    assert.equal(states[0].bank.raidCD > 0, coop)
    tick(60)
    assert.ok(rival.hp < hp)
    assert.equal(g.raids.length, 0)
    for (const i of [0, 1]) {
      const blasts = seen(i, 'bomb')
      assert.equal(blasts.length, 5)
      assert.deepEqual(
        blasts.map((b) => b.z - target.z),
        [-20, -10, 0, 10, 20],
      )
      assert.ok(blasts.every((b) => b.x === target.x))
    }
    tick(400)
    assert.equal(bank.scan, null)
    assert.ok(!local(1, rival))
    pilot.send('drop', { x: 0, z: 0 })
    tick()
    assert.equal(seen(1, 'airlift').length, 1)
    assert.equal(seen(1, 'airlift')[0].team, 0)
    assert.equal(g.units.filter((u) => u.team === team && u.def.foot && u.alt > 0).length, 4)
  })
}
