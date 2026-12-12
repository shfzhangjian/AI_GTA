'use strict';
// Self-contained static host and two-player relay. The host browser owns the simulation.
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');
const { randomInt } = require('node:crypto');
const { execFile } = require('node:child_process');
const { WebSocketServer, WebSocket } = require('./vendor/ws');

const openBrowser = process.argv.includes('--open') && process.platform === 'darwin';
const defaultPort = 9186;
let port = Number(process.env.PORT || defaultPort);
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  console.error('端口无效，请设置 PORT 为 1 到 65535 之间的整数。');
  process.exit(1);
}

function lanURLs() {
  const addresses = new Set();
  for (const [name, list] of Object.entries(os.networkInterfaces())) {
    if (/^(utun|tun|tap|docker|veth|vmnet|tailscale|wg)/i.test(name)) continue;
    for (const { address, family, internal } of list || []) {
      if (internal || family !== 'IPv4') continue;
      if (/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.)/.test(address)) {
        addresses.add(`http://${address}:${port}/`);
      }
    }
  }
  return [...addresses];
}

const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.m4a': 'audio/mp4'
};

const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-cache');
  const fail = status => res.writeHead(status).end();
  if (!['GET', 'HEAD'].includes(req.method)) return fail(405);
  let route;
  try { route = decodeURIComponent(req.url.split('?')[0]); } catch { return fail(400); }
  if (route === '/info') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify({ game: 'ember-tide', urls: lanURLs() }));
  }
  if (route === '/') route = '/index.html';
  // Keep all server code, dependency files, dotfiles and unrelated directories private.
  const ext = path.extname(route).toLowerCase();
  const rootFile = /^\/[a-zA-Z0-9_-]+\.(js|css|ico)$/.test(route) || route === '/index.html';
  const media = route.startsWith('/assets/') && !['.html', '.css', '.js'].includes(ext);
  if (!(rootFile || media) || !mime[ext] || /[\\\0]/.test(route) ||
      route.slice(1).split('/').some(s => !s || s.startsWith('.'))) return fail(404);
  const filePath = path.join(__dirname, route);
  try {
    if (await fs.promises.realpath(filePath) !== filePath) return fail(404);
    const stat = await fs.promises.stat(filePath);
    if (!stat.isFile()) return fail(404);
    res.writeHead(200, { 'Content-Type': mime[ext], 'Content-Length': stat.size });
    if (req.method === 'HEAD') return res.end();
    const stream = fs.createReadStream(filePath);
    stream.on('error', () => res.destroy());
    res.on('close', () => stream.destroy());
    stream.pipe(res);
  } catch { fail(404); }
});

const sockets = new WebSocketServer({ noServer: true, perMessageDeflate: false, maxPayload: 256 * 1024 });
const rooms = new Map();
server.on('upgrade', (req, socket, head) => {
  if (req.url !== '/room' || sockets.clients.size >= 200) return socket.destroy();
  if (req.headers.origin) {
    try {
      const origin = new URL(req.headers.origin);
      if (!['http:', 'https:'].includes(origin.protocol) || origin.host !== req.headers.host) return socket.destroy();
    } catch { return socket.destroy(); }
  }
  sockets.handleUpgrade(req, socket, head, ws => sockets.emit('connection', ws));
});

function send(ws, ...parts) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(parts));
}

sockets.on('connection', ws => {
  let room;
  const timer = setTimeout(() => ws.terminate(), 8000);
  ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  ws.on('error', () => ws.terminate());
  ws.on('close', () => {
    clearTimeout(timer);
    if (!room || rooms.get(room.code) !== room) return;
    rooms.delete(room.code);
    const peer = room.host === ws ? room.guest : room.host;
    if (peer) peer.close(4001, '队友已离开，房间已关闭。');
  });
  const reject = reason => {
    send(ws, 'error', reason);
    ws.close(4000, reason);
  };
  ws.on('message', (bytes, binary) => {
    if (ws.readyState !== WebSocket.OPEN) return;
    if (binary || (!room && bytes.length > 128)) return reject('联机数据格式有误。');
    let msg;
    try { msg = JSON.parse(bytes); } catch { return reject('联机数据格式有误。'); }
    if (!Array.isArray(msg)) return reject('联机数据格式有误。');
    const [type, value] = msg;
    if (!room) {
      clearTimeout(timer);
      if (type === 'create') {
        let code;
        do { code = String(randomInt(1000, 10000)); } while (rooms.has(code));
        room = { code, host: ws, guest: null };
        rooms.set(code, room);
        send(ws, 'room', code, false);
      } else if (type === 'join') {
        const target = rooms.get(value);
        if (!target || target.host.readyState !== WebSocket.OPEN) return reject('找不到房间，请检查房间号和联机地址。');
        if (target.guest) return reject('这个房间已经满员。');
        room = target;
        room.guest = ws;
        send(ws, 'room', room.code, true);
        send(room.host, 'ready');
      } else reject('联机请求有误。');
      return;
    }
    if (type !== 'data') return reject('联机消息有误。');
    const peer = room.host === ws ? room.guest : room.host;
    if (!peer || peer.readyState !== WebSocket.OPEN) return;
    if (peer.bufferedAmount > 1024 * 1024) return peer.close(4002, '网络拥堵，请重新连接。');
    // Forward the original UTF-8 frame, preserving the FIFO order and numeric precision.
    peer.send(bytes, { binary: false });
  });
});

const heartbeat = setInterval(() => {
  for (const ws of sockets.clients) {
    if (!ws.alive) { ws.terminate(); continue; }
    if (ws.readyState !== WebSocket.OPEN) continue;
    ws.alive = false;
    ws.ping();
    send(ws, 'pulse');
  }
}, 8000);
heartbeat.unref();

function launch(reused) {
  const local = `http://localhost:${port}/`;
  console.log(`\n余烬之海  ·  ${reused ? '已打开运行中的游戏' : '服务已启动'}\n本机  ${local}`);
  for (const url of lanURLs()) console.log(`同一网络的队友可打开  ${url}`);
  if (!reused) console.log('游玩期间请保留此窗口。按 Control + C 停止服务。\n');
  if (openBrowser) execFile('open', [local], err => {
    if (err) console.log('请复制上方地址到浏览器打开。');
  });
}
server.on('listening', () => {
  port = server.address().port;
  launch(false);
});
server.on('error', async err => {
  if (err.code === 'EADDRINUSE' && openBrowser) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/info`, {
        signal: AbortSignal.timeout(1500), redirect: 'error'
      });
      if (res.ok && (await res.json()).game === 'ember-tide') return launch(true);
    } catch {}
    if (!process.env.PORT && port < defaultPort + 9) {
      port++;
      server.listen(port, '0.0.0.0');
      return;
    }
  }
  console.error(err.code === 'EADDRINUSE' ? `端口 ${port} 已被占用。请修改 PORT 再试。` : err.message);
  process.exitCode = 1;
});
server.listen(port, '0.0.0.0');
