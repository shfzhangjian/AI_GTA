import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
mkdirSync('captures',{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-webgl','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1366,height:768},offline:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL('index.html').href+'?qa&hold')
 await p.waitForFunction(()=>window.sunlineReady)
 const flight=await p.evaluate(()=>{
  const {g,tick,draw}=qa
  const norm=x=>Math.atan2(Math.sin(x),Math.cos(x))
  const angles=[]
  const takeoff=g.parked[1].p
  g.key('KeyG')
  // Walk from the initial street to the waterfront helicopter.
  for(let i=0;i<700;i++){
   if(Math.hypot(g.p.x-takeoff.x,g.p.z-takeoff.z)<4.25)break
   const a=Math.atan2(g.p.x-takeoff.x,g.p.z-takeoff.z)
   const x=Math.sin(a-g.cameraYaw),z=Math.cos(a-g.cameraYaw)
   g.keys.clear();g.keys.add('ShiftLeft');if(z>.28)g.keys.add('KeyW');if(z<-.28)g.keys.add('KeyS')
   if(x>.28)g.keys.add('KeyA');if(x<-.28)g.keys.add('KeyD')
   tick(1/30)
  }
  g.keys.clear();g.key('KeyF')
  if(!g.air)throw Error('Walk to pad failed '+JSON.stringify(g.p))
  let ringPic=null
  for(let i=0;i<90*30&&g.skyway.goal;i++){
   const {x,y,z}=g.skyway.goal
   const dx=x-g.p.x,dz=z-g.p.z,d=Math.hypot(dx,dz),dy=y-g.p.y
   const diff=norm(Math.atan2(-dx,-dz)-g.player.a)
   g.keys.clear()
   if(Math.abs(diff)>.031)g.keys.add(diff>0?'KeyA':'KeyD')
   if(Math.abs(dy)>.45)g.keys.add(dy>0?'Space':'KeyC')
   if(Math.abs(diff)<.35&&(d-g.player.speed*.48)>1&&g.p.y>19)g.keys.add('KeyW')
   tick(1/30)
   if(g.skyway.count!==angles.length)angles.push([g.skyway.count,Math.round(g.time*10)/10])
   if(!ringPic&&d<72){
     draw();let cv=document.createElement('canvas');cv.width=1366;cv.height=768
     for(const name of ['scene','hud'])cv.getContext('2d').drawImage(document.getElementById(name),0,0)
     ringPic=cv.toDataURL('image/jpeg',.95).split(',')[1]
   }
  }
  return {count:g.skyway.count,angles,ringPic}
 })
 console.log('Aerial gates and times',flight.angles)
 const fs=await import('node:fs')
 if(flight.ringPic)fs.writeFileSync('captures/skyway.jpg',Buffer.from(flight.ringPic,'base64'))
 assert.equal(flight.count,6)
 assert.deepEqual(errors,[])
}finally{await browser.close()}
