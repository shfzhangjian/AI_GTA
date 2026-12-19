import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome', args: ['--ignore-gpu-blocklist', '--enable-webgl'] })
const p = await browser.newPage({ viewport: { width: 1600, height: 950 } })
const errors = []
p.on('pageerror', (e) => {
  console.log(e)
  errors.push(e.message)
})
p.on('console', (m) => {
  if (m.type() === 'error') {
    errors.push(m.text())
    console.log(m.text().slice(0, 500))
  }
})
const snap = async (name) => {
  await p.waitForTimeout(300)
  await p.screenshot({ path: '/tmp/kit-' + name + '.jpg', quality: 96 })
}
try {
  await p.goto('http://127.0.0.1:5198/')
  await p.waitForFunction(() => !!window.matchApp, null, { timeout: 16000 })
  const info = () =>
    p.evaluate(() => {
      const a = window.matchApp,
        g = a.game,
        d = a.driver || a.selection[0],
        mesh = d.model.root.children[0]
      return {
        model: d.kind,
        lod: mesh.userData.close,
        tris: mesh.geometry.index.count / 3,
        angle: a.orbit?.angle,
        look: a.look,
        distance: a.view.followDistance,
        relay: g.nodes[0].flag.parent.getObjectByName('dish').rotation.y,
      }
    })
  await snap('command')
  const before = await info()
  console.log(before)
  assert.equal(before.lod, false)
  await p.keyboard.press('3')
  await snap('shoulder')
  const play = await info()
  assert.equal(play.lod, true)
  assert.ok(play.tris > 28000)
  assert.notEqual(play.relay, before.relay)
  await p.mouse.move(801, 454)
  await p.keyboard.down('Alt')
  const original = await info()
  await p.mouse.move(352, 452, { steps: 10 })
  await p.mouse.wheel(0, -220)
  await p.mouse.wheel(0, -180)
  await snap('portrait')
  await p.keyboard.press('u')
  assert.equal(await p.isVisible('#overlay'), false)
  assert.equal(await p.isVisible('#stage canvas'), true)
  await snap('clean')
  await p.keyboard.press('u')
  assert.equal(await p.isVisible('#overlay'), true)
  const zoom = await info()
  console.log(zoom)
  assert.ok(Math.abs(zoom.angle - original.angle) > 1.9 && zoom.distance < 0.77)
  assert.equal(zoom.look, original.look)
  await p.mouse.down()
  await p.mouse.up()
  await p.keyboard.up('Alt')
  assert.equal((await info()).angle, undefined)
  assert.equal((await info()).look, original.look)
  await snap('pack')
  await p.keyboard.press('2')
  await snap('weapon')
  for (const kind of ['at', 'engineer']) {
    await p.evaluate((k) => {
      const a = window.matchApp
      a.switch(
        3,
        a.game.mobile.find((u) => u.kind === k),
      )
    }, kind)
    await snap(kind)
  }
  await p.keyboard.press('1')
  await p.evaluate(() => {
    const a = window.matchApp,
      v = a.view,
      n = a.game.nodes[1]
    a.game.fog = false
    v.focus = { x: n.x, z: n.z }
    v.zoom = v.range = 45
    v.yaw = 0.88
    v.tilt = -0.26
  })
  await snap('relay')
  for (const i of [1, 2, 3, 4, 5]) {
    if (i === 4)
      await p.evaluate(() => {
        window.matchApp.high = false
      })
    await p.evaluate((i) => {
      const a = window.matchApp
      a.start(i, 1)
      a.switch(3)
    }, i)
    await snap('biome' + i)
    if (i === 1) {
      await p.evaluate(() => {
        const a = window.matchApp,
          u = a.driver,
          w = a.game.w
        u.x = 8
        u.z = 60
        u.y = w.heightAt(u.x, u.z)
        a.look = -1.2
      })
      await p.keyboard.down('w')
      await p.waitForFunction(() => window.matchApp.view.fx.prints.length >= 3, null, { timeout: 6500 })
      await p.keyboard.up('w')
      await p.evaluate(() => {
        const a = window.matchApp
        a.orbit = { angle: a.look + 0.18, elevation: 0.68 }
        a.view.followGoal = 1.63
      })
      await snap('snowprints')
      const error = await p.evaluate(() => {
        const a = window.matchApp,
          mesh = a.driver.contact
        const pos = mesh.geometry.attributes.position
        let e = 0
        for (let i = 0; i < pos.count; i++) {
          const p = mesh.position.clone().fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld)
          e = Math.max(e, Math.abs(p.y - a.game.w.surfaceAt(p.x, p.z) - 0.022))
        }
        return e
      })
      assert.ok(error < 0.001, 'Contact shadow no longer follows the slope')
    }
  }
  assert.deepEqual(errors, [])
  console.log('Field kit and freelook PASS')
} finally {
  await browser.close()
}
