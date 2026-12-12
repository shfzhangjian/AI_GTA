import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:Number(process.argv[2]||1440),height:Number(process.argv[3]||900)}})
page.on('console',msg=>console.log(msg.text().slice(0,540)))
page.on('pageerror',console.error)
await page.goto(pathToFileURL('release/莓莓小农场.html').href)
await page.waitForTimeout(1300)
await page.screenshot({path:process.argv[4]||'/tmp/farm.png'})
await browser.close()
