import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
let errors = []
const load = async (w, h, mobile = false, qa = false) => {
  const page = await browser.newPage({
    viewport: { width: w, height: h },
    hasTouch: mobile,
    isMobile: mobile,
  })
  page.on('pageerror', (e) => errors.push(e.stack))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 500))
  })
  await page.goto(pathToFileURL(qa ? '/tmp/starfall2-lab.html' : process.cwd() + '/index.html').href)
  await page.waitForSelector('#menu', { timeout: 15000 })
  return page
}
const shot = async (page, n) => {
  await page.waitForTimeout(400)
  await page.screenshot({ path: 'shots/' + n + '.png' })
}
try {
  const p = await load(1440, 810),
    click = async (s) => p.click(s, { timeout: 5000 }),
    press = (s) => p.keyboard.press(s)
  await click('[data-go=guide]')
  await shot(p, 'guide')
  await click('[data-go=return]')
  await click('[data-go=audio]')
  await click('[data-go=audio]')
  await click('[data-id=jade]')
  await click('[data-skill="2"]')
  await click('#battleMode')
  await click('[data-map="1"]')
  await click('#battleMode')
  await click('[data-diff="0"]')
  await click('#start')
  await p.waitForSelector('#battle')
  await shot(p, 'bridge')
  await press('g')
  await p.waitForTimeout(90)
  assert((await p.innerText('#tools strong')).startsWith('支援'))
  await press('x')
  await click('[data-go=item0]')
  await click('[data-go=sell0]')
  await press('Escape')
  await p.keyboard.down('w')
  await p.keyboard.down('d')
  await p.waitForTimeout(3700)
  await press('q')
  await p.waitForTimeout(1200)
  await p.keyboard.up('w')
  await p.keyboard.up('d')
  await p.keyboard.down('Space')
  await p.waitForTimeout(1200)
  await press('r')
  await p.waitForTimeout(1600)
  await press('e')
  await shot(p, 'team')
  await p.keyboard.up('Space')
  await p.keyboard.down('Tab')
  await shot(p, 'scores')
  await p.keyboard.up('Tab')
  await press('Escape')
  await click('[data-go=quit]')
  await click('[data-go=menu]')
  await click('[data-id=ember]')
  await click('#battleMode')
  await click('[data-map="0"]')
  await click('#start')
  await p.waitForSelector('#battle')
  await p.mouse.click(838, 157, { button: 'right' })
  await p.waitForTimeout(500)
  await press('b')
  await shot(p, 'recall')
  console.log('Desktop controls pass, errors =', errors)
  await p.close()
  const mobile = await load(852, 393, true)
  await shot(mobile, 'mobile')
  await mobile.tap('#start')
  await mobile.waitForSelector('#battle')
  await mobile.tap('[data-act="0"]')
  await shot(mobile, 'touch')
  await mobile.setViewportSize({ width: 393, height: 852 })
  await shot(mobile, 'portrait')
  await mobile.tap('[data-go=pause]')
  await mobile.tap('[data-go=quit]')
  await mobile.tap('[data-go=menu]')
  await shot(mobile, 'vertical')
  await mobile.close()
  const q = await load(1280, 720, false, true)
  for (let i = 0; i < 2; i++) {
    let rest = await q.evaluate(async (i) => {
      await lab.setup(i ? 1 : 3)
      let m = lab.m
      m.autoplay = true
      let orig = m.emit
      m.emit = (e) => {
        if (e.type === 'over') orig(e)
      }
      while (m.t < 720 && m.winner == null) m.step(1 / 30)
      m.emit = orig
      for (let i = 0; i < 30; i++) lab.update(0.05)
      return [m.winner, m.t, m.score]
    }, i)
    console.log('Simulation result', rest)
    await q.waitForSelector('.sheet.over', { timeout: 2500 })
    await shot(q, 'final' + i)
    await q.click('[data-go=replay]')
    await q.waitForSelector('#battle')
    await q.evaluate(() => lab.home())
  }
  console.log('Completed. Errors:', errors)
  assert(!errors.length)
} finally {
  await browser.close()
}
