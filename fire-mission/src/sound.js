import {mediaRoot} from './media.js'
let ctx, output, bank, layer, background, transmit, initialCall, capture, lastClip, capturing=false
let volume=Number(localStorage.getItem('fmVolume')??0.72)
const synth=window.speechSynthesis
synth?.getVoices()
export function setVolume(v){
  volume=v
  localStorage.setItem('fmVolume',v)
  if(output)output.gain.value=v
  if(!v)synth?.cancel()
}
export const level=()=>volume
export function muteLoop(mute){
  if(background)background.gain.value=mute?0:.66
  if(mute)synth?.cancel()
}
async function fetchSound(url){
  return ctx.decodeAudioData(await(await fetch(url)).arrayBuffer())
}
export async function unlock(){
  if(ctx){if(ctx.state==='suspended')ctx.resume();return}
  ctx=new AudioContext()
  output=ctx.createGain()
  output.connect(ctx.destination)
  output.gain.value=volume
  const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate), data=noise.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  layer=noise
  const amb=fetchSound(mediaRoot+'audio/24.mp3')
  bank=await fetchSound(mediaRoot+'audio/16.mp3')
  const src=ctx.createBufferSource()
  src.buffer=await amb
  src.loop=true
  background=ctx.createGain(); background.gain.value=.66
  src.connect(background).connect(output);src.start()
  if(initialCall){radio(initialCall);initialCall=null}
}
function sample(buffer,start,duration,rate,gain,delay=0,filter=0,endFreq=0){
  if(!ctx||!buffer)return
  const s=ctx.createBufferSource(),g=ctx.createGain(),t=ctx.currentTime+delay
  s.buffer=buffer;s.playbackRate.value=rate
  g.gain.setValueAtTime(gain,t)
  if(filter){
    const f=ctx.createBiquadFilter()
    f.type='lowpass';f.frequency.setValueAtTime(filter,t)
    f.frequency.exponentialRampToValueAtTime(endFreq,t+duration/rate)
    s.connect(f).connect(g)
    g.gain.exponentialRampToValueAtTime(.0001,t+duration/rate)
  }else s.connect(g)
  g.connect(output);s.start(t,start,duration)
}
export function beep(freq=880,duration=.08,gain=.06,delay=0){
  if(!ctx)return
  const t=ctx.currentTime+delay,s=ctx.createOscillator(),g=ctx.createGain()
  s.frequency.value=freq
  g.gain.setValueAtTime(gain,t)
  g.gain.exponentialRampToValueAtTime(.0001,t+duration)
  s.connect(g).connect(output);s.start(t);s.stop(t+duration)
}
export function radio(words){
  if(!ctx){initialCall=words;return}
  beep(1250,.1);beep(915,.08,.05,.1)
  sample(layer,0,.55,1,.25,0,3200,500)
  if(!volume||!synth)return
  synth.cancel()
  const msg=new SpeechSynthesisUtterance(words)
  msg.lang='zh-CN'
  const voices=synth.getVoices()
  const voice=voices.find(v=>v.localService&&/kangkang/i.test(v.name))||voices.find(v=>v.localService&&/zh[-_]CN/i.test(v.lang))
  if(voice)msg.voice=voice
  msg.rate=1.13;msg.pitch=.81;msg.volume=volume*.88
  msg.onend=()=>sample(layer,0,.24,1,.11,0,2400,380)
  transmit=msg
  synth.speak(transmit)
}
export function report(kind,n,smoke=false){
  if(!ctx)return
  if(kind==='launch'){
    sample(bank,[0,3.98,7.99][n],3.96,.94+.1*Math.random(),n===2?.66:.9)
    sample(layer,0,1.8,1,n===2?.3:.4,0,n===2?1650:360,42)
    beep([64,115,88][n],.6,.21)
  }else if(kind==='hit'){
    const pitch=(smoke?1.54:[.83,1.22,.99][n])*(.96+Math.random()*.09)
    sample(bank,11.97,3.99,pitch,smoke?.35:.88)
    sample(layer,0,2.9,pitch,smoke?.19:.7,.04,smoke?2300:620,60)
    if(!smoke){sample(bank,0,3.86,pitch*.8,.39,.13);beep(48*pitch,1.15,.3)}
  }else if(kind==='alarm'){
    beep(700,.4,.16);beep(700,.4,.16,.31)
  }else sample(layer,0,.14,1,.06,0,1900,200)
}
export async function beginMic(notify){
  if(capturing)return
  capturing=true
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true},video:false})
    if(!capturing){stream.getTracks().forEach(t=>t.stop());return}
    const rec=new MediaRecorder(stream), parts=[]
    capture=rec
    rec.ondataavailable=e=>parts.push(e.data)
    rec.onstop=()=>{
      stream.getTracks().forEach(t=>t.stop())
      lastClip=new Blob(parts,{type:rec.mimeType})
      capturing=false
      notify('通话结束 · 可在电台收听本次录音',false)
      capture=null
    }
    rec.start()
    notify('电台发话中 · 松开结束',true)
    setTimeout(()=>{if(capture===rec)endMic()},12000)
  }catch{
    capturing=false
    notify('麦克风不可用，请检查浏览器权限',false)
  }
}
export function endMic(){
  capturing=false
  if(capture?.state==='recording')capture.stop()
}
export async function listen(){
  if(!lastClip)return false
  try{
    const buf=await ctx.decodeAudioData(await lastClip.arrayBuffer())
    const s=ctx.createBufferSource(),f=ctx.createBiquadFilter()
    s.buffer=buf;f.type='bandpass';f.frequency.value=1400;f.Q.value=.56
    s.connect(f).connect(output);s.start()
    sample(layer,0,.25,1,.12,0,2800,300)
    return true
  }catch{return false}
}
