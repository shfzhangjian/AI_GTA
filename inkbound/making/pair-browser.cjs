'use strict';
// Test both the release URL and the offline single-file page through actual key events.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const assert = require('node:assert/strict');
(async () => {
  const live = process.argv[2],
    browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const width of [1344, 390]) {
      const page = await browser.newPage({
        viewport: { width, height: width === 390 ? 844 : 756 },
        hasTouch: width === 390,
        isMobile: width === 390,
        offline: !live,
      });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(
        live ? live + 'motion-lab/pairs/' : pathToFileURL(resolve('motion-lab/pairs/index.html')).href,
      );
      for (let i = 0; i < 3; i++) {
        await page.click('[data-take="' + i + '"]', { timeout: 6000 });
        await page.keyboard.press('ArrowRight');
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      }
      await page.addInitScript(() => {
        window.requestAnimationFrame = () => 1;
        localStorage.setItem('inkboard-v1', JSON.stringify({ mute: true, forge: false }));
      });
      await page.goto((live || pathToFileURL(resolve('白板幸存者.html')).href) + '#pairs');
      await page.waitForFunction(() => typeof ready !== 'undefined' && ready && G?.training?.paired, null, {
        polling: 50,
        timeout: 12000,
      });
      const advance = (beat = -1) =>
        page.evaluate((beat) => {
          for (let i = 0; i < 190 && G.exchangePair; i++) {
            frame(lastFrame + 1000 / 30);
            if (G.exchangePair?.beat === beat && G.exchangePair.u > 0.55) break;
          }
          return {
            auto: G.exchangePair?.auto,
            panel,
            weapon: G.p.weapon,
            beat: G.exchangePair?.beat,
            events: (G.exchangePair?.marks || G.training.lastPair || []).map((o) => o.kind).join('/'),
            hp: G.p.hp,
            enemy: G.training.foe.hp,
            gl: Ink3.gl?.getError() || 0,
          };
        }, beat);
      const complete = 'block/block/evade/block/counter';
      for (let id = 1; id <= 3; id++) {
        await page.keyboard.press('Digit' + id);
        const state = await advance();
        assert.equal(state.weapon, id);
        assert.equal(state.events, complete);
        assert(!state.panel && !state.gl && state.hp === 100 && state.enemy < 285);
      }
      await page.keyboard.press('KeyO');
      await page.keyboard.down('KeyL');
      assert.equal((await advance(1)).beat, 1);
      await page.keyboard.press('KeyF');
      assert.equal((await advance(3)).beat, 3);
      await page.keyboard.press('KeyF');
      assert.equal((await advance()).events, complete);
      await page.keyboard.up('KeyL');
      await page.keyboard.press('KeyO');
      assert.equal((await advance()).events, 'block/block');
      await page.keyboard.press('KeyO');
      await page.keyboard.press('Space');
      assert.equal((await advance()).events, '');
      assert.deepEqual(errors, []);
      console.log(width, 'viewer, 3 weapons, manual response, withholding strike and cancelling passed');
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
