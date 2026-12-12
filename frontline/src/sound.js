// Procedural sound design. The short sounds are rendered into a small bank of
// mono samples at startup, then placed in a shared stereo acoustic space.
const rate = 24000, tau = 2*Math.PI
const rnd = (min,max)=>min+(max-min)*Math.random()
const clamp = (v,min,max)=>Math.max(min,Math.min(max,v))

// gain, maximum simultaneous voices, attenuation radius, minimum spacing
const settings = {
  fire:[.84,8,9,.027], npc:[.53,13,13,.013], heli:[.7,5,23,.04],
  tank:[.91,3,37,.23], boom:[.99,5,26,.081], impact:[.28,6,8,.025],
  hit:[.29,3,8,.04], kill:[.38,2,8,.065], hurt:[.6,2,8,.116],
  step:[.22,3,8,.092], reload:[.38,1,8,.25], grenade:[.34,2,8,.19],
  ui:[.18,2,8,.057], ping:[.3,2,8,.096], win:[.63,1,8,.5], lose:[.63,1,8,.5],
  distant:[.141,3,1,.7], rotor:[.35,1,24,0], engine:[.34,1,13,0], breeze:[.067,1,1,0]
}
const uiSounds = new Set(['win','lose','ui','ping'])
const worldGain=.48, loopNames=['rotor','engine','breeze']
const takes = {fire:3,npc:4,step:5,boom:2,impact:4,heli:2,hit:2,distant:3}

