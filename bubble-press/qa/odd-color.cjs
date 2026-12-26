// node qa/odd-color.cjs [path-or-url] [--cpu] [--pixels]
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { chromium } = require('playwright');
const target = process.argv.slice(2).find(arg => !arg.startsWith('--')) || path.join(__dirname, '..', 'index.html');
const url = /^(file|https?):/i.test(target) ? new URL(target) : pathToFileURL(path.resolve(target));
url.searchParams.set('qa', '');

async function test(browser, mobile) {
  const viewport = mobile ? {width: 390, height: 844} : {width: 1440, height: 900};
  const page = await browser.newPage({viewport, isMobile: mobile, hasTouch: mobile, locale: 'zh-CN'});
  page.setDefaultTimeout(5000);
  const errors = [];
  const report = message => { errors.push(message); console.error(message); };
  page.on('pageerror', e => report(e.stack || e.message));
  page.on('console', msg => { if (msg.type() === 'error') report(msg.text()); });
  const canvas = page.locator('#wrap'), complete = page.locator('#complete');
  const button = selector => mobile ? page.tap(selector) : page.click(selector);
  const submode = variant => 'button[data-odd="' + variant + '"]';
  const read = () => page.evaluate(() => ({
    level: +document.querySelector('#count').textContent,
    total: +document.querySelector('#total').textContent,
    cells: JSON.parse(document.querySelector('#wrap').dataset.pockets),
  }));
  const goal = state => state.cells.find(c => c.goal);
  const point = (box, c) => ({x: box.x + c.x * box.width, y: box.y + c.y * box.height});
  async function tap(c) {
    const {x, y} = point(await canvas.boundingBox(), c);
    if (mobile) await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
  }
  async function dragAcross(state) {
    const box = await canvas.boundingBox(), end = point(box, goal(state));
    const d = p => Math.hypot(p.x - end.x, p.y - end.y);
    const start = state.cells.filter(c => !c.goal).map(c => point(box, c)).sort((a, b) => d(a) - d(b))[0];
    // Cross the target center and release inside its rim.
    const points = Array.from({length: 11}, (_, i) => ({
      x: start.x + (end.x - start.x) * i / 8,
      y: start.y + (end.y - start.y) * i / 8,
    }));
    if (mobile) {
      const cdp = await page.context().newCDPSession(page);
      const touch = (type, p) => cdp.send('Input.dispatchTouchEvent', {
        type, touchPoints: p ? [{...p, id: 1, force: .5}] : [],
      });
      await touch('touchStart', points[0]);
      for (const p of points.slice(1)) await touch('touchMove', p);
      await touch('touchEnd');
      await cdp.detach();
    } else {
      await page.mouse.move(start.x, start.y);
      await page.mouse.down();
      for (const p of points.slice(1)) await page.mouse.move(p.x, p.y);
      await page.mouse.up();
    }
  }
  async function round(n, variant = 'color') {
    await page.waitForFunction(level => +document.querySelector('#count').textContent === level, n);
    await canvas.click({trial: true});
    const s = await read();
    assert.equal(s.level, n);
    assert.equal(s.total, 10);
    assert.ok(await complete.isHidden(), 'stale completion banner on level ' + n);
    assert.ok(s.cells.length >= 3 && s.cells.every(c => !c.broken && c.x > 0 && c.x < 1 && c.y > 0 && c.y < 1));
    assert.equal(s.cells.filter(c => c.goal).length, 1, 'expected a unique target');
    if (variant === 'shape') {
      const others = new Set(s.cells.filter(c => !c.goal).map(c => c.kind));
      assert.equal(others.size, 1);
      assert.ok(!others.has(goal(s).kind), 'shape mode did not resume');
    } else {
      assert.ok(s.cells.every(c => c.kind === 0), 'non-circular pocket in color mode');
      assert.ok(s.cells.every(c => c.goal ? Number.isFinite(c.tint) && c.tint > 0 : c.tint === 0),
        'expected one tinted target, all other tints zero');
    }
    return s;
  }
  async function interrupt(selector) {
    const s = await round(1);
    await tap(goal(s));
    await page.waitForFunction(() => JSON.parse(document.querySelector('#wrap').dataset.pockets).some(c => c.broken));
    await button(selector);
    await page.waitForTimeout(1100);
  }
  // Optional, read-only diagnostic of the composited pixels in both renderers.
  // Sample the center of each dome to avoid comparing the bright specular rim.
  async function pixelReport(s) {
    if (!mobile) await page.mouse.move(1, 1);
    await page.waitForTimeout(330);
    const png = await canvas.screenshot({scale: 'css'});
    const result = await page.evaluate(async ({src, cells}) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const w = img.width, h = img.height;
      const context = new OffscreenCanvas(w, h).getContext('2d');
      context.drawImage(img, 0, 0);
      const data = context.getImageData(0, 0, w, h).data;
      const spacing = Math.min(...cells.slice(1).map(c => Math.hypot((c.x-cells[0].x)*w, (c.y-cells[0].y)*h)));
      const r = Math.max(2, Math.floor(spacing * .15));
      const sample = c => {
        const rgb = [0, 0, 0];
        let count = 0;
        for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
          if (x*x+y*y > r*r) continue;
          const index = 4 * ((Math.floor(c.y*h) + y) * w + Math.floor(c.x*w) + x);
          for (let channel = 0; channel < 3; channel++) rgb[channel] += data[index+channel];
          count++;
        }
        return rgb.map(value => value / count);
      };
      const others = cells.filter(c => !c.goal).map(sample);
      const center = [0, 1, 2].map(i => others.reduce((sum, rgb) => sum + rgb[i], 0) / others.length);
      const diff = rgb => Math.hypot(...rgb.map((v, i) => v - center[i]));
      const luminance = others.map(([r, g, b]) => .2126*r + .7152*g + .0722*b);
      return {
        targetRGBDistance: +diff(sample(cells.find(c => c.goal))).toFixed(2),
        maxOtherRGBDistance: +Math.max(...others.map(diff)).toFixed(2),
        otherBrightnessRange: +(Math.max(...luminance) - Math.min(...luminance)).toFixed(2),
      };
    }, {src: 'data:image/png;base64,' + png.toString('base64'), cells: s.cells});
    console.log('Pixels', viewport.width, s.level, result);
  }
  try {
    await page.goto(url.href, {waitUntil: 'load', timeout: 20000});
    await page.waitForFunction(() => window.__ready === true, null, {timeout: 15000});
    await button('button[data-mode="odd"]');
    await tap(goal(await round(1, 'shape')));
    await round(2, 'shape');
    await button(submode('color'));
    const tints = [];
    for (let n = 1; n <= 10; ++n) {
      const s = await round(n);
      const tint = goal(s).tint;
      assert.ok(tint < (tints.at(-1) ?? Infinity), 'tint must decrease at level ' + n);
      tints.push(tint);
      if (n === 1 || n === 10) {
        await tap(s.cells.find(c => !c.goal));
        await page.waitForTimeout(950);
        assert.deepEqual(await read(), s, 'wrong pocket changed the sheet');
        await dragAcross(s);
        await page.waitForTimeout(1000);
        assert.deepEqual(await read(), s, 'drag through the target counted as a hit');
        assert.ok(await complete.isHidden());
      }
      if (n === 4) {
        const palette = 'button[data-color="1"]';
        await button(palette);
        assert.equal(await page.locator(palette).getAttribute('aria-pressed'), 'true');
        assert.deepEqual(await read(), s, 'changing the palette moved the target or reset progress');
      }
      if (process.argv.includes('--pixels')) await pixelReport(s);
      await tap(goal(s));
    }
    await complete.waitFor({state: 'visible'});
    assert.equal((await read()).level, 10);
    await button('#refresh');
    await interrupt('#refresh');
    await interrupt(submode('shape'));
    await round(1, 'shape');
    await button(submode('color'));
    await tap(goal(await round(1)));
    await round(2);
    await button(submode('shape'));
    await round(1, 'shape');
    await button(submode('color'));
    await interrupt('button[data-mode="free"]');
    const free = await read();
    assert.equal(free.level, 0, 'stale odd-mode timer advanced after mode change');
    assert.ok(await complete.isHidden());
    await tap(free.cells[0]);
    await page.waitForTimeout(400);
    assert.equal((await read()).level, 1, 'free play failed after leaving color mode');
    assert.deepEqual(errors, []);
    console.log('PASS odd-color', viewport.width, 'tints', tints.join(', '));
  } finally {
    await page.close();
  }
}

(async () => {
  const options = {args: [process.argv.includes('--cpu') ? '--disable-webgl' : '--enable-unsafe-swiftshader']};
  const browser = await chromium.launch(options).catch(() => chromium.launch({...options, channel: 'chrome'}));
  try {
    for (const mobile of [false, true]) await test(browser, mobile);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
