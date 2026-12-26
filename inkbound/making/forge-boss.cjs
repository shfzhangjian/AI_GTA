// NODE_PATH may point at an existing Playwright installation. This test renders
// game source directly. Use --sheet to print the four-view WebGL check as JPEG.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const sheet = process.argv.includes('--sheet');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 840 } });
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
      window.requestAnimationFrame = () => 1;
    });
    await p.goto(base);
    await p.waitForFunction(() => typeof ready !== 'undefined' && ready, null, {
      polling: 50,
      timeout: 5000,
    });
    const result = await p.evaluate(
      ({ sheet, angle }) => {
        const { I, frame, pt, unit, dot, D } = Ink3;
        if (!Ink3.enabled) throw Error('WebGL disabled');
        muted = true;
        const samples = [];
        const contactSheet = surface(1440, 840);
        const pen = contactSheet.getContext('2d');
        W = world.width = 720;
        H = world.height = 840;
        c.resetTransform();
        let minBack = Infinity,
          minHead = Infinity,
          minFloor = Infinity,
          frames = 0;
        const saved = Math.random;
        const detail = [];
        const durations = {
          enter: 1.86,
          morph: 1.61,
          cast: 1.32,
          repulse: 1.17,
          break: 2.6,
          chain: 0.6,
          finish: 1.31,
          fall: 1.02,
        };
        for (let id = 0; id < 4; id++) {
          newGame(0, false, id, true);
          const f = G.boss;
          if (!Forge.active()) throw Error('missing mechanical model');
          // No draw or pose evaluation may advance a seeded game stream.
          Math.random = () => {
            throw Error('randomness in actor rig');
          };
          const distinct = new Set();
          const check = (kind, t, hot, close = false) => {
            G.time = t;
            f.enraged = hot;
            f.heading = PI / 2;
            f.ward = 0;
            f.x = f.y = 0;
            f.rite = kind
              ? {
                  kind,
                  variant: id,
                  dir: f.heading,
                  duration: durations[kind],
                  since: 0,
                  points: [],
                  targets: [],
                  blast: true,
                  finishing: true,
                }
              : null;
            if (kind === 'chain' || kind === 'finish' || kind === 'fall') {
              const r = f.rite;
              r.bound = true;
              if (kind === 'chain') {
                r.points = t >= 0.19 ? [{ x: 14, y: 4, z: 130, t: 0.19, arm: id, pid: 2 }] : [];
                r.flight = { at: 0, z: 70, speed: 217.5, gravity: 725, incoming: -214 };
              } else if (kind === 'finish') {
                r.flight = { at: 0, z: 81, speed: 87, gravity: 142, incoming: 129 };
              } else {
                // 74 world units above the ground, already moving down.
                r.flight = {
                  at: 0,
                  z: 74,
                  speed: -110,
                  gravity: (2 * (74 - 0.42 * 110)) / (0.42 * 0.42),
                  incoming: -110,
                };
              }
            }
            const m = Regalia.pose(f);
            const size = Clash.scale(f);
            if (f.rite?.flight) {
              const gap = Math.abs(m.lift * size - Crown.altitude(f.rite, t));
              if (gap > 1e-5) throw Error('pose diverged from host');
              if (kind === 'fall' && t >= 0.42 && m.lift > 0.0001) throw Error('late landing');
            }
            const base = frame(I, [0, (m?.lift || 0) * size, 0], 0, 0, 0, size);
            const view = Ink3.camera([0, 48 * size, 0], angle, 0.07, 239 * size, 1400);
            Ink3.begin(view, t);
            const rig = Rigs.fighter(base, {
              kind: 'boss',
              arm: f.arm,
              variant: id,
              tech: m,
              jump: clamp((m?.lift || 0) / 18),
              t,
              walk: 0,
              phase: 0,
              close: true,
            });
            const ring = wheel(f, rig.spine, t, rig.head);
            Regalia.effects(f, base, rig, ring, t);
            const floor = (ring[3][1] - 46 * hypot(ring[0][1], ring[2][1])) / size;
            const back = dot(D(pt(rig.spine, [0, 15, 0]), ring[3]), unit(ring[1])) / size;
            minBack = min(minBack, back);
            minHead = min(minHead, dot(D(rig.head[3], ring[3]), unit(ring[1])) / size - 13.4 - 4.5);
            minFloor = min(minFloor, floor);
            if (!Number.isFinite(floor + back)) throw Error('invalid ' + id + ' ' + kind + ' ' + t);
            frames++;
            Ink3.flush(false);
            if (close || t === 0.83 || (!kind && !hot)) {
              if (close) {
                c.fillStyle = '#b5bac3';
                c.fillRect(0, 0, W, H);
                Ink3.paint();
                pen.drawImage(world, 0, 0, W, H, id * 360, hot ? 420 : 0, 360, 420);
              }
              distinct.add(Ink3.stats.parts);
            }
            return Ink3.stats.parts;
          };
          const full = check(null, 0.83, false, true);
          G.paper = true;
          const paper = check(null, 0.83, false);
          detail.push(full - paper);
          G.paper = false;
          check(null, 1.65, true, true);
          if (!sheet)
            for (const [kind, duration] of Object.entries(durations)) {
              // Include frames on both sides of the hit and the deep recoil.
              for (const t of [
                0.06, 0.19, 0.255, 0.325, 0.419, 0.42, 0.46, 0.566, 0.67, 0.83, 0.996, 1.03, 1.13, 1.28, 1.6,
              ]) {
                if (t < duration) check(kind, t, kind !== 'enter');
              }
            }
          samples.push([...distinct]);
          Math.random = saved;
        }
        return {
          frames,
          minBack,
          minHead,
          minFloor,
          detail,
          samples,
          jpeg: sheet ? contactSheet.toDataURL('image/jpeg', 0.91) : null,
        };
      },
      { sheet, angle: Number(process.env.ANGLE || 0.31) },
    );
    assert.deepEqual(errors, []);
    assert(result.minFloor > 1.19);
    assert(result.minBack > 27.9);
    assert(result.minHead > 0, 'wheel enters skull: ' + result.minHead);
    assert(result.detail.every((n) => n > 90));
    assert.equal(new Set(result.samples.map((a) => a[0])).size, 4);
    if (sheet) console.log(result.jpeg);
    else console.log(result);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
