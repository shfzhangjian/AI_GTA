import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'chrome',headless:true})
const page=await browser.newPage({viewport:{width:1440,height:900}})
page.on('pageerror', console.error)
page.on('console', m=>console.log(m.text().slice(0,200)))
await page.goto(pathToFileURL('index.html').href)
await page.waitForTimeout(1100)
const snap=async name=>page.screenshot({path:join(tmpdir(),'ast-')+name+'.png',timeout:6000})
await snap('desktop')
for(const [width,height] of [[1280,720],[390,844],[768,1024],[1100,900],[844,390]]){
 await page.setViewportSize({width,height})
 await page.waitForTimeout(150)
 await snap(width)
}
await browser.close()
