// One score and effects graph for live play and the offline flight recorder.
class Mixer {
  constructor(ctx) {
    this.c=ctx;
    const bus=(gain,to)=>{const n=ctx.createGain();n.gain.value=gain;n.connect(to);return n};
    this.out=bus(.7,ctx.destination);
    const comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=5;
    comp.knee.value=11;comp.attack.value=.003;comp.release.value=.18;comp.connect(this.out);
    this.music=bus(.31,comp);this.fx=bus(.56,comp);this.hull=bus(.35,comp);this.ui=bus(.26,comp);
    this.echo=ctx.createDelay();this.echo.delayTime.value=.27;
    const lp=ctx.createBiquadFilter();lp.frequency.value=2200;this.echo.connect(lp);
    bus(.26,lp).connect(this.echo);lp.connect(comp);
    this.noise=ctx.createBuffer(2,ctx.sampleRate*4,ctx.sampleRate);
    let seed=27460;
    for(let k=0;k<2;k++){
      const data=this.noise.getChannelData(k);
      for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=seed/2147483648-1}
    }
    this.engine=[];
    for(const [freq,mode,vol] of [[38,'sine',.28],[78,'triangle',.086],[241,'sine',.031],[310,'noise',.55],[1400,'noise',.08]]){
      const g=bus(0,this.hull);
      let n,f;
      if(mode==='noise'){
        n=ctx.createBufferSource();n.buffer=this.noise;n.loop=true;
        f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=freq;n.connect(f);f.connect(g);
      }else{n=ctx.createOscillator();n.type=mode;n.frequency.value=freq;n.connect(g)}
      n.start();this.engine.push({freq,vol,f:(f||n).frequency,g:g.gain,n});
    }
    this.serial=0;
  }
  emit(now,id,v=1,u=0){
    const c=this.c,m=this.music,a=this.fx,b=this.ui;
    const tone=(bus,kind,off,dur,start,end,level,attack=.008,send=0,pan=0)=>{
      const t=now+off,g=c.createGain();
      let source,f;
      if(kind==='noise'||kind==='air'){
        source=c.createBufferSource();source.buffer=this.noise;source.loop=true;
        const filter=c.createBiquadFilter();filter.type=kind==='air'?'bandpass':'lowpass';
        filter.Q.value=kind==='air'?1.75:.72;f=filter.frequency;
        source.connect(filter);filter.connect(g);
        source.start(t,(++this.serial*.31)%3.2);
      }else{source=c.createOscillator();source.type=kind;f=source.frequency;source.connect(g);source.start(t)}
      f.setValueAtTime(start,t);f.exponentialRampToValueAtTime(end,t+dur);
      const e=g.gain;e.setValueAtTime(0,t);e.linearRampToValueAtTime(level,t+attack);
      e.exponentialRampToValueAtTime(.00005,t+dur); source.stop(t+dur+.01);
      if(pan){let p=c.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(bus)}else g.connect(bus);
      if(send){const wet=c.createGain();wet.gain.value=send;g.connect(wet);wet.connect(this.echo)}
    };
    const boom=(off,k)=>{tone(a,'sine',off,1.7,107,24,.66*k,.025,.12);tone(a,'noise',off,2.6,470,39,1.55*k,.032,.12);
      tone(a,'air',off,.78,1740,177,.38*k,.005,.08);};
    switch(id){
      case 'engine':
        for(const e of this.engine){
          e.f.setTargetAtTime(e.freq*(.79+v*.62),now,.115);
          e.g.setTargetAtTime(e.vol*u,now,.16);
        }break;
      case 'start':
        boom(.02,.73);
        for(let i=0;i<3;i++){
          tone(b,'sine',.07+.125*i,.35,420*2**(i/3),420*2**(i/3),.33,.006,.085);
          tone(a,'noise',.48*i,.18,3600,240,.47,.005,.065,i===1?-.67:.67);
          tone(a,'triangle',.48*i,.46,96,42,.3);
        }
        tone(a,'sine',.06,2.52,46,612,.14,1.6);
        tone(a,'noise',.28,2.74,144,2300,.58,1.3,.09);
        break;
      case 'lift':boom(0,.85);tone(a,'air',0,2.9,289,2400,.33,.48,.1);break;
      case 'beat':{
        const step=v%16, f=[73.42,55,65.41,49][Math.floor(v/16)%4];
        if(step===0){
          for(let i of [1,2.004,3,4.005,6])tone(m,'triangle',0,4,f*i,f*i*.996,.23/Math.sqrt(i),.49,.08,Math.sin(i)*.4);
        }
        if(step%4===0||step===11||step===14){
          tone(m,'sine',0,.6,137,29,.57,.014);
          tone(m,'noise',0,1,560,51,.68,.008,.12);
        }
        if(step%8===4){tone(m,'air',0,.47,1600,900,.26,.001,.08);tone(m,'sine',0,.25,220,100,.2)}
        const arp=[2,3,4,3.56,3,4,6,4,2,3,4,4.496,6,3,4,3][step]*f;
        tone(m,'triangle',.01,.39,arp,arp,.091+u*.06,.016,.072,step%2?-.38:.38);
        tone(m,'sine',0,.39,f,f,.24);
        if(u)tone(m,'air',0,.115,5800,2700,.12,.004,0,.35);
        break;
      }
      case 'gate':
        for(let i=0;i<3;i++)tone(b,'sine',i*.06,.37,589*2**(i*.33),589*2**(i*.33),.26,.01,.1);
        tone(a,'air',0,.82,2200,180,.35,.035,.07,v*.5);break;
      case 'pass':tone(a,'air',0,.77,660,85,.7,.13,.045,v*.7);break;
      case 'dash':tone(a,'noise',0,.8,1100,135,.61,.057,.1,v*.34);tone(a,'triangle',0,.51,160,48,.29);break;
      case 'alert':
        for(let i=0;i<3;i++)tone(b,'triangle',i*.19,.21,823,771,.31,.01,.025);
        tone(a,'sawtooth',0,1.52,42,89,.057,.85);break;
      case 'shot':
        tone(a,'triangle',0,.28,436+u*70,47,.24,.003,.06,v*.48);
        tone(a,'noise',0,.22,2600,400,.35,.002,.05,v*.69);
        tone(a,'sine',0,.32,141,45,.30);break;
      case 'hit':tone(b,'sine',0,.16,1250,800,.13);tone(a,'air',0,.23,1700,700,.27,.002,.05);break;
      case 'enemy':tone(a,'sawtooth',0,.66,142,38,.15,.008,.13);tone(a,'air',0,1.3,2610,90,1,.006,.14);boom(.02,.45);break;
      case 'damage':boom(0,1.05);tone(a,'noise',.07,.68,4600,560,.6,.015);break;
      case 'break':
        boom(0,1.2);boom(.24,.75);boom(.52,.65);
        tone(a,'noise',0,1.45,5600,130,.44,.005,.15);break;
      case 'drop':
        tone(a,'air',0,1.38,3200,90,1.28,.41,.19);
        tone(a,'sine',0,1.5,128,21,.65,.47);break;
      case 'land':
        boom(0,1.6);boom(.13,.64);
        for (const f of [36.71,55,73.42,74,110,147]){
          tone(m,'sawtooth',0,3.82,f*1.04,f*.855,.144,.22,.12,Math.sin(f)*.5);
          tone(a,'sine',0,3.8,f,f*.92,.118,.18);
        }
        break;
      case 'eye':
        tone(a,'air',0,1,730,6200,.31,.14,.06);
        tone(a,'triangle',.08,1.2,733,58,.38,.033,.16);boom(.14,.57);break;
      case 'down':boom(0,.8);tone(b,'triangle',0,1.4,510,53,.28);break;
    }
  }
}
export class Sound {
  constructor(record){this.record=record;this.log=[];this.mute=false}
  begin(){
    this.log=[];
    if(this.record)return;
    if(!this.ctx)this.ctx=new AudioContext();
    this.stop();
    this.mix=new Mixer(this.ctx);
    this.setMute(this.mute);this.ctx.resume();
  }
  stop(){
    if(!this.mix)return;
    for(const e of this.mix.engine)e.n.stop();
    this.mix.out.disconnect();this.mix.echo.disconnect();this.mix=null;
  }
  setMute(value){this.mute=value;if(this.mix)this.mix.out.gain.setTargetAtTime(value?0:.7,this.ctx.currentTime,.016)}
  pause(freeze){if(this.ctx)freeze?this.ctx.suspend():this.ctx.resume()}
  cue(t,id,v,u){
    if(this.record)this.log.push([t,id,v,u]);
    else if(this.mix)this.mix.emit(this.ctx.currentTime,id,v,u);
  }
  async render(duration){
    const ctx=new OfflineAudioContext(2,Math.ceil(duration*48000),48000),mix=new Mixer(ctx);
    for(const event of this.log)mix.emit(...event);
    let pcm=await ctx.startRendering(),L=pcm.getChannelData(0),R=pcm.getChannelData(1);
    let data=new Int16Array(pcm.length*2);
    const sample=x=>Math.round(Math.max(-1,Math.min(1,x))*32767);
    for(let i=0;i<L.length;i++){data[i*2]=sample(L[i]);data[i*2+1]=sample(R[i])}
    const buf=new Uint8Array(data.buffer);let str='';
    for(let n=0;n<buf.length;n+=24576)str+=String.fromCharCode(...buf.subarray(n,n+24576));
    return btoa(str);
  }
}
