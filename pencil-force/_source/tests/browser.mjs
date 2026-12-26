// Run after building. Optional argument: node tests/browser.mjs -- "/path/to/game.html"
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { access } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL, fileURLToPath } from 'node:url'

const args = process.argv.slice(2).filter((a) => a !== '--' && a !== '--file')
const file = args[0]
  ? resolve(args[0].replace(/^--file=/, ''))
  : fileURLToPath(new URL('../PENCIL FORCE.html', import.meta.url))
await access(file)
const url = pathToFileURL(file).href
const launch = { headless: true, args: ['--enable-unsafe-swiftshader'] }
const browser = await chromium.launch({ ...launch, channel: 'chrome' }).catch(() => chromium.launch(launch))
const errors = []
const fleet = [
  ['apache', 'AH-64A'],
  ['m4', 'M4A1'],
  ['j20', 'J-20'],
  ['j35', 'J-35'],
  ['j10', 'J-10C'],
]
const label = (slug) => '#fleet button[data-unit="' + slug + '"]'
const mission = (index) => '#list button[data-mission="' + index + '"]'
const frames = (page, n = 2) =>
  page.evaluate(async (n) => {
    while (n--) await new Promise((resolve) => requestAnimationFrame(resolve))
  }, n)

async function ready(page) {
  await page.locator('#menu').waitFor()
  await page.locator('#loading').waitFor({ state: 'hidden' })
  await page.evaluate(() => document.fonts.ready)
  assert.equal(await page.locator('#fleet button').count(), 5)
}
async function open(width, height, hasTouch = false) {
  const page = await browser.newPage({ viewport: { width, height }, hasTouch, offline: true })
  page.on('pageerror', (err) => {
    errors.push(err.message)
    console.error(err)
  })
  page.on('request', (request) => {
    if (/^https?:/i.test(request.url())) errors.push('External request: ' + request.url())
  })
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text().slice(0, 320))
  })
  page.setDefaultTimeout(30000)
  await page.goto(url)
  await ready(page)
  return page
}
async function paintCheck(page) {
  await frames(page)
  const ok = await page.evaluate(() => {
    const hud = document.querySelector('#hud')
    const data = hud.getContext('2d').getImageData(0, 0, hud.width, hud.height).data
    const gl = document.querySelector('#sky').getContext('webgl2')
    return !!gl && !gl.isContextLost() && data.some((value, i) => i % 4 === 3 && value > 64)
  })
  assert.ok(ok, '3D context and visible HUD')
  assert.deepEqual(errors, [])
}
async function pauseAndReturn(page, model) {
  await page.keyboard.press('Escape')
  await page.locator('#modal #home').waitFor()
  assert.match(await page.textContent('#modal h2'), /暂停/)
  assert.ok((await page.textContent('#modal article')).includes(model))
  await page.click('#guide')
  await page.click('#ok')
  await page.click('#ok')
  await page.locator('#modal').waitFor({ state: 'hidden' })
  await frames(page)
  await page.keyboard.press('p')
  await page.click('#home')
  await ready(page)
}
async function inBounds(page, selector) {
  const failed = await page.locator(selector).evaluateAll((els) =>
    els
      .filter((el) => {
        const r = el.getBoundingClientRect()
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
        return (
          !hit ||
          !el.contains(hit) ||
          r.width < 1 ||
          r.height < 1 ||
          r.top < -2 ||
          r.left < -2 ||
          r.right > innerWidth + 2 ||
          r.bottom > innerHeight + 2
        )
      })
      .map((el) => el.id || el.textContent),
  )
  assert.deepEqual(failed, [], 'Clipped or blocked buttons at ' + JSON.stringify(page.viewportSize()))
}

