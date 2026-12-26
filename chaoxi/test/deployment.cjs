const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
const url = require('node:url').pathToFileURL(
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
  const page = await browser.newPage({
      viewport: { width: 1366, height: 800 },
    }),
    errors = [];
  page.setDefaultTimeout(16000);
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.log(e.stack);
  });
  page.on('console', (e) => {
    if (e.type() === 'error' || e.text().includes('音频载入失败')) {
      errors.push(e.text());
      console.log(e.text().slice(0, 350));
    }
  });
  const click = async (sel) => page.locator(sel).first().click(),
    act = (k) => click('[data-act="' + k + '"]:visible'),
    key = (k) => page.keyboard.press(k),
    option = (k, x) => click('[data-opt="' + k + '"][data-value="' + x + '"]'),
    wait = (sel, t) =>
      page.waitForFunction(
        ([sel, t]) => document.querySelector(sel)?.textContent.includes(t),
        [sel, t],
      ),
    hud = (t) => wait('#issued', t),
    snap = async (n) => {
      await page.waitForTimeout(248);
      await page.screenshot({ path: 'test/' + n + '.jpg', quality: 91 });
    },
    select = async (name) => {
      await act('atlas');
      await page.fill('#search', name);
      await wait('h1', name);
      await act('home');
      await act('setup');
    },
    start = async () => {
      await act('start');
      await act('skip');
      await page.waitForSelector('#hud.first:visible');
    },
    leave = async () => {
      await key('p');
      await act('leave');
    },
    hold = async (k, t) => {
      await page.keyboard.down(k);
      await page.waitForTimeout(t);
      await page.keyboard.up(k);
    };
  try {
    await page.context().setOffline(true);
    await page.goto(url);
    await act('setup');
    await act('sceneModels');
    await click('[data-model="3"]');
    await click('[data-equip="cruiser"]');
    await start();
    await hud('巡洋舰主炮');
    await snap('cruiser');
    await key('f');
    await hud('驾驶席');
    await hold('w', 570);
    await hold('d', 610);
    await snap('bridge');
    assert.ok(!/^航向\s+000/.test(await page.innerText('#bearing')));
    await key('e');
    await hud('舰桥观察');
    await key('e');
    await hud('炮手席');
    await key('Space');
    await wait('#health', '装填中');
    await leave();
    console.log('Cruiser controls passed');
    await select('淞沪会战');
    await option('vehicle', 'hago');
    await snap('armory');
    await start();
    await hud('战车炮');
    await key('f');
    await hud('驾驶席');
    await hold('w', 500);
    await snap('tank-drive');
    await key('f');
    await hud('炮手席');
    await snap('tank-gun');
    await key('Space');
    await wait('#health', '装填中');
    await page.waitForTimeout(690);
    await key('e');
    await wait('#tip', '登车');
    await key('e');
    await hud('驾驶席');
    await leave();
    console.log('Tank enter and exit passed');
    await select('四行仓库保卫战');
    await option('role', 'japanese');
    await option('gun', 'zb26');
    await start();
    await hud('日军步兵');
    await hud('捷克式轻机枪');
    await snap('lightmg');
    await page.keyboard.down('q');
    await hold('Space', 571);
    await page.keyboard.up('q');
    let n = Number((await page.innerText('#health')).match(/弹药 (\d+)/)?.[1]);
    assert(n < 19 && n > 0, 'automatic fire ' + n);
    await key('r');
    await wait('#health', '装填中');
    await page.waitForTimeout(922);
    await snap('magazine');
    await key('p');
    await act('sceneModels');
    await click('[data-model="4"]');
    await click('[data-equip="arisaka"]');
    await hud('三八式步枪');
    await wait('#health', '5 / 5');
    await snap('arisaka');
    await leave();
    console.log(
      'Role, gun, sustained fire, magazine swap and live re-equip passed',
    );
    await select('南京总受降');
    await option('rule', 'practice');
    await start();
    await wait('#progress', '击倒木靶');
    await snap('range');
    await key('Space');
    await wait('#progress', '1 / 5');
    await leave();
    await select('平型关大捷');
    await option('vehicle', 'truck');
    await start();
    await hud('运输车');
    await snap('lorry');
    await key('e');
    await wait('#tip', '登车');
    await leave();
    assert.deepEqual(errors, []);
    console.log('Range, truck and deploy browser checks passed');
  } catch (e) {
    console.error(e);
    console.error(
      await page
        .locator('body')
        .innerText()
        .then((s) => s.slice(-410)),
    );
    await snap('test-failure');
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();
