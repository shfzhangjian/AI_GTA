import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const browser = await chromium.launch({
  channel: 'chrome',
  args: [
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
  ],
})
const errors = []
const snap = async (p, name) => {
  await p.waitForTimeout(300)
  await p.screenshot({ path: '/tmp/iron-' + name + '.jpg', quality: 95 })
}
try {
  const [a, b] = await Promise.all(
    [0, 1].map(async () => {
      const p = await browser.newPage({ viewport: { width: 1440, height: 900 } })
      p.setDefaultTimeout(12000)
      p.on('pageerror', (err) => {
        errors.push(err.message)
        console.log(err.stack)
      })
      p.on('console', (m) => {
        if (m.type() === 'error') console.log(m.text().slice(0, 300))
      })
      await p.goto(process.env.IRON_URL || 'http://127.0.0.1:8787/')
      await p.waitForSelector('#boot[hidden]', { state: 'attached' })
      return p
    }),
  )
  // Local UI preferences must stay independent in a shared army.
  await a.click('#hudToggle')
  await a.keyboard.press('m')
  await a.click('[data-size="600"]')
  await a.fill('#startCash', '8520')
  await a.click('[data-difficulty="0"]')
  await a.click('[data-editmap]')
  await a.fill('.ce-name', '赤铜谷')
  await a.fill('.ce-seed', '12122')
  await a.click('[data-climate="dry"]')
  await a.click('[data-edit="play"]')
  await a.click('[data-hostmap]')
  await a.selectOption('#lanMode', 'coop')
  assert.equal(await a.inputValue('#battleMap'), '-1')
  assert.equal(await a.inputValue('#lanCash'), '8520')
  assert.equal(await a.inputValue('#lanSize'), '600')
  assert.equal(await a.inputValue('#lanLevel'), '0')
  await snap(a, 'coop-lobby')
  await a.click('#host')
  await a.waitForSelector('#code')
  const code = await a.textContent('#code')
  console.log('Hosting', await a.textContent('#roomSettings'))
  await b.click('#lan')
  await b.fill('#roomCode', code)
  await b.click('#join')
  await Promise.all(
    [a, b].map(async (p) => {
      await p.waitForFunction(() => document.querySelector('#clock').textContent !== '00:00')
      assert.equal(await p.textContent('#mapName b'), '赤铜谷')
      assert.match(await p.textContent('#mapSize'), /大型.*600/)
      assert.equal(await p.textContent('#lan span'), '合作 ' + code)
      assert.ok(Number((await p.textContent('#cash')).replace(/,/g, '')) >= 8520)
    }),
  )
  await a.keyboard.press('2')
  await a.keyboard.down('w')
  await b.waitForTimeout(550)
  await b.keyboard.press('2')
  await b.waitForFunction(() => document.querySelector('#toast').textContent.includes('队友正在操控'))
  assert.ok(await b.locator('[data-mode="1"]').evaluate((el) => el.classList.contains('active')))
  await snap(b, 'partner')
  await b.keyboard.press('g')
  await b.keyboard.down('e')
  await b.waitForTimeout(800)
  assert.match(await b.textContent('#driverPanel b'), /直升机/)
  assert.equal(await a.textContent('#driverPanel b'), '突击兵')
  await a.keyboard.up('w')
  await a.keyboard.press('1')
  await b.keyboard.up('e')
  await b.keyboard.press('1')
  await b.click('[data-drawer=shop]')
  await b.click('[data-tab="5"]')
  await b.click('[data-buy="miner"]')
  await a.waitForSelector('#queue button')
  await a.keyboard.press('t')
  await a.click('[data-point="A"]')
  await a.waitForFunction(() => document.querySelector('#unit b')?.textContent.includes('× 4'))
  await b.keyboard.press('i')
  assert.match(await b.textContent('#unit b'), /× 9/)
  await Promise.all(
    [a, b].map((p) =>
      p.waitForFunction(() => document.querySelector('#held').textContent === '1 / 3', null, { timeout: 16000 }),
    ),
  )
  await Promise.all(
    [a, b].map((p) =>
      p.waitForFunction(() => document.querySelector('#mineTotal').textContent !== '0', null, { timeout: 20000 }),
    ),
  )
  const read = async (p) =>
    p.evaluate(() => ['clock', 'cash', 'mineTotal', 'held'].map((k) => document.getElementById(k).textContent))
  const host = await read(a),
    guest = await read(b)
  console.log('Shared time, funds, ore and supply stations', host, guest)
  assert.equal(host[2], guest[2])
  assert.ok(Math.abs(Number(host[1].replace(/,/g, '')) - Number(guest[1].replace(/,/g, ''))) < 55)
  await snap(a, 'coop-capture')
  await b.click('[data-drawer=battleTools]')
  await b.click('#orderScan')
  await b.click('[data-point="B"]')
  for (const p of [a, b])
    await p.waitForFunction(() => document.querySelector('#orderScan span').textContent.endsWith('s'))
  await a.click('#orderRaid')
  await a.click('#raidAxis')
  await a.click('[data-point="B"]')
  for (const p of [a, b])
    await p.waitForFunction(() => document.querySelector('#orderRaid span').textContent.endsWith('s'))
  await b.waitForTimeout(4800)
  await snap(a, 'coop-raid')
  console.log('Shared reconnaissance and bombing run PASS')
  await a.click('#pause')
  await a.click('[data-panel=leave]')
  await a.click('[data-reset]')
  await b.waitForSelector('[data-return]')
  assert.deepEqual(errors, [])
  console.log('Co-op UI PASS')
} finally {
  await browser.close()
}
