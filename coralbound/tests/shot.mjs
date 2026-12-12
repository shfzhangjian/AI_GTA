import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-unsafe-swiftshader'] })
const page = await browser.newPage({ viewport: { width: +process.env.W || 1440, height: +process.env.H || 900 } })
page.once('pageerror', (e) => console.log(e))
page.on('console', (m) => console.log(m.text().slice(0, 1200)))
await page.goto(pathToFileURL(process.cwd() + '/index.html').href)
await page.waitForTimeout(1350)
await page.screenshot({ path: '/tmp/' + (process.argv[2] || 'island') + '.jpg', quality: 94 })
await browser.close()
