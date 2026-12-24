// Test the control pathway through HTTP and WebSockets, including a mobile seat.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const { createLAN } = require('../lan.cjs');
const assert = require('node:assert/strict');
(async () => {
  const room = createLAN(true),
    browser = await chromium.launch({ channel: 'chrome' });
  const errors = [];
  try {
    await new Promise((done) => room.server.listen(0, '127.0.0.1', done));
    const pages = [];
    const wait = (p, fn) => p.waitForFunction(fn, null, { polling: 20, timeout: 5500 });
    const check = async (p, k) => {
      await p.keyboard.press(k);
    };
    for (let i = 0; i < 4; i++) {
      const p = await browser.newPage({
        viewport: i === 1 ? { width: 393, height: 852 } : { width: 838, height: 483 },
        hasTouch: i === 1,
        isMobile: i === 1,
      });
      p.on('pageerror', (e) => errors.push(e.message));
      await p.addInitScript((n) => {
        localStorage.setItem('inkboard-v1', JSON.stringify({ mute: true, view: true, weapon: n }));
        window.seen = {};
        const visit = () => {
          if (typeof G !== 'undefined' && G?.party) {
            for (const seat of G.party) {
              const p = seat.p,
                a = p.acro;
              if (a && p.form) {
                const key = seat.id + '-' + a.kind + '-' + (a.pole ? 'pole' : 'arm');
                if (!seen[key]) seen[key] = { highest: 0, pressed: 0, counters: [] };
                const e = seen[key];
                e.highest = Math.max(e.highest, p.form.z);
                if (a.t > 0.26 && a.t < 0.4 && G.slow > 0) e.pressed++;
                if (a.counter && !e.counters.includes(a.counter)) e.counters.push(a.counter);
              }
            }
          }
          requestAnimationFrame(visit);
        };
        requestAnimationFrame(visit);
      }, i);
      await p.goto(room.urls()[0]);
      if (i === 1) await p.tap('[data-act=join]');
      else await p.click('[data-act=join]');
      await wait(p, () => Net.active);
      pages.push(p);
    }
    const [a, b, c, d] = pages;
    await wait(a, () => G.party?.length === 4);
    await check(b, '2');
    await wait(a, () => G.party[1].p.weapon === 1);
    const box = await b.locator('[data-act=block]').boundingBox();
    const client = await b.context().newCDPSession(b);
    const touch = (type, x, y) =>
      client.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }],
      });
    await touch('touchStart', box.x + box.width / 2, box.y + box.height / 2);
    await wait(a, () => Acro.helper(G)?.pid === 2);
    await check(a, 'j');
    await wait(b, () => G.p.acro?.kind === 'base');
    await check(a, 'f');
    await touch('touchEnd');
    await wait(a, () => seen['1-vault-pole']?.highest > 80);
    await wait(b, () => !G.p.acro && !G.p.block.held);
    await check(d, 'h');
    await wait(c, () => seen['4-flip-arm']);
    await check(d, 'k');
    await wait(a, () => !G.party[3].p.acro);
    for (const p of pages) {
      const out = await p.evaluate(() => seen);
      assert.ok(
        out['1-vault-pole'].highest > 80 && out['2-base-pole'].pressed > 0 && out['4-flip-arm'].highest > 66,
      );
      assert.ok(out['1-vault-pole'].counters.includes('cut'));
      console.log('Client', pages.indexOf(p) + 1, JSON.stringify(out));
    }
    assert.deepEqual(errors, []);
    console.log('Four clients saw the same plant, shared slow motion, cut and backflip. Touch release OK.');
  } finally {
    await browser.close();
    room.stop();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
