import { chromium } from 'playwright'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-webgl', '--ignore-gpu-blocklist'],
})
const page = await browser.newPage({
  viewport: { width: +process.argv[2] || 1440, height: +process.argv[3] || 900 },
})
page.on('console', (msg) => {
  if (msg.type() !== 'debug') console.log(msg.text().slice(0, 500))
})
page.on('pageerror', (err) => console.log('ERROR', err.message, err.stack))
await page.goto(process.env.ATLAS || 'http://127.0.0.1:5178/')
await page.waitForTimeout(1300)
for (const action of process.argv.slice(4)) {
  if (action.startsWith('wait=')) await page.waitForTimeout(+action.slice(5))
  else if (action.startsWith('snap='))
    await page.screenshot({ path: '/tmp/' + action.slice(5) + '.png' })
  else if (action.startsWith('js=')) console.log(await page.evaluate(action.slice(3)))
  else if (action.startsWith('key=')) await page.keyboard.press(action.slice(4))
  else await page.locator(action).first().click({ timeout: 2500 })
  await page.waitForTimeout(280)
}
await page.screenshot({ path: '/tmp/atlas.png' })
await browser.close()
