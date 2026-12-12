import { chromium } from 'playwright'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdirSync } from 'node:fs'
const out = process.argv[2] || 'frames'
mkdirSync(out, { recursive: true })
const url = pathToFileURL(resolve('dist/index.html')).href
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
page.on('pageerror', (e) => console.error(e))
await page.addInitScript(() => {
  const raf = window.requestAnimationFrame.bind(window)
  let render
  window.requestAnimationFrame = (cb) => {
    if (cb.toString().includes('requestAnimationFrame(') && cb.toString().includes('document.hidden')) {
      render = cb
      return 999
    }
    return raf(cb)
  }
  window.frameTime = 1000
  window.step = (ms) => render((window.frameTime += ms))
})
const cdp = await page.context().newCDPSession(page)
const { writeFileSync } = await import('node:fs')
let n = 0
async function shot() {
  const { data } = await cdp.send('Page.captureScreenshot', {
    format: 'jpeg',
    quality: 96,
    optimizeForSpeed: true,
  })
  writeFileSync(out + '/frame_' + String(n++).padStart(4, '0') + '.jpg', Buffer.from(data, 'base64'))
  if (n % 30 === 0) console.log('frame ' + n + '  ' + (await page.innerText('#clock')))
}
const step = (ms = 1000 / 30) => page.evaluate((ms) => window.step(ms), ms)
const click = (s) => page.locator(s).click()
async function begin(mode, course, cutIn, tuck) {
  if (n > 45) {
    await click('#pause')
    await click('#home')
    await page.keyboard.up('ArrowUp')
    await page.keyboard.up('ArrowLeft')
  }
  await click('[data-mode="' + mode + '"]')
  await click('#courseName')
  await click('[data-trail="' + course + '"]')
  await click('#start')
  await page.waitForSelector('#loading', { state: 'hidden' })
  await page.mouse.move(10, 360)
  if (tuck) await page.keyboard.down('ArrowUp')
  await page.evaluate(() => (window.frameTime = performance.now() + 1))
  await step(0.0001)
  for (let i = 0; i < 30 + cutIn * 10; i++) await step(100)
}
try {
  await page.goto(url)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(220)
  for (let i = 0; i < 45; i++) {
    await step()
    await shot()
  }
  await begin(0, 0, 0.3, true)
  for (let i = 0; i < 135; i++) {
    if (i === 103) await page.keyboard.down('ArrowLeft')
    if (i === 117) await page.keyboard.up('ArrowLeft')
    await step()
    await shot()
  }
  await begin(2, 1, 2, true)
  for (let i = 0; i < 114; i++) {
    if (i === 42) await page.keyboard.down('ArrowLeft')
    if (i === 50) await page.keyboard.up('ArrowLeft')
    await step()
    await shot()
  }
  await begin(1, 0, 2.2, false)
  for (let i = 0; i < 156; i++) {
    if (i === 66) await page.keyboard.down('ArrowDown')
    if (i === 84) await page.keyboard.down('KeyC')
    if (i === 93) {
      await page.keyboard.up('ArrowDown')
      await page.keyboard.down('ArrowUp')
    }
    await step()
    await shot()
  }
} finally {
  await browser.close()
}
