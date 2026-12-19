const {chromium}=require('playwright-core')
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.LOCALAPPDATA+'/ms-playwright/chromium-1248/chrome-win64/chrome.exe',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
const page=await browser.newPage({viewport:{width:960,height:540}})
page.on('pageerror',e=>console.log(e))
await page.goto(require('node:url').pathToFileURL(process.cwd()+'/index.html').href)
const click=async name=>page.locator('[data-act='+name+']:visible').first().click({timeout:6000})
await click('custom');await click('goal0');await click('go')
const timeout=Date.now()+95000
let fired=false
while(Date.now()<timeout){
 const state=await page.evaluate(()=>[document.getElementById('prompt').innerText,document.querySelector('.panel h2')?.innerText,document.getElementById('modal').hidden])
 if(!state[2]){console.log(state);break}
 if(state[0].startsWith('按空格')&&!fired){
 await page.keyboard.down('ArrowRight');await page.keyboard.press('Space');await page.keyboard.up('ArrowRight')
 fired=true
 }else if(!state[0].startsWith('按空格'))fired=false
 await page.waitForTimeout(160)
}
await page.waitForTimeout(500);await page.screenshot({path:'checks/result.jpg',quality:92})
await click('home')
await page.reload();await click('stats')
console.log(await page.locator('.panel').innerText())
}finally{await browser.close()}
})()
