import assert from 'node:assert/strict'
import {createGame,command,step,snapshot} from '../src/sim.js'
import {plan,lane,run} from '../src/rooms.js'
import {setupDrill} from '../src/interior-drill.js'
import {roomCast,roomMove,structureHit,windowArc} from '../src/urban.js'
import {canStand} from '../src/navigation.js'

const game=(mapId=9)=>createGame({mapId,races:[0,1],seed:42,ai:false})
const infantry=(g,team)=>g.entities.filter(e=>e.team===team&&e.kind==='infantry')
const post=(g,b,units,type='assault')=>{
  assert.equal(command(g,units[0].team,{type,bid:b.bid,ids:units.map(u=>u.id)}),'')
  assert.ok(units.every(u=>u.garrison===b.bid))
}
const control=(g,u,dx,dz)=>command(g,u.team,{type:'control',id:u.id,dx,dz,yaw:Math.atan2(dx,dz)})
const explode=(g,u,b,x,z)=>structureHit(g,{emit(){}},u,{x:x+b.x,z:z+b.z,y:(b.y||0)+1},21,4,b.bid)
function walkTo(g,b,u,x,z){
  const n=Math.ceil(Math.hypot(b.x+x-u.x,b.z+z-u.z)/.15)
  for(let i=n;i>0;i--){
    const y=u.y
    roomMove(g,u,(b.x+x-u.x)/i,(b.z+z-u.z)/i)
    assert.ok(Math.abs(u.y-y)<.13)
  }
  assert.ok(Math.hypot(u.x-b.x-x,u.z-b.z-z)<.01)
}

// Exercise every flight in both directions, including tower roofs. Heights
// must interpolate continuously and agree with the snapshot on each landing.
for(const mapId of [9,18,19,21]){
  const g=game(mapId),b=g.urban.lots.reduce((a,b)=>b.h>a.h?b:a),a=plan(b)
  const u=infantry(g,0)[0]
  Object.assign(u,{x:b.x,z:b.z-b.r-1})
  assert.equal(control(g,u,0,1),'')
  post(g,b,[u])
  const go=(x,z)=>walkTo(g,b,u,x,z)
  go(0,-4.1)
  for(const sign of [1,-1]){
    for(let k=0;k<a.roof;k++){
      const f=sign===1?k:a.roof-1-k,s=run(f)*sign
      go(lane(f),-4.1*s)
      go(lane(f),0)
      assert.ok(u.stairs)
      assert.equal(u.floor,f)
      assert.ok(Math.abs(u.y-(b.y||0)-(a.Y[f]+a.Y[f+1])/2)<.01)
      go(lane(f),4.1*s)
      assert.ok(!u.stairs)
      assert.equal(u.floor,f+(sign===1?1:0))
    }
    const v=snapshot(g).entities.find(e=>e.id===u.id)
    assert.equal(v.roof,sign===1)
    assert.equal(v.floor,sign===1?a.roof:0)
  }
  go(0,-4.1)
  go(0,1.5-a.D)
  for(let i=0;i<13&&u.garrison;i++)roomMove(g,u,0,-.14)
  assert.ok(!u.garrison&&canStand(g.nav,u.x,u.z,u.r))
}

// A fresh match has intact partitions. Breaking one changes both the shot
// trace and foot collision, but must not mutate earlier or future snapshots.
{
  const g=game(),b=g.urban.lots[0],u=infantry(g,0)[0]
  Object.assign(u,{x:b.x-b.r-1,z:b.z})
  assert.equal(control(g,u,1,0),'')
  post(g,b,[u])
  const x=u.x-b.x
  const shot=()=>roomCast(g,u,0,1,0,15,u.y+1.25)
  assert.ok(shot()<3)
  for(let i=0;i<25;i++)roomMove(g,u,0,.13)
  assert.ok(u.z-b.z<2)
  const old=snapshot(g)
  explode(g,u,b,x,2.05)
  assert.ok(shot()>4)
  for(let i=0;i<25;i++)roomMove(g,u,0,.13)
  assert.ok(u.z-b.z>3)
  assert.ok(!old.urban.breaches.length)
  assert.equal(snapshot(g).urban.breaches[0].wall,-1)
  assert.equal(game().urban.breaches.length,0)
}

