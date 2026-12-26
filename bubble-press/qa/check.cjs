// Run from the game directory with node qa/check.cjs [path-or-url].
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const target = process.argv[2] || path.join(__dirname, '..', 'index.html');
const url = /^(file|https?):/i.test(target) ? target : pathToFileURL(path.resolve(target)).href;

async function test(browser, width, height, mobile) {
  const page = await browser.newPage({
    viewport: { width, height }, isMobile: mobile, hasTouch: mobile,
    deviceScaleFactor: mobile ? 2 : 1, locale: 'zh-CN',
  });
  page.setDefaultTimeout(5000);
  const errors = [];
  const report = message => {
    errors.push(message);
    console.error(width, message);
  };
  page.on('pageerror', error => report(error.stack || error.message));
  page.on('console', message => {
    if (message.type() === 'error') report(message.text());
  });

  const canvas = page.locator('canvas#wrap');
  const click = selector => mobile ? page.tap(selector) : page.click(selector);
  const read = async selector => Number((await page.locator(selector).textContent()).trim());
  const count = () => read('#count');
  const total = () => read('#total');
  const expectCount = async n => {
    try {
      await page.waitForFunction(value => Number(document.querySelector('#count').textContent) === value, n);
    } catch (error) {
      assert.equal(await count(), n, 'unexpected number of popped bubbles');
      throw error;
    }
  };
  async function grid() {
    // Let the sheet finish its entrance before measuring client coordinates.
    await canvas.click({ trial: true });
    const { x, y, width: w, height: h } = await canvas.boundingBox();
    const cols = Number(await canvas.getAttribute('data-cols'));
    const rows = Number(await canvas.getAttribute('data-rows'));
    assert.ok(cols >= 2 && rows >= 2, 'invalid sheet dimensions');
    const centers = Array.from({ length: rows }, (_, r) =>
      Array.from({ length: cols - r % 2 }, (_, c) => ({
        x: x + w * (c + 0.66 + (r % 2) / 2) / (cols + 0.32),
        y: y + h * (r + 0.66) / (rows + 0.32),
      })));
    assert.equal(centers.flat().length, await total(), 'staggered grid does not match displayed total');
    return centers;
  }
  const tap = ({ x, y }) => mobile ? page.touchscreen.tap(x, y) : page.mouse.click(x, y);
  const cdp = mobile ? await page.context().newCDPSession(page) : null;
  const touch = (type, points) => cdp.send('Input.dispatchTouchEvent', {
    type, touchPoints: points.map(({ x, y }, id) => ({ x, y, id, force: 0.5 })),
  });
  async function press(...points) {
    if (mobile) return touch('touchStart', points);
    await page.mouse.move(points[0].x, points[0].y);
    await page.mouse.down();
  }
  const release = () => mobile ? touch('touchEnd', []) : page.mouse.up();
  const fresh = async () => {
    await click('#refresh');
    await expectCount(0);
    return grid();
  };

  try {
    await page.goto(url, { waitUntil: 'load', timeout: 20000 });
    await page.waitForFunction(() => window.__ready === true, null, { timeout: 15000 });
    assert.ok(await page.evaluate(() =>
      document.documentElement.scrollWidth <= innerWidth + 1 &&
      document.documentElement.scrollHeight <= innerHeight + 1
    ), 'unexpected page overflow');
    for (const selector of ['#wrap', '#sound', '#refresh']) {
      const rect = await page.locator(selector).boundingBox();
      assert.ok(rect && rect.width && rect.height && rect.x >= -1 && rect.y >= -1 &&
        rect.x + rect.width <= width + 1 && rect.y + rect.height <= height + 1,
      selector + ' is hidden or clipped');
    }
    const medium = await total();
    assert.equal(await count(), 0);
    const first = await grid();
    await tap(first[0][0]);
    await expectCount(1);
    await tap(first[0][0]);
    await page.waitForTimeout(350);
    assert.equal(await count(), 1, 'same pocket popped twice');

    // A hold must pop without requiring a release. Exercise simultaneous fingers too.
    await press(...(mobile ? [first[0][1], first[1][0]] : [first[0][1]]));
    await expectCount(mobile ? 3 : 2);
    await release();
    const beforeColors = await count();
    for (const color of [1, 2, 0]) {
      await click('button[data-color="' + color + '"]');
      assert.equal(await count(), beforeColors, 'recoloring reset progress');
      assert.equal(await total(), medium);
    }
    const sound = page.locator('#sound');
    const original = await sound.getAttribute('aria-pressed');
    assert.ok(['true', 'false'].includes(original));
    for (const state of [String(original === 'false'), original]) {
      await click('#sound');
      assert.equal(await sound.getAttribute('aria-pressed'), state);
    }

    const [row] = await fresh();
    const start = row[0], end = row.at(-1);
    await press(start);
    const steps = row.length * 3;
    if (mobile) {
      for (let i = 1; i <= steps; ++i) {
        await touch('touchMove', [{ x: start.x + (end.x - start.x) * i / steps, y: start.y }]);
      }
    } else await page.mouse.move(end.x, end.y, { steps });
    await release();
    await expectCount(row.length);

    await fresh();
    await canvas.focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Space');
    await expectCount(1);
    await click('#size');
    await click('button[data-size="0"]');
    await expectCount(0);
    const small = await total();
    assert.ok(small > medium, 'small bubbles should increase the count');
    await click('#size');
    await click('button[data-size="2"]');
    const large = await total();
    assert.ok(large > 0 && large < medium, 'large bubbles should reduce the count');
    for (const point of (await grid()).flat()) await tap(point);
    await expectCount(large);
    const replacement = await fresh();
    assert.equal(await total(), large, 'refresh lost the selected size');
    await tap(replacement[0][0]);
    await expectCount(1);
    await click('#size');
    await click('button[data-size="1"]');
    await expectCount(0);
    assert.equal(await total(), medium);
    assert.deepEqual(errors, []);
    console.log('PASS', width, height, { small, medium, large, drag: row.length });
  } finally {
    await page.close();
  }
}

(async () => {
  const options = { args: ['--enable-unsafe-swiftshader'] };
  const browser = await chromium.launch(options).catch(() => chromium.launch({ ...options, channel: 'chrome' }));
  try {
    await test(browser, 1440, 900, false);
    await test(browser, 390, 844, true);
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
