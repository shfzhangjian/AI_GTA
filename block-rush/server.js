import { createServer } from 'node:http'
import { randomBytes, randomInt } from 'node:crypto'
import { createReadStream, realpathSync } from 'node:fs'
import { realpath, stat } from 'node:fs/promises'
import { networkInterfaces } from 'node:os'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { WebSocket, WebSocketServer } from 'ws'
import { Match } from './public/engine.js'

const root = realpathSync(fileURLToPath(new URL('./public/', import.meta.url)))
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf',
  '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg',
  '.webmanifest': 'application/manifest+json',
}

function lanUrls(port) {
  return Object.entries(networkInterfaces())
    .sort(([a], [b]) => Number(/^(en|eth|wl)/.test(b)) - Number(/^(en|eth|wl)/.test(a)))
    .flatMap(([, entries]) => entries)
    .filter(ip => !ip.internal && ip.family === 'IPv4' && /^(192\.168|10|172\.(1[6-9]|2\d|3[01]))\./.test(ip.address))
    .map(ip => `http://${ip.address}:${port}`)
}

async function serve(req, res) {
  const fail = status => res.writeHead(status).end()
  res.setHeader('X-Content-Type-Options', 'nosniff')
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD')
    return fail(405)
  }
  let path
  try { path = decodeURIComponent(req.url.split('?')[0]) } catch { return fail(400) }
  if (path === '/lan.json') {
    const local = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress)
    if (!local || !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(req.headers.host)
        || req.headers.forwarded || req.headers['x-forwarded-for']) return fail(403)
    res.writeHead(200, { 'Content-Type': mime['.json'], 'Cache-Control': 'no-store' })
    return res.end(JSON.stringify({ urls: lanUrls(req.socket.localPort) }))
  }
  if (path === '/') path = '/index.html'
  if (!path.startsWith('/') || /[\\\0]/.test(path) || path.split('/').some(p => p.startsWith('.'))) return fail(404)
  try {
    const file = await realpath(resolve(root, '.' + path))
    if (!file.startsWith(root + sep)) return fail(404)
    const info = await stat(file)
    if (!info.isFile()) return fail(404)
    const etag = `W/"${info.size}-${info.mtimeMs}"`
    res.setHeader('ETag', etag)
    res.setHeader('Cache-Control', 'no-cache')
    if (req.headers['if-none-match'] === etag) return res.writeHead(304).end()
    res.writeHead(200, {
      'Content-Type': mime[extname(file).toLowerCase()] || 'application/octet-stream',
      'Content-Length': info.size,
    })
    if (req.method === 'HEAD') return res.end()
    const stream = createReadStream(file)
    res.on('close', () => stream.destroy())
    stream.on('error', () => res.destroy()).pipe(res)
  } catch { fail(404) }
}

function send(client, packet) {
  if (client.readyState !== WebSocket.OPEN) return
  if (client.bufferedAmount > 1024 * 1024) return client.terminate()
  client.send(JSON.stringify(packet))
}

function error(client, message) { send(client, { type: 'error', message }) }
function host(room) { return room.members.keys().next().value }
function broadcast(room, packet) { for (const client of room.members.values()) send(client, packet) }

function announce(room) {
  const { code, size, difficulty, phase } = room
  const players = [...room.members.values()].map(client => client.player)
  for (const client of room.members.values()) {
    send(client, { type: 'room', code, you: client.id, host: host(room), size, difficulty, phase, players })
  }
}

// Only a changed opponent is resent. Never advance a slow receiver's baseline
// for skipped frames. The initial board and final results are always complete.
function publish(room, full = false) {
  const frames = [...room.members.values()].map(client => [client, room.match.snapshot(client.id)])
  const ended = room.match.ended || frames.every(([, state]) => state.me.rank > 0)
  const hashes = new WeakMap()
  for (const [client, frame] of frames) {
    if (!full && !ended && client.bufferedAmount > 96 * 1024) continue
    const opponents = frame.opponents.filter(opponent => {
      let hash = hashes.get(opponent)
      if (!hash) {
        hash = JSON.stringify(opponent)
        hashes.set(opponent, hash)
      }
      if (!full && !ended && client.seen.get(opponent.id) === hash) return false
      client.seen.set(opponent.id, hash)
      return true
    })
    send(client, { type: 'state', state: { ...frame, opponents, ended } })
  }
  if (ended) {
    // No need to make the humans wait through an AI-only finale for a rematch.
    clearInterval(room.timer)
    room.phase = 'finished'
    room.match = null
    announce(room)
  }
}

function start(room) {
  const players = [...room.members.values()].map(client => client.player)
  room.match = new Match({ players, size: room.size, difficulty: room.difficulty, seed: randomInt(1, 2 ** 31) })
  for (const client of room.members.values()) client.seen.clear()
  room.phase = 'countdown'
  announce(room)
  publish(room, true)
  let seconds = 3
  broadcast(room, { type: 'countdown', seconds })
  room.timer = setInterval(() => {
    if (--seconds > 0) return broadcast(room, { type: 'countdown', seconds })
    clearInterval(room.timer)
    room.phase = 'playing'
    announce(room)
    let last = performance.now()
    let lastFrame = last
    room.dirty = false
    room.timer = setInterval(() => {
      const now = performance.now()
      const dt = Math.min(200, now - last)
      if (dt < 16) return
      last = now
      const steps = Math.ceil(dt / 40)
      for (let i = 0; i < steps && !room.match.ended; i++) room.match.step(dt / steps)
      // A human input gets a frame on the very next tick. Idle play uses ~10 fps.
      if (room.match.ended || room.dirty || now - lastFrame >= 96) {
        room.dirty = false
        lastFrame = now
        publish(room)
      }
    }, 1000 / 30)
  }, 1000)
}