// Walking towards an exterior breach enters the building without an E
// command. The same sightline is blocked through an intact window sill.
{
  const g=game(),b=g.urban.lots[0],u=infantry(g,0)[0]
  Object.assign(u,{x:b.x-b.r-1,z:b.z+3})
  const behind={garrison:b.bid,wall:2,x:b.x-b.w*.5+1,z:u.z,y:.24,stance:'prone'}
  assert.equal(windowArc(behind,u,g),false)
  explode(g,u,b,-b.w*.5,3)
  assert.equal(windowArc(behind,u,g),true)
  assert.equal(control(g,u,1,0),'')
  step(g)
  assert.equal(u.garrison,b.bid)
  assert.equal(u.floor,0)
  assert.ok(u.control)
  const before=u.x
  assert.equal(control(g,u,1,0),'')
  step(g)
  assert.ok(u.x>before)
}

// Two teams must be able to contest a real occupied post. The assault
// should reach the second floor, fight there and continue up to the roof.
{
  const g=game(),b=g.urban.lots[0],squad=infantry(g,0).slice(0,5),guard=infantry(g,1)[0]
  for(const [i,u] of squad.entries())Object.assign(u,{x:b.x-b.r-1,z:b.z+i*.32})
  Object.assign(guard,{x:b.x+b.r+1,z:b.z,saved:true})
  post(g,b,[guard],'garrison')
  post(g,b,squad)
  const seen=new Set()
  let duel=false,death
  for(let i=0;i<1050;i++){
    step(g)
    for(const u of squad)if(u.garrison===b.bid)seen.add(u.floor)
    for(const e of g.events){
      if(e.type==='shot'&&e.target===guard.id&&squad.some(u=>u.id===e.id&&u.garrison===b.bid))duel=true
      if(e.type==='death'&&e.id===guard.id)death=e
    }
    if(duel&&death&&squad.some(u=>u.roof))break
  }
  assert.ok(duel&&death)
  assert.ok(Math.abs(death.x-b.x)<b.w/2&&death.y>=4)
  assert.equal(seen.size,plan(b).roof+1)
}
// A defender standing halfway up the stairs must not freeze an assault
// outside the first room. The squad must close, engage and continue upstairs.
{
  const g=game(),b=g.urban.lots.find(q=>q.x===-320&&q.z===-320)
  const guard=infantry(g,1)[0],squad=infantry(g,0).slice(0,5)
  Object.assign(guard,{x:b.x+b.r+1,z:b.z})
  assert.equal(control(g,guard,0,0),'')
  post(g,b,[guard])
  walkTo(g,b,guard,guard.x-b.x,-4.1)
  walkTo(g,b,guard,lane(0),-4.1)
  walkTo(g,b,guard,lane(0),0)
  assert.ok(guard.stairs&&guard.floor===0)
  for(const [i,u] of squad.entries())Object.assign(u,{x:b.x-b.r-1,z:b.z+i*.32})
  post(g,b,squad)
  let duel=false
  for(let i=0;i<410&&!squad.some(u=>u.floor===1);i++){
    if(guard.hp>0&&i%5===0)assert.equal(control(g,guard,0,0),'')
    step(g)
    duel||=g.events.some(e=>e.type==='shot'&&e.target===guard.id&&squad.some(u=>u.id===e.id))
    g.events.length=0
  }
  assert.ok(duel&&squad.some(u=>u.floor===1))
}

