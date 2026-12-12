import { createServer } from 'node:http'
import { randomInt, randomUUID } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { networkInterfaces } from 'node:os'
import { WebSocketServer, WebSocket } from 'ws'

const root = import.meta.dirname
const dist = resolve(root, 'dist')
const production = process.env.NODE_ENV === 'production' || process.argv.includes('--production')
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.json': 'application/json',
  '.hdr': 'application/octet-stream', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.png': 'image/png', '.avif': 'image/avif', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg',
  '.wav': 'audio/wav', '.wasm': 'application/wasm', '.webmanifest': 'application/manifest+json'
}
async function serveFile(req, res) {
  if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end()
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    const file = resolve(dist, pathname === '/' ? 'index.html' : '.' + pathname)
    if (!file.startsWith(dist + sep)) return res.writeHead(403).end()
    const info = await stat(file)
    if (!info.isFile()) return res.writeHead(404).end()
    res.writeHead(200, {
      'Content-Length': info.size,
      'Content-Type': mime[extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff'
    })
    if (req.method === 'HEAD') return res.end()
    createReadStream(file).on('error', () => res.destroy()).pipe(res)
  } catch {
    res.writeHead(404).end('Resource unavailable')
  }
}

function lanURLs(port) {
  const interfaces = networkInterfaces()
  const names = ['en0', ...Object.keys(interfaces).filter(name => name !== 'en0')]
  const urls = new Set()
  for (const name of names) {
    for (const { address, family, internal } of interfaces[name] || []) {
      if (internal || family !== 'IPv4') continue
      if (/^(?:192\.168\.|10\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(address)) {
        urls.add('http://' + address + ':' + port)
      }
    }
  }
  return [...urls]
}

function serveLan(req, res) {
  if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405).end()
  const { host, origin } = req.headers
  if (!host || !/^(?:[a-z0-9.-]+|\[[a-f0-9:]+\])(?::\d{1,5})?$/i.test(host)) return res.writeHead(400).end()
  if (origin && origin !== 'http://' + host && origin !== 'https://' + host) return res.writeHead(403).end()
  const local = ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress)
    && /^(?:localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host)
    && !req.headers.forwarded && !req.headers['x-forwarded-for'] && !req.headers['x-forwarded-host']
  const secure = req.socket.encrypted || req.headers['x-forwarded-proto'] === 'https'
  const urls = local ? lanURLs(req.socket.localPort) : [(secure ? 'https://' : 'http://') + host]
  res.writeHead(200, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Cross-Origin-Resource-Policy': 'same-origin'
  })
  res.end(JSON.stringify({ urls }))
}

let serveApp = serveFile
const server = createServer((req, res) => {
  if (req.url.split('?')[0] === '/lan.json') return serveLan(req, res)
  return serveApp(req, res)
})
if (!production) {
  const { createServer: createVite } = await import('vite')
  const vite = await createVite({ root, server: { middlewareMode: true, hmr: { server } } })
  serveApp = vite.middlewares
}

const sockets = new WebSocketServer({ noServer: true, maxPayload: 2048 })
server.on('upgrade', (req, socket, head) => {
  if (req.url !== '/ws') {
    if (!production && ['vite-hmr', 'vite-ping'].includes(req.headers['sec-websocket-protocol'])) return
    return socket.destroy()
  }
  const { host, origin } = req.headers
  if (origin && origin !== 'http://' + host && origin !== 'https://' + host) return socket.destroy()
  sockets.handleUpgrade(req, socket, head, ws => sockets.emit('connection', ws))
})

