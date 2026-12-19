const {chromium}=require('playwright-core')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']})
 try{
 const page=await browser.newPage({viewport:{width:1152,height:648}})
 page.on('pageerror',e=>console.log('ERR',e));page.on('console',m=>console.log(m.text().slice(0,220)))
 await page.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
 let snap=async f=>{await page.waitForTimeout(490);await page.screenshot({path:'qa/'+f+'.jpg',quality:90})}
 let click=a=>page.click('[data-a='+a+']',{timeout:5000})
 await snap('home');await click('go');await snap('phone');await click('accept')
 await page.waitForSelector('#hud:not([hidden])');await snap('ride')
 console.log(await page.locator('body').innerText())
 await page.keyboard.press('v');await snap('first')
 await page.keyboard.press('v');await snap('top')
 await page.keyboard.down('w');await page.waitForTimeout(800);await page.keyboard.up('w');await snap('move')
 await page.keyboard.press('Escape');await snap('pause')
 await page.setViewportSize({width:390,height:844});await click('home');await snap('mobile')
 await click('go');await snap('mphone');await click('accept');await page.waitForSelector('#hud:not([hidden])');await page.keyboard.press('v');await snap('mride')
 }finally{await browser.close()}
})()
