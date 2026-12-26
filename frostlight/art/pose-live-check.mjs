// A generated frame from the Three.js rig is the entire camera source.
// No actual webcam is requested during testing.
import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
import assert from 'node:assert/strict'
const content={'.js':'text/javascript','.wasm':'application/wasm','.png':'image/png','.task':'application/octet-stream'}
const server=createServer(async(req,res)=>{
  if(req.url==='/'){res.setHeader('Content-Type','text/html');res.end('<title>QA</title><link rel="icon" href="data:,">');return}
  if(!/^\/pose\/[a-z\d._]+$/i.test(req.url)){res.writeHead(404).end();return}
  try{
    const data=await readFile(req.url==='/pose/test.png'?'art/pose-preview.png':'public'+req.url)
    res.setHeader('Content-Type',content[extname(req.url)]||'text/plain')
    res.end(data)
  }catch(e){res.writeHead(404).end()}
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try {
  const page=await browser.newPage()
  page.on('pageerror',error=>console.log('error',error))
  page.on('console',msg=>console.log(msg.text().slice(0,200)))
  page.on('request',req=>console.log(req.url()))
  await page.goto('http://127.0.0.1:'+server.address().port)
  const result=await page.evaluate(async()=>{
    const canvas=document.createElement('canvas')
    canvas.width=640
    canvas.height=480
    const image=new Image()
    image.src='/pose/test.png'
    await image.decode()
    const ctx=canvas.getContext('2d')
    let requests=0, tracks
    const draw=()=>{
      ctx.fillStyle='#213857'
      ctx.fillRect(0,0,640,480)
      ctx.drawImage(image,1198,804,300,396,170+Math.sin(performance.now()/500)*12,30,300,396)
    }
    draw()
    const interval=setInterval(draw,40)
    navigator.mediaDevices.getUserMedia=async (options)=>{
      if(options.audio!==false) throw Error('Audio requested')
      requests++
      const stream=canvas.captureStream(20)
      tracks=stream.getTracks()
      return stream
    }
    const {startPose}=await import('./pose/live.js')
    if(requests!==0) throw Error('Unexpected camera request')
    const detector=await startPose()
    const start=performance.now()
    let landmarks=0, data
    const person={applyWorldPose(points){ landmarks=points.length; data=points; return true }}
    while(performance.now()-start<5000&&detector.active&&!detector.update(person)){
      await new Promise(resolve=>setTimeout(resolve,30))
    }
    clearInterval(interval)
    detector.stop()
    return {requests,landmarks,ms:performance.now()-start,tracks:tracks.map(t=>t.readyState),data}
  })
  const {data,...stats}=result
  console.log(stats)
  assert.equal(stats.requests,1)
  assert.deepEqual(stats.tracks,['ended'])
  assert.equal(stats.landmarks,33)
  const {createPerson}=await import('../src/people.js')
  const actor=createPerson(0)
  assert.ok(actor.applyWorldPose(data))
  assert.ok(actor.bones.every(b=>Number.isFinite(b.quaternion.lengthSq()+b.position.lengthSq())))
  console.log('Live pose passed using synthetic camera')
}finally{await browser.close();server.close()}