// Quick entry is opt-in and cannot reposition troops after play starts.
// A stationary player must not prevent the other four from clearing the hall.
{
  assert.equal(setupDrill(game(18),0),null)
  const late=game()
  step(late)
  assert.equal(setupDrill(late,0),null)
}
for(const team of [0,1]){
  const g=createGame({mapId:9,seed:42,playerTeam:team,ai:true,races:team?[1,0]:[0,1]})
  const original=g.entities.map(u=>u.id)
  const first=infantry(g,team)[0]
  assert.equal(setupDrill(g,team),first.id)
  assert.equal(setupDrill(g,team),null)
  assert.deepEqual(g.entities.map(u=>u.id),original)
  const squad=infantry(g,team).filter(u=>u.garrison===first.garrison)
  const foes=infantry(g,1-team).filter(u=>u.garrison===first.garrison)
  assert.equal(squad.length,5)
  assert.equal(foes.length,2)
  assert.ok(squad.every(u=>u.floor===0&&u.sweeping))
  assert.ok(foes.every(u=>u.floor===1&&!u.sweeping))
  const x=first.x,z=first.z,yaw=first.aim
  let firing=false,stairs=false
  for(let i=0;i<630;i++){
    if(i%5===0)assert.equal(command(g,team,{type:'control',id:first.id,dx:0,dz:0,yaw}),'')
    step(g)
    if(i<80)assert.ok(squad.every(u=>u===first||Math.hypot(u.x-x,u.z-z)>.8))
    stairs||=squad.some(u=>u.stairs)
    firing||=g.events.some(e=>e.type==='shot'&&squad.some(u=>u.id===e.id)&&foes.some(u=>u.id===e.target))
    g.events.length=0
    if(squad.some(u=>u.roof))break
  }
  assert.equal(first.x,x)
  assert.equal(first.z,z)
  assert.ok(first.control&&first.garrison)
  assert.ok(stairs&&firing&&squad.some(u=>u.roof))
}
console.log('Interior combat passed: bidirectional stairs, rooftops, FPS movement, blast openings, snapshot isolation, indoor assault and quick entry for either side.')

// Helicopter attack orders also need a clear line into the building. An
// operator's direct designation cannot see through an intact roof.
{
  const {airContact}=await import('../src/aviation.js')
  const g=game(),b=g.urban.lots[0],u=infantry(g,1)[0]
  Object.assign(u,{x:b.x+b.r+1,z:b.z})
  post(g,b,[u])
  const aircraft={x:u.x+1,z:u.z+1,y:b.h+64,kind:'heli'}
  assert.equal(airContact(g,aircraft,u),false)
  Object.assign(u,{x:b.x,z:b.z,y:b.h+(b.y||0),roof:true})
  assert.equal(airContact(g,aircraft,u),true)
}

// A breached shell may replace its batched facade on consecutive frames.
// Even before the next world snapshot arrives the first draw must be burned.
{
  const {Batch}=await import('../src/city-render.js')
  const {roomView}=await import('../src/rooms-render.js')
  const {Group,MeshBasicMaterial}=await import('three')
  const b=game().urban.lots[0],id=b.bid
  const block={b,damage:0},group=new Group(),mat=new MeshBasicMaterial()
  const update=roomView(group,new Map([[id,block]]),Batch,mat,null,
    (b,hidden)=>{b.triangles=hidden})
  const scene={view:{x:b.x,z:b.z},state:{entities:[],
    urban:{rubble:[],scars:[{id,hp:.12}],breaches:[]}}}
  for(let i=1;i<=2;i++){
    scene.state.urban.breaches.push({id,part:i,floor:0,at:i})
    update(scene)
    assert.equal(group.children.length,1)
    const mesh=group.children[0]
    assert.ok(mesh.geometry.attributes.damage.array.every(v=>v>.7))
    update(scene)
    assert.equal(group.children[0],mesh)
  }
  scene.view.x+=300
  update(scene)
  assert.equal(group.children.length,0)
  mat.dispose()
  console.log('Burned facade retained on first draw, rebuild and LOD change.')
}
