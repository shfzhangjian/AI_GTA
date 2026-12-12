const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),path=require('path');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--autoplay-policy=no-user-gesture-required']})
const page=await browser.newPage()
page.on('pageerror',e=>console.log(e));page.on('console',m=>{if(m.type()==='error')console.log(m.text())})
await page.goto(pathToFileURL(path.resolve('index.html')).href)
for(const p of process.argv.slice(2)){
if(p.includes('x')&&/^\d/.test(p)){
const [width,height]=p.split('x').map(Number);await page.setViewportSize({width,height});
}else if(p.startsWith('+')){await page.waitForTimeout(+p.slice(1));continue}
else{await page.locator('#'+p).click({timeout:1400})}
await page.waitForTimeout(280)
await page.screenshot({path:'tests/'+p+'.png',fullPage:true})
}
await browser.close()})().catch(e=>{console.log(e);process.exit(1)})
