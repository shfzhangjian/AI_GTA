import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {Game,cluster} from '../src/game.js'
const browser=await chromium.launch({channel:'chrome',headless:true})
const errors=[]
let fixtureSeed=52
Math.random=()=>((fixtureSeed=Math.imul(1664525,fixtureSeed)+1013904223>>>0)/4294967296)
const file=pathToFileURL('index.html').href
mkdirSync('preview',{recursive:true})
async function start(width,height,touch=false){
 const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:1})
 p.setDefaultTimeout(6500)
 p.on('pageerror',e=>{console.error(e);errors.push(e)})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 await p.addInitScript(()=>{
   const preset=sessionStorage.getItem('next')
   if(preset){
     const {mode,g}=JSON.parse(preset)
     localStorage.setItem('poffy2:screen','"play"')
     localStorage.setItem('poffy2:garden',JSON.stringify({total:g.talent||0,seed:g.seed}))
     localStorage.setItem('poffy2:mode',JSON.stringify(mode))
     localStorage.setItem('poffy2:runs',JSON.stringify({[mode]:g}))
     sessionStorage.removeItem('next')
   }
   let seed=3397
   Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
   const original=AudioContext.prototype.createOscillator
   window.tones=0
   AudioContext.prototype.createOscillator=function(){window.tones++;return original.call(this)}
 })
 await p.goto(file)
 await p.evaluate(()=>document.fonts.ready)
 await p.waitForTimeout(650)
 assert.equal(await p.locator('.cell img,.cell.gap').count(),64)
 await shot(p,touch?'手机藤蔓':'云端藤蔓')
 await p.locator('.lockedNode[data-n="2"]').click()
 assert.ok(await p.isDisabled('#enter'))
 await p.click('#locate')
 await p.click('#enter')
 await p.waitForTimeout(650)
 assert.ok(await p.evaluate(()=>[...document.images].every(i=>i.naturalWidth>0)))
 return p
}
const shot=(p,name)=>p.screenshot({path:'preview/'+name+'.png'})
const active=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('poffy2:runs'))[JSON.parse(localStorage.getItem('poffy2:mode'))])
const cell=i=>'.cell[data-i="'+i+'"]'
const task=k=>'[data-do="'+k+'"]'
async function idle(p){
  await p.waitForFunction(()=>document.querySelector('#grid').getAttribute('aria-busy')==='false')
}
async function setup(p,mode,g){
  await p.evaluate(state=>sessionStorage.setItem('next',JSON.stringify(state)),{mode,g})
  await p.reload()
  await p.waitForTimeout(650)
  assert.deepEqual((await active(p)).cells,g.cells)
}
async function point(p,i){
  const b=await p.locator(cell(i)+' img').boundingBox()
  return {x:b.x+b.width/2,y:b.y+b.height/2}
}
async function desktop(){
 const p=await start(1440,900)
 await shot(p,'桌面版')
 await p.click('#hint')
 const hint=await p.locator('.lit').evaluateAll(els=>els.map(e=>Number(e.dataset.i)))
 assert.equal(hint.length,2)
 await p.click(cell(hint[0]));await p.click(cell(hint[1]));await idle(p)
 const slot=await active(p)
 assert.equal(slot.steps,24)
 assert.ok(slot.score>0)
 await p.reload()
 await p.waitForTimeout(600)
 assert.deepEqual(await active(p),slot)
 await p.click('[data-view=tilt]');await p.waitForTimeout(650)
 await shot(p,'立体视角')
 const g=new Game('swap',1,slot)
 const path=g.hint()
 if(path.length===1)await p.click(cell(path[0]))
 else{
   const a=await point(p,path[0]),b=await point(p,path[1])
   await p.mouse.move(a.x,a.y);await p.mouse.down()
   await p.mouse.move(b.x,b.y,{steps:8});await p.mouse.up()
 }
 await idle(p)
 assert.equal((await active(p)).steps,23)
 await p.click('#ccw')
 assert.equal(await p.isDisabled('#ccw'),true)
 await p.click('#cw')
 await p.click('[data-view=flat]');await p.waitForTimeout(610)
 await p.click('#hammer');await p.click(cell(35));await idle(p)
 const hammered=await active(p)
 assert.equal(hammered.hammer,1)
 assert.equal(hammered.steps,23)
 await p.click('#shuffle');await idle(p)
 assert.equal((await active(p)).shuffle,1)
 await p.click('#settings');await p.click(task('help'))
 assert.ok((await p.locator('#modal').textContent()).includes('彩虹球'))
 await p.click(task('resume'));await p.click(task('resume'))
 await p.click('#volume')
 const count=await p.evaluate(()=>window.tones)
 await p.waitForTimeout(400)
 assert.equal(count,await p.evaluate(()=>window.tones))
 await p.click('#volume')
 assert.ok(await p.evaluate(()=>window.tones)>count)
 await p.click('#pause');await p.click(task('levels'))
 assert.equal(await p.locator('.nextNode').getAttribute('data-n'),'1')
 assert.equal(await p.locator('#enter').innerText(),'继续游戏')
 await p.click('#enter')
 await p.click('[data-mode=group]')
 const group=await active(p)
 const groupStart=group.cells.findIndex((v,i)=>cluster(group.cells,i).length>1)
 await p.click(cell(groupStart));await idle(p)
 assert.equal((await active(p)).steps,31)
 await p.click('[data-mode=swap]')
 assert.equal((await active(p)).steps,23)
 console.log('Desktop switch, swap, 3D drag, hint, sound, boosters, levels, pause and persistence passed')
 for(const fx of ['rainbow','meteor','fireworks','snow','flora']){
   const demo=new Game('group',6)
   await setup(p,'group',demo)
   await p.click('#settings')
   await p.click('[data-id="'+fx+'"][data-do=show]')
   if(fx==='meteor')await shot(p,'设置')
   await p.click(task('resume'))
   await p.click('#power')
   await p.waitForTimeout(275)
   await shot(p,fx)
   await idle(p)
   const next=await active(p)
   assert.equal(next.power,0)
   assert.equal(next.steps,demo.steps)
   assert.equal(next.score,demo.open.length*10)
   assert.equal(next.frost.length,0)
   assert.equal(next.cells.filter(t=>t.id<=demo.serial).length,0)
 }
 const win=new Game('group',1)
 win.goals=[{k:win.cells[win.open[0]].k,left:1,need:1}]
 await setup(p,'group',win)
 await p.click('#power')
 await p.waitForSelector('dialog.result[open]')
 await p.waitForTimeout(350)
 await shot(p,'通关')
 await p.click(task('next'))
 assert.equal(await p.locator('.nextNode').getAttribute('data-n'),'2')
 assert.equal(await p.locator('.wonNode').count(),1)
 await p.click('#enter')
 assert.equal((await active(p)).level,2)
 await p.click('#level')
 assert.equal(await p.locator('.wonNode').count(),1)
 await p.click('#enter')
 const rush=new Game('rush')
 rush.seconds=3; rush.turn=1
 await setup(p,'rush',rush)
 await p.click('#pause')
 const time=await p.locator('#left').textContent()
 await p.waitForTimeout(1300)
 assert.equal(time,await p.locator('#left').textContent())
 await p.click(task('resume'));await p.waitForSelector('dialog.result[open]')
 assert.ok((await p.locator('#modal').textContent()).includes('时间到啦'))
 await p.click(task('retry'))
 assert.equal((await active(p)).seconds,60)
 await p.click('#settings');await p.click(task('less'));await p.click(task('resume'))
 await p.keyboard.press('b')
 await idle(p);assert.ok((await active(p)).score>=600)
 await p.close()
 console.log('All five clear effects, level advancement, timeout and keyboard passed')
}
async function mobile(){
 const p=await start(390,844,true)
 await shot(p,'手机版')
 await p.tap('[data-mode=link]')
 const snap=await active(p),g=new Game('link',1,snap)
 const session=await p.context().newCDPSession(p)
 async function swipe(path){
   for(let i=0;i<path.length;i++){
     const pt=await point(p,path[i])
     await session.send('Input.dispatchTouchEvent',{type:i===0?'touchStart':'touchMove',touchPoints:[{...pt,id:1}]})
     await p.waitForTimeout(60)
   }
   await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   await idle(p)
 }
 await swipe(g.hint())
 assert.equal((await active(p)).steps,26)
 await p.tap('[data-view=tilt]');await p.waitForTimeout(670)
 const loop=new Game('link')
 const square=[27,28,36,35,27]
 square.forEach(i=>loop.cells[i].k=4)
 await setup(p,'link',loop)
 await swipe(square)
 const after=await active(p)
 assert.equal(after.steps,26)
 assert.equal(after.score,loop.cells.filter(t=>!t.lock&&t.k===4).length*10)
 loop.cells.forEach((t,i)=>{
   if(t.lock&&t.k===4){
     assert.equal(after.cells[i].id,t.id)
     assert.equal(after.cells[i].lock.left,t.lock.left-1)
   }
 })
 await p.tap('#settings')
 await p.waitForTimeout(340)
 await shot(p,'手机设置')
 await p.tap(task('resume'))
 await p.tap('[data-mode=group]')
 const g2=await active(p)
 const target=g2.cells.findIndex((t,i)=>cluster(g2.cells,i).length>1)
 await p.tap(cell(target));await idle(p)
 assert.equal((await active(p)).steps,31)
 await p.tap('#pause');await p.tap(task('retry'))
 assert.equal((await active(p)).steps,32)
 await p.tap('[data-view=flat]');await p.waitForTimeout(640)
 await p.tap('[data-mode=swap]')
 await p.waitForTimeout(650)
 const before=await active(p)
 await swipe(new Game('swap',1,before).hint())
 assert.equal((await active(p)).steps,24)
 await p.close()
 console.log('Touch link, 3D closed loop, group, retry and swap passed')
}
try{
 await Promise.all([desktop(),mobile()])
 assert.deepEqual(errors,[])
 console.log('Offline browser checks passed')
}finally{
 await browser.close()
}
