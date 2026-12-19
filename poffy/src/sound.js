// Small procedural score with a separate effects bus. Audio starts on a gesture.
export class Sound {
  constructor(prefs){
    this.p=prefs
    this.tick=0
    setInterval(()=>this.playMusic(),110)
  }
  enable(){
    if(!window.AudioContext&&!window.webkitAudioContext)return
    if(!this.ctx){
      const c=this.ctx=new (window.AudioContext||window.webkitAudioContext)()
      this.fx=c.createGain()
      this.music=c.createGain()
      this.fx.connect(c.destination)
      this.music.connect(c.destination)
    }
    if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})
    this.sync()
  }
  sync(){
    const c=this.ctx
    if(!c)return
    const audible=!document.hidden&&!this.p.mute
    this.fx.gain.setTargetAtTime(audible&&this.p.sound?.52:0,c.currentTime,.015)
    this.music.gain.setTargetAtTime(audible&&this.p.music&&!this.paused?.38:0,c.currentTime,.025)
  }
  voice(f,delay,duration,amp=.14,shape='sine',to=0,bus=this.fx){
    const c=this.ctx
    if(!c)return
    const t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain()
    o.type=shape
    o.frequency.setValueAtTime(f,t)
    if(to)o.frequency.exponentialRampToValueAtTime(to,t+duration*.77)
    g.gain.setValueAtTime(.0001,t)
    g.gain.exponentialRampToValueAtTime(amp,t+.008)
    g.gain.exponentialRampToValueAtTime(.0001,t+duration)
    o.connect(g);g.connect(bus)
    o.start(t);o.stop(t+duration+.02)
  }
  ping(f,d=0,duration=.32,level=.18){
    this.voice(f,d,duration,level)
    this.voice(f*2.007,d,duration*.46,level*.28)
  }
  evolve(form){
    if(this.p.mute||!this.p.sound||!this.ctx)return
    const notes=form===1?[523,659,784,1046,1318,1568]:[494,740,988,1175,1480,1976]
    notes.forEach((f,i)=>this.ping(f,i*.092,.62,.14))
    this.voice(330,.23,.68,.145,'sine',1320)
  }
  pet(ks,stages){
    if(this.p.mute||!this.p.sound||!this.ctx)return
    const speed=this.p.less?.19:1
    const amp=ks.length===2?.103:.16
    for(const [i,k] of ks.entries()){
      const at=t=>(t+i*.085)*speed
      if(stages[i]===1)[523,784,1046].forEach((f,j)=>this.voice(f,at(.38+j*.14),.42,.085,'triangle',f*1.5))
      if(stages[i]===2)[1976,1480,988,740].forEach((f,j)=>this.ping(f,at(.29+j*.16),.58,.071))
      if(k===0)[659,784,988,1318,1568].forEach((f,j)=>this.ping(f,at(j*.14),.5,amp))
      if(k===1)for(let j=0;j<7;j++)this.voice(2200-j*100,at(.25+j*.08),.14,amp*.46,'sawtooth',165)
      if(k===2){
        this.voice(176,at(.05),.78,amp,'triangle',55)
        for(let j=0;j<6;j++)this.ping(2349-j*170,at(.24+j*.085),.32,amp*.52)
      }
      if(k===3)for(let j=0;j<8;j++)this.voice(278+j*49,at(j*.094),.2,amp,'sine',788+j*113)
      if(k===4)for(let j=0;j<3;j++)this.voice(680+j*180,at(.23+j*.18),.3,amp*.67,'triangle',62)
      if(k===5)[988,1480,1175,1976,1480,2349].forEach((f,j)=>this.ping(f,at(j*.12),.73,amp*.73))
    }
    this.voice(215,.91*speed,.43,.27,'triangle',48)
    if(ks.length===2)[784,988,1175,1568].forEach((f,i)=>this.ping(f,(.91+i*.052)*speed,.57,.135))
  }
  play(name,n=1){
    if(this.p.mute||!this.p.sound||!this.ctx)return
    const pitches=[523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.51,1567.98,1760,2093]
    const chord=(a,gap=.08)=>a.forEach((f,i)=>this.ping(pitches[f],i*gap,.55))
    const f=pitches[Math.min(n-1,10)]
    switch(name){
      case 'tap':this.voice(520,0,.115,.18,'sine',840);break
      case 'warning':this.ping(523,0,.24);this.ping(698,.13,.28);break
      case 'deflect':this.voice(260,0,.26,.24,'triangle',1050);chord([0,4,7,10],.066);break
      case 'stump':
        for(let i=0;i<7;i++)this.voice(135+23*i,i*.068,.24,.22,'triangle',340+i*60)
        this.voice(260,.49,.42,.29,'triangle',64);chord([2,4,3,0],.14);break
      case 'yeti':
        this.voice(74,0,.58,.22,'sine',455)
        for(const [i,note] of [1568,2349,1975,1568,2794,1175,987].entries())this.ping(note,.06+i*.083,.51,.105)
        this.voice(2310,.53,.19,.1,'triangle',510);break
      case 'drake':
        for(let i=0;i<5;i++)this.voice(170+i*87,.09*i,.52,.115,'sine',1040+i*150)
        this.voice(1320,.43,.57,.16,'sine',140);this.ping(784,.67);break
      case 'wizard':
        this.voice(330,0,.9,.23,'triangle',54);this.voice(247,.12,.85,.21,'sine',46)
        for(const [i,note] of [1244,988,740,622,494,370,311].entries())this.ping(note,.095*i,.64,.1)
        this.ping(1865,.66,.82,.135);break
      case 'select':this.ping(f,0,.19);break
      case 'swap':this.voice(310,0,.17,.22,'sine',820);break
      case 'undo':this.voice(345,0,.22,.18,'triangle',138);break
      case 'pop':
        this.voice(f*.48,0,.16,.24,'sine',f*1.9)
        this.ping(f,.035,.38)
        this.ping(f*1.5,.094,.31,.11)
        break
      case 'boom':this.voice(205,0,.47,.35,'triangle',42);chord([2,4,7],.046);break
      case 'meteor':this.voice(1650,0,.55,.17,'sine',290);chord([10,8,9,7,5,3,4,2,0],.065);break
      case 'fireworks':for(let i=0;i<5;i++)this.voice(175+i*20,i*.1,.33,.14,'triangle',68);chord([0,3,5,7,8,10],.093);break
      case 'snow':chord([10,8,9,7,6,4,5,2],.069);this.voice(2530,.08,.73,.08,'sine',394);break
      case 'flora':chord([0,4,3,7,5,8,10],.078);this.voice(392,0,.38,.08,'triangle',1175);break
      case 'rainbow':this.voice(150,0,.72,.2,'sine',1320);chord([0,2,3,4,5,7,8,9,10,8,10],.071);break
      case 'shuffle':chord([7,5,3,1,2,4],.055);break
      case 'hint':chord([4,6]);break
      case 'win':chord([0,2,3,5,7,8,7,10],.115);this.voice(261.6,.45,1.2,.14,'triangle');break
      case 'lose':chord([4,3,2,0],.15);break
    }
  }
  rescue(changes,delay){
    if(this.p.mute||!this.p.sound||!this.ctx)return
    // One cue per material keeps a full-board clear from overloading the mixer.
    for(const kind of ['ice','vine','bubble']){
      const hits=changes.filter(t=>t.kind===kind)
      if(!hits.length)continue
      const t=Math.min(...hits.map(h=>delay(h.i)))
      if(kind==='bubble'){
        this.voice(380,t,.16,.17,'sine',1180)
        this.voice(534,t+.093,.14,.14,'sine',1430)
      }else if(kind==='ice'){
        this.voice(2100,t,.066,.078,'triangle',330)
        for(const [i,tone] of [1318,1975,2637].entries())this.ping(tone,t+.036*i,.34,.085)
      }else{
        this.voice(561,t,.14,.15,'triangle',128)
        this.voice(310,t+.071,.18,.15,'sine',860)
        this.ping(987,t+.13,.31,.09)
      }
    }
    const freed=changes.filter(h=>!h.left)
    if(freed.length){
      const t=Math.min(...freed.map(h=>delay(h.i)))+.13
      for(const [i,tone] of [784,987,1175,1568].entries())this.ping(tone,t+i*.075,.52,.125)
    }
  }
  playMusic(){
    const c=this.ctx
    if(!c||c.state!=='running'||this.paused||!this.p.music||this.p.mute||document.hidden)return
    if(!this.next||this.next<c.currentTime)this.next=c.currentTime+.03
    const bass=[48,43,45,40,41,48,41,43]
    const melody=[76,-1,79,81,79,-1,72,-1,74,-1,-1,71,74,-1,-1,-1,
      72,-1,76,79,81,-1,76,-1,71,-1,-1,67,71,-1,74,-1,
      69,-1,72,76,77,-1,76,-1,79,-1,76,-1,72,-1,-1,-1,
      77,-1,76,72,69,-1,72,-1,74,-1,79,-1,74,-1,-1,-1]
    const hz=m=>440*Math.pow(2,(m-69)/12)
    while(this.next<c.currentTime+.25){
      const i=this.tick%64,offset=this.next-c.currentTime,note=melody[i],low=bass[Math.floor(i/8)]
      if(i%4===0)this.voice(hz(low+(i%8===4?7:0)),offset,1.2,.12,'sine',0,this.music)
      if(i%4===2)this.voice(hz(low+19),offset,.46,.047,'triangle',0,this.music)
      if(note>0){
        this.voice(hz(note),offset,.87,.067,'sine',0,this.music)
        this.voice(hz(note+12),offset,.24,.024,'sine',0,this.music)
      }
      this.tick++;this.next+=.255
    }
  }
}
