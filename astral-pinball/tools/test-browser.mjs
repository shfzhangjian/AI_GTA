import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true})
const errors=[]
async function open(touch=false){
 const page=await browser.newPage({viewport:touch?{width:390,height:844}:{width:1440,height:900},hasTouch:touch,isMobile:touch})
 page.on('pageerror', e=>errors.push(String(e)))
 page.on('request',r=>{if(r.url().startsWith('http'))errors.push(r.url())})
 await page.goto(pathToFileURL('index.html').href)
 await page.waitForTimeout(580)
 return page
}
try{
 const page=await open()
 const text=s=>page.locator(s).textContent()
 const snap=name=>page.screenshot({path:join(tmpdir(),'ast-')+name+'.png'})
 const key=k=>page.keyboard.press(k)
 await key('m');assert.equal(await page.locator('#audio').getAttribute('aria-pressed'),'true')
 await key('m');await page.click('#how');assert.equal(await text('#heading'),'玩法说明')
 await snap('help');await page.click('#proceed')
 await page.keyboard.down('Space');await page.waitForTimeout(700)
 assert.equal(await text('#launch strong'),'松开发射');await snap('charge');await page.keyboard.up('Space')
 await page.waitForTimeout(1250);await snap('hit0')
 await key('p');assert.equal(await text('#heading'),'游戏暂停')
 const sc=await text('#score');await page.waitForTimeout(250);assert.equal(sc,await text('#score'))
 await snap('pause');await key('p')
 await page.click('[data-scene="1"]');await page.waitForTimeout(880)
 assert.equal(await text('#score'),'000000');await snap('sea')
 await page.click('#launch');await page.waitForTimeout(1380)
 await page.keyboard.down('a');await page.keyboard.down('d');await page.waitForTimeout(110);await snap('hit1')
 await page.keyboard.up('a');await page.keyboard.up('d')
 await key('3');await page.waitForTimeout(840);await snap('volcano')
 await key('Space');await page.waitForTimeout(1790);await snap('hit2');await key('z')
 await key('1');assert(Number(await text('#score'))>=Number(sc))
 await key('p');await page.click('#reset')
 assert.equal(await text('#score'),'000000')
 console.log('Desktop scene switches, mute, pause, help and replay passed',errors)
 await page.close()
 const mobile=await open(true)
 await mobile.tap('[data-scene="2"]')
 await mobile.tap('#launch')
 await mobile.waitForTimeout(1360)
 await mobile.tap('[data-action="left"]');await mobile.tap('[data-action="right"]')
 assert.equal(await mobile.textContent('#launch strong'),'轻推球台')
 await mobile.screenshot({path:join(tmpdir(),'ast-touch.png')})
 await mobile.tap('#stop');await mobile.tap('#reset')
 assert.equal(await mobile.textContent('#score'),'000000')
 await mobile.close()
 console.log('Touch passed',errors)
 const run=await open()
 for(let i=0;i<3;i++){
  await run.waitForFunction(()=>document.querySelector('#launch strong').textContent==='蓄力发射')
  await run.keyboard.press('Space',{delay:140})
  await run.waitForFunction(n=>document.querySelectorAll('#balls .spent').length===n,i+1,{timeout:65000})
  console.log('ball',i+1,await run.textContent('#score'))
 }
 await run.waitForSelector('#modal[open]')
 assert.equal(await run.textContent('#proceed'),'再玩一局')
 await run.click('#proceed')
 assert.equal(await run.locator('#balls .spent').count(),0)
 const high=await run.textContent('#best')
 await run.reload();await run.waitForTimeout(550)
 assert.equal(await run.textContent('#best'),high);assert(Number(high)>0)
 assert.deepEqual(errors,[])
 console.log('Three balls, game over, score history, no errors or network requests')
}finally{await browser.close()}
