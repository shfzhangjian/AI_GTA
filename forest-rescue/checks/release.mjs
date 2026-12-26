import { chromium } from 'playwright';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
mkdirSync('work', { recursive: true });
const browser = await chromium.launch({
  headless: true,
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader'],
});
const context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, offline: true });
const page = await context.newPage();
const faults = [],
  external = [];
page.on('pageerror', (e) => faults.push(e.message));
page.on('console', (m) => {
  if (m.type() === 'error') faults.push(m.text().slice(0, 160));
});
page.on('request', (r) => {
  if (/^https?:/i.test(r.url())) external.push(r.url());
});
try {
  await page.goto(pathToFileURL(path.resolve('森林发条救援.html')).href);
  await page.waitForSelector('#target', { state: 'visible', timeout: 12000 });
  await page.waitForTimeout(950);
  assert.equal(await page.evaluate(() => typeof window.__play), 'undefined');
  await page.screenshot({ path: '实机截图.jpg', quality: 96 });
  await page.click('#target', { force: true });
  await page.waitForSelector('#target[title="送往医院"]', { state: 'visible', timeout: 10000 });
  await page.click('#target', { force: true });
  await page.waitForSelector('#shade:not([hidden])', { timeout: 18000 });
  assert.equal(await page.textContent('#title'), '小兔已平安到达');
  await page.click('#continue');
  await page.waitForSelector('#startup[hidden]', { state: 'attached' });
  assert.equal(await page.textContent('#location'), '雨滴溪湾');
  await page.click('#pause-button');
  await page.click('#selector button:last-child');
  await page.waitForSelector('#startup[hidden]', { state: 'attached' });
  assert.equal(await page.textContent('#location'), '琥珀山坡');
  assert.deepEqual(faults, []);
  assert.deepEqual(external, []);
  console.log('Standalone release works offline. Loaded all three maps, no network requests.');
} finally {
  await browser.close();
}
