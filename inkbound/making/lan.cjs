// Exercises the actual HTTP/WebSocket game with independent browser contexts,
// then drives the same simulation offline through revive and chapter changes.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const { createLAN, engine } = require('../lan.cjs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const fs = require('node:fs');
async function run() {
  const game = createLAN(true);
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    await new Promise((done) => game.server.listen(0, '127.0.0.1', done));
    const url = game.urls()[0];
    assert.equal((await fetch(new URL('/', url))).status, 404);
    const errors = [];
    const open = async (mobile = false) => {
      const page = await browser.newPage({
        viewport: mobile ? { width: 390, height: 844 } : { width: 1250, height: 710 },
        hasTouch: mobile,
        isMobile: mobile,
      });
      page.setDefaultTimeout(6500);
      page.on('pageerror', (e) => {
        if (errors.length < 2) console.log(e.stack.substring(0, 750));
        errors.push(e.message);
      });
      await page.addInitScript(() => localStorage.setItem('inkboard-v1', JSON.stringify({ mute: true })));
      await page.goto(url);
      await page.waitForSelector('[data-act=join]');
      return page;
    };
    const [a, b] = await Promise.all([open(), open()]);
    const wait = (p, fn) => p.waitForFunction(fn, null, { polling: 33 });
    const shot = (p, n) => p.screenshot({ path: 'making/checks/' + n + '.png' });
    await a.click('[data-act=netrealm][data-id="1"]');
    await a.click('[data-act=netpet][data-id="1"]');
    await a.waitForTimeout(300);
    await shot(a, 'lobby');
    await a.click('[data-act=join]');
    await wait(a, () => Net.active && G.party.length === 1);
    await b.click('[data-act=netpet][data-id="2"]');
    await b.click('[data-act=join]');
    await wait(b, () => Net.active && G.party.length === 2);
    await wait(a, () => G?.party.length === 2);
    const state = (p) =>
      p.evaluate(() => [G.seed, G.realm, G.props[9].x, G.seals[1].x, G.party.map((s) => [s.pet, s.id])]);
    const first = await state(a);
    assert.deepEqual(first, await state(b));
    assert.equal(first[1], 1);
    console.log('Independent worlds agree', first);
    await b.keyboard.press('4');
    await a.keyboard.press('3');
    await wait(a, () => G.p.weapon === 2 && G.party[1].p.weapon === 3);
    await wait(b, () => G.p.weapon === 3 && G.party[0].p.weapon === 2);
    assert.equal(await a.evaluate(() => G.party[1].p.cloak), false);
    await b.keyboard.press('y');
    await wait(a, () => G.party[1].p.cloak);
    await b.keyboard.press('i');
    await wait(a, () => G.party[1].p.mantle?.t > 0);
    await wait(b, () => !G.p.mantle && G.p.hemCD > 0);
    await a.keyboard.press('x');
    await wait(b, () => G.party[0].buddy.rollCD > 0);
    await b.keyboard.down('l');
    await wait(a, () => G.party[1].p.block.held);
    await b.keyboard.up('l');
    await wait(a, () => !G.party[1].p.block.held);
    await a.waitForTimeout(420);
    await shot(a, 'lanA');
    await b.keyboard.press('v');
    const initial = await a.evaluate(() => [G.party[1].p.x, G.party[1].p.y]);
    const steer = initial[0] < 0 ? 'a' : 'd';
    await b.keyboard.down(steer);
    await b.waitForTimeout(490);
    await b.keyboard.up(steer);
    await a.waitForFunction(([x, y]) => Math.hypot(G.party[1].p.x - x, G.party[1].p.y - y) > 45, initial, {
      polling: 30,
    });
    await a.keyboard.press('n');
    await wait(b, () => G.realm === 2);
    await b.waitForTimeout(1300);
    await shot(b, 'lanB');
    const [phone, desk] = await Promise.all([open(true), open()]);
    await phone.tap('[data-act=join]');
    await wait(phone, () => Net.active && G.party.length === 3);
    await desk.click('[data-act=join]');
    await wait(desk, () => Net.active && G.party.length === 4);
    await phone.tap('[data-act=weapon]');
    await phone.tap('[data-act=stunt]');
    await wait(a, () => G.party.length === 4 && G.party[2].p.weapon === 1 && G.party[2].buddy.rollCD > 0);
    await phone.tap('[data-act=mantle]');
    await wait(desk, () => G.party[2].p.mantle?.t > 0);
    console.log('Cloak toggle and keyboard / mobile hem attacks replicated.');
    const four = await state(a);
    assert.deepEqual(four, await state(desk));
    assert.deepEqual(four, await state(phone));
    await phone.waitForTimeout(550);
    await shot(a, 'lanFour');
    await shot(phone, 'lanPhone');
    await phone.close();
    await desk.close();
    await wait(a, () => G.party.length === 2);
    await a.keyboard.press('Escape');
    await a.waitForSelector('#addr');
    assert.equal(await a.inputValue('#addr'), url);
    await a.click('[data-act=disconnect]');
    await wait(b, () => G.party.length === 1 && G.party[0].id === 2);
    await b.keyboard.press('n');
    await wait(b, () => G.realm === 3);
    await a.click('[data-act=join]');
    await wait(a, () => Net.active && G?.realm === 3 && G.party.length === 2);
    await a.keyboard.press('m');
    await a.click('#chart', { position: { x: 83, y: 89 } });
    await wait(b, () => G.party.find((s) => s.id === 1).waypoint);
    await a.close();
    await b.close();
    const c = await open();
    await c.click('[data-act=netmode][data-id="1"]');
    await c.click('[data-act=netrealm][data-id="3"]');
    await c.click('[data-act=join]');
    await wait(c, () => Net.active && G.boss?.variant === 3 && G.trial);
    await c.keyboard.press('f');
    await c.keyboard.press('x');
    await c.waitForTimeout(2200);
    await shot(c, 'lanTrial');
    assert.deepEqual(errors, []);
    console.log(
      'Four Chrome clients including a mobile viewport: touch, invite, host handover, sync, pet, block, move, weapons, scene, map, rejoin, trial passed',
    );
  } finally {
    await browser.close();
    game.stop();
  }
}
function simulateRoom() {
  const { api, ctx } = engine(),
    run = (src) => vm.runInContext(src, ctx);
  for (let i = 0; i < 4; i++) assert.equal(api.join({ pet: i % 3, weapon: i, trial: true, realm: 1 }), i + 1);
  assert.equal(api.join({}), 0);
  run('G.team[1].p.hp=0;G.boss.cold=6');
  for (let frame = 0; frame < 110; frame++) api.step(1 / 60);
  assert(run('G.team[1].p.hp>0'));
  // Wait for the entrance protection and then decline the timed
  // execution. A normal hit after it expires must still win the round.
  for (let frame = 0; frame < 100 && run("G.boss.rite?.kind==='enter' || G.boss.ward>0"); frame++)
    api.step(1 / 60);
  run('G.boss.hp=2;G.boss.enraged=true;hurtEnemy(G.boss,50)');
  assert.equal(run('G.boss.crack'), 'execute');
  assert.equal(run('G.boss.hp'), 1);
  for (let frame = 0; frame < 540 && run('G.round') === 1; frame++) {
    api.step(1 / 60);
    if (run('G.round===1 && !G.won && G.boss && !Crown.protect(G.boss)')) run('hurtEnemy(G.boss,50)');
  }
  assert.equal(run('G.round'), 2);
  assert.equal(run('G.boss.variant'), 2);
  assert.deepEqual(
    JSON.parse(api.snapshot()).party.map((s) => s.p.weapon),
    [0, 1, 2, 3],
  );
  run('G.team.forEach(s=>s.p.hp=0)');
  api.step(1 / 60);
  assert(api.done());
  for (let i = 1; i <= 4; i++) api.leave(i);
  assert(api.empty());
  console.log('4-seat limit, revive, trial victory, next chapter, wipe and reset passed');
}
fs.mkdirSync('making/checks', { recursive: true });
simulateRoom();
run().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
