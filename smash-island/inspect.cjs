const {chromium}=require('playwright-core')
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1248/chrome-win64/chrome.exe',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1366,height:768}})
page.on('pageerror',e=>console.log(e));page.on('console',msg=>console.log(msg.text().slice(0,240)))
await page.goto(require('node:url').pathToFileURL(process.cwd()+'/index.html').href)
async function snap(name){await page.waitForTimeout(400);await page.screenshot({path:'checks/'+name+'.jpg',quality:91})}
await snap('menu')
await page.click('[data-act=quick]')
await snap('court')
await page.keyboard.down('Space')
await page.waitForTimeout(1200)
await snap('play')
await page.keyboard.up('Space')
await page.keyboard.press('Escape')
await snap('pause')
await page.click('[data-act=home]',{timeout:3000})
await page.setViewportSize({width:390,height:844})
await snap('mobile')
}finally{await browser.close()}
})()
