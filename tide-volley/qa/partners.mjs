import {duetSample,reaction} from '../src/reactions.js'
import assert from 'node:assert/strict'
import {heroes,cast,shieldMove} from '../src/roster.js'
import {Match,playback} from '../src/match.js'
import {powered} from '../src/teams.js'
import {combos,pairing,matchup,guards,schools,beats} from '../src/pairs.js'
import {capture} from '../src/clips.js'
let seed=2501
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
assert.equal(combos.length,28)
assert.equal(new Set(combos.map(c=>c.name)).size,28)
for(const [i,hero] of heroes.entries()){
 const partners=heroes.map((_,j)=>pairing(i,j)).filter(Boolean)
 assert.equal(new Set(partners.map(c=>c.style)).size,7)
 assert.equal(beats(hero.skill).length,2)
}
for(const a of Object.keys(schools)){
 assert.equal(guards.reduce((n,g)=>n+matchup(a,g),0),0)
}
function play(m,goal){
 m.hit()
 for(let i=0;i<6400&&!m.done;i++){
  if(m.focusWindow&&m.clash.at-m.t<=.230)m.focus()
  if(m.input&&!powered(m.input.action)&&m.input.quality==null&&m.left<=.118)m.hit()
  m.tick(1/120)
  if(goal&&m.highlight?.e.duel)return m.highlight.e.duel
 }
 if(goal)throw Error('No clash in '+m.ids+' '+m.events.map(e=>e.action))
 assert(m.done)
}
const lines=new Set()
for(const combo of combos){
 for(const pair of [combo.pair,combo.pair[1]+combo.pair[0]]){
  const hero=Number(pair[0]),mate=Number(pair[1])
  const greetings=[0,0]
  const m=new Match({hero,mate,assist:true,solo:true,easy:true,cinematic:true,bullet:true},(kind,e)=>{
   if(kind!=='gesture')return
   const h=e.side===1?m.celebration:m.celebration.away
   const idx=e.side===1?0:1
   assert.equal(e.move,h.score.steps[greetings[idx]++].kind)
   const [a,b]=h.team.map(i=>m.p[i])
   const [u,v]=duetSample(h.ids,h.loss,(m.t-h.meet)/h.score.length,m.t)
   assert.equal(a.action,'five');assert.equal(b.action,'five')
   assert(Math.abs(a.phase-.55)<.0001)
   assert(Math.abs(Math.hypot(a.x-b.x,a.z-b.z)-Math.abs(u.x-v.x))<1e-5)
   assert(Math.abs(a.y-u.y)<.00001)
   assert(a.face.smile>0&&b.face.smile>0)
   assert(e.loss===h.loss)
  })
  assert.equal(new Set(m.ids).size,4)
  assert.deepEqual(m.ids.slice(0,2),[hero,mate])
  m.duo[0]=100;assert(m.combine())
  play(m)
  assert.deepEqual(greetings,[2,m.celebration.away.steps.length])
  const clip=capture(m,0,0),h=clip.highlight
  assert.equal(h.action,'tandem')
  const f=playback(clip.frames,h.t)
  assert.deepEqual(clip.ids,m.ids)
  assert.equal(f.link.combo.name,combo.name)
  assert.equal(f.p[h.i].combo.id,combo.id)
  assert.equal(f.link.bend,combo.bend)
  assert.equal(m.won,1)
  assert.equal(m.pairs[0],1)
  const landed=m.landing
  assert(Math.abs(landed.x-combo.x)<.21&&Math.abs(landed.z+combo.z)<.21,'landing '+combo.name)
  lines.add([combo.period,combo.x,combo.z,f.link.flight,f.link.bend].join())
 }
}
assert.equal(lines.size,28)
const seen={break:0,save:0,counter:0}
for(const school of Object.keys(schools)){
 for(const guard of guards){
  const hero=heroes.findIndex(h=>h.skill===school),rival=heroes.findIndex(h=>h.skill===guard)
  const [mate,op]=heroes.map((_,i)=>i).filter(i=>i!==hero&&i!==rival)
  const m=new Match({hero,mate,rivals:[rival,op],easy:true,assist:true})
  m.charge=[0,-1000,100,-1000]
  m.meter=100;m.power()
  const c=play(m,true)
  assert.equal(c.school,school);assert.equal(c.guard,guard)
  assert(Math.abs(c.boost-.56)<.04)
  assert.equal(c.outcome,matchup(school,guard)>0?'break':shieldMove(guard)?'counter':'save')
  seen[c.outcome]++
 }
}
console.log('56 ordered lineups, 28 combinations, 7 motions per athlete, celebrations, encouragements and replay verified. Same assist, 16 counter matchups',seen)
const seenSteps=new Set()
for(const c of combos){
 const ids=[...c.pair].map(Number),r=reaction(ids)
 assert.equal(r,reaction([...ids].reverse()))
 seenSteps.add(r.steps.map(s=>s.kind).join(' '))
 for(const loss of [true,false]){
  const a=duetSample(ids,loss,0),b=duetSample(ids,loss,1)
  for(const p of a)assert(Math.abs(p.face.yaw)<.02)
  if(loss){assert(a[1].face.sad>.8&&b[1].face.smile>.3);assert(a[1].face.pitch<-.31)}
  const m=new Match({hero:ids[0],mate:ids[1],assist:true,easy:true,cinematic:true,bullet:true})
  m.flight={v:{x:0,z:0}};m.ball={x:2,y:.1,z:loss?5:-6}
  m.scorePoint()
  let tick=0
  while(!m.done&&tick++<1000)m.tick(1/120)
  assert(m.done)
  assert.equal(m.celebration.loss,loss)
  assert.equal(m.celebration.away.loss,!loss)
  assert(m.celebration.steps.every(s=>s.played)&&m.celebration.away.steps.every(s=>s.played))
  assert(m.p.every(p=>p.face.smile>0&&p.gesture&&Math.abs(p.face.yaw)<.1))
 }
}
assert.equal(seenSteps.size,28)
for(let i=0;i<8;i++)assert.equal(new Set(combos.filter(c=>c.pair.includes(i)).map(c=>reaction([...c.pair].map(Number)).steps[1].kind)).size,7)
console.log('28 distinct routines, 7 finishes per player, both sides in all 56 score states verified.')
