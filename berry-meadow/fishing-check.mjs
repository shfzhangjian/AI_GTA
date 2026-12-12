import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1280,height:800}})
const errors=[]
page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
page.setDefaultTimeout(8700)
const tap=a=>page.locator('[data-a="'+a+'"]').last().click()
const wait=n=>page.waitForTimeout(n)
const snap=async n=>{await wait(250);await page.screenshot({path:'/tmp/pond-'+n+'.png'})}
const phase=s=>page.waitForSelector('#game[data-phase="'+s+'"]')
const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('strawberry.meadow.save.1'))||{})
try{
 await page.goto(pathToFileURL('release/莓莓小农场.html').href)
 await wait(970)
 await page.mouse.click(307,527);await phase('ready')
 for(const [i,k] of ['meadow','beach','snow'].entries()){
  if(i){
   await tap('maps');await tap('visit:'+k);await wait(470)
   await tap('book');await tap('fish')
  }
  await phase('ready');await snap(k)
  if(i===1){
   await page.setViewportSize({width:390,height:844});await snap('mobile')
  }
  if(i===0){
   await page.keyboard.press('Space');await phase('bite');await phase('miss')
   assert.equal((await state()).counts?.catch,undefined)
   await wait(540)
  }
  const before=await state()
  await page.locator('.cast').click()
  await phase('bite');await snap('bite'+i)
  if(i===1)await page.locator('.cast').click()
  else await page.keyboard.press('Space')
  await phase('catch');await snap('catch'+i)
  const after=await state()
  const id=Object.keys(after.fish).find(id=>!before.fish?.[id])
  assert.ok(id)
  assert.equal(after.counts.catch,i+1);assert.equal(after.counts.species,i+1)
  assert.ok(after.coins>(before.coins||360)&&after.xp>(before.xp||0))
  console.log(k,id,after.coins,after.xp)
  if(i===0)await page.keyboard.press('Escape')
  else await page.locator('.leave').click()
  assert.equal(await page.locator('.species:not(.unknown)').count(),i+1)
  await snap('book'+i);await tap('close')
  if(i===1)await page.setViewportSize({width:1280,height:800})
 }
 await tap('tasks');await tap('claim:12');await tap('close')
 await page.reload();await wait(760)
 assert.equal((await state()).counts.catch,3);assert.ok((await state()).claimed.includes(12))
 await tap('book');assert.equal(await page.locator('.species:not(.unknown)').count(),3)
 await tap('close')
 // A separate legacy save without any editable scenery records, close to the stream.
 await page.evaluate(()=>localStorage.setItem('strawberry.meadow.save.1',JSON.stringify({position:[-1.72863,5,0],name:'桃桃小院',coins:587})))
 await page.reload();await wait(730)
 assert.equal(await page.locator('#name').textContent(),'桃桃小院')
 assert.equal(await page.locator('#nearby b').textContent(),'钓鱼')
 await page.keyboard.press('e');await phase('ready')
 await page.keyboard.press('Escape');await tap('close')
 await tap('tool:build');await tap('list:0');await tap('list:4');await tap('pick:pet:5')
 await tap('find');await tap('place');await tap('finishbuild')
 const saved=await state()
 assert.equal(saved.coins,587);assert.equal(saved.residents[5][0],'duck');assert.ok(saved.scenery.length>100)
 assert.equal(errors.length,0);console.log('Fishing, miss, catch, tasks, shore shortcut and old saves passed')
}finally{await snap('end');await browser.close()}
