import assert from 'node:assert/strict'
import { Duel } from '../lan/duel.js'
import { MAPS } from '../src/terrain.js'
import { Match, TASKS, TYPES, dist } from '../src/sim.js'
import { Network } from '../src/network.js'
import { visibleTo } from '../src/fog.js'

function checkSight(g, snapshot) {
  for (const seat of [0, 1]) {
    const visible = g.units.filter((u) => visibleTo(g, seat, u))
    assert.deepEqual(
      snapshot[seat].units.map((row) => row[0]),
      visible.map((u) => u.id),
    )
    assert.equal(snapshot[seat].partnerId, 0)
  }
}

for (const map of MAPS) {
  const snapshot = [null, null],
    hits = [0, 0]
  let events = 0
  const duel = new Duel(map.i, (i, m) => {
    if (m.type === 'state') {
      snapshot[i] = JSON.parse(JSON.stringify(m))
      for (const c of m.changes) if (c[0] === 'fire') events++
    }
    if (m.type === 'hit') hits[i]++
  })
  duel.tick(1 / 30)
  const g = duel.g
  const roster = (team) =>
    g.units
      .filter((u) => u.team === team)
      .map((u) => u.kind)
      .sort()
  assert.deepEqual(roster(0), roster(1))
  assert.ok(['barracks', 'rifle', 'at', 'engineer'].every((kind) => roster(0).includes(kind)))
  checkSight(g, snapshot)
  const tank = g.hero
  duel.input(1, { op: 'drive', id: tank.id, speed: 1 })
  assert.equal(duel.drivers[1], null)
  const a = map.i % 2,
    b = 1 - a
  const attacking = g.units.find((u) => u.team === a && u.kind === 'tank')
  const defending = g.units.find((u) => u.team === b && u.kind === 'hq')
  // Test an independently controlled cannon shot inside manual range.
  attacking.x = defending.x + 3
  attacking.z = defending.z + (a ? -40 : 40)
  attacking.y = g.w.heightAt(attacking.x, attacking.z)
  duel.input(a, {
    op: 'drive',
    id: attacking.id,
    look: attacking.yaw,
    fire: true,
    tap: true,
    enemy: defending.id,
  })
  for (let f = 0; f < 14; f++) duel.tick(1 / 30)
  assert.ok(hits[a] && defending.hp < defending.def.hp)
  duel.input(a, { op: 'drive', id: 0 })
  // Production completes independently. Capture one snapshot on both sides.
  duel.input(a, { op: 'buy', kind: 'ifv' })
  for (let f = 0; f < 165; f++) duel.tick(1 / 30)
  assert.equal(snapshot[a].bank.queue.length, 0)
  checkSight(g, snapshot)
  assert.equal(g.wave, 0)
  // Leave the HQ one shot from destruction to exercise exact result delivery.
  const launcher = g.units.find((u) => u.team === a && u.kind === 'rocket')
  launcher.x = defending.x
  launcher.z = defending.z + (a ? -30 : 30)
  launcher.y = g.w.heightAt(launcher.x, launcher.z)
  defending.hp = 1
  g.fire(launcher, defending, defending)
  for (let f = 0; !duel.finished && f < 310; f++) duel.tick(1 / 30)
  assert.ok(duel.finished)
  assert.equal(snapshot[a].result, 'win')
  assert.equal(snapshot[b].result, 'lost')
  checkSight(g, snapshot)
  assert.ok(events >= 4)
  infantry(map)
  console.log(map.name, '联机步兵、空降与结算通过', a, '胜')
}

// Read each state back through the real browser-side decoder, without a DOM.
function client(duel, seat) {
  const game = new Match(
    duel.g.w,
    (type, u) => {
      if (type === 'spawn') u.team ^= seat
    },
    1,
    true,
  )
  game.events = () => {}
  const app = { game, toast() {}, event() {}, look: 0, pitch: 0.19 }
  const socket = { readyState: 1, send: (json) => duel.input(seat, JSON.parse(json)) }
  return Object.assign(Object.create(Network.prototype), { app, socket, seat, sent: 0 })
}

