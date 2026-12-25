import assert from 'node:assert/strict'
import {createGame,command,step,DEFS,buildError,snapshot} from '../src/sim.js'
import {isWater,coastDistance} from '../src/maps.js'
import {canStand} from '../src/navigation.js'
import {dockYaw} from '../src/naval.js'
import {brief,plan} from '../src/ai-tactics.js'
import {parseOrder} from '../src/ai-model.js'

const group=(g,team,kind)=>g.entities.filter(u=>u.team===team&&u.kind===kind)
const get=(g,team,kind)=>group(g,team,kind)[0]
const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
const send=(g,team,cmd)=>assert.equal(command(g,team,cmd),'',JSON.stringify(cmd))
for(let mapId=9;mapId<=20;mapId++){
  const g=createGame({mapId})
  const {type,bases,beaches,focus}=g.map.scenario
  assert.equal(g.bot.team,1)
  assert.deepEqual(snapshot(g),snapshot(createGame({mapId})))
  for(const u of g.entities){
    if(u.air)continue
    assert.ok(!g.entities.some(v=>!v.air&&v.id<u.id&&dist(u,v)<u.r+v.r),'overlap '+mapId+' '+u.kind)
    if(!DEFS[u.kind].building)assert.ok(canStand(g.nav,u.x,u.z,u.r,!!u.naval))
    if(u.kind!=='dock')assert.equal(isWater(g.map,u.x,u.z),!!u.naval)
  }
  for(const team of [0,1]){
    const home=get(g,team,'hq')
    assert.equal(dist(home,bases[team]),0)
    assert.equal(group(g,team,'hauler').length,2)
    for(const k of ['mine','airfield','lab','factory','sam'])assert.ok(get(g,team,k))
    assert.ok(g.players[team].cap>g.players[team].pop)
    const dock=get(g,team,'dock')
    if(type==='city'){
      assert.equal(dock,undefined)
      assert.ok(group(g,team,'tank').some(u=>dist(u,focus)<150&&u.order==='attackMove'))
      continue
    }
    const depth=coastDistance(g.map,dock.x,dock.z)
    assert.ok(depth>0&&depth<=32)
    assert.ok(isWater(g.map,dock.x+Math.sin(dock.yaw)*100,dock.z+Math.cos(dock.yaw)*100))
    assert.ok(get(g,team,'carrier'))
    assert.ok(get(g,team,'destroyer'))
    assert.ok(group(g,team,'fighter').some(u=>u.deck==='parked'))
    const ratio=g.players[team].pop/g.players[team].cap
    assert.ok(ratio>=.8&&ratio<=.9)
    if(type==='islands'){
      assert.equal(group(g,team,'landing').length,2)
      const active=g.entities.filter(u=>u.team===team&&dist(u,focus)<=360)
      for(const kind of ['destroyer','submarine','heli','usv'])assert.ok(active.some(u=>u.kind===kind))
      assert.equal(active.filter(u=>u.kind==='boat').length,3)
    }
    if(type==='islands'||type==='landing'&&team===1||type==='defend'&&team===0){
      const atShore=g.entities.filter(u=>u.team===team&&dist(u,beaches[team])<268)
      for(const kind of ['engineer','medic','turret','tank'])assert.ok(atShore.some(u=>u.kind===kind))
      assert.ok(atShore.filter(u=>['infantry','medic','engineer'].includes(u.kind)).length>=12)
    }
    assert.ok(buildError(g,g.map,team,'dock',home.x,home.z))
  }

  step(g,3)
  if(type==='city')assert.ok(g.events.some(e=>e.type==='shot'&&dist(e,focus)<160))
  if(type==='air')assert.ok(g.events.some(e=>e.type==='grenadeThrow'&&e.bomb))
  if(type==='islands')assert.ok(g.events.some(e=>e.type==='shot'&&dist(e,focus)<500))
  if(type==='defend'||type==='islands'){
    const drop=g.events.find(e=>e.type==='special'&&e.kind==='landing'&&e.team===1)
    assert.equal(drop.troops.length,5)
    for(const id of drop.troops){
      const u=g.byId.get(id)
      assert.equal(u.order,'attackMove')
      assert.ok(dist(u,beaches[0])<18)
      assert.ok(Math.hypot(u.tx-bases[0].x,u.tz-bases[0].z)<40)
    }
  }
  if(type==='landing'||type==='islands'){
    const ship=get(g,0,'landing'),cmd={type:'special',id:ship.id}
    assert.ok(command(g,1,cmd))
    send(g,0,cmd)
    assert.ok(command(g,0,cmd))
    const event=g.events.at(-1)
    assert.equal(event.troops.length,5)
    for(const id of event.troops){
      const u=g.byId.get(id)
      assert.ok(!isWater(g.map,u.x,u.z)&&dist(u,beaches[1])<18)
      assert.ok(!isWater(g.map,u.tx,u.tz))
    }
  }
  step(g,29)
  for(const p of g.players)assert.ok(p.delivered>0,'ore delivery on board '+mapId)
  const tower=createGame({mapId,defense:true})
  send(tower,0,{type:'nextWave'})
  if(g.map.geo)assert.ok(tower.events.some(e=>e.type==='special'&&e.kind==='landing'))
  const attacker=tower.entities.find(u=>u.wave)
  assert.ok(command(tower,1,{type:'move',ids:[attacker.id],x:100,z:100}))
  step(tower,22)
  assert.equal(tower.defense.phase,'prepare')
  assert.ok(tower.defense.bonus>0)
}

