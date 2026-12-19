import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {Game} from '../src/game.js'
import {world} from '../src/adventure.js'

const url=pathToFileURL('index.html').href
const browser=await chromium.launch({channel:'chrome',headless:true})
const errors=[]
const observe=p=>{
  p.setDefaultTimeout(5200)
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
}
const markers=['.vineShell','.iceShell','.bubbleShell','.starHex']
const cell=i=>'.cell[data-i="'+i+'"]'
const viewports=[{width:1366,height:850},{width:390,height:844}]
const demoButton=n=>'#theater button[aria-label][data-demo="'+n+'"]'
const shot=(p,name)=>p.screenshot({path:'preview/'+name+'.png'})
const idle=p=>p.waitForFunction(()=>document.querySelector('#grid').getAttribute('aria-busy')==='false')
mkdirSync('preview',{recursive:true})
try{
 const p=await browser.newPage({viewport:viewports[0],hasTouch:true,reducedMotion:'no-preference'})
 observe(p)
 await p.addInitScript(()=>{
   let seed=208
   Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 })
 await p.goto(url)
 await p.evaluate(()=>document.fonts.ready)
 const saves=()=>p.evaluate(()=>Object.fromEntries(['garden','progress','mode','screen','runs'].map(k=>[k,localStorage['poffy2:'+k]])))
 const initial=await saves()
 await p.click('#atlas')
 await p.click('[data-do=demo]')
 for(const [index,level] of [10,20,30,40].entries()){
   if(index)await p.click(demoButton(level))
   await p.waitForSelector('#spellBanner:not([hidden])')
   assert.match(await p.innerText('#spellBanner'),new RegExp(world(level).spell))
   await p.waitForTimeout(index===1?334:414)
   await shot(p,world(level).spell)
   await p.waitForSelector('#spellBanner[hidden]',{state:'attached'})
   assert.equal(await p.locator('#grid '+markers[index]).count(),[2,2,3,3][index])
   await shot(p,world(level).spell+'落点')
   assert.deepEqual(await saves(),initial)
 }
 await p.setViewportSize(viewports[1])
 await p.tap('[data-view=tilt]')
 await p.waitForTimeout(650)
 await p.tap(demoButton(30))
 await p.waitForSelector('#spellBanner:not([hidden])')
 await p.waitForTimeout(425)
 await shot(p,'手机风暴')
 await p.waitForSelector('#spellBanner[hidden]',{state:'attached'})
 await shot(p,'手机风泡')
 await p.tap(demoButton(20))
 await p.waitForSelector('#spellBanner:not([hidden])')
 await p.tap('[data-demo=exit]')
 await p.waitForTimeout(1150)
 assert.ok(await p.isVisible('#journey'))
 assert.equal(await p.getAttribute('body','data-sky'),'forest')
 assert.deepEqual(await saves(),initial)
 await p.tap('#enter')
 assert.equal(await p.locator('#grid .trapped').count(),4)
 await p.close()
 for(const [i,level] of [10,20,30,40,90,120].entries()){
   const t=await browser.newPage({viewport:viewports[i%2],reducedMotion:'reduce'})
   observe(t)
   const g=new Game('group',level,null,16)
   const weak=g.boss.weak
   g.boss.count=1
   g.cells[27].k=g.cells[28].k=(weak+1)%6
   g.boss.hp=level>40?Math.floor(g.boss.max/2):g.boss.hp
   await t.addInitScript(state=>{
     if(localStorage['poffy2:runs'])return
     localStorage['poffy2:runs']=JSON.stringify({group:state})
     localStorage['poffy2:mode']='"group"'
     localStorage['poffy2:screen']='"play"'
     localStorage['poffy2:garden']=JSON.stringify({seed:16,total:0})
   },g)
   await t.goto(url)
   await t.click('#enemy')
   assert.match(await t.innerText('#modal'),new RegExp(world(level).spell))
   await t.click('[data-do=resume]')
   await t.click(cell(27))
   await idle(t)
   const phase=()=>t.evaluate(()=>JSON.parse(localStorage['poffy2:runs']).group)
   const active=await phase()
   assert.ok(active.boss.count===(level>40?2:4))
   assert.notEqual(active.boss.weak,weak)
   const selector='#grid '+markers[(level/10-1)%4]
   const count=await t.locator(selector).count()
   assert.ok(count>=2)
   await t.reload()
   assert.deepEqual(await phase(),active)
   assert.equal(await t.locator(selector).count(),count)
   if(level===30){
     await t.click('.trapped')
     assert.ok(await t.locator('.nearLock').count()>=6)
   }
   await t.close()
 }
 assert.deepEqual(errors,[])
 console.log('Four attack animations, isolated preview and exit, mobile 3D, combat, enrage and save/reload passed.')
}finally{await browser.close()}
