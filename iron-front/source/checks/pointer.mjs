import assert from 'node:assert/strict'
import { chromium } from 'playwright'
const b = await chromium.launch({ channel: 'chrome' })
const p = await b.newPage()
p.on('console', (m) => console.log(m.text().slice(0, 200)))
p.on('pageerror', (m) => console.log(m))
await p.addInitScript(() => {
  const native = Element.prototype.requestPointerLock
  Element.prototype.requestPointerLock = function () {
    const r = native.call(this)
    r.then(
      () => console.log('lock request granted'),
      (e) => console.log(e.message),
    )
    return r
  }
  for (let k of [
    'blur',
    'focus',
    'pointerlockchange',
    'pointerlockerror',
    'mousedown',
    'mouseup',
    'pointerdown',
    'pointerup',
    'pointercancel',
  ])
    window.addEventListener(k, (e) => console.log(k, document.pointerLockElement?.id, document.hasFocus()), true)
})
await p.goto('http://127.0.0.1:5198')
await p.waitForFunction(() => !!window.matchApp)
await p.keyboard.press('3')
await p.mouse.click(605, 344)
await p.waitForTimeout(700)
const before = await p.evaluate(() => matchApp.look)
console.log('aim', before)
await p.mouse.move(740, 355)
await p.waitForTimeout(500)
const after = await p.evaluate(() => matchApp.look)
console.log('after movement', after)
assert.ok(Math.abs(after - before) > 0.02)
await b.close()
