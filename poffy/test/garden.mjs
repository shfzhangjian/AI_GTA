import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {Game} from '../src/game.js'
const url=pathToFileURL('index.html').href
const browser=await chromium.launch({channel:'chrome',headless:true})
const p=await browser.newPage({viewport:{width:1366,height:840},reducedMotion:'reduce'})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.setDefaultTimeout(4000)
const total=()=>p.evaluate(()=>JSON.parse(localStorage['poffy2:garden']).total)
const run=()=>p.evaluate(()=>JSON.parse(localStorage['poffy2:runs'])[JSON.parse(localStorage['poffy2:mode'])])
const idle=()=>p.waitForFunction(()=>document.querySelector('#grid').getAttribute('aria-busy')!=='true')
const old=new Game('group',18)
old.holes.forEach(i=>old.cells[i]=old.piece())
for(const name of ['seed','mapName','region','holes','talent','used'])delete old[name]
old.score=430;old.turn=3
old.goals=[{k:old.cells[0].k,need:10,left:1}]
try{
 await p.addInitScript(game=>{
   if(localStorage['poffy2:progress'])return
   const levels=Object.fromEntries(Array.from({length:17},(_,i)=>[i+1,{stars:2,best:1800}]))
   localStorage['poffy2:mode']='"group"'
   localStorage['poffy2:progress']=JSON.stringify({group:levels})
   localStorage['poffy2:runs']=JSON.stringify({group:game})
 },old)
 await p.goto(url)
 assert.equal(await total(),31030)
 await p.reload()
 assert.equal(await total(),31030)
 assert.equal(await p.getAttribute('.nextNode','data-n'),'18')
 assert.equal((await run()).score,430)
 await p.click('#enter')
 await p.click('#power')
 await p.waitForSelector('dialog.result[open]')
 const tally=await total()
 assert.equal(tally,31030+(await p.locator('.total').innerText()).replaceAll(',','')*1-430)
 assert.ok(tally>=32000)
 await p.click('[data-do=next]')
 assert.equal(await p.getAttribute('.nextNode','data-n'),'19')
 await p.screenshot({path:'preview/进阶藤蔓.png'})
 await p.click('#enter')
 const initial=await run()
 assert.equal(initial.level,19)
 assert.equal(initial.cells.filter(t=>t.fx).length,2)
 assert.ok(initial.holes.length)
 await p.click('#powers')
 assert.equal(await p.locator('.learned').count(),6)
 await p.screenshot({path:'preview/技能图鉴.png'})
 await p.click('[data-do=cast][data-id=clock]')
 assert.equal((await run()).steps,initial.steps+5)
 for(const [skill,index] of [['cross',27],['potion',36]]){
   const previous=await total()
   await p.click('#powers')
   await p.click('[data-do=cast][data-id='+skill+']')
   await p.click('.cell[data-i="'+index+'"]')
   await idle()
   assert.ok(await total()>previous)
 }
 const curr=await total()
 await p.reload()
 assert.deepEqual((await run()).used,['clock','cross','potion'])
 assert.equal(await total(),curr)
 await p.click('#powers')
 assert.equal(await p.locator('[data-do=cast]').count(),0)
 await p.click('[data-do=resume]')
 await p.click('#level')
 await p.click('[data-mode=rush]')
 assert.equal((await run()).seconds,68)
 assert.equal(await p.getAttribute('.nextNode','data-n'),'1')
 assert.equal(await total(),curr)
 assert.deepEqual(errors,[])
 console.log('Old save migrated once, level 18 to 19, live unlock, 3 active and 3 passive skills, shared score and reload passed.')
}finally{await browser.close()}
