const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const { resolve } = require('node:path'),
  { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const fs = require('node:fs');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const errors = [];
    const out = 'making/checks/troupe';
    fs.mkdirSync(out, { recursive: true });
    for (const mobile of [false, true]) {
      const viewport = mobile ? { width: 390, height: 844 } : { width: 1280, height: 720 };
      const page = await browser.newPage({ viewport, hasTouch: mobile, isMobile: mobile, offline: true });
      page.on('pageerror', (e) => errors.push(e.toString()));
      await page.addInitScript(() => {
        window.requestAnimationFrame = () => 1;
        localStorage.setItem('inkboard-v1', JSON.stringify({ weapon: 3, forge: true, mute: true }));
      });
      await page.goto(pathToFileURL(resolve('火柴人·三兵合演.html')).href);
      await page.waitForFunction(() => typeof ready !== 'undefined' && ready && G?.training?.company, null, {
        polling: 22,
        timeout: 5500,
      });
      await page.evaluate(() => {
        $('#fade').style.display = 'none';
        window.advance = (n, hz = 60) => {
          for (let j = 0; j < n; j++) {
            let dt = 1 / hz;
            cameraMove(dt);
            G.slow = max(0, G.slow - dt);
            const held = min(G.hitStop, dt);
            G.hitStop -= held;
            let left = (dt - held) * (G.slow > 0 ? 0.42 : 1);
            while (left > 1e-6) {
              const q = min(1 / 60, left);
              simulate(q);
              left -= q;
            }
          }
          updateHUD();
          c.setTransform(px, 0, 0, px, 0, 0);
          c.globalAlpha = 1;
          playFrame();
          if (Ink3.gl.getError()) throw Error('WebGL error');
          return {
            t: G.time,
            stage: G.relay?.stage,
            hits: G.relay?.hits || 0,
            weapons: G.team.map((s) => s.p.weapon),
            blocks: G.team.map((s) => s.p.block.parries),
            replies: G.team.map((s) => s.p.block.counters),
            pits: G.craters.length,
            slot: G.training.slot || 0,
            health: G.p.hp,
            forge: Forge.active(),
            panel,
          };
        };
      });
      for (const hz of mobile ? [30] : [60, 30, 120, 24, 50]) {
        const res = await page.evaluate((hz) => {
          Math.random = randomSeed(hz);
          Troupe.start();
          let k = 0,
            stat;
          do {
            stat = advance(Math.ceil(hz / 4), hz);
          } while (!stat.pits && ++k < 45);
          return stat;
        }, hz);
        console.log(viewport.width, hz, JSON.stringify(res));
        assert.deepEqual(res.weapons, [1, 2, 3]);
        assert.deepEqual(res.blocks, [1, 1, 1]);
        assert.deepEqual(res.replies, [1, 1, 1]);
        assert.equal(res.pits, 1);
        assert.equal(res.hits, 4);
        assert.equal(res.forge, false);
        assert.equal(res.panel, '');
      }
      await page.evaluate(() => {
        advance(120);
        home();
        menuFrame(0.25);
      });
      const save = (name) =>
        page.screenshot({ path: out + '/' + viewport.width + '-' + name + '.jpg', quality: 87 });
      await save('menu');
      const btn = page.locator('#tools [data-act=troupe]');
      const rect = await btn.boundingBox();
      assert.ok(rect && rect.x >= 0 && rect.width > 40);
      await btn[mobile ? 'tap' : 'click']({ timeout: 3000, force: true });
      await page.evaluate(() => advance(9));
      if (mobile) await page.locator('#switch-role').tap({ force: true });
      else await page.keyboard.press('t');
      const step = async (n) => page.evaluate((n) => advance(n), n);
      const manual = await step(3);
      assert.equal(manual.slot, 1);
      assert.equal(await page.evaluate(() => !!G.training.troupe), false);
      if (!mobile) await page.keyboard.press('o');
      else await page.evaluate(() => Troupe.start());
      for (const high of [false, true]) {
        if (high) {
          await page.keyboard.press('b');
          await page.keyboard.press('o');
          assert.ok(await page.evaluate(() => G.training.highAngle && !G.training.troupe.cancelled));
        }
        let count = 0;
        for (const [name, time] of Object.entries({
          stage: 0.52,
          west: 0.848,
          east: 1.35,
          center: 1.81,
          launch: 2.66,
          volley: 3.24,
          drop: 3.96,
          floor: 4.24,
          after: 5.19,
        })) {
          const res = await page.evaluate((t) => {
            let i = 0;
            while (G.time < t && i++ < 220) advanceFast();
            return advance(0);
            function advanceFast() {
              const dt = 1 / 60;
              cameraMove(dt);
              G.slow = max(0, G.slow - dt);
              const h = min(G.hitStop, dt);
              G.hitStop -= h;
              if (dt > h) simulate((dt - h) * (G.slow > 0 ? 0.42 : 1));
            }
          }, time);
          count = Math.max(count, res.hits);
          await save(high ? 'high-' + name : name);
          if (name === 'stage') {
            assert.ok(await page.evaluate(() => !!G.training.troupe && !G.training.troupe.cancelled));
            if (!mobile) assert.match(await page.locator('#controls').textContent(), /重演/);
          }
        }
        assert.equal(count, 4);
      }
      await page.close();
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
