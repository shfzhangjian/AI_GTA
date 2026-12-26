const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const { pathToFileURL } = require('node:url'),
  fs = require('node:fs');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 1200 } });
    const c = await page.context().newCDPSession(page);
    await page.goto(pathToFileURL('机关武者-动作对比.html').href + '?capture=1');
    await page.addStyleTag({
      content:
        'header,footer,.half,#angles,#badge,.tools{display:none!important}body{grid-template-rows:100vh}main{height:100vh}',
    });
    fs.mkdirSync('work/turn', { recursive: true });
    for (let i = 0; i < 240; i++) {
      await page.evaluate((i) => {
        const theta = (i / 240) * Math.PI * 2;
        lab.frame(1.53 - 0.25 * Math.cos(theta * 2), {
          mode: 1,
          camera: 'turn',
          spin: Math.PI / 2 - theta,
          zoom: 1.035,
          fx: false,
        });
      }, i);
      const r = await c.send('Page.captureScreenshot', {
        format: 'jpeg',
        quality: 97,
        optimizeForSpeed: true,
      });
      fs.writeFileSync(
        'work/turn/frame_' + String(i).padStart(4, '0') + '.jpg',
        Buffer.from(r.data, 'base64'),
      );
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
