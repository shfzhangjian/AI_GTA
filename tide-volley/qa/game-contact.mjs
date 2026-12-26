/** Rally mesh QA. Uses hit events and recorded game frames, not fixed
 * technique viewer poses. Units are mm. A negative gap means overlap.
 * node qa/game-contact.mjs
 * Optional SEED, RUNS, WINDOW=1 (flanking frames), WINDOW=2 (dense replay
 * samples), DETAIL=1. Example: WINDOW=2 node qa/game-contact.mjs
 */
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Triangle,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {pose,createAthlete} from '../src/athlete.js'
import {moves,attacking,serving} from '../src/motions.js'
import {Match,playback,R} from '../src/match.js'
import {trySkill} from '../src/clips.js'
import {cast,heroes} from '../src/roster.js'
import {powered} from '../src/teams.js'

const seed=Number(process.env.SEED??2026),runs=Number(process.env.RUNS??1)
const detail=process.env.DETAIL==='1',windowed=Number(process.env.WINDOW??0)
const nearby=windowed===2?Array.from({length:25},(_,i)=>(i-12)*.0025).filter(Boolean):[-.033,-.016,-.008,.008,.016,.033]
const {scene}=await new GLTFLoader().parseAsync(new Uint8Array(readFileSync(new URL('../assets/athlete.glb',import.meta.url))).buffer,'')
const rigs=new Map(),tri=new Triangle(),point=new Vector3(),center=new Vector3()
function makeRig(id,style){
 const g=createAthlete(scene,style,id)
 const skin=g.getObjectByName('Player'),{index,attributes:a}=skin.geometry
 const {bones}=skin.skeleton
 const vertices=new Map(),faces=[]
 function dominant(i){
  let k=0
  for(let j=1;j<4;j++)if(a.skinWeight.getComponent(i,j)>a.skinWeight.getComponent(i,k))k=j
  return bones[a.skinIndex.getComponent(i,k)].name
 }
 for(let i=0;i<index.count;i+=3){
  const ids=[index.getX(i),index.getX(i+1),index.getX(i+2)]
  const region=dominant(ids[0])
  if(!/Hand|Arm|Fore|Knuckle|Digits|Tips|Thumb/.test(region))continue
  for(const id of ids)if(!vertices.has(id))vertices.set(id,new Vector3())
  faces.push([region,...ids.map(id=>vertices.get(id))])
 }
 return {skin,g,bones,vertices,faces}
}
function inspect(frame,e,hero){
 const p=frame.p[e.i],id=cast(hero)[e.i],style=e.i===0?0:heroes[id].kit
 const key=4*id+style
 if(!rigs.has(key))rigs.set(key,makeRig(id,style))
 const {skin,g,bones,vertices,faces}=rigs.get(key)
 // Reproduce the concurrent transition used by world.put().
 if(p.from&&p.transition<1){
  pose(g,p.from)
  const old=bones.map(b=>[b,b.position.clone(),b.quaternion.clone(),b.scale.clone()])
  pose(g,p)
  for(const [b,t,q,s] of old){
   b.position.lerp(t,1-p.transition);b.quaternion.slerp(q,1-p.transition);b.scale.lerp(s,1-p.transition)
  }
 }else pose(g,p)
 g.position.set(p.x,p.y,p.z);g.rotation.y=p.yaw;g.updateMatrixWorld(true);skin.skeleton.update()
 center.copy(frame.ball)
 for(const [i,v] of vertices)skin.getVertexPosition(i,v).applyMatrix4(skin.matrixWorld)
 let nearest=Infinity,palm=Infinity,digits=Infinity,zone=''
 for(const [name,a,b,c] of faces){
  tri.set(a,b,c).closestPointToPoint(center,point)
  const d=point.distanceTo(center)-R
  if(d<nearest){nearest=d;zone=name}
  if(name==='HandR')palm=Math.min(palm,d)
  if(/Digits|Thumb|Tips/.test(name))digits=Math.min(digits,d)
 }
 const m=moves[e.action]
 const error=center.clone().applyMatrix4(g.matrixWorld.clone().invert()).sub(new Vector3(...m.offset))
 const anchor=error.length()
 const phaseError=(p.phase-m.contact)*m.length*1000
 return {nearest,palm,digits,zone,anchor,error,phaseError,p}
}
const rows=[]
let broken=0,nullCount=0
function check(mode,hero,frames,e){
 if(e.kind!=='hit')return
 if(e.duel?.outcome==='break'&&e.duel.defense===e.i)broken++
 const frame=playback(frames,e.t)
 assert.ok(Math.abs(frame.t-e.t)<1e-6,'missing event frame')
 assert.ok(new Vector3().copy(frame.ball).distanceTo(e.at)<.00001,'ball snapshot differs from event')
 const row={mode,hero,action:e.action,event:e,...inspect(frame,e,hero)}
 const samples=[row]
 if(windowed){
  for(const dt of nearby){
   if(e.t+dt<frames[0].t||e.t+dt>frames.at(-1).t)continue
   samples.push({...inspect(playback(frames,e.t+dt),e,hero),dt})
  }
 }
 row.worst=samples.reduce((x,y)=>x.nearest<y.nearest?x:y)
 rows.push(row)
}
function regular(hero){
 const m=new Match({hero,easy:true,assist:true,bullet:false,solo:true})
 m.hit()
 let seen=0
 for(let i=0;i<5200&&!m.done;i++){
  if(m.focusWindow&&m.clash.at-m.t<=.096)m.focus()
  if(m.input&&m.input.quality==null&&m.left<=.119&&!powered(m.input.action))m.hit()
  m.tick(1/120)
  while(seen<m.events.length){
   const e=m.events[seen]
   if(windowed&&m.records.at(-1).t<e.t+.035&&!m.done)break
   seen++
   if(e.kind==='hit')check('regular',hero,m.records,e)
  }
 }
}
const originalRandom=Math.random
let state=seed>>>0
Math.random=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296)
try{
 for(let run=0;run<runs;run++)for(let id=0;id<heroes.length;id++){
  regular(id)
  for(const mode of ['solo','combo','versus']){
   const clip=trySkill(id,0,0,mode)
   if(!clip){nullCount++;continue}
   for(const e of clip.events)check(mode,id,clip.frames,e)
  }
 }
}finally{Math.random=originalRandom}
const mm=x=>Math.round(x*1000)
const range=(xs,key)=>[Math.min(...xs.map(r=>r[key])),Math.max(...xs.map(r=>r[key]))].map(mm).join('..')
console.log('seed',seed,'runs',runs,'hits',rows.length,'including deflections',broken,'unavailable clips',nullCount)
console.log('action        hits    signed gap   palm gap     min digits  anchor max  worst sampled')
for(const name of new Set(rows.map(r=>r.action))){
 const xs=rows.filter(r=>r.action===name)
 const hand=(attacking(name)||serving(name))&&name!=='pokey'
 console.log(name.padEnd(13),String(xs.length).padStart(4),range(xs,'nearest').padStart(12),(hand?range(xs,'palm'):'').padStart(12),String(mm(Math.min(...xs.map(r=>r.digits)))).padStart(10),String(mm(Math.max(...xs.map(r=>r.anchor)))).padStart(10),String(mm(Math.min(...xs.map(r=>r.worst.nearest)))).padStart(12))
}
for(const mode of ['regular','solo','combo','versus']){
 const xs=rows.filter(r=>r.mode===mode)
 console.log(mode,xs.length,'gap',range(xs,'nearest'),'over 12 mm',xs.filter(r=>Math.abs(r.nearest)>.012).length)
}
for(const r of rows){
 if(!detail&&Math.abs(r.nearest)<=.012&&r.worst.nearest>=-.018)continue
 const {mode,hero,action,event:e,p}=r
 console.log(mode,hero,'t',e.t.toFixed(3),'p',e.i,action,r.zone,mm(r.nearest),'anchor xyz',r.error.toArray().map(mm).join('/'),'phase ms',r.phaseError.toFixed(1),'pose',p.action,'mix',p.transition.toFixed(2),'miss',p.miss.toFixed(2),'exit',p.exitSpeed.toFixed(1),'worst',mm(r.worst.nearest),'at ms',mm(r.worst.dt??0))
}
assert.equal(nullCount,0)
assert.ok(rows.length&&rows.every(r=>Math.abs(r.nearest)<.012),'contact exceeds 12 mm')
