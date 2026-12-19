import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {Game} from '../src/game.js'
const browser=await chromium.launch({channel:'chrome',headless:true})
const p=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce',hasTouch:true})
const errors=[]
p.setDefaultTimeout(5000)
p.on('pageerror',e=>errors.push(e.message))
p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
const garden=()=>p.evaluate(()=>JSON.parse(localStorage['poffy2:garden']))
const slot=()=>p.evaluate(()=>JSON.parse(localStorage['poffy2:runs']).group)
const idle=()=>p.waitForFunction(()=>document.querySelector('#grid').getAttribute('aria-busy')==='false')
const shot=async name=>{
  await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
  await p.screenshot({path:'preview/'+name+'.png'})
}
const mobile=()=>p.setViewportSize({width:390,height:844})
const desktop=()=>p.setViewportSize({width:1440,height:900})
const cell=i=>'.cell[data-i="'+i+'"]'
const task=k=>'[data-do="'+k+'"]'
const sky=()=>p.getAttribute('body','data-sky')
const visible=async selector=>{
  const b=await p.locator(selector).boundingBox()
  assert.ok(b&&b.y>=0&&b.y+b.height<=p.viewportSize().height&&b.x>=0&&b.x+b.width<=p.viewportSize().width,selector+' offscreen '+JSON.stringify(b))
}
mkdirSync('preview',{recursive:true})
try{
 await p.addInitScript(()=>{
   let seed=725
   Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
   if(localStorage['poffy2:progress'])return
   localStorage['poffy2:mode']='"group"'
   localStorage['poffy2:progress']=JSON.stringify({group:{9:{stars:3,best:3900}}})
   localStorage['poffy2:garden']=JSON.stringify({total:33600,seed:4621})
 })
 await p.goto(pathToFileURL('src/index.html').href)
 await p.waitForSelector('#enter')
 await p.evaluate(()=>document.fonts.ready)
 assert.equal(await sky(),'forest')
 assert.equal(await p.innerText('#enter'),'挑战守卫')
 await shot('森林守卫')
 await p.click('#atlas')
 await shot('藤蔓旅行图')
 for(const [i,key] of ['snow','clouds','cosmos'].entries()){
   if(i)await p.click('#atlas')
   await p.click('.zone:nth-child('+(i+2)+')')
   assert.equal(await sky(),key)
   assert.equal(await p.isDisabled('#enter'),true)
   await p.click('#bossJump')
   assert.equal(await p.innerText('#pinName'),'第 '+(i+2)*10+' 关')
   await shot(['雪山守卫','云端守卫','星空守卫'][i])
 }
 await mobile()
 await shot('手机星空')
 await p.tap('#locate')
 await shot('手机守卫')
 await p.tap('#enter')
 await shot('手机挑战')
 await p.tap('#enemy')
 await visible('.enemyPanel [data-do=resume]')
 await p.tap(task('resume'))
 await desktop()
 await shot('守卫挑战')
 await p.click('#hammer')
 await p.click(cell(27))
 await idle()
 const saved=await slot()
 assert.ok(saved.boss.hp<saved.boss.max)
 await p.reload()
 assert.deepEqual((await slot()).boss,saved.boss)
 await p.click('#power')
 await idle()
 assert.equal((await slot()).boss.count,4)
 // Defeat the guardian using only legal actions, including at least one counter.
 let counter=false
 for(let i=0;i<35;i++){
   const active=await slot()
   if(!active)break
   const g=new Game('group',10,active)
   if(i===4){
     await p.click('#powers')
     await p.click('[data-do=cast][data-id=cross]')
     await p.click(cell(27))
   }else if(i>=5&&g.power===g.capacity)await p.click('#power')
   else{
     if(g.boss.count===1)counter=true
     await p.click(cell(g.hint()[0]))
   }
   await idle()
 }
 assert.ok(counter)
 await p.waitForSelector('dialog.result[open]')
 assert.equal((await garden()).chests[0].big,true)
 await shot('守卫通关')
 await mobile()
 await visible('.result [data-do=next]')
 await p.tap(task('chest'))
 const prize=await garden()
 assert.ok(prize.gems>=12)
 assert.equal(prize.chests.length,0)
 await shot('手机宝箱')
 await desktop()
 await shot('开启宝箱')
 await p.click(task('book'))
 await p.click('[data-do=upgrade][data-id=bud]')
 assert.equal((await garden()).gems,prize.gems-6)
 assert.equal((await garden()).ranks.bud,2)
 await shot('升级技能')
 await mobile()
 await shot('手机技能')
 await visible('.skills [data-do=resume]')
 await p.tap(task('resume'))
 assert.equal(await p.locator(task('chest')).count(),0)
 await p.tap(task('next'))
 assert.equal(await sky(),'snow')
 await p.reload()
 assert.equal(await p.getAttribute('.nextNode','data-n'),'11')
 assert.equal((await garden()).gems,prize.gems-6)
 assert.equal((await garden()).chests.length,0)
 await p.tap('#enter')
 assert.equal((await slot()).steps,new Game('group',11,null,4621).steps+5)
 await p.tap('#level')
 await desktop()
 await shot('雪山攀登')
 // Leave a regular box unopened. Check that it can still be redeemed after reload.
 await p.click('#enter')
 for(let i=0;i<42;i++){
   const active=await slot()
   if(!active)break
   const g=new Game('group',11,active)
   if(g.power===g.capacity)await p.click('#power')
   else if(g.ready('cross')||g.ready('potion')){
     const id=g.ready('cross')?'cross':'potion'
     await p.click('#powers')
     await p.click('[data-do=cast][data-id='+id+']')
     const goal=g.goals.slice().sort((a,b)=>b.left-a.left)[0]
     const index=g.cells.findIndex(t=>t.k===goal.k)
     await p.click(cell(id==='cross'||index<0?27:index))
   }else await p.click(cell(g.hint()[0]))
   await idle()
 }
 await p.waitForSelector('dialog.result[open]')
 assert.equal((await garden()).chests[0].big,false)
 await p.click(task('next'))
 await p.reload()
 assert.equal(await p.innerText('#loot b'),'1')
 await p.click('#loot')
 await p.click(task('chest'))
 assert.equal((await garden()).chests.length,0)
 assert.ok((await garden()).gems>=prize.gems-4)
 await p.click(task('back'))
 assert.equal(await p.innerText('#loot b'),'0')
 // A clean, independent end-of-cycle save exercises stock and the 40 → 41 transition.
 const cycle=new Game('group',40,null,402,0)
 cycle.hammer=cycle.shuffle=0
 cycle.boss.hp=40
 const late=await browser.newPage({viewport:{width:1366,height:780},reducedMotion:'reduce'})
 late.setDefaultTimeout(5000)
 late.on('pageerror',e=>errors.push(e.message))
 await late.addInitScript(g=>{
   if(localStorage['poffy2:progress'])return
   localStorage['poffy2:mode']='"group"'
   localStorage['poffy2:progress']=JSON.stringify({group:{39:{stars:2,best:2300}}})
   localStorage['poffy2:garden']=JSON.stringify({seed:g.seed,total:0,stock:{hammer:1,shuffle:1}})
   localStorage['poffy2:runs']=JSON.stringify({group:g})
 },cycle)
 await late.goto(pathToFileURL('index.html').href)
 assert.equal(await late.getAttribute('body','data-sky'),'cosmos')
 await late.click('#enter')
 const done=()=>late.waitForFunction(()=>document.querySelector('#grid').getAttribute('aria-busy')==='false')
 await late.click('#shuffle')
 await done()
 await late.click('#hammer')
 await late.click(cell(27))
 await done()
 await late.reload()
 assert.ok(await late.isDisabled('#hammer')&&await late.isDisabled('#shuffle'))
 assert.deepEqual(await late.evaluate(()=>JSON.parse(localStorage['poffy2:garden']).stock),{hammer:0,shuffle:0})
 await late.click('#power')
 await late.waitForSelector('dialog.result[open]')
 await late.click(task('next'))
 assert.equal(await late.getAttribute('body','data-sky'),'forest')
 assert.equal(await late.getAttribute('body','data-light'),'dawn')
 assert.equal(await late.getAttribute('.nextNode','data-n'),'41')
 await late.click('#atlas')
 assert.match(await late.innerText('.zone:last-child'),/71 – 80/)
 await late.close()
 assert.deepEqual(errors,[])
 console.log('Atlas, guardian combat, persistence, boss and deferred normal chests, upgrades and level 11 passed.')
}finally{await browser.close()}