// Selecting red transfers only the opponent. The human's treasury, queues
// and landing commands must remain untouched. Test both scheduled arrivals
// under the normal game clock and with no assistance from a local model.
assert.equal(createGame({mapId:7,playerTeam:1}).bot.team,1)
assert.equal(createGame({mapId:10,playerTeam:1,defense:true}).bot,null)
assert.equal(createGame({mapId:10,playerTeam:1,ai:false}).bot,null)
for(let mapId=9;mapId<=20;mapId++){
  const g=createGame({mapId,playerTeam:1,ai:true})
  const {type}=g.map.scenario
  assert.equal(g.bot.team,0)
  step(g,5)
  if(type==='landing'||type==='islands'){
    const landed=g.events.find(e=>e.team===0&&e.type==='special'&&e.kind==='landing')
    assert.equal(landed.troops.length,5)
  }
  assert.ok(!g.events.some(e=>e.team===1&&e.type==='special'&&e.kind==='landing'))
  if(type==='islands'||type==='landing'||type==='defend'){
    for(const team of [0,1])assert.ok(g.events.some(e=>e.team===team&&e.type==='missileLaunch'&&e.kind==='missile'))
  }
  step(g,27)
  assert.ok(g.bot.n>0)
  assert.ok(g.events.some(e=>e.type==='spawn'&&e.team===0))
  assert.ok(!g.events.some(e=>e.type==='spawn'&&e.team===1))
  assert.ok(g.players.every(p=>p.delivered>0))
  assert.ok(g.players[0].tech.economy>0)
  assert.equal(g.players[1].tech.economy,0)
  if(!g.map.geo)continue
  for(const [wave,at] of [[1,35],[2,105]]){
    step(g,at-g.time-.05)
    assert.ok(!snapshot(g).events.some(e=>e.type==='reinforce'))
    const first=g.sequence
    step(g)
    const events=snapshot(g).events.filter(e=>e.type==='reinforce')
    assert.deepEqual(events.map(e=>e.team),[0,1])
    assert.ok(events.every(e=>e.wave===wave&&e.count>0))
    for(const u of g.entities.filter(u=>u.id>=first&&!u.air&&!DEFS[u.kind].building)){
      assert.ok(canStand(g.nav,u.x,u.z,u.r,!!u.naval))
      assert.ok(!g.entities.some(v=>v.id!==u.id&&!v.air&&!v.down&&dist(v,u)<(v.r+u.r)*.89))
    }
  }
}

// External commanders can only request the advertised action. A stale
// model reply cannot drop a second squad or take over an occupied vessel.
for(const team of [0,1]){
  const g=createGame({mapId:16,ai:false})
  const [front,rear]=group(g,team,'landing')
  const decide=()=>plan(snapshot(g),team,'land',g.map).cmd
  const {actions}=brief(snapshot(g),team)
  assert.equal(parseOrder('{"action":"land"}',actions).action,'land')
  assert.deepEqual(decide(),{type:'special',id:front.id})
  send(g,team,{type:'control',id:front.id,dx:0,dz:0,yaw:front.yaw})
  assert.deepEqual(decide().ids,[rear.id])
  send(g,team,{type:'release',id:front.id})
  send(g,team,decide())
  const advance=plan(snapshot(g),team,'advance',g.map).cmd
  assert.ok(advance.ids.some(id=>g.byId.get(id).kind==='infantry'))
  const own=get(g,team,'hq'),enemy=get(g,1-team,'hq')
  const homeTanks=group(g,team,'tank').filter(u=>dist(u,own)<dist(u,enemy))
  assert.ok(homeTanks.length>0&&homeTanks.every(u=>!advance.ids.includes(u.id)))
  const move=decide()
  assert.deepEqual(move.ids,[rear.id])
  const {x,z}=g.map.scenario.approach[1-team]
  assert.equal(move.x,x)
  assert.equal(move.z,z)
  send(g,team,move)
}
assert.throws(()=>parseOrder('{"action":"land"}',brief(snapshot(createGame({mapId:9})),0).actions))

// Build an additional shipyard, then verify that units leave along the
// local sea normal. The board includes coastlines that face away from +Z.
{
  // This test uses the tower deployment to keep both beaches empty.
  const t=createGame({mapId:12,defense:true})
  const p=t.map.scenario.beaches[0],yaw=dockYaw(t.map,p.x,p.z)
  const x=p.x+10*Math.sin(yaw),z=p.z+10*Math.cos(yaw)
  send(t,0,{type:'build',kind:'dock',x,z})
  const dock=group(t,0,'dock').at(-1)
  step(t,DEFS.dock.time)
  send(t,0,{type:'train',id:dock.id,kind:'boat'})
  step(t,DEFS.boat.time+.1)
  const boat=group(t,0,'boat').at(-1)
  assert.ok(isWater(t.map,boat.x,boat.z))
  assert.ok((boat.x-x)*Math.sin(dock.yaw)+(boat.z-z)*Math.cos(dock.yaw)>75)
}
console.log('Mission boards passed: deployment, urban combat, amphibious orders, AI landings, air raids, economy, shipyards and survival.')
