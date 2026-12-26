// One in-memory room. The first connected browser runs the simulation.
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { randomBytes } = require('node:crypto');

const INDEX = path.join(__dirname, 'index.html');
const MAX_PACKET = 64 * 1024;
const MAX_QUEUE = 1024 * 1024;
const MAX_PLAYERS = 4;
const random = (bytes) => randomBytes(bytes).toString('hex');

function addresses() {
  return [
    ...new Set(
      Object.values(os.networkInterfaces())
        .flat()
        .filter(
          (a) => a && (a.family === 'IPv4' || a.family === 4) && !a.internal,
        )
        .map((a) => a.address),
    ),
  ];
}

function createRoomServer({ lan = false } = {}) {
  const hosts = new Set([
    'localhost',
    '127.0.0.1',
    ...(lan ? addresses() : []),
  ]);
  const members = new Map();
  const host = () => members.keys().next().value;
  const roster = () => ({ host: host(), members: [...members.keys()] });
  let start, state;

  function write(peer, message) {
    const { res } = peer;
    if (res.destroyed || res.writableEnded) return;
    if (res.writableLength > MAX_QUEUE) return res.destroy();
    res.write('data: ' + JSON.stringify(message) + '\n\n');
  }

  function announce() {
    const status = { type: 'roster', ...roster() };
    for (const peer of members.values()) write(peer, status);
  }

  function join(res) {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-store, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    });
    if (members.size >= MAX_PLAYERS) {
      res.end('data: {"type":"full"}\n\n');
      return;
    }
    const id = random(8);
    const peer = { res, token: random(24), since: Date.now(), count: 0 };
    members.set(id, peer);
    const heartbeat = setInterval(() => res.write(': keepalive\n\n'), 15000);
    res.once('close', () => {
      clearInterval(heartbeat);
      members.delete(id);
      if (members.size === 0) start = state = undefined;
      else announce();
    });
    write(peer, { type: 'welcome', id, token: peer.token, ...roster() });
    if (start !== undefined)
      write(peer, { id: host(), type: 'start', data: start });
    if (state !== undefined)
      write(peer, { id: host(), type: 'state', data: state });
    announce();
  }

  function relay(body) {
    let packet;
    try {
      packet = JSON.parse(body);
    } catch {
      return 400;
    }
    if (
      !packet ||
      !['input', 'start', 'state', 'stop'].includes(packet.type) ||
      packet.data === undefined
    )
      return 400;
    const { id, token, type, data } = packet;
    const peer = members.get(id);
    if (!peer || token !== peer.token || (type !== 'input' && host() !== id))
      return 403;
    if (Date.now() - peer.since >= 1000) {
      peer.count = 0;
      peer.since = Date.now();
    }
    if (++peer.count > 180) return 429;
    const message = { id, type, data };
    // Reject excessive nesting before storing a payload or sending it over SSE.
    try {
      JSON.stringify(message);
    } catch {
      return 400;
    }
    if (type === 'input') write(members.get(host()), message);
    else {
      if (type === 'stop') start = state = undefined;
      if (type === 'start') {
        start = data;
        state = undefined;
      }
      if (type === 'state') state = data;
      for (const [member, target] of members) {
        if (member !== id) write(target, message);
      }
    }
    return 204;
  }

  const server = http.createServer((req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Cache-Control', 'no-store');
    const finish = (status) => {
      res.writeHead(status);
      res.end();
    };
    const authority = req.headers.host || '';
    if (
      !hosts.has(authority.replace(/:\d+$/, '').toLowerCase()) ||
      (req.headers.origin && req.headers.origin !== 'http://' + authority) ||
      req.headers['sec-fetch-site'] === 'cross-site'
    )
      return finish(403);
    const url = req.url.split('?')[0];
    if (req.method === 'GET' && (url === '/' || url === '/index.html')) {
      const input = fs.createReadStream(INDEX);
      input.once('error', () =>
        res.headersSent ? res.destroy() : finish(503),
      );
      res.once('close', () => input.destroy());
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      input.pipe(res);
      return;
    }
    if (req.method === 'GET' && url === '/events') return join(res);
    if (req.method !== 'POST' || url !== '/send') return finish(404);
    if (Number(req.headers['content-length']) > MAX_PACKET) {
      req.resume();
      return finish(413);
    }
    let length = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      if (res.writableEnded) return;
      length += chunk.length;
      if (length > MAX_PACKET) return finish(413);
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!res.writableEnded)
        finish(relay(Buffer.concat(chunks).toString('utf8')));
    });
    req.on('error', () => res.destroy());
  });
  server.requestTimeout = 15000;
  server.headersTimeout = 10000;
  return server;
}

if (require.main === module) {
  const lan = process.argv.includes('--lan');
  const arg = process.argv.indexOf('--port');
  const port = arg < 0 ? 8787 : Number(process.argv[arg + 1]);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    console.error('请用 --port 指定 0 到 65535 之间的端口号。');
    process.exit(1);
  }
  const server = createRoomServer({ lan });
  server.on('error', (err) => {
    console.error('启动失败', err.message);
    if (err.code === 'EADDRINUSE')
      console.error('请改用 --port 指定其他端口。');
    process.exitCode = 1;
  });
  server.listen(port, lan ? '0.0.0.0' : '127.0.0.1', () => {
    const suffix = ':' + server.address().port + '/';
    console.log('本机打开 http://127.0.0.1' + suffix);
    if (lan) {
      for (const address of addresses())
        console.log('局域网候选地址 http://' + address + suffix);
      console.log('仅在可信的私人网络中使用，最多 4 人。');
    }
    console.log('第一位进入的玩家担任房主。按 Ctrl+C 关闭服务。');
  });
}

module.exports = { createRoomServer };
