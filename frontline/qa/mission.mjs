import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const browser=await chromium.launch({channel:'chrome',args:['--enable-webgl','--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1320,height:742},offline:true})
page.on('pageerror',e=>console.error(e))
page.on('console',m=>console.log(m.text().slice(0,400)))
try{
await page.goto(pathToFileURL('Frontline.html').href+'?qa')
await page.waitForSelector('#deploy:enabled')
for(let i=0;i<3;i++){
 await page.click('[data-map="'+i+'"]');await page.click('#deploy')
 const out=await page.evaluate(()=>{
  qa.freeze()
  const b=qa.b,s=b.main,dt=.025
  b.sound={play(){},update(){}}
  let decisions=0,firstDead=0,shots=0,moving=0
  const logs=[]
  for(let frame=0;frame<4200&&!b.result;frame++){
   const dist=Math.hypot(s.pos.x,s.pos.z+4)
   const enemies=b.bodies.filter(u=>!u.dead&&u.team==='red').sort((a,c)=>a.pos.distanceTo(s.pos)-c.pos.distanceTo(s.pos))
   let target=null
   for(const e of enemies){
    const delta=e.pos.clone().sub(b.eye);delta.y+=e.kind==='heli'?0:e.crouch?.81:1.16
    const hit=b.trace(b.eye,delta.clone().normalize(),120,s)
    if(hit.unit===e){target=delta;break}
   }
   const t=b.time
   const theta=target?-Math.atan2(target.x,-target.z):0
   const canShoot=Math.abs(s.yaw-theta)<.1
   s.yaw=theta;s.pitch=target?Math.atan2(target.y,Math.hypot(target.x,target.z)):0
   const movingToGoal=dist>6&&!s.dead
   const to=A=>Math.atan2(Math.sin(A),Math.cos(A))
   const moveYaw=Math.atan2(s.pos.x-1.65,s.pos.z+4)
   const rel=to(theta-moveYaw)
   b.inputs={KeyW:movingToGoal&&Math.cos(rel)>.4,KeyS:movingToGoal&&Math.cos(rel)<-.4,KeyD:movingToGoal&&Math.sin(rel)>.43,KeyA:movingToGoal&&Math.sin(rel)<-.43}
   if(movingToGoal&&s.speed<1&&frame%5===0){b.key('Space',true);b.key('Space',false)}
   b.trigger=!!target&&canShoot&&!s.dead
   b.zoom=b.trigger&&!movingToGoal
   if(b.trigger&&t>=b.strikeDelay&&frame%13===0&&t>3.5)b.callStrike()
   if(s.dead&&!firstDead)firstDead=t
   b.step(dt)
   if(frame%200===0)logs.push([Math.round(t),Math.round(s.pos.x),Math.round(s.pos.z),Math.round(s.hp),b.kills,Math.round(b.cap*100),b.lives,enemies.length])
  }
  return {mission:b.result,firstDead,t:b.time,shots:b.triggers,logs}
 })
 console.log(i,JSON.stringify(out))
 await page.evaluate(()=>qa.home())
}
}finally{await browser.close()}
