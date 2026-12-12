// Run against the offline build with node tests/sailing.mjs.
// Exercise the real input handlers, animation loop and local save in a fresh browser profile.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ viewport: { width: 860, height: 590 } })
const storage = 'coralbound_save_v1'
const errors = []
page.setDefaultTimeout(5000)
page.on('pageerror', (err) => errors.push(err.message))
page.on('console', (log) => {
  if (log.type() === 'error') errors.push(log.text().slice(0, 350))
})

await page.addInitScript((key) => {
  // Let the outgoing page finish its pagehide save before applying the next fixture.
  const fixture = sessionStorage.getItem('sailingFixture')
  if (fixture) {
    localStorage.setItem(key, fixture)
    sessionStorage.removeItem('sailingFixture')
  }
  let callbacks = [],
    clock
  window.requestAnimationFrame = (callback) => callbacks.push(callback)
  window.advance = (n) => {
    clock ??= performance.now()
    while (n-- > 0) {
      clock += 80
      const frame = callbacks
      callbacks = []
      for (const callback of frame) callback(clock)
    }
  }
}, storage)

const press = (key) => page.keyboard.press(key)
const advance = (n = 1) => page.evaluate((n) => window.advance(n), n)
const read = () => page.evaluate((key) => JSON.parse(localStorage.getItem(key)), storage)
async function open(fixture) {
  if (fixture) await page.evaluate((s) => sessionStorage.setItem('sailingFixture', JSON.stringify(s)), fixture)
  await page.reload()
  await advance()
  assert.deepEqual(errors, [])
}
async function snapshot() {
  await press('Escape')
  assert.match(await page.locator('#panel').textContent(), /暂停/)
  const save = await read()
  await press('Escape')
  assert.deepEqual(errors, [])
  return save
}
async function craftRaft() {
  await press('b')
  const button = page.locator('#panel [data-do="raft"]').last()
  assert(await button.isVisible(), 'The build panel should offer the raft recipe')
  await button.evaluate((button) => button.click())
  await advance()
}

