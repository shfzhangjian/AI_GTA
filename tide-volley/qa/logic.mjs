import {Match,playback} from '../src/match.js'
import assert from 'node:assert/strict'
let seed=54386
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
for (let easy of [true,false]){
 let player=0,op=0,r=0,kinds={},N=150
 for(let j=0;j<N;j++){
  const m=new Match({easy,assist:true,bullet:true},(kind,e)=>{
   if(kind==='hit')kinds[e.i+e.action]=(kinds[e.i+e.action]||0)+1
  })
  m.hit()
  for(let n=0;n<10000&&!m.done;n++){
   m.tick(1/120)
   if(m.input&&m.left<.125&&j>0)m.hit()
   assert.ok(Number.isFinite(m.ball.y))
  }
  assert.ok(m.done,'round unfinished')
  if(!j)assert.equal(m.won,-1)
  player+=m.score[0];op+=m.score[1];r+=m.rally
  for(let t=m.t-3;t<m.t;t+=.035)assert.ok(Number.isFinite(playback(m.records,t).p[0].x))
 }
 console.log(easy,player,op,r/N,kinds)
}
