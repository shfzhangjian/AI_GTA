// Real-time gameplay: four human-controllable avatars, shared screen and independent cameras. Only browser input events drive the game.
import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {setTimeout as sleep} from 'node:timers/promises'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const width=1600,height=900,port=39864,local='http://127.0.0.1:'+port+'/'
const folder='qa/near'
fs.mkdirSync(folder,{recursive:true})
const server=spawn(process.execPath,['play/lan.cjs','--test'],{windowsHide:true,env:{...process.env,FROSTLIGHT_PORT:String(port)}})
server.stderr.on('data',d=>console.log(d.toString()))
await once(server.stdout,'data')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist','--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader']})
const pages=[],frames=[],errors=[],marks=[]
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
const p=await browser.newPage({viewport:{width,height}})
p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,250))})
const allkeys=['w','ArrowUp','i','t']
const down=(...keys)=>Promise.all(keys.map(k=>p.keyboard.down(k)))
const up=(...keys)=>Promise.all(keys.map(k=>p.keyboard.up(k)))
const tap=k=>p.keyboard.press(k)
const photo=name=>p.screenshot({path:'qa/near-'+name+'.jpg',quality:94})
const lens=async (player,num)=>{
 const index=player-1
 const current=await p.evaluate(i=>[__park.app.players[i].lens,__park.app.players[i].focus],index)
 if(!current[1])await tap(String(player))
 for(let n=0;n<(num-current[0]+4)%4;n++)await tap('c')
}
async function race(id){
 await up(...allkeys)
 await tap('m')
 await sleep(420)
 await p.click('[data-d="'+id+'"]')
 await sleep(690)
 await p.click('#race')
 await p.waitForFunction(n=>__park.app.players.every(x=>x.run?.g.id===n),id)
 await sleep(2350)
 await down(...allkeys)
 await p.waitForFunction(()=>__park.app.players.every(x=>x.run.wait===0))
}
const report=()=>p.evaluate(()=>__park.app.players.map(p=>[p.mode,...p.person.root.position.toArray().map(x=>+x.toFixed(2)),+p.person.root.rotation.y.toFixed(2),p.state?.stat]))
const at=async d=>p.waitForFunction(s=>__park.app.players[0].state?.progress*372>=s,d)
try{
 await recorder(p)
 await p.goto(local+'?qa=1')
 await p.waitForFunction(()=>!!window.__park)
 await p.click('[data-n="4"]');await p.click('#go')
 await lens(1,2);await lens(4,1);await lens(3,3);await lens(2,3)
 await sleep(3720)
 rec=await startScreencast(p)
 audioStart=await p.evaluate(()=>startAudio())
 await sleep(850)
 mark('walk')
 await down('ShiftLeft',...allkeys)
 await sleep(2170);await photo('walk')
 await sleep(970)
 await lens(1,2)
 await sleep(1430)
 mark('run')
 await up('ShiftLeft')
 await sleep(1280);await photo('run')
 await tap('0')
 await sleep(1390)
 await up('ArrowUp','i')
 await sleep(535);await up('w','t')
 await sleep(430)
 await lens(1,2)
 mark('turn')
 await down('d','f');await sleep(653);await up('d','f')
 await sleep(510)
 await down('ShiftLeft','w','t')
 await sleep(1230)
 mark('contact');await photo('cross')
 console.log(await report())
 await up('w','t','ShiftLeft')
 await sleep(280)
 await down('e','y');await sleep(170);await up('e','y')
 await sleep(1150)
 await down('a','h');await sleep(655);await up('a','h')
 await sleep(360);await lens(1,1)
 await down('w','t','i','ArrowUp')
 await sleep(535);await tap('Space');await sleep(1360)
 await up(...allkeys)
 await sleep(550)
 await lens(1,2)
 await race(2);mark('ski')
 await p.evaluate(()=>{
   // Drive the same digital controls as a player, reading only the route and on-screen progress.
   const keys=[['KeyD','KeyA','KeyE'],['ArrowRight','ArrowLeft','Enter'],['KeyL','KeyJ','KeyO'],['KeyH','KeyF','KeyY']]
   const event=(code,down)=>document.body.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true}))
   for(let i=0;i<4;i++){
     const use=n=>keys[i][n>0?0:1]
     let control=0,jumps=0
     const timer=setInterval(()=>{
       const pl=__park.app.players[i],s=pl.state,track=__park.land.tracks[2]
       if(!pl.run||pl.run.g.id!==2||pl.done||__park.app.paused){
         clearInterval(timer);if(control)event(use(control),false);return
       }
       if(!s||pl.run.wait>0)return
       const d=s.progress*track.length,next=track.gates.find(g=>g.s>d+.7)
       const x=s.position.x-track.at(d).x
       const velocity=Math.tan(s.yaw-Math.PI-track.heading(d))*Math.max(3,s.speed)
       const dest=(next?.mid||0)+[-2.55,-.8,.95,2.74][i]+.35*Math.sin(d*.057+i)
       const diff=dest-x-velocity*.212
       const value=diff>.4?-1:diff<-.4?1:0
       if(value!==control){
         if(control)event(use(control),false)
         if(value)event(use(value),true)
         control=value
       }
       if(jumps<2&&d>[74,233][jumps]+i*4.3){
         jumps++;event(keys[i][2],true);setTimeout(()=>event(keys[i][2],false),151)
       }
     },55)
   }
 })
 await sleep(1400);await photo('ski')
 await at(26);await lens(2,3);await sleep(1600);await photo('gate')
 await at(57);await lens(1,2)
 await at(80);await photo('air')
 await at(108);await lens(4,1);await sleep(1780);await photo('parallel')
 await at(173);await tap('0')
 await at(210);await lens(3,3)
 await at(250);await lens(1,1)
 await at(317);await lens(1,2)
 await p.waitForFunction(()=>__park.app.players.every(p=>p.done),null,{timeout:12000})
 console.log(await report());mark('ski-score')
 await sleep(1420)
 await race(3);mark('skate')
 const boosts=Promise.all(['e','Enter','o','y'].map(async(k,i)=>{
   await sleep(640+204*i)
   for(let j=0;j<5-i;j++){await down(k);await sleep(124);await up(k);await sleep(1840+i*249)}
 }))
 await sleep(2200);await photo('ice')
 await sleep(1670);await lens(1,3)
 await sleep(1200);await photo('face')
 await sleep(2110);await lens(2,2)
 await sleep(2000);await photo('curve')
 await sleep(1050);await lens(1,3)
 await sleep(1700);await photo('lap')
 await sleep(1410);await tap('0')
 await boosts
 await p.waitForFunction(()=>__park.app.players.every(p=>p.done),null,{timeout:16000})
 mark('skate-score')
 console.log(await report())
 await up(...allkeys)
 await sleep(1860)
 await rec();rec=null
 const audio=await p.evaluate(()=>stopAudio())
 fs.writeFileSync(folder+'/audio.webm',Buffer.from(audio,'base64'))
 console.log({errors,fps:frames.length*1000/(last-first),seconds:(last-first)/1000,audioOffset:audioStart-first})
 assert.deepEqual(errors,[])
}finally{
 fs.writeFileSync(folder+'/session.json',JSON.stringify({first,frames,marks,audioStart,errors}))
 if(rec)await rec().catch(()=>{})
 await browser.close();server.kill()
}
