import * as T from 'three'
import {V} from '../src/shared.js'
import {sports} from '../src/sports.js'
import {makeTrack} from '../src/tracks.js'
import assert from 'node:assert/strict'

const scene=new T.Scene(),land={tracks:[0,1,2].map(i=>makeTrack(scene,i,()=>{}))}
const rides=sports(scene,land)
function run(id,rate,press){
  const players=[0,1,2,3].map(i=>({
    i,run:{g:{id},sim:rides.start(id,i,0)},
    person:{root:new T.Group()},camera:new T.Group(),
    gear:[new T.Group(),new T.Group(),new T.Group()],shade:new T.Group()
  }))
  let frame=0,coast=0,minGap=Infinity
  const dt=1/rate
  while(frame<rate*75&&coast<rate*4){
    const t=frame*dt
    for(const p of players){
      if(p.done)continue
      const x=press&&t<2?(p.i<2?-1:1):0
      const state=p.state=p.run.sim.update(dt,{x,y:1,held:false,press:false},t)
      if(state.done)p.done={time:t,score:state.score}
      p.camera.position.copy(state.camera)
      p.person.root.rotation.y=state.yaw
      p.person.root.position.copy(state.position)
      p.shade.position.copy(state.ground||state.position)
      if(id<3)p.gear[id].position.copy(state.ground)
    }
    rides.contacts(players,[],dt)
    for(const p of players){
      const pos=p.person.root.position
      assert.ok([...pos,...p.camera.position].every(Number.isFinite))
      if(id<3){
        const track=land.tracks[id],center=track.at(p.state.progress*track.length)
        assert.ok(Math.abs(pos.x-center.x)<track.half-.96)
        assert.ok(Math.abs(pos.x-p.gear[id].position.x)<.0001)
      }else assert.ok(Math.hypot((pos.x-43)/22.1,(pos.z-31)/14)<1.0001)
      for(const b of players)if(p.i<b.i){
        const q=b.person.root.position
        minGap=Math.min(minGap,Math.hypot(pos.x-q.x,pos.z-q.z))
      }
    }
    if(players.every(p=>p.done))coast++
    frame++
  }
  assert.ok(coast>=rate*4,'All four should finish')
  assert.ok(minGap>(id===1?1.72:1.1),'Visible riders must stay separated')
  for(const p of players){
    assert.equal(p.state.score,p.done.score)
    if(id===3)assert.ok(p.person.root.position.x>33,'Skater must vacate finish')
    p.run.sim.destroy?.()
  }
  return minGap
}

for(const rate of [30,60,120]){
  for(const id of [1,2,3]){
    const min=Math.min(run(id,rate,false),run(id,rate,true))
    console.log({id,rate,minimumSeparation:min.toFixed(3)})
  }
}
