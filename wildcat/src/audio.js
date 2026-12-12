const TAU = Math.PI * 2
const HEADROOM = .62
const clamp = (x,lo=0,hi=1) => Math.min(hi,Math.max(lo,x))
const random = (a,b) => a+(b-a)*Math.random()
const noise = () => Math.random()*2-1

// Construct the sample pool once, at the first user gesture. Loop boundaries
// have an overlap for noise, and a whole number of turns for periodic sounds.
function synthesize(ctx) {
  const hz=24000
  const sample=(seconds,gen,channels=1,loop=false)=>{
    const count=Math.round(hz*seconds), overlap=loop?Math.round(hz*.065):0
    const buffer=ctx.createBuffer(channels,count,hz)
    for(let ch=0;ch<channels;ch++){
      const out=buffer.getChannelData(ch), next=gen(ch)
      for(let i=0;i<count+overlap;i++){
        const t=i/hz
        const y=next(t,i)
        if(i<count) out[i]=y
        else {
          const f=(i-count)/overlap
          out[i-count]=out[i-count]*f+y*(1-f)
        }
      }
    }
    return buffer
  }
  // Pressure pulses excite a short, uneven low resonance. Independent
  // broadband exhaust and prop wash keep the harmonics from sounding static.
  const motor=sample(2,()=>{
    let body=0,previous=0,breath=0,air=0,pop=0,strength=0
    let n=-1
    return t=>{
      const cycle=18*t+.014*Math.sin(TAU*3*t)+.005*Math.sin(TAU*7.5*t)
      const pulse=cycle*5
      if(n!==Math.floor(pulse)) {
        n=Math.floor(pulse)
        strength=random(.59,1.10)*(1+.18*Math.sin(TAU*n/5))
      }
      const phase=pulse-n
      pop+=.3*(noise()-pop)
      const burn=strength*Math.exp(-phase*6.7)*(1+pop*.83)
      const next=1.974*body-.976*previous+burn*.014
      previous=body;body=next
      air+=.12*(noise()-air)
      breath+=.03*(air-breath)
      const blade=Math.sin(TAU*cycle*3)
      const exhaust=.145*Math.sin(TAU*phase)+.084*Math.sin(TAU*(phase*2+.12))
      const rumble=.20*blade+.16*Math.cos(TAU*cycle*2)
      return Math.tanh(rumble+exhaust+(body-.92)*.51+
        (.36+.16*blade)*air+breath*1.25+burn*.49-.055)*.79
    }
  },1,true)
  const wind=sample(3.5,()=>{
    let high=0,low=0,air=0,mod=0
    return t=>{
      high+=.38*(noise()-high)
      low+=.042*(high-low);air+=.008*(low-air)
      mod+=.0012*(noise()-mod)
      return (.19*high+1.5*low+2.65*air)*(.68+clamp(mod*7,-.31,.31)+.12*Math.sin(t*8))
    }
  },2,true)
  const rolling=sample(2,()=>{
    let p=0,q=0
    return t=>{
      const bump=Math.exp(-(t*14%1)*7)
      p+=.12*(noise()-p);q+=.055*(p-q)
      return (q*2+p*.35)*(1+bump*1.25)+bump*.31*Math.sin(TAU*85*t)
    }
  },1,true)
  const shot=Array.from({length:5},()=>sample(.275,()=>{
    let bass=0,mid=0,prev=0
    const pitch=random(.9,1.1)
    return t=>{
      const n=noise()
      mid+=.36*(n-mid)
      bass+=.088*(mid-bass)
      const thud=Math.sin(TAU*pitch*(69*t+1.35*(1-Math.exp(-t*122))))
      const crack=(n-prev)*.48
      prev=n
      const boom=(thud*.88+bass*3.6)*Math.exp(-41*t)
      const slap=(mid+crack)*1.45*Math.exp(-135*t)+mid*.62*Math.exp(-18*t)
      const tick=t>.016?Math.sin(TAU*913*t)*Math.exp(-320*(t-.016))*.27:0
      return Math.tanh((boom+slap+tick)*1.33)
    }
  }))
  const metal=sample(.275,()=>{
    let lp=0
    return t=>{
      lp+=.22*(noise()-lp)
      return Math.tanh(lp*3.5*Math.exp(-69*t)+
        (.38*Math.sin(TAU*813*t)+.26*Math.sin(TAU*1253*t)+.15*Math.sin(TAU*2240*t))*Math.exp(-25*t)+
        .68*Math.sin(TAU*173*t)*Math.exp(-54*t))
    }
  })
  const boom=sample(2.3,()=>{
    let low=0,mid=0,bass=0
    return t=>{
      mid+=.31*(noise()-mid);low+=.044*(mid-low);bass+=.024*(low-bass)
      const front=Math.sin(TAU*(37*t+1.84*(1-Math.exp(-33*t))))*.92*Math.exp(-7.6*t)
      const tail=(3.6*bass+2.6*low)*Math.exp(-2.65*t)+mid*.8*Math.exp(-7*t)
      const crack=mid*Math.exp(-29*t)*2
      return Math.tanh((front+tail+crack)*1.55)
    }
  },2)
  const hiss=sample(1.9,()=>{
    let lo=0,mid=0
    return ()=>{
      mid+=.54*(noise()-mid);lo+=.06*(mid-lo)
      return .82*mid+lo
    }
  },2)
  return {motor,wind,rolling,shot,metal,boom,hiss}
}

