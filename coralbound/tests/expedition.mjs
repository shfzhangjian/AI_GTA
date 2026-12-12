// A complete trip from an empty save using only movement, gathering and building controls.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 696, height: 450 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    let callbacks = [],
      clock
    window.requestAnimationFrame = (f) => callbacks.push(f)
    window.run = (n) => {
      clock ??= performance.now()
      while (n-- > 0) {
        clock += 80
        const frame = callbacks
        callbacks = []
        for (let tick of frame) tick(clock)
      }
    }
  })
  await page.goto(new URL('../index.html', import.meta.url).href)
  const tick = (n) => page.evaluate((n) => window.run(n), n),
    key = (c) => page.keyboard.press(c)
  const log = async () => {
    await key('Escape')
    const a = await page.evaluate(() => JSON.parse(localStorage.getItem('coralbound_save_v1')))
    await key('Escape')
    return a
  }
  const hold = async (c, n) => {
    await page.keyboard.down(c)
    await tick(n)
    await page.keyboard.up(c)
  }
  const action = () => page.locator('#actions').textContent()
  async function face(angle) {
    const { yaw } = await log()
    const steps = Math.round((angle - yaw) / 0.156)
    if (steps) await hold(steps > 0 ? 'ArrowRight' : 'ArrowLeft', Math.abs(steps))
  }
  async function go(x, z) {
    for (let i = 0; i < 7; i++) {
      let { p } = await log(),
        d = Math.hypot(x - p.x, z - p.z)
      if (d < 0.52) return
      await face(Math.atan2(x - p.x, p.z - z))
      await hold('w', Math.max(1, Math.round(d / (p.swimming ? 0.268 : 0.284))))
    }
    throw Error('Cannot reach ' + x + ' ' + z)
  }
  async function take(x, z, deep = false) {
    await go(x, z)
    if (deep) await hold('q', 15)
    await tick(1)
    const a = await action()
    assert.match(a, deep ? /采集珍珠/ : /拾取/)
    await key('e')
    await tick(1)
  }
  // Collect all the supplies in a new game, board a raft, navigate in globe view and go ashore.
  await tick(2)
  await take(-2.67, -2.22)
  await take(-1.68, -3.37)
  await take(-1.4, -5.44)
  await take(-1.19, -10.78)
  await go(0.35, -7.4)
  await face(Math.PI / 2)
  const inv = (await log()).inv
  assert(inv.Wood >= 2 && inv.Coconut >= 1 && inv.BambooBundle >= 4)
  await key('b')
  await page.locator('#panel [data-do="raft"]').evaluate((b) => b.click())
  await tick(2)
  assert.equal((await log()).riding, 0)
  await key('g')
  await tick(3)
  await page.locator('#atlas [data-port="4"]').evaluate((b) => b.click())
  await tick(5)
  await page.locator('#atlas [data-route]').evaluate((b) => b.click())
  await tick(2)
  assert.equal((await log()).waypoint, 4)
  await key('t')
  await tick(25)
  await key('g')
  await tick(30)
  assert.match(await page.locator('#atlas .weather').textContent(), /风/)
  await key('Escape')
  await tick(310)
  const docked = await log()
  assert.equal(docked.rafts[0].moored, true)
  assert.match(await action(), /靠岸/)
  await key('e')
  await tick(6)
  const landed = await log()
  assert(landed.visited.includes(4))
  assert.equal(landed.inv.Stone, 6)
  assert.deepEqual(errors, [])
  console.log('PASS gathering from empty inventory, globe, travel through storm, mooring and discovery on 玄石岛')
} finally {
  await browser.close()
}
