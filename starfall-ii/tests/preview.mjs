// Record the shipping game through its normal buttons and keyboard controls.
// Drive only the frame clock to keep 30 fps even on a software WebGL device.
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const sample = process.argv.includes('--sample')
const dir = sample ? 'shots/scout' : 'shots/preview'
mkdirSync(dir, { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome', headless: true, args: ['--enable-unsafe-swiftshader'],
})
let count = 0
async function fight(hero, map, begin, frames, keys) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.addInitScript(() => {
    let now = 1000, id = 0, queue = new Map()
    window.requestAnimationFrame = fn => { queue.set(++id, fn); return id }
    window.cancelAnimationFrame = i => queue.delete(i)
    performance.now = () => now
    window.step = n => {
      for (let i = 0; i < n; i++) {
        now += 1000 / 30
        const next = queue
        queue = new Map()
        for (const fn of next.values()) fn(now)
      }
    }
  })
  await page.goto(pathToFileURL(process.cwd() + '/index.html').href)
  await page.waitForFunction(() => !document.querySelector('#menu').hidden, null, { polling: 50 })
  await page.evaluate(({ hero, map }) => {
    const click = s => document.querySelector(s).click()
    click('[data-id="' + hero + '"]')
    click('#battleMode')
    click('[data-map="' + map + '"]')
    click('#start')
  }, { hero, map })
  await page.waitForFunction(() => !document.querySelector('#battle').hidden, null, { polling: 50 })
  for (let i = 0; i < begin + frames; i++) {
    if (keys[i]) {
      for (const key of keys[i].split(' ')) {
        if (key.startsWith('+')) await page.keyboard.down(key.slice(1))
        else if (key.startsWith('-')) await page.keyboard.up(key.slice(1))
        else await page.keyboard.press(key)
      }
    }
    const capture = sample ? i % 30 === 0 : i >= begin
    await page.evaluate(() => window.step(1))
    if (capture) {
      const label = sample ? hero + '-' + i : 'f' + String(count++).padStart(4, '0')
      await page.screenshot({ path: dir + '/' + label + '.jpg', type: 'jpeg', quality: 95 })
      if (i % 30 === 0) console.log(label, await page.locator('#score').innerText())
    }
    assert.deepEqual(errors, [])
  }
  await page.close()
}
try {
  await fight('sun', 1, 151, 120, {
    0: '+w +d', 179: 'q', 198: 'e +Space', 208: '-w -d', 227: 'r', 249: 'f',
  })
  await fight('frost', 0, 218, 120, {
    0: '+w +d', 242: '-w -d +Space', 246: 'q', 297: 'e', 305: 'f',
  })
  await fight('storm', 1, 195, 120, {
    0: '+w +d', 192: '-w -d +Space', 211: 'e', 228: 'q', 244: 'r', 285: 'f',
  })
  if (!sample) assert.equal(count, 360)
} finally {
  await browser.close()
}
