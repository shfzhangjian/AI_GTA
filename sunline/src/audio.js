// "Glass Horizon" – original 104 BPM score and procedural city soundscape.
// The clock is the Web Audio playback head. Frame rate only determines how
// often we replenish the schedule, never the interval between notes.
const step=60/104/4
const note=n=>440*2**((n-69)/12)
const vary=(a,b)=>a+(b-a)*Math.random()
const clamp=x=>Math.min(1,Math.max(x,0))
const chords=[
  [30,54,57,61,68], [26,50,57,61,66], [33,52,57,61,71], [28,52,56,59,66],
  [30,54,57,61,64], [26,54,57,61,69], [35,54,57,62,66], [28,52,56,61,66],
  [26,54,57,61,69], [28,56,59,64,71], [30,54,57,61,68], [33,52,57,61,68],
  [26,54,57,61,66], [35,54,57,62,69], [28,52,57,59,66], [25,53,56,59,65]
]
const phrase=[
  [73,76,78,80,78],[73,69,68,66,69],[71,73,76,80,78],[71,68,64,68,71],
  [73,76,78,80,85],[81,80,76,73,69],[71,73,74,76,78],[76,71,68,64,68],
  [69,73,78,76,73],[71,76,80,83,80],[73,78,80,81,85],[80,76,73,71,69],
  [66,69,73,76,78],[74,78,81,83,81],[76,78,80,83,80],[77,73,71,68,65]
]
const themeSteps=[0,3,6,10,13]

