'use strict';
// Only the bundled game is served. Clients send controls, never world state.
// A private simulation context holds the same gameplay code as offline mode.
const fs = require('node:fs'),
  path = require('node:path'),
  os = require('node:os');
const http = require('node:http'),
  vm = require('node:vm');
const { randomBytes } = require('node:crypto');
const { WebSocketServer, WebSocket } = require('./vendor/ws');
const read = (file) => fs.readFileSync(path.join(__dirname, file), 'utf8');

function engine() {
  const files = [
    'base',
    'volume',
    'brush',
    'martial',
    'arms',
    'armed-data',
    'armed',
    'techniques',
    'tactics',
    'acro',
    'relay',
    'regalia',
    'rebuff',
    'cloak',
    'mantle',
    'snared',
    'silk',
    'seize',
    'boss-bind',
    'ensemble',
    'crown',
    'clash',
    'realms',
    'stunts',
    'pair-data',
    'pair-rig',
    'paired',
    'crossing',
    'team',
    'duel',
    'breakage',
    'companions',
    'play',
  ];
  const surface = { getContext: () => null, addEventListener() {} };
  const ctx = vm.createContext({
    document: { querySelector: () => surface, querySelectorAll: () => [], createElement: () => surface },
    window: { addEventListener() {} },
    Image: class {
      decode() {}
    },
    console,
    performance,
  });
  const bridge = `
    const Net={action:()=>false}, touch=false,playing=()=>!!G&&!G.ended&&!G.won;
    const events=[];
    function motionVector(){return G.activeSeat?.move||{x:0,y:0,mag:0}}
    function clearInput(){} function displayMode(){} function renderPanel(){}
    function updateHUD(){} function flashScreen(){} function openPanel(k){panel=k}
    function notice(text,t=2){G.message=[text,t]}
    muted=true;preferences.view=false;
    playSound=(name,volume=1,rate=1)=>{if(events.length<16)events.push([name,volume,rate])};
    Team.server()
  `;
  const api = vm.runInContext(
    files.map((f) => read('src/' + f + '.js')).join('\n;\n') + '\n;\n' + bridge,
    ctx,
    { filename: 'game-logic.js' },
  );
  return { api, ctx };
}
function privateAddress(ip) {
  return /^(?:127\.|192\.168\.|10\.|172\.(?:1[6-9]|2\d|3[01])\.|169\.254\.)/.test(ip);
}
function createLAN(localOnly = false) {
  const { api } = engine(),
    html = Buffer.from(read('白板幸存者.html'));
  const token = randomBytes(10).toString('hex');
  const interfaces = Object.entries(os.networkInterfaces()).sort(
    ([a], [b]) => Number(!a.startsWith('en')) - Number(!b.startsWith('en')),
  );
  const hosts = ['127.0.0.1'];
  if (!localOnly)
    for (const [, rows] of interfaces)
      for (const row of rows || [])
        if (
          !row.internal &&
          row.family === 'IPv4' &&
          privateAddress(row.address) &&
          !hosts.includes(row.address)
        )
          hosts.push(row.address);
  const lobby = '/?room=' + token,
    play = '/play?room=' + token;
  const urls = () => hosts.map((host) => 'http://' + host + ':' + server.address().port + lobby);
  function ok(req) {
    return (
      privateAddress(req.socket.remoteAddress || '') &&
      hosts.some((h) => req.headers.host === h + ':' + server.address()?.port)
    );
  }
  const server = http.createServer((req, res) => {
    const accepted = ok(req) && req.url === lobby && req.method === 'GET';
    res.writeHead(accepted ? 200 : 404, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
      'X-Frame-Options': 'DENY',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(accepted ? html : '请使用房主提供的完整邀请链接。');
  });
  const wss = new WebSocketServer({
    noServer: true,
    perMessageDeflate: { threshold: 700, zlibDeflateOptions: { level: 2 } },
    maxPayload: 2048,
  });
  server.on('upgrade', (r, sock, head) => {
    if (
      !ok(r) ||
      r.url !== play ||
      r.headers.origin !== 'http://' + r.headers.host ||
      wss.clients.size >= 12
    ) {
      sock.destroy();
      return;
    }
    wss.handleUpgrade(r, sock, head, (ws) => wss.emit('connection', ws));
  });
  wss.on('connection', (ws) => {
    const deadline = setTimeout(() => {
      if (!ws.id) ws.close(1008);
    }, 6000);
    ws.budget = 150;
    ws.alive = true;
    ws.on('error', () => ws.terminate());
    ws.on('pong', () => {
      ws.alive = true;
    });
    ws.on('message', (raw, binary) => {
      if (binary || --ws.budget < 0) return;
      let data;
      try {
        data = JSON.parse(raw);
      } catch {
        return;
      }
      if (!ws.id) {
        if (data?.key !== 'join') return;
        ws.id = api.join(data);
        if (!ws.id) {
          ws.close(4001);
          return;
        }
        clearTimeout(deadline);
        ws.send(JSON.stringify({ hello: ws.id, invite: urls()[1] || urls()[0] }));
      } else api.input(ws.id, data);
    });
    ws.on('close', () => {
      clearTimeout(deadline);
      if (ws.id) api.leave(ws.id);
    });
  });
  let tick = 0,
    last = performance.now(),
    acc = 0;
  const clock = setInterval(() => {
    const now = performance.now();
    acc += Math.min(120, now - last);
    last = now;
    let send = false;
    while (acc >= 1000 / 60) {
      tick++;
      acc -= 1000 / 60;
      if (tick % 60 === 0)
        for (const ws of wss.clients) {
          ws.budget = 150;
          if (tick % 600 === 0) {
            if (!ws.alive) ws.terminate();
            else {
              ws.alive = false;
              ws.ping();
            }
          }
        }
      if (!api.empty()) {
        api.step(1 / 60);
        if (tick % 2 === 0) send = true;
      }
    }
    if (!send) return;
    const packet = api.snapshot();
    for (const ws of wss.clients)
      if (ws.id && ws.readyState === WebSocket.OPEN && ws.bufferedAmount < 192 * 1024) {
        ws.send(packet);
        if (api.done()) ws.close(4002);
      }
  }, 8);
  clock.unref();
  server.on('close', () => clearInterval(clock));
  const stop = () => {
    for (const ws of wss.clients) ws.terminate();
    wss.close();
    server.close();
  };
  return { server, urls, stop };
}
module.exports = { createLAN, engine };
if (require.main === module) {
  const local = process.argv.includes('--local');
  const game = createLAN(local);
  game.server.listen(0, local ? '127.0.0.1' : '0.0.0.0', () => {
    const [url, ...links] = game.urls();
    console.log('\n  白板幸存者  /  四人同卷\n\n  本机进入  ' + url + '\n');
    if (links.length) for (const link of links) console.log('  队友邀请  ' + link);
    else console.log('  当前仅本机可用。连入同一局域网后重新启动。');
    console.log(
      '\n  仅分享给可信队友，链接含完整游戏和开场白板照片。\n  关闭此窗口或按 Control + C 结束本局。\n',
    );
    if (process.argv.includes('--open') && process.platform === 'darwin')
      require('node:child_process').execFile('open', [url], () => {});
  });
  process.once('SIGINT', game.stop);
  process.once('SIGTERM', game.stop);
}
