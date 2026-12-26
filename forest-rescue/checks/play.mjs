import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
const browser = await chromium.launch({
  headless: true,
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader', '--enable-webgl'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 180));
});
const snap = async (n) => {
  await page.screenshot({ path: 'work/' + n + '.jpg', quality: 94 });
};
const state = () =>
  page.evaluate(() => {
    let p = window.__play,
      g = p.state,
      a = g.car;
    return {
      stage: g.stage,
      t: +g.t.toFixed(2),
      phase: g.phase,
      paused: p.paused,
      carry: g.carry,
      dist: a.distance.toFixed(2),
      x: a.x.toFixed(2),
      z: a.z.toFixed(2),
      power: a.charge.toFixed(3),
      route: g.waypoints.length,
      ground: a.ground.grass,
    };
  });
async function waitPhase(phase, timeout = 8000) {
  await page.waitForFunction((p) => window.__play.state.phase === p, phase, { timeout });
}
async function driveTo(phase) {
  for (let k = 0; k < 135; k++) {
    const s = await state();
    if (s.phase === phase) return s;
    if (+s.power < 0.012) {
      await page.keyboard.down('Space');
      await page.waitForFunction(() => __play.state.car.charge > 0.97);
      await page.keyboard.up('Space');
    }
    await page.waitForTimeout(130);
  }
  throw Error('Timed out ' + phase);
}
try {
  await page.goto(pathToFileURL(path.resolve('preview.html')).href);
  await page.waitForFunction(() => !!window.ready);
  await page.waitForTimeout(580);
  console.log(await state());
  for (let n = 0; n < 3; n++) {
    await page.click('#target', { force: true });
    console.log('patient', await driveTo('loading'));
    await waitPhase('driving');
    await page.waitForTimeout(620);
    await snap('pickup' + n);
    await page.click('#target', { force: true });
    if (n === 0) {
      await page.waitForFunction(() => __play.state.car.x > 1.74);
      await snap('bridge');
    }
    console.log('clinic', await driveTo('delivering'));
    await page.waitForTimeout(1847);
    await snap('drop' + n);
    await waitPhase('done');
    await page.waitForTimeout(400);
    await snap('won' + n);
    if (n < 2) {
      await page.click('#continue');
      await page.waitForTimeout(740);
    }
  }
  assert.equal((await state()).stage, 2);
  assert.equal(errors.length, 0);
} finally {
  console.log('end state', await state(), errors);
  await browser.close();
}
