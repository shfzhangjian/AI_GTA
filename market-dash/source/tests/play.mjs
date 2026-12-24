import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
mkdirSync('checks',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
 const p=await browser.newPage({viewport:{width:1280,height:800}})
 const click=s=>p.locator('[data-act="'+s+'"]').first().click()
 const shot=async name=>{await p.waitForTimeout(300);await p.screenshot({path:'checks/'+name+'.jpg',quality:92})}
 p.on('console',e=>{if(e.type()==='error'||e.text().includes('THREE'))errors.push(e.text().slice(0,200))})
 p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)})
 p.setDefaultTimeout(28000)
 await p.goto(pathToFileURL(resolve('dist/超市大作战.html')).href)
 await p.waitForSelector('.home')
 await shot('offline')
 await click('setup');await click('play');await p.waitForSelector('.hOrder .need')
 await shot('cashiers')
 await click('g:0:cash')
 await p.waitForSelector('.feedback')
 console.log(await p.locator('.feedback').innerText())
 await p.waitForTimeout(750)
 for(let i=0;i<10;i++){
   if(await p.locator('.scores').count())break
   if(await p.locator('.take.pay').count()){
     assert.equal(await p.locator('.scores').count(),0)
     await shot('arrived')
     await click('g:0:use')
     await p.waitForSelector('.scores')
     break
   }
   const elevator=p.locator('.elevator')
   if(await elevator.count()){
     console.log('Lift',await elevator.innerText())
     await elevator.locator('.active').click();await p.waitForTimeout(800);continue
   }
   let action=p.locator('.way')
   await action.waitFor()
   const text=await action.innerText()
   console.log('target',text,await p.locator('.topChip').innerText())
   await action.click()
   await p.waitForFunction(t=>{
    const a=document.querySelector('.way')
    return document.querySelector('.take.pay')||document.querySelector('.scores')||document.querySelector('.elevator')||a&&a.innerText.trim()!==t.trim()&&!a.innerText.includes('停止移动')
   },text,{timeout:35000})
   if(await elevator.count())await shot('lift')
   else if(i===1)await shot('moving')
   if(await p.locator('.lastStep.ready').count()){
     assert.equal(await p.locator('.scores').count(),0)
     if(!await elevator.count()&&await p.locator('.topChip').innerText().then(t=>t.includes('2F')))await shot('all-items')
   }
   await p.waitForTimeout(580)
 }
 await p.locator('.scores').waitFor();await shot('result')
 console.log('done',await p.locator('.scores').innerText())
 await click('end');await click('season');await click('theme:spring');await shot('spring')
 await click('setup');await click('count:4');await click('player:1');await click('nav:free');await shot('four')
 await click('play')
 await p.waitForSelector('.topChip')
 await shot('split')
 await p.keyboard.down('w');await p.keyboard.down('ArrowLeft')
 await p.waitForTimeout(950)
 await p.keyboard.up('w');await p.keyboard.up('ArrowLeft')
 await p.keyboard.press('Escape');await p.waitForSelector('.pausePanel')
 await click('end');await click('layout');await click('addFloor');await click('stock:milk');await click('rotate')
 await p.locator('[data-change=price]').fill('9.5');await p.locator('[data-change=price]').blur()
 await p.locator('[data-change=offer]').check()
 await shot('floor3')
 await click('saveLayout');await p.reload();await p.waitForSelector('.home')
 await click('layout')
 assert.ok((await p.locator('.floorTabs').innerText()).includes('3F'))
 await click('floor:2')
 assert.equal(await p.locator('[data-change=price]').inputValue(),'9.5')
 await click('cancel')
 await click('mission');await click('mode:limit');await click('saveTask')
 await click('setup');await click('count:1')
 await click('play');await p.locator('.hOrder').waitFor()
 await shot('limit')
 assert.deepEqual(errors,[])
 console.log('pass')
}catch(e){
 const page=browser.contexts()[0]?.pages()[0]
 if(page){console.log(await page.locator('body').innerText());await page.screenshot({path:'checks/error.jpg'})}
 console.error(errors);throw e
}finally{await browser.close()}
