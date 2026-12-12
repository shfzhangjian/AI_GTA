// Run with node tests/survival.mjs against the built offline game.
// Only the new browser context's localStorage is touched. No development hooks needed.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-unsafe-swiftshader'] })
const key = 'coralbound_save_v1'
const errors = []
const page = await browser.newPage({ viewport: { width: 860, height: 590 } })
page.setDefaultTimeout(4000)
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (log) => {
  if (log.type() === 'error') errors.push(log.text().slice(0, 300))
})

// Manually advance only the animation clock. This makes distances reproducible even
// under slow software WebGL, while preserving the actual game loop and input events.
await page.addInitScript((key) => {
  const seed = sessionStorage.getItem('nextSave')
  if (seed) {
    localStorage.setItem(key, seed)
    sessionStorage.removeItem('nextSave')
  }
  let queue = [],
    now = 0
  window.requestAnimationFrame = (cb) => queue.push(cb)
  window.advance = (frames) => {
    if (!now) now = performance.now()
    for (let i = 0; i < frames; i++) {
      now += 80
      const callbacks = queue
      queue = []
      for (const cb of callbacks) cb(now)
    }
  }
}, key)
const advance = (n = 1) => page.evaluate((n) => window.advance(n), n)
const read = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
const text = (id) => page.locator('#' + id).textContent()
const press = (k) => page.keyboard.press(k)
const hold = async (k, n) => {
  await page.keyboard.down(k)
  await advance(n)
  await page.keyboard.up(k)
}
async function click(cmd) {
  const el = page.locator('#panel [data-do="' + cmd + '"]').last()
  assert(await el.isVisible(), 'Expected a visible ' + cmd + ' button')
  await el.evaluate((button) => button.click())
}
async function reopen(fixture) {
  // Apply the fixture *after* the previous game's pagehide autosave.
  if (fixture) await page.evaluate((s) => sessionStorage.setItem('nextSave', JSON.stringify(s)), fixture)
  await page.reload()
  await advance()
  assert.deepEqual(errors, [])
}
async function snapshot() {
  await press('Escape')
  assert.match(await text('panel'), /暂停/)
  const state = await read()
  await press('Escape')
  return state
}
async function run(steps) {
  await page.keyboard.down('Shift')
  await hold('w', steps)
  await page.keyboard.up('Shift')
}
async function build(id, cost) {
  await press('b')
  const before = await read()
  await click(id)
  await advance()
  assert.match(await text('actions'), /放置/, id + ' placement failed')
  await press('r')
  await press('e')
  const after = await read()
  assert.equal(after.built.length, before.built.length + 1)
  assert.equal(after.built.at(-1).name, id)
  assert.ok(Math.abs(after.built.at(-1).r - Math.PI / 4) < 1e-5, 'R rotates the building')
  const expected = { ...before.inv }
  for (const [name, qty] of Object.entries(cost)) expected[name] -= qty
  assert.deepEqual(after.inv, expected, id + ' material deduction')
}

