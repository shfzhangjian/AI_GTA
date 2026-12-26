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
    args: ['--enable-unsafe-swiftshader'],
  });
  const p = await browser.newPage({ viewport: { width: 1152, height: 720 } }),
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
  p.setDefaultTimeout(20000);
  const act = (a) =>
      p
        .locator('[data-act="' + a + '"]:visible')
        .first()
        .click(),
    snap = async (name) => {
      await p.waitForTimeout(300);
      await p.screenshot({ path: 'test/' + name + '.jpg', quality: 90 });
    };
  try {
    await p.context().setOffline(true);
    await p.goto(location);
    const events = await p.evaluate(() =>
      [...CAMPAIGNS, ...SURRENDERS, ...MILESTONES].sort((a, b) =>
        a.date.localeCompare(b.date),
      ),
    );
    assert.equal(new Set(events.map((e) => e.id)).size, events.length);
    const count = await p.locator('#ticks i').count();
    assert.equal(count, events.length);
    await act('atlas');
    const verified = await p.evaluate(() => {
      let bad = [];
      for (
        let i = 0;
        i < document.querySelectorAll('#list button').length;
        i++
      ) {
        let b = document.querySelectorAll('#list button')[i];
        b.click();
        let e = [...CAMPAIGNS, ...SURRENDERS, ...MILESTONES].sort((a, b) =>
          a.date.localeCompare(b.date),
        )[+b.dataset.i];
        let pin = document.querySelector('#pin').getBoundingClientRect(),
          map = document.querySelector('#map').getBoundingClientRect();
        if (
          document.querySelector('h1').textContent !== e.title ||
          !document.querySelector('#brief p').textContent ||
          document.querySelector('#label').textContent !== e.title ||
          pin.left < map.left ||
          pin.right > map.right ||
          pin.top < map.top ||
          pin.bottom > map.bottom
        )
          bad.push(e.id);
      }
      return bad;
    });
    assert.deepEqual(verified, []);
    await act('home');
    const track = await p.locator('#track').boundingBox();
    await p.mouse.move(track.x + track.width * 0.35, track.y + 10);
    await p.mouse.down();
    await p.mouse.move(track.x + 0.1, track.y + 12, { steps: 4 });
    await p.mouse.up();
    assert.equal(await p.textContent('h1'), '黄海海战');
    await act('atlas');
    let map = await p.locator('#map').boundingBox(),
      scale = Math.min(map.width / 42, map.height / 35.5);
    let nj = events.find((e) => e.id === 'nj1945');
    await p.mouse.click(
      map.x + map.width / 2 + (nj.lng - 117) * scale * 0.847,
      map.y + map.height / 2 + (33 - nj.lat) * scale,
    );
    if (await p.locator('#dialog:visible').count())
      await p.locator('#dialog [data-i="' + events.indexOf(nj) + '"]').click();
    assert.equal(await p.textContent('h1'), '南京总受降');
    console.log(
      'Map coordinates, title and description passed for',
      count,
      'events. Drag, clustered map selection passed.',
    );
    await act('setup');
    await act('start');
    await act('skip');
    await p.waitForSelector('#hud:visible');
    await snap('gallery');
    await p.keyboard.press('v');
    await snap('gallery-fps');
    await p.keyboard.press('v');
    await p.waitForFunction(() =>
      document.querySelector('#view').innerText.includes('指挥'),
    );
    for (const [n, x, z] of [
      [1, -4, 16],
      [2, 3, -4],
      [3, -3, -23],
    ]) {
      await p.mouse.click(
        576 + x * 7.5,
        360 + (z * 7.5 * 110) / Math.hypot(110, 67),
      );
      if (n < 3)
        await p.waitForFunction(
          (n) =>
            document
              .querySelector('#progress')
              .textContent.includes(n + ' / 3'),
          n,
        );
      else await p.waitForSelector('#dialog:visible');
      console.log('Collected', n);
    }
    await snap('debrief');
    assert.match(await p.textContent('#dialog h2'), /记录完成/);
    await act('leave');
    await p.reload();
    await act('book');
    assert.match(await p.textContent('#dialog'), /南京总受降/);
    assert.deepEqual(errors, []);
    console.log(
      'Three archive stations, debrief and local persistence passed.',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
