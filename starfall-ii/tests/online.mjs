// Runs against the real loopback HTTP/WebSocket service on a temporary port.
// All checks consume public packets, with no mutation of the host simulation.
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { fileURLToPath } from 'node:url'
import WebSocket from 'ws'
import { listen } from '../online/server.mjs'
import { RemoteMatch } from '../online/protocol.js'

const path = (name) => fileURLToPath(new URL('../' + name, import.meta.url))
const game = path('index.html')
const server = await listen({
  host: '127.0.0.1',
  port: 0,
  file: game,
})
const clients = []
const self = (room) => room.players.find((p) => p.id === room.me)

async function connect() {
  const ws = new WebSocket(server.url.replace('http:', 'ws:') + 'play', {
    origin: new URL(server.url).origin,
  })
  clients.push(ws)
  const stream = []
  let wake
  ws.on('message', (bytes) => {
    stream.push(JSON.parse(bytes.toString()))
    wake?.()
  })
  ws.on('close', () => wake?.())
  await once(ws, 'open', { signal: AbortSignal.timeout(5000) })
  const send = (packet) => ws.send(JSON.stringify(packet))
  // Packet buffering matters because ticket, room and initial state can all
  // arrive in the same websocket callback turn, particularly on a reconnect.
  async function read(op, predicate = () => true) {
    const deadline = Date.now() + 6500
    while (true) {
      while (stream.length) {
        const packet = stream.shift()
        if (packet.op === 'error' && op !== 'error') assert.fail(packet.msg)
        if (packet.op === op && predicate(packet)) return packet
      }
      assert.equal(ws.readyState, WebSocket.OPEN, 'socket closed waiting for ' + op)
      await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => reject(Error('Timed out waiting for ' + op)), deadline - Date.now())
        wake = () => {
          clearTimeout(timeout)
          wake = null
          resolve()
        }
      })
    }
  }
  const reject = async (packet, reason) => {
    send(packet)
    assert.match((await read('error')).msg, reason)
  }
  const client = { ws, read, send, reject }
  client.enter = async (packet) => {
    send(packet)
    client.ticket = await read('ticket')
    let lobby = await read('room')
    assert.equal(client.ticket.id, lobby.me)
    assert.equal(client.ticket.code, lobby.code)
    assert(self(lobby)?.connected)
    return lobby
  }
  client.ready = async () => {
    send({ op: 'ready', value: true })
    return read('room', (r) => self(r)?.ready)
  }
  client.play = async (room) => {
    room = room || (await read('room', (r) => r.phase === 'game'))
    const player = self(room)
    client.match = new RemoteMatch(room.bridge, player.slot, send)
    const first = await read('state')
    client.match.apply(first)
    assert.equal(client.match.me.nick, player.name)
    assert.equal(client.match.me.kind, player.hero)
    assert.equal(client.match.me.team, player.team)
    assert.equal(client.match.me.bot, false)
    return first
  }
  client.until = async (predicate) => {
    let events = []
    await read('state', (packet) => {
      events.push(...client.match.apply(packet))
      return predicate(client.match, events)
    })
    return events
  }
  return client
}

