// Run node tests/views.mjs after building the offline game.
// The fresh browser context keeps the user's actual saved game untouched.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-unsafe-swiftshader'] })
const context = await browser.newContext({ viewport: { width: 1024, height: 680 } })
const page = await context.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 300))
})
page.setDefaultTimeout(4500)

// Start on the beach facing east towards an oyster. The walking,
// swimming, diving and ascent below all use the regular player controls.
const legacy = {
  p: {
    x: 0,
    y: 1.44,
    z: -5,
    under: false,
    swimming: false,
    facing: Math.PI / 2,
    hp: 91,
    food: 82,
    water: 76,
    air: 100,
  },
  inv: { Wood: 4, Stone: 2, Fish: 1, Coconut: 1, Oyster: 0 },
  built: [{ name: 'Firepit', x: 0, y: 0.62, z: 0, r: 0 }],
  taken: {},
  hour: 9.25,
  won: false,
  muted: true,
  yaw: Math.PI / 2,
}
const storageKey = 'coralbound_save_v1'
await page.addInitScript((storageKey) => {
  // Seed on the incoming page, after the outgoing page's pagehide autosave.
  const fixture = sessionStorage.getItem('preCameraSave')
  if (fixture) {
    localStorage.setItem(storageKey, fixture)
    sessionStorage.removeItem('preCameraSave')
  }
  let queue = [],
    now
  window.requestAnimationFrame = (callback) => queue.push(callback)
  window.advance = (n) => {
    now ??= performance.now()
    while (n-- > 0) {
      now += 80
      const frame = queue
      queue = []
      frame.forEach((callback) => callback(now))
    }
  }
}, storageKey)

const advance = (n = 1) => page.evaluate((n) => window.advance(n), n)
const press = (key) => page.keyboard.press(key)
async function hold(key, count) {
  await page.keyboard.down(key)
  await advance(count)
  await page.keyboard.up(key)
}
async function snapshot() {
  await press('Escape')
  assert.match(await page.locator('#panel').textContent(), /暂停/)
  const state = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), storageKey)
  await press('Escape')
  return state
}
async function view(expected) {
  await advance()
  assert.deepEqual(errors, [])
  assert.equal(await page.locator('body').getAttribute('data-view'), expected)
  // Let any CSS fade finish. Numeric polling avoids depending on the game's RAF clock.
  await page.waitForFunction(
    (expected) => {
      const overlay = document.getElementById('goggles')
      if (!overlay) return expected !== 'mask'
      const css = getComputedStyle(overlay)
      const visible = css.display !== 'none' && css.visibility !== 'hidden' && Number(css.opacity) > 0
      return visible === (expected === 'mask')
    },
    expected,
    { polling: 40, timeout: 1800 },
  )
}
async function cameraButton() {
  const button = page.locator('[data-do="camera"]:visible').first()
  const box = await button.boundingBox()
  assert(box, 'Expected a visible camera control')
  // A real pointer click also catches a mask accidentally blocking the HUD.
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
}

try {
  await page.goto(new URL('../index.html', import.meta.url).href)
  await view('third')
  await press('v')
  await view('first')
  await cameraButton()
  await view('third')
  console.log('PASS fresh game, V and camera control on land')

  await page.evaluate((save) => sessionStorage.setItem('preCameraSave', JSON.stringify(save)), legacy)
  await page.reload()
  await view('third')
  const restored = await snapshot()
  for (const [item, amount] of Object.entries(legacy.inv)) assert.equal(restored.inv[item], amount)
  assert.deepEqual(restored.built, legacy.built)
  assert.equal(restored.p.z, legacy.p.z)
  // Grant the crafted diving equipment without pre-setting either camera choice.
  await page.evaluate((save) => sessionStorage.setItem('preCameraSave', JSON.stringify(save)), {
    ...legacy,
    gear: true,
  })
  await page.reload()
  await view('third')
  assert.equal((await snapshot()).gear, true)
  await hold('w', 39)
  await view('third')
  const sea = await snapshot()
  assert(sea.p.swimming && !sea.p.under && sea.p.x > 9)
  await hold('q', 16)
  await view('mask')
  const submerged = await snapshot()
  assert(submerged.p.under && submerged.p.air < sea.p.air)
  assert.match(await page.locator('#actions').textContent(), /采集珍珠/)
  await press('e')
  await advance()
  assert.equal((await snapshot()).inv.Oyster, 1)
  console.log('PASS legacy progress, walking into the sea, default mask and collecting a pearl')

  await press('v')
  await view('third')
  assert((await snapshot()).p.under)
  await hold('Space', 18)
  await view('third')
  assert(!(await snapshot()).p.under)
  await hold('q', 7)
  await view('third')
  assert((await snapshot()).p.under)
  await page.reload()
  await view('third')
  const reloaded = await snapshot()
  assert(reloaded.p.under)
  assert.equal(reloaded.inv.Oyster, 1)
  await cameraButton()
  await view('mask')
  await hold('Space', 12)
  await view('third')
  assert(!(await snapshot()).p.under)
  console.log('PASS third-person diving preference across dives and reload, mask button and surfacing')

  await press('v')
  await view('first')
  await page.reload()
  await view('first')
  await hold('q', 7)
  await view('mask')
  await press('v')
  await view('third')
  await hold('Space', 12)
  await view('first')
  await hold('s', 39)
  await view('first')
  const land = await snapshot()
  assert(!land.p.swimming && !land.p.under)
  assert.equal(land.inv.Oyster, 1)
  assert.deepEqual(land.built, legacy.built)
  assert.deepEqual(errors, [])
  console.log('PASS independent surface and dive camera choices, persistence and return to shore')
} finally {
  await browser.close()
}
