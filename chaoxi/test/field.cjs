// Exercise the packaged game, including simultaneous aim and fire, without a test-only game API.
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
  try {
    const p = await browser.newPage({ viewport: { width: 1280, height: 800 } }),
      errors = [];
    p.setDefaultTimeout(30000);
    p.on('pageerror', (e) => {
      console.log(e);
      errors.push(e.message);
    });
    p.on('console', (e) => {
      if (e.type() === 'error' || e.text().includes('音频载入失败')) {
        console.log(e.text());
        errors.push(e.text());
      }
    });
    await p.addInitScript(() => {
      const original = AudioBufferSourceNode.prototype.start;
      window.cues = [];
      window.samples = [];
      AudioBufferSourceNode.prototype.start = function (...args) {
        if (this.buffer?.duration > 100) window.cues.push(args[1]);
        if (this.buffer?.duration > 15 && this.buffer.duration < 25)
          window.samples.push(args[1]);
        return original.apply(this, args);
      };
    });
    const click = async (sel) => p.locator(sel).first().click(),
      act = (a) => click('[data-act="' + a + '"]'),
      shot = (name) =>
        p.screenshot({ path: 'test/' + name + '.jpg', quality: 93 }),
      caption = async (text) =>
        p.waitForFunction(
          (t) => document.querySelector('#caption h3')?.textContent.includes(t),
          text,
        ),
      frames = (n) =>
        p.evaluate(
          (n) =>
            new Promise((resolve) => {
              let times = [],
                s = performance.now();
              function next() {
                let t = performance.now();
                times.push(t - s);
                s = t;
                if (--n) requestAnimationFrame(next);
                else resolve(times.map(Math.round));
              }
              requestAnimationFrame(next);
            }),
          n,
        );
    await p.context().setOffline(true);
    await p.goto(url);
    await act('setup');
    await click('[data-opt="fps"][data-value="true"]');
    await act('sceneModels');
    await caption('定远级铁甲舰');
    await click('[data-model="1"]');
    await caption('双联主炮');
    assert.match(await p.innerText('#caption'), /史料相关/);
    await frames(3);
    await shot('naval-archive');
    await p.keyboard.press('Escape');
    assert.equal(
      await p.locator('[data-opt="fps"][data-value="true"].active').count(),
      1,
    );
    await act('start');
    await act('skip');
    await p.waitForSelector('#hud.first:visible');
    await frames(3);
    await p.keyboard.down('q');
    await frames(18);
    await p.keyboard.down('Space');
    await p.waitForFunction(
      () =>
        window.samples.includes(4.985) &&
        document.querySelector('#health').textContent.includes('s'),
    );
    await p.keyboard.up('Space');
    await shot('broadside');
    await p.keyboard.up('q');
    await p.waitForFunction(() => window.samples.includes(13.98), null, {
      timeout: 6000,
    });
    await frames(6);
    await shot('splash');
    await p.keyboard.press('p');
    await act('sceneModels');
    await caption('定远级铁甲舰');
    await p.keyboard.press('Escape');
    await p.waitForSelector('[data-act=resume]');
    await act('leave');
    await act('atlas');
    await p.fill('#search', '四行仓库保卫战');
    await act('home');
    await act('setup');
    await act('sceneModels');
    await caption('四行仓库');
    await click('[data-model="1"]');
    await p.waitForSelector('#caption [data-motion="1"]');
    await click('[data-motion="1"]');
    await frames(3);
    await shot('field-archive');
    await click('[data-model="3"]');
    await caption('汉阳造');
    await frames(3);
    await shot('hanyang');
    await act('close');
    await act('start');
    await act('skip');
    await p.waitForSelector('#hud.first:visible');
    await p.mouse.move(634, 410);
    await p.mouse.down({ button: 'right' });
    await p.waitForSelector('#hud.sight');
    await frames(21);
    await shot('sight');
    await p.mouse.down();
    await p.waitForFunction(() =>
      document.querySelector('#health').textContent.includes('4 / 5'),
    );
    await p.mouse.up();
    await p.waitForSelector('#hud.sight');
    await p.mouse.up({ button: 'right' });
    await p.waitForSelector('#hud:not(.sight)');
    await p.keyboard.press('r');
    await p.waitForFunction(() =>
      document.querySelector('#health').textContent.includes('装填中'),
    );
    console.log('Reload frame intervals (ms)', await frames(6));
    await shot('loading');
    await p.waitForFunction(() =>
      document.querySelector('#health').textContent.includes('5 / 5'),
    );
    await p.keyboard.press('p');
    await act('leave');
    await act('atlas');
    await p.fill('#search', '南京总受降');
    await act('home');
    await act('setup');
    await act('sceneModels');
    await caption('沈秋禾');
    assert.match(await p.innerText('#caption'), /虚构人物/);
    await shot('archivist');
    const { samples, cues } = await p.evaluate(() => ({
      samples: window.samples,
      cues: window.cues,
    }));
    console.log('Music starts', cues, 'SFX starts', samples.slice(0, 22));
    assert.ok([0.07, 26.98, 53.97, 80.98].every((t) => cues.includes(t)));
    assert.ok([0.028, 3, 4.985, 13.98].every((t) => samples.includes(t)));
    assert.deepEqual(errors, []);
    console.log(
      'Contextual galleries, pause and restore, cannon splash, ADS, fire, reload and all music transitions passed offline',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
