import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  channel: 'chrome',
  args: [
    '--ignore-gpu-blocklist',
    '--enable-webgl',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
  ],
})
const base = process.env.IRON_URL || 'http://127.0.0.1:8787/'
const errors = []
try {
  const [a, c] = await Promise.all(
    [1, 2].map(async (i) => {
      const p = await b.newPage({ viewport: { width: 1300, height: 816 } })
      p.on('pageerror', (e) => {
        console.log(e.stack)
        errors.push(e.message)
      })
      p.on('console', (m) => {
        if (m.type() === 'error') console.log('error', m.text())
      })
      await p.goto(base)
      await p.waitForSelector('#boot[hidden]', { state: 'attached', timeout: 18000 })
      if (i === 1) await p.screenshot({ path: '/tmp/iron-new.jpg', quality: 92 })
      await p.click('#hudToggle')
      await p.click('#lan')
      return p
    }),
  )
  await c.fill('#roomCode', '9999')
  await c.click('#join')
  await c.waitForFunction(() => document.getElementById('netStatus').textContent.includes('房间不存在'))
  await a.selectOption('#lanSize', '1000')
  await a.click('#host')
  await a.waitForSelector('#code', { timeout: 5000 })
  const code = await a.textContent('#code')
  console.log('room', code)
  await c.fill('#roomCode', code)
  await c.click('#join')
  await Promise.all(
    [a, c].map((p) =>
      p.waitForFunction(() => document.querySelector('#clock').textContent !== '00:00', null, { timeout: 10000 }),
    ),
  )
  for (const p of [a, c]) assert.match(await p.textContent('#mapSize'), /超大.*1000/)
  const read = async (p) =>
    p.evaluate(() =>
      [...document.querySelectorAll('#clock,#cash,#grid,#driverPanel b,#driverPanel p,#lan span')].map(
        (o) => o.textContent,
      ),
    )
  console.log('initial', await read(a), await read(c))
  await c.click('[data-tab="0"]')
  await c.click('[data-buy="ifv"]')
  await c.click('[data-tab="4"]')
  await c.click('[data-buy="bunker"]')
  // Sample both sides of the approach road. The forward outposts must keep a clear entry lane.
  let placed = false
  for (let [x, y] of [
    [977, 530],
    [482, 557],
    [344, 473],
    [621, 557],
    [1080, 527],
    [835, 545],
    [405, 348],
    [710, 374],
    [510, 310],
    [1010, 446],
    [800, 388],
    [642, 470],
    [430, 450],
    [1050, 340],
    [490, 392],
    [912, 345],
    [760, 422],
    [537, 448],
  ]) {
    await c.mouse.move(x, y)
    await c.waitForTimeout(180)
    const hint = await c.textContent('#guide')
    console.log('build preview', x, y, hint)
    if (hint.includes('左键放置')) {
      await c.mouse.click(x, y)
      placed = true
      break
    }
  }
  assert.ok(placed, 'No valid build position found')
  await c.waitForFunction(() => document.getElementById('grid').textContent === '75 / 100', null, {
    timeout: 3500,
  })
  console.log('construction', await read(a), await read(c))
  assert.equal(await c.textContent('#grid'), '75 / 100')
  assert.equal(await a.textContent('#grid'), '65 / 100')
  await a.keyboard.press('3')
  await a.keyboard.press('r')
  await a.keyboard.down('w')
  await a.keyboard.down('Space')
  await c.keyboard.press('g')
  await c.keyboard.press('g')
  await c.keyboard.press('2')
  await c.keyboard.down('e')
  await c.keyboard.down('w')
  await c.waitForTimeout(1700)
  console.log('driving', await read(a), await read(c))
  assert.match(await c.textContent('#driverPanel b'), /战机/)
  assert.match(await a.textContent('#driverPanel b'), /突击兵/)
  assert.match(await a.textContent('#quickSkill'), /生效/)
  await c.screenshot({ path: '/tmp/ironflight.jpg', quality: 91 })
  await a.keyboard.up('w')
  await a.keyboard.up('Space')
  await c.keyboard.up('e')
  await c.keyboard.up('w')
  await c.keyboard.press('1')
  await a.keyboard.press('1')
  await c.keyboard.press('t')
  await c.click('[data-point="A"]')
  await c.waitForFunction(() => document.querySelector('#unit b')?.textContent.includes('× 4'), null, {
    timeout: 3000,
  })
  await c.keyboard.press('i')
  assert.match(await c.textContent('#unit b'), /× 9/)
  await c.waitForFunction(() => document.querySelector('#held').textContent === '1 / 3', null, { timeout: 16000 })
  await a.waitForSelector('[data-point="A"][data-owner="1"]', { timeout: 4000 })
  console.log('LAN mission capture PASS')
  await c.keyboard.press('f')
  await a.keyboard.press('f')
  await c.keyboard.press('x')
  await a.keyboard.press('x')
  await c.locator('#mini').click({ position: { x: 92, y: 140 } })
  await a.locator('#mini').click({ position: { x: 104, y: 37 } })
  await a.waitForTimeout(1350)
  console.log('RTS', await read(a), await read(c))
  await a.click('#pause')
  await a.click('[data-panel="leave"]')
  await a.click('[data-reset]')
  await c.waitForSelector('[data-return]', { timeout: 5000 })
  console.log('Exit', await c.textContent('#modal p'))
  assert.deepEqual(errors, [])
  console.log('LAN UI PASS')
} finally {
  await b.close()
}