export class AudioRig{
  constructor(){
    this.enabled=true
    this.last={}
    this.phase=0
    this.foot=0
    this.prevSpeed=0
    this.gear=0
    this.load=0
    this.level=0
    this.paused=false
    this.mixMusic=true
  }
  start(){
    if(this.ctx){
      if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})
      return
    }
    const Context=globalThis.AudioContext||globalThis.webkitAudioContext
    if(!Context)return
    let a
    try{a=this.ctx=new Context({latencyHint:'interactive'})}catch{return}
    const limiter=a.createDynamicsCompressor()
    limiter.threshold.value=-15
    limiter.ratio.value=4
    limiter.knee.value=10
    limiter.attack.value=.002
    limiter.release.value=.18
    this.output=this.bus(a.destination,.63)
    limiter.connect(this.output)
    this.master=this.bus(limiter,this.enabled?.84:0)
    this.urban=this.bus(this.master,.84)
    this.motor=this.bus(this.master,0)
    this.air=this.bus(this.master,0)
    this.radio=this.bus(this.master,.84)
    this.track=this.bus(this.radio,.76)
    this.sfx=this.bus(this.master,.84)
    // Result chimes can finish after simulation pauses on the result screen.
    this.ui=this.bus(limiter,this.enabled?.64:0)
    this.siren=this.bus(this.master,0)
    this.echo=this.bus(this.track,.77)
    const delay=a.createDelay(1),feedback=this.bus(delay,.27)
    delay.delayTime.value=step*3
    const repeat=this.filter(feedback,'lowpass',2350,.42)
    delay.connect(repeat)
    this.echo.connect(delay)
    delay.connect(this.bus(this.track,.235))
    const wave=components=>a.createPeriodicWave(new Float32Array(components.length+1),new Float32Array([0,...components]))
    this.pulse=wave([1,.28,.2,.12,.045,.026,.015])
    this.velvet=wave([1,.12,.24,.066,.087,.014,.026,.013,.013])
    this.bass=wave([1,.43,.275,.07,.052,.032,.01])
    this.exhaust=wave([.43,.82,.12,.65,.07,.35,.035,.19,.041,.113,.056,.08,.06,.045,.03,.045])
    this.wind=a.createBuffer(1,a.sampleRate*3,a.sampleRate)
    const pcm=this.wind.getChannelData(0)
    for(let j=0;j<pcm.length;j++)pcm[j]=vary(-1,1)
    // Wind, tires, city bed. Starts are offset to avoid coherent phasing.
    this.noiseLoop(this.urban,'lowpass',290,.115)
    this.noiseLoop(this.urban,'bandpass',1450,.012)
    this.road=this.bus(this.urban,0)
    this.noiseLoop(this.road,'bandpass',720,.168)
    this.noiseLoop(this.road,'lowpass',260,.17)
    this.revFilter=this.filter(this.motor,'lowpass',410,.71)
    this.rev1=this.drone(this.revFilter,this.exhaust,43,.124)
    this.rev2=this.drone(this.revFilter,this.exhaust,43.5,.093)
    this.revSub=this.drone(this.motor,'sine',42,.059)
    this.noiseLoop(this.revFilter,'bandpass',1050,.115)
    this.wail=this.drone(this.siren,this.pulse,720,.026)
    this.echoWail=this.drone(this.siren,'triangle',820,.014)
    const rotor=this.bus(this.air,.53)
    this.drone(rotor.gain,this.velvet,14.4,.42)
    this.drone(rotor,this.exhaust,47,.12)
    this.drone(this.air,'sine',497,.008)
    this.noiseLoop(rotor,'lowpass',470,.34)
    this.next=a.currentTime+.046
    if(a.state==='suspended')a.resume().catch(()=>{})
  }
  bus(out,amplitude){
    const g=this.ctx.createGain()
    g.gain.value=amplitude;g.connect(out)
    return g
  }
  filter(out,type,freq,q=.69){
    const f=this.ctx.createBiquadFilter()
    f.type=type;f.frequency.value=freq;f.Q.value=q;f.connect(out)
    return f
  }
  osc(shape,hz){
    const o=this.ctx.createOscillator()
    if(typeof shape==='string')o.type=shape
    else o.setPeriodicWave(shape)
    o.frequency.value=hz
    return o
  }
  drone(out,shape,hz,amp){
    const o=this.osc(shape,hz)
    o.connect(this.bus(out,amp))
    o.start()
    return o
  }
  noiseLoop(out,type,hz,amp){
    const n=this.ctx.createBufferSource()
    n.buffer=this.wind;n.loop=true
    n.connect(this.filter(this.bus(out,amp),type,hz))
    n.start(0,Math.random()*2.7)
  }
  // All finite voices have a fade-out, a hard end time, and no graph roots
  // left after playback. The main loops above are allocated just once.
  envelope(out,t,len,amp,attack,hold,pan=0){
    if(pan){
      const stereo=this.ctx.createStereoPanner()
      stereo.pan.value=pan;stereo.connect(out);out=stereo
    }
    const gain=this.bus(out,0), g=gain.gain
    g.setValueAtTime(0,t)
    g.linearRampToValueAtTime(amp,t+attack)
    if(hold>attack)g.linearRampToValueAtTime(amp*.78,t+hold)
    g.exponentialRampToValueAtTime(.00003,t+len)
    return gain
  }
  tone(out,shape,t,f,len,amp,attack=.004,hold=0,endFreq=0,pan=0){
    const osc=this.osc(shape,f)
    if(endFreq>0){
      osc.frequency.setValueAtTime(f,t)
      osc.frequency.exponentialRampToValueAtTime(endFreq,t+len*.61)
    }
    osc.connect(this.envelope(out,t,len,amp,attack,hold,pan))
    osc.start(t);osc.stop(t+len+.012)
  }
  burst(out,t,f,len,amp,kind='bandpass',pan=0){
    const noise=this.ctx.createBufferSource()
    noise.buffer=this.wind
    noise.connect(this.filter(this.envelope(out,t,len,amp,.002,0,pan),kind,f,.84))
    noise.start(t,Math.random()*1.4)
    noise.stop(t+len+.008)
  }
  score(t){
    const bar=(this.phase>>4)%16, s=this.phase%16, chord=chords[bar]
    const drive=this.level>.31, chase=this.level>.74, loud=.7+this.level*.3
    const chordHz=i=>note(chord[i])
    if(!s){
      // A pair of slightly detuned oscillators, spread to either side.
      for(let i=1;i<=4;i++){
        const f=chordHz(i),p=(i%2?1:-1)*(.32+i*.095)
        this.tone(this.track,this.velvet,t,f,step*21,.028,.32,step*12,0,p)
        this.tone(this.track,'triangle',t,f*1.005,step*22,.017,.43,step*13,0,-p)
      }
      if(bar%4===0)this.burst(this.track,t,5750,1.5,.056,'highpass',-.3)
    }
    if(s===0||s===8||(drive && s%4===0)||(chase && s===14)){
      this.tone(this.track,'sine',t,139,.43,.199*loud,.002,.012,37)
      this.burst(this.track,t,1970,.069,.061*loud)
    }
    if(s===4||s===12){
      this.tone(this.track,'triangle',t,187,.27,.068*loud,.001,.016,113)
      this.burst(this.track,t,1710,.34,.19*loud)
      this.burst(this.track,t+.018,3850,.19,.091*loud,'bandpass',-.19)
      this.burst(this.track,t+.031,3280,.41,.073*loud,'bandpass',.19)
    }
    if(s%4===2||drive&&s%2===0||chase&&s%2===1){
      this.burst(this.track,t+(s%2?.009:0),6870,s===14?.22:.108,
        (s%2?.022:s%4===2?.049:.033)*loud,'highpass',s%4===2?.29:-.31)
    }
    if(s%4===0||drive&&(s%4===2||s===7)||!drive&&s===11){
      const f=chordHz(0)*(s===7||s===14?2:1)
      this.tone(this.track,this.bass,t+.016,f,step*(drive?2.4:4.5),.098,.016,step*(drive?.67:2.1))
    }
    if(drive&&(s%2===0||chase)){
      const index=[1,3,2,4,2,3,4,3,1,2,3,4,2,3,1,3][s]
      this.tone(this.echo,this.pulse,t+.014,chordHz(index)*(s%2?2:1),.385,chase?.045:.033,.006,.043,0,s%4<2?.45:-.45)
    }
    const k=themeSteps.indexOf(s)
    if(k>=0 && (bar%4!==3||k===0||k===4||chase)){
      const f=note(phrase[bar][k])
      this.tone(this.echo,this.velvet,t+.011,f,step*6,.052,.043,step*1.35,0,.11)
      this.tone(this.echo,'sine',t+.014,f*2.009,step*3,.014,.015,step*.52,0,-.16)
    }
    this.phase=(this.phase+1)%256
  }
  set(on){
    this.enabled=!!on
    if(this.ctx)this.master.gain.setTargetAtTime(this.enabled&&!this.paused?.84:0,this.ctx.currentTime,.021)
    if(this.ctx)this.ui.gain.setTargetAtTime(this.enabled?.64:0,this.ctx.currentTime,.021)
  }
  music(on){
    this.mixMusic=!!on
    if(this.ctx)this.radio.gain.setTargetAtTime(this.mixMusic?.84:0,this.ctx.currentTime,.12)
  }
  update(dt,{time=0,speed=0,driving=false,air=false,heat=0,walking=0,paused=false}={}){
    if(!this.ctx)return
    const now=this.ctx.currentTime
    if(paused!==this.paused){
      this.paused=paused
      this.set(this.enabled)
    }
    if(paused||!this.enabled)return
    const v=Math.abs(speed),auto=driving&&!air
    const motion=auto?clamp(v/41):0
    this.level=clamp((driving?.39:0)+motion*.29+heat*.27)
    if(this.next<now)this.next=now+.011
    while(this.next<now+.225){this.score(this.next);this.next+=step}
    const ease=(p,value,tau=.068)=>p.setTargetAtTime(value,now,tau)
    const acc=clamp((v-this.prevSpeed)/Math.max(dt,.007)/7.8)
    this.load+=(acc-this.load)*(1-Math.exp(-8*dt))
    this.prevSpeed=v
    const gears=[0,10.6,18.6,27.8,39.4,54,75]
    while(this.gear<5&&v>=gears[this.gear+1])this.gear++
    while(this.gear&&v<gears[this.gear]-2.8)this.gear--
    const rpm=39+clamp(v/gears[this.gear+1])*98+this.load*8+Math.sin(time*15.2)*1.07
    ease(this.rev1.frequency,rpm)
    ease(this.rev2.frequency,rpm*1.012)
    ease(this.revSub.frequency,rpm*.5)
    ease(this.revFilter.frequency,280+rpm*2.5+this.load*650)
    ease(this.motor.gain,auto?.31+.18*motion+.36*this.load:0)
    ease(this.road.gain,motion,.24)
    ease(this.air.gain,air?.97:heat>=2?.48:0,.29)
    ease(this.siren.gain,heat>0?.41+clamp(heat/3)*.45:0,.31)
    ease(this.wail.frequency,765+Math.sin(time*3.96)*242,.016)
    ease(this.echoWail.frequency,818+Math.sin(time*4.31+.93)*231,.018)
    if(walking>.15&&!driving&&!air){
      this.foot-=dt
      if(this.foot<=0){
        this.foot=walking>3?.261:.432
        this.burst(this.urban,now,vary(590,860),.172,vary(.125,.2))
        this.burst(this.urban,now+.025,vary(2400,3300),.13,.041)
        this.tone(this.urban,'sine',now,122,.125,.071,.007,0,64)
      }
    }else this.foot=0
  }
  event(type){
    if(!this.ctx||!this.enabled||this.paused)return
    const t=this.ctx.currentTime
    if(t-(this.last[type]??-1)<(type==='horn'?.22:.045))return
    this.last[type]=t
    const s=this.sfx,q=vary(.91,1.09)
    if(type==='hit'||type==='break'||type==='door'){
      const door=type==='door'
      this.tone(s,'triangle',t,145*q,door?.27:.51,door?.21:.37,.003,.013,40*q)
      this.burst(s,t,door?690:475,door?.22:.53,.58,'lowpass')
      this.burst(s,t+.013,1860*q,.208,.24)
      if(door)this.burst(s,t+.122,1180,.126,.193)
      else for(let i=0;i<(type==='break'?7:3);i++){
        const at=t+.03+vary(.017,.053)*i
        this.burst(s,at,vary(840,2930),vary(.051,.25),vary(.09,.21),'bandpass',vary(-.37,.37))
        this.tone(s,'sine',at,vary(1270,3180),.189,.015,.001)
      }
    }else if(type==='fire'){
      this.burst(s,t,1750*q,.092,.43)
      this.burst(s,t+.014,650*q,.297,.47,'lowpass')
      this.tone(s,this.bass,t,211*q,.242,.188,.003,.006,55)
      this.burst(s,t+.106,801,.214,.065,'bandpass',-.47)
    }else if(type==='win'||type==='checkpoint'||type==='fail'){
      const tune=type==='win'?[69,73,76,80,81,85]:type==='fail'?[59,56,53,49]:[76,81]
      tune.forEach((key,i)=>{
        const at=t+i*(type==='fail'?.197:.102)
        this.tone(this.ui,this.velvet,at,note(key),.86,.097,.019,.076)
        this.tone(this.ui,'sine',at,note(key+12),.519,.028,.011)
      })
    }else if(type==='horn'){
      for(const hz of [348,437])this.tone(s,this.pulse,t,hz*q,.44,.101,.02,.235)
    }else if(type==='jump'){
      this.burst(s,t,530,.306,.189)
      this.burst(s,t+.074,1630,.25,.065)
    }
    if(type==='hit'||type==='break'||type==='win'||type==='fail'){
      const g=this.track.gain
      g.cancelScheduledValues(t)
      g.setTargetAtTime(.43,t,.025)
      g.setTargetAtTime(.76,t+.159,.205)
    }
  }
}
