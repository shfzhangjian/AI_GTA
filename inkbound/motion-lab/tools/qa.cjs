const { chromium } = require(process.env.PLAYWRIGHT || 'playwright'),
  { pathToFileURL } = require('node:url'),
  assert = require('node:assert/strict');
const file = pathToFileURL('机关武者-动作对比.html').href;
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }),
    errors = [];
  try {
    const p = await b.newPage({ viewport: { width: 1400, height: 830 }, offline: true });
    p.on('pageerror', (e) => {
      console.log(e.message.slice(0, 240));
      errors.push(e.message);
    });
    p.on('console', (m) => {
      if (m.type() === 'error') console.log(m.text().slice(0, 180));
    });
    p.on('request', (r) => {
      if (r.url().startsWith('http')) errors.push('external request');
    });
    p.setDefaultTimeout(12000);
    await p.goto(file + '?capture=1');
    console.log(await p.evaluate(() => [lab.counts, lab.stats.map((a) => a[1])]));
    for (const [t, mode, name, opts] of [
      [3.805, 1, 'start'],
      [2.109, 2, 'punch', { camera: 'side' }],
      [3.808, 2, 'compare', { inspect: true, analysis: true }],
      [1.68, 1, 'guard', { camera: 'film', inspect: false, analysis: false }],
      [0.48, 2, 'walk'],
      [3.9, 1, 'phone', { camera: 'side' }],
      [2.15, 2, 'phoneSplit'],
    ]) {
      if (name === 'phone') await p.setViewportSize({ width: 393, height: 852 });
      await p.evaluate(
        ([t, mode, o]) => {
          lab.frame(t, { mode, ...o });
        },
        [t, mode, opts],
      );
      await p.screenshot({ path: 'work/' + name + '.jpg', quality: 92 });
    }
    if (process.argv.includes('--shots')) return;
    await p.setViewportSize({ width: 1250, height: 720 });
    await p.goto(file);
    await p.click('#play');
    await p.click('[data-mode="2"]');
    await p.click('[data-clip="kick"]');
    await p.click('[data-speed=".25"]');
    await p.click('#audio');
    await p.click('#bones');
    await p.click('#analysis');
    await p.click('.event');
    await p.waitForFunction(() => document.querySelector('#right .stats').textContent.includes('冲量'));
    console.log(
      'touch',
      await p.evaluate(() => [
        document.querySelector('#audio').title,
        document.querySelector('#right .stats').innerText,
      ]),
    );
    await p.keyboard.press('ArrowRight');
    await p.keyboard.press('KeyB');
    await p.click('[data-camera="turn"]');
    await p.click('#reset');
    await p.click('#import');
    await p.click('.close');
    if (require('fs').existsSync('work/pose-qa/pan.mp4')) {
      await p.setInputFiles('#file', 'work/pose-qa/pan.mp4');
      await p.locator('[data-clip=video]').waitFor({ state: 'visible', timeout: 45000 });
      console.log('motion capture', await p.locator('#end').innerText());
      await p.click('[data-mode="2"]');
      await p.waitForTimeout(380);
      await p.screenshot({ path: 'work/video.jpg', quality: 93 });
      await p.click('[data-clip="all"]');
    }
    assert.deepEqual(errors, []);
    console.log('offline UI passed');
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
