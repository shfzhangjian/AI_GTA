import { chromium } from 'playwright'
import fs from 'node:fs'
fs.mkdirSync('previews', { recursive: true })
const br = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-background-timer-throttling'],
})
try {
  const page = await br.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
  page.on('pageerror', (e) => console.error('BROWSER ERROR', e))
  page.on('console', (m) => {
    if (m.type() !== 'debug') console.log(m.type(), m.text().slice(0, 500))
  })
  const shot = async (name) => {
    await page.screenshot({ path: 'previews/' + name + '.jpg', quality: 92 })
    console.log('saved ' + name)
  }
  await page.goto(
    process.env.BUILD ? 'file://' + process.cwd() + '/dist/index.html' : 'http://127.0.0.1:5199/',
  )
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(400)
  const mode = process.argv[2] || '0'
  if (mode === 'menu') {
    await shot('menu')
    for (const [width, height] of [
      [1280, 720],
      [390, 844],
      [844, 390],
      [1024, 768],
    ]) {
      await page.setViewportSize({ width, height })
      await page.waitForTimeout(250)
      await shot('menu' + width)
    }
  } else {
    if (process.argv[3]) for (let j = 0; j < Number(process.argv[3]); j++) await page.click('#next')
    if (process.argv[4]) await page.setViewportSize({ width: 390, height: 844 })
    await page.click('[data-mode="' + mode + '"]')
    await page.click('#start')
    await page.waitForSelector('#hud:not([hidden])', { timeout: 10000 })
    await page.keyboard.down('ArrowUp')
    const prefix = mode + '-' + (process.argv[3] || '0') + (process.argv[4] || '')
    await page.waitForTimeout(600)
    await shot('start' + prefix)
    await page.waitForFunction(() => document.querySelector('#count').hidden, {}, { timeout: 20000 })
    await page.waitForTimeout(1000)
    await shot('slide' + prefix)
    await page.waitForTimeout(2200)
    await shot('racing' + prefix)
    await page.keyboard.down('ArrowLeft')
    await page.waitForTimeout(820)
    await shot('turn' + prefix)
    await page.keyboard.up('ArrowLeft')
    await page.keyboard.press('Escape')
    await shot('pause' + prefix)
  }
} finally {
  await br.close()
}
