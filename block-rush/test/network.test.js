import test from 'node:test'
import assert from 'node:assert/strict'
import { once, on } from 'node:events'
import WebSocket from 'ws'
import { createGameServer } from '../server.js'

async function arena(t) {
  const server = createGameServer()
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = '127.0.0.1:' + server.address().port
  const clients = []
  t.after(async () => {
    for (const client of clients) client.terminate()
    await new Promise(resolve => server.close(resolve))
  })

  async function connect(name) {
    const ws = new WebSocket('ws://' + address + '/ws', { origin: 'http://' + address })
    clients.push(ws)
    const messages = on(ws, 'message', { close: ['close'] })
    await once(ws, 'open')
    async function next(type, predicate = () => true) {
      const end = Date.now() + 5000
      while (Date.now() < end) {
        let timer
        const timeout = new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error(name + ' timed out waiting for ' + type)), end - Date.now())
        })
        const result = await Promise.race([messages.next(), timeout]).finally(() => clearTimeout(timer))
        assert.equal(result.done, false, name + ' unexpectedly disconnected')
        const packet = JSON.parse(result.value[0])
        if (packet.type === 'error' && type !== 'error') assert.fail(packet.message)
        if (packet.type === type && predicate(packet)) return packet
      }
      assert.fail(name + ' never received ' + type)
    }
    const send = (type, data) => ws.send(JSON.stringify({ type, ...data }))
    return {
      ws, next, send,
      room: phase => next('room', r => r.phase === phase),
      create: size => send('create', { size, difficulty: 1, name, avatar: 0 }),
      join: code => send('join', { code, name, avatar: 5 }),
      input: action => send('input', { action }),
    }
  }
  return { connect, url: 'http://' + address }
}

test('serves game modules, revalidates cached assets, only exposes LAN info locally', async t => {
  const { url } = await arena(t)
  const script = await fetch(url + '/engine.js')
  assert.equal(script.status, 200)
  assert.match(script.headers.get('content-type'), /javascript/)
  assert.match(await script.text(), /Match/)
  const cached = await fetch(url + '/engine.js', { headers: { 'If-None-Match': script.headers.get('etag') } })
  assert.equal(cached.status, 304)
  assert.equal((await fetch(url + '/server.js')).status, 404)
  assert.equal((await fetch(url + '/assets/..%2f..%2fpackage.json')).status, 404)
  const info = await fetch(url + '/lan.json')
  assert.ok(Array.isArray((await info.json()).urls))
  const outside = await fetch(url + '/lan.json', { headers: { 'x-forwarded-for': '192.168.0.12' } })
  assert.equal(outside.status, 403)
})

test('room constraints, host migration, countdown cancellation and empty room cleanup', async t => {
  const { connect } = await arena(t)
  const [a, b, c] = await Promise.all(['一号', '二号', '三号'].map(connect))
  a.create(9)
  const room = await a.room('lobby')
  assert.match(room.code, /^\d{6}$/)
  assert.equal(room.host, room.you)
  a.send('start')
  assert.match((await a.next('error')).message, /邀请/)
  b.join(room.code)
  const bInitial = await b.room('lobby')
  assert.equal(bInitial.players.length, 2)
  b.send('start')
  assert.match((await b.next('error')).message, /房主/)
  c.join(room.code)
  assert.equal((await c.room('lobby')).players.length, 3)
  a.send('configure', { size: 2, difficulty: 1 })
  assert.match((await a.next('error')).message, /超过/)
  a.ws.terminate()
  const migrated = await b.next('room', r => r.host === bInitial.you)
  assert.equal(migrated.players.length, 2)
  b.send('configure', { size: 2, difficulty: 0 })
  assert.equal((await b.room('lobby')).size, 2)
  const d = await connect('四号')
  d.join(room.code)
  assert.match((await d.next('error')).message, /已满/)
  b.send('start')
  await b.room('countdown')
  c.send('leave')
  await c.next('left')
  assert.equal((await b.room('lobby')).players.length, 1)
  b.send('leave')
  await b.next('left')
  d.join(room.code)
  assert.match((await d.next('error')).message, /不存在/)
})

async function launch(connect, size) {
  const [a, b] = await Promise.all([connect('玩家甲'), connect('玩家乙')])
  a.create(size)
  const { code } = await a.room('lobby')
  b.join(code)
  const info = await b.room('lobby')
  a.send('start')
  await a.room('countdown')
  const initial = (await a.next('state')).state
  assert.equal(initial.total, size)
  assert.equal(initial.opponents.length, size - 1)
  assert.equal(initial.opponents.filter(p => p.bot).length, size - 2)
  assert.ok(initial.opponents.some(p => p.id === info.you))
  for (const n of [3, 2, 1]) assert.equal((await a.next('countdown')).seconds, n)
  await Promise.all([a.room('playing'), b.room('playing')])
  return { a, b, code, initial }
}

test('authoritative duel, delta frames, top-out, result broadcast and rematch', { concurrency: true }, async t => {
  const { connect } = await arena(t)
  const { a, b, initial } = await launch(connect, 2)
  const unchanged = (await a.next('state')).state
  assert.equal(unchanged.opponents.length, 0)
  b.input('drop')
  const changed = (await a.next('state', ({ state }) => state.opponents.some(p => /[1-7]/.test(p.board)))).state
  assert.equal(changed.opponents[0].board.length, 200)
  assert.equal(changed.me.board, initial.me.board)
  for (let i = 0; i < 24; i++) b.input('drop')
  const win = (await a.next('state', packet => packet.state.ended)).state
  const loss = (await b.next('state', packet => packet.state.ended)).state
  assert.equal(win.me.rank, 1)
  assert.equal(loss.me.rank, 2)
  assert.equal(win.opponents[0].rank, 2)
  assert.equal((await a.room('finished')).players.length, 2)
  a.send('start')
  await a.room('countdown')
  const restart = (await a.next('state')).state
  assert.equal(restart.me.rank, 0)
  assert.equal(restart.elapsed, 0)
  assert.equal(restart.opponents[0].board, '0'.repeat(200))
})

test('99-player match ends when the last surviving human disconnects', { concurrency: true }, async t => {
  const { connect } = await arena(t)
  const { a, b, code } = await launch(connect, 99)
  const late = await connect('新玩家')
  late.join(code)
  assert.match((await late.next('error')).message, /已开始/)
  for (let i = 0; i < 24; i++) b.input('drop')
  const out = (await b.next('state', packet => packet.state.me.rank > 0)).state
  assert.equal(out.ended, false)
  assert.ok(out.opponents.length < 98)
  a.ws.terminate()
  const final = (await b.next('state', packet => packet.state.ended)).state
  assert.equal(final.opponents.length, 98)
  assert.equal(final.me.rank, out.me.rank)
  const migrated = await b.room('finished')
  assert.equal(migrated.host, migrated.you)
  late.join(code)
  assert.equal((await late.room('finished')).players.length, 2)
})
