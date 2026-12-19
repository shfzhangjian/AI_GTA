import bank from './sounds.json' with {type:'json'}

// All sounds share one gain stage. Only a user gesture opens the audio device.
export function stadium(settings,Context){
 let ctx,mix,output,outputNode,voiceUntil=0,crowdUntil=0,call=0
 const samples={},active=new Set()
 function enable(){
  if(!settings.sound||!Context)return
  if(!ctx){
   try{ctx=new Context({latencyHint:'interactive'})}catch{return}
   mix=ctx.createGain()
   output=ctx.createGain()
   const limiter=outputNode=ctx.createDynamicsCompressor()
   limiter.threshold.value=-10;limiter.ratio.value=5;limiter.knee.value=7
   limiter.attack.value=.002;limiter.release.value=.105
   mix.connect(limiter);limiter.connect(output);output.connect(ctx.destination)
   for(const [name,data] of Object.entries(bank)){
    const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
    ctx.decodeAudioData(bytes.buffer,buffer=>{samples[name]=buffer},()=>console.warn('音频解码失败',name))
   }
  }
  if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{})
  output.gain.value=.92
 }
 function clear(){
  if(!ctx)return
  const now=ctx.currentTime
  for(const s of active)s.stop(now+.016)
  active.clear()
  mix.gain.cancelScheduledValues(now)
  mix.gain.setValueAtTime(1,now)
  mix.gain.linearRampToValueAtTime(0,now+.013)
  const old=mix
  setTimeout(()=>old.disconnect(),80)
  mix=ctx.createGain()
  mix.connect(outputNode)
  voiceUntil=crowdUntil=0
 }
 function pipe(source,vol,pan,delay,duration){
  const at=ctx.currentTime+delay
  const amp=ctx.createGain()
  source.connect(amp)
  if(pan&&ctx.createStereoPanner){
   const position=ctx.createStereoPanner()
   position.pan.value=Math.max(-.83,Math.min(.83,pan))
   amp.connect(position);position.connect(mix)
  }else amp.connect(mix)
  amp.gain.value=vol
  if(duration){
   amp.gain.setValueAtTime(.0001,at);amp.gain.linearRampToValueAtTime(vol,at+.006)
   amp.gain.exponentialRampToValueAtTime(.0001,at+duration)
  }
  active.add(source)
  source.onended=()=>active.delete(source)
  source.start(at)
  if(duration)source.stop(at+duration+.005)
 }
 function tone(f=510,d=.11,type='sine',vol=.085,delay=0,end=f*1.15,pan=0){
  if(!settings.sound||!ctx)return
  const osc=ctx.createOscillator(),at=ctx.currentTime+delay
  osc.type=type;osc.frequency.setValueAtTime(f,at);osc.frequency.exponentialRampToValueAtTime(end,at+d)
  pipe(osc,vol,pan,delay,d)
 }
 function play(name,vol,pan=0,speed=1,delay=0){
  if(!settings.sound||!ctx||!samples[name])return false
  const source=ctx.createBufferSource()
  source.buffer=samples[name];source.playbackRate.value=speed
  pipe(source,vol,pan,delay)
  return true
 }
 function announce(name,delay=.12){
  if(!ctx||ctx.currentTime<voiceUntil||settings.voice===false)return
  if(play(name,.39,0,1.025,delay))voiceUntil=ctx.currentTime+2.35
 }
 function stands(event){
  if(!ctx||settings.crowd===false)return
  const {level,type,x}=event,now=ctx.currentTime
  if(type==='point'||type==='final'){
   play('roar',.24*level,0,type==='final'?1:1.24,.068)
   play('claps',.39*level,x*.031,.97,.095)
   crowdUntil=now+1.12
  }else if(now>=crowdUntil){
   play(type==='welcome'||type==='nice'||type==='star'?'claps':'gasp',level*.36,x*.054,1.06,.067)
   crowdUntil=now+.79
  }
 }
 function hit(m,j,a,b){
  const pan=b.x*.097,effort=a.effort,far=j?.73:1
  const key=a.serve?'serve':a.kind==='soft'?'tap':a.kind==='lob'?'lob':effort>.83?'heavy':'drive'
  const pitch=1+.021*Math.sin(m.rally*8.31+b.x*5)+.029*j
  const power=(.39+.43*effort)*far
  if(!play(key,power,pan,pitch))tone(324,.117,'triangle',power*.55,0,87,pan)
  if(a.kind==='super'){
   tone([166,760,190,414][a.id],.51,'triangle',.24,.02,[48,2090,82,1870][a.id],pan)
   play('swish',.34,-pan,[.64,1.21,.79,1.32][a.id],.044)
  }else if(b.perfect){
   tone(1175,.22,'sine',.12,.04,1175,pan);tone(1760,.32,'sine',.102,.108,1760,pan)
  }
  if(!j&&!a.serve){
   if(a.save)announce('save')
   else if(m.rally===7)announce('rally')
   else if(b.perfect||b.super)announce(call++%2?'great':'nice')
  }
 }
 function point(m,j,final){
  if(!j){
   if(final){voiceUntil=0;announce('win',.39)}
   else if(m.rally===1&&m.server===j)announce('ace')
   else announce(m.rally>=7?'rally':call++%2?'great':'nice')
  }
 }
 function bounce(b,court,second=false){
  const pan=b.x*.091
  play('bounce'+court,(second?.18:.43)*(b.z<0?.76:1),pan,second?.86:1+(b.effort-.55)*.088)
  if(!second&&b.pad){
   const from=[784,1230,462][court],to=[1568,583,1848][court]
   tone(from,.18,'sine',.14,.018,to,pan)
   tone(to,.23,'triangle',.115,.103,to*1.25,pan)
  }
 }
 return {enable,clear,tone,play,hit,bounce,stands,point}
}
