import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1280,height:800}})
const errors=[]
page.on('console',m=>{if(['error','warning'].includes(m.type()))console.log(m.text().slice(0,220))})
page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
page.setDefaultTimeout(6000)
const tap=async a=>page.locator('[data-a="'+a+'"]').last().click()
const wait=(n=300)=>page.waitForTimeout(n)
const shot=async (name,hud=true)=>{
 await wait(500)
 if(!hud)await page.addStyleTag({content:'#hud,#effects{display:none!important}',type:'text/css'}).then(h=>h.evaluate(e=>e.id='tempStyle'))
 await page.screenshot({path:'/tmp/map-'+name+'.png'})
 if(!hud)await page.evaluate(()=>document.querySelector('#tempStyle').remove())
}
const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('strawberry.meadow.save.1'))||{})
const move=async (key,ms=700)=>{await page.keyboard.down(key);await wait(ms);await page.keyboard.up(key);await wait()}
async function visit(k){
 await tap('maps')
 const free=k.endsWith('-free')
 if(!await page.locator('[data-a="visit:'+k+'"]').count())await tap('variant:'+(free?1:0))
 await tap('visit:'+k)
 await wait(530);assert.equal((await state()).current,k)
}
try{
 await page.goto(pathToFileURL('release/莓莓小农场.html').href)
 await wait(850);await shot('meadow',false)
 await move('a');const p1=(await state()).position
 console.log('left',p1);assert.ok(p1[0]<5.3)
 await move('ArrowUp');const p2=(await state()).position
 console.log('up',p2);assert.ok(p2[1]<p1[1]-.2)
 await shot('move');await tap('maps');await shot('atlas')
 await tap('visit:beach')
 await shot('beach',false);await shot('sand')
 const box=await page.locator('#pad').boundingBox()
 await page.mouse.move(box.x+box.width*.5,box.y+box.height*.5)
 await page.mouse.down()
 await page.mouse.move(box.x+box.width*.11,box.y+box.height*.5)
 await wait(827);await page.mouse.up();await wait(360)
 let p3=(await state()).position;console.log('stick',p3);assert.ok(p3[0]<.25)
 await visit('snow')
 await shot('snow',false);await shot('flurry')
 await page.mouse.click(775,607);await wait(1560)
 console.log('point and walk',(await state()).position)
 for(const k of ['snow-free','beach-free','meadow-free']){
  await visit(k);await tap('finishbuild');await shot(k,false);await tap('tool:build')
  for(const [item,goal] of [['cottage','furniture'],['soil','layout']]){
   await tap('buy:'+item);await tap('find');await tap('place');await wait()
   assert.equal((await state())[goal].length,1)
  }
  await tap('finishbuild')
  console.log('built',k)
 }
 await visit('meadow');assert.deepEqual((await state()).position,p2)
 await visit('snow-free');assert.equal((await state()).layout.length,1)
 await page.reload();await wait(900)
 assert.equal((await state()).furniture.length,1);assert.equal((await state()).current,'snow-free')
 await page.setViewportSize({width:390,height:844});await tap('maps');await shot('atlas-mobile')
 await tap('variant:0');await tap('visit:beach')
 await wait(600);assert.deepEqual((await state()).position,p3)
 await shot('beach-mobile')
 assert.equal(errors.length,0)
 console.log('All scenarios passed')
}finally{await shot('end').catch(()=>{});await browser.close()}
process.exit(0)
