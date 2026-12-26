// Run after npm run build. The single HTML file must work under file://, offline.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
const url = pathToFileURL(resolve('PENCIL SKY.html')).href
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
const errors = []
async function open(width, height, hasTouch = false) {
  const page = await browser.newPage({ viewport: { width, height }, offline: true, hasTouch })
  page.on('pageerror', (e) => {
    errors.push(e)
    console.error(e)
  })
  page.on('request', (r) => {
    if (r.url().startsWith('http')) errors.push(r.url())
  })
  page.setDefaultTimeout(12000)
  await page.goto(url)
  await page.waitForSelector('#menu')
  await page.evaluate(() => document.fonts.ready)
  return page
}
const shot = async (page, name) => {
  await page.waitForTimeout(250)
  await page.screenshot({ path: '/tmp/ps-' + name + '.jpg', quality: 92 })
}
try {
  const p = await open(1200, 720)
  const click = (s) => p.click(s)
  await p.evaluate(async () => {
    const bg = getComputedStyle(document.querySelector('.thumb')).backgroundImage
    if (!bg.startsWith('url("data:image/webp')) throw Error('Missing mission illustrations')
    const img = new Image()
    img.src = bg.slice(5, -2)
    await img.decode()
    if (img.width < 700) throw Error('Cannot decode the embedded illustration')
  })
  await click('#next')
  await click('#next')
  assert.equal(await p.textContent('#jetName'), 'Ruler')
  await click('#next')
  await click('#difficulty button:nth-child(1)')
  await click('#controls')
  await shot(p, 'manual')
  await click('#ok')
  await click('#settings')
  await p.selectOption('select', '0')
  await click('#ok')
  for (const i of [0, 1, 2, 3, 4, 5, 6]) {
    await click('[data-mission="' + i + '"]')
    await click('#start')
    await p.waitForSelector('#playUI')
    if (!i) {
      await p.keyboard.down('w')
      await p.waitForTimeout(4700)
      await p.keyboard.down('ArrowDown')
      await p.waitForTimeout(2200)
      await p.keyboard.up('ArrowDown')
      await p.keyboard.up('w')
      await p.keyboard.press('g')
      await shot(p, 'takeoff')
    } else if (i === 1) {
      await p.keyboard.down('h')
      await p.waitForTimeout(1700)
      await p.keyboard.press('m')
      await shot(p, 'shot')
      await p.keyboard.press('f')
      await p.keyboard.press('c')
      await p.keyboard.down('Space')
      await shot(p, 'shoot')
      await p.keyboard.up('Space')
      await p.keyboard.press('c')
      await p.keyboard.down('z')
      await shot(p, 'track')
      await p.keyboard.up('z')
      await p.keyboard.up('h')
    } else await shot(p, 'test' + i)
    if (i < 5) {
      await p.keyboard.press('Escape')
      await click('#prefs')
      await click('#ok')
      await click('#home')
    } else {
      await click('#finish')
      await p.waitForSelector('#home')
      await shot(p, 'result' + i)
      await click('#home')
    }
    await p.waitForSelector('#menu')
    console.log('Mission', i + 1, 'OK')
  }
  await p.reload()
  await p.waitForSelector('#menu')
  assert.match(await p.textContent('#best'), /[1-9]/)
  assert.ok(await p.isVisible('.mission.active .stars [fill^="#"]'))
  await p.close()
  const mobile = await open(390, 844, true)
  await mobile.tap('#start')
  await mobile.waitForSelector('#stick')
  await shot(mobile, 'touch')
  await mobile.setViewportSize({ width: 852, height: 393 })
  await shot(mobile, 'touchwide')
  await mobile.tap('#pause')
  await mobile.tap('#home')
  await mobile.close()
  assert.equal(errors.length, 0)
  console.log('Offline game, scores, settings and touch interface OK.')
} finally {
  await browser.close()
}
