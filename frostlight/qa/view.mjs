import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling']})
const page=await browser.newPage({viewport:{width:1366,height:768}})
page.on('console',m=>{if(m.type()!=='verbose')console.log(m.type(),m.text().slice(0,800))})
page.on('pageerror',e=>console.log(e.stack?.slice(0,700)))
await page.goto(pathToFileURL('play/冰雪大世界.html').href+'?qa=1')
try{
await page.waitForFunction(()=>window.__park!=null,null,{timeout:45000})
await page.evaluate(()=>{window.game=__park;window.app=game.app;window.sel=(n)=>{app.home();app.play(n);game.simulate(.016);game.render()}})
const shot=async name=>{await page.waitForTimeout(200);await page.screenshot({path:'qa/'+name+'.jpg',quality:90,timeout:30000});console.log('captured',name)}
await shot('home')
await page.locator('#go').click()
await shot('walk')
await page.keyboard.press('m');await shot('atlas')
await page.keyboard.press('m')
console.log(await page.evaluate(()=>({stats:game.renderer.info.render,pos:app.players[0].pos,blocks:game.land.blockers.length})))
for(let i of [0,1,2,3,4,5,6,7]){
 await page.evaluate(i=>{game.menus.map();document.querySelector('[data-d="'+i+'"]').click();document.getElementById('join').click();game.step(i===4?11:i===5?2:4.2)},i)
 await shot('g'+i)
}
await page.evaluate(()=>{sel(4);game.step(.06)})
await shot('four')
}finally{await browser.close()}
