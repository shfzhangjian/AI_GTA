// Adaptive duels, weapon geometry, stunts and four encounters in the release bundle.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const { resolve } = require('node:path'),
  { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const p = await browser.newPage({ offline: true, viewport: { width: 1250, height: 710 } });
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.addInitScript(() => {
      window.requestAnimationFrame = () => 1;
    });
    await p.goto(pathToFileURL(resolve('白板幸存者.html')).href);
    await p.waitForFunction(() => ready, null, { polling: 25 });
    await p.evaluate(() => {
      home();
      muted = true;
      $('#fade').style.display = 'none';
      runAction('studio');
    });
    for (let i = 0; i < 4; i++) {
      await p.click('[data-act=showarm][data-id="' + i + '"]');
      assert.equal(await p.evaluate(() => gallery.arm), i);
      await p.evaluate(() => {
        for (let j = 0; j < 12; j++) menuFrame(0.06);
      });
    }
    const result = await p.evaluate(() => {
      const check = (test, reason) => {
        if (!test) throw Error(reason);
      };
      const tick = () => {
        cameraMove(1 / 60);
        simulate(1 / 60);
      };
      const fights = [];
      let chains = 0,
        broken = 0;
      for (let i = 0; i < 4; i++) {
        Math.random = randomSeed(5);
        preferences.weapon = i;
        Duel.practice(true);
        const g = G,
          b = g.p.block;
        let links = 0;
        for (let k = 0; k < 60 * 26; k++) {
          const f = g.training.foe,
            a = f.art;
          if (k % 56 === 2 && !b.held) Fracture.strike();
          if (a && !a.sent && a.wind - a.t < 0.146 && !b.held && g.exchange.chains > 0) Duel.press();
          if (b.held && ((b.opening && b.flash < 0.31) || b.age > 0.31)) Duel.release();
          tick();
          if (g.p.tech?.link) links++;
          check(Number.isFinite(g.p.x) && Number.isFinite(f.x), 'Invalid contact');
          if (k % 37 === 0) playFrame();
        }
        const ex = g.exchange;
        fights.push({ weapon: Arms.names[i], ...ex, parries: b.parries, links });
        check(ex.blocks && ex.dodges && ex.counters && b.counters, 'Missing exchanges ' + i);
        if (i === 3) check(links, 'Missing second baton strike');
        chains += ex.chains;
        broken += ex.breaks;
      }
      check(chains && broken, 'No enemy chains or guard break');
      const heights = [];
      for (let id = 0; id < 4; id++) {
        preferences.weapon = id;
        Math.random = randomSeed(40);
        Duel.practice();
        const g = G,
          b = g.p.block,
          contacts = [];
        for (let i = 0; i < 2450 && b.counters < 8; i++) {
          const f = g.training.foe,
            a = f.art,
            incoming = g.shots.some((s) => s.evil && dist(s, g.p) < 61);
          if (!b.held && !b.brace && ((a && !a.sent && a.wind - a.t < 0.139) || incoming)) Duel.press();
          if (b.held && b.opening > 0 && b.flash < 0.31) Duel.release();
          const flag = a && !a.sent;
          tick();
          if (flag && a.sent) {
            if (a.touch) {
              const q = f.lastContact;
              check(Number.isFinite(q?.z), 'No contact position');
              contacts.push([a.kind, round(q.z)]);
            } else Duel.release();
          }
        }
        check(b.counters === 8 && b.parries === 8, Arms.names[id] + ' failed ' + JSON.stringify(contacts));
        heights.push(contacts);
      }
      for (let id = 1; id <= 3; id++)
        for (let i = 0; i <= 240; i++) {
          const ext = Arms.extension(i / 240);
          const h = Ink3.frame(Ink3.I, [0, 7 + 50 * ext, 0], i / 6, i / 9, i / 18, 1.08);
          const slide = id === 2 ? 41 * ext : 0;
          const f = Arms.mount(h, id, ext, slide);
          const hi = Ink3.pt(f, [0, Arms.reach(id, ext), 0]),
            lo = Ink3.pt(f, [0, -Arms.butt[id], 0]);
          check(min(hi[1], lo[1]) >= 2.89, 'Pole below floor');
          check(
            abs(hypot(...Ink3.D(hi, lo)) - (Arms.reach(id, ext) + Arms.butt[id]) * 1.08) < 1e-5,
            'Rod stretch',
          );
        }
      const stunts = [];
      for (let i = 0; i < 3; i++) {
        newGame(i);
        G.foes = [];
        G.spawn = 5;
        const b = G.buddy;
        Stunts.trigger();
        let curl = 0,
          turn = 0;
        for (let j = 0; j < 50; j++) {
          tick();
          turn = max(turn, b.pose.turn || 0);
          curl = max(curl, b.pose.curl || 0);
          if (j % 7 === 0) playFrame();
        }
        check(!b.roll && b.rollCD > 0 && turn > 6.23 && curl > 0.98, 'Missing pet roll');
        stunts.push([pets[i].name, Stunts.names[i], turn]);
      }
      let trials = [];
      for (let i = 0; i < 4; i++) {
        newGame(i % 3, false, i, true);
        const g = G,
          f = g.boss;
        check(f.variant === i && g.captured === 3, 'Boss');
        const hp = f.hp,
          seed = g.seed;
        Realms.change();
        check(g.realm === (i + 1) % 4 && g.boss === f && g.seed === seed, 'Scene continuity');
        Realms.change(i);
        g.view = 1;
        g.p.inv = 12;
        for (let j = 0; j < 125 && f.rite?.kind === 'enter'; j++) tick();
        check(!f.rite, 'Entry landed');
        hurtEnemy(f, hp * 0.55);
        check(f.enraged, 'Phase 2');
        for (let j = 0; j < 220; j++) {
          tick();
          if (j % 23 === 0) playFrame();
        }
        check(!Ink3.gl.getError() && Number.isFinite(f.x), 'WebGL');
        trials.push(Realms.bossName(f));
      }
      newGame(2, true);
      G.foes = [];
      G.spawn = 10;
      G.p.fire = 999;
      for (let i = 0; i < 4; i++) {
        Arms.equip(i);
        check(G.p.weapon === i, 'No equip');
        Fracture.strike();
        check(G.p.tech.kind === ['heavy', 'sweep', 'thrust', 'short'][i], 'Wrong attack');
        Arms.equip((i + 1) % 4);
        for (let j = 0; j < 60; j++) {
          tick();
          if (j % 13 === 0) playFrame();
        }
        check(G.p.weapon === (i + 1) % 4, 'Queued equip');
      }
      return { fights, heights, stunts, trials };
    });
    console.log(JSON.stringify(result, null, 2));
    assert.deepEqual(errors, []);
    console.log(
      'Weapon reach, combos, guard heights, floor, paper, stunts, realms and phase transitions passed.',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