function leave(client, rooms) {
  const room = client.room
  if (!room) return
  client.room = null
  client.seen.clear()
  room.members.delete(client.id)
  if (!room.members.size) {
    clearInterval(room.timer)
    rooms.delete(room.code)
    return
  }
  if (room.phase === 'countdown' && room.members.size < 2) {
    clearInterval(room.timer)
    room.phase = 'lobby'
    room.match = null
  }
  if (room.match) {
    room.match.quit(client.id)
    publish(room)
    if (!room.match) return // final room already announced
  }
  announce(room)
}

const validConfig = ({ size, difficulty }) => [2, 9, 25, 99].includes(size) && [0, 1, 2].includes(difficulty)
const validInput = /^(left|right|cw|ccw|soft|drop|hold|target|target:[a-zA-Z0-9_-]{1,32})$/

function handle(client, message, rooms) {
  let room = client.room
  const { type, size, difficulty, avatar, action } = message
  if (type === 'leave') {
    leave(client, rooms)
    return send(client, { type: 'left' })
  }
  if (type === 'create' || type === 'join') {
    if (room) return error(client, '请先退出当前房间')
    const name = typeof message.name === 'string' ? message.name.trim() : ''
    if (!name || [...name].length > 8 || /[\x00-\x1f\x7f]/.test(name)) return error(client, '昵称限 1 至 8 个字')
    if (!Number.isInteger(avatar) || avatar < 0 || avatar > 5) return error(client, '请选择有效头像')
    if (type === 'create') {
      if (!validConfig(message)) return error(client, '请选择有效的对战人数和难度')
      let code
      do { code = String(randomInt(100000, 1000000)) } while (rooms.has(code))
      room = { code, size, difficulty, phase: 'lobby', members: new Map() }
      rooms.set(code, room)
    } else {
      room = rooms.get(message.code)
      if (!room) return error(client, '房间不存在，请检查房间号')
      if (room.match) return error(client, '对局已开始，请等待下一局')
      if (room.members.size >= Math.min(8, room.size)) return error(client, '房间已满')
    }
    client.room = room
    client.player = { id: client.id, name, avatar }
    room.members.set(client.id, client)
    return announce(room)
  }
  if (type === 'input') {
    if (room?.phase !== 'playing' || typeof action !== 'string' || !validInput.test(action)) return
    room.match.input(client.id, action)
    room.dirty = true
    return
  }
  if (!room) return error(client, '请先进入房间')
  if (host(room) !== client.id) return error(client, '只有房主可以操作')
  if (room.match) return error(client, '对局已开始')
  if (type === 'configure') {
    if (!validConfig(message)) return error(client, '请选择有效的对战人数和难度')
    if (room.members.size > size) return error(client, '房间人数已超过所选对战人数')
    room.size = size
    room.difficulty = difficulty
    return announce(room)
  }
  if (type === 'start') {
    if (room.members.size < 2) return error(client, '请至少邀请一位好友')
    return start(room)
  }
  error(client, '无法识别的操作')
}

export function createGameServer() {
  const rooms = new Map()
  const server = createServer(serve)
  const wss = new WebSocketServer({
    noServer: true, maxPayload: 2048,
    perMessageDeflate: { zlibDeflateOptions: { level: 2, memLevel: 5 }, serverMaxWindowBits: 14 },
  })
  server.on('upgrade', (req, socket, head) => {
    const { origin, host } = req.headers
    if (req.url !== '/ws' || (origin && origin !== 'http://' + host && origin !== 'https://' + host)) {
      return socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n')
    }
    wss.handleUpgrade(req, socket, head, client => wss.emit('connection', client))
  })
  wss.on('connection', client => {
    client.id = 'p' + randomBytes(6).toString('hex')
    client.seen = new Map()
    client.alive = true
    client.on('pong', () => { client.alive = true })
    client.on('error', () => client.terminate())
    client.once('close', () => leave(client, rooms))
    let credit = 80, last = performance.now()
    client.on('message', (raw, binary) => {
      const now = performance.now()
      credit = Math.min(80, credit + (now - last) * 0.08) - 1
      last = now
      if (binary || credit < 0) return client.close(1008)
      let packet
      try { packet = JSON.parse(raw.toString()) } catch { return error(client, '消息格式错误') }
      if (!packet || typeof packet.type !== 'string') return error(client, '消息格式错误')
      handle(client, packet, rooms)
    })
  })
  const heartbeat = setInterval(() => {
    for (const client of wss.clients) {
      if (!client.alive) client.terminate()
      else if (client.readyState === WebSocket.OPEN) {
        client.alive = false
        client.ping()
      }
    }
  }, 15000)
  heartbeat.unref()
  server.once('close', () => {
    clearInterval(heartbeat)
    for (const client of wss.clients) client.terminate()
    wss.close()
  })
  return server
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = createGameServer()
  server.listen(Number(process.env.PORT ?? 8796), '0.0.0.0', () => {
    const { port } = server.address()
    console.log(`本机  http://localhost:${port}`)
    for (const url of lanUrls(port)) console.log('局域网  ' + url)
  })
}
