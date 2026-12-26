import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const home = new URL(process.argv[2] || 'http://127.0.0.1:8080/');
const game = new URL('forest-rescue/', home);
const errors = [];
const browser = await chromium.launch({
  headless: true,
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  reducedMotion: 'no-preference',
});
const label = home.hostname === '127.0.0.1' ? 'local' : 'published';
mkdirSync('work', { recursive: true });
page.on('pageerror', (e) => errors.push(e.message));
page.on('response', (r) => {
  if (r.status() >= 400 && r.url().includes('forest-rescue')) errors.push(r.status() + ' ' + r.url());
});
const shot = (name) => page.screenshot({ path: 'work/' + label + '-' + name + '.jpg', quality: 91 });
try {
  await page.goto(home.href, { waitUntil: 'domcontentloaded' });
  await page.locator('#rail [data-id="forest-rescue"]').click({ timeout: 15000 });
  await page.waitForSelector('#art img.live[src$="forest-rescue.webp"]');
  assert.equal(await page.textContent('#title'), '森林发条救援');
  assert.equal(await page.locator('#start').evaluate((a) => a.href), game.href);
  assert.match(await page.getAttribute('#video', 'href'), /forest-rescue\.mp4$/);
  await page.waitForTimeout(650);
  await shot('card');
  await page.waitForFunction(
    () => {
      const clip = document.querySelector('#footage video.visible');
      return (
        clip &&
        clip.loop &&
        clip.muted &&
        !clip.paused &&
        clip.currentTime > 0.3 &&
        clip.src.includes('forest-rescue.mp4')
      );
    },
    null,
    { timeout: 30000 },
  );
  console.log(
    'Card and video',
    await page.locator('#footage video').evaluate((v) => [v.duration, v.videoWidth, v.videoHeight]),
  );
  await page.click('#more');
  const download = page.waitForEvent('download', { timeout: 45000 });
  await page.locator('#info [download]').click();
  const zip = await download;
  assert.deepEqual(await readFile(await zip.path()), await readFile('ForestRescue.zip'));
  console.log('Offline zip matches');
  await page.click('#info .close');
  await page.click('#search');
  await page.fill('#query', '发条');
  await page.locator('#tiles .result[aria-label^="森林发条救援"]').click();
  await page.click('#start');
  await page.waitForSelector('#startup[hidden]', { state: 'attached', timeout: 35000 });
  assert.equal(await page.textContent('#location'), '苔藓小径');
  await shot('drive');
  await page.click('#target', { force: true });
  await page.waitForSelector('#target[title="送往医院"]', { timeout: 12000 });
  await page.click('#target', { force: true });
  await page.waitForSelector('#shade:not([hidden])', { timeout: 20000 });
  assert.equal(await page.textContent('#title'), '小兔已平安到达');
  console.log('Search, launch and rescue passed');
  for (const [level, name] of [
    [2, '雨滴溪湾'],
    [3, '琥珀山坡'],
  ]) {
    await page.goto(game.href + '?level=' + level, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#startup[hidden]', { state: 'attached', timeout: 35000 });
    assert.equal(await page.textContent('#location'), name);
    await shot('level' + level);
    console.log('Direct launch:', name);
  }
  assert.deepEqual(errors, []);
} finally {
  if (errors.length) console.error(errors);
  await browser.close();
}
