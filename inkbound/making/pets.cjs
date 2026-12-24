const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const { resolve } = require('node:path'),
  { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({
      viewport: { width: 1230, height: 732 },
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
    const result = await page.evaluate(() => {
      muted = true;
      home();
      $('#fade').style.display = 'none';
      function check(ok, n) {
        if (!ok) throw Error(n);
      }
      function reset(id = 0, paper = false) {
        Math.random = randomSeed(212);
        preferences.view = false;
        newGame(id, paper);
        G.p.fire = 90;
        G.spawn = 90;
        G.foes = [];
        G.props = [];
        G.land = [];
        G.p.heading = G.p.aim = 0;
        G.buddy.fire = 90;
        return G;
      }
      function tick(n) {
        for (let j = 0; j < n; j++) simulate(1 / 60);
      }
      const pets = [];
      for (let id = 0; id < 3; id++) {
        function route(rotate) {
          const g = reset(id),
            b = g.buddy;
          let path = 0,
            pins = 0,
            minZ = Infinity,
            maxZ = 0,
            rest = 0;
          const visit = new Set();
          for (let i = 0; i < 540; i++) {
            const from = { x: b.x, y: b.y },
              feet = b.latches.map((f) => ({ ...f }));
            if (rotate) {
              g.fp = true;
              g.view = 1;
              g.yaw = i / 23;
            }
            tick(1);
            path += dist(from, b);
            minZ = min(b.z, minZ);
            maxZ = max(b.z, maxZ);
            rest = max(rest, b.pose.sit);
            visit.add(b.state);
            for (let j = 0; j < feet.length; j++)
              if (
                feet[j].u === 1 &&
                b.latches[j].u === 1 &&
                dist(from, b) > 0.33 &&
                dist(feet[j], b.latches[j]) < 0.00001
              )
                pins++;
            check(
              [b.x, b.y, b.h, b.z, b.pose.phase, b.pose.look].every(Number.isFinite),
              'invalid companion pose',
            );
          }
          check(path > 292 && hypot(g.p.x, g.p.y) === 0, 'pet did not roam');
          if (id === 2) check(minZ > 0 && maxZ - minZ > 18, 'bird levitation');
          else
            check(
              pins > 100 && b.footfalls > 35 && rest > 0.65,
              'paw contacts ' + [pins, b.footfalls, rest, path, ...visit].join(','),
            );
          return [b.x, b.y, b.h, path, pins, [...visit]];
        }
        const r = route(false),
          rotated = route(true);
        check(JSON.stringify(r) === JSON.stringify(rotated), 'camera moved companion');
        const g = reset(id),
          b = g.buddy;
        const foe = spawn('walker', { x: 190, y: 20 });
        foe.hp = foe.maxhp = 900;
        foe.speed = 0.01;
        b.fire = 0;
        let peak = 0,
          low = Infinity,
          high = 0,
          bank = 0,
          states = new Set();
        for (let i = 0; i < 151; i++) {
          tick(1);
          peak = max(peak, b.pose.strike);
          low = min(low, b.z);
          high = max(high, b.z);
          bank = max(bank, abs(b.pose.bank));
          states.add(b.state);
        }
        check(peak > 0.9 && b.attacks >= 2 && foe.hp < 900, 'no pet hit ' + id);
        check(states.has(['pounce', 'cast', 'dive'][id]), 'role mismatch');
        if (id === 0) check(high > 18 && low === 0, 'no pounce');
        if (id === 2) check(high - low > 20 && bank > 0.12, 'no diving');
        pets.push({ id, roam: round(r[3]), pins: r[4], attacks: b.attacks, actions: [...states] });
      }
      const styles = {};
      function scenario(kind, enemies, prepare = () => {}) {
        const g = reset(),
          p = g.p;
        for (const [d, h, type] of enemies) spawn(type || 'walker', at(p, h, d));
        prepare(g);
        p.fire = 0;
        tick(1);
        const a = p.tech;
        check(a?.kind === kind, 'expected ' + kind + ' got ' + a?.kind);
        tick(33);
        check(!panel, 'interruption');
        styles[kind] = a.hits.length;
      }
      scenario('push', [[42, 0]]);
      scenario('low', [
        [42, 0],
        [44, 0.94],
      ]);
      scenario('short', [[54, 0]], (g) => (g.p.autoLeg = 1));
      scenario('sweep', [
        [72, 0],
        [79, 0.7],
      ]);
      scenario('reverse', [[121, 2.83]]);
      scenario('thrust', [
        [146, 0],
        [236, 0.057],
      ]);
      scenario('rise', [[138, 0, 'runner']]);
      scenario('chop', [[177, 0]], (g) => (g.props = [{ x: 69, y: 0, hit: 0, r: 18, hp: 8, type: 0 }]));
      check(G.props[0].hp < 8, 'unbroken line prop');
      scenario('slash', [[213, 0]]);
      scenario('drop', [[112, 0]], () => Martial.jump());
      for (const k of Object.keys(styles)) check(styles[k] > 0, k + ' missed');
      check(styles.thrust >= 2 && styles.sweep >= 2, 'stroke coverage');
      const contact = [];
      for (const n of ['push', 'low', 'flying']) {
        const g = reset(),
          p = g.p;
        let near = spawn('walker', { x: 42, y: 0 });
        near.hp = 200;
        let flank = spawn('walker', at(p, 0.9, n === 'low' ? 44 : 184));
        flank.hp = 200;
        let back = spawn('walker', at(p, PI, 44));
        back.hp = 200;
        if (n === 'flying') {
          Martial.jump();
          tick(31);
        }
        Technique.kick();
        const a = p.tech;
        check(a.kind === n, 'kick choice');
        tick(27);
        check(a.hits.includes(near), 'missed ' + n);
        check(back.hp === 200, 'hit behind');
        check(flank.hp < 200 === (n === 'low'), 'sweep width');
        check(new Set(a.hits).size === a.hits.length, 'duplicate');
        check(g.hitStop === Technique.profiles[n][1], 'hit feedback');
        check(near.reaction?.kind === n, 'reaction not triggered');
        contact.push([n, a.hits.length, g.hitStop]);
        tick(45);
        check(p.form.z === 0 && !p.tech, 'land/recover');
      }
      reset();
      Technique.kick();
      tick(26);
      check(!G.hitStop && !G.fx.find((f) => f.type === 'accent'), 'miss hitstop');
      reset(0, true);
      const launched = spawn('walker', { x: 0, y: -45 });
      launched.hp = 200;
      Technique.kick();
      tick(15);
      check(launched.flying, 'no ring launch');
      tick(61);
      check(G.ringouts === 1 && G.kills === 1, 'kick ring out');
      for (const id of [0, 1, 2]) {
        const g = reset(id, id === 2);
        g.view = id === 1 ? 1 : 0;
        g.fp = id === 1;
        g.yaw = 0.32;
        if (g.paper) eye = Doodle.view(g);
        else frameCamera();
        const pt = at(g.p, g.fp ? g.yaw - 1.6 : 0.3, 174),
          screen = screenPoint(pt);
        const rect = world.getBoundingClientRect();
        const ev = (q) => ({
          clientX: rect.left + (q.x * rect.width) / W,
          clientY: rect.top + (q.y * rect.height) / H,
        });
        Companions.command(ev(screen));
        check(dist(g.buddy.order, pt) < 0.02, 'projection ' + id);
        tick(57);
        check(dist(g.buddy, pt) < 31, 'did not reach order ' + id);
        const f = spawn('walker', at(g.p, g.fp ? g.yaw - 1.66 : 0.31, 193));
        Companions.command(ev(screenPoint(f, 34)));
        check(g.buddy.order.target === f, 'lock failed');
        tick(1);
        check(g.buddy.foe === f, 'command ignored');
        Companions.command();
        check(g.buddy.order.recall, 'recall');
        tick(42);
        check(dist(g.p, g.buddy) < 158, 'late recall');
        playFrame();
        check(!panel && Ink3.gl.getError() === 0, 'graphics');
      }
      reset();
      playFrame();
      return { pets, styles, contact };
    });
    console.log(JSON.stringify(result, null, 2));
    await page.mouse.click(763, 452, { button: 'right' });
    assert(await page.evaluate(() => G.buddy.order && !G.buddy.order.recall));
    await page.keyboard.press('c');
    assert(await page.evaluate(() => G.buddy.order.recall));
    await page.keyboard.press('k');
    assert(await page.evaluate(() => G.p.tech?.kind === 'push'));
    const client = await page.context().newCDPSession(page);
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 544, y: 387 }] });
    await page.waitForTimeout(435);
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    assert(await page.evaluate(() => G.buddy.order && !G.buddy.order.recall && !G.p.pendingSmash));
    assert.deepEqual(errors, []);
    console.log('Right-click, long press, K and C passed.');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
