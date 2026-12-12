import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {driver} from './route.js'
import fs from 'node:fs'
fs.mkdirSync('captures',{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-webgl','--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
try{
 const p=await browser.newPage({viewport:{width:1536,height:864},offline:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());else if(m.type()==='log')console.log(m.text())})
 await p.goto(pathToFileURL('index.html').href+'?qa&hold')
 await p.waitForFunction(()=>window.sunlineReady,null,{timeout:24000})
 const snap=async n=>{await p.evaluate(()=>qa.draw());await p.screenshot({path:'captures/'+n+'.jpg',quality:94})}
 await p.evaluate('window.drive=('+driver.toString()+')(qa.g)')
 await snap('start')
 const rows=await p.evaluate(()=>{
  const {g,tick,draw}=qa
  const snap=name=>{
   draw();const c=document.createElement('canvas');c.width=1536;c.height=864;const ctx=c.getContext('2d')
   for(const id of ['scene','hud'])ctx.drawImage(document.getElementById(id),0,0)
   shots[name]=c.toDataURL('image/jpeg',.95).split(',')[1]
  }
  let shots={},stages=[],last=-1,cp=0,log=[],hits=false
  for(let i=0;i<30*56;i++){
   drive();tick(1/30)
   const {x,z}=g.p
   if(g.stage!==last||i%60===0){
     if(g.stage!==last)stages.push(g.stage)
     last=g.stage
     log.push([g.time,g.stage,x,z,g.player.a,g.player.speed,g.hp,g.fx.broken,g.stars].map(v=>+v.toFixed(2)))
   }
   if(g.stage===2&&!shots.patrol&&z<33)snap('patrol')
   if(g.fx.main>0&&!shots.smash&&z<-6)snap('smash')
   if(g.stage===4&&!shots.town&&x>-255)snap('town')
   if(g.stage===5&&g.gun>0&&!shots.combat&&g.fired>=2)snap('combat')
   if(g.stage===5&&g.gun>0&&g.hit)hits=true
   if(g.stage===7&&g.elapsed<g.time-3.44){snap('delivered');break}
   cp=Math.max(cp,g.cops.filter(o=>o.active).length)
  }
  return {stages,shots,log,hits,cp,main:g.fx.main,finish:g.finishTime}
 })
 for(const [n,v] of Object.entries(rows.shots))fs.writeFileSync('captures/'+n+'.jpg',Buffer.from(v,'base64'))
 delete rows.shots
 console.table(rows.log);console.log('stages',rows.stages,'finish',rows.finish)
 assert.deepEqual(rows.stages,[0,1,2,3,4,5,6,7]);assert.ok(rows.hits);assert.ok(rows.main>0);assert.equal(rows.cp,3)
 await p.keyboard.press('g')
 assert.equal(await p.evaluate(()=>qa.g.stage),0)
 await p.keyboard.press('m');await snap('map')
 await p.mouse.click(710,361);assert.ok(await p.evaluate(()=>qa.g.tracked!=null))
 await p.keyboard.press('Escape');await snap('pause')
 assert.equal(await p.evaluate(()=>qa.g.state),'pause')
 await p.keyboard.press('Escape')
 await p.keyboard.press('g')
 assert.equal(await p.evaluate(()=>qa.g.free),true)
 await p.keyboard.press('f');await p.keyboard.down('w')
 await p.evaluate(()=>{qa.tick(1)})
 assert.ok(await p.evaluate(()=>qa.g.driving&&qa.g.player.speed>0))
 await p.keyboard.up('w')
 const results=await p.evaluate(()=>{
   const {g,tick,draw}=qa
   const results={}
   g.reset();g.key('Space');tick(.26);results.jump=g.p.y>.8
   g.reset();g.p.set(-344,.14,125);g.key('KeyF');g.keys.add('Space');tick(6.25);g.keys.clear();results.air=g.air&&g.p.y>98
   g.cameraYaw=-1.08;g.tilt=.33;g.orbit=2;tick(.04);draw()
   return results
 })
 await snap('fly')
 assert.deepEqual(results,{jump:true,air:true})
 const result=await p.evaluate(()=>{
  const {g,tick}=qa
  g.key('KeyF');const locked=g.air
  g.keys.add('KeyC');tick(7);g.keys.clear();g.key('KeyF')
  const landed=!g.driving;g.hp=1;g.harm(100);const failed=g.state==='fail'
  g.key('KeyR');const reset=g.stage===0&&g.state==='play'&&g.fx.broken===0
  g.key('KeyF');g.keys.add('KeyW');tick(3);g.key('KeyR');const recovered=g.player.speed===0
  return {locked,landed,failed,reset,recovered}
 })
 assert.ok(Object.values(result).every(Boolean),JSON.stringify(result))
 assert.deepEqual(errors,[]);console.log('Pass: offline route, map, controls, free roam, flight, respawn, jump and reset')
}finally{await browser.close()}
