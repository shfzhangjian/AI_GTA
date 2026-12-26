import {publicBase} from './assets.js'

// Sound cues are game events. The same timeline can also be rendered offline for a replay.
const cues={
 cannon:['effects',0,2.75,.41],burst:['effects',3,1.9,.29], rotor:['effects',9.6,2.05,.25],
 naval:['effects',18,2.7,.51], track:['effects',21.1,2.8,.26],
 boom:['boom',0,3.45,.48], pass:['pass',0,3.7,.42],wake:['wake',.1,5.8,.51]
}
let ctx,master,theme='strategy',track=null,allowed=true,loading
const buffers={},running=new Set(),last={}
const vol={music:.55,fx:.73}
export function levels(){return {...vol}}
export function setVolume(k,value){
 vol[k]=value
 try{localStorage.setItem('meridian-'+k,String(value))}catch{}
 if(track)track.g.gain.setTargetAtTime(vol.music,ctx.currentTime,.06)
}
export function enableAudio(v){
 allowed=v
 if(master)master.gain.setTargetAtTime(allowed?1:0,ctx.currentTime,.05)
}
export function loadSettings(){
 for(const k of Object.keys(vol)){
  const v=localStorage.getItem('meridian-'+k)
  if(v!==null&&isFinite(+v))vol[k]=Math.max(0,Math.min(1,+v))
 }
}
export async function unlock(){
 if(!allowed||!window.AudioContext)return
 if(ctx?.state==='suspended')ctx.resume()
 if(loading)return loading
 ctx=new AudioContext()
 master=ctx.createGain()
 const compressor=ctx.createDynamicsCompressor()
 compressor.threshold.value=-10
 compressor.ratio.value=5
 master.connect(compressor).connect(ctx.destination)
 loading=Promise.all(['strategy','war','effects','pass','boom','wake'].map(async k=>{
   buffers[k]=await ctx.decodeAudioData(await (await fetch(publicBase+'audio/'+k+'.mp3')).arrayBuffer())
   if(k===theme)playTheme(theme)
 })).catch(()=>console.warn('Audio assets unavailable'))
 return loading
}
export function playTheme(key){
 theme=key
 if(!ctx||track?.key===key)return
 const now=ctx.currentTime
 if(track){track.g.gain.setTargetAtTime(0,now,.19);track.s.stop(now+1.2);track=null}
 if(!buffers[key])return
 const s=ctx.createBufferSource(),g=ctx.createGain()
 s.buffer=buffers[key];s.loop=true
 g.gain.value=.001;g.gain.setTargetAtTime(vol.music,now,.19)
 s.connect(g).connect(master);s.start()
 track={s,g,key}
}
export function playSound(name,x=0,level=1){
 if(!allowed)return
 const cue=cues[name]
 if(!cue)return
 const now=performance.now()/1000
 if(now-(last[name]??-50)<({pass:3.9,track:2.76,rotor:2,wake:5.7,boom:.14}[name]||.125))return
 last[name]=now
 const gain=cue[3]*level*vol.fx,pan=Math.max(-.85,Math.min(.85,x/55))
 const rate=1.04-Math.random()*.08
 const entry={file:cue[0],offset:cue[1],duration:cue[2],gain,pan,rate,name}
 window.dispatchEvent(new CustomEvent('meridian:audio',{detail:entry}))
 if(!ctx||!buffers[entry.file]||running.size>19)return
 const s=ctx.createBufferSource(),g=ctx.createGain(),stereo=ctx.createStereoPanner()
 s.buffer=buffers[entry.file];s.playbackRate.value=rate
 g.gain.value=gain;stereo.pan.value=pan
 g.gain.setValueAtTime(gain,ctx.currentTime+entry.duration/rate*.87)
 g.gain.linearRampToValueAtTime(.0001,ctx.currentTime+entry.duration/rate)
 s.connect(g).connect(stereo).connect(master)
 running.add(s);s.onended=()=>running.delete(s)
 s.start(0,entry.offset,entry.duration)
}
export function stopEffects(){
 for(const s of running)s.stop()
 running.clear()
 for(const k in last)delete last[k]
}