function synth(ctx,type) {
  const lengths = {
    fire:.58,npc:.66,heli:.6,tank:1.89,boom:2.52,impact:.49,step:.301,
    hit:.19,kill:.61,hurt:.77,reload:1.36,grenade:.48,ui:.09,ping:.456,
    win:2.7,lose:2.7,distant:2.98,rotor:2,engine:2,breeze:5
  }
  const buffer = ctx.createBuffer(1,Math.round(lengths[type]*rate),rate)
  const out = buffer.getChannelData(0)
  // Seed each recording once; gameplay only varies sample choice, speed and level.
  let seed=1+Math.floor(Math.random()*2147483646)
  const white=()=>((seed=Math.imul(1664525,seed)+1013904223|0)/2147483648)
  function noise(at,level,low,high,decay,rise=.0007) {
    const a=1-Math.exp(-tau*high/rate), b=1-Math.exp(-tau*low/rate)
    const head=Math.round(at*rate), end=Math.min(out.length,head+Math.ceil(7*decay*rate))
    const steps=Math.max(1,Math.round(rate*rise)), drop=Math.exp(-1/(rate*decay))
    let x=0,y=0,z=0,amp=level/Math.sqrt(Math.max(.002,a-b))
    for(let i=head;i<end;i++) {
      x+=a*(white()-x)
      y+=a*(x-y)
      z+=b*(y-z)
      out[i]+=(y-z)*amp*Math.min(1,(i-head)/steps)
      if(i-head>=steps) amp*=drop
    }
  }
  function ring(at,level,freq,decay,from=freq,glide=.018,rise=.0007) {
    const head=Math.round(at*rate), end=Math.min(out.length,head+Math.ceil(7*decay*rate))
    let phase=0, amp=level, bend=from-freq
    const pitch=Math.exp(-1/(rate*glide)), drop=Math.exp(-1/(rate*decay))
    for(let i=head;i<end;i++) {
      phase+=tau*(freq+bend)/rate
      out[i]+=Math.sin(phase)*amp*Math.min(1,(i-head)/(rise*rate))
      amp*=drop
      bend*=pitch
    }
  }
  function clack(at,g,f) {
    noise(at,g,740,9100,.008)
    noise(at+.004,g*.69,168,1030,.018)
    ring(at,g*.24,2681*f,.013)
    ring(at+.002,g*.19,4796*f,.029)
    ring(at+.001,g*.3,678*f,.014)
  }
  function shatter(at,g,far) {
    noise(at,g*1.7,380,far?2850:10190,.0095)
    noise(at+.003,g*1.31,107,far?890:1820,.037)
    noise(at+.007,g*.96,63,395,.048)
    ring(at+.002,g*.81,rnd(82,121),.033,rnd(173,252),.024)
    noise(at+rnd(.023,.041),g*.364,217,1309,.068)
    noise(at+.102,g*.28,98,896,.097,.007)
    if(!far) clack(at+.055,g*.26,.86)
  }
  function blast(at,g) {
    noise(at,1.32*g,312,4296,.034)
    noise(at+.011,1.17*g,56,761,.19)
    noise(at+.014,g*1.62,27,167,.26)
    ring(at+.013,1.26*g,rnd(37,47),.168,143,.037,.004)
    noise(at+.148,g*.67,30,432,.331,.05)
    noise(at+.324,g*.51,26,244,.44,.14)
    for (let i=0;i<24;i++) noise(at+rnd(.08,1.04),g*rnd(.047,.18),610,5131,rnd(.008,.047))
  }
  switch(type) {
    case 'fire': shatter(0,1,false); break
    case 'npc': shatter(0,1,true); break
    case 'heli':
      shatter(0,.8,true)
      noise(.009,1.01,105,421,.088)
      ring(.01,.61,74,.071,152)
      break
    case 'tank':
      shatter(0,.95,false)
      blast(.017,.92)
      noise(.071,1.03,44,185,.232)
      break
    case 'boom': blast(0,1); break
    case 'impact':
      noise(0,1,641,10241,.006)
      noise(.002,.62,144,1725,.019)
      for(let n=0;n<11;n++) noise(rnd(.013,.26),rnd(.041,.19),812,7864,rnd(.005,.018))
      if(white()>.31) ring(.006,.22,1932,.058,3544,.037)
      break
    case 'hit':
      noise(0,.95,1752,9713,.009)
      noise(0,.95,120,832,.028)
      ring(.004,.42,989,.012,1981)
      clack(.026,.33,.71)
      break
    case 'kill':
      clack(0,.92,1.14)
      clack(.055,.54,.78)
      noise(.017,.99,98,360,.071)
      ring(.042,.87,56,.089,155,.051)
      ring(.041,.177,1603,.119)
      ring(.049,.091,2488,.072)
      break
    case 'hurt':
      noise(.002,1.26,59,363,.11)
      ring(0,.83,48,.136,157,.053)
      noise(.077,.43,627,2293,.073,.028)
      break
    case 'step':
      noise(.001,1.19,69,248,.039,.003)
      noise(.002,.62,217,1063,.017)
      noise(.01,.44,760,4979,.033,.008)
      noise(.076,.45,144,548,.03)
      for(let n=0;n<7;n++) noise(rnd(.039,.182),rnd(.12,.41),1220,6891,rnd(.003,.012))
      break
    case 'reload':
      clack(0,.53,1.14)
      noise(.016,.296,110,2814,.078,.021)
      clack(.179,.84,.62)
      noise(.224,.248,456,3998,.107,.042)
      noise(.616,.474,291,2996,.097,.072)
      clack(.831,.91,.8)
      clack(.868,.67,1)
      noise(1.028,.341,206,5681,.064,.022)
      clack(1.097,1,1.1)
      clack(1.148,.48,.78)
      break
    case 'grenade':
      clack(.004,.63,1.5)
      noise(.076,.76,169,1260,.076,.111)
      noise(.16,.37,518,5210,.035,.045)
      break
    case 'ui': clack(0,.538,1.21); break
    case 'ping':
      clack(0,.248,1.3)
      ring(.009,.411,1267,.063)
      ring(.009,.155,2318,.087)
      ring(.063,.197,1691,.068)
      break
    case 'win': case 'lose': {
      const win=type==='win'
      noise(.01,.53,49,291,.283)
      noise(.058,.184,345,1286,.516,.28)
      ring(.017,.68,42,.46,125,.042)
      const notes=win?[110,164.81,220,277.18,329.63]:[98,146.83,196,233.08,293.66]
      for(let i=0;i<notes.length;i++) {
        const at=i*.095+.048, f=notes[i], amp=.275-i*.023
        ring(at,amp,f,.74,f,.028,.138)
        ring(at,amp*.61,f*1.002,.67,f*.997,.093,.145)
        ring(at,amp*.24,f*2.001,.54,f*2,.16,.053)
        ring(at,amp*.127,f*3,.33,f*3,.04,.068)
      }
      break
    }
    case 'distant':
      noise(0,.71,28,210,.512,.029)
      noise(.32,.29,49,477,.412,.11)
      for(let i=0;i<6;i++) {
        const at=.845+i*.133+rnd(0,.025)
        noise(at,.464,111,892,.026)
        noise(at,.38,56,365,.092)
      }
      noise(1.81,.51,24,196,.293,.028)
      break
    default: {
      const rotor=type==='rotor', wind=type==='breeze'
      let l=0,m=0,h=0
      for(let i=0;i<out.length;i++) {
        const t=i/rate, phase=t*tau, n=white()
        l+=.034*(n-l)
        m+=.137*(n-m)
        h+=.453*(n-h)
        if(wind) {
          out[i]=(.71*l+.128*m+.041*h)*(.601+.189*Math.sin(.6*phase)+.164*Math.cos(.4*phase))
        } else if(rotor) {
          const beat=phase*13.5+.071*Math.sin(phase*2.5)
          const pulse=(.5+.5*Math.sin(beat))**5
          out[i]=(.53+1.51*pulse)*(l+.253*m+.057*h+.21*Math.sin(beat*5)+.099*Math.sin(beat*7.0+.45))
            +.031*Math.sin(phase*378+.17*Math.sin(phase*1.5))
        } else {
          const rpm=phase*31+.082*Math.sin(phase*1.5)
          const pulse=(.5+.5*Math.cos(rpm))**3
          out[i]=(.39+1.103*pulse)*(l+.241*m+.051*h)+.153*Math.sin(rpm*2)
            +.113*Math.sin(3*rpm+.3)+.048*Math.sin(rpm*5)+.023*Math.sin(8*rpm)
        }
      }
    }
  }
  // Taper edges and remove DC before matching levels between variations.
  let peak=.001, last=0
  const loop=loopNames.includes(type)
  for(let i=0;i<out.length;i++) {
    last+=.006*(out[i]-last)
    const fade=loop ? 1 : Math.min(1,(out.length-i)/(rate*.034),i/7)
    const value=Math.tanh((out[i]-last)*1.161)*fade
    peak=Math.max(peak,Math.abs(value))
    out[i]=value
  }
  if(loop) {
    // The motor tones have an integer number of cycles. Smooth only the noise
    // mismatch at the seam, leaving the periodic envelope intact.
    const error=out[0]-out[out.length-1]
    for(let i=0;i<64;i++) out[out.length-1-i]+=error*(1-i/64)**2
  }
  for(let i=0;i<out.length;i++) out[i]/=peak
  return buffer
}

