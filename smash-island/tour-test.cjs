const assert=require('node:assert/strict')
const {mission,track,route,opponent,finish}=require('./tour.js')
const {pathX}=require('./profiles.js')
const save={}
for(let p=0;p<4;p++){
 save.p=p
 const r=route(save)
 assert.equal(r.cleared,0)
 assert.equal(new Set([p,...[0,1,2].map(i=>opponent(p,i))]).size,4)
 for(let stage=0;stage<3;stage++){
  const quest=mission(stage)
  const m={people:[{energy:0}],quest,rally:1,ball:{}}
  function hit(kind,dir=1,effort=.9,j=0){
   m.ball={kind,tx:dir*3.55,effort,super:kind==='super'}
   return track(m,j,(player,n)=>player.energy+=n)
  }
  hit('super',1,1,1)
  assert.equal(quest.progress[1],0)
  if(stage===0){
   hit('flat',1,.8);assert.equal(quest.progress[0],0)
   hit('heavy');hit('heavy');assert.equal(m.people[0].energy,50)
   hit('super')
  }else if(stage===1){
   quest.wind=1
   hit('soft');hit('lob');assert.equal(m.people[0].energy,40)
   hit('super');assert.equal(quest.progress[1],0)
   hit('super',-1)
   for(const wind of [-1,1]){
    const b={sx:0,tx:1,wind}
    assert.equal(pathX(b,0),0);assert.equal(pathX(b,1),1)
    assert.equal(pathX(b,.5),.5+wind)
   }
  }else{
   assert.equal(quest.shield,2);assert.equal(hit('super').broken,true)
   m.rally=6;hit('super');assert.equal(quest.shield,0)
   assert.equal(hit('super').broken,false)
  }
  const retry=finish(r,quest,false)
  assert.equal(retry.bonus,50);assert.equal(retry.earned,6)
  assert.equal(r.cleared,stage)
  const win=finish(r,mission(stage),true)
  assert.equal(win.cup,stage===2)
  assert.equal(r.cleared,stage+1);assert.equal(r.stars[stage],7)
  assert.equal(finish(r,quest,true).cup,false)
  assert.equal(finish(r,quest,true).bonus,0)
 }
}
console.log('Tour events, challenges, first-time bonuses and progress for four athletes passed')
