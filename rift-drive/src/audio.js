// All sounds, including the adaptive score, are generated locally.
export function createAudio() {
  let ctx, output, fx, engines, music, percussion, ui, noise, wind, motor, whine, thrust;
  let muted = false, paused = false, beat = 0, nextBeat = 0, driveMode = -1;
  const last = new Map();
  const tick = 60 / 106 / 2; // 106 BPM, eighth-note clock
  const pitch = n => 36.7081 * 2 ** (n / 12);
  const random = (a,b) => a + Math.random() * (b-a);
  const level = (param, target, tau=.06) => param.setTargetAtTime(target,ctx.currentTime,tau);
  function bus(destination, amplitude=1) {
    const node = ctx.createGain();
    node.gain.value = amplitude;
    node.connect(destination);
    return node;
  }
  function filter(type, freq, q=.7) {
    const f = ctx.createBiquadFilter();
    f.type=type; f.frequency.value=freq; f.Q.value=q;
    return f;
  }
  function loopNoise() {
    const src=ctx.createBufferSource();
    src.buffer=noise;
    src.loop=true;
    return src;
  }
  function engine(harmonics) {
    const oscillator=ctx.createOscillator(), gain=bus(engines,0);
    oscillator.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(harmonics.length),new Float32Array(harmonics)));
    oscillator.frequency.value=52;
    oscillator.connect(gain);
    oscillator.start();
    return (hz,volume,tau)=>{
      level(oscillator.frequency,hz,tau);
      level(gain.gain,volume,tau);
    };
  }
  function setVolume() {
    if(!output)return;
    const param=output.gain, t=ctx.currentTime;
    param.cancelScheduledValues(t);
    param.setValueAtTime(param.value,t);
    param.linearRampToValueAtTime(muted||paused?0:.49,t+.032);
  }
  function unlock() {
    if(!ctx) {
      const Audio=window.AudioContext || window.webkitAudioContext;
      if(!Audio)return;
      try { ctx=new Audio({latencyHint:'interactive'}); } catch { return; }
      output=bus(ctx.destination,0);
      const compressor=ctx.createDynamicsCompressor();
      compressor.threshold.value=-12;
      compressor.knee.value=8;
      compressor.ratio.value=8;
      compressor.attack.value=.003;
      compressor.release.value=.21;
      compressor.connect(output);
      const mix=filter('highpass',30);
      mix.connect(compressor);
      fx=bus(mix,.82);
      ui=bus(mix,.8);
      engines=bus(mix,.85);
      music=bus(mix,.68);
      percussion=bus(music,0);
      // Damped, short stereo echoes give the music and notifications space.
      const delay=ctx.createDelay(1);
      delay.delayTime.value=tick*1.5;
      const damp=filter('lowpass',1950);
      const pan=ctx.createStereoPanner();
      pan.pan.value=.43;
      music.connect(delay);
      ui.connect(delay);
      delay.connect(damp);
      damp.connect(bus(delay,.29));
      damp.connect(pan);
      pan.connect(bus(mix,.22));
      noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
      const data=noise.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=random(-1,1);
      const air=loopNoise(), duct=filter('bandpass',450,.8), gust=bus(engines,0);
      air.connect(duct);
      duct.connect(gust);
      air.start();
      wind=(cutoff,amount)=>{
        level(duct.frequency,cutoff,.24);
        level(gust.gain,amount,.22);
      };
      motor=engine([0,.73,.32,.61,.15,.44,.02,.15,0,.07]);
      whine=engine([0,.9,.24,0,.08]);
      thrust=engine([0,1,.35,.04,.08,.13]);
      setVolume();
    }
    if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{});
  }
  function mute(value) {
    muted=!!value;
    setVolume();
  }

  // One-shot voices are entirely scheduled on the audio clock. Every source stops.
  function voice(source,end,busNode,t,duration,volume,attack,pan) {
    const gain=ctx.createGain();
    if(source!==end)source.connect(end);
    end.connect(gain);
    if(pan) {
      const panner=ctx.createStereoPanner();
      panner.pan.value=pan;
      gain.connect(panner);
      panner.connect(busNode);
    } else gain.connect(busNode);
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(volume,t+attack);
    gain.gain.exponentialRampToValueAtTime(.00005,t+duration);
    if(source.buffer)source.start(t,random(0,2.7));
    else source.start(t);
    source.stop(t+duration+.005);
  }
  function tone(t,from,to,duration,volume,type='sine',attack=.005,dest=fx,pan=0){
    const osc=ctx.createOscillator();
    osc.type=type;
    osc.frequency.setValueAtTime(from,t);
    osc.frequency.exponentialRampToValueAtTime(to,t+duration*.87);
    voice(osc,osc,dest,t,duration,volume,attack,pan);
  }
  function sweep(t,from,to,duration,volume,q=.8,attack=.005,dest=fx,pan=0){
    const f=filter('bandpass',from,q);
    f.frequency.setValueAtTime(from,t);
    f.frequency.exponentialRampToValueAtTime(to,t+duration*.89);
    voice(loopNoise(),f,dest,t,duration,volume,attack,pan);
  }
  function impact(t,amount,pan=0){
    const k=random(.87,1.1);
    tone(t,143*k,31,.56,.4*amount,'sine',.007,fx,pan);
    sweep(t,970*k,220,.52,.49*amount,.68,.004,fx,pan);
    tone(t+.027,372*k,198*k,.17,.083*amount,'triangle',.002,fx,pan);
  }
  function duck(t,hold) {
    const g=music.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value,t);
    g.linearRampToValueAtTime(.29,t+.03);
    g.setTargetAtTime(.68,t+hold,.29);
  }
  function event(name) {
    if(!ctx||muted||paused)return;
    const t=ctx.currentTime+.008;
    // Prevent overlapping debris and simultaneous damage from stacking indefinitely.
    const gap=({boom:.12,hit:.17,step:.18,charge:.53,shoot:.075})[name]??.06;
    if(t-(last.get(name)??-10)<gap)return;
    last.set(name,t);
    const k=random(.89,1.11), pan=random(-.19,.19);
    switch(name) {
      case 'morph':
        duck(t,1.22);
        sweep(t,130,1400,1.48,.21,1.45,.76);
        tone(t,44,145,1.51,.123,'triangle',.73);
        [.01,.29,.53,.9,1.12].forEach((d,i)=>{
          const side=(i%2?.47:-.47), f=[215,340,240,385,188][i];
          sweep(t+d,f,2400,.31,.34,3.4,.09,fx,side);
          tone(t+d,f*1.3,f*.47,.24,.068,'triangle',.039,fx,side);
          impact(t+d+.12,.43,side);
        });
        impact(t+1.39,1.05);
        sweep(t+1.42,6100,630,.39,.18);
        break;
      case 'land': impact(t,.97);sweep(t,340,85,1.1,.68);break;
      case 'step': impact(t,.49,pan);break;
      case 'shoot':
        tone(t,336*k,72*k,.113,.128,'triangle',.003,fx,pan);
        sweep(t,1770*k,643,.105,.21,1.95,.003,fx,pan);
        tone(t,110,46,.165,.108);
        break;
      case 'blast':
        duck(t,.38);
        impact(t,1);
        tone(t,260,39,.72,.22,'triangle',.012);
        sweep(t,2760,82,1.3,.64,1.6,.026);
        sweep(t+.082,195,55,1.7,1.2);
        break;
      case 'hit':
        sweep(t,2910,230,.43,.29);
        tone(t,185,74,.34,.21,'triangle');
        tone(t+.05,121,42,.32,.2);
        break;
      case 'charge':
        sweep(t,340,2100,1.6,.17,1.4,1.27);
        tone(t,92,278,1.58,.077,'triangle',1.28);
        tone(t,94,291,1.59,.069,'triangle',1.24);
        for(const d of [0,.47,.83,1.09,1.29])tone(t+d,505,408,.22,.048);
        break;
      case 'boom':
        sweep(t,1480*k,165,.68,.43,.8,.007,fx,pan);
        sweep(t+.015,240*k,65,1.68,1.29,.58,.037,fx,pan);
        tone(t,114*k,32,.91,.33);
        break;
      case 'gate':
      case 'win':
      case 'lose': {
        const notes=name==='win'?[24,31,36,39,43,48]:name==='lose'?[24,19,15,12]:[31,38,43];
        const gap=name==='gate'?.082:.176;
        notes.forEach((n,i)=>{
          const hz=pitch(n);
          tone(t+i*gap,hz,hz,1.38,.127,'sine',.017,ui,(i%2?.25:-.25));
          tone(t+i*gap,hz*2.004,hz*2,.86,.036,'sine',.019,ui);
        });
        break;
      }
      case 'ui': tone(t,586,719,.108,.063,'sine',.009,ui);break;
    }
  }

  // Two synchronized layers. The drums and bass ostinato fade in during combat.
  function score(t,step) {
    const n=step%8, bar=Math.floor(step/8)%8;
    const root=[0,0,-4,-4,-2,-2,3,-5][bar];
    const third=bar===0||bar===1||bar===7?3:4;
    if(!n) {
      const notes=[12,19,24+third,31];
      notes.forEach((v,i)=>{
        const freq=pitch(root+v);
        const side=i%2?-.4:.4;
        tone(t,freq,freq,4.26,.061,'triangle',.57,music,side);
        tone(t,freq*1.006,freq*.999,4.04,.043,'sine',.74,music,-side);
      });
    }
    if(n===0||n===3||n===6) {
      const f=pitch(root+(n===3?19:12));
      tone(t,f,f,.65,.19,'triangle',.014,percussion);
      tone(t,119,42,.52,.26,'sine',.008,percussion);
    }
    if(n===4) {
      tone(t,197,103,.32,.11,'triangle',.006,percussion);
      sweep(t,1430,624,.4,.26,1,.014,percussion);
    }
    if(n%2)sweep(t,4600,2300,.14,.052,1.8,.008,percussion,.22);
    if(n===1||n===6) {
      const f=pitch(root+(n===1?31:bar%2?36:24+third));
      tone(t,f,f,.92,.04,'sine',.013,music,n===1?-.46:.46);
    }
  }
  function update({form=0,speed=0,boost=false,combat=false,paused:stop=false}={}) {
    if(paused!==stop){paused=stop;setVolume();}
    if(!ctx||paused||muted||ctx.state!=='running')return;
    const t=ctx.currentTime, v=Math.abs(speed);
    if(nextBeat<t)nextBeat=t+.013;
    while(nextBeat<t+.205) {
      score(nextBeat,beat++);
      nextBeat+=tick;
    }
    level(percussion.gain,combat?.94:.03,.42);
    const n=Math.min(1,v/[110,42,160][form]), extra=boost?1:0;
    const tau=driveMode===form?.092:.32;
    driveMode=form;
    if(form===0) {
      const gear=Math.min(4,Math.floor(v/21));
      const rev=39+gear*12+(v-gear*21)*2.87+extra*8;
      motor(rev,.064+n*.068,tau);
      whine(rev*2.017,.015+.024*n,tau);
      thrust(52+n*43,.029+extra*.08,tau);
    } else if(form===1) {
      motor(36+n*13,.023+.024*n,tau);
      whine(120+n*93,.009+.012*n,tau);
      thrust(51+n*26,.018+extra*.04,tau);
    } else {
      motor(58+n*41,.047+n*.039,tau);
      whine(218+n*174,.016+.009*n,tau);
      thrust(40+n*33,.064+extra*.058,tau);
    }
    wind(330+980*n+410*extra,.021+.133*n+extra*.039+(form===2?.08:0));
  }
  return {unlock,mute,event,update};
}
