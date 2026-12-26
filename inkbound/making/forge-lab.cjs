const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs'),
  assert = require('node:assert/strict');
const dir = 'making/checks/';
const url = process.argv[2] || pathToFileURL('motion-lab/机关武者-动作对比.html').href;
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const p = await browser.newPage({ viewport: { width: 1410, height: 848 } }),
      errors = [];
    p.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e.message);
    });
    p.on('console', (msg) => {
      if (msg.type() === 'error') console.error(msg.text().slice(0, 200));
    });
    await p.goto(url.split('#')[0] + '#battle');
    const world = () => p.frames().find((x) => x !== p.mainFrame() && x.url() !== 'about:blank');
    await p.waitForFunction(() => document.querySelector('iframe')?.contentWindow?.forgeScene, null, {
      timeout: 20000,
    });
    const f = world();
    await f.waitForFunction(() => G?.training?.company);
    assert.equal(await f.evaluate(() => Forge.active()), false);
    await p.click('[data-scene=overhead]');
    await f.waitForFunction(() => G?.training?.highAngle);
    await p.click('[data-scene=arm]');
    await f.waitForFunction(() => panel === 'studio' && gallery.time > 0.16);
    const snap = async (name) => p.screenshot({ path: dir + 'forge-' + name + '.jpg', quality: 92 });
    await snap('arm');
    const check = async () => {
      assert.equal(await f.evaluate(() => !!(Ink3.enabled && Ink3.gl.getError() === 0)), true);
      assert.equal(errors.length, 0);
    };
    assert.equal(await f.locator('[data-act=showarm]').count(), 3);
    for (let i = 0; i < 3; i++) {
      await f.locator('[data-act=showarm]').nth(i).click();
      for (let j = 0; j < 8; j++) {
        await f.evaluate((j) => {
          runAction('motion', j);
          gallery.time = 0.71;
        }, j);
        await f.waitForFunction(() => gallery.time > 0.72);
        await check();
      }
    }
    await p.click('#metal');
    assert.equal(await f.evaluate(() => Forge.active()), true);
    await p.click('#metal');
    assert.equal(await f.evaluate(() => Forge.active()), false);
    for (const key of ['pet', 'practice', 'live', 'silk-duel', 'duo', 'trio', 'paper', 'start', 'intro']) {
      await p.click('[data-scene="' + key + '"]');
      await p.waitForTimeout(195);
      await check();
      console.log(
        key,
        await f.evaluate(() => [
          mode,
          panel,
          G?.training?.trio,
          G?.training?.duo,
          G?.paper || false,
          gallery.solo,
        ]),
      );
      if (key === 'trio') await snap('trio');
    }
    for (let id = 0; id < 4; id++) {
      await p.selectOption('#bosses', '' + id);
      await f.waitForFunction((id) => G?.support && G.realm === id && G.time > 0.13, id, { timeout: 3500 });
      await check();
    }
    await p.click('[data-rate=".25"]');
    await p.click('#freeze');
    const t = () => f.evaluate(() => elapsed),
      old = await t();
    await p.waitForTimeout(150);
    assert.equal(old, await t());
    await p.click('#single');
    await p.waitForTimeout(160);
    assert(Math.abs((await t()) - old - 1 / 60) < 0.00001);
    await p.click('[data-rate="1"]');
    await p.setViewportSize({ width: 800, height: 470 });
    await p.waitForTimeout(260);
    await snap('narrow');
    await p.click('[data-mode="2"]');
    await p.waitForTimeout(260);
    assert.equal(await p.isVisible('#warroom'), false);
    assert.equal(await p.isVisible('#scene'), true);
    await p.setViewportSize({ width: 1410, height: 848 });
    await p.waitForTimeout(260);
    await snap('split');
    await p.click('#battle');
    await p.waitForFunction(() => document.querySelector('iframe')?.contentWindow?.forgeScene);
    await world().waitForFunction(() => G?.support && G.realm === 3);
    await p.click('[data-scene=arm]');
    await world().waitForFunction(() => panel === 'studio');
    assert.equal(errors.length, 0);
    console.log('lab OK');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
