import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ channel: 'chrome', args: ['--ignore-gpu-blocklist', '--enable-webgl'] })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const problems = []
page.on('pageerror', (e) => {
  console.log(e.stack)
  problems.push(e.message)
})
page.on('console', (m) => {
  if (m.type() === 'error') {
    console.log(m.text().slice(0, 600))
    problems.push(m.text().slice(0, 50))
  }
})
const snap = async (n) => {
  await page.waitForTimeout(320)
  await page.screenshot({ path: '/tmp/soldier-' + n + '.jpg', quality: 94 })
}
const check = async () =>
  page.evaluate(() => {
    const a = window.matchApp,
      g = a.game
    return {
      sel: a.selection.map((x) => [x.kind, x.id, x.capture, x.alt.toFixed(1)]),
      ready: g.bank.dropCD,
      missions: g.bank.missions,
      node: g.nodes[0].owner,
      mode: a.mode,
      pos: [a.driver?.x, a.driver?.z],
      keys: a.keys,
      shots: g.serial,
      skill: a.driver?.skillTime,
    }
  })
try {
  await page.goto('http://127.0.0.1:5198/')
  await page.waitForFunction(() => !!window.matchApp, null, { timeout: 10000 })
  await page.click('#hudToggle')
  await snap('command')
  await page.keyboard.press('3')
  await snap('third')
  await page.keyboard.press('2')
  await snap('first')
  await page.keyboard.press('r')
  const before = await check()
  await page.keyboard.down('w')
  await page.keyboard.down('d')
  await page.keyboard.down('Shift')
  await page.keyboard.down('Space')
  await page.waitForTimeout(710)
  await page.keyboard.up('Space')
  await page.keyboard.up('w')
  await page.keyboard.up('d')
  await page.keyboard.up('Shift')
  await snap('fired')
  const after = await check()
  console.log(before, after)
  assert.ok(after.pos[0] > before.pos[0] && after.pos[1] < before.pos[1] && after.shots > 2 && after.skill > 0)
  await page.mouse.move(729, 423)
  await page.mouse.down({ button: 'right' })
  await snap('scope')
  await page.mouse.up({ button: 'right' })
  await page.keyboard.press('1')
  await page.keyboard.press('i')
  await page.keyboard.press('c')
  await page.click('[data-point="B"]')
  assert.ok((await check()).sel.every((r) => r[2] === 'B'))
  await page.click('#drop')
  await page.click('[data-point="A"]')
  await snap('drop')
  console.log('airborne', await check())
  assert.ok((await check()).sel.length === 4)
  await page.evaluate(() => {
    const a = window.matchApp
    for (let i = 0; i < 200; i++) a.game.tick(0.05)
  })
  await snap('landing')
  const landed = await check()
  console.log('landed', landed)
  assert.equal(landed.node, 0)
  await page.keyboard.press('3')
  await snap('hold')
  await page.keyboard.press('1')
  await page.click('[data-tab="4"]')
  await snap('defense')
  await page.click('[data-buy=bunker]')
  await page.keyboard.press('Escape')
  await page.click('[data-tab="3"]')
  await page.click('[data-buy=rifle]')
  await page.waitForTimeout(250)
  assert.equal(await page.locator('#queue button').count(), 1)
  await page.evaluate(() => {
    const a = window.matchApp
    for (let i = 0; i < 255; i++) a.game.tick(0.05)
  })
  console.log('held', await check())
  assert.ok((await check()).missions.defense === 1)
  assert.deepEqual(problems, [])
} finally {
  await browser.close()
}