function impulse(ctx) {
  const length=Math.ceil(ctx.sampleRate*.969)
  const response=ctx.createBuffer(2,length,ctx.sampleRate)
  for(let side=0;side<2;side++) {
    const channel=response.getChannelData(side)
    let memory=0
    for(let i=Math.floor(ctx.sampleRate*.031);i<length;i++) {
      const t=i/length
      memory+=.251*(Math.random()*2-1-memory)
      channel[i]=memory*Math.exp(-6.7*t)
    }
    for(const t of [.041,.071,.099,.139]) channel[Math.round((t+rnd(-.006,.006))*ctx.sampleRate)]=rnd(.9,2.61)
  }
  return response
}

function bus(ctx,to,value) {
  const g=ctx.createGain()
  g.gain.value=value
  g.connect(to)
  return g
}

export class Sound {
  constructor() {
    this.master=.78
    this.paused=false
    this.voices=new Set()
    this.loops={}
    this.last={}
    this.previous={}
    this.tillDistant=.75
  }
  start() {
    const Context=globalThis.AudioContext||globalThis.webkitAudioContext
    if(!Context) return
    if(!this.ctx) {
      const ctx=this.ctx=new Context({latencyHint:'interactive'})
      const output=this.output=bus(ctx,ctx.destination,this.master**2)
      const ceiling=ctx.createWaveShaper()
      ceiling.curve=Float32Array.from({length:2049},(_,i)=>.82*Math.tanh(1.13*(i/1024-1)))
      ceiling.connect(output)
      const comp=ctx.createDynamicsCompressor()
      comp.threshold.value=-13
      comp.ratio.value=3.5
      comp.knee.value=9
      comp.attack.value=.004
      comp.release.value=.162
      comp.connect(ceiling)
      this.ui=bus(ctx,comp,.618)
      this.world=bus(ctx,comp,this.paused?0:worldGain)
      this.atmos=bus(ctx,this.world,.9)
      this.action=bus(ctx,this.world,1)
      const room=ctx.createConvolver()
      room.buffer=impulse(ctx)
      this.action.connect(room)
      room.connect(bus(ctx,this.world,.203))
      this.bank={}
      for(const name in settings) this.bank[name]=Array.from({length:takes[name]||1},()=>synth(ctx,name))
      for(const name of loopNames) {
        const source=ctx.createBufferSource(), pan=ctx.createStereoPanner()
        const level=bus(ctx,this.atmos,0)
        source.buffer=this.bank[name][0]
        source.loop=true
        source.connect(pan).connect(level)
        this.loops[name]={source,pan,level,distance:null}
        source.start()
      }
      this.loops.breeze.level.gain.setTargetAtTime(settings.breeze[0],ctx.currentTime,.53)
    }
    return this.ctx.resume().catch(()=>{})
  }
  volume(value) {
    this.master=clamp(value,0,1)
    if(this.ctx) this.output.gain.setTargetAtTime(this.master**2,this.ctx.currentTime,.017)
  }
  pause(value) {
    this.paused=!!value
    if(this.ctx) this.world.gain.setTargetAtTime(value?0:worldGain,this.ctx.currentTime,.024)
  }
  place(pos,radius) {
    const e=this.camera?.matrixWorld?.elements
    if(!pos||!e) return {distance:0,pan:0,gain:1,cutoff:10800}
    const dx=pos.x-e[12], dy=pos.y-e[13], dz=pos.z-e[14]
    const distance=Math.hypot(dx,dy,dz), inv=1/Math.max(1,distance)
    const pan=(dx*e[0]+dy*e[1]+dz*e[2])*inv
    const rear=Math.max(0,(dx*e[8]+dy*e[9]+dz*e[10])*inv)
    return { distance,pan:clamp(.93*pan,-1,1),
      gain:(1-.12*rear)/(1+(distance/radius)**1.39),
      cutoff:Math.max(749,12100/(1+.047*distance+1.51*rear)) }
  }
  update(dt,camera,heliPos,tankPos) {
    this.camera=camera
    if(!this.ctx||this.paused) return
    const now=this.ctx.currentTime
    const move=(name,pos)=>{
      const loop=this.loops[name]
      if(!pos) {
        if(loop.distance!==null) loop.level.gain.setTargetAtTime(0,now,.217)
        loop.distance=null
        return
      }
      const at=this.place(pos,settings[name][2])
      const velocity=loop.distance===null?0:(loop.distance-at.distance)/Math.max(.006,dt)
      loop.distance=at.distance
      loop.level.gain.setTargetAtTime(settings[name][0]*at.gain,now,.093)
      loop.pan.pan.setTargetAtTime(at.pan,now,.046)
      loop.source.playbackRate.setTargetAtTime(clamp(1+velocity/286,.916,1.114),now,.175)
    }
    move('rotor',heliPos)
    move('engine',tankPos)
    this.tillDistant-=dt
    if(this.tillDistant<=0) {
      this.play('distant')
      this.tillDistant=rnd(2.7,6.35)
    }
  }
  play(type,pos) {
    const ctx=this.ctx, ui=uiSounds.has(type)
    if(!ctx||!this.bank[type]||(!ui&&this.paused)) return
    const now=ctx.currentTime
    const [gain,max,radius,gap]=settings[type]
    if(now-(this.last[type]??-10)<gap) return
    const at=this.place(pos,radius)
    if(at.gain<.018) return
    let count=0
    for(const voice of this.voices) if(voice.type===type) count++
    if(count>=max||this.voices.size>=42||this.voices.size>=32&&['npc','impact','distant'].includes(type)) return
    this.last[type]=now
    const variations=this.bank[type]
    let index=Math.floor(Math.random()*variations.length)
    if(index===this.previous[type]) index=(index+1)%variations.length
    this.previous[type]=index
    const source=ctx.createBufferSource(), pan=ctx.createStereoPanner()
    const target=ui?this.ui:type==='distant'?this.atmos:this.action
    const volume=bus(ctx,target,gain*at.gain*rnd(.905,1))
    pan.pan.value=type==='distant'?rnd(-.76,.76):at.pan
    source.buffer=variations[index]
    source.playbackRate.value=ui?1:rnd(.947,1.057)
    pan.connect(volume)
    let filter
    if(at.distance>4) {
      filter=ctx.createBiquadFilter()
      filter.type='lowpass'
      filter.frequency.value=at.cutoff
      filter.Q.value=-3
      source.connect(filter).connect(pan)
    } else source.connect(pan)
    const voice={type}
    this.voices.add(voice)
    source.onended=()=>{
      this.voices.delete(voice)
      source.disconnect()
      filter?.disconnect()
      pan.disconnect()
      volume.disconnect()
    }
    source.start(now+Math.min(.143,at.distance/343))
  }
}
