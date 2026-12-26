import assert from 'node:assert/strict'
import {spawn,step,startRoll} from './src/flight.mjs'
import {start} from './work/preview.mjs'
import fs from 'node:fs'
const a=spawn(0),b=spawn(0)
for(let i=0;i<600;i++){
 step(a,{assist:false});step(b,{assist:false,pitch:i>280?1:0})
}
assert.ok(b.y<a.y&&b.v>a.v,'Diving must trade height for airspeed')
startRoll(a,1)
for(let i=0;i<95;i++)step(a,{assist:false})
assert.ok(a.spin>Math.PI)
const begin=Date.now()
const {browser,page}=await start(1600,900,true)
try{
 console.log('Time to first scene (including Chrome)',(Date.now()-begin)/1000)
 const velocities=[]
 const climateTests=[['chongqing','dusk'],['hongkong','night'],['shenzhen','rain'],['paris','day'],['shanghai','rain'],['beijing','dusk']]
 for(const [loc,weather] of climateTests){
 for(let i=0;i<3;i++){
 const {mode,p,clearance}=await page.evaluate(args=>simulate(...args),[i,[],loc,weather])
 assert.equal(mode,'done')
 assert.equal(p.passed,19)
 assert.ok(Math.hypot(p.s-6465,p.x)<38)
 if(loc!=='paris'){
   assert.ok(clearance.bridge>.8&&clearance.bridge<7,loc+' bridge '+clearance.bridge)
   if(loc!=='chongqing'&&loc!=='hongkong')assert.ok(clearance.roof>2&&clearance.roof<4)
   else assert.ok(clearance.building>1&&clearance.building<8)
  }
 assert.equal(p.chute,1)
 if(loc==='beijing')velocities.push(p.topspeed)
 console.log(loc,i,Math.round(p.topspeed),'km/h',p.passed,'gates',p.time.toFixed(2),'s')
 }
 }
 assert.ok(velocities[1]>velocities[0]&&velocities[0]>velocities[2])
 const crash=await page.evaluate(()=>simulate(0,[[120,2600,-1,1]]))
 assert.equal(crash.mode,'crash')
 assert.equal(crash.p.chute,0)
 const replay=JSON.parse(fs.readFileSync('video/flight.json','utf8'))
 const run=await page.evaluate(args=>simulate(...args),[0,replay.runs,'beijing','dusk'])
 assert.equal(run.mode,'done')
 assert.equal(run.p.passed,19)
 assert.ok(Math.abs(replay.p.s-run.p.s)<.05)
 for(const key of ['wall','floor','tree']){
   assert.ok(run.clearance[key]>.72 && run.clearance[key]<3)
   assert.ok(Math.abs(replay.clearance[key]-run.clearance[key])<.015)
 }
 assert.ok(run.clearance.roof>.56&&run.clearance.roof<1)
 const traffic=await page.evaluate(events=>simulate(0,[...events.filter(a=>a[0]<5500),[5570,5688,0,.43]]),replay.runs)
 assert.equal(traffic.lastResult,'撞上车辆')
 console.log('Closest approaches',run.clearance)
 const cliff=await page.evaluate(()=>simulate(0,[[1820,2110,1,0]]))
 assert.equal(cliff.mode,'crash');assert.equal(cliff.lastResult,'撞上岩壁')
 console.log('Cliff turn result',cliff.lastResult,cliff.p.s)
 const fir=await page.evaluate(()=>simulate(0,[[2500,2620,1,0]]))
 assert.equal(fir.mode,'crash');assert.equal(fir.lastResult,'撞上树冠')
 console.log('Tree turn result',fir.lastResult,fir.p.s)
 for(const [event,reason] of [
   [[5170,5460,-1,0],'撞上楼宇'],
   [[5760,5848,-.51,0],'撞上牌楼立柱'],
   [[5570,5688,0,.095],'撞上高架桥'],
   [[5520,5750,.4,0],'撞上行道树']
 ]){
   const trial=await page.evaluate(v=>simulate(0,[v]),event)
   assert.equal(trial.mode,'crash');assert.equal(trial.lastResult,reason)
   console.log(reason,trial.p.s.toFixed(2))
 }
 assert.ok(run.clearance.building>1 && run.clearance.building<6)
 assert.ok(Math.abs(replay.clearance.building-run.clearance.building)<.025)
 const arch=await page.evaluate(()=>simulate(0,[[5760,5848,-.29,0]],'paris','day'))
 assert.equal(arch.lastResult,'撞上凯旋门')
 const east=JSON.parse(fs.readFileSync('video/shanghai.json','utf8'))
 const sh=await page.evaluate(args=>simulate(...args),[east.p.gear,east.runs,'shanghai','rain'])
 assert.equal(sh.mode,'done')
 for(const k of ['street','roof','bridge','building'])assert.ok(Math.abs(east.clearance[k]-sh.clearance[k])<.015)
 assert.ok(sh.clearance.roof>.56&&sh.clearance.roof<1)
 for(const name of ['chongqing','shenzhen','hongkong']){
  const take=JSON.parse(fs.readFileSync('video/'+name+'.json','utf8'))
  const flight=await page.evaluate(v=>simulate(...v),[take.p.gear,take.runs,name,take.weather])
  assert.equal(flight.mode,'done')
  assert.equal(flight.p.passed,19)
  assert.ok(Math.abs(take.p.time-flight.p.time)<.02)
  assert.ok(Math.abs(take.clearance.bridge-flight.clearance.bridge)<.02)
  const crash=await page.evaluate(v=>simulate(...v),[take.p.gear,[[5570,5688,0,.07]],name,take.weather])
  console.log('Off course',name,crash.lastResult,crash.p.s)
  assert.equal(crash.mode,'crash')
 }
 console.log('Flight dynamics, collisions, all 18 city and gear combinations and five recorded flights passed')
}finally{await browser.close()}
