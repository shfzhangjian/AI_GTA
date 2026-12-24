// Run "node build.mjs" first. Two independent browser contexts send real key
// presses over the room's WebSocket. Only the encounter setup uses host access.
'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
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
    await new Promise((r) => room.server.listen(0, '127.0.0.1', r));
    for (const id of [1, 2]) {
      const p = await b.newPage({ viewport: { width: 920, height: 516 } });
      pages.push(p);
      p.on('pageerror', (e) => errors.push(e.message));
      p.setDefaultTimeout(6800);
      await p.addInitScript(() =>
        localStorage.setItem('inkboard-v1', JSON.stringify({ mute: true, view: true, weapon: 1 })),
      );
      await p.goto(room.urls()[0]);
      await p.click('[data-act=join]');
      await p.waitForFunction((i) => Net.active && Net.id === i, id, { polling: 18 });
      await p.evaluate(() => {
        window.obs = { stages: [], gap: 0, hits: 0, n: 0 };
        function sample() {
          const p = G.party?.find((x) => x.id === 1)?.p,
            s = p?.silk,
            f = G.foes.find((x) => x.snare || x.toss);
          if (f?.snare && s) {
            const [a, b] = Snared.shaft(f);
            const q = Clash.nearest(s.anchor, s.anchor, a, b);
            obs.gap = Math.max(q.gap, obs.gap);
            obs.n++;
          }
          const k = f?.toss ? (f.toss.landed ? 'land' : 'air') : s?.kind;
          if (k && obs.stages.at(-1) !== k) obs.stages.push(k);
          if (s) obs.hits = Math.max(s.hits, obs.hits);
          if (k !== 'land') requestAnimationFrame(sample);
        }
        requestAnimationFrame(sample);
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
    for (const [k, key] of [
      ['catch', 'l'],
      ['palm', 'k'],
      ['kick', 'f'],
    ]) {
      await p.waitForFunction((k) => G.p.silk?.kind === k, k, { polling: 12 });
      await p.keyboard.press(key);
    }
    await Promise.all(
      pages.map((p) => p.waitForFunction(() => obs.stages.includes('land'), null, { polling: 16 })),
    );
    for (const page of pages) {
      const o = await page.evaluate(() => obs);
      console.log(JSON.stringify(o));
      assert.equal(o.hits, 3);
      assert(o.n > 10 && o.gap < 0.001);
      assert.deepEqual(
        o.stages.filter((k) => k !== 'parry'),
        ['catch', 'palm', 'kick', 'weapon', 'throw', 'air', 'land'],
      );
    }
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
