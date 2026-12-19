const tracks=[
 ['破晓冲刺','日系电音',120,[50,46,53,48],[0,7,12,15,14,12,7,10,12,15,19,17,15,12,10,7]],
 ['夜航模式','低保真嘻哈',90,[48,45,41,43],[12,16,19,14,9,7,4,2,4,7,11,9,7,5,4,2]],
 ['超越音速','合成器摇滚',132,[45,41,48,43],[0,12,7,12,15,14,12,7,10,12,19,17,14,15,12,10]]
]
let ac,bus,master,noise,music=false,loopId,epoch,step,duck=0
function sound(){
 try{
  if(!ac){
   ac=new (window.AudioContext||window.webkitAudioContext)()
   master=ac.createDynamicsCompressor();master.connect(ac.destination)
   bus=ac.createGain();bus.connect(master)
   noise=ac.createBuffer(1,ac.sampleRate*.25,ac.sampleRate)
   let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  }
  if(ac.state!=='running')ac.resume().catch(()=>{})
  return true
 }catch{notify('当前浏览器无法播放声音');return false}
}
function tone(time,freq,dur,vol,type='sine',end=null,out=bus,attack=.009){
 const osc=ac.createOscillator(),g=ac.createGain()
 osc.type=type;osc.frequency.setValueAtTime(freq,time)
 if(end)osc.frequency.exponentialRampToValueAtTime(end,time+dur*.65)
 g.gain.setValueAtTime(.0001,time);g.gain.linearRampToValueAtTime(vol,time+attack)
 g.gain.exponentialRampToValueAtTime(.0001,time+dur)
 osc.connect(g);g.connect(out);osc.start(time);osc.stop(time+dur+.02)
}
function drum(t,snare){
 const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain()
 s.buffer=noise;f.type='highpass';f.frequency.value=snare?1500:7500
 g.gain.setValueAtTime(snare?.19:.053,t);g.gain.exponentialRampToValueAtTime(.0001,t+(snare?.19:.065))
 s.connect(f);f.connect(g);g.connect(bus);s.start(t)
 if(snare)tone(t,207,.14,.14,'triangle',135)
}
const hz=n=>440*2**((n-69)/12)
function volume(){
 if(bus)bus.gain.setTargetAtTime(music?state.vol/100*(duck>performance.now()?.18:.73):0,ac.currentTime,.04)
}
function scheduler(){
 volume()
 const i=state.song,[,,bpm,roots,mel]=tracks[i],dt=30/bpm
 if(ac.currentTime-epoch-step*dt>.3)step=Math.ceil((ac.currentTime-epoch)/dt)
 while(epoch+step*dt<ac.currentTime+.13){
  const t=epoch+step*dt,j=step%8,bar=Math.floor(step/8),base=roots[bar%4]
  if([0,4,i===1?5:3].includes(j)||i!==1&&j%2===0)tone(t,154,.29,.55,'sine',38)
  if(j===2||j===6)drum(t,true)
  drum(t+(j%2&&i===1?.035:0),false)
  if(j%2===0||j===7)tone(t+.025,hz(base-12+(j===7?7:0)),dt*2,.24,'triangle')
  if(!j)for(const interval of [0,7,12])tone(t,hz(base+interval),dt*10,.079,'sine',null,bus,.11)
  const note=hz(roots[0]+mel[(step+(bar%8>=4?5:0))%16]+(bar%8>=6?12:0))
  if((i===1?j%2===0:j!==3)&&j!==7){
   tone(t+.01,note,dt*2.5,.133,'triangle')
   tone(t+.01,note*2.005,dt*1.8,.04,'sine')
   tone(t+dt*.75,note,dt*1.6,.038)
  }
  step++
 }
}
function stopMusic(){
 music=false;clearInterval(loopId);volume();updatePlayer()
}
function playMusic(){
 if(!sound())return
 clearInterval(loopId)
 if(bus){bus.gain.setTargetAtTime(0,ac.currentTime,.02);bus=ac.createGain();bus.gain.value=0;bus.connect(master)}
 epoch=ac.currentTime+.065;step=0;music=true;scheduler();loopId=setInterval(scheduler,45);updatePlayer()
}
function ding(win=false){
 if(!ac||!state.fx)return
 ;(win?[523,659,784,1046]:[784]).forEach((f,i)=>tone(ac.currentTime+i*.112,f,win?.55:.19,.16,'sine',null,master))
}
function quiet(){
 if(window.PullUpNative)PullUpNative.say("")
 if('speechSynthesis' in window)speechSynthesis.cancel()
 duck=0
}
function say(msg){
 if(state.voice&&window.PullUpNative){duck=performance.now()+msg.length*220+450;PullUpNative.say(msg);return}
 if(!state.voice||!('speechSynthesis' in window))return
 quiet()
 let u=new SpeechSynthesisUtterance(msg)
 u.lang='zh-CN';u.rate=1.06
 let v=speechSynthesis.getVoices().find(v=>/^zh[-_]CN/i.test(v.lang)&&v.localService)
 if(v)u.voice=v
 duck=performance.now()+Math.min(5300,msg.length*240+550)
 volume();speechSynthesis.speak(u)
}
