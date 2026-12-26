const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
const location = require('node:url').pathToFileURL(
  require('node:path').resolve('index.html'),
).href;
(async () => {
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH ||
      'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: [
      '--enable-unsafe-swiftshader',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
    ],
  });
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } }),
    errors = [];
  p.on('pageerror', (e) => {
    console.log(e.stack);
    errors.push(e.message);
  });
  p.on('console', (m) => {
    if (m.type() === 'error') {
      console.log(m.text());
      errors.push(m.text());
    }
  });
  p.setDefaultTimeout(26000);
  const click = async (sel) => p.locator(sel).first().click(),
    act = (a) => click('[data-act="' + a + '"]'),
    snap = async (name) => {
      await p.waitForTimeout(420);
      await p.screenshot({ path: 'test/' + name + '.jpg', quality: 90 });
    };
  try {
    await p.context().setOffline(true);
    await p.goto(location);
    await p.evaluate(() => document.fonts.ready);
    await snap('menu');
    assert.equal(await p.locator('h1').innerText(), '黄海海战');
    await act('models');
    await p.waitForSelector('#caption h3');
    await snap('exhibit');
    for (let i of [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 5]) {
      await click('[data-model="' + i + '"]');
      await p.waitForFunction(
        () =>
          document.querySelector('#caption h3').textContent ===
          document.querySelector('#catalog .chosen').textContent,
      );
    }
    await click('[data-motion="1"]');
    await snap('soldier');
    await click('[data-motion="2"]');
    await act('close');
    await act('next');
    assert.match(await p.locator('h1').innerText(), /鸭绿江/);
    await act('prev');
    await act('atlas');
    await snap('atlas');
    await p.fill('#search', '南京总受降');
    await snap('record');
    assert.equal(await p.locator('h1').innerText(), '南京总受降');
    await act('clear');
    await act('home');
    await click('#chapters [data-i="0"]');
    await act('setup');
    await snap('setup');
    await act('start');
    await p.waitForTimeout(1400);
    await snap('intro');
    await act('skip');
    await p.waitForSelector('#hud:visible');
    await snap('sea');
    await p.mouse.click(720, 553);
    await p.keyboard.press('v');
    await snap('gun');
    await p.keyboard.press('p');
    await act('leave');
    await act('atlas');
    await p.fill('#search', '四行仓库保卫战');
    await act('home');
    await snap('shanghai');
    await act('setup');
    await act('start');
    await act('skip');
    await p.waitForSelector('#hud:visible');
    await snap('town');
    await p.keyboard.press('v');
    await snap('rifle');
    await p.keyboard.press('p');
    await act('leave');
    await p.setViewportSize({ width: 1280, height: 720 });
    await snap('compact');
    await p.setViewportSize({ width: 390, height: 844 });
    await snap('phone');
    assert.deepEqual(errors, []);
    console.log(
      'Offline UI, geography, timeline, two scenes and camera switching passed',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
