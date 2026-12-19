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
await page.click('#start')
await page.waitForSelector('#battle', { timeout: 20000 })
await shot('fight')
await page.keyboard.press('x')
await shot('shop')
await page.keyboard.press('Escape')
await page.keyboard.down('d')
await page.keyboard.down('w')
await page.waitForTimeout(3500)
await page.keyboard.up('d')
await page.keyboard.up('w')
await page.keyboard.press('q')
await shot('lane')
await page.keyboard.press('Escape')
await shot('pause')
await browser.close()
