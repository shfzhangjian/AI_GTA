// Check the release camera against a host stream, or generate test snapshots
// of a landed bind from an isolated combat fixture. No server is opened.
'use strict';
const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm'),
  assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const seat = Number(process.env.SEAT || 1);
const phone = !!process.env.PHONE;
const output = process.env.SHEET;
function fixture(n, realm) {
  const { api, ctx } = require('../lan.cjs').engine();
  const m = require('./crown-contact.cjs')(ctx);
  m.reset();
  for (let i = 0; i < n; i++) api.join({ realm, trial: true, weapon: i, pet: i % 3 });
  const g = m.get();
  const wait = (pred) => {
    for (let k = 0; k < 600; k++) {
      if (pred()) return;
      api.step(1 / 60);
    }
    throw Error('fixture');
  };
  m.setup(315);
  wait(() => !g.bossShot);
  m.damage(0.47);
  wait(() => !g.bossShot);
  m.setup(131);
  assert(vm.runInContext('Crown.boundBreak(G,G.boss,1,2)', ctx));
  const lines = [];
  for (let i = 0; g.bossShot && i < 950; i++) {
    api.step(1 / 60);
    if (i % 2 === 1) lines.push(api.snapshot());
  }
  return lines;
}
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  try {
    const p = await b.newPage({
      viewport: phone ? { width: 390, height: 844 } : { width: 960, height: 540 },
    });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    const base = 'http://127.0.0.1:8080/',
      root = path.resolve(__dirname, '..');
    await p.route('**/*', (route) => {
      const url = new URL(route.request().url());
      if (url.origin + '/' !== base) return route.abort();
      const file = path.join(root, url.pathname === '/' ? 'index.html' : url.pathname);
      return file.startsWith(root + path.sep) && fs.existsSync(file)
        ? route.fulfill({ path: file })
        : route.abort();
    });
    await p.addInitScript(() => {
      window.clockMs = 0;
      performance.now = () => clockMs;
      window.requestAnimationFrame = () => 1;
      window.WebSocket = class {
        constructor() {
          window.stream = this;
          this.readyState = 1;
        }
        send() {}
        close() {}
      };
    });
    const args = process.argv.slice(2);
    const examples = args.length ? args : [0, 1, 2, 3];
    for (const entry of examples) {
      const lines =
        typeof entry === 'number'
          ? fixture(2 + (entry % 3), entry)
          : fs.readFileSync(entry, 'utf8').trim().split('\n');
      await p.goto(base + '?room=' + '1'.repeat(20));
      await p.waitForFunction(() => typeof ready !== 'undefined' && ready, null, {
        polling: 50,
        timeout: 3800,
      });
      await p.evaluate((id) => {
        muted = true;
        preferences.view = true;
        home();
        Net.join();
        stream.onmessage({ data: JSON.stringify({ hello: id, invite: '' }) });
        window.capture = (line, i, render) => {
          clockMs = ((i + 1) * 1000) / 30;
          stream.onmessage({ data: line });
          clockMs += 33.333;
          if (G.boss?.hp > 0) G.lock = G.boss;
          Net.draw(1 / 30, clockMs);
          frameCamera();
          const b = G.boss?.bind,
            r = G.bossShot,
            s = G.take;
          if (!(b || r?.bound) || !s) return null;
          const phase = b ? 'bind' : r.kind + (r.index ?? '');
          const stats = {
            phase,
            level: eye.h,
            angle: eye.yaw,
            pitch: eye.pitch,
            dolly: eye.dist,
            t: G.time,
            i,
          };
          stats.clearance = 1;
          if (s.fitPoints)
            for (const [x, y, h] of s.fitPoints) {
              const q = project(x, y, h);
              stats.clearance = min(stats.clearance, q.x / W, (W - q.x) / W, q.y / H, (H - q.y) / H);
            }
          if (render) {
            playFrame();
            stats.image = world.toDataURL('image/jpeg', 0.85);
            if (Ink3.gl.getError()) throw Error('GPU');
          }
          return stats;
        };
      }, seat);
      const results = [];
      for (let at = 0; at < lines.length; at += 100) {
        results.push(
          ...(await p.evaluate(
            ({ lines, at, save }) =>
              lines.map((line, k) => capture(line, k + at, save && (k + at) % 11 === 5)).filter(Boolean),
            { lines: lines.slice(at, at + 100), at, save: !!output },
          )),
        );
      }
      assert(results.length > 60);
      assert(results.every((x) => [x.level, x.angle, x.pitch, x.dolly, x.clearance].every(Number.isFinite)));
      const gap = results
        .filter((x) => x.phase !== 'fall')
        .reduce((l, r) => (l.clearance < r.clearance ? l : r));
      console.log(
        entry,
        'frames',
        results.length,
        'minimum frame margin',
        gap.clearance.toFixed(3),
        gap.phase,
        gap.i,
        'levels',
        Math.min(...results.map((x) => x.level)).toFixed(),
        Math.max(...results.map((x) => x.level)).toFixed(),
      );
      assert(gap.clearance >= -0.01, 'off-screen principal');
      if (output) {
        const sheet = await p.evaluate(
          async (shots) => {
            const c = document.createElement('canvas');
            const w = 288,
              h = 162;
            c.width = 4 * w;
            c.height = Math.ceil(shots.length / 4) * h;
            const ctx = c.getContext('2d');
            for (const [i, s] of shots.entries()) {
              const img = new Image();
              img.src = s.image;
              await img.decode();
              const x = (i % 4) * w,
                y = Math.floor(i / 4) * h;
              ctx.drawImage(img, x, y, w, h);
              ctx.fillStyle = '#000b';
              ctx.fillRect(x, y, 108, 15);
              ctx.fillStyle = 'white';
              ctx.fillText(s.i + ' ' + s.phase + ' ' + s.clearance.toFixed(2), x + 2, y + 11);
            }
            return c.toDataURL('image/jpeg', 0.85);
          },
          results.filter((x) => x.image),
        );
        fs.writeFileSync(
          output + '-' + path.basename(String(entry)) + '.jpg',
          Buffer.from(sheet.split(',')[1], 'base64'),
        );
      }
      assert.deepEqual(errors, []);
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
