// Exercise Party, the real snapshot codec and the real match simulator. Only
// the browser surfaces and delivery timing are mocked. No network or build.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Party } from '../src/lan.js'
import { Match } from '../src/sim.js'
import { snapshot, packEvent } from '../online/protocol.js'

const code = 'ABCD234'
const token = 'fixture-ticket'
const ticket = { op: 'ticket', id: 1, code, token }
const players = [
  { id: 1, team: 0, slot: 0, hero: 'sun', name: '晨星', connected: true, ready: true },
  { id: 2, team: 1, slot: 5, hero: 'frost', name: '冰月', connected: true, ready: true },
]
function room(phase) {
  return { op: 'room', code, bridge: true, owner: 1, me: 1, phase, players }
}

function setup(t, reload = false) {
  t.mock.timers.enable({ apis: ['Date', 'setInterval', 'setTimeout'], now: 1700000000000 })
  const sockets = [],
    storage = new Map(),
    notices = [],
    events = [],
    sessions = []
  const ui = {
    '#party': { hidden: true, addEventListener() {} },
    '#party article': {},
    '#pilot': { value: players[0].name },
    '#roomCode': { value: code },
    '.netStatus': {},
    '#signal': { hidden: true },
    '#qr': { getContext: () => ({ fillRect() {} }) },
  }
  class Socket {
    constructor(url) {
      assert.equal(url, 'ws://localhost:48773/play')
      this.readyState = 0
      this.sent = []
      sockets.push(this)
    }
    open() {
      this.readyState = 1
      this.onopen()
    }
    send(raw) {
      assert.equal(this.readyState, 1)
      this.sent.push(JSON.parse(raw))
    }
    receive(packet) {
      this.onmessage({ data: JSON.stringify(packet) })
    }
    drop(code = 1006) {
      this.readyState = 3
      this.onclose({ code })
    }
    close() {
      this.drop(1000)
    }
  }
  if (reload) storage.set('starId:' + code, token)
  const location = {
    protocol: 'http:',
    host: 'localhost:48773',
    origin: 'http://localhost:48773',
    pathname: '/',
    hash: reload ? '#' + code : '',
  }
  const env = {
    location,
    WebSocket: Socket,
    document: { documentElement: { dataset: { lan: 'true' } }, querySelector: (key) => ui[key], body: { classList: { add() {} } } },
    history: {
      replaceState(_a, _b, path) {
        location.hash = path[0] === '#' ? path : ''
      },
    },
    sessionStorage: { getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v) },
  }
  for (const [k, v] of Object.entries(env)) {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, k)
    Object.defineProperty(globalThis, k, { configurable: true, value: v, writable: true })
    t.after(() => {
      if (descriptor) Object.defineProperty(globalThis, k, descriptor)
      else delete globalThis[k]
    })
  }
  const party = new Party({
    hero: () => players[0].hero,
    bridge: () => true,
    pic: () => '',
    refreshShop() {},
    finish() {},
    start: (m) => sessions.push(m),
    home: () => sessions.push(null),
    notify: (e) => events.push(e),
    hint: (s) => notices.push(s),
  })
  const seats = Array(10).fill(null)
  for (let p of players) seats[p.slot] = p
  const emitted = []
  const server = new Match('sun', 1, (e) => emitted.push(packEvent(e)), 84, true, seats)
  function begin() {
    party.open()
    party.handle('create')
    const ws = sockets.at(-1)
    ws.open()
    ws.receive(ticket)
    ws.receive(room('lobby'))
    ws.receive(room('game'))
    ws.receive(snapshot(server, []))
    assert.equal(sessions.length, 1)
    assert.equal(party.active.me.nick, players[0].name)
    assert.equal(party.showing, false)
    return ws
  }
  function resume(ws) {
    ws.drop()
    const count = sockets.length
    t.mock.timers.tick(1600)
    assert.equal(sockets.length, count + 1)
    const fresh = sockets.at(-1)
    fresh.open()
    const sent = fresh.sent[0]
    assert.equal(sent.op, 'resume')
    assert.equal(sent.code, code)
    assert.equal(sent.token, token)
    return fresh
  }
  function finish(side) {
    server.score[side] = 34
    server.hit(server.heroes[side * 5], server.heroes[(1 - side) * 5], 1e6)
    assert.equal(server.winner, side)
    assert.equal(emitted.filter((e) => e.type === 'over').length, 1)
  }
  const results = () => events.filter((e) => e.type === 'over').map((e) => e.winner)
  return { sockets, storage, notices, sessions, ui, party, server, emitted, begin, resume, finish, results }
}

for (const op of ['create', 'join']) {
  test(op + ': failure before ticket releases the button for another attempt', (t) => {
    const { sockets, party } = setup(t)
    party.open()
    party.handle(op)
    party.handle(op)
    assert.equal(sockets.length, 1, 'duplicate click while the first attempt is pending')
    const first = sockets[0]
    if (op === 'create') first.open()
    first.drop()
    assert(party.showing)
    party.handle(op)
    assert.equal(sockets.length, 2, 'retry after a failed handshake must open a new socket')
    const next = sockets[1]
    next.open()
    assert.equal(next.sent[0].op, op)
    next.receive(ticket)
    next.receive(room('lobby'))
    assert.equal(party.me.id, ticket.id)
    // Late delivery from the superseded socket must not replace the new seat.
    first.receive({ ...ticket, id: 42, code: 'WXYZ234' })
    first.drop()
    t.mock.timers.tick(4000)
    assert.equal(sockets.length, 2)
    assert.equal(party.ticket.id, ticket.id)
  })
}

