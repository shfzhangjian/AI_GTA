'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { spawn } = require('node:child_process');

const host = '127.0.0.1';
const port = 18739;
const address = host + ':' + port;
const url = 'http://' + address + '/';
const noOpen = process.argv.includes('--no-open');
const root = path.resolve(__dirname, '..', 'dist');
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json', '.wasm': 'application/wasm', '.bin': 'application/octet-stream',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav',
};

function localFile(rawUrl) {
  // Validate before path normalization so encoded separators and dot segments can't escape dist.
  const name = decodeURIComponent(rawUrl.split('?', 1)[0]);
  if (!name.startsWith('/') || /[\\:\x00-\x1f<>|"?*]/.test(name)) return;
  const parts = name === '/' ? ['index.html'] : name.slice(1).split('/');
  if (parts.some(p => !p || p.startsWith('.') || /[. ]$/.test(p) ||
    /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(p))) return;
  const file = fs.realpathSync.native(path.join(root, ...parts));
  const relative = path.relative(root, file);
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) return;
  const stat = fs.statSync(file);
  if (stat.isFile()) return { file, size: stat.size };
}

let marker;
try {
  if (fs.lstatSync(root).isSymbolicLink() || !localFile('/')) throw new Error();
  marker = createHash('sha256').update(fs.realpathSync.native(root)).digest('hex');
} catch {
  console.error('未找到游戏文件，请完整解压游戏包，确认 dist 目录包含 index.html。');
  process.exit(1);
}

const server = http.createServer((req, res) => {
  if (req.headers.host !== address) return res.writeHead(403).end();
  if (!['GET', 'HEAD'].includes(req.method)) return res.writeHead(405, { Allow: 'GET, HEAD' }).end();
  let entry;
  try { entry = localFile(req.url); } catch { /* Missing files or invalid URL encoding. */ }
  if (!entry) return res.writeHead(404).end();
  res.writeHead(200, {
    'Content-Type': mime[path.extname(entry.file).toLowerCase()] || 'application/octet-stream',
    'Content-Length': entry.size,
    'Cache-Control': 'no-cache',
    'X-Content-Type-Options': 'nosniff',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'X-Meridian-Instance': marker,
  });
  if (req.method === 'HEAD') return res.end();
  const stream = fs.createReadStream(entry.file);
  stream.on('error', () => res.destroy());
  res.on('close', () => stream.destroy());
  stream.pipe(res);
});

function openGame() {
  console.log('经纬纪元 · MERIDIAN   ' + url);
  if (noOpen || process.platform !== 'win32') return;
  const cmd = path.join(process.env.SystemRoot, 'System32', 'cmd.exe');
  // Only the hard-coded loopback URL is passed to cmd. No paths or user input.
  const child = spawn(cmd, ['/d', '/c', 'start "" ' + url], {
    windowsHide: true, windowsVerbatimArguments: true, stdio: 'ignore',
  });
  child.on('error', () => console.error('请在浏览器中打开上面的网址。'));
}

server.on('error', (error) => {
  if (error.code !== 'EADDRINUSE') {
    console.error('本地服务启动失败。', error.message);
    process.exitCode = 1;
    return;
  }
  const busy = () => {
    console.error('本地端口 ' + port + ' 已被占用，请关闭占用它的程序后重试。');
    process.exitCode = 1;
  };
  // Reuse only another instance of the same installation.
  const probe = http.request(url, { method: 'HEAD', agent: false }, response => {
    response.resume();
    if (response.statusCode === 200 && response.headers['x-meridian-instance'] === marker) openGame();
    else busy();
  });
  probe.on('error', busy);
  probe.setTimeout(1500, () => probe.destroy(new Error('timeout')));
  probe.end();
});

server.listen(port, host, () => {
  console.log('游戏运行中。请保留此窗口，关闭窗口或按 Ctrl+C 退出。');
  openGame();
});
