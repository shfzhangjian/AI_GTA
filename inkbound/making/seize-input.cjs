// Run "node build.mjs" first. Check mobile and desktop input followed by a
// two-client transfer over the real WebSocket. Only setup uses host access.
'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
async function offline(b) {
  for (const [width, height, paper, phone] of [
    [390, 844, true, true],
    [844, 390, false, true],
    [1366, 768, false, false],
  ]) {
    const p = await b.newPage({
      viewport: { width, height },
      hasTouch: phone,
      isMobile: phone,
      offline: true,
    });
    const errors = [];
    p.on('pageerror', (x) => errors.push(x.message));
    await p.addInitScript(() => (window.requestAnimationFrame = () => 1));
    await p.goto(pathToFileURL(resolve('白板幸存者.html')).href);
    await p.waitForFunction(() => ready, null, { polling: 20, timeout: 5000 });
    p.setDefaultTimeout(3000);
    await p.evaluate(() => {
      home();
      muted = true;
      Math.random = randomSeed(52);
      elapsed = lastFrame = 0;
    });
    if (phone) {
      await p.locator('button[data-act=studio]').first().tap();
      const entry = p.locator('[data-act=silk-duel]');
      const box = await entry.boundingBox();
      assert(box?.x >= 0 && box.x + box.width <= width, 'studio entry is clipped');
      await entry.tap();
    } else await p.keyboard.press('o');
    if (paper) await p.keyboard.press('t');
    assert(await p.evaluate(() => G.training?.silk && mode === 'play' && !panel));
    await p.evaluate(() => {
      window.go = (kind) => {
        for (let i = 0; i < 200; i++) {
          const f = G.training.foe;
          simulate(1 / 60);
          cameraMove(1 / 60);
          const s = G.p.silk;
          if (
            kind === 'ready'
              ? f.art && !f.art.sent && f.art.wind - f.art.t <= 0.245
              : kind === 'done'
                ? !!G.p.lastSeize && !G.p.silk
                : kind === 'loose'
                  ? s?.releasedPole && !s.taken
                  : s?.kind === kind && s.t > 0.08
          ) {
            playFrame();
            updateHUD();
            return s?.hits || 0;
          }
        }
        throw Error('Could not advance to ' + kind);
      };
    });
    const run = (kind) => p.evaluate((k) => go(k), kind);
    const input = (act, key) =>
      phone
        ? p
            .locator('[data-act=' + act + ']')
            .first()
            .tap()
        : p.keyboard.press(key);
    await run('ready');
    await input('mantle', 'i');
    await run('catch');

    await input('weapon', 'z');
    await run('loose');
    assert(await p.evaluate(() => G.training.foe.arm === 0 && !G.p.weapon && G.p.silk.motion.loose));
    await run('done');
    const state = await p.evaluate(() => [
      G.p.weapon,
      G.p.lastSeize.arm,
      G.training.foe.arm,
      document.querySelector('#gear [data-act=weapon] span').dataset.arm,
      Ink3.gl.getError(),
    ]);
    assert.deepEqual(state, [1, 1, 0, '1', 0]);
    assert.deepEqual(errors, []);
    console.log('Equipped on HUD', width, height, paper ? 'paper' : 'volume', phone ? 'touch' : 'keyboard');
    await p.close();
  }
}

const { createLAN } = require('../lan.cjs');

function isolatedRoom() {
  // Keep the test seam local and synchronous. Production LAN rooms never
  // expose a test endpoint, a simulation handle, or arbitrary state updates.
  const create = vm.createContext;
  let ctx;
  try {
    vm.createContext = (...args) => (ctx = create(...args));
    const room = createLAN(true);
    vm.runInContext('Math.random = randomSeed(12034)', ctx);
    return { room, run: (code) => vm.runInContext(code, ctx) };
  } finally {
    vm.createContext = create;
  }
}

