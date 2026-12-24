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
      await p.evaluate((paper) => {
        home();
        muted = true;
        Math.random = randomSeed(67);
        preferences.view = true;
        newGame(0, paper);
        G.foes = [];
        G.spawn = 90;
        G.buddy.fire = 99;
        window.advance = (n) => {
          for (let i = 0; i < n; i++) {
            simulate(1 / 60);
            cameraMove(1 / 60);
            if (i % 3 === 0 || i === n - 1) playFrame();
          }
          updateHUD();
        };
        advance(52);
      }, paper);
      const btn = p.locator('#gear [data-act="mantle"]');
      const box = await btn.boundingBox();
      assert.ok(box && box.x > 0 && box.x + box.width <= width && box.y + box.height < height);
      assert.ok(await p.evaluate(() => G.p.cloak));
      if (phone) {
        const client = await p.context().newCDPSession(p);
        const x = box.x + box.width / 2,
          y = box.y + box.height / 2;
        await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
        await p.waitForTimeout(515);
        await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      } else await p.keyboard.press('y');
      assert.ok(await p.evaluate(() => !G.p.cloak && !G.p.hemCD && !G.p.mantle));
      await p.evaluate(() => advance(2));
      if (phone) await btn.tap({ timeout: 2000 });
      else await p.keyboard.press('i');
      assert.ok(await p.evaluate(() => G.p.cloak && G.p.mantle && G.p.hemCD === 3.2));
      await p.evaluate(() => advance(24));
      await p.screenshot({ path: 'making/checks/four-input-' + width + '.png' });
      await p.evaluate(() => advance(45));
      assert.ok(await p.evaluate(() => !G.p.mantle && !G.p.airAction && G.p.hemCD > 0 && !panel));
      assert.deepEqual(errors, []);
      console.log(width, height, paper ? 'board' : '3D', phone ? 'touch hold and tap' : 'Y and I', 'passed');
      await p.close();
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