export function makeAudio(){
  let ctx,bank,master,cabin,ambience,effects,feedback,engine,breeze,deck,fly,passby
  let level=.8,lastPage='',lastGear=1,gearMoving=false,cooldown=0,lastShot=-1
  let nearId=-1,lastRange=0,breath=0,lastWarn=0,available=true
  const connect=(node,out)=>{node.connect(out);return node}
  function gain(out,value=1){
    const node=connect(ctx.createGain(),out);node.gain.value=value;return node
  }
  function lowpass(out,hz){
    const f=connect(ctx.createBiquadFilter(),out)
    f.type='lowpass';f.frequency.value=hz;f.Q.value=-1.8
    return f
  }
  function smooth(param,value,time=.055){
    param.setTargetAtTime(value,ctx.currentTime,time)
  }
  function loop(buffer,out,offset=0){
    const pan=connect(ctx.createStereoPanner(),out)
    const amp=gain(pan,0)
    const src=connect(ctx.createBufferSource(),amp)
    src.buffer=buffer;src.loop=true;src.start(0,offset)
    return (loudness,rate,balance=0,tau=.08)=>{
      smooth(amp.gain,loudness,tau)
      smooth(src.playbackRate,rate,tau)
      smooth(pan.pan,clamp(balance,-1,1),tau)
    }
  }
  function setup(){
    master=gain(ctx.destination,HEADROOM*level*level)
    // Smooth soft ceiling before master volume. UI and engine share the same
    // headroom, also when several hits land during one animation frame.
    const limiter=connect(ctx.createWaveShaper(),master)
    const curve=new Float32Array(1025)
    for(let i=0;i<curve.length;i++) curve[i]=.82*Math.tanh((i/512-1)*1.50)
    limiter.curve=curve
    const highpass=connect(ctx.createBiquadFilter(),limiter)
    highpass.type='highpass';highpass.frequency.value=27;highpass.Q.value=-2
    cabin=lowpass(highpass,10400)
    ambience=gain(cabin,0);effects=gain(cabin);feedback=gain(highpass)
    bank=synthesize(ctx)
    engine=loop(bank.motor,ambience)
    breeze=loop(bank.wind,ambience)
    deck=loop(bank.rolling,ambience)
    fly=loop(bank.motor,ambience,.462)
    passby=loop(bank.wind,ambience,1.7)
    document.addEventListener('visibilitychange',()=>{
      if(!ctx)return
      if(document.hidden)ctx.suspend().catch(()=>{})
      else ctx.resume().catch(()=>{})
    })
  }
  function unlock(){
    if(!available)return
    try{
      if(!ctx){
        const Audio=window.AudioContext||window.webkitAudioContext
        ctx=new Audio({latencyHint:'interactive'})
        setup()
      }
      if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{})
    }catch(error){
      console.warn('Audio unavailable',error)
      ctx?.close().catch(()=>{})
      ctx=null;available=false
    }
  }
  function volume(v){
    level=clamp(v)
    if(master)smooth(master.gain,HEADROOM*level*level,.018)
  }
  // A source owns its short envelope and panner. Nothing is retained by JS
  // after playback, including sounds scheduled slightly ahead of the frame.
  function sound(buffer,loudness,rate=1,pan=0,delay=0,duration=0,bus=effects,attack=.001){
    if(!ctx||!level)return
    const time=ctx.currentTime+delay
    const output=pan?connect(ctx.createStereoPanner(),bus):bus
    if(pan)output.pan.value=clamp(pan,-1,1)
    const amp=gain(output,loudness)
    const src=connect(ctx.createBufferSource(),amp)
    src.buffer=buffer;src.playbackRate.value=rate
    src.start(time)
    if(duration){
      amp.gain.setValueAtTime(.00001,time)
      amp.gain.linearRampToValueAtTime(loudness,time+attack)
      amp.gain.exponentialRampToValueAtTime(.00001,time+duration)
      src.stop(time+duration+.01)
    }
    return src
  }
  function note(start,end,duration,loudness,delay=0,type='sine',bus=feedback,attack=.004){
    const time=ctx.currentTime+delay
    const amp=gain(bus,0),osc=connect(ctx.createOscillator(),amp)
    osc.type=type;osc.frequency.setValueAtTime(start,time)
    osc.frequency.exponentialRampToValueAtTime(end,time+duration)
    amp.gain.setValueAtTime(0,time)
    amp.gain.linearRampToValueAtTime(loudness,time+attack)
    amp.gain.exponentialRampToValueAtTime(.00006,time+duration)
    osc.start(time);osc.stop(time+duration+.01)
  }
  function click(){
    if(!ctx||!level)return
    sound(bank.metal,.084,1.7,0,0,.058,feedback)
    note(780,420,.055,.046)
  }
  function clack(down){
    sound(bank.metal,.28,down?.65:.8,-.16)
    sound(bank.metal,.17,down?.53:.64,.18,.083)
    note(116,43,.28,.19,0,'sine',effects)
  }
  function cue(success){
    const notes=success?[196,293.66,392,493.88,587.33]:[220,164.81,130.81,110]
    for(let i=0;i<notes.length;i++){
      const f=notes[i], wait=i*(success?.115:.155)
      note(f,f,1.3,.10,wait,'triangle',feedback,.043)
      note(f/2,f/2,1.65,.069,wait,'sine',feedback,.06)
      note(f*2.005,f*1.995,.69,.031,wait,'sine',feedback,.023)
    }
  }
  function panOf(s,p){
    if(!p)return 0
    const x=p.x-s.pos.x,z=p.z-s.pos.z
    return clamp((x*Math.cos(s.yaw)+z*Math.sin(s.yaw))/Math.max(1,Math.hypot(x,z)),-1,1)
  }
  function handle(e,s){
    if(!ctx||!level)return
    const pan=panOf(s,e.pos)
    switch(e.type){
      case 'fire':{
        let index=Math.floor(random(0,bank.shot.length))
        if(index===lastShot) index=(index+1)%bank.shot.length
        lastShot=index
        const side=s.shots%2?-.44:.44
        sound(bank.shot[index],random(.51,.61),random(.92,1.10),side)
        sound(bank.shot[(index+2)%bank.shot.length],.34,random(.79,.99),-side,random(.009,.017))
        break
      }
      case 'hit':
        sound(bank.metal,.28,random(1.31,1.62),pan,.033)
        note(1550,919,.096,.072,.041)
        break
      case 'down':
        sound(bank.boom,.77,random(.96,1.16),pan,.048)
        sound(bank.metal,.152,.51,-pan,.144)
        break
      case 'incoming':
        sound(bank.shot[3],.25,1.48,pan)
        if(e.hit){
          sound(bank.metal,.78,.67,pan,.03)
          sound(bank.metal,.45,1.34,-pan,.085)
          sound(bank.boom,.38,1.46,pan,.05)
        }else{
          sound(bank.hiss,.31,.86,-pan,0,.25,effects,.041)
          note(1650,277,.19,.078,.012,'triangle',effects,.021)
        }
        break
      case 'crash':
        sound(bank.boom,.97,.84)
        sound(bank.metal,.48,.58,.22,.048)
        sound(bank.hiss,e.water?.64:.24,e.water?.87:.47,-.16,.12,1.8,effects,.13)
        break
      case 'splash':sound(bank.hiss,.37,.65,pan,.018,1.21,effects,.083);break
      case 'gear':
        sound(bank.metal,.17,.73)
        break
      case 'takeoff':
        sound(bank.hiss,.21,.67,0,0,.88,effects,.096)
        break
      case 'land':
        clack(true)
        sound(bank.boom,.34,1.56)
        sound(bank.hiss,.47,.67,0,0,.87,effects,.038)
        note(712,138,.63,.106,0,'triangle',effects,.031)
        break
      case 'radio':
        sound(bank.hiss,.119,1.1,0,0,.18,feedback)
        note(1060,990,.077,.059,.031)
        break
      case 'beep':
        note(s.locked?521:912,s.locked?383:998,.18,.09)
        note(s.locked?434:1272,s.locked?318:1272,.17,.084,.106)
        break
    }
  }
  function update(s,ui,dt){
    if(ui.volume!=null && level!==ui.volume)volume(ui.volume)
    if(!ctx||ctx.state==='closed')return
    const now=ctx.currentTime,playing=ui.page==='play',cab=ui.view===1
    if(ui.page==='results'&&lastPage!=='results'&&level)cue(s.phase!=='lost')
    if(lastPage!==ui.page){
      smooth(effects.gain,ui.page==='pause'||ui.page==='menu'?0:1,.032)
      lastPage=ui.page
    }
    smooth(cabin.frequency,cab?2700:10900,.087)
    if(!playing||s.phase==='lost'){
      smooth(ambience.gain,ui.page==='menu'?.087:ui.page==='pause'?.048:0,.073)
      if(ui.page==='menu'){engine(.23,.55);breeze(.22,.63);deck(0,1);fly(0,1);passby(0,1)}
      if(s.phase==='lost'||ui.page==='menu'){nearId=-1;gearMoving=false;lastGear=1;cooldown=0}
      return
    }
    if(s.phase==='deck'){gearMoving=false;lastGear=1}
    smooth(ambience.gain,(s.fire&&!s.locked?.73:1)*(s.hurt>0?.68:1),.055)
    const p=clamp(s.power),v=clamp(s.speed/130),banking=Math.abs(s.bank)
    const rev=.54+p*.95+.17*v+.009*Math.sin(now*7.32)+.006*Math.sin(now*2.87)
    const flutter=s.hull<35?.75+.25*Math.sin(now*19):1
    engine((.165+.257*p)*flutter*(cab?.90:1),rev,.026*Math.sin(now*1.6),.067)
    breath+=dt
    const turbulence=.17*s.stall+.076*banking+.032*Math.sin(breath*3.5)
    breeze((.105+.61*v+.10*s.gear*v+turbulence)*(cab?.68:1),.58+.88*v,clamp(s.bank*.18,-.36,.36))
    const onDeck=['deck','brake'].includes(s.phase)
    deck(onDeck?.54*clamp(s.speed/38):0,.25+clamp(s.speed/37)*1.47,0,.031)
    if(Math.abs(s.gear-s.gearTarget)>.025){
      if(!gearMoving){
        gearMoving=true
        sound(bank.hiss,.19,.35,0,0,1.6,effects,.17)
        note(140,312,1.61,.062,0,'triangle',effects,.27)
      }
    }else if(gearMoving){
      gearMoving=false
      if(lastGear!==s.gearTarget)clack(s.gearTarget===1)
      lastGear=s.gearTarget
    }
    let nearest=null
    for(const e of s.enemies){
      if(e.health>0&&e.dist>0&&e.dist<355&&(!nearest||e.dist<nearest.dist))nearest=e
    }
    if(nearest){
      const range=nearest.dist
      const closing=nearId===nearest.id?clamp((lastRange-range)/Math.max(.001,dt),-178,178):0
      nearId=nearest.id;lastRange=range
      const pan=.89*panOf(s,nearest.pos), fade=(1-range/355)**2*(cab?.66:1)
      fly(.58*fade,1.46*clamp(1+closing*.0022,.66,1.42),pan,.062)
      passby(.87*fade,1.11+.002*closing,pan,.065)
    }else{
      nearId=-1
      fly(0,1);passby(0,1)
    }
    cooldown-=dt
    if(s.warning&&cooldown<=0&&level&&now-lastWarn>.7){
      note(396,371,.19,.07)
      note(396,371,.19,.07,.20)
      cooldown=2.6;lastWarn=now
    }
  }
  return {unlock,update,handle,volume,click}
}
