import {impactMix} from '../src/impact.js'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
const preview=process.argv.includes('--check')
const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
const p=await b.newPage({viewport:{width:1280,height:720}})
p.on('pageerror',e=>console.log(e))
const c=await p.context().newCDPSession(p)
await p.goto(pathToFileURL('qa/test.html').href);await p.waitForFunction(()=>window.inspectVolley)
await p.evaluate(()=>{inspectVolley.hold=true;window.times=new WeakMap();window.recorded=[];window.seen=new Set();window.phase=0;window.until=23;window.order=[[0,1,3,7,'celebrate'],[4,6,1,3,'encourage'],[2,0,5,4,'celebrate'],[7,5,1,6,'encourage'],[0,3,4,6,'match']];window.trial=-1;let seed=7;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)})
await p.waitForTimeout(1100)
const out=preview?null:spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-c:v','libx264','-threads','5','-crf','21','-preset','medium','-pix_fmt','yuv420p','qa/visual-track.mp4'],{windowsHide:true})
out?.stderr.on('data',s=>console.error(s.toString()))
let count=0,done=false
for(let i=0;i<2520;i++){
 const state=await p.evaluate(i=>{
  const a=inspectVolley
  const sim=a.state
  if(phase===0&&i===until){
   a.act('roster');window.phase=1;window.until=i
  }
  if(phase===1&&i>=until&&sim.mode!=='replay'){
   window.trial++
   if(trial<order.length){
    const k=a.state.picker
    for(const i of [3,2,1,0]){k.setSlot(i);k.select(order[trial][i])}
    window.until=i+(trial===0?31:15);window.phase=2
   }else{
    a.act('confirm');window.until=i+29;window.phase=4
   }
  }
  if(phase===2&&i===until){
   const cmd=order[trial][4]
   if(cmd==='match'){
    a.act('confirm');a.state.prefs.autoReplay=false;a.act('start')
    a.auto=true;a.state.match.duo[0]=100;a.act('combine');window.phase=5
   }else{a.act(cmd);window.phase=3}
  }
  if(phase===3&&sim.mode==='replay'&&sim.reel.t>=sim.reel.end-.035){a.act('skip');window.until=i+1;window.phase=1}
  if(phase===4&&i===until){
   a.state.prefs.autoReplay=false
   a.act('start');a.auto=true;window.phase=5
  }
  const current=a.state.match
  if(phase===5&&a.state.mode==='game'){
   if(current.celebration){
    const h=current.celebration
    for(const step of h.steps){
     if(step.played&&!seen.has(step)){
      seen.add(step)
      if(step.kind!=='hug')recorded.push({i,action:['low','double','high'].includes(step.kind)?'five':step.kind,mode:'game'})
     }
    }
    if(current.t>=h.end-.05)window.phase=6
   }
   if(current.duo[0]===100&&!current.paired&&!current.done&&!current.pairs[0])a.act('combine')
   if(current.focusWindow&&current.clash.at-current.t<.1)a.hit()
   if(current.state==='wait'&&current.t-current.serverAt>.64){
    if(current.pairs[0]){window.phase=6}
    else a.hit()
   }

  }
  a.advance(2)
  const {mode,match:m,reel:r}=a.state
  for(const anim of document.getAnimations()){
   if(!times.has(anim)){times.set(anim,i);anim.pause()}
   anim.currentTime=1000*(i-times.get(anim))/30
  }
  for(const e of (mode==='replay'?r.events:m.events)){
   const key=mode+trial+'-'+e.t
   if(seen.has(key)||mode==='replay'&&(r.t<e.t||e.t<r.start))continue
   seen.add(key)
   if(e.kind==='gesture'&&!e.sound)continue
   recorded.push({i,action:e.sound||e.action||'sand',mode})
   if(e.duel)recorded.push({i,action:'clash',mode})
  }
  return [mode,m.rally,m.points,m.state,recorded.length,m.blocks,m.saves,m.pairs[0],phase,trial]
 },i)
 if(state[8]===6){done=true;console.log(state,i);break}
 if(preview&&i%60)continue
 const {data}=await c.send('Page.captureScreenshot',{format:'jpeg',quality:94,fromSurface:true})
 const frame=Buffer.from(data,'base64')
 if(preview||i%75===0||i===707||i===736){console.log(i,state);writeFileSync('qa/still-'+i+'.jpg',frame)}
 if(preview)continue
 if(!out.stdin.write(frame))await once(out.stdin,'drain')
 count++
}
const cues=await p.evaluate(()=>recorded)
if(preview){console.log(cues);await b.close();process.exit(0)}
out.stdin.end()
await once(out,'exit')
await b.close()
console.log(count,done,cues)
const duration=count/30,fromEnd=duration-0.48
const filters=['[1:a]volume=0.35[track]','[2:a]volume=0.38[sea]']
const inputs=['[track]','[sea]']
const args=['-v','error','-y','-i','qa/visual-track.mp4','-stream_loop','-1','-i','assets/music.mp3','-stream_loop','-1','-i','assets/waves.mp3']
cues.flatMap(({action,i,mode})=>impactMix(action,mode==='replay').map(layer=>[i,...layer])).forEach(([i,key,speed,gain],j)=>{
 args.push('-i','assets/'+key+'.mp3')
 filters.push('['+(j+3)+':a]asetrate='+Math.round(48000*speed)+',aresample=48000,volume='+gain+',adelay='+Math.round(i/30*1000)+':all=1[s'+j+']')
 inputs.push('[s'+j+']')
})
filters.push(inputs.join('')+'amix=inputs='+inputs.length+':normalize=0,alimiter=limit=0.95:level=false:latency=1,afade=in:d=0.35,afade=out:st='+fromEnd+':d=0.48[mix]')
execFileSync('ffmpeg',[...args,'-filter_complex',filters.join(';'),'-map','0:v:0','-map','[mix]','-t',String(duration),'-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart','preview.mp4'],{windowsHide:true})
