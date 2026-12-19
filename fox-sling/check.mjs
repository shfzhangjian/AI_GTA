import assert from 'node:assert/strict'
import {round,step,predict,P} from './physics.js'
function play(level,shots){
 const s=round(level,()=>{},()=>{},()=>{})
 const original=Array.from(s.pieces,b=>({...b.position}))
 for(let i=0;i<600;i++)s.tick()
 const shift=Math.max(...Array.from(s.pieces,(b,i)=>Math.hypot(b.position.x-original[i].x,b.position.y-original[i].y)/P))
 assert(shift<.08, 'tower moves '+level+' '+shift)
 for(let [x,y] of shots){
  if(s.result)break
  s.fire(x,y)
  for(let i=0;s.shot&&i<900;i++){
   s.tick()
   if(s.shot&&i<48&&!s.hit){
    let a=predict(x,y,(i+1)*step)
    assert(Math.hypot(a.x-s.shot.position.x/P,a.y-s.shot.position.y/P)<.001)
   }
  }
  assert(!s.shot)
 }
 return [s.result,s.targets,s.score,s.shots]
}
for(let i=0;i<5;i++){
 const miss=play(i,Array(5).fill([.5,1]))
 assert.equal(miss[0],'loss')
 let wins=0
 for(const shot of [[2,1.1],[2.12,.96],[2.33,.86],[1.91,1.51],[2.21,1.23],[2.49,.87]]){
 const [result,targets]=play(i,[shot,[2.3,.93],[2,1.43],[2.31,1.07],[2.48,.98]])
 if(result==='win'){assert.equal(targets,0);wins++}
 }
 assert(wins>0)
 console.log('Level',i+1,'passed;',wins,'winning sequences')
}
