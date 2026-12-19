// With no arguments, replay our Blender reel. An optional local directory
// adds real camera regressions. See README for source files and protocol.
import {chromium} from 'playwright'
import {build} from 'esbuild'
import {createServer} from 'node:http'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'

const samples=process.argv[2]
const cases=[]
for(const crop of [1,0])for(const step of [1,2,4])
  cases.push({file:'Kai.mp4',fps:30/step,crop,expected:'LR'})
if(samples){
  for(const file of ['jab_left.mp4','straight_right.mp4','hook_left.mp4','hook_right.mp4']){
    for(const crop of [0,1])for(const fps of [30,15])
      cases.push({file,fps,crop,hold:true,expected:file.includes('left')?'L':'R'})
  }
  for(const fps of [30,15])for(const crop of [0,1])
    cases.push({file:'video.mp4',fps,crop,expected:'RLRLRLRLR'})
  for(const file of ['orthodoxblock.gif','southpawblock.gif'])
    for(const crop of [0,1,2,3])cases.push({file,crop,fps:33,expected:''})
}

const bundle=await build({stdin:{contents:`import {detector} from './src/vision.js'
import {Motion} from './src/motion.js'
import {watchVideo} from './src/flow.js'
window.detect=async({file,crop,fps,hold})=>{
  const landmarker=await detector(),tracker=new Motion(),frames=[]
  const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
  ctx.canvas.width=640;ctx.canvas.height=480
  const flow=watchVideo(ctx.canvas)
  const blob=await (await fetch('/input')).blob()
  const kai=file==='Kai.mp4'
  const gif=file.endsWith('.gif')
  let video,decoder,count
  if(gif){
    decoder=new ImageDecoder({data:await blob.arrayBuffer(),type:'image/gif'})
    await decoder.tracks.ready
    count=decoder.tracks.selectedTrack.frameCount
  }else{
    video=document.createElement('video')
    video.src=URL.createObjectURL(blob);video.muted=true
    await new Promise((ok,no)=>{video.onloadeddata=ok;video.onerror=no})
    count=kai?Math.ceil(68*fps/30):Math.round(video.duration*fps)
  }
  for(let n=hold?-fps:0;n<count;n++){
    const i=kai?1+n*30/fps:n
    const t=kai?i*34:1000*n/fps+(hold?1000:0)
    if(gif){
      const {image}=await decoder.decode({frameIndex:n})
      const w=image.displayWidth/4,h=image.displayHeight,dw=w*480/h
      ctx.drawImage(image,crop*w,0,w,h,(640-dw)/2,0,dw,480)
      image.close()
    }else{
      const time=kai?(i-.5)/30:(Math.max(n,0)+.5)/fps
      await new Promise(resolve=>{video.onseeked=resolve;video.currentTime=time})
      if(kai){
        if(crop)ctx.drawImage(video,112,24,640,480,0,0,640,480)
        else ctx.drawImage(video,80,0,480,480)
      }else{
        const w=video.videoWidth,h=video.videoHeight
        const scale=crop?(hold?850/h:Math.max(640/w,480/h)):Math.min(640/w,480/h)
        ctx.drawImage(video,(640-w*scale)/2,crop&&hold?0:(480-h*scale)/2,w*scale,h*scale)
      }
    }
    const res=landmarker.detectForVideo(ctx.canvas,t)
    const p=res.landmarks[0],world=res.worldLandmarks[0]
    let pixel
    const r=tracker.sample(p,640/480,t,world,(...a)=>{
      const f=flow(...a)
      pixel=f&&{activity:[...f],away:f.away,rise:f.rise}
      return f
    })
    frames.push({i,t,p,world,pixel,seen:r.seen,guard:r.guard,punch:r.punch})
  }
  return frames
}`,resolveDir:process.cwd()},bundle:true,write:false})
let input
const server=createServer((req,res)=>{
  const path=req.url.slice(1)
  if(!path)return res.end('<script src="/entry.js"></script>')
  if(path==='entry.js')return res.end(bundle.outputFiles[0].contents)
  if(path==='assets/vision.wasm')res.setHeader('Content-Type','application/wasm')
  if(path==='input'){
    res.setHeader('Content-Type',input.endsWith('.gif')?'image/gif':'video/mp4')
    return res.end(readFileSync(input))
  }
  if(['/assets/vision.js','/assets/vision.wasm','/assets/pose.task'].includes(req.url))return res.end(readFileSync(path))
  res.end()
})
server.listen(0,'127.0.0.1')
const browser=await chromium.launch({channel:'chrome'})
try{
  const page=await browser.newPage()
  const errors=[]
  for(const trial of cases){
    const {file,fps,crop,expected,hold}=trial
    const kai=file==='Kai.mp4'
    input=join(kai?'model':samples,file)
    await page.goto('http://127.0.0.1:'+server.address().port)
    const result=await page.evaluate(data=>window.detect(data),trial)
    if(kai&&process.env.RECORD)writeFileSync('/tmp/kai-'+crop+30/fps+'.json',JSON.stringify(result))
    const hits=result.filter(r=>r.punch)
    const actual=hits.map(r=>r.punch===-1?'L':'R').join('')
    const name=[file,'crop',crop,fps+'fps'].join(' ')
    console.log(name,actual||'-',hits.map(h=>h.i).join(' '))
    if(actual!==expected||!result.some(r=>r.seen)||hold&&hits.some(h=>h.i<0)||kai&&!result.some(r=>r.guard))
      errors.push({name,expected,actual})
  }
  assert.deepEqual(errors,[])
  console.log(cases.length+' replay cases passed')
}finally{await browser.close();server.close()}
