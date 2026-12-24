// Check the offline trial through the same menu, movement and I commands
// that the user sees. No health, animation time or placement edits.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const p = await browser.newPage({ offline: true, viewport: { width: 1152, height: 648 } });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.stack));
    await p.addInitScript(() => (window.requestAnimationFrame = () => 1));
    await p.goto(pathToFileURL(resolve('白板幸存者.html')).href);
    await p.waitForFunction(() => ready, null, { polling: 20 });
    for (const i of [0, 1, 2, 3]) {
      await p.evaluate((i) => {
        home();
        muted = true;
        Math.random = randomSeed(1847);
        preferences.weapon = i;
        openPanel('realms');
        $('#fade').style.display = 'none';
      }, i);
      await p.check('#with-allies');
      await p.click('[data-act=trial][data-id="' + i + '"]');
      const res = await p.evaluate(() => {
        const g = G,
          seen = new Set();
        let crossed = false,
          bound = 0,
          breach = 0,
          above = 0,
          first = false,
          high = 0;
        for (let j = 0; j < 3000 && !g.ended; j++) {
          const r = g.bossShot;
          if (r) seen.add(r.kind);
          if (g.boss.bind) {
            bound++;
            if (g.boss.bind.point) breach++;
          }
          if (r?.bound && r.kind === 'chain') {
            above = Math.max(...g.team.map((s) => s.p.form.z), above);
            first = true;
          }
          if (!g.p.hemCD && !g.boss.bind && !r && !g.p.airAction && dist(g.p, g.boss) < 117 && j % 6 === 0) {
            for (const e of ['keydown', 'keyup'])
              window.dispatchEvent(new KeyboardEvent(e, { code: 'KeyI', key: 'i' }));
          }
          if (dist(g.p, g.boss) > 92 && !g.p.airAction) keys.add('KeyW');
          else keys.delete('KeyW');
          if (r?.kind === 'break' && g.time - r.since > 0.21 && !r.members.includes(1))
            window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyU', key: 'u' }));
          if (r?.kind === 'finish') high = Math.max(high, g.p.form.z);
          if (panel && !g.ended) throw Error('Unexpected panel ' + panel);
          cameraMove(1 / 60);
          simulate(1 / 60);
          if (j % 17 === 0) {
            updateHUD();
            playFrame();
          }
          if (g.won) crossed = true;
        }
        const flags = [
          crossed,
          first,
          bound > 0,
          breach > 0,
          above > 24,
          g.ended,
          g.support,
          g.team.length === 3,
          !g.bossShot,
          !g.p.airAction,
          g.p.pid === 1,
          high > 45,
          !Ink3.gl.getError(),
        ];
        return { flags, bound, breach, above, seen: [...seen], high };
      });
      console.log(
        i,
        res.bound,
        res.breach,
        res.above,
        res.seen.join('/'),
        Math.round(res.high),
        res.flags.join(' '),
      );
      assert.ok(res.flags.every(Boolean));
      assert.ok(res.seen.includes('fall') && res.seen.includes('morph'));
      await p.evaluate(() => runAction('next'));
      assert.equal(
        await p.evaluate(() => G.support && G.bossShot.kind === 'enter' && G.team.length === 3),
        true,
      );
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
