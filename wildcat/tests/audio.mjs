import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
const {outputFiles}=await build({stdin:{contents:`
  import {makeAudio} from './src/audio.js'
  import {initialFlight,step} from './src/flight.js'
  const frames=32*24000
  const actx=new OfflineAudioContext(2,frames,24000)
  window.AudioContext=class {constructor(){return actx}}
  const ui={page:'play',view:0,volume:.78}
  let audio=makeAudio(),s=initialFlight(),idx=0
  const start=performance.now()
  audio.unlock();audio.click();console.log('init',performance.now()-start)
  const before=()=>{
    if(ui.page==="play")for(let i=0;i<8;i++){
      step(s,{throttle:1,pitch:0,roll:0,rudder:0,fire:true,follow:true},1/120,[])
      while(s.events.length)audio.handle(s.events.shift(),s)
    }
    if(idx===150)ui.view=1
    if(idx===260)ui.view=0
    if(idx===340)for(const type of ['gear','takeoff','incoming','radio','beep'])audio.handle({type,hit:false},s)
    if(idx===360)audio.handle({type:'incoming',hit:true},s)
    if(idx===370)audio.handle({type:'splash'},s)
    if(idx===390)audio.handle({type:'land'},s)
    if(idx===400)audio.handle({type:'crash',water:true},s)
    if(idx===420)ui.page='results'
    if(idx===455)ui.page='pause'
    if(idx===470)ui.volume=0
    audio.update(s,ui,1/15)
    idx++
  }
  window.samples=async()=>{
    before()
    for(let i=1;i<32*15;i++){
      actx.suspend(i/15).then(()=>{before();actx.resume()})
    }
    const rendered=await actx.startRendering()
    const left=rendered.getChannelData(0),right=rendered.getChannelData(1)
    const toB64=(f)=>{
      const arr=new Uint8Array(f.buffer)
      const sums=[]
      for(let i=0;i<arr.length;i+=16384)sums.push(String.fromCharCode(...arr.subarray(i,i+16384)))
      return btoa(sums.join(''))
    }
    let peak=0
    const stereo=new Float32Array(frames*2)
    for(let i=0;i<frames;i++){stereo[i*2]=left[i];stereo[i*2+1]=right[i];peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]))}
    console.log('peak',peak)
    return toB64(stereo)
  }
`,resolveDir:process.cwd()},bundle:true,write:false})
const b=await chromium.launch({channel:'msedge'})
try{
const p=await b.newPage()
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>console.log(m.text()))
await p.setContent('<body></body>')
await p.addScriptTag({content:outputFiles[0].text})
const raw=await p.evaluate(()=>window.samples())
if(errors.length)throw new Error(errors.join('\n'))
writeFileSync('tests/audio.raw',Buffer.from(raw,'base64'))
}finally{await b.close()}