(async () => {
  const { room, run } = isolatedRoom(),
    b = await chromium.launch({ channel: 'chrome' });
  const pages = [],
    errors = [];
  try {
    await offline(b);
    await new Promise((r) => room.server.listen(0, '127.0.0.1', r));
    for (const id of [1, 2]) {
      const p = await b.newPage({ viewport: { width: 920, height: 516 } });
      pages.push(p);
      p.on('pageerror', (e) => errors.push(e.message));
      p.setDefaultTimeout(6800);
      await p.addInitScript(() =>
        localStorage.setItem('inkboard-v1', JSON.stringify({ mute: true, view: true, weapon: 0 })),
      );
      await p.goto(room.urls()[0]);
      await p.click('[data-act=join]');
      await p.waitForFunction((i) => Net.active && Net.id === i, id, { polling: 18 });
      await p.evaluate(() => {
        window.obs = { stages: [], gap: 0, hits: 0, n: 0 };
        // Measure on the rendered frame, after network interpolation.
        // Wire values are rounded to .001 and can arrive between callbacks.
        const draw = Net.draw;
        Net.draw = function (...args) {
          draw(...args);
          const p = G.party?.find((x) => x.id === 1)?.p,
            s = p?.silk,
            f = G.foes.find((x) => x.snare || x.toss);
          if (f?.snare && s && p && s.kind !== 'parry') {
            const [a, b] = s.releasedPole
              ? Seize.ends(
                  Ink3.frame(Ink3.I, [p.x, p.form.z, p.y], Math.PI / 2 - p.heading, 0, 0, 1.08),
                  s.motion.transfer,
                )
              : Snared.shaft(f);
            const q = Clash.nearest(s.anchor, s.anchor, a, b);
            obs.gap = Math.max(q.gap, obs.gap);
            obs.n++;
          }
          const k = f?.toss ? (f.toss.landed ? 'land' : 'air') : s?.kind;
          if (k && obs.stages.at(-1) !== k) obs.stages.push(k);
          if (s) obs.hits = Math.max(s.hits, obs.hits);
          if (s?.motion?.loose) obs.loose = true;
          if (p?.lastSeize && !s) Net.draw = draw;
        };
      });
    }
    run(`(()=>{
  G.foes=[];G.spawn=Infinity;G.hazards=[];G.shots=[];G.props=[];
  for(const s of G.team){
   Object.assign(s.p,{x:s.id===1?0:180,y:s.id===1?0:120,aim:-PI/2,heading:-PI/2,inv:0,fire:20,tech:null,swing:0});
   s.buddy.fire=Infinity
  }
  const f=spawn('walker',{x:0,y:-69});
  Object.assign(f,{age:1,arm:1,combo:0,heading:PI/2,hp:550,maxhp:550,readCD:10,breath:.72});
 })()`);
    const p = pages[0];
    await p.waitForFunction(() => G.foes.some((f) => f.art && f.art.wind - f.art.t <= 0.35), null, {
      polling: 12,
    });
    await p.keyboard.press('i');
    await p.waitForFunction(() => G.p.silk?.kind === 'catch', null, { polling: 12 });
    await p.keyboard.press('z');
    for (const page of pages) {
      await page.waitForFunction(() => G.party[0].p.lastSeize && !G.party[0].p.silk);
      const o = await page.evaluate(() => ({
        ...obs,
        arm: G.party[0].p.weapon,
        foe: G.foes.find((f) => f.disarmed)?.arm,
        err: Ink3.gl.getError(),
      }));
      assert(o.n > 8 && o.loose && o.gap < 0.002 && o.arm === 1 && o.foe === 0 && !o.err, JSON.stringify(o));
      console.log('LAN', JSON.stringify(o));
    }
    assert.equal(await p.locator('#gear [data-act=weapon] span').getAttribute('data-arm'), '1');
    assert.deepEqual(errors, []);
  } catch (e) {
    console.error(errors, await Promise.all(pages.map((p) => p.evaluate(() => window.obs))));
    throw e;
  } finally {
    await b.close();
    room.stop();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
