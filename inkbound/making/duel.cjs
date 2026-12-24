// Exercise actual simulation frames, keyboard events and a held touch pointer offline.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({
      viewport: { width: 1240, height: 700 },
      offline: true,
      hasTouch: true,
    });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => {
      window.requestAnimationFrame = () => 1;
    });
    await page.goto(pathToFileURL(resolve('白板幸存者.html')).href);
    await page.waitForFunction(() => ready, null, { polling: 20 });
    const stats = await page.evaluate(() => {
      muted = true;
      home();
      $('#fade').style.display = 'none';
      function check(ok, reason) {
        if (!ok) throw Error(reason);
      }
      function reset(view = 'shoulder') {
        Math.random = randomSeed(35);
        preferences.view = false;
        newGame(0, view === 'paper');
        const g = G,
          p = g.p;
        g.spawn = g.buddy.fire = p.fire = Infinity;
        g.foes = [];
        g.props = [];
        p.inv = 0;
        g.fp = view === 'shoulder';
        g.view = Number(g.fp);
        g.yaw = 0;
        p.aim = p.heading = -PI / 2;
        return p;
      }
      function tick(n) {
        for (let j = 0; j < n; j++) {
          cameraMove(1 / 60);
          simulate(1 / 60);
        }
      }
      function jab() {
        const f = spawn('walker', { x: 0, y: -46 });
        f.age = 2;
        f.combo = 0;
        f.hp = f.maxhp = 300;
        return f;
      }
      let p = reset(),
        f = jab();
      Duel.press();
      tick(26);
      check(p.block.blocks === 1 && !p.block.parries && p.hp === 98 && p.block.posture < 100, 'held guard');
      const chip = p.maxhp - p.hp;
      Duel.release();
      check(p.tech?.kind === 'riposte' && !p.tech.perfect, 'ordinary counter');
      tick(16);
      const light = f.maxhp - f.hp;
      check(light > 0, 'ordinary counter missed');
      const views = {};
      for (const view of ['shoulder', 'top', 'paper']) {
        p = reset(view);
        f = jab();
        tick(16);
        Duel.press();
        tick(11);
        check(p.block.parries === 1 && p.hp === 100 && p.block.posture === 100 && f.stun > 0, view + ' parry');
        check(
          G.hitStop >= 0.07 && G.fx.some((e) => e.kind === 'parry' || e.type === 'parry'),
          view + ' impact',
        );
        Duel.release();
        check(p.tech?.kind === 'riposte' && p.tech.perfect, view + ' riposte');
        tick(16);
        playFrame();
        views[view] = [f.maxhp - f.hp, !!f.flying];
        check(f.hp < f.maxhp || f.flying, view + ' perfect counter missed');
      }
      check(views.shoulder[0] > light, 'perfect impact power');
      p = reset();
      Duel.press();
      check(!Duel.defend({ x: 0, y: 40, hp: 1 }, null, 10), 'guard incorrectly covers back');
      danger(p, 23, 0.01, 14);
      tick(1);
      check(p.hp === 86 && p.block.blocks === 0, 'red seal bypass');
      p = reset();
      p.block.posture = 5;
      Duel.press();
      tick(16);
      check(
        !Duel.defend(jab(), null, 25) && p.block.broken > 1 && !p.block.opening && !p.block.held,
        'guard break',
      );
      Duel.press();
      check(!Duel.active(p), 'early restart');
      G.foes = [];
      tick(74);
      check(p.block.broken <= 0 && p.block.posture >= 37, 'guard recovery');
      p = reset();
      f = spawn('archer', { x: 0, y: -320 });
      launch({ x: 0, y: -44 }, PI / 2, 'arrow', 13, 280, 500, { evil: true, r: 6, owner: f });
      const arrow = G.shots[0];
      Duel.press();
      tick(8);
      check(
        p.hp === 100 && p.block.parries === 1 && arrow.returned && !arrow.evil && arrow.golden,
        'return arrow',
      );
      tick(24);
      check(f.hp < f.maxhp, 'reflection missed');
      p = reset();
      f = jab();
      tick(16);
      Duel.press();
      Duel.release();
      tick(20);
      check(p.block.parries === 1 && p.block.counters === 1, 'tap parry buffer');
      p = reset();
      Duel.press();
      doDash();
      check(!Duel.active(p), 'roll clears guard');
      p = reset();
      Duel.press();
      Martial.jump();
      check(!Duel.active(p), 'jump clears guard');
      p = reset();
      Duel.press();
      Quill.twirl();
      check(!Duel.active(p), 'twirl clears guard');
      home();
      Math.random = randomSeed(40);
      runAction('studio');
      runAction('practice');
      const g = G,
        b = g.p.block,
        forms = [];
      for (let i = 0; i < 2200 && b.counters < 8; i++) {
        const f = g.training.foe,
          a = f.art;
        if (!forms.includes(g.training.label)) forms.push(g.training.label);
        const incoming = g.shots.some((s) => s.evil && dist(s, g.p) < 61);
        if (!b.held && !b.brace && ((a && !a.sent && a.wind - a.t < 0.139) || incoming)) Duel.press();
        if (b.held && b.opening > 0 && b.flash < 0.31) Duel.release();
        tick(1);
        check(g.p.hp === 100 && playing(), 'sparring error ' + forms.at(-1));
        if (i % 30 === 0) {
          updateHUD();
          playFrame();
        }
      }
      check(b.parries === 8 && b.counters === 8 && forms.length === 8, 'practice cycle ' + forms);
      check(!g.buddy.attacks && g.level === 1, 'unexpected interruption');
      check(!Ink3.gl.getError(), 'WebGL error');
      window.runTicks = tick;
      window.startGuardTest = () => {
        reset();
        jab();
        tick(16);
        updateHUD();
        playFrame();
      };
      window.startGuardTest();
      return { chip, light, views, forms, perfect: b.parries, counters: b.counters };
    });
    console.log(JSON.stringify(stats));
    await page.keyboard.press('q');
    assert.equal(await page.evaluate(() => G.lock === G.foes[0]), true);
    await page.keyboard.down('l');
    await page.evaluate(() => runTicks(11));
    await page.keyboard.up('l');
    assert.equal(await page.evaluate(() => G.p.tech?.kind), 'riposte');
    await page.keyboard.press('v');
    await page.evaluate(() => runTicks(92));
    assert.equal(await page.evaluate(() => !G.fp && G.view === 0 && !G.lock), true);
    await page.keyboard.press('v');
    await page.evaluate(() => runTicks(92));
    assert.equal(await page.evaluate(() => G.fp && G.view === 1), true);
    const client = await page.context().newCDPSession(page);
    for (const [width, height] of [
      [390, 844],
      [844, 390],
    ]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => {
        window.dispatchEvent(new Event('resize'));
        startGuardTest();
      });
      const box = await page.locator('[data-act="block"]').boundingBox();
      const x = box.x + box.width / 2,
        y = box.y + box.height / 2;
      assert.ok(x < width && x > 0 && y > 0 && y < height);
      await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      assert.equal(await page.evaluate(() => G.p.block.held), true);
      await page.evaluate(() => {
        runTicks(11);
        updateHUD();
        playFrame();
      });
      await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      assert.equal(await page.evaluate(() => G.p.tech?.kind), 'riposte');
      assert.equal(await page.evaluate(() => G.p.block.held), false);
    }
    await page.evaluate(() => {
      home();
      runAction('studio');
      runAction('practice');
    });
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(() => panel), 'studio');
    assert.deepEqual(errors, []);
    console.log('Keyboard, projection, touch hold/release in both orientations, exit and WebGL passed');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
