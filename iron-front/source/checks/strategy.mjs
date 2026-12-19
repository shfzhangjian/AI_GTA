import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-webgl', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
const failures = []
p.on('pageerror', (e) => {
  console.log(e.stack)
  failures.push(e.message)
})
p.on('console', (m) => {
  if (m.type() === 'error') {
    console.log(m.text().slice(0, 400))
    failures.push(m.text().slice(0, 80))
  }
})
const shot = async (name) => {
  await p.waitForTimeout(350)
  await p.screenshot({ path: '/tmp/iron-' + name + '.jpg', quality: 95 })
}
const info = () =>
  p.evaluate(() => {
    const a = window.matchApp,
      g = a.game,
      v = a.view
    return {
      map: a.mapInfo.name,
      angle: a.look,
      pitch: a.pitch,
      yaw: v.yaw,
      tilt: v.tilt,
      mode: a.mode,
      lock: !!document.pointerLockElement,
      cash: g.money,
      mined: g.bank.mined,
      cargo: g.mobile.find((u) => u.kind === 'miner')?.cargo,
      selected: a.selection[0]?.kind,
      hidden: g.units.filter((u) => u.team !== 0 && u.concealed).length,
      visible: g.units.filter((u) => u.team !== 0 && !u.concealed).length,
    }
  })
try {
  await p.goto('http://127.0.0.1:5198/')
  await p.waitForFunction(() => !!window.matchApp, null, { timeout: 16000 })
  assert.equal((await info()).visible, 0)
  await p.mouse.move(600, 401)
  await p.mouse.down({ button: 'middle' })
  await p.mouse.move(784, 480, { steps: 5 })
  await p.mouse.up({ button: 'middle' })
  let result = await info()
  console.log('command mouse', result)
  assert.ok(Math.abs(result.yaw - 0.49) > 0.3 && result.tilt > 0.05)
  await p.keyboard.press('2')
  await p.waitForTimeout(450)
  const initial = await info()
  await p.mouse.move(590, 400, { steps: 10 })
  await p.waitForTimeout(350)
  result = await info()
  console.log('free look', initial.angle, result.angle, result.lock)
  assert.ok(Math.abs(initial.angle - result.angle) > 0.15 && Math.abs(result.pitch - initial.pitch) > 0.05)
  await p.keyboard.press('3')
  const chase = await info()
  await p.mouse.move(840, 340, { steps: 8 })
  assert.ok(Math.abs((await info()).angle - chase.angle) > 0.15)
  await p.keyboard.press('1')
  await p.keyboard.press('p')
  await p.waitForSelector('#lookSpeed')
  await p.click('#edgePan')
  await p.click('footer [data-close]')
  await p.keyboard.press('m')
  await p.fill('#startCash', '0')
  await p.click('[data-editmap]')
  await p.fill('.ce-name', '北岭矿脉')
  await p.fill('.ce-seed', '82913')
  await p.click('[data-climate=alpine]')
  await p.click('[data-edit=save]')
  await shot('editor')
  await p.click('[data-edit=play]')
  await shot('setup')
  assert.equal(await p.inputValue('#startCash'), '0')
  await p.click('[data-start]')
  await p.waitForFunction(() => matchApp.map === -1 && !matchApp.paused)
  result = await info()
  console.log('Custom match', result)
  assert.equal(result.cash, 0)
  assert.equal(result.map, '北岭矿脉')
  await p.keyboard.press('l')
  assert.equal((await info()).selected, 'miner')
  await p.click('[data-act=dispatch]')
  await p.evaluate(() => {
    const a = matchApp
    for (let j = 0; j < 111; j++) a.game.tick(0.05)
  })
  await shot('ore')
  console.log('mining', await info())
  await p.evaluate(() => {
    const a = matchApp
    for (let j = 0; j < 263; j++) a.game.tick(0.05)
  })
  await shot('refinery')
  assert.ok((await info()).mined >= 600)
  await p.keyboard.press('2')
  await shot('minercab')
  await p.keyboard.press('3')
  await shot('miner')
  await p.keyboard.press('1')
  await p.evaluate(() => {
    const a = matchApp
    a.view.focus = { x: 13, z: -8 }
    a.view.range = a.view.zoom = 165
    a.view.yaw = 0.34
  })
  await shot('fog')
  const history = await p.evaluate(() => {
    const a = matchApp,
      g = a.game,
      v = a.view,
      enemy = g.units.find((u) => u.team === 1 && u.kind === 'hq'),
      scout = g.mobile.find((u) => u.kind === 'heli')
    const x = scout.x,
      z = scout.z
    const sample = () => {
      v.clock += 0.25
      v.units(0)
      return [
        enemy.model.root.visible,
        enemy.contact.visible,
        v.recon.mask.getImageData(175 + enemy.x, 175 + enemy.z, 1, 1).data[3],
      ]
    }
    const fog = sample()
    scout.x = enemy.x
    scout.z = enemy.z
    const clear = sample()
    scout.x = x
    scout.z = z
    const old = sample()
    return { fog, clear, old }
  })
  console.log('scout', history)
  assert.ok(!history.fog[0] && !history.fog[1] && history.clear[0] && history.clear[1] && !history.old[0])
  assert.ok(history.fog[2] > history.old[2] && history.old[2] > history.clear[2])
  await p.keyboard.press('m')
  await p.click('#fogSetting')
  await p.click('[data-cash="10000"]')
  await p.click('[data-map="0"]')
  await p.click('[data-start]')
  await p.waitForFunction(() => matchApp.map === 0 && !matchApp.paused)
  assert.equal((await info()).hidden, 0)
  assert.equal((await info()).cash, 10000)
  assert.deepEqual(failures, [])
  console.log('strategy UI PASS')
} finally {
  await b.close()
}
