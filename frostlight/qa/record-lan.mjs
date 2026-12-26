// Real-time gameplay: four isolated browser profiles. Only browser input events drive the game.
import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {setTimeout as sleep} from 'node:timers/promises'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const test=process.argv.includes('--short')
const width=1280,height=720,port=39862,local='http://127.0.0.1:'+port+'/'
const folder='qa/'+(test?'trial':'realtime')
fs.mkdirSync(folder,{recursive:true})
const server=spawn(process.execPath,['play/lan.cjs','--test'],{windowsHide:true,env:{...process.env,FROSTLIGHT_PORT:String(port)}})
server.stderr.on('data',d=>console.log(d.toString()))
await once(server.stdout,'data')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist','--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader']})
const pages=[],frames=[],errors=[],marks=[]
const names=['阿澈','小北','桃桃','松子']
const all=fn=>Promise.all(pages.map(fn))
const others=fn=>Promise.all(pages.slice(1).map(fn))
const click=(p,s)=>p.locator(s).first().evaluate(b=>b.click())
const press=async(p,k,d=125)=>{await p.keyboard.down(k);await sleep(d);await p.keyboard.up(k)}
let first=0,last=0,audioStart=0,prev,stamp=0,count=0
function mark(label){console.log(label,((Date.now()-first)/1000).toFixed(2),frames.length);marks.push({label,sec:(Date.now()-first)/1000})}
let rec
async function startScreencast(p){
 const c=await p.context().newCDPSession(p)
 c.on('Page.screencastFrame',e=>{
   c.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{})
   const ms=e.metadata.timestamp*1000
   if(ms-last<12)return
   if(!first)first=ms
   last=ms
   const file='f'+String(++count).padStart(5,'0')+'.jpg'
   fs.writeFileSync(path.join(folder,file),Buffer.from(e.data,'base64'))
   frames.push({file,at:ms-first})
 })
 await c.send('Page.startScreencast',{format:'jpeg',quality:91,maxWidth:width,maxHeight:height,everyNthFrame:1})
 return async()=>{await c.send('Page.stopScreencast');await c.detach()}
}
async function recorder(p){
 // Capture only the game's existing audio elements to an in-memory stream.
 await p.addInitScript(()=>{
   const Audio=window.Audio,clips=[]
   window.Audio=class extends Audio{constructor(...args){super(...args);clips.push(this)}}
   window.startAudio=async()=>{
     const ctx=new AudioContext(),out=ctx.createMediaStreamDestination()
     for(const clip of clips)ctx.createMediaElementSource(clip).connect(out)
     await ctx.resume()
     const rec=new MediaRecorder(out.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:144000}),chunks=[]
     rec.ondataavailable=e=>chunks.push(e.data)
     window.stopAudio=()=>new Promise(r=>{
       rec.onstop=async()=>{
         const reader=new FileReader()
         reader.onload=()=>r(reader.result.split(',')[1])
         reader.readAsDataURL(new Blob(chunks,{type:'audio/webm'}))
       }
       rec.stop()
     })
     rec.start(1000)
     return Date.now()
   }
 })
}
const photo=async (p,tag)=>{await p.screenshot({path:'qa/lan-'+tag+'.jpg',quality:93})}
async function invite(h,g){
 await h.keyboard.press('m')
 await h.locator('#atlas').waitFor()
 await sleep(420);await h.click('[data-d="'+g+'"]')
 await sleep(740);await h.click('#inviteMap')
 await h.waitForFunction(()=>document.querySelector('#lanDetails [data-net="cancel"]'))
 await others(async(p,i)=>{
   await sleep(370+540*i);await click(p,'#raceNotice [data-net="ready"]')
 })
 await h.waitForFunction(()=>window.__park.app.lan.race?.ready.length===4)
 await sleep(650)
 await h.click('#lanDetails [data-net="start"]')
 await h.waitForFunction(()=>window.__park.app.lan.race?.phase==='running')
 mark('countdown-'+g)
 await sleep(2000)
 const start=await h.evaluate(()=>__park.app.lan.race.start)
 await sleep(Math.max(0,start-Date.now()-270))
 return start
}
async function finished(h,g){
 await h.waitForFunction(()=>__park.app.lan.race?.phase==='done',null,{timeout:70000})
 await sleep(260)
 const data=await all(p=>p.evaluate(()=>__park.app.lan.race.results.map(x=>[x.name,x.score])))
 console.log(JSON.stringify(data[0]));assert.ok(data[0].every(r=>Number.isFinite(r[1])))
 for(const a of data)assert.deepEqual(a,data[0])
 await sleep(740);await photo(h,'score'+g);mark('finish-'+g)
 await sleep(1980)
 await all(p=>p.keyboard.up('w'));await all(p=>press(p,'q'));await sleep(1100)
}
try{
 const {urls}=await(await fetch(local+'lan-info')).json()
 for(let i=0;i<4;i++){
   const ctx=await browser.newContext({viewport:i===0?{width,height}:{width:480,height:270}})
   const p=await ctx.newPage();pages.push(p)
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,300))})
   p.setDefaultTimeout(15000)
   if(i===0)await recorder(p)
   if(i!==0)await p.addInitScript(()=>{
     const next=window.requestAnimationFrame.bind(window)
     window.requestAnimationFrame=fn=>next(()=>setTimeout(()=>fn(performance.now()),48))
   })
 }
 const h=pages[0]
 await all(async(p,i)=>{
   await p.goto((i===0?local:urls[0]||local)+'?qa=1',{waitUntil:'domcontentloaded'})
   await p.waitForFunction(()=>!!window.__park)
   if(i>0){
     await p.evaluate(()=>{__park.app.hq=false;__park.app.mute=true})
     await click(p,'#lan');await p.fill('#nick',names[i])
   }
 })
 await h.bringToFront()
 await h.addStyleTag({content:'.lan-link input{filter:blur(5px)}'})
 rec=await startScreencast(h);audioStart=await h.evaluate(()=>startAudio())
 await sleep(1600)
 mark('title');await photo(h,'title')
 await h.click('#lan');await h.locator('#nick').waitFor()
 await sleep(440);await h.fill('#nick',names[0]);await sleep(780)
 await h.click('#lanCreate')
 await h.locator('#backPark').waitFor()
 const code=await h.evaluate(()=>__park.app.lan.code)
 mark('create')
 for(let i=1;i<=3;i++){
   const p=pages[i]
   await sleep(620)
   await p.fill('#roomCode',code)
   await click(p,'#lanJoin')
   await p.locator('#backPark').waitFor()
 }
 await h.waitForFunction(()=>__park.app.lan.peers.length===3)
 await sleep(980);await photo(h,'roster');await h.click('#backPark')
 await others(p=>click(p,'#backPark'));mark('meet')
 await sleep(1240)
 await all(async(p,i)=>{
   if(i===0)return
   await sleep((i-1)*270)
   await press(p,'w',720+i*165)
   await press(p,'a',1270)
   await press(p,'e')
 })
 await photo(h,'friends')
 await sleep(420)
 await press(h,'d',174)
 await h.keyboard.down('w');await sleep(540);await press(h,'Space');await sleep(551);await h.keyboard.up('w')
 await sleep(430);await press(h,'a',185);await sleep(470)
 await all(async(p,i)=>{
   if(i>0){await press(p,'d',1290);await sleep(i*72)}
   await press(p,'w',i===0?1450:1440+i*160)
 })
 await sleep(420)
 mark('free-roam')
 if(!test){
   const start=await invite(h,2)
   // Steering decisions from the course and speed readouts. No changes to the simulation or timescale.
   await all(async(p,i)=>{
     await p.keyboard.down('w')
     await p.evaluate(i=>{
       const input=(code,down)=>document.body.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true}))
       let control=0,jumped=false
       const timer=setInterval(()=>{
         const pl=__park.app.players[0],s=pl.state,track=__park.land.tracks[2]
         if(!pl.run||pl.done){
           clearInterval(timer);input('KeyD',false);input('KeyA',false);return
         }
         if(!s||pl.run.wait>0)return
         const d=s.progress*track.length,next=track.gates.find(g=>g.s>d+.55)
         const x=s.position.x-track.at(d).x
         const angle=s.yaw-Math.PI-track.heading(d)
         const velocity=Math.tan(angle)*Math.max(3,s.speed)
         const dest=(next?.mid||0)+[1.2,-1.5,2.75,-2.65][i]
         const diff=dest-x-velocity*.238
         const value=diff>.52?-1:diff<-.52?1:0
         if(value!==control){
           if(control)input(control===1?'KeyD':'KeyA',false)
           if(value)input(value===1?'KeyD':'KeyA',true)
           control=value
         }
         if(!jumped&&d>75+i*5){
           jumped=true;input('KeyE',true);setTimeout(()=>input('KeyE',false),160)
         }
       },64)
     },i)
   })
   mark('ski')
   await sleep(2600);await photo(h,'ski')
   await sleep(4800);await press(h,'r')
   await sleep(3500);await press(h,'r')
   await finished(h,2);await all(p=>p.keyboard.up('w'))
   await sleep(430)
   await invite(h,3);mark('ice')
   await all(async(p,i)=>{await sleep(i*145);await p.keyboard.down('w')})
   const skating=all(async(p,i)=>{
     for(let j=0;j<7-i;j++){await sleep(1170+i*210);await press(p,'e',90)}
   })
   await sleep(1700);await photo(h,'ice')
   await skating
   await finished(h,3);await all(p=>p.keyboard.up('w'))
   const ride=await invite(h,5);mark('carousel')
   for(const [i,at] of [1.5,4.149,7.176,10.365,13.338,16.905,19.77,22.311,25.878,28.446].entries()){
     await sleep(Math.max(0,ride+at*1000-Date.now()-60))
     await all(async(p,k)=>{await sleep((k*72+i*7)%246);await press(p,'e',140)})
     if(i===1)await photo(h,'carousel')
   }
   await finished(h,5)
 }
 await sleep(720);await rec();rec=null
 const audio=await h.evaluate(()=>stopAudio())
 fs.writeFileSync(folder+'/audio.webm',Buffer.from(audio,'base64'))
 console.log({errors,fps:frames.length*1000/(last-first),seconds:(last-first)/1000,audioOffset:audioStart-first})
}finally{
 fs.writeFileSync(folder+'/session.json',JSON.stringify({first,frames,marks,audioStart,errors}))
 if(rec)await rec().catch(()=>{})
 await browser.close();server.kill()
}
