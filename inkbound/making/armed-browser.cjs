// Smoke-test the playable flank drill and the four-take viewer without a server.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const width of [1366, 390, 320]) {
      const page = await browser.newPage({
        viewport: { width, height: width >= 800 ? 768 : 844 },
        isMobile: width < 800,
        hasTouch: width < 800,
        offline: true,
      });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(pathToFileURL(resolve('motion-lab/takes/index.html')).href);
      for (let j = 0; j < 4; j++) {
        await page.click('[data-take="' + j + '"]');
        assert.equal(await page.locator('#bar').getAttribute('max'), String([28, 22, 25, 31][j]));
        await page.click('[data-yaw="top"]');
        await page.locator('.phases button').last().click();
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      }
      assert.deepEqual(errors, []);
      console.log('Viewer', width, '4 takes');
      await page.addInitScript(() => {
        window.requestAnimationFrame = () => 1;
        localStorage.setItem('inkboard-v1', JSON.stringify({ weapon: 2, mute: true, forge: false }));
      });
      await page.goto(pathToFileURL(resolve('白板幸存者.html')).href + '#cross');
      await page.waitForFunction(() => typeof ready !== 'undefined' && ready && G?.training?.cross, null, {
        polling: 30,
        timeout: 7000,
      });
      await page.evaluate(() => {
        window.go = (n, until) => {
          for (let i = 0; i < n; i++) {
            frame(lastFrame + 1000 / 30);
            if (until === 'offer' && Crossing.offered(G, G.p) && G.time - G.cross.since > 0.17) break;
            if (until === 'end' && G.cross?.hit) break;
          }
          return {
            offered: Crossing.offered(G, G.p),
            hit: G.cross?.hit,
            pass: G.p.tech?.pass,
            wing: G.cross?.wing,
            guard: G.cross?.guard,
            uid: G.cross?.uid,
            parries: G.team[1].p.block.parries,
            weapon: G.p.weapon,
            panel,
            hp: G.training.foe.hp,
            err: Ink3.gl.getError(),
          };
        };
      });
      for (const weapon of [1, 2, 3]) {
        await page.evaluate((id) => {
          preferences.weapon = id;
          Crossing.practice();
        }, weapon);
        const open = await page.evaluate(() => go(105, 'offer'));
        assert.ok(
          open.offered &&
            open.parries === 1 &&
            open.guard === 2 &&
            open.wing === 1 &&
            !open.panel &&
            !open.err,
          JSON.stringify(open),
        );
        if (width >= 800) await page.keyboard.press('f');
        else await page.touchscreen.tap(width * 0.56, 360);
        const result = await page.evaluate(() => go(40, 'end'));
        assert.ok(
          result.weapon === weapon &&
            result.pass === result.uid &&
            result.hit &&
            result.hp < open.hp &&
            !result.err &&
            !result.panel,
          JSON.stringify(result),
        );
        console.log('Co-op', width, weapon, result.hp);
      }
      assert.deepEqual(errors, []);
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