try {
  const response = await fetch(server.url + 'health')
  assert.equal(response.status, 200)
  const host = await connect(),
    first = await host.enter({ op: 'create', bridge: false, name: '星将', hero: 'sun' })
  const code = first.code
  assert.equal(first.me, first.owner)
  await host.reject({ op: 'begin' }, /至少/)
  const join = { op: 'join', code: code.toLowerCase(), team: 0, hero: 'sun', name: '星将' }
  const guest = await connect(),
    initial = await guest.enter(join)
  assert.notEqual(self(initial).name, self(first).name)
  assert.notEqual(self(initial).hero, self(first).hero)
  await guest.reject({ op: 'hero', hero: 'sun' }, /队友/)
  guest.send({ op: 'hero', hero: 'ember' })
  await guest.read('room', (r) => self(r).hero === 'ember')
  await guest.ready()
  guest.send({ op: 'side' })
  assert.equal(self(await guest.read('room', (r) => self(r).team === 1)).ready, false)
  await guest.ready()
  host.send({ op: 'map', bridge: true })
  const switched = await guest.read('room', (r) => r.bridge)
  assert(switched.players.every((p) => !p.ready))
  const members = [host, guest]
  // All eight request blue. A full side must be capped at five, even though
  // the game currently offers six distinct heroes.
  for (let i = 2; i < 10; i++) {
    let p = await connect()
    const room = await p.enter({ ...join, name: '旅人' + i })
    assert.equal(self(room).team, i < 6 ? 0 : 1)
    members.push(p)
  }
  const full = await host.read('room', (r) => r.players.length === 10)
  for (let team of [0, 1]) {
    let side = full.players.filter((p) => p.team === team)
    assert.equal(side.length, 5)
    assert.equal(new Set(side.map((p) => p.hero)).size, 5)
  }
  const extra = await connect()
  await extra.reject(join, /满员/)
  await guest.reject({ op: 'side' }, /五名/)
  await host.reject({ op: 'begin' }, /准备/)
  await Promise.all(members.slice(1).map((p) => p.ready()))
  await host.read(
    'room',
    (r) => r.players.length === 10 && r.players.every((p) => p.id === r.owner || p.ready),
  )
  host.send({ op: 'begin' })
  const states = await Promise.all(members.map((p) => p.play()))
  assert.equal(new Set(members.map((p) => p.match.me.id)).size, 10)
  assert(states.every((s) => s.t === states[0].t))
  assert.equal(host.match.heroes.filter((h) => !h.bot).length, 10)
  assert.equal(host.match.shrines.length, 4)
  await extra.reject(join, /已经开始/)
  console.log('PASS 10 seats, unique heroes, side and map switching, ready gate, overflow and late join')

  // Red walks, buys an item and casts. All seats see the same hero and the
  // same cast, while the purchase hint stays on the initiating client.
  await guest.until((m) => m.t > 0)
  const player = guest.match.me,
    slot = guest.match.index,
    startX = player.tx
  assert.equal(slot, 5)
  guest.match.input.x = -1
  guest.match.input.z = 1
  guest.match.buy(0)
  guest.match.cast(0)
  const guestEvents = await guest.until((m) => m.me.tx < startX - 0.6 && m.me.cd[0] > 0)
  guest.match.input.x = guest.match.input.z = 0
  guest.match.flush(true)
  const hostEvents = await host.until((m) => m.heroes[slot].tx < startX - 0.6 && m.heroes[slot].cd[0] > 0)
  assert(guestEvents.some((e) => e.type === 'purchase'))
  assert(!hostEvents.some((e) => e.type === 'purchase'))
  assert(hostEvents.some((e) => e.type === 'cast' && e.u === host.match.heroes[slot] && e.i === 0))
  assert.deepEqual(host.match.heroes[slot].bag, [0])
  assert.deepEqual(host.match.me.bag, [])
  assert.equal(host.match.me.cd[0], 0)
  console.log('PASS remote input, team perspective, replicated cast and inventory, private purchase feedback')

  const { token, id } = guest.ticket
  guest.ws.terminate()
  await host.read('room', (r) => r.players.some((p) => p.id === id && !p.connected))
  await host.until((m) => m.heroes[slot].bot)
  const resumed = await extra.enter({ op: 'resume', code, token })
  assert.equal(resumed.me, id)
  assert.equal(self(resumed).slot, slot)
  await extra.play(resumed)
  assert.equal(extra.match.me.id, player.id)
  assert(extra.match.me.bag.includes(0))
  await host.until((m) => !m.heroes[slot].bot)
  extra.match.sell(0)
  await host.until((m) => !m.heroes[slot].bag.includes(0))
  host.send({ op: 'leave' })
  await host.read('left')
  const inherited = await extra.read('room', (r) => r.owner === id)
  assert.equal(inherited.players.length, 9)
  await extra.until((m) => m.heroes[0].bot)
  console.log('PASS AI takeover, resume into original hero, restored control and owner migration')

  // Also verify a sparse normal-map room. The remaining eight seats should
  // be filled with AI units and both human slots must remain controllable.
  const second = await host.enter({ op: 'create', name: '旅人', hero: 'moon', bridge: false })
  const peer = await connect()
  await peer.enter({ ...join, code: second.code, team: 1 })
  await peer.ready()
  host.send({ op: 'begin' })
  await Promise.all([host.play(), peer.play()])
  assert.equal(host.match.heroes.filter((p) => p.bot).length, 8)
  assert.equal(host.match.camps.length, 10)
  assert.equal(host.match.buildings.length, 14)
  assert.equal(peer.match.me.team, 1)
  console.log('PASS separate two-player room, eight bots and three-lane map')
  await Promise.all([host, peer].map(async (client) => {
    const {tx, tz} = client.match.me
    await client.until((m) => {
      assert.equal(m.me.tx, tx, 'spawned minions or allies pushed player horizontally')
      assert.equal(m.me.tz, tz, 'spawned minions or allies pushed player vertically')
      if (m.t < 3) return false
      assert(m.units.some(u => u.creep && u.team === m.me.team && Math.hypot(u.tx-tx, u.tz-tz) > 8))
      return true
    })
  }))
  console.log('PASS idle players on both teams held position throughout the first wave')
} finally {
  for (const ws of clients) if (ws.readyState !== WebSocket.CLOSED) ws.terminate()
  server.stop()
}
