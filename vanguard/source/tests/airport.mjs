import assert from 'node:assert/strict'
import {command,createGame,snapshot,step} from '../src/sim.js'
import {dropPose} from '../src/airbridge.js'

// Play the same simulation path as the first airport replay. No stat changes,
// clock skips, synthetic events or spawning units directly in the test.
const g=createGame({mapId:22,seed:1,difficulty:0})
const start=snapshot(g)
assert.equal(g.map.scenario.type,'airport')
assert.equal(start.defense.phase,'prepare')
assert.equal(start.defense.total,6)
assert.equal(start.defense.countdown,10)
assert.deepEqual(new Set(start.entities.filter(u=>u.kit&&u.team===0).map(u=>u.kit)),new Set(['aa','jam','uav','at']))

for(const u of g.entities.filter(u=>u.kind==='infantry')){
  assert.ok(!g.structures.some(b=>Math.hypot(b.x-u.x,b.z-u.z)<b.r+u.r))
}

const planes=new Map(),drops=new Map(),landed=new Set(),attacked=new Set()
const waves=[],clear=[],fired=new Set()
let shielded=0,canopy=false,ropes=false,firstPacket
for(let i=0;i<6500&&g.winner===null;i++){
  step(g)
  const {airport,phase,remaining}=g.defense
  if(phase==='active'){
    const arriving=airport.transports.reduce((n,f)=>n+(f.team?f.count-f.released:0),0)
      +airport.drops.filter(q=>q.team).length
    const live=g.entities.filter(u=>u.wave===g.defense.wave&&u.hp>0&&!u.down).length
    assert.equal(remaining,live+arriving)
  }
  for(const q of airport.drops){
    const p=dropPose(q,g.time)
    assert.ok(Number.isFinite(p.x+p.y+p.z)&&p.y>=0&&p.open>=0&&p.open<=1)
    if(q.mode==='cargo'&&p.open>.99)canopy=true
    if(q.mode==='lift'&&p.y>2&&p.y<15)ropes=true
    assert.ok(!landed.has(q.id))
  }
  for(const e of g.events){
    if(e.type==='wave')waves.push(e.wave)
    if(e.type==='waveClear')clear.push(e.wave)
    if(e.type==='airlift'){
      const plane=g.byId.get(e.id)
      assert.ok(plane.air&&plane.airbridge===e.mode)
      const f=airport.transports.find(f=>f.id===e.id)
      planes.set(e.id,{...f})
      assert.ok(command(g,e.team,{type:'move',ids:[e.id],x:0,z:0}))
      assert.ok(command(g,e.team,{type:'control',id:e.id,dx:0,dz:0,yaw:0}))
    }
    if(e.type==='shot'||e.type==='missileLaunch'){
      fired.add(e.team)
      if(planes.has(e.target))attacked.add(e.target)
    }
    if(e.type==='death'&&planes.has(e.id)){
      const f=planes.get(e.id)
      if(f.team&&g.time<f.approach){
        assert.ok(attacked.has(e.id))
        assert.ok(!airport.transports.some(o=>o.id===e.id))
        assert.ok(![...drops.values()].some(q=>q.plane===e.id))
        shielded++
      }
    }
    if(e.type==='drop'){
      const q=airport.drops.find(q=>q.id===e.dropId)
      assert.equal(q.plane,e.id)
      assert.equal(q.team,planes.get(e.id).team)
      assert.ok(!drops.has(q.id))
      assert.equal(dropPose(q,q.until).y,0)
      drops.set(q.id,q)
    }
    if(e.type==='touchdown'){
      const q=drops.get(e.dropId),u=g.byId.get(e.id)
      assert.ok(!landed.has(e.dropId))
      assert.ok(g.time>=q.until&&g.time-q.until<.051)
      assert.ok(u&&u.kind==='infantry'&&u.team===q.team)
      if(u.team)assert.equal(u.wave,e.wave)
      landed.add(e.dropId)
    }
  }
  if(!firstPacket&&canopy&&ropes)firstPacket=snapshot(g)
  else if(g.events.length)snapshot(g)
}
assert.deepEqual(waves,[1,2,3,4,5,6])
assert.deepEqual(waves,clear)
assert.equal(g.winner,0)
assert.equal(g.defense.phase,'won')
assert.ok(g.defense.hq.hp>0&&g.defense.hq.hp<g.defense.hq.maxHp)
assert.deepEqual(fired,new Set([0,1]))
assert.ok(shielded>0)
assert.ok(canopy&&ropes)
// A cached LAN packet must still represent its original flight state, even
// after the host has landed all those soldiers and advanced through wave six.
const a=firstPacket.defense.airport
assert.ok(a.transports.length&&a.drops.length)
for(const f of a.transports){
  assert.ok(firstPacket.entities.some(e=>e.id===f.id&&e.airbridge===f.mode))
}
for(const mode of ['cargo','lift'])for(const team of [0,1]){
  assert.ok([...landed].some(id=>drops.get(id).team===team&&drops.get(id).mode===mode))
}
console.log('Airport: six waves,',planes.size,'flights,',shielded,'intercepted before release,',landed.size,'troops deployed')
