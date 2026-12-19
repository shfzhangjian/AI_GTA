import { randomInt } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { networkInterfaces } from 'node:os'
import { WebSocket, WebSocketServer } from 'ws'
import { Duel, roomSettings } from './duel.js'

const requestedPort = Number(process.env.PORT || 8787)
if (!Number.isInteger(requestedPort) || requestedPort < 0 || requestedPort > 65535) {
  throw new Error('PORT 必须是 0 到 65535 之间的整数')
}

// The entire game is one file. A request can never choose a local file path.
const page = readFileSync('dist/index.html')
const rooms = new Map()
const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
const step = 1 / 30

function info() {
  const { port } = server.address()
  const urls = new Set()
  for (const addresses of Object.values(networkInterfaces())) {
    for (const { address, family, internal } of addresses || []) {
      if (family === 'IPv4' && !internal) urls.add(`http://${address}:${port}`)
    }
  }
  return { urls: [...urls], port }
}

const server = createServer((req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin')
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  const path = req.url.split('?', 1)[0]
  if (path === '/' || path === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Length': page.length })
    res.end(page)
  } else if (path === '/info') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify(info()))
  } else {
    res.writeHead(404).end()
  }
})

const sockets = new WebSocketServer({
  noServer: true,
  maxPayload: 32 * 1024,
  perMessageDeflate: false,
})

server.on('upgrade', (req, socket, head) => {
  const { origin, host } = req.headers
  // Browsers must be playing from this host and port. Native clients may
  // omit Origin, but a supplied Origin is always checked.
  if (
    req.url !== '/play' ||
    !host ||
    (origin !== undefined && origin.toLowerCase() !== 'http://' + host.toLowerCase())
  ) {
    socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n')
    return
  }
  sockets.handleUpgrade(req, socket, head, (ws) => sockets.emit('connection', ws))
})

function send(peer, object) {
  if (!peer || peer.ws.readyState !== WebSocket.OPEN) return
  if (peer.ws.bufferedAmount > 2 * 1024 * 1024) {
    peer.ws.terminate()
    return
  }
  peer.ws.send(JSON.stringify(object))
}

function problem(peer, message) {
  send(peer, { type: 'error', message })
}

function newCode() {
  let code
  do {
    code = ''
    for (let i = 0; i < 4; i++) code += alphabet[randomInt(alphabet.length)]
  } while (rooms.has(code))
  return code
}

function release(room, departed) {
  clearTimeout(room.timer)
  room.running = false
  rooms.delete(room.code)
  for (const peer of room.peers) {
    peer.room = null
    if (departed && peer !== departed) send(peer, { type: 'left' })
  }
  room.peers.length = 0
  room.duel = null
}

function failed(room, err) {
  console.error('对战模拟出错', err)
  for (const peer of room.peers) {
    problem(peer, '对战模拟中断，请重新创建房间。')
    peer.ws.close(1011)
  }
  release(room)
}

function occupy(room, peer) {
  peer.room = room
  peer.seat = room.peers.length
  peer.ready = false
  room.peers.push(peer)
}

// Advance in exact 1/30 s steps. Correct timer rounding without replaying an
// unbounded backlog after a machine has been asleep.
function tick(room) {
  try {
    room.duel.tick(step)
    if (room.duel.finished) {
      room.running = false
      return
    }
    const now = performance.now()
    room.next = Math.max(room.next + step * 1000, now)
    room.timer = setTimeout(tick, Math.ceil(room.next - now), room)
  } catch (err) {
    failed(room, err)
  }
}

function receive(peer, message) {
  if (!message || typeof message.type !== 'string') return problem(peer, '消息格式无效。')
  const room = peer.room
  switch (message.type) {
    case 'create': {
      if (room) return problem(peer, '请先退出当前房间。')
      let settings
      try {
        settings = roomSettings(message)
      } catch (err) {
        return problem(peer, err.message)
      }
      const code = newCode()
      const lobby = { code, settings, peers: [], running: false }
      rooms.set(code, lobby)
      occupy(lobby, peer)
      send(peer, { type: 'room', code, ...settings, seat: 0, urls: info().urls })
      break
    }
    case 'join': {
      if (room) return problem(peer, '请先退出当前房间。')
      const code = typeof message.code === 'string' ? message.code.trim().toUpperCase() : ''
      const lobby = rooms.get(code)
      if (!lobby) return problem(peer, '房间不存在或已关闭，请检查四位房间码。')
      if (lobby.peers.length !== 1) return problem(peer, '该房间已有两名玩家。')
      occupy(lobby, peer)
      for (const p of lobby.peers) send(p, { type: 'start', code, ...lobby.settings, seat: p.seat })
      try {
        lobby.duel = new Duel(
          lobby.settings.map,
          (seat, object) => send(lobby.peers[seat], object),
          lobby.settings,
        )
      } catch (err) {
        failed(lobby, err)
      }
      break
    }
    case 'ready': {
      if (!room?.duel || peer.ready) return
      peer.ready = true
      if (room.peers.every((p) => p.ready)) {
        room.running = true
        room.next = performance.now()
        tick(room)
      }
      break
    }
    case 'cmd': {
      if (!room?.running || room.duel.finished) return
      try {
        room.duel.input(peer.seat, message)
      } catch {
        problem(peer, '指令无效，请重新下达。')
      }
      break
    }
    default:
      problem(peer, '无法识别的消息类型。')
  }
}

sockets.on('connection', (ws) => {
  const peer = { ws, room: null }
  ws.alive = true
  ws.on('pong', () => {
    ws.alive = true
  })
  ws.on('error', () => ws.terminate())
  ws.on('close', () => {
    if (peer.room) release(peer.room, peer)
  })
  ws.on('message', (bytes, binary) => {
    if (binary) return problem(peer, '仅支持文本指令。')
    let message
    try {
      message = JSON.parse(bytes.toString())
    } catch {
      return problem(peer, '消息格式无效。')
    }
    receive(peer, message)
  })
})

const heartbeat = setInterval(() => {
  for (const ws of sockets.clients) {
    if (!ws.alive) ws.terminate()
    else {
      ws.alive = false
      ws.ping()
    }
  }
}, 15000)
heartbeat.unref()
server.on('close', () => clearInterval(heartbeat))
server.on('error', (err) => {
  console.error(
    err.code === 'EADDRINUSE' ? `端口 ${requestedPort} 已占用，请关闭其他联机服务或修改 PORT。` : err.message,
  )
  process.exitCode = 1
})
server.listen(requestedPort, '0.0.0.0', () => {
  const { urls, port } = info()
  console.log(`本机打开 http://127.0.0.1:${port}`)
  for (const url of urls) console.log('同一局域网的队友可打开', url)
  if (!urls.length) console.log('未找到局域网地址，请连接局域网后重启服务。')
})
