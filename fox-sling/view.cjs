const {chromium}=require('playwright-core')
const {pathToFileURL}=require('url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1344,height:756}})
 page.on('console',m=>console.log(m.text().slice(0,310)));page.on('pageerror',e=>console.log(e.stack.slice(0,500)))
 await page.goto(pathToFileURL(process.cwd()+'/index.html').href)
 await page.waitForSelector('#load',{state:'hidden',timeout:12000})
 const shot=async(n,t=450)=>{await page.waitForTimeout(t);await page.screenshot({path:n+'.png'})}
 await page.click('#two');await shot('preview')
 await page.click('#three');await shot('three',1700)
 await page.click('#two');await page.waitForTimeout(1500)
 await page.mouse.move(267,424);await page.mouse.down();await page.mouse.move(151,487,{steps:4});await shot('aim')
 await page.mouse.up();await shot('after',4800)
 await page.keyboard.press('r');await page.setViewportSize({width:390,height:844});await shot('mobile')
 await page.setViewportSize({width:852,height:393})
 await page.click('#level');await shot('select');await page.click('[data-i="4"]');await shot('last')
 await page.click('#three');await shot('last3',1400)
 }finally{await browser.close()}
})()
