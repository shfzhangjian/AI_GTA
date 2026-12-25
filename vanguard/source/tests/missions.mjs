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
    assert.ok(ratio>=.78&&ratio<=.9)
    if(type==='islands'){
      assert.equal(group(g,team,'landing').length,3)
      const active=g.entities.filter(u=>u.team===team&&dist(u,focus)<=360)
      for(const kind of ['destroyer','submarine','heli','usv'])assert.ok(active.some(u=>u.kind===kind))
      assert.equal(active.filter(u=>u.kind==='boat').length,3)
    }
    if(type==='islands'||type==='landing'&&team===1||type==='defend'&&team===0){
      const atShore=g.entities.filter(u=>u.team===team&&dist(u,beaches[team])<268)
      for(const kind of ['engineer','medic','turret','tank'])assert.ok(atShore.some(u=>u.kind===kind))
      assert.equal(atShore.filter(u=>u.bunker).length,2)
      const cover=snapshot(g).entities.filter(u=>u.team===team&&u.kind==='infantry'&&u.cover&&dist(u,beaches[team])<200)
      assert.ok(cover.length>=8,'defenders in trenches on '+mapId)
      assert.ok(atShore.filter(u=>['infantry','medic','engineer'].includes(u.kind)).length>=12)
    }
    assert.ok(buildError(g,g.map,team,'dock',home.x,home.z))
  }

  step(g,3)
  if(type==='city')assert.ok(g.events.some(e=>e.type==='shot'&&dist(e,focus)<160))
  if(type==='air')assert.ok(g.events.some(e=>e.type==='grenadeThrow'&&e.bomb))
  if(type==='islands')assert.ok(g.events.some(e=>e.type==='shot'&&dist(e,focus)<500))
  for(const coast of g.fronts||[]){
    const attackers=g.entities.filter(u=>u.team!==coast)
    const transports=attackers.filter(u=>u.assault)
    assert.deepEqual(transports.map(u=>u.assault),[1,2,3])
    assert.equal(attackers.filter(u=>u.battery).length,3)
    assert.ok(!attackers.some(u=>!u.air&&!u.naval&&dist(u,beaches[coast])<600))
    assert.ok(transports.every(u=>u.autoLand&&u.cargo===7&&u.order==='idle'&&
      coastDistance(g.map,u.x,u.z)>=u.r&&dist(u,beaches[coast])>160))
    assert.ok(!g.events.some(e=>e.type==='special'&&e.troops))
    assert.ok(command(g,coast,{type:'special',id:transports[0].id}))
  }
  const firstSalvo=mapId===11?g.missiles.filter(p=>g.byId.get(p.source)?.battery):null
  step(g,29)
  if(firstSalvo){
    assert.equal(firstSalvo.length,3)
    for(const p of firstSalvo){
      const burst=g.events.find(e=>e.type==='missileBlast'&&e.missile===p.id)
      assert.ok(burst&&dist(burst,beaches[1])<500,'Long Cape rockets clear the friendly shipyard')
    }
  }
  for(const p of g.players)assert.ok(p.delivered>0,'ore delivery on board '+mapId)
  for(const coast of g.fronts||[]){
    const ship=g.entities.find(u=>u.team!==coast&&u.assault===1),s=snapshot(g)
    assert.ok(ship&&!ship.cargo&&ship.landedAt>20)
    const squad=s.entities.filter(u=>u.landingFrom===ship.id)
    assert.deepEqual(squad.map(u=>u.kind),['tank','scout','infantry','infantry','infantry','engineer','medic'])
    const [transport]=s.entities.filter(u=>u.id===ship.id)
    assert.ok(command(g,ship.team,{type:'special',id:ship.id}))
    for(const [i,u] of squad.entries()){
      assert.ok(u.landedAt===transport.landedAt&&u.landingSlot===i)
      assert.ok(!isWater(g.map,u.x,u.z)&&dist(u,beaches[coast])<23)
      assert.equal(u.hp,u.maxHp)
    }
  }
  if(g.fronts?.length){
    step(g,28)
    if(mapId===10){
      const arrivals=g.events.filter(e=>e.type==='reinforce')
      assert.deepEqual(arrivals.map(e=>e.team),[0,1])
      const carrier=g.entities.find(u=>u.kind==='carrier'&&u.relief===1&&u.team===1)
      assert.ok(carrier&&carrier.hp<carrier.maxHp)
      const impacts=g.events.filter(e=>e.type==='missileBlast'&&e.kind==='missile'&&e.target===carrier.id)
      assert.ok(impacts.length>=3)
      assert.ok(g.events.some(e=>e.type==='deck'&&e.carrier===carrier.id&&e.phase==='airborne'))
    }
    for(const coast of g.fronts){
      const drops=g.events.filter(e=>e.team!==coast&&e.type==='special'&&e.kind==='landing')
      assert.equal(drops.length,2,'successive landings on '+mapId)
      assert.ok(drops.every(e=>e.troops.length===7))
      assert.ok(Math.hypot(drops[0].tx-drops[1].tx,drops[0].tz-drops[1].tz)>40)
    }
  }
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
  assert.ok(!g.events.some(e=>e.type==='special'&&e.kind==='landing'))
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
    // Fortify the player HQ after the first wave. A completely unattended
    // defense can lose to the new missile batteries before the second one.
    if(wave===1&&g.fronts?.length){
      send(g,1,{type:'research',key:'armor',id:get(g,1,'lab').id})
    }else if(wave===2&&g.fronts?.length){
      assert.equal(g.players[1].tech.armor,1)
      assert.equal(get(g,1,'hq').maxHp,Math.round(DEFS.hq.hp*1.25*1.2)*3)
    }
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
  assert.equal(decide(),null)
  assert.ok(!front.autoLand)
  send(g,team,{type:'release',id:front.id})
  assert.equal(decide(),null)
  send(g,team,{type:'special',id:front.id})
  assert.ok(front.autoLand)
  assert.ok(rear.autoLand&&rear.order==='idle')
  // Inspect the first disembarkation. Later the entire fire team can
  // be occupied carrying a casualty, and must be left out of the attack.
  for(let i=0;i<600&&!g.entities.some(u=>u.landingFrom===front.id&&u.kind==='infantry'&&!u.unloading);i++)step(g)
  const own=get(g,team,'hq'),enemy=get(g,1-team,'hq')
  const advance=plan(snapshot(g),team,'advance',g.map).cmd
  assert.ok(advance.ids.some(id=>g.byId.get(id).kind==='infantry'))
  const homeTanks=group(g,team,'tank').filter(u=>dist(u,own)<dist(u,enemy))
  assert.ok(homeTanks.length>0&&homeTanks.every(u=>!advance.ids.includes(u.id)))
  assert.equal(decide(),null)
  assert.ok(rear.autoLand&&rear.order==='move')
  step(g,1)
  const next=plan(snapshot(g),team,'advance',g.map).cmd
  assert.ok(next.ids.every(id=>!g.byId.get(id).evac&&!g.byId.get(id).down))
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

