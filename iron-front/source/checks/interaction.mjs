import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome', args: ['--ignore-gpu-blocklist', '--enable-webgl'] })
const page = await browser.newPage({ viewport: { width: 1440, height: 860 } })
const problems = []
page.on('pageerror', (e) => {
  console.log(e.stack)
  problems.push(e.message)
})
page.on('console', (m) => {
  if (m.type() === 'error') console.log(m.text())
})
page.on('response', (r) => {
  if (!r.ok()) console.log('failed resource', r.url().slice(0, 100))
})
const snap = async (name) => {
  await page.waitForTimeout(450)
  await page.screenshot({ path: '/tmp/battle' + name + '.jpg', quality: 92 })
}
const state = async () =>
  await page.evaluate(() => {
    const a = window.matchApp,
      g = a.game
    return {
      sel: a.selection.length,
      mode: a.mode,
      clock: g.time,
      model: a.driver?.kind,
      z: a.driver?.z,
      shots: g.serial,
      pointer: !!document.pointerLockElement,
      fire: a.trigger,
      units: g.units.length,
      queue: g.queue.length,
      cash: g.money,
      driver: a.driver?.id,
    }
  })
try {
  await page.goto('http://127.0.0.1:5198/')
  await page.waitForFunction(() => !!window.matchApp, null, { timeout: 15000 })
  await page.mouse.move(349, 183)
  await page.mouse.down()
  await page.mouse.move(1240, 685, { steps: 8 })
  await page.mouse.up()
  console.log('Selection', await state())
  assert.ok((await state()).sel > 3)
  await page.mouse.click(965, 167, { button: 'right' })
  await page.waitForTimeout(350)
  assert.equal((await state()).sel > 3, true)
  await page.keyboard.press('3')
  await page.mouse.click(704, 405)
  await page.waitForTimeout(120)
  console.log('click', await state())
  assert.equal((await state()).shots, 1)
  await page.mouse.move(740, 400, { steps: 4 })
  await page.keyboard.down('w')
  await page.keyboard.down('Space')
  await page.waitForTimeout(1700)
  await page.keyboard.up('Space')
  await page.keyboard.up('w')
  console.log('fired', await state())
  await page.keyboard.press('1')
  await page.keyboard.press('b')
  await page.click('[data-buy="power"]')
  await snap('place')
  await page.keyboard.press('Escape')
  await page.click('[data-drawer=shop]')
  await page.click('[data-tab="1"]')
  await page.click('[data-buy="heli"]')
  assert.equal((await state()).queue, 1)
  await page.click('[data-cancel="0"]')
  assert.equal((await state()).queue, 0)
  for (let index of [1, 2, 3, 4, 5, 0]) {
    await page.keyboard.press('m')
    await page.click('[data-map="' + index + '"]')
    await page.click('[data-start]')
    await page.waitForFunction((i) => !window.matchApp.paused && window.matchApp.map === i, index, {
      timeout: 15000,
    })
    if (index < 3) await snap('map' + index)
  }
  await page.keyboard.press('p')
  await page.click('[data-quality]')
  await page.click('footer [data-close]')
  await page.keyboard.press('2')
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Shift+Tab')
  await snap('pilot')
  await page.keyboard.press('1')
  await page.keyboard.press('f')
  await page.keyboard.press('x')
  await page.locator('#mini').click({ position: { x: 132, y: 32 } })
  await page.evaluate(() => {
    const a = window.matchApp
    a.speed = 2
    a.view.focus = { x: 20, z: -43 }
    a.view.zoom = a.view.range = 104
    for (let i = 0; i < 220; i++) a.game.tick(0.05)
  })
  await snap('front')
  console.log('engaged', await state())
  await page.evaluate(() => {
    const a = window.matchApp
    for (let i = 0; i < 530; i++) a.game.tick(0.05)
  })
  await snap('damage')
  console.log('damage', await state())
  await page.setViewportSize({ width: 852, height: 393 })
  await snap('mobile')
  assert.deepEqual(problems, [])
} finally {
  await browser.close()
}
