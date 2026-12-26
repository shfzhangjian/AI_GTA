// Real-time gameplay: four human-controllable avatars, shared screen and independent cameras. Only browser input events drive the game.
import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {setTimeout as sleep} from 'node:timers/promises'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const width=1600,height=900,port=39868,local='http://127.0.0.1:'+port+'/'
const folder='qa/collision-final'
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
const photo=name=>p.screenshot({path:'qa/crash-'+name+'.jpg',quality:94})
const lens=async (seat,mode)=>{
 let [v,focus]=await p.evaluate(i=>{const q=__park.app.players[i];return [q.lens,q.focus]},seat-1)
 if(!focus)await tap(String(seat))
 if(v===mode)return
 if(v===4){await tap('z');v=0}
 if(mode===4){await tap('z');return}
 for(let i=0;i<(mode-v+4)%4;i++)await tap('c')
}
async function race(id){
 await up(...allkeys)
 await tap('m')
 await sleep(295)
 await p.click('[data-d="'+id+'"]')
 await sleep(460)
 await p.click('#race')
 await p.waitForFunction(n=>__park.app.players.every(x=>x.run?.g.id===n),id)
 await sleep(2350)
 await down(...allkeys)
 await p.waitForFunction(()=>__park.app.players.every(x=>x.run.wait===0))
}
try{
 await recorder(p)
 await p.goto(local+'?qa=1')
 await p.waitForFunction(()=>!!window.__park)
 await p.click('[data-n="4"]');await p.click('#go')
 await tap('z')
 await sleep(3870)
 rec=await startScreencast(p)
 audioStart=await p.evaluate(()=>startAudio())
 await sleep(650)
 const greet=['e','Enter','o','y']
 await down(...greet);await sleep(160);await up(...greet)
 await sleep(650);await photo('faces');await sleep(1310);mark('start')
 async function clip(title,id,key,start,hold,snap,end){
   await race(id)
   let t0=Date.now()
   const since=t=>sleep(Math.max(0,t+t0-Date.now()))
   mark(title)
   await since(start);await down(key)
   await since(start+hold);await up(key)
   await since(snap)
   const hits=await p.evaluate(()=>__park.app.players.map(({reaction:r,lens})=>r?[r.kind,r.fall,+r.age.toFixed(3),lens]:null))
   console.log(title,hits)
   marks.at(-1).hits=hits
   await photo(title)
   await since(end)
   await up(...allkeys)
 }
 await lens(1,3)
 await clip('pile',3,'d',515,800,3460,7060)
 await clip('ski',2,'a',2000,800,3110,6360)
 await lens(4,3)
 await clip('rail',2,'f',2000,2000,4300,7740)
 await lens(4,4);await lens(1,3)
 await clip('ice',3,'a',1980,805,3910,7270)
 await lens(1,4);await lens(3,3)
 await clip('pass',2,'h',2000,800,3060,6880)
 await lens(3,4);await tap('0')
 await clip('four',3,'d',520,800,3420,7190)
 await sleep(240)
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
