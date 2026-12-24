const fs = require('node:fs');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const p = await browser.newPage({ viewport: { width: 1152, height: 648 } });
    const errors = [];
    p.on('pageerror', (e) => {
      errors.push(e.message);
      console.log(e.message, e.stack?.substring(0, 400));
    });
    p.setDefaultTimeout(4500);
    await p.addInitScript(() => {
      window.requestAnimationFrame = () => 1;
      localStorage.setItem('inkboard-v1', JSON.stringify({ mute: true }));
    });
    await p.goto(pathToFileURL(resolve('白板幸存者.html')).href);
    await p.waitForFunction(() => ready, null, { polling: 25 });
    await p.evaluate(() => {
      home();
      muted = true;
      Math.random = randomSeed(345);
      $('#fade').style.display = 'none';
    });
    await p.click('[data-act=lan]');
    await p.click('[data-act=duo]');
    await p.waitForFunction(() => G?.training?.duo, null, { polling: 20 });
    await p.evaluate(() => {
      window.tick = (n) => {
        for (let j = 0; j < n; j++) {
          const dt = 1 / 60;
          cameraMove(dt);
          const g = G;
          g.slow = Math.max(0, g.slow - dt);
          const held = Math.min(dt, g.hitStop);
          g.hitStop -= held;
          if (dt > held) simulate((dt - held) * (g.slow > 0 ? 0.42 : 1));
        }
        c.setTransform(px, 0, 0, px, 0, 0);
        c.globalAlpha = 1;
        playFrame();
        updateHUD();
        if (Ink3.gl.getError()) throw Error('GL ERROR');
        return [
          G.time.toFixed(2),
          G.p.acro?.t.toFixed(3),
          G.p.acro?.counter,
          G.p.tech?.kind,
          G.p.tech?.landed,
          G.training?.foe?.hp,
          Math.round(G.p.form.z),
          G.team?.[1].p.weapon,
          G.p.x.toFixed(0),
          G.p.y.toFixed(0),
        ];
      };
    });
    let i = 0;
    async function shoot(n, snap = true) {
      const s = await p.evaluate((n) => tick(n), n);
      if (snap) {
        const name = 'making/acro-views/' + String(i++).padStart(4, 0) + '.jpg';
        console.log(name, s.join('/'));
        await p.screenshot({ type: 'jpeg', quality: 92, path: name });
      }
    }
    await shoot(8);
    for (let j = 0; j < 2; j++) {
      await p.keyboard.press('j');
      assert.equal(await p.evaluate(() => G.p.acro?.kind), 'vault');
      for (let n of [10, 6, 7, 8, 8, 9, 9, 8, 6, 7, 10]) await shoot(n);
      await shoot(125);
    }
    await p.keyboard.down('l');
    await shoot(50);
    await shoot(13);
    await p.keyboard.up('l');
    await shoot(22);
    await p.keyboard.press('Escape');
    await p.evaluate(() => {
      Duel.practice(true);
      G.yaw = -1.25;
      G.lock = null;
    });
    for (let j = 0; j < 2; j++) {
      await p.keyboard.press('h');
      for (let n of [7, 9, 6, 6, 6, 6, 4, 6, 8]) {
        await shoot(n);
        if ((n === 9 && j === 0) || (n === 6 && j === 1)) await p.keyboard.press('f');
      }
      await shoot(95);
    }
    await p.evaluate(() => {
      home();
      newGame(1, false, 2, true);
      G.fp = true;
      G.view = 1;
      G.lock = null;
      G.yaw = 0;
    });
    for (let n = 0; n < 8; n++) {
      await p.evaluate((n) => {
        const g = G;
        const d = (n * PI) / 4;
        g.p.x = g.boss.x + sin(d) * 225;
        g.p.y = g.boss.y + cos(d) * 225;
        g.yaw = -d;
        g.boss.heading = PI / 2;
        g.boss.art = null;
        g.boss.enraged = n > 3;
        g.time += 1.1;
        g.p.heading = -PI / 2 - d;
        g.boss.cast = false;
        g.boss.cd = 1.3;
      }, n);
      await shoot(0);
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
