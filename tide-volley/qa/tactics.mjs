import {Match,playback,serveTypes,attackTypes} from '../src/match.js'
import {moves,attacking} from '../src/motions.js'
import assert from 'node:assert/strict'
let seed=0
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const names=g=>Object.keys(moves).filter(a=>moves[a].group===g&&!['aegis','zephyr','relay','bloom','frost'].includes(a))
function run(m,{block=false,dive=false,charge=false}={}){
 m.hit()
 for(let n=0;n<10000&&!m.done;n++){
  m.tick(1/120)
  if(block&&m.canBlock&&!m.blocks)m.block()
  if(dive&&m.canDive)m.dive()
  if(charge&&m.meter===100&&!m.armed)m.power()
  if(m.input&&m.left<=.121)m.hit()
  for(const p of m.p)assert.ok([p.x,p.y,p.z,p.yaw,p.phase,p.jump].every(Number.isFinite)&&p.phase>=0&&p.phase<=1)
 }
 assert.ok(m.done)
 for(const e of m.events.filter(e=>e.kind==='hit'&&e.t>=m.records[0].t)){
  const at=playback(m.records,e.t)
  assert.equal(at.p[e.i].action,e.action)
  assert.ok(Math.hypot(at.ball.x-e.at.x,at.ball.y-e.at.y,at.ball.z-e.at.z)<.001)
 }
 return m.events.map(e=>e.action).filter(Boolean)
}
const options={solo:true,assist:true,bullet:true,easy:true}
for(const key of ['passStyle','setStyle','netStyle','serveType','style']){
 const plans={passStyle:names(2),setStyle:[...names(3),'second'],netStyle:names(5),serveType:serveTypes,style:attackTypes}
 for(const choice of plans[key]){
  let success=0
  for(let k=0;k<8;k++){
   const m=new Match({...options,[key]:choice})
   if(key==='style'||key==='serveType')m[key]=choice
   const events=run(m,{block:key==='netStyle'})
   const found=m.events.some(e=>e.action===(choice==='second'?'pokey':choice)&&e.i===(key==='setStyle'?1:0))
   if(found)success++
   if(!k&&!found)console.log('Miss',key,choice,events.join(','))
  }
  console.log(key,choice,success)
  assert.ok(success>=1)
 }
}
const m=new Match(options)
assert.equal(m.power(),false)
run(m,{block:true})
assert.equal(m.blocks,1)
m.next()
run(m,{dive:true,charge:true})
assert.ok(m.saves>=1&&m.specials===1)
assert.equal(m.meter,0);assert.equal(m.armed,false)
const hit=m.events.find(e=>e.action==='surge')
assert.ok(hit.speed>75&&Math.abs(hit.at.y-moves.surge.offset[1]-moves.surge.height)<.001)
assert.equal(m.won,1)
console.log('Meter, active block, diving save, charged spike, replay',hit.speed)
