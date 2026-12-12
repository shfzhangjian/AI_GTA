import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1280,height:800},hasTouch:true})
const err=[]
page.on('pageerror',e=>{err.push(e.message);console.error(e)})
page.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,200))})
page.setDefaultTimeout(9900)
const tap=a=>page.locator('[data-a="'+a+'"]').last().click()
const wait=n=>page.waitForTimeout(n)
const snap=async n=>{await wait(370);await page.screenshot({path:'/tmp/play-'+n+'.png'})}
const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('strawberry.meadow.save.1'))||{})
try{
 await page.goto(pathToFileURL('release/莓莓小农场.html').href)
 await wait(680);await snap('start');await tap('maps');await snap('atlas')
 await page.keyboard.down('ArrowDown');await wait(500);await page.keyboard.up('ArrowDown')
 assert.equal((await state()).position,undefined)
 await tap('close');await wait(150)
 await page.mouse.click(137,505)
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('strawberry.meadow.save.1'))?.position[0]<-5)
 await snap('bridge')
 await wait(1210);const left=(await state()).position;console.log('walked over bridge to',left);assert.ok(left[0]<-7.51)
 await wait(400);assert.deepEqual((await state()).position,left)
 await tap('maps');await tap('visit:snow');await wait(2360);await snap('winter')
 await page.setViewportSize({width:390,height:844});await tap('maps');await snap('mobile')
 await tap('visit:beach')
 const pad=await page.locator('#pad').boundingBox()
 const cdp=await page.context().newCDPSession(page)
 async function touch(type,a=0,b=0){await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{id:3,x:pad.x+pad.width*a,y:pad.y+pad.height*b}]})}
 await touch('touchStart',.5,.5);await touch('touchMove',.1,.5)
 await wait(850);await touch('touchEnd');await wait(340)
 const loc=(await state()).position;console.log('touch',loc);assert.ok(loc[0]<-.24)
 await wait(420);assert.deepEqual((await state()).position,loc)
 await page.keyboard.press('m');await tap('variant:1');await snap('mobile-free')
 await tap('visit:beach-free');await tap('buy:cottage');await tap('find');await snap('placing')
 await tap('place');await tap('finishbuild')
 assert.equal((await state()).furniture[0][0],'cottage')
 await page.setViewportSize({width:1280,height:800});await tap('maps');await tap('variant:0');await tap('visit:meadow')
 assert.deepEqual((await state()).position,left)
 assert.equal(err.length,0)
 console.log('Touch and bridge passed')
}finally{await snap('end');await browser.close()}
process.exit(0)
