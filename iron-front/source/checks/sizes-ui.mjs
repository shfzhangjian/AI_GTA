import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-webgl', '--ignore-gpu-blocklist'] })
const p = await browser.newPage({
  viewport: { width: 1024, height: 768 },
  hasTouch: true,
  isMobile: true,
  deviceScaleFactor: 1,
})
const errors = []
p.on('pageerror', (e) => {
  console.error(e.message)
  errors.push(e.message)
})
p.on('console', (m) => {
  if (m.type() === 'error') {
    console.error(m.text().slice(0, 380))
    errors.push(m.text().slice(0, 90))
  }
})
const cdp = await p.context().newCDPSession(p)
const touch = (type, ...points) =>
  cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y], id) => ({ x, y, id: id + 1 })) })
const snapshot = async (name) => {
  await p.waitForTimeout(300)
  await p.screenshot({ path: '/tmp/sizes-' + name + '.jpg', quality: 93 })
}
const state = () =>
  p.evaluate(() => {
    const a = window.matchApp,
      v = a.view,
      pt = v.pointAt(442, 340)
    return {
      size: a.mapSize,
      zoom: v.zoom,
      range: v.range,
      focus: { ...v.focus },
      anchor: [pt.x, pt.z],
      intent: a.intent,
      running: a.game.running,
      selected: a.selection.map((u) => u.id),
      touches: a.touches.size,
      drag: !!a.drag,
      mask: v.recon.mask.canvas.width,
      max: v.maxZoom,
    }
  })
async function pinch(before, after, x = 442, y = 340, cancel = false) {
  await touch('touchStart', [x - before, y])
  await touch('touchStart', [x - before, y], [x + before, y])
  for (let i = 1; i <= 6; i++) {
    const d = before + ((after - before) * i) / 6
    await touch('touchMove', [x - d, y], [x + d, y])
  }
  if (cancel) await touch('touchCancel')
  else {
    await touch('touchEnd', [x - after, y])
    await touch('touchEnd')
  }
  await p.waitForTimeout(140)
}
try {
  await p.goto('http://127.0.0.1:5198/')
  await p.waitForFunction(() => window.matchApp)
  assert.equal((await state()).size, 350)
  await p.tap('#mapName')
  await p.tap('[data-size="1000"]')
  await snapshot('menu')
  assert.equal(await p.locator('[data-size][aria-pressed=true]').getAttribute('data-size'), '1000')
  await p.tap('[data-start]')
  await p.waitForFunction(() => window.matchApp.mapSize === 1000 && document.querySelector('#boot').hidden)
  const before = await state()
  console.log('before', before)
  assert.equal(before.mask, 1000)
  assert.ok(before.focus.z > 250)
  await snapshot('tablet')
  await p.tap('[data-drawer=battleTools]')
  await pinch(50, 100)
  assert.equal(await p.locator('#battleTools').isVisible(), false)
  const after = await state()
  console.log('after', after)
  assert.ok(Math.abs(after.zoom - 31) < 1)
  assert.ok(Math.hypot(...after.anchor.map((x, i) => x - before.anchor[i])) < 1.5)
  assert.equal(after.touches, 0)
  assert.equal(after.running, false)
  assert.equal(after.drag, false)
  assert.deepEqual(after.selected, before.selected)
  await snapshot('near')
  await p.keyboard.press('y')
  assert.equal((await state()).intent, 'strike')
  await pinch(52, 76)
  assert.equal((await state()).intent, 'strike')
  assert.equal((await state()).running, false)
  await p.keyboard.press('Escape')
  assert.equal((await state()).intent, '')
  await pinch(50, 160)
  assert.equal((await state()).zoom, 24)
  await pinch(175, 32)
  await pinch(175, 30)
  const far = await state()
  assert.equal(far.zoom, far.max)
  assert.equal(far.running, false)
  await snapshot('far')
  await p.tap('[data-zoom="in"]')
  assert.ok((await state()).zoom < far.max)
  await p.tap('[data-zoom="out"]')
  assert.equal((await state()).zoom, far.max)
  await p.waitForTimeout(500)
  await pinch(110, 160, 510, 322, true)
  assert.equal((await state()).touches, 0)
  const old = (await state()).focus
  await touch('touchStart', [510, 330])
  await touch('touchMove', [650, 330])
  await touch('touchEnd')
  await p.waitForTimeout(160)
  assert.notDeepEqual((await state()).focus, old)
  const mini = await p.locator('#mini').boundingBox()
  await p.touchscreen.tap(mini.x + mini.width * 0.87, mini.y + mini.height * 0.2)
  const target = (await state()).focus
  assert.ok(Math.abs(target.x - 370) < 10 && Math.abs(target.z + 300) < 10)
  await p.setViewportSize({ width: 768, height: 1024 })
  await p.waitForTimeout(200)
  await pinch(45, 108, 385, 450)
  assert.equal((await state()).running, false)
  await p.keyboard.press('Space')
  await p.waitForTimeout(130)
  await snapshot('portrait')
  await p.tap('#mapName')
  await p.tap('[data-size="280"]')
  await p.tap('[data-map="1"]')
  await p.tap('[data-editmap]')
  await p.tap('[data-edit="play"]')
  assert.equal(await p.locator('[data-size][aria-pressed=true]').getAttribute('data-size'), '280')
  await p.tap('[data-start]')
  await p.waitForFunction(() => window.matchApp.mapSize === 280)
  assert.equal((await state()).mask, 280)
  await pinch(40, 80, 385, 464)
  assert.ok(Math.abs((await state()).zoom - 31) < 1)
  await p.tap('[data-act="move"]')
  await p.touchscreen.tap(405, 390)
  await p.waitForTimeout(200)
  assert.ok((await state()).running)
  assert.deepEqual(errors, [])
  console.log('Tablet gestures, bounds, minimap and custom size passed')
} finally {
  await browser.close()
}