const rooms = new Map()
const symbols = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const modes = new Set(['free', 'race', 'rescue'])
const scenes = new Set(['ridge', 'coast', 'zone'])
const initial = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, progress: 0, battery: 100, time: null, updatedAt: 0 }
function newCode() {
  let code
  do {
    code = Array.from({ length: 6 }, () => symbols[randomInt(symbols.length)]).join('')
  } while (rooms.has(code))
  return code
}
function send(ws, payload) {
  if (ws.readyState !== WebSocket.OPEN) return
  if (ws.bufferedAmount > 128 * 1024) return ws.terminate()
  ws.send(JSON.stringify(payload))
}
function error(ws, message) {
  send(ws, { type: 'error', message })
}
function standings(room) {
  return [...room.members.values()].map(ws => ws.pilot).sort((a, b) =>
    (a.time ?? Infinity) - (b.time ?? Infinity) || b.progress - a.progress || a.seat - b.seat
  )
}
// Full snapshots on room changes. Only active flights send position updates.
function notify(room) {
  const { code, host, mode, scene, phase, startAt } = room
  const snapshot = { code, host, mode, scene, phase, startAt, players: standings(room) }
  for (const ws of room.members.values()) {
    send(ws, { type: 'room', id: ws.pilot.id, now: Date.now(), room: snapshot })
  }
  room.dirty = false
}
function checkFinished(room) {
  if (room.phase === 'playing' && [...room.members.values()].every(ws => ws.pilot.time !== null)) {
    room.phase = 'finished'
  }
  notify(room)
}
function removePlayer(ws) {
  const room = ws.room
  if (!room) return
  ws.room = null
  room.members.delete(ws.pilot.id)
  if (!room.members.size) return rooms.delete(room.code)
  if (ws.pilot.id === room.host) room.host = room.members.keys().next().value
  checkFinished(room)
}
function enter(ws, data) {
  if (ws.room) return error(ws, '已在房间内')
  if (typeof data.name !== 'string' || !data.name.trim() || /[<>\p{Cc}\p{Cf}]/u.test(data.name) ||
      Array.from(data.name.trim()).length > 20) return error(ws, '昵称需为 1 至 20 个字符')
  if (typeof data.color !== 'string' || !/^#[\da-f]{6}$/i.test(data.color)) return error(ws, '涂装颜色无效')
  const id = randomUUID()
  let room
  if (data.type === 'create') {
    const { mode, scene } = data
    if (!modes.has(mode) || !scenes.has(scene)) return error(ws, '模式或地图无效')
    room = { code: newCode(), host: id, mode, scene, phase: 'lobby', startAt: 0, members: new Map() }
    rooms.set(room.code, room)
  } else {
    room = rooms.get(data.code)
    if (!room) return error(ws, '房间不存在，请检查房间码')
    if (room.phase !== 'lobby') return error(ws, '飞行已开始，请等房主返回大厅')
    if (room.members.size >= 6) return error(ws, '房间已满，最多 6 人')
  }
  let seat = 0
  while ([...room.members.values()].some(other => other.pilot.seat === seat)) seat++
  ws.pilot = { id, name: data.name.trim(), color: data.color, seat, ...initial }
  ws.room = room
  room.members.set(id, ws)
  notify(room)
}

// The server owns room membership and timing. Each pilot simulates their own flight.
function setPose(ws, pose) {
  if (!pose || !['x','y','z','yaw','pitch','roll','progress','battery'].every(k =>
    Number.isFinite(pose[k]) && Math.abs(pose[k]) <= 1e6
  )) return false
  const { x, y, z, yaw, pitch, roll, progress, battery } = pose
  if (battery < 0 || battery > 100 || progress < 0) return false
  Object.assign(ws.pilot, { x, y, z, yaw, pitch, roll, progress, battery, updatedAt: Date.now() })
  ws.room.dirty = true
  return true
}
function handle(ws, data) {
  if (data?.type === 'ping' && Number.isFinite(data.at)) {
    return send(ws, { type: 'pong', at: data.at, now: Date.now() })
  }
  if (data?.type === 'create' || data?.type === 'join') return enter(ws, data)
  const room = ws.room
  if (!room) return error(ws, '请先加入房间')
  switch (data?.type) {
    case 'start':
    case 'lobby': {
      if (room.host !== ws.pilot.id) return error(ws, '仅房主可以操作')
      const start = data.type === 'start'
      if (start && room.phase === 'playing') return error(ws, '飞行已开始')
      if (start && room.members.size < 2) return error(ws, '至少需要两位飞手')
      for (const other of room.members.values()) Object.assign(other.pilot, initial)
      room.phase = start ? 'playing' : 'lobby'
      room.startAt = start ? Date.now() + 3000 : 0
      return notify(room)
    }
    case 'update':
      if (room.phase === 'playing' && ws.pilot.time === null) {
        if (!setPose(ws, data.pose)) return error(ws, '飞行数据无效')
        if (Date.now() < room.startAt) ws.pilot.progress = 0
      }
      return
    case 'finish':
      if (room.phase !== 'playing' || ws.pilot.time !== null) return
      if (Date.now() < room.startAt) return error(ws, '请等待起飞倒数结束')
      if (data.pose && !setPose(ws, data.pose)) return error(ws, '飞行数据无效')
      ws.pilot.time = Date.now() - room.startAt
      return checkFinished(room)
    default:
      return error(ws, '未知操作')
  }
}

sockets.on('connection', ws => {
  ws.alive = true
  ws.on('pong', () => { ws.alive = true })
  ws.on('close', () => removePlayer(ws))
  ws.on('error', () => ws.terminate())
  const timeout = setTimeout(() => { if (!ws.room) ws.close(1008) }, 10000)
  ws.on('close', () => clearTimeout(timeout))
  let count = 0, since = Date.now()
  ws.on('message', (raw, binary) => {
    if (binary || ws.readyState !== WebSocket.OPEN) return ws.close(1003)
    if (Date.now() - since > 1000) { count = 0; since = Date.now() }
    if (++count > 90) return ws.close(1008)
    let data
    try { data = JSON.parse(raw) } catch { return error(ws, '消息格式无效') }
    handle(ws, data)
  })
})
setInterval(() => {
  for (const room of rooms.values()) {
    if (!room.dirty) continue
    const frame = { type: 'frame', players: standings(room) }
    for (const ws of room.members.values()) send(ws, frame)
    room.dirty = false
  }
}, 50).unref()
setInterval(() => {
  for (const ws of sockets.clients) {
    if (!ws.alive) { ws.terminate(); continue }
    ws.alive = false
    ws.ping()
  }
}, 10000).unref()

server.listen(Number(process.env.PORT ?? 5188), '0.0.0.0', () => {
  const { port } = server.address()
  console.log('Slipstream http://localhost:' + port)
  for (const url of lanURLs(port)) console.log('LAN ' + url)
})
