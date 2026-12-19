import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
const browser = await chromium.launch({
  headless: true,
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader', '--allow-file-access-from-files'],
})
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
page.on('console', (msg) => {
  if (msg.type() !== 'warning' || !msg.text().includes('stall')) console.log(msg.text().slice(0, 500))
})
page.on('pageerror', (e) => console.log(e.stack))
await page.goto(pathToFileURL(process.cwd() + '/index.html').href)
await page.waitForSelector('#menu', { timeout: 15000 })
const shot = async (name) => {
  await page.waitForTimeout(700)
  await page.screenshot({ path: 'shots/' + name + '.png', timeout: 30000 })
}
await shot('menu')
if (!process.argv.includes('quick')) {
  for (let id of ['frost', 'storm', 'jade', 'moon', 'ember']) {
    await page.click('[data-id=' + id + ']')
    await shot(id)
  }
}
await browser.close()
