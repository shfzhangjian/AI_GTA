// All samples embedded by the build, including when opened directly via file://.
const files=AUDIO_FILES
const offset={howitzer:.351,prime:.154,snap:.018,optic:.099,launch:.2,frag:.047,foot:.061,exhaust:.023}
let nextFoot=0,combatUntil=0
let ctx=null,master,radio,submerged=false,active=localStorage.getItem('vanguard-sound')!=='off'
const clips={},played={},beds={},sources={}
let music=localStorage.getItem('vanguard-music')!=='off'
export const musicEnabled=()=>music
export function toggleMusic(){
  music=!music;localStorage.setItem('vanguard-music',music?'on':'off')
  if(!music)beds.armada?.setTargetAtTime(0,ctx.currentTime,.08)
}
export const audible=()=>active
export function setSound(on){
  active=on;localStorage.setItem('vanguard-sound',on?'on':'off')
  if(on)unlock()
  if(radio)radio.gain.setTargetAtTime(on?.83:0,ctx.currentTime,.02)
  if(master){master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(on?.64:0,ctx.currentTime,.02)}
}
export function unlock(){
  if(!active||!window.AudioContext)return
  if(ctx){if(ctx.state==='suspended')ctx.resume().catch(()=>{});return}
  ctx=new AudioContext()
  master=ctx.createGain();master.gain.value=.64
  const limiter=ctx.createDynamicsCompressor()
  limiter.threshold.value=-14;limiter.release.value=.2;limiter.ratio.value=6;limiter.knee.value=10;limiter.attack.value=.003
  radio=ctx.createGain();radio.gain.value=.83;radio.connect(limiter)
  master.connect(limiter);limiter.connect(ctx.destination)
  for(const [key,url] of Object.entries(files)){
    const bytes=Uint8Array.from(atob(url.split(',')[1]),s=>s.charCodeAt(0))
    ctx.decodeAudioData(bytes.buffer).then(clip=>{
      clips[key]=clip
      if(['wind','engine','wash','distance','rotor','turbine','ocean','deep','armada','harbor'].includes(key))loop(key,clip)
    }).catch(()=>{})
  }
}
// Crossfade each recording's tail into its head for a seamless repeating bed.
function loop(key,clip){
  const overlap=Math.min(Math.floor(.4*clip.sampleRate),Math.floor(clip.length/3))
  const end=clip.length-overlap
  for(let c=0;c<clip.numberOfChannels;c++){
    const data=clip.getChannelData(c)
    for(let i=0;i<overlap;i++){
      const t=i/overlap
      data[end+i]=data[end+i]*(1-t)+data[i]*t
    }
  }
  const src=ctx.createBufferSource(),gain=ctx.createGain()
  sources[key]=src;src.buffer=clip;src.loop=true;src.loopStart=overlap/clip.sampleRate
  gain.gain.value=0;src.connect(gain);gain.connect(master);beds[key]=gain.gain
  src.start(0,src.loopStart)
}
export function ambience(entities,view,paused){
  if(!ctx||!active)return
  let salt=0,port=0
  submerged=!!entities.find(e=>e.id===view.fps&&e.submerged&&e.y< -2.2)
  let engine=0,wash=0,rotor=0,turbine=0,rpm=1
  if(!paused)for(const e of entities){
    if(e.kind==='dock')port=Math.max(port,1/(1+Math.pow(Math.hypot(view.x-e.x,view.z-e.z)/134,2)))
    if(e.kind==='drone'){
      rotor=Math.max(rotor,.34/(1+(Math.hypot(e.x-view.x,e.z-view.z)/28)**2))
      continue
    }
    if(e.air){
      const driver=e.id===view.fps
      const radius=view.fps?128:210
      const near=1/(1+(Math.hypot(e.x-view.x,e.z-view.z,e.y)/radius)**2)
      if(e.kind==='heli')rotor=Math.max(rotor,driver?.84:near*.44)
      else{
        const weight=driver?.88:near*.52
        if(weight>turbine){
          turbine=weight
          const closing=((view.x-e.x)*e.vx+(view.z-e.z)*e.vz)/Math.max(5,Math.hypot(e.x-view.x,e.z-view.z))
          rpm=Math.min(1.5,Math.max(.68,.79+e.speed*.00155+(driver?0:closing*.0011)))
        }
      }
      continue
    }
    const boat=e.naval
    if(boat)salt=Math.max(salt,e.id===view.fps?.97:.43/(1+(Math.hypot(e.x-view.x,e.z-view.z)/250)**2))
    if(e.id===view.fps&&e.moving&&['infantry','medic','engineer'].includes(e.kind)&&ctx.currentTime>=nextFoot){
      sound('foot',1.85,0,false,e.sprinting?1.22:1)
      nextFoot=ctx.currentTime+(e.sprinting?.32:.49)
    }
    if(!boat&&!['tank','beam','scout','missile','hauler'].includes(e.kind))continue
    const driver=e.id===view.fps
    if(!e.moving&&!driver)continue
    const near=1/(1+(Math.hypot(e.x-view.x,e.z-view.z)/(view.fps?46:105))**2)
    const level=driver?(e.moving?.74:.13):near*.42
    if(boat)wash=Math.max(wash,level)
    else engine=Math.max(engine,level)
  }
  const now=ctx.currentTime
  beds.armada?.setTargetAtTime(!paused&&music?(submerged?.23:.84):0,now,.38)
  beds.harbor?.setTargetAtTime(port*.88,now,.28)
  beds.ocean?.setTargetAtTime(submerged?0:salt,now,.36)
  beds.deep?.setTargetAtTime(!paused&&submerged?1.5:0,now,.4)
  beds.wind?.setTargetAtTime(paused||submerged?0:8,now,.35)
  beds.distance?.setTargetAtTime(!paused&&now<combatUntil?.78:0,now,.56)
  beds.engine?.setTargetAtTime(engine,now,.16)
  beds.rotor?.setTargetAtTime(rotor,now,.15)
  beds.turbine?.setTargetAtTime(turbine,now,.18)
  sources.turbine?.playbackRate.setTargetAtTime(rpm,now,.16)
  beds.wash?.setTargetAtTime(submerged?.04:wash,now,.24)
}
export function sound(key,volume=1,pan=0,priority=false,rate=null){
  if(!ctx||!active||!clips[key]||volume<.004)return
  const now=ctx.currentTime
  if(['blast','rifle','cannon','pulse','howitzer','snap','frag'].includes(key))combatUntil=now+5
  const gap=key==='sinking'?1.6:key==='navgun'?.35:key==='tools'?1.74:key==='warning'?.86:key==='vulcan'?.32:key==='click'?.03:key==='rifle'?.15:key==='flyby'?.69:.09
  if(!priority&&now-(played[key]??-1)<gap)return
  played[key]=now
  const src=ctx.createBufferSource(),gain=ctx.createGain(),panner=ctx.createStereoPanner()
  src.buffer=clips[key];src.playbackRate.value=rate??(.912+Math.random()*.15)
  const level={vulcan:.55,cannon:1.32,blast:1.16,rifle:.65,pulse:1.08}
  gain.gain.value=volume*(level[key]||1)*(priority?1.38:1)
  panner.pan.value=priority?0:Math.max(-1,Math.min(1,pan))
  const filter=ctx.createBiquadFilter()
  filter.type='lowpass'
  filter.frequency.value=submerged&&!['sonar','torpedo','click','acquire'].includes(key)?620:priority?19800:Math.min(19800,3300+volume*36000)
  filter.Q.value=.15
  src.connect(filter);filter.connect(gain);gain.connect(panner);panner.connect(master)
  src.start(now,offset[key]||0)
  if(key==='vulcan'){
    gain.gain.setValueAtTime(gain.gain.value,now+.32)
    gain.gain.linearRampToValueAtTime(0,now+.42);src.stop(now+.43)
  }
}
// Speech uses a separate bus. Duck the game for one announcement, then recover.
export function speech(key){
  if(!active||!ctx||!clips[key]||ctx.state!=='running')return false
  const t=ctx.currentTime,src=ctx.createBufferSource()
  src.buffer=clips[key]
  master.gain.cancelScheduledValues(t)
  master.gain.setTargetAtTime(.24,t,.026)
  master.gain.setTargetAtTime(.64,t+src.buffer.duration,.13)
  src.connect(radio);src.start(t)
  return true
}
document.addEventListener('visibilitychange',()=>{
  if(!ctx)return
  if(document.hidden)ctx.suspend().catch(()=>{})
  else if(active)ctx.resume().catch(()=>{})
})
