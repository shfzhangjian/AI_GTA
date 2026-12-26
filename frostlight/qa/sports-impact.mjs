// Trigger collisions with steering input alone. Include animated equipment
// and narrow-phase corrections so an early correction cannot hide a strike.
import assert from 'node:assert/strict'
import {Group,Scene} from 'three'
import {equipment,makeTrack} from '../src/tracks.js'
import {sports} from '../src/sports.js'
import {clearances} from '../src/clearance.js'
import {prepareImpact,recover} from '../src/impacts.js'
import {createPerson} from '../src/people.js'

const scene=new Scene(),land={tracks:[0,1,2].map(i=>makeTrack(scene,i,()=>{})),crowd:[]}
const rides=sports(scene,land),clearance=clearances(land)
function exercise(id,start,end,steer,kind,count){
  const minimum={}
  const dt=1/60
  const players=Array.from({length:4},(_,i)=>{
    const p={i,person:createPerson(i),camera:new Group(),gear:equipment(0xf24838),shade:new Group(),
      run:{g:{id},sim:rides.start(id,i,0)},falls:[],slowest:Infinity}
    prepareImpact(p)
    return p
  })
  for(let n=0;n<8/dt;n++){
    const t=n*dt
    for(const p of players){
      p.turn=p.i===0&&t>=start&&t<end?steer:0
      recover(p,dt)
      const s=p.state=p.run.sim.update(dt,{x:p.turn,y:1},t,p.reaction)
      p.impact(s.impact)
      p.person.root.position.copy(s.position)
      p.person.root.rotation.set(s.tilt||0,s.yaw,s.roll||0,'YXZ')
      p.camera.position.copy(s.camera)
      if(id===2){
        p.gear[2].position.copy(s.ground)
        p.gear[2].rotation.copy(p.person.root.rotation)
      }
    }
    rides.contacts(players,[],dt)
    for(const p of players){
      const r=p.reaction,s=p.state
      if(r?.fall){
        if(p.falls.at(-1)!==r)p.falls.push(r)
        p.slowest=Math.min(p.slowest,s.speed)
      }
      p.person.update(s.mode,t,s.speed,p.turn,{activity:id,tuck:1,impact:r})
    }
    clearance(players,[],dt)
    for(const [name,d] of Object.entries(clearance.audit()))minimum[name]=Math.min(minimum[name]??5,d)
    for(const p of players){
      const q=p.person.root.position
      assert.ok([...q,...p.person.root.quaternion].every(Number.isFinite))
      for(const b of players)if(b.i<p.i)assert.ok(q.distanceTo(b.person.root.position)>1.10)
    }
  }
  for(const p of players){
    if(p.i<count){
      assert.equal(p.falls[0]?.kind,kind)
      assert.ok(p.slowest<.4)
      assert.ok(!p.reaction?.fall&&p.state.speed>2)
    }
    p.run.sim.destroy?.()
  }
  if(kind==='player')assert.equal(players[0].falls[0].side,-players[1].falls[0].side)
  for(const [part,d] of Object.entries(minimum))
    assert.ok(d>=-1e-5, `${id} ${kind} ${part}: overlap ${-d}m`)
  console.log(id,kind,players.map(p=>p.falls.length),minimum)
}
exercise(2,2,2.7,-1,'player',2)
exercise(2,2,4,1,'rail',1)
exercise(3,.5,1.3,1,'player',4)
exercise(3,2,2.7,-1,'rail',1)
exercise(3,2,4,1,'post',1)
