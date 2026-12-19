import { chromium } from 'playwright'
import path from 'node:path'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--ignore-gpu-blocklist', '--enable-webgl', '--no-first-run'],
})
const page = await browser.newPage({ viewport: { width: 1512, height: 930 } })
page.on('console', (m) => {
  if (m.type() !== 'debug') console.log(m.type(), m.text().slice(0, 2000))
})
page.on('pageerror', (e) => console.log('Page error', e.stack))
const snap = async (name) => {
  await page.waitForTimeout(400)
  await page.screenshot({ path: '/tmp/game' + name + '.jpg', quality: 90 })
}
try {
  await page.goto(process.argv[2] ? 'file://' + path.resolve('dist/index.html') : 'http://127.0.0.1:5198/')
  await page.waitForSelector('#boot[hidden]', { state: 'attached', timeout: 16000 })
  await snap('1')
  console.log(await page.evaluate(() => window.matchApp?.view.renderer.info.render))
  await page.keyboard.press('2')
  await snap('2')
  await page.keyboard.press('3')
  await snap('3')
  await page.keyboard.press('Shift+Tab')
  await snap('jet')
  await page.keyboard.press('Shift+Tab')
  await snap('heli')
  await page.keyboard.press('1')
  await page.keyboard.press('M')
  await snap('maps')
} finally {
  await browser.close()
}
