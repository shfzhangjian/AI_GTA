import assert from 'node:assert/strict'
import {Match,playback,offset} from '../src/match.js'
import {heroes,isSpecial} from '../src/roster.js'
import {capture,trySkill} from '../src/clips.js'
import {moves} from '../src/motions.js'
let seed=8322
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
for(const [hero,h] of heroes.entries()){
 const trial=trySkill(hero,0,h.kit)
 assert.equal(trial.highlight.action,h.skill)
 assert.equal(trial.hero,hero)
 let successes=0,peak=0,error=0,step=0,shots=0
 for(let j=0;j<24;j++){
  const opts={hero,solo:true,assist:true,bullet:j%2===0,easy:j%3!==0,passStyle:'auto'}
  const m=new Match(opts)
  assert(!m.power())
  if(j<8){m.meter=100;assert(m.power())}
  for(let k=0;k<6&&!m.specials;k++){
   m.hit()
   for(let n=0;n<14000&&!m.done;n++){
    if(m.meter>=100&&!m.armed&&!m.specials)m.power()
    if(m.input&&!isSpecial(m.input.action)&&m.left<.121)m.hit()
    const p=m.p[0], x=p.x,y=p.y,z=p.z,prior=m.specials
    m.tick(1/120)
    step=Math.max(step,Math.hypot(p.x-x,p.y-y,p.z-z))
    if(prior!==m.specials){
     const e=m.events.at(-1)
     assert.equal(e.action,h.skill)
     assert.equal(m.meter,0)
     assert(!m.armed)
     assert.equal(p.action,h.skill)
     assert(Math.abs(p.phase-moves[h.skill].contact)<.05)
     if(h.skill==='eclipse')assert(Math.abs(m.flight.bend)>1)
     if(['aegis','frost'].includes(h.skill)){assert(m.flight.v.z<0);assert.equal(m.blocks,1)}
     if(['zephyr','bloom'].includes(h.skill)){assert(m.flight.v.y>8);assert.equal(m.flight.action,'jumpset')}
     peak=Math.max(peak,e.speed)
     const delta=offset(h.skill,p.yaw)
     error=Math.max(error,Math.hypot(p.x+delta.x-e.at.x,p.y+delta.y-e.at.y,p.z+delta.z-e.at.z))
    }
   }
   assert(m.done,'unfinished rally')
   if(m.specials){
    const c=capture(m,0,h.kit)
    assert.equal(c.highlight.action,h.skill)
    const pose=playback(c.frames,c.highlight.t)
    assert.equal(pose.p[0].action,h.skill)
    assert.equal(c.events.filter(e=>isSpecial(e.action)).length,1)
    successes++
   }else m.next()
   shots++
  }
 }
 console.log(h.name,h.skill,{successes,peak,shots,step,error})
 assert.equal(successes,24)
 assert(step<.122,'abrupt step or landing')
}
