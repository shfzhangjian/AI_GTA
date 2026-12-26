import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
});
const errors = [];
async function start(mobile = false) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 800 },
    hasTouch: mobile,
    isMobile: mobile,
  });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 150));
  });
  await page.goto(pathToFileURL(path.resolve('preview.html')).href);
  await page.waitForFunction(() => !!window.ready);
  await page.waitForTimeout(560);
  return page;
}
try {
  const page = await start();
  const wait = (condition) => page.waitForFunction(condition, null, { timeout: 5500 });
  const hold = async (code, until) => {
    await page.keyboard.down(code);
    try {
      await wait(until);
    } finally {
      await page.keyboard.up(code);
    }
  };
  await hold('a', () => __play.state.car.x < -4.31);
  await hold('ArrowUp', () => __play.state.carry);
  await wait(() => __play.state.phase === 'driving');
  await page.keyboard.press('Escape');
  assert.ok(await page.isVisible('#shade'));
  const frozen = await page.evaluate(() => __play.state.t);
  await page.waitForTimeout(240);
  assert.equal(await page.evaluate(() => __play.state.t), frozen);
  await page.screenshot({ path: 'work/paused.jpg', quality: 92 });
  await page.keyboard.press('Escape');
  await page.click('#audio');
  assert.equal(await page.locator('#audio').getAttribute('aria-label'), '开启声音');
  await page.keyboard.press('m');
  assert.equal(await page.locator('#audio').getAttribute('aria-label'), '关闭声音');
  await hold('Space', () => __play.state.car.charge > 0.995);
  await page.keyboard.down('s');
  await hold('d', () => __play.state.car.x < -1.54 && __play.state.car.z > 2);
  await page.keyboard.up('s');
  await hold('ArrowRight', () => __play.state.car.x > 0.73);
  await page.keyboard.down('w');
  await hold('d', () => __play.state.car.x > 3.35);
  await page.keyboard.up('w');
  await hold('ArrowRight', () => __play.state.phase === 'delivering');
  await wait(() => __play.state.phase === 'done');
  console.log('Keyboard, sound, winding, pause and delivery passed.');
  await page.close();
  const phone = await start(true);
  const client = await phone.context().newCDPSession(phone);
  const touch = (type, x, y) =>
    client.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await touch('touchStart', 250, 505);
  await touch('touchMove', 195, 495);
  await phone.waitForFunction(() => __play.state.car.distance > 1);
  await touch('touchEnd');
  const low = await phone.evaluate(() => __play.state.car.charge);
  assert.ok(low < 0.96);
  await touch('touchStart', 100, 796);
  await phone.waitForFunction(() => __play.state.car.charge > 0.995);
  await touch('touchEnd');
  await phone.tap('#pause-button');
  await phone.tap('#selector button:last-child');
  await phone.waitForFunction(() => __play.state.stage === 2 && __play.state.phase === 'driving');
  await phone.waitForTimeout(650);
  await phone.screenshot({ path: 'work/mobile3.jpg', quality: 95 });
  await phone.setViewportSize({ width: 844, height: 390 });
  await phone.waitForTimeout(750);
  await phone.screenshot({ path: 'work/landscape3.jpg', quality: 95 });
  await phone.tap('#pause-button');
  await phone.tap('#restart');
  await phone.waitForTimeout(800);
  assert.equal(await phone.evaluate(() => __play.state.car.distance), 0);
  console.log('Mobile drag, meter, restart and stage selection passed.');
  assert.deepEqual(errors, []);
} catch (err) {
  const page = browser.contexts().at(-1)?.pages()[0];
  if (page) {
    console.log(
      await page.evaluate(() => ({
        x: __play.state.car.x,
        z: __play.state.car.z,
        phase: __play.state.phase,
        power: __play.state.car.charge,
      })),
    );
    await page.screenshot({ path: 'work/inputError.jpg', quality: 94 });
  }
  throw err;
} finally {
  await browser.close();
}
