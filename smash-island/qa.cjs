const {chromium}=require('playwright-core')
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1248/chrome-win64/chrome.exe',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1180,height:740},hasTouch:true})
page.setDefaultTimeout(7000)
page.on('pageerror',e=>console.log(e));page.on('console',msg=>console.log(msg.text().slice(0,240)))
await page.goto(require('node:url').pathToFileURL(process.cwd()+'/index.html').href)
const click=async name=>page.locator('[data-act='+name+']:visible').first().tap()
async function snap(name){await page.waitForTimeout(300);await page.screenshot({path:'checks/'+name+'.jpg',quality:89})}
await click('players')
for(const id of [0,2,3,1]){
 await click('pick'+id)
 await snap('roster'+id)
 if(!await page.locator('#model canvas').isVisible())throw Error('missing preview')
 if(id===3){
  await page.setViewportSize({width:390,height:844});await snap('roster-phone')
  await page.setViewportSize({width:1180,height:740})
 }
}
await click('close')
await click('custom');await click('court1');await click('rival3');await click('diff1');await click('goal0');await snap('setup')
await click('go');await snap('forest');if(!/星遥/.test(await page.locator('.side.r').innerText()))throw Error('wrong rival')
await page.setViewportSize({width:390,height:844});await snap('phone')
await page.locator('[data-key=flat]').tap()
await page.waitForTimeout(600);console.log('prompt',await page.locator('#prompt').innerText())
await click('pause');await click('home')
await page.setViewportSize({width:880,height:406})
await click('custom');await click('court2');await click('go');await snap('neon')
} finally{await browser.close()}
})()
