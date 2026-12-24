'use strict';
// Offline mobile and keyboard checks, using the shipped HTML. Keep animation
// time fixed while pressing to distinguish input timing from combat time.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  try {
    for (const [width, height, paper, phone] of [
      [390, 844, true, true],
      [844, 390, false, true],
      [1366, 768, false, false],
    ]) {
      const p = await b.newPage({
        viewport: { width, height },
        hasTouch: phone,
        isMobile: phone,
        offline: true,
      });
      const errors = [];
      p.on('pageerror', (x) => errors.push(x.message));
      await p.addInitScript(() => (window.requestAnimationFrame = () => 1));
      await p.goto(pathToFileURL(resolve('白板幸存者.html')).href);
      await p.waitForFunction(() => ready, null, { polling: 20, timeout: 5000 });
      p.setDefaultTimeout(3000);
      await p.evaluate(() => {
        home();
        muted = true;
        Math.random = randomSeed(52);
        elapsed = lastFrame = 0;
      });
      if (phone) {
        await p.locator('button[data-act=studio]').first().tap();
        const entry = p.locator('[data-act=silk-duel]');
        const box = await entry.boundingBox();
        assert(box?.x >= 0 && box.x + box.width <= width, 'studio entry is clipped');
        await entry.tap();
      } else await p.keyboard.press('o');
      if (paper) await p.keyboard.press('t');
      assert(await p.evaluate(() => G.training?.silk && mode === 'play' && !panel));
      await p.evaluate(() => {
        window.go = (kind) => {
          for (let i = 0; i < 200; i++) {
            const f = G.training.foe;
            simulate(1 / 60);
            cameraMove(1 / 60);
            const s = G.p.silk;
            if (
              kind === 'ready'
                ? f.art && !f.art.sent && f.art.wind - f.art.t <= 0.245
                : kind === 'air'
                  ? !!f.toss
                  : s?.kind === kind && s.t > 0.08
            ) {
              playFrame();
              updateHUD();
              return s?.hits || 0;
            }
          }
          throw Error('Could not advance to ' + kind);
        };
      });
      const run = (kind) => p.evaluate((k) => go(k), kind);
      const input = (act, key) =>
        phone
          ? p
              .locator('[data-act=' + act + ']')
              .first()
              .tap()
          : p.keyboard.press(key);
      await run('ready');
      await input('mantle', 'i');
      await run('catch');
      await input('block', 'l');
      await run('palm');
      await input('kick', 'k');
      await run('kick');
      if (phone) await p.touchscreen.tap(Math.round(width * 0.52), Math.round(height * 0.52));
      else await p.keyboard.press('f');
      await run('weapon');
      assert.equal(await run('air'), 3);
      assert(!(await p.evaluate(() => Ink3.gl.getError() || panel)));
      assert.deepEqual(errors, []);
      console.log(
        'OK',
        width,
        height,
        phone ? 'touch' : 'keys',
        paper ? 'board' : '3D',
        'palm-kick-weapon, 3 hits and launch',
      );
      await p.close();
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
