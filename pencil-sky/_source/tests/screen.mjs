import { chromium } from 'playwright'
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
page.on('pageerror', (e) => console.error(e))
page.on('console', (msg) => {
  if (msg.type() === 'error') console.error(msg.text())
})
let arg = process.argv[2] || 'menu'
await page.goto(process.env.GAME_URL || 'http://127.0.0.1:5186')
await page.waitForTimeout(1200)
const shot = async (name) => {
  await page.waitForTimeout(300)
  await page.screenshot({ path: '/tmp/ps-' + name + '.jpg', quality: 92 })
}
if (arg === 'menu') {
  await shot('menu')
  await page.click('#next')
  await page.setViewportSize({ width: 1280, height: 720 })
  await shot('wide')
  await page.setViewportSize({ width: 390, height: 844 })
  await shot('mobile')
  await page.setViewportSize({ width: 1024, height: 900 })
  await shot('square')
} else {
  await page.click('[data-mission="' + arg + '"]')
  await page.click('#start')
  await page.waitForSelector('#playUI', { timeout: 12000 })
  await shot('flight' + arg)
  await page.keyboard.press('KeyC')
  await shot('pit' + arg)
  await page.keyboard.press('KeyC')
  await page.keyboard.down('KeyH')
  await page.keyboard.press('KeyM')
  await shot('lock' + arg)
  await page.keyboard.press('Escape')
  await shot('pause')
}
await browser.close()