function infantry(map) {
  const a = map.i % 2,
    b = 1 - a
  const state = [],
    notes = [[], []],
    shots = []
  const duel = new Duel(map.i, (seat, msg) => {
    if (msg.type === 'state') {
      state[seat] = JSON.parse(JSON.stringify(msg))
      if (seat === a) shots.push(...msg.changes.filter((c) => c[0] === 'fire'))
    } else if (msg.type === 'note') notes[seat].push(msg.message)
  })
  const g = duel.g,
    peers = [client(duel, 0), client(duel, 1)]
  const sync = (frames = 2) => {
    for (let f = 0; f < frames; f++) duel.tick(1 / 30)
    for (const i of [0, 1]) peers[i].receive(state[i])
  }
  const replica = (u, seat = a) => peers[seat].app.game.units.find((v) => v.id === u.id)
  const peer = peers[a],
    north = a === 1
  const f = north ? -1 : 1
  const soldier = g.units.find((u) => u.team === a && u.kind === 'rifle')
  const enemy = g.units.find((u) => u.team === b && u.kind === 'tank')
  const heli = g.units.find((u) => u.team === a && u.kind === 'heli')
  sync()
  assert.equal(replica(soldier).team, 0)
  assert.equal(replica(soldier, b), undefined)
  for (const key of ['attack', 'capture', 'defense']) {
    const value = peer.app.game.banks[0].missions[key]
    assert.ok(value >= 0 && value <= 1, 'missing private mission progress')
  }

  // A foot strafe keeps the requested yaw even when a vehicle steering value is present.
  peer.app.driver = replica(soldier)
  peer.app.control = () => ({ speed: 0, strafe: 1, steer: 1, sprint: true, fire: false })
  const x = soldier.x
  peer.update(1 / 30)
  assert.equal(duel.drivers[a], soldier)
  assert.equal(duel.inputs[a].pitch, peer.app.pitch)
  assert.equal(duel.inputs[a].sprint, true)
  assert.equal(duel.inputs[a].look, 0)
  sync(8)
  assert.ok(soldier.x > x, 'infantry did not strafe right')
  peer.app.driver = null
  peer.send('drive', { id: 0 })

  const clearance = (node) =>
    Math.min(...g.units.filter((u) => u.team === b && u.def.range).map((u) => dist(node, u) - u.def.range))
  const node = g.nodes.reduce((best, n) => (clearance(n) > clearance(best) ? n : best))
  const station = g.nodes.indexOf(node)
  const move = (u, x, z) => Object.assign(u, { x, z, y: g.w.heightAt(x, z), speed: 0 })
  move(soldier, node.x + 5, node.z)
  const ids = [soldier.id, heli.id, enemy.id, soldier.id]
  peer.send('order', { ids, mode: 'capture', node: 'invalid' })
  assert.ok(!soldier.capture)
  peer.send('order', { ids, mode: 'capture', node: node.id })
  assert.equal(soldier.capture, node.id)
  assert.ok(!heli.capture && !enemy.capture)
  sync()
  assert.equal(replica(soldier).capture, node.id)
  const rival = g.spawn('rifle', b, node.x - 5, node.z)
  sync()
  for (const p of peers) assert.equal(p.app.game.nodes[station].contested, true)
  assert.equal(replica(soldier, b).team, 1)
  assert.equal(replica(soldier, b).capture, node.id)
  move(rival, enemy.x, enemy.z + f * 8)
  sync(240)
  assert.equal(node.owner, a, 'uncontested infantry failed to capture a station')
  assert.equal(peer.app.game.nodes[station].owner, 0)
  assert.equal(peers[b].app.game.nodes[station].owner, 1)
  assert.equal(peers[b].app.game.nodes[station].contested, false)
  assert.equal(g.banks[a].missions.capture, 1)
  assert.ok(notes[a].some((t) => t.includes(TASKS.capture.title)))
  assert.ok(!notes[b].some((t) => t.includes(TASKS.capture.title)))
  assert.deepEqual(peer.app.game.banks[0].missions, g.banks[a].missions)
  assert.deepEqual(peers[b].app.game.banks[0].missions, g.banks[b].missions)

  // Check that a skill can only activate owned troops and the AT shot
  // is triggered by a normal fire input after priming.
  const at = g.units.find((u) => u.team === a && u.kind === 'at')
  const tank = g.units.find((u) => u.team === a && u.kind === 'tank')
  peer.send('skill', { ids: [rival.id, at.id, tank.id, at.id] })
  sync()
  assert.ok(replica(at).skillCD > 0 && replica(at).skillTime > 0)
  assert.ok(!rival.skillCD && !tank.skillCD)
  peer.send('drive', { id: at.id, look: 0, fire: true, tap: true, x: at.x, y: at.y, z: at.z - 20 })
  sync()
  assert.ok(shots.some((c) => c[2] === at.id))
  assert.ok(g.shots.some((s) => s.u === at && s.empowered))
  assert.ok(peer.app.game.shots.some((s) => s.u.id === at.id && s.empowered))
  assert.equal(replica(at).skillTime, 0)
  peer.send('drive', { id: 0 })

  const engineer = g.spawn('engineer', a, tank.x + 4, tank.z)
  tank.hp -= 60
  const damaged = tank.hp
  sync(8)
  assert.ok(tank.hp > damaged)
  assert.equal(replica(engineer).repairing, tank.id)

  const p = { x: node.x, z: node.z }
  peer.send('drop', p)
  sync()
  const descending = g.units.filter((u) => u.team === a && u.def.foot && u.alt > 0)
  assert.ok(descending.length > 0, 'parachute drop did not arrive')
  const landing = descending[0]
  assert.ok(peer.app.game.banks[0].dropCD > 0 && !peers[b].app.game.banks[0].dropCD)
  peer.send('drop', p)
  assert.equal(g.units.filter((u) => u.team === a && u.def.foot && u.alt > 0).length, descending.length)
  peer.send('drive', { id: landing.id, speed: 1 })
  assert.equal(duel.drivers[a], null)
  assert.ok(replica(landing).alt > 0)
  sync(420)
  assert.equal(replica(landing).alt, 0)
  peer.send('drive', { id: landing.id, speed: 1 })
  assert.equal(duel.drivers[a], landing)
  assert.equal(peer.app.game.banks[0].missions.defense, 1)
  peer.send('drive', { id: 0 })

  // Each side gets its own construction and recruitment information.
  for (const kind of ['bunker', 'sam']) {
    const center = north ? map.away : map.home
    let location
    for (let z = 158; z >= 90 && !location; z -= 2) {
      for (let x = center - 38; x <= center + 38; x += 2) {
        if (!peer.app.game.canBuild(kind, { x, z: z * f })) {
          location = { x, z: z * f }
          break
        }
      }
    }
    assert.ok(location, 'no available site for ' + kind)
    peer.send('build', { kind, ...location })
    sync()
    const building = g.units.find((u) => u.kind === kind && u.team === a && u.work)
    assert.ok(building && replica(building).work > 0)
    assert.equal(replica(building, b), undefined)
  }
  const recruits = ['rifle', 'at', 'engineer']
  const start = g.seq
  for (const kind of recruits) peer.send('buy', { kind })
  sync()
  assert.equal(peer.app.game.queue.length, recruits.length)
  assert.equal(peers[b].app.game.queue.length, 0)
  sync(recruits.reduce((frames, kind) => frames + TYPES[kind].secs * 30, 8))
  for (const kind of recruits) {
    const u = g.units.find((v) => v.id > start && v.kind === kind && v.team === a)
    assert.ok(u && replica(u).team === 0)
  }
  for (const kind of ['bunker', 'sam']) {
    assert.ok(peer.app.game.units.some((u) => u.team === 0 && u.kind === kind && !u.work))
  }
}
