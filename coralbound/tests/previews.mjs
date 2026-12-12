// Capture gameplay from reproducible in-game situations.
import { chromium } from 'playwright'
import { terrain } from '../src/world.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-unsafe-swiftshader'] })
fs.mkdirSync('previews', { recursive: true })
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 960 } }),
    errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    if (sessionStorage.fixture) localStorage.setItem('coralbound_save_v1', sessionStorage.fixture)
    let now,
      raf = new Map(),
      counter = 0
    window.requestAnimationFrame = (f) => {
      raf.set(++counter, f)
      return counter
    }
    window.cancelAnimationFrame = (i) => raf.delete(i)
    window.advance = (n) => {
      now ??= performance.now()
      while (n-- > 0) {
        now += 80
        let frame = raf
        raf = new Map()
        for (let f of frame.values()) f(now)
      }
    }
  })
  const step = async (n) => {
    await page.evaluate((n) => window.advance(n), n)
    assert.deepEqual(errors, [])
  }
  const shot = async (name) => {
    await page.screenshot({ path: 'previews/' + name + '.jpg', quality: 95 })
  }
  await page.goto(new URL('../index.html', import.meta.url).href)
  await step(13)
  await shot('海岸')
  await page.keyboard.press('h')
  const state = await page.evaluate(() => JSON.parse(localStorage.getItem('coralbound_save_v1')))
  await page
    .locator('[data-do="guide"]')
    .first()
    .evaluate((e) => e.click())
  await page.locator('#panel .guide').waitFor({ state: 'attached' })
  await page.keyboard.press('h')
  async function load(x, y, z, a, h, n) {
    Object.assign(state.p, { x, y, z, swimming: y < 0, under: y < -0.5, facing: a })
    state.yaw = a
    state.hour = h
    await page.evaluate((s) => sessionStorage.setItem('fixture', JSON.stringify(s)), state)
    await page.reload()
    await step(n)
  }
  state.inv.Coconut = 2
  await load(15, -0.235, -19, 0.52, 9.4, 13)
  await shot('打捞')
  await page.keyboard.press('b')
  await shot('装备配方')
  await page.keyboard.press('b')
  state.firstPerson = true
  await load(0, 1.52, 0, 0.38, 8.5, 13)
  await shot('第一人称')
  state.firstPerson = false
  state.gear = true
  state.inv = { Wood: 5, Stone: 4, Fish: 1, Coconut: 2, Oyster: 1 }
  state.built = [
    { name: 'Firepit', x: 1.68, z: -3.4, r: 0 },
    { name: 'Hut', x: -0.9, z: -7.66, r: -0.46 },
    { name: 'Still', x: -1.95, z: -2.5, r: 0 },
  ].map((b) => ({ ...b, y: terrain(b.x, b.z) }))
  state.taken = { 0: 25, 1: 25, 6: 25, 7: 25, 11: 25 }
  state.p.air = 82
  state.seen = ['Turtle', 'Tang', 'Clownfish', 'Manta']
  await load(11.55, -2.08, -3.52, 0.74, 11.2, 13)
  await shot('潜水镜')
  await page.keyboard.press('v')
  await step(1)
  await shot('珊瑚礁')
  await page.keyboard.press('h')
  await shot('海图')
  await page.keyboard.press('h')
  state.p.air = 100
  await load(0, 1.54, 1, 0.14, 17.48, 20)
  await shot('营地')
  await page.keyboard.press('b')
  await shot('建造')
  await page.keyboard.press('b')
  await load(0, 1.54, 1, 0.14, 22, 5)
  await shot('夜晚')
  state.inv.BambooBundle = 4
  state.riding = 0
  state.waypoint = 1
  state.rafts = [{ x: 15, z: -7, a: 0.81 }]
  state.voyageTime = 51
  await load(15, 1.12, -7, 0.84, 10.3, 12)
  await shot('扬帆')
  state.waypoint = 2
  state.rafts = [{ x: 13, z: 5, a: 2.1 }]
  state.voyageTime = 16
  await load(13, 1.12, 5, 2.47, 10.3, 18)
  await page.keyboard.down('w')
  await step(5)
  await page.keyboard.up('w')
  await page.waitForTimeout(280)
  await shot('风暴')
  await page.keyboard.press('g')
  await page.locator('#atlas [data-port="4"]').evaluate((b) => b.click())
  await step(15)
  await shot('地球视角')
  await page.locator('#atlas [data-route]').evaluate((b) => b.click())
  await step(2)
  assert.match(await page.locator('#goal').textContent(), /玄石岛/)
  await page.keyboard.press('t')
  await step(3)
  assert.match(await page.locator('#goal').textContent(), /驶向玄石岛/)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
