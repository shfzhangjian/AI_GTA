// Run with node qa/duel.mjs. No renderer or external assets are required.
import assert from 'node:assert/strict'
import {PerspectiveCamera,Scene,Vector3} from 'three'
import {createDuel} from '../src/duel.js'
import {combos,guards,matchup} from '../src/pairs.js'
import {heroes} from '../src/roster.js'

const scene=new Scene(),fx=createDuel(scene),camera=new PerspectiveCamera(48,1.6,.04,150)
const mesh=scene.getObjectByProperty('isMesh',true),geo=mesh.geometry
const capacity=geo.attributes.position.count
const xyz=(x,y,z)=>({x,y,z})
const from=xyz(1.82,2.2,3.9),to=xyz(-1.53,2.93,1.15)
const players=[xyz(-1.75,.7,1.48),xyz(1.82,.21,4.2),xyz(-1.21,.61,-.46),xyz(1.47,0,-5.46)]
players.forEach((p,i)=>p.yaw=i<2?Math.PI:0)
const link={start:1,at:2.31,setter:1,attacker:0,from,to,colors:['#09b799','#0187ff']}
const block={at:2.382,point:xyz(-1.13,2.727,0),attack:0,defense:2,type:'block',outcome:'counter',colors:['#0187ff','#ff5533']}
const save={...block,at:2.716,point:xyz(1.38,.348,-4.18),defense:3,type:'save',outcome:'save',colors:['#0187ff','#00ab86']}
const land={...xyz(2.02,.108,-6.12),t:2.836}
const selectors=[null,block,{...block,outcome:'break'},save,{...save,outcome:'break'}]
let max=0,frames=0
function state(t,clash,team=true){
 let target=clash?.point??land,finish=clash?.at??land.t
 const ball=new Vector3()
 if(t<link.start)ball.copy(from).addScaledVector(new Vector3(.42,3,1),link.start-t)
 else if(t<link.at){
  const u=(t-link.start)/(link.at-link.start)
  ball.lerpVectors(from,to,u);ball.y+=8.41*u*(1-u)
 }else if(t<finish)ball.lerpVectors(to,target,(t-link.at)/(finish-link.at))
 else if(!clash)ball.copy(land)
 else{
  const u=t-finish,lift=clash.outcome==='save'
  ball.copy(target)
  ball.x-=1.04*u
  ball.z+=(clash.outcome==='break'?-12:lift?2:9)*u
  ball.y=Math.max(.108,ball.y+u*((lift?6.8:-5.1)-4.905*u))
 }
 const landing=!clash&&t>=land.t?land:null
 return {t,players,ball,camera,link:team?{...link,landing}:null,clash}
}
function check(frame){
 fx.update(frame)
 assert(mesh.visible,'missing geometry at '+frame.t)
 const n=geo.drawRange.count
 assert(n>0&&n%3===0&&n<=geo.index.count,'bad indices')
 const used=1+geo.index.array.subarray(0,n).reduce((a,b)=>Math.max(a,b),0)
 assert(used<=capacity,'exceeded dynamic buffer')
 max=Math.max(max,used);frames++
 for(const a of [geo.attributes.position,geo.attributes.color]){
  const data=a.array.subarray(0,used*a.itemSize)
  assert(data.every(Number.isFinite),'nonfinite vertex at '+frame.t)
 }
 return used
}
function snapshot(frame){
 const used=check(frame)
 return [geo.attributes.position.array.slice(0,used*3),geo.attributes.color.array.slice(0,used*4)]
}
function off(){
 assert(!mesh.visible&&geo.drawRange.count===0,'stale effect')
}
for(const eye of [[0,4,10],[5,2,0],[0,4,-9]]){
 camera.position.set(...eye);camera.lookAt(0,1.65,0)
 for(const clash of selectors){
  const until=clash?clash.at+.86:land.t+.62
  for(let t=.53;t<until;t+=1/40)check(state(t,clash))
  for(const t of [.82,1,1.61,2.31,2.42,2.778,2.94]){
   const sample=state(t,clash)
   const first=snapshot(sample)
   assert.deepEqual(snapshot(sample),first,'frozen frame changed')
   fx.update(state(3.17,clash))
   assert.deepEqual(snapshot(sample),first,'seek differed from live')
   fx.clear();off()
   assert.deepEqual(snapshot(sample),first,'cold replay differed')
  }
  if(clash){
   for(const age of [-.32,-.06,0,.079,.19,.275,.444])check(state(clash.at+age,clash,false))
   fx.update(state(clash.at+.92,clash,false));off()
  }
  fx.update(state(4,clash));off()
 }
}
const colorSample=state(2.19,null)
const primary=snapshot(colorSample)
const recolor=snapshot({...colorSample,link:{...link,colors:['#fa4','#8333ff']}})
assert.deepEqual(recolor[0],primary[0])
assert.notDeepEqual(recolor[1],primary[1])
assert.notDeepEqual(snapshot(state(block.at+.2,block,false)),snapshot(state(block.at+.2,selectors[2],false)))
assert.notDeepEqual(snapshot(state(save.at+.2,save,false)),snapshot(state(save.at+.2,selectors[4],false)))
// Exercise real partner colours, set periods, attack families and both
// matchup polarities. A recolour alone cannot pass the shape comparison.
const patterns=[]
for(const combo of combos){
 const [first,second]=[...combo.pair].map(i=>heroes[Number(i)])
 const team={...link,combo,start:link.at-combo.period,flight:combo.flight,bend:combo.bend,colors:[first.light,second.color]}
 for(const progress of [.03,.36,.73,.98]){
  const sample=state(link.start+(link.at-link.start)*progress,null)
  check({...sample,t:team.start+combo.period*progress,link:team})
 }
 const contact={...state(link.at+.094,null),link:team}
 const image=snapshot(contact)
 const still=snapshot({...state(link.at,null),link:team})[0]
 for(const pattern of patterns)assert.notDeepEqual(pattern,still,'repeated impact '+combo.name)
 patterns.push(still)
 assert.notDeepEqual(snapshot({...contact,link:{...team,bend:0}})[0],image[0],'no spin on '+combo.name)
 for(const guard of guards){
  const edge=matchup(combo.school,guard)
  const duel={...(guard==='bloom'||guard==='zephyr'?save:block),edge,school:combo.school,guard,move:'tandem'}
  for(const d of [-.13,.029,.173]){
   const test={...state(duel.at+d,duel),link:team}
   const main=snapshot(test)
   if(d<0)assert.notDeepEqual(snapshot({...test,clash:{...duel,edge:-edge}}),main)
  }
  // A fast deflection to the sand may leave three bursts visible at once.
  const early={...land,t:duel.at+(duel.type==='save'?.015:.117)}
  check({...state(early.t+.013,duel),ball:early,link:{...team,landing:early}})
 }
 fx.clear()
 assert.deepEqual(snapshot(contact),image,'stale combo after switching')
}
assert.equal(patterns.length,28)
fx.update(state(2.3,null,false));off()
fx.clear();off()
assert.equal(scene.children.length,1)
console.log('28 pairings, 4 guards, relay, smash, landing, break/counter, save, overlap and cold seek OK.',frames,'frame checks. Peak vertices',max,'/',capacity)
