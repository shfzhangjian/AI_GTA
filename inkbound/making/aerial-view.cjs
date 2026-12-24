const fs = require('node:fs');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
(async () => {
  fs.mkdirSync('making/aerial-views', { recursive: true });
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
    await p.click('[data-act=trio]');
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
          G.relay?.stage,
          G.relay?.hits,
          Math.round(G.relay?.z),
          ...[1, 2].map((i) => Math.round(G.team[i].p.form.z)),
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
        const name = 'making/aerial-views/' + String(i++).padStart(4, 0) + '.jpg';
        console.log(name, s.join('/'));
        await p.screenshot({ type: 'jpeg', quality: 92, path: name });
      }
    }

    await shoot(7);
    await p.keyboard.press('u');
    for (let j = 0; j < 36; j++) await shoot(8);
    await p.keyboard.press('e');
    for (let j = 0; j < 12; j++) await shoot(8);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
