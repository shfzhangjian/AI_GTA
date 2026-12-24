const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const { resolve } = require('node:path'),
  { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      offline: true,
    });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    p.setDefaultTimeout(5500);
    await p.addInitScript(() => {
      localStorage.setItem('inkboard-v1', JSON.stringify({ mute: true }));
    });
    await p.goto(pathToFileURL(resolve('白板幸存者.html')).href);
    await p.waitForFunction(() => ready);
    await p.evaluate(() => home());
    await p.tap('[data-act=lan]');
    await p.tap('[data-act=duo]');
    await p.waitForFunction(() => G?.training?.duo);
    await p.waitForTimeout(280);
    await p.tap('[data-act=jump]');
    await p.waitForFunction(() => G.p.acro?.t > 0.26);
    await p.screenshot({ path: 'making/checks/acroPhone.png' });
    await p.waitForFunction(() => !G.p.acro);
    await p.tap('[data-act=exit-spar]');
    await p.tap('[data-act=paper]');
    await p.waitForFunction(() => G?.paper);
    const rect = async (key) => {
      const r = await p.locator('[data-act=' + key + ']').boundingBox();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    };
    const a = await rect('block'),
      j = await rect('jump');
    const client = await p.context().newCDPSession(p);
    async function touch(type, ps) {
      await client.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: ps.map((o, i) => ({ ...o, id: i + 1 })),
      });
    }
    await touch('touchStart', [a]);
    await p.waitForFunction(() => G.p.block.held);
    await touch('touchStart', [a, j]);
    await touch('touchEnd', [a]);
    await touch('touchEnd', []);
    await p.waitForFunction(() => G.p.acro?.kind === 'flip');
    await p.waitForFunction(() => G.p.acro?.t > 0.31);
    await p.tap('[data-act=jump]');
    const acro = await p.evaluate(() => G.p.acro?.counter);
    assert.ok(['cut', 'slam'].includes(acro));
    console.log('Mobile local training and whiteboard two-finger flip, ' + acro);
    const stats = await p.evaluate(() => {
      const { frame, pt, unit, dot, D, I } = Ink3;
      let n = 0,
        minHeight = Infinity,
        clearance = Infinity,
        maxTilt = 0,
        drift = 0;
      for (let yaw = -PI; yaw < PI; yaw += 0.4)
        for (let lean = -0.87; lean < 1.58; lean += 0.1)
          for (let bend = 14; bend < 34; bend += 5) {
            const spine = frame(I, [8, bend * 2, -33], yaw, lean, 0.24, 2);
            const first = wheelFrame(spine, 0);
            for (let t = 0; t < 17; t += 0.47) {
              const ring = wheelFrame(spine, t);
              const radial = hypot(ring[0][1], ring[2][1]);
              minHeight = min(minHeight, ring[3][1] - radial * 45.1);
              const normal = unit(ring[1]);
              maxTilt = max(maxTilt, abs(Math.asin(normal[1])));
              drift = max(drift, hypot(...D(ring[1], first[1])), hypot(...D(ring[3], first[3])));
              clearance = min(clearance, dot(D(pt(spine, [0, 15, 0]), ring[3]), normal) / 2);
              n++;
            }
          }
      return { minHeight, clearance, maxTilt, drift, n };
    });
    console.log(stats);
    assert.ok(stats.minHeight > 0 && stats.clearance > 27.99 && stats.maxTilt <= 0.286 && stats.drift < 1e-5);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
