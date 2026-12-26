import assert from 'node:assert/strict'
import {Match,playback} from '../src/match.js'
import {capture,trySkill} from '../src/clips.js'
import {powered} from '../src/teams.js'
import {isSpecial} from '../src/roster.js'

let seed=6785
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const setup=(hero,bullet=false)=>new Match({hero,easy:true,assist:true,bullet})
function play(m,boost,round=false){
 if(m.server===0)m.hit()
 let assisted=false
 for(let i=0;i<12000&&!m.done;i++){
  if(boost&&m.focusWindow&&m.clash.at-m.t<.101){
   assert.equal(m.hit(),'focus')
   assert.equal(m.focus(),false)
   assisted=true
  }
  if(m.input&&!powered(m.input.action)&&m.input.quality==null&&m.left<=.12)m.hit()
  if(round!==false){
   if(m.meter>=100&&!m.paired&&!m.armed&&round%2)m.power()
   else if(m.duo[0]>=100&&!m.paired&&!m.armed&&round%2===0)m.combine()
  }
  m.tick(1/120)
 }
 assert(m.done)
 for(const e of m.events){
  if(isSpecial(e.action))assert.equal(e.action,m.lineup[e.i].skill)
  if(e.action==='tandem'){
   const prev=m.events[m.events.indexOf(e)-1]
   assert.equal(prev.action,'relay')
   assert.equal(prev.i,e.i^1)
   assert(Math.abs(e.t-prev.t-e.combo.period)<1e-5)
  }
 }
 return assisted
}
for(let id=0;id<8;id++){
 for(const mode of ['solo','combo','versus']){
  const c=trySkill(id,0,0,mode)
  assert(c?.trial)
  const h=c.highlight,frame=playback(c.frames,h.t)
  assert.equal(frame.p[h.i].action,h.action)
  if(mode==='combo'){
   assert(frame.link)
   assert.equal(h.action,'tandem')
   assert(c.start<frame.link.start)
   assert.equal(playback(c.frames,frame.link.start).p[frame.link.setter].action,'relay')
  }
  if(mode==='versus'){
   assert.equal(frame.clash?.outcome,['break','counter','save','break'][id%4])
   assert.equal(h.duel.defense,h.i)
   assert(h.duel.resolved)
   const attack=c.events.find(e=>e.i===h.duel.attack&&powered(e.action))
   assert(attack&&attack.t<h.t)
  }
 }
}
// Same pairing with no input, and again with a successful assist.
for(const pair of [false,true])for(const boost of [false,true]){
 const m=setup(0,true)
 assert(!m.combine())
 m.charge[2]=100
 if(pair){m.duo[0]=100;assert(m.combine())}
 else {m.meter=100;assert(m.power())}
 assert.equal(play(m,boost),boost)
 const c=capture(m,0,0)
 assert.equal(c.highlight.duel.outcome,boost?'break':'counter')
 assert.equal(m.won,boost?1:-1)
 assert.equal(m.pairs[0],Number(pair))
 assert.equal(m.casts[2],1)
 assert.equal(m.duels[boost?0:1],1)
 if(pair)assert(c.start<playback(c.frames,c.highlight.t).link.start)
}
for(const id of [1,2])for(const boost of [false,true]){
 const m=setup(id)
 m.duo[1]=100;m.meter=100;m.power()
 assert.equal(play(m,boost),boost)
 const e=m.events.find(e=>e.duel)
 assert.equal(e.duel.move,'tandem')
 assert.equal(e.duel.outcome,!boost?'break':id===2?'save':'counter')
 if(!boost)assert.equal(m.won,-1)
 if(boost&&id===2)assert(m.rally>m.events.indexOf(e)+1)
}
const used=new Set()
for(let id=0;id<8;id++){
 const m=setup(id)
 for(let n=0;n<15;n++){
  play(m,true,n)
  for(const e of m.events)if(e.i&&isSpecial(e.action))used.add((e.i===1?'mate':'rival')+e.action)
  m.next()
 }
 console.log('Natural matches',id,'casts',m.casts,'combos',m.pairs,'duels',m.duels)
 assert(m.casts.every(n=>n>0))
 assert(m.pairs.every(n=>n>0))
}
assert.equal(used.size,16)
console.log('Both teams cast all eight signatures, assisted and unassisted outcomes, link order, seek and trials OK.')
