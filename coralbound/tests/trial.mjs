// A public trial must not load, save over or delete the player's regular run.
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1024, height: 700 } })
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  const full = new URL('../index.html', import.meta.url).href
  const read = () => page.evaluate(() => localStorage.getItem('coralbound_save_v1'))
  await page.goto(full)
  await page.keyboard.press('Escape')
  const saved = await read()
  assert.ok(saved)
  await page.goto(full + '?demo=storm')
  assert.match(await page.locator('#goal').textContent(), /椰湾岛.*风暴/)
  await page.keyboard.press('t')
  await page.waitForFunction(() => document.querySelector('#goal').textContent.includes('驶向椰湾岛'))
  await page.keyboard.press('Escape')
  assert.equal(await read(), saved)
  await Promise.all([page.waitForEvent('load'), page.locator('[data-do="restart"]').click()])
  assert.equal(await read(), saved)
  await page.keyboard.press('Escape')
  await Promise.all([page.waitForURL(full), page.locator('[data-do="full"]').click()])
  assert.match(await page.locator('#goal').textContent(), /搭建营火/)
  assert.equal(await read(), saved)
  assert.deepEqual(errors, [])
  console.log('PASS storm preview, sailing, preview restart and return without modifying the original save')
} finally {
  await browser.close()
}
