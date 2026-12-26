import {Match} from '../src/match.js'
import {powered} from '../src/teams.js'
import assert from 'node:assert/strict'
let seed=3222779
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
let rounds=0,stats={hits:0,links:0,duels:0,counters:0,breaks:0,saves:0,longest:0}
for(let k=0;k<72;k++){
 const m=new Match({hero:k%8,mate:(k%8+1+(Math.floor(k/8)%7))%8,easy:!!(k&4),assist:!!(k%5),bullet:!!(k&8)})
 for(let i=0;i<8;i++){
  const chance=Math.random();m.aim=1-i%3;m.depth=1-(i+2)%3
  m.serveType=['serve','float','sky','under','jumpfloat'][k%5]
  m.style=['roll','cut','pokey','spike'][i%4]
  for(let j=0;j<15000&&!m.done;j++){
   if(m.state==='wait'&&m.server===0)m.hit()
   if(m.duo[0]===100&&chance<.45&&!m.paired&&!m.armed)m.combine()
   else if(m.meter===100&&!m.armed&&!m.paired)m.power()
   if(chance>.75&&m.canBlock)m.block()
   if(m.input&&!powered(m.input.action)&&m.input.quality==null&&m.left<=.14)m.hit()
   if(chance<.69&&m.focusWindow&&m.clash.at-m.t<.128)m.focus()
   m.tick(1/120,{x:m.aim,z:-1})
   assert(Number.isFinite(m.ball.x+m.ball.y+m.ball.z))
  }
  assert(m.done)
  assert.equal(m.score[0]+m.score[1],i+1)
  rounds++
  stats.hits+=m.rally
  stats.longest=Math.max(stats.longest,m.rally)
  for(const e of m.events){
   if(e.duel){
    stats.duels++
    stats[e.duel.outcome+'s']++
   }
   if(e.action==='tandem')stats.links++
  }
  m.next()
 }
}
assert.equal(stats.duels,stats.counters+stats.breaks+stats.saves)
assert(stats.links>0&&stats.breaks>0&&stats.saves>0&&stats.counters>0)
console.log(rounds,stats)