// A live battle, without injecting damage, teleporting transports or forcing
// victory. Link launch / intercept / impact by projectile ID on the authority.
{
  const g=createGame({mapId:10,seed:42,difficulty:1,races:[0,1]})
  const rockets=new Set(),stopped=new Set(),landed=new Set()
  let carrier,disabled,jetHits=0,torpedo,sunk,secured
  for(let i=0;i<82*20;i++){
    step(g)
    carrier??=g.entities.find(u=>u.kind==='carrier'&&u.relief&&u.team===1)
    for(const e of g.events){
      if(e.team===0&&e.type==='special'&&e.troops)landed.add(e.id)
      if(e.type==='missileLaunch'&&e.kind==='missile'&&e.target===carrier?.id&&g.time<41)rockets.add(e.missile)
      if(e.type==='intercept'&&rockets.has(e.missile)){
        assert.equal(e.target,carrier.id)
        stopped.add(e.missile)
      }
      if(e.type==='deckDisabled'&&e.id===carrier?.id){
        assert(rockets.has(e.missile)&&!stopped.has(e.missile))
        assert(carrier.deckDisabled)
        assert(!disabled)
        disabled=g.time
        const work=carrier.queue[0]?.progress
        assert.match(command(g,1,{type:'train',id:e.id,kind:'fighter'}),/甲板/)
        assert.match(command(g,1,{type:'deck',id:e.id}),/甲板/)
        assert.equal(carrier.queue[0]?.progress,work)
      }
      if(e.type==='missileBlast'&&e.target===carrier?.id){
        assert(!stopped.has(e.missile))
        if(e.kind==='fighter'&&e.damage>0){assert(disabled<g.time);jetHits++}
        if(e.torpedo&&e.kind==='submarine'&&e.damage>0)torpedo=e.id
      }
      if(e.type==='death'&&e.id===carrier?.id)sunk={at:g.time,killer:e.killer}
      if(e.type==='beachhead'){
        assert.equal(landed.size,3)
        assert(e.count>=2&&e.team===0&&e.secured&&e.bonus>0)
        assert(!secured)
        secured=e
      }
    }
    g.events=[]
    if(i===1050){
      const u=snapshot(g).entities.find(u=>u.id===carrier.id)
      assert(u.deckDisabled&&Number.isFinite(u.deckHitX)&&Number.isFinite(u.deckHitZ))
    }
  }
  assert(rockets.size>=6&&stopped.size>0&&stopped.size<rockets.size)
  assert(jetHits>=1&&torpedo&&sunk.killer===torpedo)
  assert(secured.securedAt>sunk.at&&g.winner===null)
  const [head]=snapshot(g).beachheads
  assert(head.secured&&head.progress===1&&head.securedAt===secured.securedAt)
}

// A deck closure stops work already in progress. A pilot on approach waves
// off, and an aircraft on the catapult stays aboard until repair completes.
for(const landing of [false,true]){
  const g=createGame({mapId:7,seed:42,ai:false})
  const ship=get(g,0,'carrier'),jet=g.entities.find(u=>u.carrier===ship.id)
  send(g,0,{type:'train',kind:'fighter',id:ship.id})
  send(g,0,{type:'deck',id:ship.id})
  if(landing){
    step(g,5)
    send(g,0,{type:'deck',id:jet.id})
    assert.equal(jet.deck,'landing')
  }
  const progress=ship.queue[0].progress
  Object.assign(ship,{deckDisabled:true,deckRestore:.95,hp:ship.maxHp*.945})
  step(g)
  assert.equal(ship.queue[0].progress,progress)
  assert.equal(jet.deck,landing?null:'parked')
  assert.match(command(g,0,{type:'deck',id:jet.id}),/甲板/)
  if(!landing)for(const type of ['move','attack','attackMove','control']){
    assert.match(command(g,0,{type,id:jet.id,ids:[jet.id],dx:0,dz:0,yaw:0,x:0,z:0,target:get(g,1,'hq').id}),/甲板/)
  }
  send(g,0,{type:'repair',ids:[ship.id]})
  step(g,1)
  assert(!ship.deckDisabled&&ship.queue[0].progress>progress)
  assert.equal(g.events.filter(e=>e.type==='deckReady'&&e.id===ship.id).length,1)
  send(g,0,{type:'deck',id:jet.id})
  assert.equal(jet.deck,landing?'landing':'takeoff')
}
console.log('Joint strike, deck damage, recovery and beachhead control passed.')
