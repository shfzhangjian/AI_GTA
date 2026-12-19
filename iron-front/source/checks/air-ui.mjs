import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'

const apple = process.argv.includes('--webkit')
const browser = apple
  ? await webkit.launch()
  : await chromium.launch({ channel: 'chrome', args: ['--enable-webgl', '--ignore-gpu-blocklist'] })
const page = await browser.newPage({
  viewport: { width: 1194, height: 834 },
  hasTouch: true,
  isMobile: true,
  deviceScaleFactor: 1,
})
page.setDefaultTimeout(18000)
const errors = []
page.on('pageerror', (e) => {
  errors.push(e.message)
  console.error(e.stack.slice(0, 360))
})
page.on('console', (m) => {
  if (m.type() === 'error') {
    errors.push(m.text().slice(0, 110))
    console.error(m.text().slice(0, 380))
  }
})
const shot = async (name) =>
  page.screenshot({ path: '/tmp/' + (apple ? 'wk-' : '') + 'air-' + name + '.jpg', quality: 94 })
const wait = (condition) => page.waitForFunction(condition)
const tap = (sel) => page.tap(sel)
const point = async (x, z) => {
  const b = await page.locator('#mini').boundingBox()
  await page.touchscreen.tap(b.x + (x / 350 + 0.5) * b.width, b.y + (z / 350 + 0.5) * b.height)
}
try {
  await page.goto('http://127.0.0.1:5198/')
  await wait(() => !!window.matchApp)
  await page.waitForTimeout(450)
  await shot('controls')
  await tap('[data-zoom=in]')
  await wait(() => window.matchApp.view.range < 50)
  await tap('[data-zoom=out]')
  await wait(() => window.matchApp.view.range > 59)
  await tap('[data-drawer=battleTools]')
  await tap('#orderRaid')
  await tap('#raidAxis')
  await point(68, -76)
  assert.ok(
    await page.evaluate(
      () =>
        window.matchApp.intent === 'raid' && window.matchApp.ops.axis === 'ns' && !window.matchApp.game.running,
    ),
  )
  await tap('#cancelOrder')
  await tap('[data-drawer=battleTools]')
  await tap('#orderScan')
  await point(50, -80)
  await wait(() => window.matchApp.game.bank.scan)
  await page.waitForTimeout(480)
  assert.ok(await page.evaluate(() => window.matchApp.game.units.some((u) => u.team && !u.concealed)))
  await shot('recon')
  await tap('[data-drawer=battleTools]')
  await tap('#orderRaid')
  await tap('#raidAxis')
  assert.equal(await page.evaluate(() => window.matchApp.ops.axis), 'ew')
  await page.touchscreen.tap(597, 417)
  await wait(() => window.matchApp.game.raids.length === 1)
  await wait(() => window.matchApp.game.time - window.matchApp.game.raids[0].flight.started > 3.85)
  await shot('run')
  await wait(() => window.matchApp.game.raids.length === 0)
  assert.ok(
    await page.evaluate(() => window.matchApp.game.bank.raidCD > 0 && window.matchApp.view.fx.craters.length >= 5),
  )
  await shot('impact')
  await tap('[data-drawer=battleTools]')
  await tap('#orderDrop')
  await tap('[data-point=A]')
  await wait(() => window.matchApp.selection.length === 4)
  await shot('transport')
  await page.waitForTimeout(1450)
  await shot('drop')
  assert.ok(await page.evaluate(() => window.matchApp.selection.every((u) => u.def.foot && u.alt > 0)))
  await wait(() => window.matchApp.selection.every((u) => u.alt === 0))
  await page.evaluate(() => (window.matchApp.speed = 2))
  await wait(() => !window.matchApp.game.bank.scan && !window.matchApp.view.field.air.active.size)
  assert.ok(
    await page.evaluate(() => !window.matchApp.game.units.some((u) => u.team && !u.concealed && u.z < -70)),
  )
  await page.evaluate(() => {
    const a = window.matchApp
    a.start(0, 1, false, { fog: false })
    // Keep the battery away from the starting helicopter so its launcher is ready.
    a.game.spawn('sam', 1, -57, -52)
  })
  await page.keyboard.press('j')
  await point(0, -52)
  await wait(() => [...window.matchApp.view.field.air.active.values()].some((f) => f.burst))
  await shot('intercept')
  assert.ok(
    await page.evaluate(() => window.matchApp.game.raids.length === 0 && !window.matchApp.view.fx.craters.length),
  )
  assert.deepEqual(errors, [])
  console.log(apple ? 'WebKit' : 'Chrome', 'air controls, vision, targeting, impacts and airborne landing PASS')
} catch (e) {
  console.log(
    await page.evaluate(() => [
      document.body.innerText.slice(-240),
      window.matchApp?.intent,
      window.matchApp?.game?.time,
    ]),
  )
  await shot('error')
  throw e
} finally {
  await browser.close()
}
