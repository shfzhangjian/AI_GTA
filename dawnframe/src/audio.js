let ac,master,music,fx,noise,step=0,beat=0,scene='menu',prefs
const notes=[0,7,12,15,14,12,7,3,0,7,10,14,17,14,10,7]
const roots=[38,34,41,36,38,34,36,33]
const hz=n=>440*2**((n-69)/12)
function tone(bus,type,from,to,duration,strength,delay=0,attack=.004){
  if(!ac)return
  let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
  o.type=type;o.frequency.setValueAtTime(from,t)
  o.frequency.exponentialRampToValueAtTime(to,t+duration)
  g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(strength,t+attack);g.gain.exponentialRampToValueAtTime(.00001,t+duration)
  o.connect(g);g.connect(bus);o.start(t);o.stop(t+duration+.02)
}
function burst(bus,freq,end,duration,strength,delay=0){
  let o=ac.createBufferSource(),filter=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+delay
  o.buffer=noise;filter.type='lowpass';filter.frequency.setValueAtTime(freq,t);filter.frequency.exponentialRampToValueAtTime(end,t+duration)
  g.gain.setValueAtTime(strength,t);g.gain.exponentialRampToValueAtTime(.00001,t+duration)
  o.connect(filter);filter.connect(g);g.connect(bus);o.start(t);o.stop(t+duration+.01)
}
function score(){
  if(!ac||!prefs.music||document.hidden||ac.state!=='running')return
  const now=ac.currentTime
  if(beat<now) beat=now+.02
  while(beat<now+.13){
    const s=step%16, b=roots[(step>>4)%roots.length], wait=beat-now, play=scene==='fight',boss=scene==='boss'
    const rhythm=boss||play
    const len=boss?.112:play?.128:.172
    const ring=(type,n,d,v,offset=0)=>tone(music,type,hz(n),hz(n),d,v,wait+offset,.012)
    if(s%4===0||rhythm&&s%4===3)ring('triangle',b+(s%4?12:0),len*4,.115)
    if(s===0){
      for(let k of [12,19,26])tone(music,'sine',hz(b+k),hz(b+k),len*22,.038,wait,.28)
    }
    if(s%2===0||rhythm){
      let n=b+12+notes[(step+(step>>5)*4)%16]
      ring(rhythm?'triangle':'sine',n,len*3,.05)
      if(s%4===2) ring('sine',n+12,len*4,.024,len*1.5)
    }
    if(s%4===0&&(rhythm||s%8===0))tone(music,'sine',145,38,.28,.24,wait)
    if(s%8===4)burst(music,3200,460,.24,rhythm?.09:.035,wait)
    if(s%2&&rhythm)burst(music,7800,3500,.092,.025,wait)
    beat+=len;step++
  }
}
export function audioInit(config){
  prefs=config
  if(!ac)try{
    ac=new (window.AudioContext||window.webkitAudioContext)()
    noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate)
    const a=noise.getChannelData(0)
    for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
    master=ac.createDynamicsCompressor();master.connect(ac.destination)
    music=ac.createGain();fx=ac.createGain();music.connect(master);fx.connect(master)
    setInterval(score,60)
  }catch{return}
  if(ac.state==='suspended')ac.resume().catch(()=>{})
  music.gain.setTargetAtTime(config.music?.45:0,ac.currentTime,.03)
  fx.gain.setTargetAtTime(config.sound?.72:0,ac.currentTime,.02)
}
export function soundtrack(mode){scene=mode}
export function sound(id){
  if(!ac||!prefs?.sound)return
  const blip=(...args)=>tone(fx,...args), air=(...args)=>burst(fx,...args)
  switch(id){
    case 'over': blip('sine',630,870,.055,.044);break
    case 'click': blip('triangle',640,440,.11,.16);blip('sine',900,1100,.1,.09,.06);break
    case 'shot': blip('triangle',520,64,.13,.24);air(5300,600,.09,.18);blip('sine',142,48,.12,.26);break
    case 'enemy': blip('triangle',285,110,.19,.12);break
    case 'hit':blip('square',380,145,.07,.05);air(6900,700,.12,.13);break
    case 'hurt':air(1100,90,.4,.8);blip('sawtooth',150,37,.25,.18);break
    case 'boom':air(2400,120,.86,.71);blip('sine',90,27,.64,.6);break
    case 'pulse':blip('sine',70,440,.35,.3);blip('triangle',370,36,.76,.48,.12);air(3200,100,.99,.65,.14);break
    case 'dash':blip('triangle',85,380,.35,.16);air(1700,490,.46,.45);break
    case 'morph':
      for(let i=0;i<5;i++){blip('sawtooth',135+i*43,74+i*25,.16,.08,.085*i);air(3000,240,.19,.44,.085*i)}
      blip('sine',96,46,.4,.46,.39);blip('triangle',520,1040,.34,.15,.41);break
    case 'gate': case 'heal':
      ;[74,81,86].forEach((n,i)=>blip('sine',hz(n),hz(n),.34,.2,.073*i));break
    case 'warn': blip('sine',550,540,.25,.25);blip('sine',550,540,.25,.2,.26);break
    case 'win':case 'lose':case 'start':
      ;(id==='win'?[62,66,69,74,78,81]:id==='lose'?[62,60,58,53]:[57,64,69]).forEach((n,i)=>{
        blip('triangle',hz(n),hz(n),.87,.26,.125*i);blip('sine',hz(n+12),hz(n+12),.6,.09,.125*i)
      });break
  }
}

// The motor and the rotor respond to throttle, including during a transformation.
let engine
export function mechanical(car,heli,speed,boost){
  if(!ac)return
  const now=ac.currentTime
  if(!engine){
    const rotor=ac.createOscillator(),motor=ac.createOscillator(),throb=ac.createOscillator()
    const rg=ac.createGain(),mg=ac.createGain(),mod=ac.createGain()
    rotor.type='triangle';motor.type='triangle';throb.type='sine'
    rg.gain.value=mg.gain.value=mod.gain.value=0
    throb.connect(mod);mod.connect(rg.gain)
    rotor.connect(rg);motor.connect(mg);rg.connect(fx);mg.connect(fx)
    rotor.start();motor.start();throb.start()
    engine={rotor,motor,throb,rg,mg,mod}
  }
  const {rotor,motor,throb,rg,mg,mod}=engine
  const v=Math.min(1,speed/26)
  rotor.frequency.setTargetAtTime(59+v*30+boost*22,now,.11)
  throb.frequency.setTargetAtTime(8+heli*4+v*3.8,now,.12)
  rg.gain.setTargetAtTime(.095*heli,now,.082)
  mod.gain.setTargetAtTime(.087*heli,now,.08)
  motor.frequency.setTargetAtTime(44+v*93+boost*43,now,.095)
  mg.gain.setTargetAtTime(car*(.035+.07*v),now,.08)
}
