import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const [w, h, name = 'test', filename = 'preview.html', stage] = process.argv.slice(2);
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--enable-webgl'],
});
try {
  const page = await browser.newPage({
    viewport: { width: Number(w) || 1440, height: Number(h) || 900 },
    deviceScaleFactor: 1,
  });
  page.on('pageerror', (e) => console.error(String(e), e.stack));
  page.on('console', (m) => console.log(m.text().slice(0, 1600)));
  await page.goto(pathToFileURL(path.resolve(filename)).href);
  await page.waitForFunction(() => !!window.ready, null, { timeout: 15000 });
  if (stage) await page.evaluate((i) => window.__play.start(+i), stage);
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'work/' + name + '.jpg', quality: 94 });
} finally {
  await browser.close();
}
