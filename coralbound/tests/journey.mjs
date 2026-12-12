// A complete trip from an empty save using only movement, gathering and building controls.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 880, height: 600 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    let tick, clock
    window.requestAnimationFrame = (f) => (tick = f)
    window.run = (n) => {
      clock ??= performance.now()
      while (n-- > 0) tick((clock += 80))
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
  async function create(id, x, z) {
    await go(x, z)
    await face(0)
    await key('b')
    await page.locator('#panel [data-do="' + id + '"]').evaluate((b) => b.click())
    await tick(1)
    assert.match(await action(), /放置/)
    await key('e')
    await tick(1)
    assert.equal((await log()).built.at(-1).name, id)
  }
  await tick(2)
  for (let [x, z] of [
    [-2.67, -2.22],
    [-1.68, -3.37],
    [1.26, -4.73],
    [-2.75, -6.54],
    [0.65, -8.2],
    [-2.1, -9.7],
    [-1, -12.54],
    [0.83, -13.3],
    [-2, 5],
    [-0.75, 6],
    [-1.56, 7.02],
    [0.26, 10],
    [-0.14, 17.47],
  ])
    await take(x, z)
  console.log('Collected on foot', (await log()).inv)
  await create('Firepit', 0, 10)
  await create('Hut', 0, 6)
  await go(12, 2)
  await hold('q', 16)
  let sea = await log()
  assert(sea.p.swimming && !sea.p.under && !sea.gear && sea.p.air === 100)
  const assemble = async () => {
    await key('b')
    await page.locator('[data-do="craft"]').evaluate((b) => b.click())
  }
  await assemble()
  assert.match(await page.locator('#panel').textContent(), /打捞/)
  await key('b')
  assert.equal((await log()).inv.Coconut, 2)
  await go(19, -26)
  await tick(1)
  assert.match(await action(), /打捞沉船物资/)
  await key('e')
  assert((await log()).salvaged)
  await assemble()
  const made = await log()
  assert(made.gear && !made.salvaged && made.inv.Coconut === 0)
  await page.reload()
  await tick(2)
  assert((await log()).gear)
  console.log('PASS diving locked without gear, surface salvage, recipe cost and persistence')
  await take(12, 2, true)
  await take(11, -5, true)
  await take(14, -10, true)
  const dive = await log()
  console.log('Diving', dive.inv, dive.seen)
  assert.equal(dive.inv.Oyster, 3)
  await hold('Space', 25)
  await go(0, -5)
  await create('Beacon', 0, -5)
  await hold('w', 9)
  assert.match(await action(), /求救信号/)
  await key('e')
  assert.match(await page.locator('#panel').textContent(), /已完成求生挑战/)
  assert.deepEqual(errors, [])
  console.log('PASS rescued from a new game with no preset supplies')
} finally {
  await browser.close()
}
