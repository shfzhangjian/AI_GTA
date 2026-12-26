// node qa/odd.cjs [path-or-url] [--cpu] [--shots]
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { chromium } = require('playwright');
const target = process.argv.slice(2).find(arg => !arg.startsWith('--')) || path.join(__dirname, '..', 'index.html');
const url = /^(file|https?):/i.test(target) ? new URL(target) : pathToFileURL(path.resolve(target));
url.searchParams.set('qa', '');

async function test(browser, mobile) {
  const viewport = mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 };
  const page = await browser.newPage({viewport, isMobile: mobile, hasTouch: mobile, locale: 'zh-CN'});
  page.setDefaultTimeout(5000);
  const errors = [];
  const report = message => { errors.push(message); console.error(message); };
  page.on('pageerror', e => report(e.stack || e.message));
  page.on('console', msg => { if (msg.type() === 'error') report(msg.text()); });
  const canvas = page.locator('#wrap'), complete = page.locator('#complete');
  const button = selector => mobile ? page.tap(selector) : page.click(selector);
  const read = () => page.evaluate(() => ({
    level: +document.querySelector('#count').textContent,
    total: +document.querySelector('#total').textContent,
    cells: JSON.parse(document.querySelector('#wrap').dataset.pockets),
  }));
  const goal = state => state.cells.find(c => c.goal);
  const point = (box, cell) => ({x: box.x + cell.x * box.width, y: box.y + cell.y * box.height});
  async function tap(cell) {
    const {x, y} = point(await canvas.boundingBox(), cell);
    if (mobile) await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
  }
  async function dragAcross(state) {
    const box = await canvas.boundingBox(), end = point(box, goal(state));
    const distance = p => Math.hypot(p.x - end.x, p.y - end.y);
    const start = state.cells.filter(c => !c.goal).map(c => point(box, c))
      .sort((a, b) => distance(a) - distance(b))[0];
    // Move through the exact center, then release just past it, still inside its rim.
    const path = Array.from({length: 11}, (_, i) => ({
      x: start.x + (end.x - start.x) * i / 8,
      y: start.y + (end.y - start.y) * i / 8,
    }));
    if (mobile) {
      const cdp = await page.context().newCDPSession(page);
      const touch = (type, pt) => cdp.send('Input.dispatchTouchEvent', {
        type, touchPoints: pt ? [{...pt, id: 1, force: .5}] : [],
      });
      await touch('touchStart', path[0]);
      for (const p of path.slice(1)) await touch('touchMove', p);
      await touch('touchEnd');
      await cdp.detach();
    } else {
      await page.mouse.move(start.x, start.y);
      await page.mouse.down();
      for (const {x, y} of path.slice(1)) await page.mouse.move(x, y);
      await page.mouse.up();
    }
  }
  async function round(n) {
    await page.waitForFunction(level => +document.querySelector('#count').textContent === level, n);
    // Wait for any incoming sheet animation to settle before aiming at a pocket.
    await canvas.click({trial: true});
    const s = await read();
    assert.equal(s.level, n);
    assert.equal(s.total, 10);
    assert.ok(await complete.isHidden(), 'premature completion on level ' + n);
    assert.ok(s.cells.length >= 3 && s.cells.every(c => !c.broken && c.x > 0 && c.x < 1 && c.y > 0 && c.y < 1));
    assert.equal(s.cells.filter(c => c.goal).length, 1, 'expected one target');
    const others = new Set(s.cells.filter(c => !c.goal).map(c => c.kind));
    assert.equal(others.size, 1, 'distractors must share one shape');
    assert.ok(!others.has(goal(s).kind), 'target must have a different shape');
    return s;
  }
  async function interrupt(selector) {
    const s = await round(1);
    await tap(goal(s));
    await page.waitForFunction(() => JSON.parse(document.querySelector('#wrap').dataset.pockets).some(c => c.broken));
    await button(selector);
    await page.waitForTimeout(1100);
  }

  try {
    await page.goto(url.href, {waitUntil: 'load', timeout: 20000});
    await page.waitForFunction(() => window.__ready === true, null, {timeout: 15000});
    await button('button[data-mode="odd"]');
    const sizes = [];
    for (let n = 1; n <= 10; ++n) {
      const s = await round(n);
      if(process.argv.includes('--shots') && [1,6,10].includes(n)){
        await page.waitForTimeout(320);
        await page.screenshot({path: path.join(__dirname,viewport.width+'-odd-'+n+'.png')});
      }
      assert.ok(s.cells.length >= (sizes.at(-1) || 0), 'fewer bubbles on level ' + n);
      sizes.push(s.cells.length);
      if (n === 1 || n === 10) {
        await tap(s.cells.find(c => !c.goal));
        await page.waitForTimeout(900);
        assert.deepEqual(await read(), s, 'wrong choice changed the sheet');
        await dragAcross(s);
        await page.waitForTimeout(1000);
        assert.deepEqual(await read(), s, 'dragging through the target counted as a hit');
        assert.ok(await complete.isHidden());
      }
      if (n === 3 || n === 9) {
        const color = n === 3 ? 1 : 2;
        await button('button[data-color="' + color + '"]');
        assert.equal(await page.locator('button[data-color="' + color + '"]').getAttribute('aria-pressed'), 'true');
        assert.deepEqual(await read(), s, 'color change reset the level or shuffled shapes');
      }
      await tap(goal(s));
    }
    await complete.waitFor({state: 'visible'});
    assert.equal((await read()).level, 10);
    await button('#refresh');
    await interrupt('#refresh');
    await interrupt('button[data-mode="free"]');
    const free = await read();
    assert.equal(free.level, 0, 'stale odd-mode timer advanced after exit');
    assert.ok(await complete.isHidden());
    await tap(free.cells[0]);
    await page.waitForTimeout(400);
    assert.equal((await read()).level, 1, 'free mode unavailable after exit');
    await button('button[data-mode="odd"]');
    await round(1);
    assert.deepEqual(errors, []);
    console.log('PASS odd', viewport.width, '10 levels, pocket counts', sizes.join(', '));
  } finally {
    await page.close();
  }
}

(async () => {
  const options = {args: [process.argv.includes('--cpu')?'--disable-webgl':'--enable-unsafe-swiftshader']};
  const browser = await chromium.launch(options).catch(() => chromium.launch({...options, channel: 'chrome'}));
  try {
    for (const mobile of [false, true]) await test(browser, mobile);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