try {
  const page = await open(1200, 720)
  await page.click('#settings')
  await page.selectOption('select[data-setting=quality]', '0')
  await page.click('#ok')
  await page.click('#difficulty button:first-child')
  await page.keyboard.press('ArrowDown')
  assert.equal(await page.getAttribute(mission(1), 'aria-pressed'), 'true')
  await page.keyboard.press('ArrowUp')
  for (const [slug, name] of fleet) {
    await page.click(label(slug))
    assert.equal(await page.getAttribute(label(slug), 'aria-pressed'), 'true')
    assert.equal(await page.textContent('#jetName'), name)
    assert.equal(await page.locator('#list .mission').count(), 7)
    assert.equal(await page.locator('#list .thumb canvas').count(), 7)
    if (slug === 'apache' || slug === 'm4') {
      await page.click('#next')
      assert.notEqual(await page.textContent('#jetName'), name)
      await page.click('#prev')
      assert.equal(await page.textContent('#jetName'), name)
    }
    const index = slug === 'apache' ? 4 : slug === 'm4' ? 0 : slug === 'j20' ? 1 : slug === 'j35' ? 2 : 6
    await page.click(mission(index))
    assert.equal(await page.getAttribute(mission(index), 'aria-pressed'), 'true')
    await page.click('#start')
    await page.locator('#playUI').waitFor()
    await page.locator('#loading').waitFor({ state: 'hidden' })
    await paintCheck(page)
    if (slug === 'apache') {
      await page.keyboard.down('h')
      await page.locator('#modal #home').waitFor({ timeout: 50000 })
      await page.keyboard.up('h')
      assert.match(await page.textContent('#modal h2'), /完成/)
      await page.click('#home')
      await ready(page)
      assert.match(await page.textContent('#best'), /[1-9]/)
    } else {
      await page.keyboard.down('h')
      await frames(page, 3)
      await page.keyboard.up('h')
      await page.keyboard.press('c')
      await page.keyboard.down('z')
      await paintCheck(page)
      await page.keyboard.up('z')
      await page.mouse.move(574, 325)
      await page.mouse.down({ button: 'right' })
      await frames(page)
      await page.mouse.down({ button: 'left' })
      await frames(page)
      await page.mouse.up({ button: 'left' })
      await page.mouse.up({ button: 'right' })
      await page.keyboard.press('c')
      await page.keyboard.press('t')
      await page.keyboard.press('f')
      await paintCheck(page)
      if (slug === 'j10') {
        await page.click('#finish')
        assert.match(await page.textContent('#modal h2'), /完成/)
        await page.click('#home')
        await ready(page)
      } else await pauseAndReturn(page, name)
    }
    console.log(name, 'offline gameplay OK')
  }
  // Fresh HTML load from the same file path, without restoring state in code.
  await page.reload()
  await ready(page)
  assert.equal(await page.getAttribute(label('j10'), 'aria-pressed'), 'true')
  assert.equal(await page.getAttribute(mission(6), 'aria-pressed'), 'true')
  assert.match(await page.textContent('#best'), /[1-9]/)
  await page.click(label('apache'))
  assert.equal(await page.getAttribute(mission(4), 'aria-pressed'), 'true')
  const prior = await page.textContent('#best')
  assert.match(prior, /[1-9]/)
  await page.click('#difficulty button:last-child')
  assert.match(await page.textContent('#best'), / 0$/)
  await page.click('#difficulty button:first-child')
  assert.equal(await page.textContent('#best'), prior)
  await page.click('#settings')
  assert.equal(await page.inputValue('select[data-setting=quality]'), '0')
  await page.close()
  console.log('Saved vehicle, missions, difficulty-specific scores and quality OK')

  const touch = await open(390, 844, true)
  await inBounds(touch, '#fleet button, #list button, #start')
  await touch.tap(label('m4'))
  await touch.tap(mission(0))
  await touch.tap('#start')
  await touch.locator('#stick').waitFor()
  await paintCheck(touch)
  await inBounds(touch, '#stick,#pause,#touch button')
  await touch.tap('#touch [data-key="KeyC"]')
  await touch.tap('#touch [data-key="KeyJ"]')
  await touch.setViewportSize({ width: 852, height: 393 })
  await frames(touch)
  await inBounds(touch, '#stick,#pause,#touch button')
  await touch.tap('#pause')
  await touch.tap('#home')
  await ready(touch)
  await touch.close()
  assert.deepEqual(errors, [])
  console.log('Portrait, landscape and touch controls OK. All checks ran offline.')
} finally {
  await browser.close()
}
