// Original procedural synth score and spatially panned combat sounds.
export function soundtrack(config) {
  let ac, master, synth, noise, filter, step=0, tick=0, playing=false, intensity=0
  function init() {
    if (!window.AudioContext) return
    if (ac) { if(ac.state==='suspended') ac.resume().catch(()=>{}); return }
    ac=new AudioContext()
    const limiter=ac.createDynamicsCompressor()
    limiter.threshold.value=-14
    limiter.ratio.value=6
    limiter.connect(ac.destination)
    master=ac.createGain();master.connect(limiter)
    synth=ac.createGain();synth.connect(master)
    filter=ac.createBiquadFilter();filter.frequency.value=470;filter.connect(synth)
    noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate)
    const a=noise.getChannelData(0)
    for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
    volume()
    setInterval(schedule,45)
  }
  function volume(){
    if (!ac) return
    master.gain.setTargetAtTime(config.muted?0:config.volume*.008,ac.currentTime,.03)
    synth.gain.setTargetAtTime(config.music*(playing?.007:.0028),ac.currentTime,.07)
  }
  function setMusic(active,level=0){playing=active;intensity=level;volume()}
  function play(type,hz,end,dur,level,delay=0,output=master,pan=0,attack=.003) {
    if(!ac || config.muted)return
    const t=ac.currentTime+delay
    const gain=ac.createGain()
    let src, node, freq
    if(type==='noise'||type==='high'){
      src=ac.createBufferSource();src.buffer=noise;src.loop=true
      node=ac.createBiquadFilter();node.type=type==='noise'?'lowpass':'highpass';freq=node.frequency;src.connect(node)
    } else {
      src=ac.createOscillator();node=src;src.type=type;freq=src.frequency
    }
    freq.setValueAtTime(hz,t);freq.exponentialRampToValueAtTime(end,t+dur)
    gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(level,t+attack)
    gain.gain.exponentialRampToValueAtTime(.0001,t+dur)
    node.connect(gain)
    if(pan && ac.createStereoPanner) {
      const p=ac.createStereoPanner();p.pan.value=Math.min(1,Math.max(-1,pan));gain.connect(p);p.connect(output)
    }else gain.connect(output)
    src.start(t);src.stop(t+dur+.01)
  }
  function schedule(){
    if(!ac || ac.state!=='running')return
    if(tick<ac.currentTime)tick=ac.currentTime
    const beat=playing?60/(intensity?142:124)/4:.165
    while(tick<ac.currentTime+.12) {
      const i=step%16,d=tick-ac.currentTime,
        root=[55,55,43.654,49][Math.floor(step/32)%4]
      if(i===0) {
        for(const n of [2,3,4.01])play('triangle',n*root,n*root,beat*31,.06,d,synth,.45*(n-3),beat*5)
        play('high',6000,4300,beat*16,.01,d,synth,0,beat*5)
      }
      if(playing){
        if(i%4===0||(intensity&&i===10))play('sine',154,31,.34,.49,d,synth)
        if(i%4===2||intensity)play('high',6700,9200,.09,.035,d,synth,.25)
        if(i===4||i===12){play('noise',2700,730,.22,.11,d,synth,-.24);play('sine',250,100,.14,.08,d,synth)}
        if([0,2,3,6,7,8,10,11,14].includes(i)) {
          const f=root*((i===6||i===11)?2:1)
          play('sawtooth',f,f,.28,.15,d,filter)
          play('triangle',f,f,.26,.17,d,synth)
        }
      }
      if([2,6,9,14].includes(i)){
        const f=root*[8,6,12,6,9,8,6,4][Math.floor(step/4)%8]
        play('sine',f,f,.56,.045,d,synth,.4)
        play('sine',f,f,.6,.018,d+beat*3,synth,-.5)
      }
      tick+=beat;step++
    }
  }
  function fx(k,pan=0){
    if(!ac||config.muted)return
    const p=(...args)=>play(...args)
    switch(k){
      case 'hover':p('sine',660,930,.067,.047);break
      case 'menu':p('sine',490,770,.095,.13);p('sine',1040,1100,.17,.07,.06);break
      case 'launch':p('noise',320,4700,.68,.26);p('sawtooth',182,34,.8,.19);p('sine',110,28,1.5,.5,.03);break
      case 'gun':p('noise',8500,470,.165,.3);p('sawtooth',270,38,.105,.127);p('sine',181,54,.185,.36);p('triangle',1750,320,.112,.12);break
      case 'enemy':p('sawtooth',610,55,.33,.09,0,master,pan);p('sine',270,71,.41,.13,0,master,pan);break
      case 'crit':p('sine',1520,1150,.09,.115);p('sine',2330,2350,.08,.07,.03);break
      case 'hit':p('high',1300,3600,.065,.095);break
      case 'hurt':p('noise',1700,280,.26,.28);p('triangle',147,60,.46,.27);break
      case 'glass':for(let i=0;i<8;i++)p('sine',1900+i*530,1820+i*500,.32,.047,Math.random()*.16,master,pan);break
      case 'smash':p('noise',4200,160,.49,.38,0,master,pan);p('sine',162,36,.45,.53);break
      case 'boom':p('noise',4700,80,1.1,.61,0,master,pan);p('sine',120,25,.93,.69);p('sawtooth',92,24,.56,.15);break
      case 'dash':p('noise',5700,430,.53,.32);p('triangle',165,590,.24,.12);break
      case 'jump':p('noise',850,3100,.39,.17);p('sine',101,290,.25,.1);break
      case 'land':p('noise',820,140,.21,.21);p('sine',90,43,.16,.17);break
      case 'reload':p('high',2000,5200,.2,.11);p('noise',2700,5400,.18,.2,.6);p('sine',710,1240,.11,.05,.67);break
      case 'power':p('sine',81,520,1,.19);p('sine',143,880,1.2,.114);p('noise',2000,100,1.3,.32);break
      case 'warning':for(let i=0;i<3;i++)p('square',371,369,.22,.046,i*.29);break
      case 'win':case 'lost':(k==='win'?[220,330,440,554,660,880]:[330,277,220,164,110]).forEach((f,i)=>p('triangle',f,f,1.3,.25,i*.16));break
    }
  }
  return {init,volume,fx,setMusic}
}
