// Local, deterministic capture of in-engine play. No network or prerendered backgrounds.
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {driver} from './route.js'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import fs from 'node:fs'
const width=1600,height=900,fps=30,duration=39,frames=fps*duration
fs.mkdirSync('captures/work',{recursive:true})
const movie='captures/work/game.mp4',pcm='captures/work/audio.pcm'
const browser=await chromium.launch({channel:'chrome',args:['--enable-webgl','--disable-background-timer-throttling','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width,height},offline:true})
 p.on('pageerror',console.error);p.on('console',m=>console.log(m.text().slice(0,200)))
 await p.goto(pathToFileURL('index.html').href+'?qa&hold')
 await p.waitForFunction(()=>window.sunlineReady)
 await p.evaluate('window.drive=('+driver.toString()+')(qa.g)')
 await p.evaluate(({width,height,frames,duration,fps})=>{
  let seed=459;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const {g,audio,tick,draw}=qa
  const old=window.AudioContext,offline=window.ctxOffline=new OfflineAudioContext(2,48000*duration,48000)
  window.clockTime=0
  Object.defineProperty(offline,'currentTime',{configurable:true,get(){return window.clockTime}})
  offline.resume=async()=>{}
  window.AudioContext=function(){return offline}
  audio.start();window.AudioContext=old
  const screen=document.createElement('canvas');screen.width=width;screen.height=height
  const c=screen.getContext('2d',{alpha:false})
  const cut=30.25
  window.snapBatch=(from,to)=>{
   let batch=[]
   for(let i=from;i<to;i++){
    const t=window.clockTime=i/fps
    if(t<cut){
     if(t<1.4){g.cameraYaw=-.185-.13*(1-t/1.4);g.tilt=.068+.035*(1-t/1.4)}
     drive()
    }else{
     if(!g.air){
      console.log('delivery',g.stage,g.finishTime,g.fx.broken)
      g.keys.clear();g.key('KeyF')
      g.p.set(-343,.14,124);g.key('KeyF');g.player.p.y=23;g.cameraYaw=0
     }
     const s=t-cut
     g.keys.clear()
     if(s<5.28)g.keys.add('KeyW')
     if(s>3.0&&s<8.02)g.keys.add('Space')
     if(s>5.4&&s<6.7)g.keys.add('KeyD')
     g.cameraYaw=-.17-s*.148;g.orbit=1;g.tilt=.19+.017*s
    }
    tick(1/fps);draw()
    c.drawImage(document.getElementById('scene'),0,0,width,height)
    c.drawImage(document.getElementById('hud'),0,0,width,height)
    const fade=Math.max(0,1-t*4,1-Math.abs(t-cut)*4.5,1-(duration-t)*1.6)
    if(fade){c.fillStyle='rgba(6,14,22,'+fade+')';c.fillRect(0,0,width,height)}
    batch.push(screen.toDataURL('image/jpeg',.94).split(',')[1])
   }
   return batch
  }
 },{width,height,frames,duration,fps})
 const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','pipe:0','-an','-c:v','libx264','-threads','6','-preset','fast','-pix_fmt','yuv420p','-crf','21',movie],{stdio:['pipe','ignore','inherit'],windowsHide:true})
 const end=once(ff,'close')
 try{
  for(let i=0;i<frames;i+=10){
   const batch=await p.evaluate(([a,b])=>snapBatch(a,b),[i,Math.min(i+10,frames)])
   for(let data of batch)if(!ff.stdin.write(Buffer.from(data,'base64')))await once(ff.stdin,'drain')
   if(i%150===0)console.log(i,'/',frames)
  }
 }finally{ff.stdin.end()}
 if((await end)[0]!==0)throw Error('video encoder')
 const count=await p.evaluate(async()=>{
  const off=ctxOffline;delete off.currentTime
  const out=await off.startRendering(),l=out.getChannelData(0),r=out.getChannelData(1)
  const pcm=new Int16Array(l.length*2)
  for(let i=0;i<l.length;i++){pcm[2*i]=Math.min(32767,Math.max(-32767,l[i]*32767));pcm[2*i+1]=Math.min(32767,Math.max(-32767,r[i]*32767))}
  window.pcm=new Uint8Array(pcm.buffer);return window.pcm.length
 })
 fs.writeFileSync(pcm,'')
 for(let i=0;i<count;i+=480000){
  const data=await p.evaluate(i=>{let val='';for(let j=i;j<Math.min(i+480000,pcm.length);j+=12000)val+=String.fromCharCode(...pcm.subarray(j,j+12000));return btoa(val)},i)
  fs.appendFileSync(pcm,Buffer.from(data,'base64'))
 }
 execFileSync('ffmpeg',['-loglevel','error','-y','-i',movie,'-f','s16le','-ar','48000','-ac','2','-i',pcm,'-af','volume=3dB,afade=t=out:st=38:d=1','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart','落日飞驰_实机.mp4'],{windowsHide:true})
}finally{await browser.close()}
