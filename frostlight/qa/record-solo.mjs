// Capture an actual single-player session. Send keyboard and mouse input only.
import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {setTimeout as sleep} from 'node:timers/promises'
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
const width=1920,height=1080,port=39876,local='http://127.0.0.1:'+port+'/'
const folder='qa/solo-take'
fs.mkdirSync(folder,{recursive:true})
const server=spawn(process.execPath,['play/lan.cjs','--test'],{windowsHide:true,env:{...process.env,FROSTLIGHT_PORT:String(port)}})
server.stderr.on('data',d=>console.log(d.toString()))
await once(server.stdout,'data')
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist','--disable-renderer-backgrounding','--disable-background-timer-throttling','--disable-backgrounding-occluded-windows','--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader']})
const frames=[],errors=[],marks=[]
let first=0,last=0,audioStart=0,count=0
function mark(label){console.log(label,((Date.now()-first)/1000).toFixed(2),frames.length);marks.push({label,sec:(Date.now()-first)/1000});fs.writeFileSync(folder+'/progress.json',JSON.stringify({frames,marks}))}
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
 await c.send('Page.startScreencast',{format:'jpeg',quality:93,maxWidth:width,maxHeight:height,everyNthFrame:1})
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

const down=k=>p.keyboard.down(k)
const up=k=>p.keyboard.up(k)
const tap=k=>p.keyboard.press(k,{delay:62})
const hold=async(k,dt)=>{await down(k);await sleep(dt);await up(k)}
const read=()=>p.evaluate(()=>{
  const q=__park.app.players[0],s=q.state
  return {count:__park.app.players.length,id:q.run?.g.id,time:q.run?.start,mode:q.mode,lens:q.lens,stat:s?.stat,near:s?.hint,fall:q.reaction?.kind,air:s?.air}
})
const lens=async mode=>{
 let {lens:v}=await read()
 if(v===mode)return
 if(v===4){await tap('z');v=0}
 if(mode===4){await tap('z');return}
 for(let i=0;i<(mode-v+4)%4;i++)await tap('c')
}
async function play(id,label,auto=true){
 await up('w');await tap('m')
 await sleep(250)
 await p.click('[data-d="'+id+'"]');await sleep(320)
 await p.click('#join')
 await p.waitForFunction(n=>__park.app.players[0].run?.g.id===n,id)
 const status=await read()
 assert.equal(status.count,1)
 if(auto){await sleep(2110);await down('w')}
 await p.waitForFunction(()=>__park.app.players[0].run.wait===0)
 mark(label)
 return status.time
}
const distance=meters=>p.waitForFunction(m=>{let q=__park.app.players[0];return q.state.progress*[521,300,372][q.run.g.id]>=m},meters,{timeout:22000})
async function gateCourse(id,stop){
 const t0=Date.now()
 let heading='',lastCam=-1,flew=false,gate=-1
 while(Date.now()-t0<26000){
   const r=await p.evaluate(id=>{
     const q=__park.app.players[0],s=q.state,c=__park.land.tracks[id],d=s.progress*c.length
     const i=c.gates.findIndex(g=>g.s>d)
     const x=s.ground.x-c.at(d).x,vx=s.vx-Math.sin(c.heading(d))*Math.sqrt(1-c.grade(d)**2)*s.speed
     return {i,d,x,vx,speed:s.speed,g:c.gates[i],stat:s.stat,impact:q.reaction?.kind,air:s.air}
   },id)
   if(r.d>=stop)break
   if(gate!==r.i){mark((id===1?'tube':'ski')+'Gate'+r.i);console.log(r.stat,r.impact);gate=r.i}
   let cam=id===1?(r.d<34?0:r.d<73?3:r.d<102?1:0):(r.d<30?0:r.d<62?2:r.d<87?3:1)
   if(cam!==lastCam){await lens(cam);lastCam=cam}
   let dir=''
   if(r.g){
     let aim=r.g.mid
     if(id===2&&r.i===2)aim+=.6
     const residual=aim-r.x-r.vx*(id===1?.48:.282)
     if(Math.abs(residual)>(id===1?.5:.58))dir=residual>0?'a':'d'
   }
   if(dir!==heading){
     if(heading)await up(heading)
     if(dir)await down(dir)
     heading=dir
   }
   if(id===2&&!flew&&r.d>33.8){flew=true;mark('jump');await tap('e')}
   await sleep(67)
 }
 if(heading)await up(heading)
}
try{
 await recorder(p)
 await p.goto(local+'?qa=1')
 await p.waitForFunction(()=>!!window.__park)
 await p.click('[data-n="1"]');await p.click('#go')
 await p.mouse.move(1820,974)
 await sleep(4020)
 assert.equal((await read()).count,1)
 rec=await startScreencast(p)
 audioStart=await p.evaluate(()=>startAudio())
 await sleep(280);mark('park');await down('w')
 await sleep(1450);await tap('Space')
 await sleep(1680);await lens(2);mark('run')
 await sleep(2080);await up('w');await lens(4)
 await sleep(320);await tap('e');mark('hello')
 await sleep(2330);await lens(0)
 await play(0,'slide')
 await distance(31);await lens(3);mark('slideFront')
 await distance(95);await lens(1);mark('slideBack')
 await distance(176);await tap('r');mark('slidePOV')
 await distance(282);await tap('r');mark('slideWide')
 await distance(343);await lens(2);mark('slideSide')
 await distance(403);await lens(0);mark('slideFinish')
 await p.waitForFunction(()=>__park.app.players[0].done)
 mark('stamp');await sleep(1380)
 await play(1,'tube')
 await gateCourse(1,132)
 await play(2,'ski')
 await gateCourse(2,105)
 await lens(3)
 await play(3,'ice')
 for(let j=0;j<16;j++){
   if(j===4){await lens(2);mark('skateSide')}
   if(j===7){await lens(1);mark('skateBack')}
   if(j===10){await lens(3);mark('skateCurve')}
   if(j===13){await lens(0);mark('skateWide')}
   await tap('e');await sleep(682)
 }
 await p.waitForFunction(()=>!!__park.app.players[0].done,undefined,{timeout:13500}).catch(()=>{})
 mark('rinkEnd');console.log(await read());await sleep(1150)
 await play(3,'iceAgain')
 await lens(3)
 await sleep(1700);mark('turn')
 await hold('a',800)
 await sleep(1340);mark('fall');console.log(await read())
 await sleep(3630)
 const base=await play(7,'snowball',false)
 let delta=Math.PI/.94
 let delay=Math.ceil((base+1.52)/delta)*delta-(base+1.46)
 await sleep(delay*1000)
 for(let n=0;n<2;n++){
   mark('shot'+n);await hold('e',430);await sleep(1150)
   console.log(await read())
   await sleep(delta*1000-1590)
 }
 await play(5,'reindeer',false);await sleep(720)
 await down('e');await sleep(3400);await up('e')
 await sleep(2110)
 const wheel=await play(4,'wheel',false)
 console.log({wheel})
 await sleep(7900);await hold('d',510);mark('sky')
 await sleep(10500);await hold('d',230);mark('top')
 await sleep(7280);mark('out');await sleep(100)
 await rec();rec=null
 const audio=await p.evaluate(()=>stopAudio())
 fs.writeFileSync(folder+'/audio.webm',Buffer.from(audio,'base64'))
 console.log({errors,fps:frames.length*1000/(last-first),seconds:(last-first)/1000,audioOffset:audioStart-first})
 assert.deepEqual(errors,[])
}finally{
 fs.writeFileSync(folder+'/session.json',JSON.stringify({first,frames,marks,audioStart,errors,solo:true}))
 if(rec)await rec().catch(()=>{})
 await browser.close();server.kill()
}
