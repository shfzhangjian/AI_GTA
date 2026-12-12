import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import { strict as assert } from 'node:assert';
import { Run } from '../src/game.js';
const b = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--enable-webgl'],
});
const errors = [];
const url = pathToFileURL(process.cwd() + '/index.html').href;
const watch = (p) => {
  p.setDefaultTimeout(8000);
  p.on('pageerror', (e) => errors.push(String(e)));
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 800));
  });
  p.on('request', (r) => {
    if (r.url().startsWith('http')) errors.push('external request ' + r.url());
  });
};
const click = (p, act, id = '') =>
  p
    .locator('[data-action="' + act + '"]' + (id !== '' ? '[data-id="' + id + '"]' : ''))
    .filter({ visible: true })
    .first()
    .click();
const snap = (p, name) => p.screenshot({ path: 'preview/' + name + '.jpg', quality: 95 });
const start = async (p) => {
  await p.goto(url);
  await p.waitForSelector('#start');
};
try {
  const page = await b.newPage({ viewport: { width: 1440, height: 900 } });
  watch(page);
  await start(page);
  await page.waitForTimeout(410);
  await snap(page, 'Home');
  await click(page, 'pet');
  await page.waitForTimeout(500);
  await snap(page, 'Studio');
  await page.locator('#ears').press('ArrowRight');
  await click(page, 'animal', 1);
  await click(page, 'animal', 0);
  assert.equal(await page.locator('#ears').inputValue(), '101');
  await click(page, 'animal', 1);
  await page.locator('[data-key="cloth"][data-id="3"]').click();
  await click(page, 'saveLook');
  await click(page, 'settings');
  await click(page, 'test');
  await page.waitForTimeout(410);
  await click(page, 'test');
  await click(page, 'close');
  await click(page, 'music');
  await click(page, 'preview', 0);
  await page.waitForTimeout(900);
  await click(page, 'preview', 0);
  await click(page, 'selectMusic', 1);
  await click(page, 'theme');
  await click(page, 'selectTheme', 1);
  await click(page, 'start');
  await page.waitForFunction(() => document.querySelector('#points span').textContent !== '0');
  await page.waitForTimeout(370);
  await snap(page, 'Rainbow');
  await page.keyboard.press('KeyP');
  await page.waitForSelector('.pause-panel');
  await page.keyboard.press('Space');
  await page.waitForSelector('#pause');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Space');
  await page.waitForTimeout(320);
  await click(page, 'pause');
  await click(page, 'home');
  await page.reload();
  await page.waitForSelector('#start');
  assert.equal(await page.textContent('.choice.music strong'), '果冻派对');
  assert.equal(await page.textContent('.choice.pet strong'), '橘子喵');
  assert.equal(await page.textContent('.choice.theme strong'), '彩虹天路');
  await page.close();
  console.log('Live Web Audio playback, closet, controls, pause, settings and persistence OK');
  const mobile = await b.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  watch(mobile);
  await start(mobile);
  await mobile.waitForTimeout(390);
  await snap(mobile, 'Phone');
  await mobile.tap('#start');
  await mobile.tap('[data-action="right"]');
  await mobile.tap('[data-action="jump"]');
  await mobile.waitForTimeout(2400);
  await snap(mobile, 'PhoneRun');
  await mobile.tap('#pause');
  await mobile.tap('[data-action="home"]');
  await mobile.tap('[data-action="pet"]');
  await mobile.tap('[data-action="animal"][data-id="2"]');
  await mobile.tap('[data-action="saveLook"]');
  assert.equal(await mobile.textContent('.choice.pet strong'), '布丁熊');
  await mobile.close();
  console.log('Phone portrait and touch OK');
  // Offline clock injected into this isolated page only. Drive the game via
  // its actual keyboard listeners to check scoring and both boss sections.
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  watch(p);
  await p.addInitScript(() => {
    window.AudioContext = window.webkitAudioContext = undefined;
    window.virtualTime = 0;
    performance.now = () => virtualTime;
  });
  await start(p);
  const route = new Run(0, () => {});
  const commands = route.items
    .filter((v, i) => i && v.lane !== route.items[i - 1].lane)
    .map((e) => ({ at: e.beat - 0.16, action: e.lane }));
  for (const h of route.hazards) if (h.lane === null) commands.push({ at: h.beat - 0.75, action: 'Space' });
  commands.push({ at: 49.15, action: 'capture' }, { at: 144.1, action: 'end' });
  commands.sort((a, b) => a.at - b.at);
  const setTime = (ms) =>
    p.evaluate(
      (t) =>
        new Promise((done) => {
          virtualTime = t;
          requestAnimationFrame(() => done(true));
        }),
      ms,
    );
  await click(p, 'start');
  let lane = 0;
  for (const step of commands) {
    await setTime(((4 + step.at) / 1.8) * 1000);
    if (step.action === 'capture') {
      for (let i = 0; i < 19; i++) await setTime(((4 + step.at) / 1.8) * 1000 + i * 10);
      await snap(p, 'Boss');
    } else if (typeof step.action === 'number') {
      await p.keyboard.press(step.action > lane ? 'ArrowRight' : 'ArrowLeft');
      lane = step.action;
    } else if (step.action === 'Space') await p.keyboard.press('Space');
  }
  assert.equal(await p.textContent('#heading'), '完美冲线！');
  await p.waitForTimeout(300);
  assert.equal(await p.locator('.stats b').first().textContent(), '100%');
  await snap(p, 'Finish');
  await click(p, 'start');
  await setTime(180000);
  await p.waitForSelector('.result-panel');
  assert.equal(await p.textContent('#heading'), '再试一次吧');
  await click(p, 'home');
  const best = await p.textContent('#best');
  assert.notEqual(best, '0');
  await p.reload();
  await p.waitForSelector('#start');
  assert.equal(await p.textContent('#best'), best);
  console.log('Full keyboard run, score', best, 'restart, idle failure, records OK');
  assert.deepEqual(errors, []);
} finally {
  if (errors.length) console.error(errors);
  await b.close();
}
