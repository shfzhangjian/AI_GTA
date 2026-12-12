import hill from '../assets/hill.mp3'

// The field recording includes birds and two glass bells. Space those calls
// out over a continuous, gently filtered bed of generated breeze.
export function makeSound(){
  let ctx,master,noise,wind,air,echo,field,muted=false,paused=false
  let nextField=0, bellIndex=0, sparkle=0, lastStep=-1, lastFlight=-1, tick=0
  let beatTime=0,beat=0,intensity=0
  const recent=Object.create(null)
  const random=(a,b)=>a+Math.random()*(b-a)
  function levels(){
    if(!master)return
    master.gain.setTargetAtTime(muted||paused?0:.78,ctx.currentTime,.025)
  }
  function filter(hz,q){
    const f=ctx.createBiquadFilter()
    f.type='bandpass'
    f.frequency.value=hz
    f.Q.value=q
    return f
  }
  function rustle(){
    const s=ctx.createBufferSource()
    s.buffer=noise
    return s
  }
  function start(){
    try{
      if(!ctx){
        const Audio=window.AudioContext||window.webkitAudioContext
        if(!Audio)return
        ctx=new Audio()
        master=ctx.createGain()
        master.gain.value=0
        const limiter=ctx.createDynamicsCompressor()
        limiter.threshold.value=-8
        limiter.ratio.value=8
        limiter.knee.value=5
        limiter.attack.value=.003
        limiter.release.value=.18
        master.connect(limiter).connect(ctx.destination)
        levels()
        const tail=ctx.createGain()
        tail.gain.value=.17
        echo=ctx.createDelay(1)
        echo.delayTime.value=.226
        echo.connect(tail).connect(master)
        tail.connect(echo)
        noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
        const samples=noise.getChannelData(0)
        for(let i=0;i<samples.length;i++)samples[i]=random(-1,1)
        const bed=rustle()
        bed.loop=true
        air=filter(320,.64)
        wind=ctx.createGain()
        wind.gain.value=.063
        bed.connect(air).connect(wind).connect(master)
        bed.start()
        ctx.decodeAudioData(hill.slice().buffer).then(b=>{field=b}).catch(()=>{})
      }
      if(ctx.state!=='running')ctx.resume().catch(()=>{})
    }catch{}
  }
  function envelope(source,t,amp,length,attack,send=false){
    const {gain:g}=source
    g.setValueAtTime(0,t)
    g.linearRampToValueAtTime(amp,t+attack)
    g.exponentialRampToValueAtTime(.00006,t+length)
    source.connect(master)
    if(send)source.connect(echo)
  }
  function pitch(hz,end,gain,dur,delay=0,send=false,attack=.008){
    const t=ctx.currentTime+delay
    const osc=ctx.createOscillator()
    osc.frequency.setValueAtTime(hz,t)
    osc.frequency.exponentialRampToValueAtTime(end,t+dur*.67)
    const v=ctx.createGain()
    envelope(v,t,gain,dur,attack,send)
    osc.connect(v)
    osc.start(t)
    osc.stop(t+dur+.02)
  }
  function sweep(lo,hi,gain,dur,attack=.02,delay=0,q=.9){
    const t=ctx.currentTime+delay
    const s=rustle(),f=filter(lo,q),v=ctx.createGain()
    f.frequency.setValueAtTime(lo,t)
    f.frequency.exponentialRampToValueAtTime(hi,t+dur*.73)
    envelope(v,t,gain,dur,attack)
    s.connect(f).connect(v)
    s.start(t,random(0,1.7))
    s.stop(t+dur+.02)
  }
  function chime(hz,gain,dur,delay=0){
    for(const [r,volume,decay] of [[1,1,1],[2.006,.32,.6],[3.84,.14,.31],[5.08,.046,.19]]){
      pitch(hz*r,hz*r*.999,gain*volume,dur*decay,delay,true,.012/r)
    }
  }
  function drum(root,gain,delay=0){
    pitch(root*2.64,root,gain*.64,.061,delay,false,.003)
    pitch(root*1.12,root,gain,.335,delay+.007,false,.006)
    pitch(root*1.66,root*1.53,gain*.32,.22,delay+.006)
    sweep(1230,328,.14*gain/.1,.091,.005,delay,.81)
  }
  // Sixteen subdivisions over two bars. Schedule against the audio clock
  // so the rhythm stays steady on displays with varying frame rates.
  function rhythm(t,dt,p){
    const active=!!p.fight?.engaged
    const warden=active&&p.enemies?.some(e=>e.kind==='warden'&&e.phase!=='idle'&&e.hp>0)
    const target=active?(warden?1:.74):0
    intensity+=(target-intensity)*(1-Math.exp(-dt*(active?3.8:2.05)))
    if(intensity<.035){beatTime=0;beat=0;return}
    if(beatTime<t-.045)beatTime=t+.01
    while(beatTime<t+.13){
      const delay=Math.max(0,beatTime-t), k=beat%16, g=intensity
      if(k===0||k===6||k===8||k===13){
        const f=k===6?110:k===13?98:73.416
        drum(f,.063*g,delay)
        pitch(f*1.002,f*.999,.031*g,.79,delay,false,.042)
      }else if(k===3||k===11||warden&&(k===5||k===15)){
        drum(k===3?146.83:164.81,.034*g,delay)
      }
      if(k%2===1)sweep(4170,1550,random(.018,.032)*g,.113,.011,delay+.017,1.8)
      if(k===0||k===8){
        const f=beat%32<16?146.83:130.81
        pitch(f,f,.025*g,1.42,delay,false,.108)
        pitch(f*1.51,f*1.49,.014*g,1.23,delay+.03,false,.15)
      }
      beat++
      beatTime+=30/(warden?121:104)
    }
  }
  function play(event){
    if(!master||muted||paused||ctx.state==='closed')return
    const t=ctx.currentTime
    // Simultaneous contacts share one impact, including clustered foes.
    const interval=event==='warning'?.22:event==='defeat'?.13:.052
    if(t-(recent[event]??-1)<interval)return
    recent[event]=t
    switch(event){
      case 'swing1':
      case 'swing2':
      case 'swing3':{
        const k=Number(event.slice(-1))-1
        const f=[470,660,360][k]*random(.95,1.05)
        const d=[.122,.136,.192][k]
        sweep(f,3750,.205,d+.156,d*.64,0,1.33)
        sweep(2440,167,.202,.32,.019,d*.77)
        pitch(f*.5,f*1.77,.042,.225,.004,false,.069)
        if(k===2){
          sweep(430,2730,.166,.38,.094,.173)
          pitch(880,293,.052,.426,.18,true,.039)
          drum(84,.082,.203)
        }
        break
      }
      case 'gather':
        sweep(164,2660,.144,.435,.242,0,1.3)
        pitch(146.83,439,.061,.397,0,true,.24)
        pitch(220,659,.038,.36,.022,true,.21)
        break
      case 'burst':
        sweep(399,2420,.187,.388,.19)
        sweep(2950,100,.272,.635,.02,.211)
        drum(66,.154,.219)
        chime(587.33,.058,1.25,.221)
        chime(880,.03,1.17,.282)
        break
      case 'hit':
        drum(random(85,109),.115)
        sweep(3610,996,.17,.086,.003)
        pitch(random(744,875),178,.055,.086,0,false,.002)
        break
      case 'hurt':
        drum(71,.127)
        sweep(940,131,.37,.38,.013)
        pitch(240,94,.081,.324)
        pitch(246,96,.059,.353)
        break
      case 'defeat':
        sweep(1380,211,.168,.43,.03)
        chime(587.33,.056,.88,.025)
        chime(987.77,.043,.96,.116)
        break
      case 'perfect':
        sweep(3440,355,.13,.28,.033)
        chime(740,.083,1.16)
        chime(1108.73,.062,1.12,.077)
        pitch(369.99,370,.046,1.31,.056,true,.055)
        break
      case 'block':
        sweep(2930,965,.196,.143,.007)
        pitch(892,642,.071,.154)
        pitch(1480,1475,.048,.396,.019,true)
        break
      case 'lock':
        pitch(528,740,.034,.097,0,false,.005)
        pitch(987,987,.032,.134,.044)
        break
      case 'orb':
        sweep(247,1680,.139,.275,.048)
        pitch(540,136,.061,.369,0,true,.028)
        break
      case 'warning':
        for(const d of [0,.122]){
          pitch(293.66,349.23,.062,.24,d,false,.008)
          pitch(586,693,.033,.145,d)
        }
        break
      case 'pulse':
        drum(61,.129)
        sweep(1644,137,.269,.482,.022)
        pitch(316,89,.064,.35,.04,true)
        break
      case 'dodge':
        sweep(1752,127,.255,.28,.029)
        sweep(1070,2550,.096,.211,.035,.021)
        pitch(140,54,.057,.162)
        break
      case 'fallen':
        for(const [i,f] of [349.23,293.66,220,146.83].entries())chime(f,.064,1.25,i*.142)
        break
      case 'rage':
        for(const d of [0,.15,.345])drum(d===0?73:85,.104,d)
        pitch(98,146.83,.062,.833,.07,true,.19)
        pitch(102,151,.053,.825,.075,true,.23)
        sweep(133,1090,.144,.77,.165)
        break
      case 'bossClear':
        for(const [i,f] of [293.66,440,587.33,659.25,880,1174.66].entries())chime(f,.065,1.9,i*.115)
        drum(73.4,.087,.59)
        break
      case 'step':
      case 'land':{
        const land=event==='land'
        if(!land&&t-lastStep<.12)break
        lastStep=t
        const weight=land?1.8:random(.73,1.1)
        sweep(random(290,470),121,.24*weight,.154,.008)
        sweep(random(1550,2640),840,.061*weight,.167,.019,.015)
        pitch(random(104,139),58,.047*weight,.113)
        break
      }
      case 'jump':
        sweep(360,1700,.16,.29,.04)
        pitch(115,225,.049,.2)
        break
      case 'glide':
      case 'launch':
        if(t-lastFlight<.24)break
        lastFlight=t
        sweep(2130,210,.17,.46,.018)
        sweep(157,1390,.19,.77,.104,.014)
        pitch(180,77,.048,.21)
        if(event==='launch'){
          sweep(210,2480,.161,1.05,.26)
          pitch(277,830,.054,.74,0,true,.13)
        }
        break
      case 'bell':{
        const f=[293.66,369.994,440][bellIndex++%3]
        chime(f,.147,3.83)
        chime(f*2,.046,2.4,.032)
        chime(f*1.5,.047,1.63,.38)
        break
      }
      case 'mote':{
        const f=[659.25,740,880,587.33,987.77][sparkle++%5]
        chime(f,.071,.73)
        chime(f*1.5,.052,.84,.091)
        break
      }
      case 'water':
        sweep(380,119,.48,.56,.026)
        sweep(760,4380,.225,.8,.07)
        for(let i=0;i<8;i++){
          const f=random(231,880)
          pitch(f,f*1.9,.021,.104,random(.056,.4))
        }
        break
      case 'win':
        for(const [beat,note] of [[0,50],[0,62],[.17,66],[.32,69],[.55,74],[.91,76],[1.16,81],[1.53,78],[1.96,74],[1.96,62],[1.96,69]]){
          chime(440*2**((note-69)/12),note>74?.054:.085,beat>1.9?3.84:2.15,beat)
        }
        break
    }
  }
  function update(dt,p){
    if(!field&&!air)return
    if(muted||paused||ctx.state!=='running')return
    rhythm(ctx.currentTime,dt,p)
    tick-=dt
    if(tick>0)return
    tick=.062
    const t=ctx.currentTime
    const gust=Math.sin(t*.76)+.53*Math.sin(t*1.3)
    const speed=Math.min(1,(p.speed||0)/9)
    wind.gain.setTargetAtTime(.062+.01*gust+.032*speed+(p.glide?.115:0),t,.23)
    air.frequency.setTargetAtTime(311+54*gust+88*speed+(p.glide?277:0),t,.28)
    if(field&&t>=nextField&&intensity<.19){
      const b=ctx.createBufferSource(),g=ctx.createGain()
      b.buffer=field
      b.playbackRate.value=random(.91,1.071)
      const offset=nextField&&Math.random()<.62?2.78:0
      g.gain.setValueAtTime(0,t)
      g.gain.linearRampToValueAtTime(offset?.59:.48,t+.5)
      b.connect(g).connect(master)
      b.start(t,offset)
      nextField=t+random(12,23)
    }
  }
  return {start,play,update,mute(value){muted=!!value;levels()},pause(value){paused=!!value;levels()}}
}