try {
  await page.goto(new URL('../index.html', import.meta.url).href)
  await advance()
  assert.deepEqual(errors, [])
  await press('b')
  await click('Firepit')
  assert.match(await text('panel'), /还缺/)
  const empty = await read()
  assert.equal(empty.built.length, 0)
  await press('b')
  await hold('w', 16)
  assert.match(await text('actions'), /拾取石块/)
  await press('e')
  const picked = await read()
  assert.equal(picked.inv.Stone, 2)
  assert.equal(Object.keys(picked.taken).length, 1)
  await reopen()
  assert.equal(await text('qtyStone'), '2')
  assert.doesNotMatch(await text('actions'), /拾取石块/)
  console.log('PASS gathering, persistent pickup and insufficient resources')

  const stocked = structuredClone(empty)
  Object.assign(stocked.p, { x: 0, z: 8.5, facing: 0, food: 25, hp: 45, water: 22 })
  Object.assign(stocked, { yaw: 0, inv: { Wood: 17, Stone: 8, Coconut: 2, Fish: 1, Oyster: 3 } })
  await reopen(stocked)
  await press('3')
  assert.equal((await read()).inv.Coconut, 1)
  assert((await read()).p.food > 44)
  await build('Still', { Wood: 3, Stone: 1, Coconut: 1 })
  await press('b')
  await click('Firepit')
  await advance()
  await press('e')
  assert.match(await text('toast'), /占用/)
  await press('Escape')
  assert.equal((await snapshot()).built.length, 1)
  await run(6)
  assert.match(await text('actions'), /饮用/)
  await press('e')
  await advance()
  assert.match(await text('actions'), /正在集水/)
  assert((await read()).p.water > 95)
  await run(3)
  await build('Firepit', { Wood: 3, Stone: 2 })
  await run(5)
  assert.match(await text('actions'), /烤鱼/)
  await press('e')
  assert.equal((await read()).inv.Fish, 0)
  assert((await read()).p.food > 93)
  await run(4)
  await build('Hut', { Wood: 6, Stone: 2 })
  await run(7)
  assert.match(await text('actions'), /休息/)
  await press('e')
  const rested = await read()
  assert.equal(rested.hour, 31)
  assert.equal(rested.p.hp, 100)
  await run(2)
  await build('Beacon', { Wood: 5, Stone: 3, Oyster: 3 })
  const camp = await read()
  assert.deepEqual(camp.inv, { BambooBundle: 0, Wood: 0, Stone: 0, Coconut: 0, Fish: 0, Oyster: 0 })
  assert.equal(camp.won, false)
  await reopen()
  assert.deepEqual((await read()).built, camp.built)
  await run(6)
  assert.match(await text('actions'), /发出求救信号/)
  await press('e')
  assert.match(await text('panel'), /已完成求生挑战/)
  assert.equal((await read()).won, true)
  await reopen()
  assert.match(await text('goal'), /已获救/)
  console.log(
    'PASS food, 4 rotated builds and material costs, overlap prevention, fresh water, cooking, sleeping, reloaded camp, rescue and post-win exploration',
  )

  const bay = structuredClone(camp)
  bay.gear = true
  Object.assign(bay.p, { x: 11, z: -5, y: -0.235, swimming: true, under: false, air: 100 })
  await reopen(bay)
  await hold('q', 16)
  const dive = await snapshot()
  assert(dive.p.swimming && dive.p.under && dive.p.y < -2)
  assert(dive.p.air < 99)
  assert.match(await text('actions'), /采集珍珠/)
  await press('e')
  assert.equal((await read()).inv.Oyster, 1)
  await hold('Space', 18)
  const surfaced = await snapshot()
  assert(surfaced.p.swimming && !surfaced.p.under)
  assert(surfaced.p.air > dive.p.air)
  console.log('PASS diving, oxygen use, pearl gathering, surfacing and breathing')

  const reef = structuredClone(dive)
  Object.assign(reef.p, { x: 13, y: -2.2, z: -6, hp: 100 })
  await reopen(reef)
  assert.match(await text('actions'), /捕捉/)
  await press('e')
  assert.equal((await read()).inv.Fish, 1)
  Object.assign(reef.p, { x: 26.2, y: -4.6, z: 4.93 })
  await reopen(reef)
  await hold('q', 2)
  assert.equal((await snapshot()).p.hp, 90)
  console.log('PASS fishing and reef shark damage cooldown')

  Object.assign(dive.p, { air: 0.3, hp: 1 })
  dive.inv.Wood = 8
  await reopen(dive)
  assert.match(await text('danger'), /氧气不足/)
  await hold('q', 5)
  assert.match(await text('panel'), /失去了意识/)
  await press('Escape')
  await click('respawn')
  await advance()
  const revived = await snapshot()
  const home = camp.built.find((b) => b.name === 'Hut')
  assert(!revived.p.swimming && !revived.p.under)
  assert.equal(revived.p.air, 100)
  assert.equal(revived.p.hp, 100)
  assert.equal(revived.p.x, home.x)
  assert.equal(revived.p.z, home.z)
  assert.equal(revived.inv.Wood, 6)
  assert.deepEqual(revived.built, camp.built)
  assert.deepEqual(errors, [])
  console.log('PASS low oxygen warning, drowning, respawn at hut, lost supplies and retained buildings')
} catch (err) {
  console.error('Last game state', await read(), 'Browser errors', errors)
  console.error(
    'HUD',
    await page
      .locator('#hud')
      .textContent({ timeout: 300 })
      .catch(() => 'unavailable'),
  )
  throw err
} finally {
  await browser.close()
}
