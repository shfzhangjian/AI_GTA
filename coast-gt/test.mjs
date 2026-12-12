import assert from 'node:assert/strict'
import fs from 'node:fs'
import {Script} from 'node:vm'
import * as T from 'three'
import {driver,drive,bot,L,road,ang,strip,race,tick,order,recover,point} from './physics.js'
import {makeCar} from './car.js'
import {buildWorld} from './island.js'
import {fleet,carById,carSpec,normalizeBuild} from './garage.js'
import {tracks,mapProjection} from './tracks.js'
import {localWeather,weatherAt} from './weather.js'

const step=.01,go={up:1,down:0,turn:0,hand:0,assist:false},braking={...go,up:0,down:1}
for(let i=0;i<L;i++){
 let a=strip(i),b=strip(i+1)
 assert(Math.abs(a.distanceTo(b)-1)<.033)
 assert(Math.abs(ang(a.yaw-b.yaw))<.03)
}
assert.equal(L,2518)
const c=driver(0,true)
let sec=0
while(c.v<100/3.6&&sec<8){drive(c,go,step);sec+=step}
assert(sec<4.8&&sec>2.7)
let start=c.s
while(c.v>.2&&c.s-start<100)drive(c,braking,step)
assert(c.s-start<46&&c.s-start>19)
console.log('0–100 km/h',sec.toFixed(2),'s · braking',Math.round(c.s-start),'m')
for(let i=0;i<196;i++)drive(c,braking,step)
assert(c.v<0&&c.gear===-1)
recover(c);assert.equal(c.v,0);assert(c.ghost>0)
for(let i=0;i<250;i++)drive(c,go,step)
for(let i=0;i<45;i++)drive(c,{...go,turn:.65,hand:1},step)
assert(c.skid>.6)
// 将方向按键按下 560 毫秒后释放，检查牵引力、车身侧滑和横摆衰减。
const deg=180/Math.PI
function turnTest(kph,assist,dir,mode){
 const car=driver(0,true)
 car.v=kph/3.6
 car.gear=[0,23.4,34.8,47.5,59.7,72,87].findIndex(lim=>lim*.955>car.v)
 let peakSlip=0,peakSmoke=0,heading=0,maxAfter=0
 for(let j=0;j<108;j++){
   const active=j<56
   const hand=mode==='hand'&&j>=14&&active
   drive(car,{up:mode!=='brake',down:mode==='brake'&&active,turn:active?dir:0,hand,assist},step)
   const slip=Math.abs(Math.atan2(car.lat,car.v))*deg
   peakSlip=Math.max(peakSlip,slip);peakSmoke=Math.max(peakSmoke,car.skid)
   if(j===55)heading=car.yaw*dir*deg
   if(j>=56)maxAfter=Math.max(maxAfter,car.yaw*dir*deg-heading)
 }
 return {peakSlip,peakSmoke,heading,maxAfter,yawRate:Math.abs(car.w*deg),skid:car.skid}
}
for(let assist of [true,false])for(let dir of [-1,1]){
 for(let kph of [45,75,100,130,165,200]){
  const p=turnTest(kph,assist,dir,'power')
  assert(p.heading>3&&p.heading<23,'转向幅度异常')
  assert(p.peakSlip<3&&p.peakSmoke<.05,'普通转向不应持续漂移')
  assert(p.maxAfter<4&&p.yawRate<6,'方向松开后应迅速稳定')
 }
 const braked=turnTest(100,assist,dir,'brake')
 assert(braked.heading>5&&braked.peakSlip<3,'刹车入弯失控')
 const drift=turnTest(100,assist,dir,'hand')
 assert(drift.peakSlip>7&&drift.peakSmoke>.6,'手刹应能触发侧滑')
 assert(drift.skid<.1,'手刹释放后应恢复抓地')
 const weave=driver(0,true)
 weave.v=120/3.6;weave.gear=3
 for(let j=0;j<186;j++){
  const turn=j<144?[dir,-dir,-dir,dir][Math.floor(j/18)%4]:0
  drive(weave,{...go,turn,assist},step)
  assert(Math.abs(weave.lat)<2&&weave.skid<.15&&weave.hit===0,'连续反打失控')
 }
 assert(Math.abs(weave.w)<.1)
}
console.log('100 km/h steering check',turnTest(100,true,1,'power'))
let practice=race(1,true)
for(let i=0;i<350;i++)tick(practice,braking,step)
assert(practice.cars[0].s<0);assert.equal(practice.cars[0].laps.length,0)
for(let level of [.776,.917,1.065]){
 const g=race(2,false,level)
 for(let i=0;i<26000&&g.cars.some(c=>!c.done);i++){
  tick(g,null,step)
  for(let c of g.cars){assert(Number.isFinite(c.x+c.v+c.y+c.s));assert(Math.abs(c.d)<=7.23)}
 }
 for(let c of g.cars){assert(c.done&&c.s>=2*L);assert.equal(c.laps.length,2);assert(c.laps.every(s=>s>50&&s<149))}
 let ranked=order(g)
 assert(ranked.every((c,i)=>!i||c.done>=ranked[i-1].done))
 console.log(level,'6 finished, 2 laps',ranked.map(x=>x.done.toFixed(2)).join(' '))
}
for(let i=0;i<3;i++){
 let g=race(i+1,true),player=g.cars[0],turn=0,sliding=0
 for(let j=0;j<36000&&!player.done;j++){
  if(j%18===0){let u=bot(player,g.cars,.93);turn=Math.abs(u.turn)>.37?Math.sign(u.turn):0}
  tick(g,{...go,assist:true,turn},step)
  if(player.skid>.28)sliding+=step
 }
 assert(player.done)
 assert(sliding<.5*(i+1))
 console.log('Time trial',player.laps.map(l=>l.toFixed(3)))
}
// 新赛道用自己的起点和朝向判断复位与完赛。
for(const track of tracks.slice(1)){
 assert(track.road[0].distanceTo(track.road.at(-1))<1.05)
 const projection=mapProjection(track,480,390,24)
 assert(track.road.every(p=>projection.x(p.x)>=23&&projection.x(p.x)<=457&&projection.z(p.z)>=23&&projection.z(p.z)<=367))
 const g=race(2,false,1.065,track,carSpec(fleet[1],{engine:'sport',tyres:'slick',wing:'gt'}))
 for(let i=0;i<20500&&g.cars.some(c=>!c.done);i++){
  tick(g,null,step)
  for(const c of g.cars){
   assert(Number.isFinite(c.x+c.y+c.s)&&Math.abs(c.d)<7.3)
   assert(c.ghost!==2,'正常跑圈时不应误触发自动复位')
  }
 }
 for(const c of g.cars){
  assert(c.done&&c.s>=2*track.L)
  assert.equal(c.laps.length,2)
  assert.equal(c.lastSplit.sector,3)
  assert(c.bestSectors.every(value=>Number.isFinite(value)&&value>0))
 }
 console.log(track.name,'6 finished, 2 laps')
}
assert.deepEqual(normalizeBuild(fleet[2],{paint:'invalid',tyres:'invalid'}),normalizeBuild(fleet[2]))
function launch(spec){
 const c=driver(0,true,tracks[0],spec)
 let t=0
 for(;c.v<100/3.6&&t<6;t+=step)drive(c,go,step)
 return t
}
function brakingSpeed(spec){
 const c=driver(0,true,tracks[0],spec)
 c.v=67;c.gear=5
 for(let i=0;i<100;i++)drive(c,braking,step)
 return c.v
}
const factory=carSpec()
assert(launch(carSpec(fleet[0],{engine:'race'}))<launch(factory)-.25)
assert(brakingSpeed(carSpec(fleet[0],{tyres:'slick',brakes:'race'}))<brakingSpeed(factory)-2)
assert(carSpec(fleet[0],{wing:'gt'}).downforce>factory.downforce)
assert(carSpec(fleet[3],{tyres:'drift'}).handGrip<factory.handGrip)
const electricCars=['su7-ultra','yu7-max','001-fr'].map(carById)
const times=electricCars.map(model=>{
 const spec=carSpec(model),car=driver(0,true,tracks[0],spec)
 assert(spec.electric)
 let time=0
 for(;car.v<100/3.6&&time<7;time+=step){
  drive(car,go,step)
  assert.equal(car.gear,1)
  assert.equal(car.shift,0)
 }
 assert(car.v>=100/3.6)
 const trial=race(1,true,1,tracks.find(track=>track.id==='city'),spec)
 for(let i=0;i<16000&&!trial.cars[0].done;i++)tick(trial,null,step)
 assert(trial.cars[0].done>0)
 return time
})
assert(times[0]<times[2]&&times[2]<times[1])
assert(carSpec(electricCars[2]).braking>carSpec(electricCars[0]).braking)
assert.equal(weatherAt('dynamic',0).id,'clear')
assert.equal(weatherAt('dynamic',38).id,'rain')
assert.equal(weatherAt('dynamic',97).id,'wet')
assert.equal(weatherAt('dynamic',143).id,'fog')
const tunnel=tracks.find(track=>track.id==='tunnel')
const bridge=tracks.find(track=>track.id==='bridge')
const rain=weatherAt('rain',0)
for(const {start,end} of tunnel.tunnels){
 assert(tunnel.shelter(start-1)===0&&tunnel.shelter(end+1)===0)
 const s=(start+end)/2
 assert.equal(tunnel.shelter(s-tunnel.L),1)
 assert(tunnel.shelter(start+4)>0&&tunnel.shelter(start+4)<1)
 assert.deepEqual(localWeather(rain,tunnel.shelter(s)),{...rain,rain:0,wet:rain.wet*(1-.86),fog:rain.fog*(1-.94)})
 assert.equal(localWeather(rain,tunnel.shelter(end+1)),rain)
}
for(const {start,end,towers} of bridge.bridges){
 assert(bridge.strip(start).z*bridge.strip(end).z<0)
 assert(towers.every(s=>s>start&&s<end&&bridge.strip(s).y>22))
}
function stoppingDistance(tyres,mode){
 const car=driver(0,true,tracks[0],carSpec(undefined,{tyres}))
 car.weather=weatherAt(mode,0);car.v=41;car.gear=3
 const start=car.s
 for(let i=0;i<700&&car.v>.1;i++)drive(car,braking,step)
 assert(car.v<=.1)
 return car.s-start
}
assert(stoppingDistance('stock','rain')>stoppingDistance('stock','clear')+10)
assert(stoppingDistance('wet','rain')+12<stoppingDistance('slick','rain'))
assert(stoppingDistance('slick','clear')<stoppingDistance('wet','clear'))
for(const [index,mode] of ['rain','fog','dynamic'].entries()){
 const g=race(1,false,.917,tracks[index+1],undefined,mode)
 for(let i=0;i<16000&&g.cars.some(c=>!c.done);i++)tick(g,null,step)
 assert(g.cars.every(c=>c.done>0&&c.weather===g.weather))
}
const baseBoost=driver(0,true),extraBoost=driver(0,true)
for(let i=0;i<170;i++){
 drive(baseBoost,go,step);drive(extraBoost,{...go,boost:true},step)
}
assert(extraBoost.v>baseBoost.v&&extraBoost.nitro<baseBoost.nitro)
const dryCharge=extraBoost.nitro
for(let i=0;i<40;i++)drive(extraBoost,go,step)
assert(extraBoost.nitro>dryCharge)
const ctx=new Proxy({createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}}},{get:(t,k)=>t[k]||(()=>ctx)})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
let n=0
for(const [i,track] of tracks.entries()){
 const scene=new T.Scene(),route=buildWorld(scene,new T.Texture(),track)
 const model=fleet[i%fleet.length],m=makeCar(0,model,normalizeBuild(model,{wing:i?'gt':'lip',wheels:'bronze'}))
 const c=driver(0,true,track,carSpec(model))
 scene.add(m.car);m.pose(c);route(c,true)
 scene.updateMatrixWorld()
 scene.traverse(o=>{
  if(o.geometry){o.geometry.computeBoundingSphere();assert(Number.isFinite(o.geometry.boundingSphere.radius));n++}
  assert(o.matrixWorld.elements.every(Number.isFinite))
 })
}
const stockHeights=electricCars.map(model=>{
 const preview=makeCar(0,model,normalizeBuild(model))
 return new T.Box3().setFromObject(preview.car).max.y
})
assert(stockHeights[1]>stockHeights[2]&&stockHeights[2]>stockHeights[0])
const html=fs.readFileSync('dist/index.html','utf8')
assert.equal(html.match(/data:image\//g).length,3)
assert(!html.includes('src="http'))
new Script(html.split('<script>')[1].split('</script>')[0])
console.log(n,'meshes, valid offline package')
