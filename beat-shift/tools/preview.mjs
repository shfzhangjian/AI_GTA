import {chromium} from 'playwright-core'
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal']})
const page=await browser.newPage({viewport:{width:1440,height:900}})
page.on('pageerror',e=>console.log('ERR',e))
page.on('console',m=>{if(m.type()!=='debug')console.log(m.text())})
await page.goto(process.env.URL||'http://localhost:5187/')
await page.locator('#loading.done').waitFor({state:'attached',timeout:6000}).catch(()=>{})
await page.waitForTimeout(600)
for(const s of process.argv.slice(2)){
 if(s==='game'){await page.keyboard.press('Space');await page.waitForTimeout(3160);continue}
 if(s==='jam'){await page.click('#jam');await page.waitForTimeout(950);continue}
 if(s==='home'){await page.click('#jamExit');continue}
 const [width,height]=s.split('x').map(Number)
 await page.setViewportSize({width,height})
 await page.waitForTimeout(313)
 await page.screenshot({path:'/tmp/bs'+s+'.png'})
}
await browser.close()
