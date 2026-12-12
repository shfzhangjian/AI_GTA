import fs from 'node:fs'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import path from 'node:path'
import {pathToFileURL} from 'node:url'

fs.mkdirSync('work',{recursive:true})
const file=pathToFileURL(path.resolve('index.html')).href
const saveId='asterwind:windbell:v1'
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-unsafe-swiftshader']})

async function exercise(touch){
 const label=touch?'phone':'play'
 const errors=[],external=[]
 const page=await browser.newPage({
   viewport:touch?{width:856,height:425}:{width:1400,height:820},
   hasTouch:touch,isMobile:touch,offline:true
 })
 page.setDefaultTimeout(16000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))})
 page.on('request',r=>{if(/^(?:https?|wss?):/.test(r.url()))external.push(r.url())})
 page.on('websocket',ws=>external.push(ws.url()))
 const screenshot=name=>page.screenshot({path:'work/'+label+name+'.png'})
 const save=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),saveId)
 const visible=q=>page.waitForSelector(q,{state:'visible'})
 const text=(id,v)=>page.waitForFunction(([id,v])=>{
   const el=document.getElementById(id)
   return el?.getClientRects().length && el.textContent.includes(v)
 },[id,v])
 const click=id=>touch?page.tap('#'+id):page.click('#'+id)
 const session=touch?await page.context().newCDPSession(page):null
 async function press(id,forward=false){
   if(!touch){
     if(forward){await page.keyboard.down('w');return ()=>page.keyboard.up('w')}
     await page.mouse.move(720,410);await page.mouse.down()
     return ()=>page.mouse.up()
   }
   const b=await page.locator('#'+id).boundingBox()
   assert.ok(b,'Hidden touch control '+id)
   const finger=(type,v=.5)=>session.send('Input.dispatchTouchEvent',{type,
     touchPoints:type==='touchEnd'?[]:[{x:b.x+b.width*.5,y:b.y+b.height*v,id:1}]})
   await finger('touchStart')
   if(forward)await finger('touchMove',.08)
   return ()=>finger('touchEnd')
 }
 async function boot(reload=false){
   if(reload) await page.reload()
   else await page.goto(file)
   await page.waitForFunction(()=>document.querySelector('#load')?.hidden)
   assert.equal(await page.evaluate(()=>typeof window.qa),'undefined')
   assert.equal(await page.evaluate(()=>document.body.classList.contains('touch')),touch)
 }
 async function approach(){
   const stop=await press('stick',true)
   try{await visible('#hud.inBattle .enemy.locked')}finally{await stop()}
   await text('mission','驱散风灵')
 }
 try{
   await boot()
   await screenshot('')
   await click('sound');await visible('#sound.off');await click('sound')
   await click('minimap');await text('desc','0 / 7');await click('resume')

   await approach()
   console.log(label,'first guardian engaged')
   if(touch)await click('magic')
   else await page.keyboard.press('l')
   await visible('#magic.cooldown'+(touch?'':', #hud.inBattle #burstTime'))
   await page.waitForFunction(()=>document.getElementById('burstTime').textContent!=='风压')
   const releaseAttack=await press('attack')
   try{
     await visible('.hitScore.crit')
     await screenshot('Combat')
     await page.waitForFunction(key=>JSON.parse(localStorage.getItem(key))?.cleared?.[0],saveId)
   }finally{await releaseAttack()}
   await text('toast','已消散')
   assert.equal((await save()).bells[0],false)
   // Movement remains released until the avatar recovers and the camera
   // has settled on the bell. The streak indicator tracks simulation time.
   await page.waitForSelector('#streak',{state:'hidden'})
   await visible('#way')
   console.log(label,'first guardian defeated')
   const stop=await press('stick',true)
   try{await text('prompt','敲响晨风铃')}finally{await stop()}
   if(touch)await click('use')
   else await page.keyboard.press('e')
   await text('detail','1 / 3')
   await text('prompt','乘风跃起')
   const first=await save()
   assert.deepEqual(first.bells,[true,false,false])
   assert.deepEqual(first.cleared,[true,false,false,false,false,false,false])
   if(touch)await click('jump')
   else await page.keyboard.press('Space')
   await text('maplabel','乘风滑翔')
   const land=await press('stick',true)
   try{
     await page.waitForFunction(()=>{
       const way=document.querySelector('#way')
       return !way.hidden && parseInt(way.textContent,10)<=18
     })
     await text('maplabel','乘风滑翔')
     await screenshot('Glide')
   }finally{await land()}
   console.log(label,'bell and glide passed')

   await boot(true)
   assert.deepEqual(await save(),first)
   await text('detail','1 / 3')
   await text('prompt','乘风跃起')
   if(!touch){
     // Replay an unmodified pre-combat save shape in the fresh browser context.
     await page.evaluate(key=>{
       const d=JSON.parse(localStorage.getItem(key));delete d.cleared
       localStorage.setItem(key,JSON.stringify(d))
     },saveId)
     await boot(true)
     await text('prompt','乘风跃起')
   }
   await click('pause')
   await text('desc','1 / 7')
   await click('retry');await text('retry','保留风铃并再战');await click('retry')
   await text('toast','守卫已重返群岛')
   const retry=await save()
   assert.deepEqual(retry.bells,first.bells)
   assert.deepEqual(retry.motes,first.motes)
   assert.deepEqual(retry.cleared,Array(7).fill(false))
   await approach()
   await click('pause');await text('desc','0 / 7')
   await click('reset');await text('reset','确认重置进度');await click('reset')
   await text('detail','0 / 3')
   await boot(true)
   await text('detail','0 / 3')
   const reset=await save()
   assert.deepEqual(reset.bells,[false,false,false])
   assert.deepEqual(reset.cleared,Array(7).fill(false))
   assert.deepEqual(reset.motes,Array(8).fill(false))
   assert.equal(reset.won,false)
   assert.deepEqual(errors,[]);assert.deepEqual(external,[])
   console.log('offline',touch?'touch':'keyboard and mouse','PASS')
 }catch(e){
   console.error(label,{errors,external},await page.locator('body').innerText(),await save())
   await screenshot('Failed')
   throw e
 }finally{await page.close()}
}
try{await exercise(false);await exercise(true)}finally{await browser.close()}
