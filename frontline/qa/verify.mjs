import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
const browser=await chromium.launch({channel:'chrome',args:['--enable-webgl','--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1280,height:720},offline:true})
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
try{
 await page.goto(pathToFileURL('Frontline.html').href+'?qa')
 await page.waitForSelector('#deploy:enabled')
 await page.click('#settings');await page.click('#confirm')
 await page.click('#deploy');await page.waitForFunction(()=>qa.b.time>.17)
 await page.keyboard.press('Escape');await page.waitForSelector('#panel:not([hidden])',{timeout:3000})
 await page.click('#confirm');await page.waitForFunction(()=>qa.state==='play')
 const x=await page.evaluate(()=>{
   const b=qa.b,p=b.main
   b.sound={play(){},update(){},pause(){}}
   const step=(time)=>{for(let j=0;j<Math.round(time/.02);j++)b.step(.02)}
   const taps=[]
   for(let i=0;i<4;i++){
    dispatchEvent(new MouseEvent('mousedown',{button:0}));dispatchEvent(new MouseEvent('mouseup',{button:0}));step(.17);taps.push(b.ammo)
   }
   qa.freeze()
   const fired=b.ammo
   b.reloadNow();step(2.01)
   const reloaded=b.ammo
   p.pos.set(5,0,25.8);p.yaw=0;b.inputs.KeyW=true
   step(.74);const speed=p.speed
   b.key('Space',true);step(.79)
   const crossed=p.pos.z
   b.inputs={}
   const h=b.world.ruins[0],wall=h.parts[0]
   b.damageWall(wall,200)
   const broken=wall.gone&&!wall.mesh.visible
   b.explode(wall.mesh.position,1.6,p,480)
   step(1.2)
   const fallen=h.fallen&&h.parts.every(a=>a.gone)&&h.roof.position.y<0
   const enemy=b.bodies.find(a=>a.team==='red'&&!a.dead)
   p.spawn=-20;b.damage(p,1000,enemy)
   b.inputs.KeyW=true;step(3.4)
   const respawned=p.hp===p.max&&!p.dead&&p.pos.z<35
   b.lives=1;p.spawn=-20;b.damage(p,1000,enemy)
   const result=b.result
   qa.render(.01)
   qa.showPanel('end')
   return {taps,fired,reloaded,speed,crossed,broken,fallen,respawned,result}
 })
 console.log(x)
 assert.deepEqual(x.taps,[31,30,29,28]);assert.equal(x.reloaded,32);assert.ok(x.speed<.01);assert.ok(x.crossed<23.5);assert.ok(x.broken&&x.fallen&&x.respawned);assert.equal(x.result,'lose')
 await page.click('#confirm');await page.waitForFunction(()=>qa.state==='play'&&qa.b.time>0)
 const tap=await page.evaluate(()=>{
  const b=qa.b
  dispatchEvent(new MouseEvent('mousedown',{button:0}));dispatchEvent(new MouseEvent('mouseup',{button:0}))
  b.step(.016);return b.ammo
 })
 assert.equal(tap,31)
 const result=await page.evaluate(()=>{
   const b=qa.b
   b.cap=.9999;b.main.pos.set(1,0,-3)
   b.step(.017)
   return b.result
 })
 assert.equal(result,'win')
 await page.waitForSelector('#panel:not([hidden])')
 await page.click('#home')
 await page.waitForSelector('#lobby:not([hidden])')
 assert.deepEqual(errors,[])
 console.log('OFFLINE PASS · pointer lock, pause, resume, tap, low obstacles, reload, destruction, respawn, defeat, restart, victory, home')
}finally{await browser.close()}
