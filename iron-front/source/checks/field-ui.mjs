import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome', args: ['--ignore-gpu-blocklist', '--enable-webgl'] })
const p = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = []
p.on('pageerror', (e) => {
  console.log(e.stack.slice(0, 600))
  errors.push(e.message)
})
p.on('console', (m) => {
  if (m.type() === 'error') console.log(m.text().slice(0, 250))
})
const snap = async (name) => {
  await p.screenshot({ path: '/tmp/front-' + name + '.jpg', quality: 94 })
}
const wait = (ms) => p.waitForTimeout(ms)
const key = (s) => p.keyboard.press(s)
const state = () =>
  p.evaluate(() => {
    const a = window.matchApp,
      g = a.game
    return {
      sel: a.selection.map((u) => u.kind),
      driver: a.driver?.id,
      mode: a.mode,
      cover: a.selection.map((u) => u.coverId),
      enter: a.selection.map((u) => u.enterId),
      hp: g.covers.slice(0, 2).map((c) => c.hp),
      time: g.time,
      intent: a.intent,
      shots: g.strikes?.length || 0,
      cd: g.bank.strikeCD,
    }
  })
const at = async (obj, action = 'click') => {
  const pos = await p.evaluate((k) => {
    const a = window.matchApp,
      g = a.game,
      v = a.view
    let c = typeof k === 'number' ? g.covers[k] : g.mobile.find((u) => u.kind === k)
    const t = v.project(c.x, c.y + (c.def ? Math.min(c.def.h * 0.45, 3) : c.kind === 'house' ? 2.1 : 0.42), c.z)
    return {
      ...t,
      pick: v.pick(t.x, t.y)?.kind,
      hit: v.field.pick(t.x, t.y, v.pointAt(t.x, t.y))?.id,
      element: document.elementFromPoint(t.x, t.y)?.id,
    }
  }, obj)
  console.log(action, obj, JSON.stringify(pos))
  assert.ok(pos.on)
  await p.mouse[action](pos.x, pos.y, { delay: 30 })
}
const forward = (seconds) =>
  p.evaluate((s) => {
    const a = window.matchApp
    for (let i = 0; i < s * 20; i++) a.game.tick(0.05)
  }, seconds)
try {
  await p.goto('http://127.0.0.1:5198/')
  await p.waitForFunction(() => !!window.matchApp, null, { timeout: 10000 })
  await wait(500)
  await snap('command')
  console.log('initial', await state())
  await at('rifle', 'dblclick')
  assert.deepEqual((await state()).sel, ['rifle', 'rifle', 'rifle'])
  await p.keyboard.down('Shift')
  await at('tank', 'dblclick')
  await p.keyboard.up('Shift')
  assert.deepEqual((await state()).sel, ['rifle', 'rifle', 'rifle', 'tank', 'tank', 'tank'])
  await snap('formation')
  await at('rifle', 'dblclick')
  await key('k')
  assert.equal((await state()).intent, 'shelter')
  await at(0)
  console.log('ordered', await state())
  await forward(12)
  await wait(200)
  console.log('inside', await state())
  await snap('garrison')
  assert.deepEqual((await state()).cover, [1, 1, 1])
  await key('2')
  await wait(300)
  await snap('house')
  await key('e')
  assert.equal((await state()).cover[0], 0)
  await key('e')
  await p.waitForFunction(() => window.matchApp.driver?.coverId === 1, null, { timeout: 6000 })
  await key('e')
  assert.equal((await state()).cover[0], 0)
  await key('1')
  await wait(200)
  await p.locator('#unit img').dblclick()
  assert.equal((await state()).sel.length, 3)
  await key('k')
  await p.evaluate(() => {
    const a = window.matchApp,
      v = a.view,
      c = a.game.covers[1]
    v.focus = { x: c.x, z: c.z }
    v.zoom = v.range = 55
    v.yaw = 0.3
  })
  await wait(260)
  await at(1)
  await forward(12)
  await wait(350)
  console.log('in trench', await state())
  assert.deepEqual((await state()).cover, [2, 2, 2])
  await key('2')
  await wait(240)
  await snap('trench')
  await key('1')
  await p.evaluate(() => {
    const a = window.matchApp
    a.view.yaw = 0.5
    a.view.focus = { x: a.game.covers[1].x, z: a.game.covers[1].z }
    a.view.zoom = a.view.range = 58
  })
  await wait(200)
  await key('y')
  assert.equal((await state()).intent, 'strike')
  await p.evaluate(() => window.matchApp.ops.strike({ x: 130, z: -120 }))
  assert.equal((await state()).shots, 0)
  assert.equal((await state()).intent, 'strike')
  await at(1)
  assert.equal((await state()).shots, 1)
  assert.ok((await state()).cd > 47)
  await p.waitForFunction(
    () => {
      const g = window.matchApp.game,
        m = g.strikes[0]
      return m && g.time - m.launchedAt > m.flight - 0.85
    },
    null,
    { timeout: 14000 },
  )
  await snap('missile')
  await p.waitForFunction(() => window.matchApp.game.covers[1].hp === 0, null, { timeout: 5000 })
  await wait(310)
  await snap('impact')
  console.log('detonation', await state())
  assert.equal((await state()).cover[0], 0)
  await forward(4)
  await wait(1950)
  await snap('ruins')
  await key('y')
  assert.equal((await state()).intent, '')
  await p.evaluate(() => {
    const a = window.matchApp,
      v = a.view,
      c = a.game.covers[0]
    v.focus = { x: c.x, z: c.z }
    v.zoom = v.range = 60
    a.select(a.game.mobile.filter((u) => u.kind === 'tank'))
  })
  await wait(250)
  await key('x')
  await at(0)
  await forward(9)
  assert.ok((await state()).hp[0] < 490)
  const ideal = await p.evaluate(() => {
    const a = window.matchApp,
      g = a.game,
      u = g.spawn('rifle', 0, 65, 75)
    g.updateEconomy()
    const enemy = g.spawn('rifle', 1, u.x + 2, u.z - 8)
    g.fire(enemy, u, u)
    a.game.running = false
    return u.id
  })
  await key('4')
  assert.equal((await state()).driver, ideal)
  assert.equal((await state()).mode, 2)
  await wait(240)
  await snap('front')
  await key('1')
  console.log('UI orders and destruction passed')
  assert.deepEqual(errors, [])
} catch (e) {
  console.log(await state().catch(() => null))
  await snap('error')
  throw e
} finally {
  await browser.close()
}
