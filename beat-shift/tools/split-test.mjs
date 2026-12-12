import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createServer} from 'node:http'
import {readFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const path='/tmp/beatshift3'
mkdirSync(path,{recursive:true})
const music=readFileSync('blender/loop.wav')
const serve=createServer((req,res)=>{res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Content-Type','audio/wav');res.end(music)})
await new Promise(ok=>serve.listen(0,'127.0.0.1',ok))
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal']})
try{
 const mobile={width:390,height:844},desk={width:1260,height:740},land={width:844,height:390}
 const p=await browser.newPage({viewport:mobile,hasTouch:true}),errors=[]
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>{console.log('error',e);errors.push(e.message)})
 await p.addInitScript(()=>{
   window.testTime=0
   window.AudioContext=class extends AudioContext { get currentTime(){return window.testTime} }
 })
 await p.goto(pathToFileURL(resolve('BeatShift.html')).href)
 await p.waitForSelector('#loading.done',{state:'attached'})
 const snap=async name=>{await p.waitForTimeout(340);await p.screenshot({path:path+'/'+name+'.png'})}
 const click=q=>p.click(q)
 const tick=(t,keys=[])=>p.evaluate(async([t,keys])=>{
   window.testTime=t
   for(const code of keys)dispatchEvent(new KeyboardEvent('keydown',{code}))
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
 },[t,keys])
 const size=s=>p.setViewportSize(s)
 await snap('home'); await size(desk);await snap('desktop');await size(mobile)
 await click('#heroButton')
 await snap('crew-phone');await size(land);await snap('crew-land')
 await size(desk);await snap('crew-desktop');await size(mobile)
 const pick=id=>click('.crewCards [data-id="'+id+'"]')
 await pick(2);assert.equal(await p.innerText('#heroButton b'),'磁带')
 await p.reload();await p.waitForSelector('#loading.done',{state:'attached'})
 assert.equal(await p.innerText('#heroButton b'),'磁带')
 await snap('bass')
 await click('#heroButton');await pick(0)
 await click('#multiButton');await snap('choose');await click('[data-party=net]'); await snap('net')
 await click('#partyDialog .sheetX')
 const cdp=await p.context().newCDPSession(p)
 const twoPoints=async(type,touchPoints=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
 let start=0
 for(const kind of ['classic','street','run','skate']){
   await click('#disciplines [data-kind='+kind+']')
   await click('#multiButton')
   const ids={classic:[0,1],street:[2,3],run:[1,2],skate:[3,1]}[kind]
   for(let i=0;i<=1;i++){
     const side='.sideGuide [data-player-select="'+i+'"]'
     await click(side);await pick(ids[i])
     assert.equal(await p.innerText(side+' b'),['橘焰','霓猫','磁带','疾风'][ids[i]])
   }
   await click('#playSplit')
   await p.waitForSelector('[data-party=split] #pads2')
   await tick(start+2.075,['KeyD','ArrowLeft'])
   await tick(start+2.26)
   const scores=await p.locator('#partyScores strong').allInnerTexts()
   if(kind==='classic'){
     assert.ok(+scores[0]>0&&scores[0]===scores[1])
     await tick(start+2.575)
     const points=await p.evaluate(()=>['#pads','#pads2'].map((deck,id)=>{
       const r=document.querySelector(deck+' .pad:nth-child(2)').getBoundingClientRect()
       return {id:id+1,x:r.x+r.width/2,y:r.y+r.height/2}
     }))
     await twoPoints('touchStart',points);await twoPoints('touchEnd')
     await tick(start+2.71)
     const next=await p.locator('#partyScores strong').allInnerTexts()
     assert.ok(+next[0]>+scores[0]&&next[0]===next[1],JSON.stringify(next))
   }
   if(kind==='street')await tick(start+4.075,['KeyD','ArrowRight'])
   if(kind==='skate'||kind==='run'){
     await tick(start+3.65)
     const swipe=y=>[80,310].map((x,i)=>({x,y,id:i+1}))
     await twoPoints('touchStart',swipe(410));await twoPoints('touchMove',swipe(300));await twoPoints('touchEnd')
     await tick(start+3.78)
   }
   await snap(kind+'-phone')
   await size(land);await snap(kind+'-land')
   await size(desk);await snap(kind+'-desktop')
   await click('#pause')
   await p.getByText('继续游戏',{exact:true}).click()
   await tick(start+110)
   await p.waitForSelector('#overlay[open]')
   console.log(kind,await p.innerText('#modalTitle'),await p.locator('#modalBody .stat b').allInnerTexts())
   await p.getByText('返回选曲',{exact:true}).click()
   await size(mobile);start+=110
 }
 await click('#disciplines [data-kind=classic]')
 await click('#musicButton');await snap('music')
 await p.setInputFiles('#audioFile',{name:'夜晚的节奏.wav',mimeType:'audio/wav',buffer:music})
 await p.waitForSelector('.tuning')
 await snap('wave')
 console.log('BPM',await p.inputValue('.rate'))
 await click('.audition');await click('.audition')
 await p.fill('.rate','128')
 await click('.applyMusic')
 await p.waitForSelector('body.imported')
 assert.equal(await p.innerText('#bpm'),'128')
 await snap('custom')
 await click('#start')
 await tick(start+5,['KeyD'])
 await click('#pause');await p.getByText('返回选曲',{exact:true}).click()
 await click('#musicButton')
 await click('.urlOpen')
 await p.fill('.urlForm input','http://127.0.0.1:'+serve.address().port+'/Online.wav')
 await click('.urlForm button')
 await p.waitForFunction(()=>document.querySelector('.tuneTitle strong').textContent==='Online')
 await click('.applyMusic')
 assert.equal(await p.innerText('#trackName'),'ONLINE')
 await click('#listen');await click('#listen')
 await click('#prev')
 assert.equal(await p.innerText('#trackName'),'REDLINE')
 assert.deepEqual(errors,[])
 console.log('PASS · 4 offline split modes, music import, correction, URL, preview, return')
}finally{await browser.close();serve.close()}