for (const side of [0, 1]) {
  test('missed result while offline is presented exactly once, winning team ' + side, (t) => {
    const { begin, resume, finish, party, server, sessions, results } = setup(t)
    const first = begin()
    const previous = party.active
    const ws = resume(first)
    finish(side)
    // attach() sends the room update before a complete snapshot with no
    // historical events. A result that only listens for "over" would be lost.
    ws.receive(ticket)
    ws.receive(room('end'))
    ws.receive(snapshot(server, []))
    assert.deepEqual(results(), [side])
    assert.equal(party.active.winner, side)
    assert.equal(party.active, previous)
    assert.equal(sessions.length, 1)
    ws.receive(snapshot(server, []))
    const again = resume(ws)
    again.receive(ticket)
    again.receive(room('end'))
    again.receive(snapshot(server, []))
    assert.deepEqual(results(), [side], 'replaying final snapshots must not replay the result')
    again.receive(room('lobby'))
    assert(party.showing)
    assert.equal(party.active, null)
    assert.deepEqual(sessions, [previous, null])
  })
}

test('normal live result followed by reconnect does not trigger a second result', (t) => {
  const { begin, finish, resume, server, emitted, results } = setup(t)
  const ws = begin()
  finish(0)
  ws.receive(snapshot(server, emitted))
  ws.receive(room('end'))
  assert.deepEqual(results(), [0])
  const next = resume(ws)
  next.receive(ticket)
  next.receive(room('end'))
  next.receive(snapshot(server, []))
  assert.deepEqual(results(), [0])
})

test('freshly loaded tab restores an ended game using the saved ticket', (t) => {
  const { sockets, finish, server, sessions, results } = setup(t, true)
  const ws = sockets[0]
  ws.open()
  assert.equal(ws.sent[0].op, 'resume')
  assert.equal(ws.sent[0].token, token)
  finish(1)
  ws.receive(ticket)
  ws.receive(room('end'))
  ws.receive(snapshot(server, []))
  assert.equal(sessions.length, 1)
  assert.deepEqual(results(), [1])
})

test('active resume retains the hero, applies missed inventory and accepts new commands', (t) => {
  const { party, begin, resume, server, results, sessions } = setup(t)
  const ws = begin(),
    me = party.active.me
  const next = resume(ws)
  assert(server.buy(0, server.heroes[0]))
  next.receive(ticket)
  next.receive(room('game'))
  next.receive(snapshot(server, []))
  assert.equal(sessions.length, 1)
  assert.equal(party.active.me, me)
  assert.deepEqual(me.bag, [0])
  party.active.sell(0)
  assert.deepEqual(next.sent.at(-1), { op: 'act', k: 'sell', a: 0 })
  assert.deepEqual(results(), [])
})

test('leaving during backoff cancels retry and clears the saved seat', (t) => {
  const { begin, sockets, party, storage, ui } = setup(t)
  begin().drop()
  party.handle('leave')
  t.mock.timers.tick(6000)
  assert.equal(sockets.length, 1)
  assert.equal(party.active, null)
  assert(!storage.get('starId:' + code))
  assert(ui['#signal'].hidden)
})

test('displaced tab does not reclaim its old seat', (t) => {
  const { begin, sockets, party, notices } = setup(t)
  begin().drop(4009)
  t.mock.timers.tick(6000)
  assert.equal(sockets.length, 1)
  assert.equal(party.active, null)
  assert(notices.length > 0)
})

test('expired resume returns to the entry form and allows creating a room', (t) => {
  const { begin, resume, sockets, party, storage } = setup(t)
  const next = resume(begin())
  next.receive({ op: 'error', msg: '重连席位已过期，请重新加入' })
  assert(party.showing)
  assert.equal(party.active, null)
  assert(!storage.get('starId:' + code))
  party.handle('create')
  assert.equal(sockets.length, 3)
  sockets.at(-1).open()
  assert.equal(sockets.at(-1).sent[0].op, 'create')
})

test('failed retries end after the reconnect window without keeping the seat locked', (t) => {
  const { begin, resume, party, sockets, storage, notices } = setup(t)
  const retry = resume(begin())
  // The resumed TCP connection opened but the host never acknowledged the
  // ticket. Advance beyond the host's grace period and drop it once more.
  t.mock.timers.tick(100000)
  retry.drop()
  t.mock.timers.tick(6000)
  assert.equal(sockets.length, 2)
  assert.equal(party.active, null)
  assert(!storage.get('starId:' + code))
  assert(notices.length > 0)
  party.open()
  party.handle('create')
  assert.equal(sockets.length, 3)
})
