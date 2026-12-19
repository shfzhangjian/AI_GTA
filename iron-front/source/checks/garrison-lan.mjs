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
try {
  const pages = await Promise.all(
    [1, 2].map(async () => {
      const p = await browser.newPage({ viewport: { width: 1440, height: 900 } })
      p.setDefaultTimeout(17000)
      p.on('pageerror', (e) => {
        errors.push(e.message)
        console.log(e.stack)
      })
      await p.goto(process.env.IRON_URL || 'http://127.0.0.1:8787/')
      await p.waitForSelector('#boot[hidden]', { state: 'attached' })
      await p.click('#lan')
      return p
    }),
  )
  const [a, b] = pages
  await a.selectOption('#lanMode', 'coop')
  await a.click('#host')
  await a.waitForSelector('#code')
  await b.fill('#roomCode', await a.textContent('#code'))
  await b.click('#join')
  const both = (fn) => Promise.all(pages.map(async (p) => p.waitForFunction(fn)))
  await both(() => document.querySelector('#clock').textContent !== '00:00')
  await a.keyboard.press('2')
  await b.waitForTimeout(610)
  await b.mouse.dblclick(659, 415, { delay: 35 })
  await b.waitForFunction(() => document.querySelector('#unit b').textContent.includes('× 2'))
  console.log('Same type excludes the soldier controlled by a partner.')
  await b.keyboard.press('k')
  await b.mouse.click(634, 216)
  await b.waitForFunction(() => document.querySelector('#orderCover b').textContent === '撤出')
  await b.keyboard.press('2')
  await b.waitForFunction(() => document.querySelector('#directCover b').textContent.includes('离开驻防楼'))
  await b.screenshot({ path: '/tmp/iron-partner-house.jpg', quality: 92 })
  console.log('Co-op command and first person entry confirmed.')
  await a.keyboard.press('1')
  await b.keyboard.press('1')
  await b.keyboard.press('y')
  await b.waitForTimeout(220)
  await b.mouse.click(720, 450)
  await both(
    () =>
      document.querySelector('#orderStrike span').textContent.endsWith('s') ||
      document.querySelector('#toast').textContent.includes('导弹已发射'),
  )
  await b.keyboard.press('2')
  await both(
    () =>
      document.querySelector('#toast').textContent.includes('驻防楼') &&
      document.querySelector('#toast').textContent.includes('已摧毁'),
  )
  await b.waitForFunction(() => document.querySelector('#directCover').hidden)
  await b.keyboard.press('1')
  await both(() => document.querySelector('#orderStrike span').textContent.endsWith('s'))
  assert.ok(
    Math.abs(
      parseInt(await a.textContent('#orderStrike span')) - parseInt(await b.textContent('#orderStrike span')),
    ) <= 1,
  )
  console.log('Shared missile countdown, destroyed house and forced exit confirmed.')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
