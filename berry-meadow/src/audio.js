import {S} from './store.js'
let ctx,step=0
export function soundInit(){
 if(!window.AudioContext)return
 if(!ctx)ctx=new AudioContext()
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
}
function note(f,delay=0,d=.22,vol=.055,wave='sine'){
 if(!ctx||document.hidden)return
 const t=ctx.currentTime+delay,osc=ctx.createOscillator(),gain=ctx.createGain()
 osc.type=wave;osc.frequency.value=f
 gain.gain.setValueAtTime(.00001,t);gain.gain.exponentialRampToValueAtTime(vol,t+.018)
 gain.gain.exponentialRampToValueAtTime(.00001,t+d)
 osc.connect(gain).connect(ctx.destination);osc.start(t);osc.stop(t+d+.02)
}
const sounds={tap:[622],jump:[392,660],coin:[880,1318],win:[523,659,784,1046],water:[831,1109,932],bad:[294,247],pet:[659,880,784]}
export function sfx(k='tap'){
 if(S.sound)(sounds[k]||sounds.tap).forEach((v,i)=>note(v,i*.079,k==='tap'?.115:.328))
}
const song=[76,79,81,0,79,76,74,0,72,74,76,79,74,0,0,0,69,72,76,0,74,72,69,67,69,0,72,74,67,0,0,0,76,79,81,84,83,0,79,0,81,79,76,74,76,0,0,0,72,74,76,0,69,0,74,71,72,0,0,0,0,0,0,0]
const hz=m=>440*2**((m-69)/12)
setInterval(()=>{
 if(!ctx||!S.music||document.hidden)return
 let m=song[step%64]
 if(m)note(hz(m),0,.736,.026)
 if(step%2===0)note(hz([48,43,53,48,45,40,41,43,48,43,45,40,41,43,48,55][Math.floor(step/4)%16]+(step%4?7:0)),0,1.214,.029,'triangle')
 step++
},265)
