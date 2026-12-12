export function sound(){
 let ac,out,engine,filter,wind,tire,wgain,tgain,rainGain,osc=[],enabled=true,loud=false,prev=0,last=0,lastElectric
 function init(){
  try{
   if(ac){ac.resume().catch(()=>{});return}
   ac=new (window.AudioContext||window.webkitAudioContext)()
   out=ac.createGain();out.gain.value=0;out.connect(ac.destination)
   engine=ac.createGain();engine.gain.value=0
   filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=420;filter.Q.value=.8
   filter.connect(engine);engine.connect(out)
   for(let [ratio,volume,type] of [[.5,.23,'triangle'],[1,.31,'sawtooth'],[1.006,.18,'triangle'],[2,.125,'square'],[3.02,.08,'sine'],[4,.16,'triangle'],[6,.064,'sine']]){
    let o=ac.createOscillator(),g=ac.createGain();g.gain.value=volume;o.type=type;o.connect(g);g.connect(filter);o.start();osc.push([o,ratio,g,volume])
   }
   let noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=noise.getChannelData(0)
   for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
   function stream(freq,q){
    let v=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter()
    v.buffer=noise;v.loop=true;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;g.gain.value=0
    v.connect(f);f.connect(g);g.connect(out);v.start();return [f,g]
   }
   ;[wind,wgain]=stream(580,.56);[tire,tgain]=stream(1660,6)
   ;[,rainGain]=stream(1580,.53)
  }catch{}
 }
 function set(on,live){
  enabled=on;loud=live
  if(out)out.gain.setTargetAtTime(enabled&&loud?.63:0,ac.currentTime,.041)
 }
 function tone(freq,delay=.13,amp=.26,end=freq){
  if(!ac||!enabled||!out)return
  const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain()
  o.type=freq<95?'triangle':'sine';o.connect(g);g.connect(out);o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+delay)
  g.gain.setValueAtTime(amp,t);g.gain.exponentialRampToValueAtTime(.0001,t+delay)
  o.start(t);o.stop(t+delay)
 }
 function update(c){
  if(!ac||!enabled||!loud||!filter)return
  const t=ac.currentTime,v=Math.abs(c.v),load=c.gas*(c.shift>0?.16:1),electric=c.spec.electric
  const base=electric?52+v*6.7:(c.rpm+14*Math.sin(t*24))/30
  if(electric!==lastElectric){
   for(const [index,[,,gain,volume]] of osc.entries()){
    gain.gain.setTargetAtTime(electric?([.015,0,0,0,.15,.043,.024][index]):volume,t,.07)
   }
   lastElectric=electric
  }
  for(const [o,r] of osc)o.frequency.setTargetAtTime(base*r,t,.023)
  filter.frequency.setTargetAtTime(electric?base*4.15+load*200:base*(2.3+load*3.37)+170,t,.046)
  const engineGain=electric?Math.min(.40,.018+.17*load+.0033*v):.22+.32*load+.08*v/65
  engine.gain.setTargetAtTime(engineGain,t,.052)
  wgain.gain.setTargetAtTime(Math.min(.34,v*.004),t,.085)
  wind.frequency.setTargetAtTime(360+v*6,t,.094)
  tire.frequency.setTargetAtTime(1130+42*Math.sin(t*56)+c.skid*456,t,.022)
  tgain.gain.setTargetAtTime(c.skid*.43,t,.032)
  rainGain?.gain.setTargetAtTime(c.weather.rain*(1-c.track.shelter(c.s))*.18,t,.15)
  if(c.hit>prev+.04&&t-last>.23){tone(90,.38,.69,27);last=t}
  prev=c.hit
 }
 return {init,set,tone,update}
}
