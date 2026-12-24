const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url'),
  { resolve } = require('node:path');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const errors = [],
    external = [];
  try {
    for (const mobile of [false, true]) {
      const context = await browser.newContext({
        offline: true,
        hasTouch: mobile,
        isMobile: mobile,
        viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
      });
      const page = await context.newPage();
      page.setDefaultTimeout(3500);
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('request', (r) => {
        if (/^https?:/.test(r.url())) external.push(r.url());
      });
      const click = async (a) =>
        page
          .locator('[data-act="' + a + '"]:visible')
          .first()
          [mobile ? 'tap' : 'click']();
      const key = (k) => page.keyboard.press(k),
        wait = (n) => page.waitForTimeout(n),
        ev = (fn) => page.evaluate(fn);
      const snap = (name) =>
        page.screenshot({ path: 'making/checks/' + (mobile ? 'phone-' : 'desk-') + name + '.png' });
      await page.goto(pathToFileURL(resolve('白板幸存者.html')).href);
      await page.evaluate(() => {
        Math.random = randomSeed(464);
      });
      await page.waitForFunction(() => ready);
      assert.equal(await ev(() => mode), 'intro');
      await click('sound');
      await wait(260);
      assert(await ev(() => !score.paused && Math.abs(fxBuffer.duration - 26) < 0.03));
      await click('skip');
      await wait(1100);
      await snap('title');
      await click('studio');
      await page.locator('[data-act="motion"][data-id="4"]').click();
      await wait(540);
      assert.equal(await ev(() => gallery.act), 4);
      await snap('gallery-spin');
      await click('solo');
      await page.locator('[data-act="motion"][data-id="2"]').click();
      await wait(760);
      assert(await ev(() => gallery.solo && gallery.act === 2));
      await snap('pet');
      await click('solo');
      await page.locator('[data-act="motion"][data-id="7"]').click();
      await page.locator('[data-act="motion"][data-id="7"]').click();
      await wait(140);
      assert(
        await ev(() => !gallery.solo && gallery.act === 7 && $('.gallery-hint').textContent.includes('扫堂腿')),
      );
      await click('slow');
      assert.equal(await ev(() => gallery.speed), 0.28);
      await click('close');
      await click('guide');
      await wait(280);
      await snap('guide');
      await click('close');
      await click('pets');
      await page.locator('[data-act="pet"][data-id="2"]').click();
      await click('bring');
      assert.equal(await ev(() => G.pet), 2);
      assert(await ev(() => G.fp));
      await page.waitForFunction(() => G.view === 1);
      await snap('shoulder-start');
      await click('view');
      await page.waitForFunction(() => G.view === 0);
      await snap('play');
      assert(await ev(() => soundtrack.cue === 'fight' && score.currentTime >= 23.9));
      if (mobile) await click('kick');
      else await key('k');
      assert(await ev(() => G.p.tech?.leg && G.p.legCD > 0.1));
      await wait(520);
      if (!mobile) {
        await page.keyboard.down('d');
        await wait(350);
        await key('Space');
        await wait(320);
        await page.keyboard.up('d');
        assert(await ev(() => G.p.x > 120 && G.p.cd > 0));
      } else {
        const cdp = await context.newCDPSession(page);
        for (let [type, x] of [
          ['touchStart', 48],
          ['touchMove', 137],
        ])
          await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [{ x, y: 465 }] });
        await wait(340);
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        assert(await ev(() => G.p.x > 20));
      }
      if (mobile) await click('view');
      else await key('v');
      await page.waitForFunction(() => G.view === 1);
      await snap('shoulder');
      if (mobile) await click('spin');
      else await key('r');
      await wait(335);
      assert(await ev(() => G.p.spinCount === 1 && G.p.spin > 0));
      await snap('shoulder-spin');
      if (mobile) await click('spin');
      else await key('r');
      assert.equal(await ev(() => G.p.spinCount), 1);
      assert(!(await ev(() => panel)));
      const yaw = await ev(() => G.yaw);
      if (!mobile) {
        await page.mouse.move(700, 350);
        await page.mouse.down();
        await page.mouse.move(835, 370, { steps: 5 });
        await page.mouse.up();
      } else {
        const cdp = await context.newCDPSession(page);
        for (let [type, x] of [
          ['touchStart', 202],
          ['touchMove', 299],
        ])
          await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [{ x, y: 439 }] });
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      }
      assert(Math.abs((await ev(() => G.yaw)) - yaw) > 0.15);
      await click('view');
      await page.waitForFunction(() => G.view === 0);
      await click('map');
      await wait(300);
      await snap('map');
      const mapBox = await page.locator('#chart').boundingBox();
      assert(mapBox.width > 200 && mapBox.height > 200);
      await page.mouse.click(mapBox.x + mapBox.width * 0.8, mapBox.y + mapBox.height * 0.28);
      await wait(60);
      assert(await ev(() => G.waypoint && G.waypoint.x > 480));
      await click('pause');
      const t = await ev(() => G.time);
      await wait(260);
      assert.equal(await ev(() => G.time), t);
      await click('sound');
      assert(await ev(() => score.paused && muted));
      await click('guide');
      await click('close');
      assert.equal(await ev(() => panel), 'pause');
      await click('close');
      await ev(() => {
        G.p.charge = 100;
      });
      await click('ult');
      assert(await ev(() => G.p.charge < 40));
      await wait(310);
      await snap('ult');
      await ev(() => {
        G.items.push({ x: G.p.x, y: G.p.y, n: 0, type: 'mystery' });
        G.exp = G.need;
        G.buddy.power = 0;
        simulate(1 / 60);
        if (panel || G.event !== null || !G.secrets.includes(0) || Object.keys(G.build).length < 1)
          throw Error('Interrupted gameplay');
      });
      await wait(290);
      await click('book');
      await snap('book');
      await page.locator('[data-act="secret"][data-id="0"]').click();
      await snap('curio');
      const prevHP = await ev(() => G.p.maxhp);
      await click('agree');
      assert.equal(await ev(() => G.p.maxhp), prevHP - 18);
      assert(await ev(() => G.vows[0] && G.p.maxhp > 0));
      await click('book');
      await page.locator('[data-act="strategy"][data-id="3"]').click();
      await click('close');
      await ev(() => {
        grantSkill(false);
        if (panel || !G.credits) throw Error('Manual auto-opened');
      });
      await click('book');
      await click('study');
      const n = await ev(() => G.rerolls);
      await click('reroll');
      assert.equal(await ev(() => G.rerolls), n - 1);
      await click('learn');
      if (await ev(() => panel === 'book')) await click('close');
      await ev(() => {
        G.p.hp = 0;
        G.items = [];
      });
      await page.waitForFunction(() => panel === 'lose');
      await click('again');
      assert(await ev(() => G.p.hp === 100 && G.pet === 2 && G.level === 1 && G.round === 1));
      await click('pause');
      await click('abandon');
      await click('leave');
      assert.equal(await ev(() => mode), 'menu');
      await page.locator('#menu [data-act="paper"]').click();
      assert(await ev(() => G.paper));
      if (mobile) await click('jump');
      else await key('j');
      await wait(318);
      assert(await ev(() => G.p.form.z > 20));
      await snap('whiteboard');
      if (mobile) await click('dash');
      else await key('Space');
      await wait(221);
      assert(await ev(() => G.p.form.tuck > 0.55));
      if (mobile) await click('paper');
      else await key('t');
      assert(await ev(() => !G.paper && !panel));
      await click('pause');
      await click('abandon');
      await click('leave');
      await click('replay');
      assert.equal(await ev(() => mode), 'intro');
      console.log(mobile ? 'mobile touch' : 'desktop keyboard + mouse', 'offline inputs & menus passed');
      await context.close();
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    console.log('No network requests or JS errors.');
  } finally {
    console.log('errors', errors, 'network', external);
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