try {
  await page.goto(new URL('../index.html', import.meta.url).href)
  await advance()
  const beach = await snapshot()
  Object.assign(beach, {
    muted: true,
    yaw: Math.PI / 2,
    gear: false,
    rafts: [],
    riding: -1,
    waypoint: -1,
    visited: [0],
    storm: 0,
    voyageTime: 0,
  })
  Object.assign(beach.p, { x: 0, z: 0, facing: Math.PI / 2, under: false, swimming: false })
  Object.assign(beach.inv, { BambooBundle: 4, Wood: 2, Coconut: 1, Stone: 2, Fish: 0 })

  await open(beach)
  await press('f')
  await advance(18)
  assert.equal((await snapshot()).inv.Stone, 1, 'One throw must spend exactly one stone')

  const palm = structuredClone(beach)
  palm.yaw = -1.09
  palm.p.facing = palm.yaw
  await open(palm)
  await press('f')
  await advance(19)
  const afterPalm = await snapshot()
  assert.equal(afterPalm.inv.Coconut, palm.inv.Coconut + 1, 'Palm must drop a coconut')
  await press('f')
  await advance(19)
  assert.equal((await snapshot()).inv.Coconut, afterPalm.inv.Coconut, 'Each tree must have a cooldown')

  // At the opening instant a blue tang crosses the centre of the dive mask.
  const reef = structuredClone(beach)
  Object.assign(reef, { gear: true, maskView: true, yaw: 0 })
  Object.assign(reef.p, { x: 12.64, y: -1.72, z: -2.8, facing: 0, swimming: true, under: true })
  await open(reef)
  await press('f')
  await advance(19)
  const catchResult = await snapshot()
  assert(catchResult.p.under && catchResult.gear)
  assert.equal(catchResult.inv.Stone, reef.inv.Stone, 'Underwater bubbles never spend stones')
  assert.equal(catchResult.inv.Fish, 1, 'The bubble should catch a fish in front of the mask')
  const lagoon = structuredClone(reef)
  Object.assign(lagoon.p, { x: 25.1, y: -4.2, z: 9 })
  await open(lagoon)
  await press('f')
  await advance(15)
  assert.match(await page.locator('#toast').textContent(), /困住了礁鲨/)
  await page.keyboard.down('w')
  await advance(12)
  await page.keyboard.up('w')
  await advance(47)
  assert.equal((await snapshot()).p.hp, 100, 'A trapped reef shark cannot harm the diver')
  console.log('PASS stone throws, coconut harvest, bubble fishing and restraining a reef shark')

  for (const material of ['BambooBundle', 'Wood', 'Coconut']) {
    const short = structuredClone(beach)
    short.inv[material]--
    await open(short)
    await craftRaft()
    const denied = await read()
    assert.equal(denied.rafts.length, 0, 'Should reject missing ' + material)
    assert.deepEqual(denied.inv, short.inv, 'An incomplete recipe must keep all supplies')
  }
  await open(beach)
  await craftRaft()
  const launched = await snapshot()
  assert.equal(launched.riding, 0)
  assert.equal(launched.rafts.length, 1)
  assert.deepEqual(launched.inv, { ...beach.inv, BambooBundle: 0, Wood: 0, Coconut: 0 })
  assert.equal(launched.p.x, launched.rafts[0].x)
  assert.equal(launched.p.z, launched.rafts[0].z)
  assert.equal(launched.storm, 0)
  console.log('PASS raft recipe requirements, material deductions and auto-boarding')

  // Sail east into open water. Release W far from shore and let weather develop.
  await page.keyboard.down('w')
  await advance(32)
  await page.keyboard.up('w')
  const moving = await snapshot()
  assert(moving.rafts[0].x > launched.rafts[0].x + 8, 'W should move the raft east')
  assert.equal(moving.p.x, moving.rafts[0].x)
  await advance(68)
  const storm = await snapshot()
  assert.equal(storm.riding, 0)
  assert(storm.storm > 0.8 && storm.storm <= 1, 'Expected heavy weather after eight seconds afloat')
  await press('e')
  await advance(2)
  const swimming = await snapshot()
  assert.equal(swimming.riding, -1)
  assert(swimming.p.swimming && !swimming.p.under, 'E in deep water should leave the rider swimming')
  await press('e')
  await advance(2)
  const aboard = await snapshot()
  assert.equal(aboard.riding, 0)
  assert(!aboard.p.swimming && !aboard.p.under)
  await open()
  const restored = await snapshot()
  assert.equal(restored.riding, 0)
  assert.deepEqual(restored.rafts, aboard.rafts)
  assert.equal(restored.storm, aboard.storm)
  assert.deepEqual(restored.inv, aboard.inv)
  console.log('PASS manual sailing, storm, dismount, reboarding and reload')

  const second = structuredClone(beach)
  second.rafts = [{ x: 5.6, z: -2, a: 0.34 }]
  await open(second)
  await craftRaft()
  const fleet = await snapshot()
  assert.equal(fleet.riding, 1)
  assert.equal(fleet.rafts.length, 2)
  assert.deepEqual(fleet.rafts[0], second.rafts[0])
  console.log('PASS more than one craftable raft')

  const voyage = structuredClone(beach)
  Object.assign(voyage, { rafts: [{ x: 8, z: 0, a: 1.57 }], riding: 0, waypoint: 2 })
  Object.assign(voyage.p, { x: 8, y: 1.127, z: 0, facing: 1.57 })
  await open(voyage)
  await press('t')
  await advance(95)
  const arrived = await snapshot()
  assert.equal(arrived.riding, 0)
  assert(Math.hypot(arrived.rafts[0].x - 28, arrived.rafts[0].z - 17) < 3, 'Autopilot should reach 椰湾岛')
  assert(!arrived.visited.includes(2), 'Passing the mooring alone is not a landing')
  await press('e')
  await advance(5)
  const landed = await snapshot()
  assert.equal(landed.riding, -1)
  assert(!landed.p.swimming && !landed.p.under)
  assert(landed.visited.includes(2), 'Landing should record 椰湾岛')
  await open()
  const again = await snapshot()
  assert(again.visited.includes(2))
  assert.equal(again.riding, -1)
  assert.deepEqual(again.inv, landed.inv, 'Reloading must not repeat the island reward')
  console.log('PASS T autopilot, island landing and persistent discovery')
} catch (error) {
  console.error('Last saved state', await read(), 'Browser errors', errors)
  console.error(
    'HUD',
    await page
      .locator('#hud')
      .textContent({ timeout: 300 })
      .catch(() => 'unavailable'),
  )
  throw error
} finally {
  await browser.close()
}
