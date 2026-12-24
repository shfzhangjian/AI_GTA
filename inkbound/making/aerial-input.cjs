'use strict';
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const { resolve } = require('node:path'),
  { pathToFileURL } = require('node:url');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const errors = [];
    for (const mobile of [true, false]) {
      const viewport = mobile ? { width: 390, height: 844 } : { width: 1280, height: 720 };
      const p = await browser.newPage({ viewport, hasTouch: mobile, isMobile: mobile });
      p.on('pageerror', (e) => errors.push(e.message));
      await p.addInitScript(() => {
        window.requestAnimationFrame = () => 1;
        localStorage.setItem('inkboard-v1', JSON.stringify({ mute: true }));
      });
      await p.goto(pathToFileURL(resolve('白板幸存者.html')).href);
      await p.waitForFunction(() => ready, null, { polling: 22 });
      await p.evaluate(() => {
        home();
        muted = true;
        Math.random = randomSeed(101);
        $('#fade').style.display = 'none';
        window.stepTest = (n, stop) => {
          for (let i = 0; i < n; i++) {
            let dt = 1 / 60;
            cameraMove(dt);
            G.slow = Math.max(0, G.slow - dt);
            const hold = Math.min(dt, G.hitStop);
            G.hitStop -= hold;
            if (dt > hold) simulate((dt - hold) * (G.slow > 0 ? 0.42 : 1));
            if (stop && G.relay?.stage === stop && G.time - G.relay.since > 0.19) break;
          }
          c.setTransform(px, 0, 0, px, 0, 0);
          c.globalAlpha = 1;
          playFrame();
          updateHUD();
          if (Ink3.gl.getError()) throw Error('WebGL');
          return {
            stage: G.relay?.stage,
            hits: G.relay?.hits,
            slots: [G.relay?.by, G.relay?.assist, G.relay?.finisher].join(''),
            craters: G.craters.length,
          };
        };
      });
      const click = (action) =>
        p
          .locator('[data-act="' + action + '"]')
          .first()
          [mobile ? 'tap' : 'click']({ timeout: 3000 });
      const input = (action, key) => (mobile ? click(action) : p.keyboard.press(key));
      const step = (n, stop) => p.evaluate(([n, stop]) => stepTest(n, stop), [n, stop]);
      for (let role = 0; role < 3; role++) {
        await click('lan');
        await click('trio');
        for (let i = 0; i < role; i++) await input('switch-role', 't');
        await step(5);
        const box = await p.locator('[data-act=relay]').boundingBox();
        assert(box?.width > 23 && box.x >= 0 && box.y > 0 && box.x + box.width <= viewport.width);
        await input('relay', 'u');
        if (role) {
          await step(140, role === 1 ? 'rise' : 'air');
          const label = await p.locator('[data-act=relay] span').textContent();
          assert.equal(label, role === 1 ? '追击' : '重砸');
          await input('relay', 'u');
        }
        const res = await step(260, 'land');
        assert.deepEqual(res, { stage: 'land', hits: 4, slots: ['123', '213', '231'][role], craters: 1 });
        console.log(mobile ? 'Touch' : 'Keyboard', res.slots, res.hits, res.craters);
        if (role === 1 && mobile) await p.screenshot({ path: 'making/checks/aerialPhone.png' });
        await step(95);
        assert.ok(await p.evaluate(() => !G.relay && !G.team.some((s) => s.p.airAction)));
        await input('exit-spar', 'Escape');
      }
      await p.close();
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
