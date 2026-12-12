import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
mkdirSync('previews', { recursive: true })
const url = pathToFileURL(resolve('dist/index.html')).href
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
})
const errors = []
async function testPage(size, mobile = false) {
  const page = await browser.newPage({ viewport: size, hasTouch: mobile, isMobile: mobile, offline: true })
  page.on('pageerror', (e) => {
    errors.push(e)
    console.error(e)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text())
      console.error(m.text().slice(0, 300))
    }
  })
  // Step close to the simulation's frame limit, without skipping any game state.
  if (!mobile)
    await page.addInitScript(() => {
      const raf = window.requestAnimationFrame.bind(window)
      let offset = 0
      window.requestAnimationFrame = (cb) =>
        raf((now) => {
          if (cb.toString().includes('document.hidden') && cb.toString().includes('requestAnimationFrame('))
            offset += 95
          cb(now + offset)
        })
    })
  await page.goto(url)
  await page.evaluate(() => document.fonts.ready)
  return page
}
async function screenshot(page, file) {
  await page.screenshot({ path: 'previews/' + file + '.jpg', quality: 93 })
}
try {
  const page = await testPage({ width: 1080, height: 660 })
  for (const [search, mode, course] of [
    ['?mode=avalanche&course=storm', '1', '2'],
    ['?mode=freestyle&course=sunset', '2', '1'],
    ['?mode=unknown&course=storm', '0', '2'],
    ['?mode=avalanche&course=invalid', '1', '0'],
    ['?course=sunset', '0', '1'],
    ['?mode=freestyle', '2', '0'],
    ['?mode=race&course=summit', '0', '0'],
    ['', '0', '0'],
  ]) {
    await page.goto(url + search)
    assert.equal(await page.getAttribute('#modes [aria-pressed="true"]', 'data-mode'), mode)
    assert.equal(await page.getAttribute('#menu', 'data-course'), course)
    assert.ok(await page.isVisible('#start'))
    assert.ok(await page.isHidden('#hud'))
    assert.ok(await page.isHidden('#loading'))
  }
  const click = (s) => page.locator('#' + s).click()
  await click('guide')
  await page.keyboard.press('Escape')
  await click('settings')
  await page.locator('[data-pref=music]').click()
  await page.locator('[data-pref=quality]').click()
  await click('close')
  await click('volume')
  await click('next')
  await click('next')
  assert.match(await page.innerText('#courseName'), /风暴山脊/)
  await click('courseName')
  await page.locator('[data-trail="0"]').click()
  await click('start')
  await page.waitForSelector('#hud:visible')
  await page.keyboard.down('ArrowUp')
  await page.waitForFunction(() => Number(document.querySelector('#speed').innerText) > 64)
  await page.keyboard.press('Escape')
  assert.match(await page.innerText('#sheet'), /已暂停/)
  await click('resume')
  await page.keyboard.up('ArrowUp')
  await page.keyboard.down('ArrowUp')
  await page.waitForFunction(() => Number(document.querySelector('#speed').innerText) > 100)
  await page.keyboard.down('ArrowRight')
  await page.waitForFunction(() => document.querySelector('#toast').innerText.includes('碰撞'))
  await page.keyboard.up('ArrowRight')
  console.log('Checked menus, steering, collision, pause and resume.')
  await page.waitForSelector('#sheet[open]', { timeout: 120000 })
  assert.match(await page.innerText('#sheet'), /个人新纪录/)
  console.log(await page.innerText('#sheet'))
  await screenshot(page, 'result')
  await page.keyboard.up('ArrowUp')
  await click('again')
  await page.waitForSelector('#loading', { state: 'hidden' })
  await click('pause')
  await click('home')
  await page.reload()
  await click('records')
  assert.match(await page.innerText('#sheet'), /0\d:\d\d\.\d\d/)
  await click('close')
  assert.equal(await page.getAttribute('#volume', 'aria-pressed'), 'false')
  await click('volume')
  console.log('Checked offline race and records on reload.')
  await page.locator('[data-mode="1"]').click()
  await click('start')
  await page.waitForSelector('#hud:visible')
  await page.keyboard.down('ArrowDown')
  await page.waitForFunction(
    () => document.querySelector('#mirror').className === 'red',
    {},
    { timeout: 30000 },
  )
  await screenshot(page, 'danger')
  await page.waitForSelector('#sheet[open]', { timeout: 30000 })
  assert.match(await page.innerText('#sheet'), /被雪崩追上/)
  await page.keyboard.up('ArrowDown')
  await click('home')
  console.log('Checked loss to avalanche.')
  await page.locator('[data-mode="2"]').click()
  await click('next')
  await click('start')
  await page.waitForSelector('#hud:visible')
  await page.waitForFunction(() => Number(document.querySelector('#speed').innerText) > 45)
  await page.keyboard.press('Space')
  await page.keyboard.down('ArrowLeft')
  await page.waitForFunction(() => parseInt(document.querySelector('#stat b').textContent) > 0)
  assert.ok(parseInt(await page.textContent('#stat b')) >= 360)
  console.log('Checked freestyle spin scoring.')
  await page.close()
  const phone = await testPage({ width: 390, height: 844 }, true)
  await phone.locator('[data-mode="1"]').tap()
  await phone.locator('#start').tap()
  await phone.waitForSelector('#touch:visible')
  const cdp = await phone.context().newCDPSession(phone)
  const pos = async (key, id) => {
    const { x, y, width, height } = await phone.locator('[data-key="' + key + '"]').boundingBox()
    return { x: x + width / 2, y: y + height / 2, id }
  }
  const up = await pos('ArrowUp', 1),
    left = await pos('ArrowLeft', 2)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [up] })
  await phone.waitForFunction(() => Number(document.getElementById('speed').innerText) > 80)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [up, left] })
  await phone.waitForTimeout(220)
  await screenshot(phone, 'touch')
  assert.equal(await phone.locator('#touch .held').count(), 2)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await phone.waitForTimeout(120)
  assert.equal(await phone.locator('#touch .held').count(), 0)
  const rear = await pos('KeyC', 3)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [rear] })
  await phone.waitForFunction(() => document.getElementById('mirror').style.opacity === '0')
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await phone.waitForFunction(() => document.getElementById('mirror').style.opacity === '1')
  await phone.locator('#pause').tap()
  await phone.locator('#home').tap()
  assert.equal(errors.length, 0)
  console.log('Checked mobile simultaneous touch input, release and menu return. Browser tests passed.')
} finally {
  await browser.close()
}
