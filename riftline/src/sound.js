import {WEAPONS} from './sim.js'

// Original procedural audio. Short transients, filtered noise and pitch envelopes.
let ctx, bus, noise, level=.5
const profiles={ar:[156,.26],vx:[232,.18],sr:[114,.62],awm:[93,.86]}
function channel(gain,length,delay,pan=0,attack=.002){
  const now=ctx.currentTime+delay
  const env=ctx.createGain(),panner=ctx.createStereoPanner()
  panner.pan.value=Math.max(-1,Math.min(1,pan))
  env.gain.setValueAtTime(.00001,now)
  env.gain.linearRampToValueAtTime(Math.max(.0001,gain),now+attack)
  env.gain.exponentialRampToValueAtTime(.00001,now+length)
  env.connect(panner).connect(bus)
  return {env,now}
}
function tone(hz,end,len,gain,delay=0,pan=0,wave='sine'){
  if(!ctx||!level)return
  const {env,now}=channel(gain,len,delay,pan)
  const o=ctx.createOscillator();o.type=wave
  o.frequency.setValueAtTime(hz,now);o.frequency.exponentialRampToValueAtTime(end,now+len*.68)
  o.connect(env);o.start(now);o.stop(now+len)
}
function hiss(hz,end,len,gain,delay=0,pan=0,type='lowpass'){
  if(!ctx||!level)return
  const {env,now}=channel(gain,len,delay,pan)
  const src=ctx.createBufferSource(),f=ctx.createBiquadFilter()
  f.type=type;f.frequency.setValueAtTime(hz,now);f.frequency.exponentialRampToValueAtTime(end,now+len*.76)
  src.buffer=noise;src.loop=true;src.connect(f).connect(env)
  src.start(now,Math.random());src.stop(now+len)
}
export const audio={
  init(){
    if(!window.AudioContext)return
    if(ctx){if(ctx.state==='suspended')ctx.resume();return}
    ctx=new AudioContext();bus=ctx.createGain()
    bus.gain.value=level
    const limiter=ctx.createDynamicsCompressor()
    limiter.threshold.value=-10;limiter.ratio.value=7;limiter.attack.value=.002
    bus.connect(limiter).connect(ctx.destination)
    noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
    const data=noise.getChannelData(0)
    for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
  },
  volume(v){level=v/100;if(bus)bus.gain.setTargetAtTime(level,ctx.currentTime,.015)},
  ui(big=false){tone(big?240:950,420,.115,.115);hiss(4300,1500,.055,.09);if(big)tone(132,49,.6,.24)},
  shot(i,amp=1,pan=0){
    if(amp<.022)return
    const key=WEAPONS[i]?.key
    if(key==='nova'){
      // A downward pulse followed by a second, quieter octave.
      tone(466,62,.41,.8*amp,0,pan,'triangle')
      tone(233,35,.52,.76*amp,.03,pan)
      hiss(4900,230,.38,1.24*amp,0,pan)
      tone(1380,184,.52,.24*amp,.074,-pan)
      return
    }
    if(key==='volt'){
      // Keep the violet synth chirp short so repeated bursts stay distinct.
      tone(1080,213,.088,.37*amp,0,pan,'triangle')
      tone(384,91,.124,.52*amp,.005,pan)
      hiss(6800,1480,.083,.59*amp,0,pan,'bandpass')
      return
    }
    if(key==='titan'){
      tone(132,39,.38,.86*amp,0,pan)
      tone(272,72,.18,.29*amp,.025,pan,'triangle')
      hiss(3600,170,.28,1.38*amp,0,pan)
      hiss(980,140,.44,.67*amp,.049,-pan)
      return
    }
    if(!profiles[key])return
    const [low,len]=profiles[key]
    if(key==='awm'){tone(203,53,.32,.58*amp,.02,pan);hiss(1800,450,.29,.4*amp,.48,-pan)}
    tone(low,43,len,.85*amp,0,pan)
    hiss(6300,210,len*.73,1.31*amp,0,pan)
    hiss(1800,135,len*2.25,.55*amp,.012,pan)
    hiss(1700,215,len*2,.21*amp,.096,-pan)
    tone(920,130,.085,.12*amp,.024,pan,'triangle')
  },
  explosion(gain,pan){
    hiss(5600,130,.88,1.6*gain,0,pan)
    tone(132,29,1.28,gain,0,pan)
    hiss(820,75,2.6,2*gain,.035,pan)
    hiss(3300,390,1.32,.39*gain,.14,-pan)
  },
  hit(kill){tone(kill?1030:1420,kill?1480:670,.13,.19);hiss(4800,3240,.136,.32,0,0,'highpass');if(kill)tone(830,820,.27,.14,.095)},
  reload(){hiss(2300,500,.24,.35);hiss(4800,400,.22,.4,.46);tone(230,140,.09,.15,.53);hiss(4200,1200,.15,.28,.93)},
  skill(role,gain,pan){
    if(gain<.04)return
    if(role===0){
      tone(94,223,.55,.36*gain,0,pan,'triangle')
      tone(372,745,.37,.18*gain,.055,pan)
      hiss(1100,5600,.22,.26*gain,0,pan)
    }else if(role===1){
      hiss(290,5200,.25,.6*gain,0,pan,'bandpass')
      tone(660,95,.28,.22*gain,.04,pan)
    }else if(role===2){
      for(const [i,hz] of [493,622,740].entries())tone(hz,hz*1.01,.48,.16*gain,i*.075,pan)
    }else{
      tone(330,54,.64,.48*gain,0,pan,'triangle')
      tone(153,50,.68,.28*gain,.09,pan)
      hiss(3300,475,.48,.51*gain,0,pan,'bandpass')
    }
  },
  shatter(){hiss(2300,6700,.23,.32);tone(880,117,.4,.23);tone(1630,710,.19,.12,.025)},
  slide(gain,pan){hiss(1600,190,.45,.4*gain,0,pan);hiss(2250,700,.31,.2*gain,.087,pan,'bandpass')},
  step(){hiss(620,105,.22,.34);tone(110,58,.106,.095)},
  throw(){hiss(2200,380,.37,.18);tone(2100,1690,.19,.044)},
  damage(){tone(126,33,.38,.42);hiss(940,90,.39,.6)}
}
