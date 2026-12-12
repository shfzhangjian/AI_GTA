import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
const browser=await chromium.launch({channel:'chrome',args:['--enable-webgl','--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
const page=await browser.newPage({viewport:{width:1536,height:864},offline:true})
page.on('pageerror',e=>console.error(e))
page.on('console',m=>console.log(m.text().slice(0,240)))
try{
 await page.goto(pathToFileURL('Frontline.html').href+'?qa')
 await page.waitForSelector('#deploy:enabled')
 for(const id of process.argv.length>2?process.argv.slice(2).map(Number):[0,1,2]){
  await page.click('[data-map="'+id+'"]');await page.click('[data-view="'+(id===1?1:0)+'"]')
  await page.evaluate(()=>{let v=24678;Math.random=()=>((v=Math.imul(v,1664525)+1013904223>>>0)/4294967296)})
  await page.click('#deploy')
  const out=await page.evaluate(async id=>{
   const b=qa.b,p=b.main,a=b.sound,world=document.querySelector('#scene'),ui=document.querySelector('#hud')
   const canvas=document.createElement('canvas');canvas.width=world.width;canvas.height=world.height
   const c=canvas.getContext('2d',{alpha:false,desynchronized:true})
   const stream=canvas.captureStream(30),audio=a.ctx.createMediaStreamDestination()
   a.output.connect(audio);stream.addTrack(audio.stream.getAudioTracks()[0])
   const format='video/webm;codecs=vp9,opus'
   const recorder=new MediaRecorder(stream,{mimeType:format,videoBitsPerSecond:13500000,audioBitsPerSecond:160000})
   const data=[],points=[]
   const ready=new Promise(resolve=>{recorder.ondataavailable=e=>data.push(e.data);recorder.onstop=resolve})
   recorder.start()
   const duration=[8.25,6.6,6.4][id]
   let tag=0,last=b.time,frames=0,t0=b.time
   let target=b.bodies[4]
   const snap=()=>points.push(canvas.toDataURL('image/jpeg',.965).split(',')[1])
   const norm=x=>Math.atan2(Math.sin(x),Math.cos(x))
   const keys=code=>{b.key(code,true);b.key(code,false)}
   const aim=(x,y,z,speed,dt)=>{
     const origin=b.third?b.camera.position:b.eye
     const ax=x-origin.x,ay=y-origin.y,az=z-origin.z
     const r=1-Math.exp(-dt*speed)
     p.yaw+=norm(-Math.atan2(ax,-az)-p.yaw)*r
     p.pitch+=(Math.atan2(ay,Math.hypot(ax,az))-p.pitch)*r
   }
   const takeTarget=(speed,dt)=>{
    if(target.dead||target.pos.distanceTo(p.pos)>55){
     const alive=b.bodies.filter(e=>e.team==='red'&&!e.dead&&e.kind==='person'&&e.pos.z<p.pos.z-3)
     alive.sort((a,c)=>a.pos.distanceTo(p.pos)-c.pos.distanceTo(p.pos))
     if(alive.length)target=alive[0]
    }
    aim(target.pos.x,target.pos.y+(target.crouch?.85:1.2),target.pos.z,speed,dt)
   }
   let aimed=false,view=false,jumped=false
   await new Promise(resolve=>{
    function run(){
     const t=b.time-t0,dt=Math.max(.001,b.time-last);last=b.time
     b.trigger=false
     if(id===0){
      b.inputs.KeyW=t<1.85||t>4.7
      if(t<1.6)aim(2,1.6+Math.sin(t*2)*1.7,-6,3.5,dt)
      else if(t<4.4){
       takeTarget(9,dt);b.zoom=t>2.02&&t<3.54;b.trigger=t>2.14&&t<4.31
      }else{
       if(!view){view=true;keys('KeyV')}
       aim(b.heli.pos.x,b.heli.pos.y,b.heli.pos.z,6.7,dt)
       if(t>5.37&&!aimed){keys('KeyQ');aimed=true}
       if(t>6.98)aim(1,1,-6,3.6,dt)
       b.trigger=t>5.52&&t<6.56
      }
     }else if(id===1){
      b.inputs.KeyW=t<5.9;b.inputs.ShiftLeft=t<1.34
      if(t<1.38)aim(-1,2,-6,3,dt)
      else{takeTarget(6.5,dt);b.trigger=t>1.95&&t<4.3}
      if(t>3.01&&!aimed){aimed=true;keys('KeyG')}
      if(t>4.47&&!view){view=true;keys('KeyV')}
      if(t>4.58)aim(3.5,1,-9,2.6,dt)
     }else{
      b.inputs.KeyW=t<2.13
      if(t<1.62)aim(2,1.66,-7,3,dt)
      else if(t<5.2){
       aim(16.9,2.6,20.5,6,dt)
       if(t>2.53&&!aimed){keys('KeyQ');aimed=true}
       b.trigger=t>2.5&&t<3.95
      }else{
       aim(1.2,2,-7,4.6,dt);b.inputs.KeyW=true
      }
     }
     if(t>duration||b.result){recorder.stop();resolve();return}
     // This callback runs just after the game's frame on the same animation tick.
     c.drawImage(world,0,0);c.drawImage(ui,0,0);frames++
     if(t>[[.99,2.86,5.12,6.99],[.84,2.96,5.08],[.79,2.79,4.26]][id][tag]){snap();tag++}
     requestAnimationFrame(run)
    }
    requestAnimationFrame(run)
   })
   await ready
   a.output.disconnect(audio)
   const video=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',').pop());reader.readAsDataURL(new Blob(data,{type:format}))})
   return {video,points,frames,kills:b.kills,collapsed:b.world.ruins.filter(h=>h.fallen).length}
  },id)
  fs.writeFileSync('qa/d'+id+'.webm',Buffer.from(out.video,'base64'))
  out.points.forEach((f,i)=>fs.writeFileSync('qa/frame'+id+'-'+i+'.jpg',Buffer.from(f,'base64')))
  console.log('recorded',id,out.frames,out.kills,out.collapsed)
  await page.evaluate(()=>qa.home())
 }
}finally{await browser.close()}
