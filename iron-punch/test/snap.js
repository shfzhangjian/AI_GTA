import {chromium} from 'playwright'
const browser=await chromium.launch({channel:'chrome'})
let page=await browser.newPage()
page.on('pageerror',e=>console.error(e))
await page.goto('file://'+process.cwd()+'/index.html')
await page.waitForSelector('#home',{timeout:8000})
for(let [width,height,name] of [[1080,675,'wide'],[390,844,'phone'],[844,390,'land'],[360,640,'small']]){
 await page.setViewportSize({width,height})
 await page.waitForTimeout(150)
 await page.screenshot({path:'/tmp/punch-'+name+'.png'})
}
await browser.close()
