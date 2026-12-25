import assert from 'node:assert/strict'
import {DEFS, TECH, GRENADE, grenadeLaunch, missileLock, createGame, command, snapshot, step, buildError, bombImpact} from '../src/sim.js'
import {route,clearSegment,canStand} from '../src/navigation.js'
import {createMap, isWater, HALF_W, HALF_H, BASE_X, BASE_Z,coastZ} from '../src/maps.js'

const first=(g,kind,team=0)=>g.entities.find(e=>e.team===team && e.kind===kind)
const ok=(g,cmd,team=0)=>assert.equal(command(g,team,cmd),'')
const invalid=(g,cmd,team=0)=>assert.ok(command(g,team,cmd))
const tick=(g,n)=>{for(let i=0;i<n;i++)step(g,.05)}
const near=(a,b,eps=.001)=>assert.ok(Math.abs(a-b)<eps, a+' expected near '+b)

assert.equal(HALF_W*2*1.25,21600)
assert.equal(HALF_H*2*1.25,16200)
for(let mapId=0;mapId<9;mapId++){
  const g=createGame({mapId,seed:753,ai:false})
  assert.ok(g.nav.cells.size<10000,'sparse world index')
  assert.equal(g.players[0].pop,g.players[1].pop)
  assert.equal(g.players[0].cap,mapId>=7?117:94)
  assert.equal(first(g,'hq').x,-BASE_X)
  for(const u of g.entities.filter(e=>!e.air&&!DEFS[e.kind].building)){
    assert.ok(canStand(g.nav,u.x,u.z,u.r,!!u.naval),'spawn collision '+[mapId,u.id])
  }
  const dock=first(g,'dock'),scout=first(g,'scout')
  assert.equal(!!dock,[1,4,6,7,8].includes(mapId))
  invalid(g,{type:'train',id:first(g,'hq').id,kind:'boat'})
  if(dock){
    const boat=first(g,'boat')
    for(const side of [0,1]){
      const u=first(g,'boat',side),tx=side?-BASE_X:BASE_X,tz=coastZ(g.map,tx)+177
      const path=route(g.nav,u,tx,tz)
      assert.ok(path.length)
      let prev=u
      for(const p of path){
        assert.ok(isWater(g.map,p.x,p.z)&&clearSegment(g.nav,prev.x,prev.z,p.x,p.z,u.r,true))
        prev=p
      }
      assert.ok(Math.hypot(prev.x-tx,prev.z-tz)<1)
    }
    ok(g,{type:'train',id:dock.id,kind:'boat'})
    ok(g,{type:'move',ids:[boat.id],x:boat.x+800,z:boat.z+900})
    const x=dock.x-330,z=coastZ(g.map,x)+10
    ok(g,{type:'build',kind:'dock',x,z})
    invalid(g,{type:'build',kind:'dock',x,z:z-500})
  }
  const army=g.entities.filter(e=>!e.team&&e.kind==='scout')
  ok(g,{type:'move',ids:army.map(e=>e.id),x:-3020,z:810})
  const from={x:scout.x,z:scout.z}
  tick(g,160)
  assert.ok(Math.hypot(scout.x-from.x,scout.z-from.z)>20)
  if(dock)assert.ok(g.events.some(e=>e.type==='spawn'&&e.kind==='boat'))
  if([1,3,7].includes(mapId))assert.ok(g.events.some(e=>e.type==='shot'))
  const state=snapshot(g)
  assert.deepEqual(JSON.parse(JSON.stringify(state)),state)
  assert.equal(snapshot(g).events.length,0)
}
assert.deepEqual(createMap(5,42),createMap(5,42))
assert.notDeepEqual(createMap(5,42),createMap(5,43))
{
  const g=createGame({mapId:5,ai:false,edits:[{kind:'clear'},{kind:'rock',x:0,z:480}]})
  const e=first(g,'scout')
  Object.assign(e,{x:-210,z:480})
  ok(g,{type:'move',ids:[e.id],x:210,z:480})
  for(let i=0;i<740;i++){step(g);assert.ok(canStand(g.nav,e.x,e.z,e.r,false))}
  assert.equal(e.order,'idle')
  near(e.x,210,.25)
}
{
  const g=createGame({ai:false}),p=g.players[0]
  const hq=first(g,'hq'), factory=first(g,'factory'),lab=first(g,'lab')
  const untouched=snapshot(g)
  const build={type:'build',kind:'reactor',x:-3800,z:1240}
  assert.equal(buildError(untouched,g.map,0,build.kind,build.x,build.z),'')
  invalid(g,{...build,x:hq.x,z:hq.z})
  invalid(g,{...build,x:71,z:53})
  invalid(g,{...build,kind:'hq'})
  ok(g,build)
  invalid(g,build)
  const reactor=g.entities.at(-1)
  assert.equal(reactor.progress,0)
  assert.equal(p.cap,94)
  tick(g,180)
  assert.equal(reactor.progress,1)
  near(reactor.hp,reactor.maxHp)
  assert.equal(p.cap,108)
  assert.ok(p.income>untouched.players[0].income)
  const before=p.credits
  const train={type:'train',kind:'tank',id:factory.id}
  invalid(g,{...train,id:hq.id})
  ok(g,train)
  near(p.credits,before-DEFS.tank.cost)
  assert.equal(p.pop,63)
  ok(g,{type:'cancel',id:factory.id,index:0})
  near(p.credits,before)
  assert.equal(p.pop,60)
  ok(g,{type:'rally',id:factory.id,x:-3730,z:1260})
  ok(g,train)
  tick(g,160)
  const tank=g.entities.at(-1)
  assert.equal(tank.kind,'tank')
  assert.equal(tank.order,'move')
  assert.equal(p.pop,63)
  assert.equal(factory.queue.length,0)
  const old=tank.maxHp
  const research={type:'research',key:'armor',id:lab.id}
  ok(g,research)
  invalid(g,research)
  tick(g,320)
  assert.equal(p.tech.armor,1)
  assert.equal(tank.maxHp,Math.round(old*1.2))
  near(tank.hp,tank.maxHp)
  for(let i=1;i<TECH.armor.max;i++){
    ok(g,research)
    tick(g,320)
    assert.ok(snapshot(g).entities.every(e=>e.hp<=e.maxHp))
  }
  invalid(g,research)
  const money=p.credits,deliveries=p.delivered||0
  lab.hp-=80
  ok(g,{type:'repair',ids:[lab.id]})
  assert.ok(lab.repairing)
  tick(g,50)
  assert.equal(lab.repairing,false)
  near(lab.hp,lab.maxHp)
  near(p.credits,money+(p.delivered||0)-deliveries+2.5*p.income-80*.18)
  invalid(g,{type:'repair',ids:[lab.id]})
  const worker=first(g,'engineer')
  Object.assign(worker,{x:factory.x,z:factory.z+21})
  factory.hp-=70
  tick(g,140)
  near(factory.hp,factory.maxHp)
}

{
  const g=createGame({ai:false,mapId:5,edits:[{kind:'clear'}]})
  const u=first(g,'infantry'),enemy=first(g,'infantry',1)
  Object.assign(u,{x:-3,z:0})
  Object.assign(enemy,{x:3,z:0})
  const input={type:'control',id:u.id,dx:0,dz:0,yaw:Math.atan2(enemy.x-u.x,enemy.z-u.z),pitch:0,fire:true}
  ok(g,input)
  tick(g,1)
  assert.equal(g.events.find(e=>e.type==='shot'&&e.id===u.id).target,enemy.id)
  ok(g,{...input,pitch:1})
  tick(g,5)
  ok(g,{...input,pitch:1})
  tick(g,6)
  const shots=g.events.filter(e=>e.id===u.id && e.type==='shot')
  assert.equal(shots.length,2)
  assert.equal(shots[1].target,null)
  ok(g,{type:'release',id:u.id})
  assert.equal(u.order,'idle')
  const scout=first(g,'scout')
  const start={x:scout.x,z:scout.z}
  ok(g,{...input,id:scout.id,dx:9999,dz:9999,fire:false})
  tick(g,40)
  const distance=Math.hypot(scout.x-start.x,scout.z-start.z)
  assert.ok(distance>1 && distance<DEFS.scout.speed*.55)
  assert.equal(scout.moving,false)
  tick(g,2)
  assert.equal(scout.order,'idle')
  const tank=first(g,'tank')
  ok(g,{...input,id:scout.id,fire:false})
  ok(g,{...input,id:tank.id,fire:false})
  assert.equal(scout.order,'idle')
  assert.equal(tank.order,'control')
}

{
  const g=createGame({ai:false})
  const rival=first(g,'tank',1).id, scout=first(g,'scout').id, factory=first(g,'factory').id
  const state=snapshot(g)
  for(const cmd of [null,42,{type:'train',id:factory,kind:'__proto__'},
    {type:'research',id:first(g,'lab').id,key:'toString'},
    {type:'cancel',id:factory,index:-1},{type:'move',ids:[rival],x:0,z:0},
    {type:'attack',ids:[scout],target:scout},{type:'build',kind:'turret',x:Infinity,z:0},
    {type:'control',id:rival,dx:0,dz:1,yaw:0,fire:true},{type:'control',id:scout,dx:0,dz:1,yaw:NaN},
    {type:'move',ids:[scout],x:NaN,z:1},{type:'control',id:factory,dx:0,dz:1,yaw:0},
    {type:'release',id:rival},{type:'rally',id:factory,x:0,z:-99999},
    {type:'move',ids:Array(500).fill(scout),x:0,z:0}]) invalid(g,cmd)
  assert.deepEqual(snapshot(g),state)
  g.players[0].credits=0
  invalid(g,{type:'train',id:factory,kind:'tank'})
  g.players[0].credits=5000
  for(let i=0;i<6;i++)ok(g,{type:'train',id:factory,kind:'beam'})
  invalid(g,{type:'train',id:factory,kind:'scout'})
  for(let i=0;i<3;i++)ok(g,{type:'train',id:g.structures.find(e=>!e.team&&e.kind==='factory'&&e.id!==factory).id,kind:'tank'})
  invalid(g,{type:'train',id:g.structures.find(e=>!e.team&&e.kind==='factory'&&e.id!==factory).id,kind:'tank'})
}

const rangeGame=(edits=[])=>createGame({mapId:5,seed:911,edits:[{kind:'clear'},...edits],ai:false})
const place=(g,kind,team,x,z)=>Object.assign(first(g,kind,team),{x,z})
const view=(u,options={})=>({type:'control',id:u.id,dx:0,dz:0,yaw:Math.PI/2,pitch:0,fire:false,...options})

{
  // Hip fire falls short; ADS reaches a distant unit and slows the operator.
  const g=rangeGame(),u=place(g,'infantry',0,0,0),enemy=place(g,'infantry',1,222,0)
  ok(g,view(u,{fire:true}))
  tick(g,1)
  assert.equal(g.events.find(e=>e.id===u.id&&e.type==='shot').target,null)
  ok(g,view(u,{dx:1,sprint:true}))
  tick(g,5)
  near(u.x,DEFS.infantry.speed*1.65*.25)
  assert.ok(snapshot(g).entities.find(e=>e.id===u.id).sprinting)
  const before=u.x
  ok(g,view(u,{dx:1,aim:true,fire:true,sprint:true}))
  tick(g,6)
  near(u.x-before,DEFS.infantry.speed*.55*.30)
  const s=snapshot(g),shooter=s.entities.find(e=>e.id===u.id)
  assert.ok(shooter.aiming&&!shooter.sprinting)
  assert.ok(s.events.some(e=>e.id===u.id && e.type==='shot' && e.target===enemy.id && e.damage>0))
}

{
  const g=rangeGame([{kind:'tree',x:0,z:550}])
  const u=place(g,'infantry',0,-24,655),victim=place(g,'infantry',1,0,655)
  assert.ok(snapshot(g).entities.find(e=>e.id===victim.id).cover)
  ok(g,view(u,{fire:true}))
  tick(g,1)
  near(victim.maxHp-victim.hp,DEFS.infantry.damage*1.2*.65)
}

{
  const g=rangeGame(),u=place(g,'infantry',0,0,0)
  const victim=place(g,'infantry',1,16,0),adjacent=place(g,'scout',1,18.5,2.8)
  const friend=place(g,'scout',0,7,2)
  victim.cooldown=adjacent.cooldown=10
  const toss={type:'grenade',id:u.id,yaw:Math.PI/2,pitch:0}
  invalid(g,toss,1)
  invalid(g,{...toss,id:first(g,'hq').id})
  invalid(g,{...toss,pitch:NaN})
  ok(g,view(u))
  ok(g,toss)
  invalid(g,toss)
  const launch=grenadeLaunch(u,toss.yaw,toss.pitch)
  const release=snapshot(g)
  assert.equal(release.grenades.length,1)
  const id=release.grenades[0].id
  assert.ok(release.events.some(e=>e.type==='grenadeThrow' && e.grenade===id))
  tick(g,5)
  const flight=snapshot(g).grenades[0]
  near(flight.x,launch.x+launch.vx*.25)
  near(flight.y,launch.y+launch.vy*.25-GRENADE.gravity*.25**2/2)
  tick(g,26)
  const blast=snapshot(g)
  assert.equal(blast.grenades.length,0)
  const impact=blast.events.find(e=>e.type==='grenadeBlast' && e.grenade===id)
  assert.ok(impact && impact.damage>0)
  assert.ok(impact.hits.some(h=>h.target===victim.id))
  assert.ok(impact.hits.some(h=>h.target===adjacent.id))
  assert.equal(friend.hp,friend.maxHp)
  assert.equal(u.hp,u.maxHp)
  assert.ok(blast.entities.find(e=>e.id===u.id).grenadeCooldown>0)
  tick(g,GRENADE.reload*20)
  ok(g,toss)
}

{
  const g=rangeGame([{kind:'rock',x:0,z:550}]),u=place(g,'tank',0,-111,550)
  ok(g,{type:'grenade',id:u.id,yaw:Math.PI/2,pitch:0})
  tick(g,12)
  const hit=g.events.find(e=>e.type==='grenadeBlast')
  assert.ok(hit && hit.x<10 && hit.y>.5,'wall blocks a launched grenade')
}

{
  const g=rangeGame(),u=place(g,'missile',0,0,0),target=place(g,'scout',1,330,0)
  assert.equal(missileLock(g,u,Math.PI/2,0)?.id,target.id)
  assert.equal(missileLock(g,u,-Math.PI/2,0),null)
  ok(g,view(u,{fire:true,aim:true}))
  tick(g,1)
  const fired=snapshot(g),rocket=fired.missiles[0]
  assert.equal(rocket.target,target.id)
  assert.ok(fired.events.some(e=>e.type==='missileLaunch'&&e.missile===rocket.id))
  target.yaw=0 // Start aligned with the intended crossing.
  ok(g,{type:'move',ids:[target.id],x:330,z:99},1)
  tick(g,20)
  const arc=snapshot(g).missiles[0]
  assert.ok(arc.y>7 && arc.z>0 && arc.tz>3,'missile follows moving target')
  tick(g,33)
  const s=snapshot(g),blast=s.events.find(e=>e.type==='missileBlast')
  assert.equal(s.missiles.length,0)
  assert.ok(blast?.hits.some(h=>h.target===target.id&&h.damage>100))
  assert.ok(blast.z>6 && blast.missile===rocket.id)
  assert.ok(u.cooldown>0)
}
{
  const g=rangeGame(),u=place(g,'missile',0,0,0),victim=place(g,'tank',1,25,1.5)
  const order={type:'bombard',ids:[u.id],x:25,z:0}
  invalid(g,order,1)
  invalid(g,{...order,x:7500})
  ok(g,order)
  invalid(g,order)
  assert.equal(g.missiles[0].target,null)
  tick(g,50)
  assert.ok(victim.hp<victim.maxHp)
  assert.ok(g.events.some(e=>e.type==='missileBlast'&&e.target===victim.id))
}

{
  const g=rangeGame(),airport=first(g,'airfield')
  const types=['heli','fighter','bomber']
  for(const kind of types) {
    invalid(g,{type:'train',kind,id:first(g,'hq').id})
    ok(g,{type:'train',kind,id:airport.id})
  }
  ok(g,{type:'train',kind:'medic',id:first(g,'hq').id})
  ok(g,{type:'rally',id:airport.id,x:-58,z:10})
  tick(g,840)
  for(const kind of [...types,'medic']){
    assert.equal(g.entities.filter(u=>!u.team&&u.kind===kind).length,2)
    assert.ok(g.events.some(e=>e.type==='spawn'&&e.kind===kind))
  }
  tick(g,600)
  ok(g,{type:'build',kind:'airfield',x:-3975,z:1185})
  ok(g,{type:'build',kind:'sam',x:-3790,z:1020})
  tick(g,320)
  for(const kind of ['sam','airfield'])
    assert.ok(g.entities.filter(e=>!e.team&&e.kind===kind&&e.progress===1).length===2)
}

{
  // Direct control uses bounded turn rates and independent vertical movement.
  const g=rangeGame(),pilot=first(g,'fighter')
  const {x,y,z,yaw}=pilot
  invalid(g,view(pilot,{climb:Infinity}))
  invalid(g,{type:'grenade',id:pilot.id,yaw,pitch:0})
  invalid(g,{type:'launch',id:pilot.id,yaw,pitch:0})
  invalid(g,{type:'flare',id:pilot.id},1)
  const steer=view(pilot,{dx:1,dz:0,yaw:yaw-.85,climb:1})
  ok(g,steer)
  tick(g,1)
  assert.ok(Math.abs(pilot.yaw-yaw)<=DEFS.fighter.turn*.05+.001)
  for(let i=0;i<6;i++){ok(g,steer);tick(g,5)}
  assert.ok(pilot.y>y+3&&pilot.speed>7&&Math.hypot(pilot.x-x,pilot.z-z)>15)
  const top=pilot.y
  for(let i=0;i<12;i++){ok(g,{...steer,climb:-1});tick(g,5)}
  assert.ok(pilot.y<top-2)
  const e=snapshot(g).entities.find(u=>u.id===pilot.id)
  assert.ok(e.air&&e.y>0&&e.speed>0&&Number.isFinite(e.pitch)&&Number.isFinite(e.roll))
  const chopper=first(g,'heli')
  ok(g,view(chopper,{climb:1}))
  tick(g,7)
  assert.ok(chopper.y>DEFS.heli.altitude)
  assert.equal(chopper.speed,0)
  ok(g,{type:'release',id:chopper.id})
}

{
  // A SAM cannot fire at land units. Decoys redirect a missile in flight.
  const g=rangeGame(),sam=first(g,'sam')
  const heli=place(g,'heli',1,sam.x+30,sam.z-3)
  invalid(g,{type:'attack',ids:[sam.id],target:first(g,'tank',1).id})
  ok(g,{type:'attack',ids:[sam.id],target:heli.id})
  ok(g,view(heli),1)
  tick(g,1)
  const p=g.missiles.find(m=>m.source===sam.id)
  assert.equal(p?.target,heli.id)
  assert.ok(p.ty>heli.y)
  ok(g,{type:'flare',id:heli.id},1)
  const heat=snapshot(g)
  assert.ok(heat.events.some(e=>e.type==='flare'&&e.id===heli.id))
  assert.ok(heat.missiles.some(m=>m.id===p.id&&m.target===null&&m.lost))
  invalid(g,{type:'flare',id:heli.id},1)
  assert.equal(missileLock(g,sam,Math.PI/2,.12),null)
}

{
  const g=createGame({mapId:4,ai:false}),boat=first(g,'boat')
  const heli=place(g,'heli',1,boat.x+12,boat.z)
  ok(g,{type:'attack',ids:[boat.id],target:heli.id})
  tick(g,1)
  const shot=g.events.find(e=>e.type==='shot'&&e.id===boat.id)
  assert.ok(shot?.target===heli.id && shot.ty>heli.y && shot.damage>0)
}

// Real production chain: build a carrier in each harbor, commission a
// fighter, launch it while moving, recover and re-launch under RTS orders.
for(const mapId of [1,4,6,7,8]){
  const g=createGame({mapId,ai:false})
  const last=kind=>g.entities.findLast(e=>!e.team&&e.kind===kind)
  const hq=first(g,'dock')
  ok(g,{type:'train',id:hq.id,kind:'carrier'})
  tick(g,480)
  const ship=last('carrier')
  assert.ok(ship?.naval&&isWater(g.map,ship.x,ship.z))
  invalid(g,{type:'train',id:ship.id,kind:'tank'})
  ok(g,{type:'train',id:ship.id,kind:'fighter'})
  tick(g,260)
  const jet=last('fighter')
  assert.equal(jet.deck,'parked')
  assert.equal(jet.carrier,ship.id)
  const deckPos=()=>{
    near(jet.x,ship.x-72*Math.sin(ship.yaw)-9.6*Math.cos(ship.yaw))
    near(jet.z,ship.z-72*Math.cos(ship.yaw)+9.6*Math.sin(ship.yaw))
    near(jet.y,DEFS.carrier.deckHeight)
  }
  deckPos()
  ok(g,{type:'move',ids:[ship.id],x:-2200,z:ship.z+355})
  ok(g,{type:'deck',id:ship.id})
  invalid(g,{type:'deck',id:jet.id})
  tick(g,20)
  assert.ok(ship.speed>0 && jet.deck==='takeoff' && jet.deckProgress>0)
  tick(g,85)
  assert.ok(!jet.deck && jet.y>6)
  ok(g,{type:'deck',id:jet.id})
  tick(g,20)
  assert.equal(jet.deck,'landing')
  tick(g,360)
  assert.equal(jet.deck,'parked')
  deckPos()
  ok(g,{type:'move',ids:[jet.id],x:0,z:0})
  tick(g,110)
  assert.ok(!jet.deck&&jet.y>6)
}
{
  const g=createGame({mapId:7,ai:false})
  const sub=first(g,'submarine'),red=first(g,'submarine',1),landing=first(g,'landing')
  for(const kind of ['drone','usv','jammer','hauler'])invalid(g,view(first(g,kind)))
  invalid(g,{type:'special',id:sub.id},1)
  ok(g,{type:'special',id:landing.id})
  invalid(g,{type:'special',id:landing.id})
  const squad=g.events[0].troops.map(id=>g.byId.get(id))
  assert.equal(squad.length,5)
  const z=squad[0].z
  ok(g,{type:'special',id:sub.id})
  invalid(g,{type:'special',id:sub.id})
  for(let i=0;i<24;i++){ok(g,view(sub));step(g)}
  assert.ok(sub.submerged&&sub.y<-2)
  assert.equal(squad[0].z,z)
  assert.equal(missileLock(g,sub,Math.PI/2,0,true),red)
  assert.equal(missileLock(g,sub,Math.PI/2,0),null)
  const cmd={type:'torpedo',id:sub.id,yaw:Math.PI/2,pitch:0}
  ok(g,cmd)
  invalid(g,cmd)
  const torpedo=snapshot(g).missiles.find(p=>p.source===sub.id&&p.torpedo)
  assert.equal(torpedo.target,red.id)
  assert.ok(torpedo.y<0)
  tick(g,260)
  assert.ok(g.events.some(e=>e.type==='intercept'))
  assert.ok(squad.every(u=>u.z<z-8))
  tick(g,500)
  assert.ok(g.events.some(e=>e.torpedo&&e.type==='missileBlast'))
  assert.ok(g.players.every(p=>p.delivered>0&&p.trips>=1))
}
{
  const g=createGame({mapId:7,ai:true})
  const ship=first(g,'carrier')
  for(let i=0;i<90;i++){
    const yaw=ship.yaw
    ok(g,view(ship,{dx:.94,dz:-.32,yaw:1.9}))
    step(g)
    assert.ok(Math.abs(ship.yaw-yaw)<.004)
    assert.ok(Math.abs(ship.vx*Math.cos(ship.yaw)-ship.vz*Math.sin(ship.yaw))<.001)
  }
  assert.ok(ship.speed>2&&ship.speed<DEFS.carrier.speed)
  assert.ok(g.events.some(e=>e.type==='deck'&&e.team===1))
  tick(g,110)
  assert.ok(g.events.some(e=>e.type==='special'&&e.troops&&e.team===1))
  assert.ok(g.events.some(e=>e.type==='deck'&&e.phase==='airborne'&&e.team===1))
}
{
  const g=rangeGame(),jet=first(g,'fighter')
  const target=place(g,'fighter',1,jet.x+1100,jet.z)
  const shot={type:'launch',id:jet.id,yaw:Math.PI/2,pitch:0}
  assert.equal(missileLock(g,jet,shot.yaw,shot.pitch),target)
  ok(g,shot)
  invalid(g,shot)
  assert.equal(g.missiles[0].target,target.id)
  const bomber=first(g,'bomber'),impact=bombImpact(bomber)
  assert.ok(impact.time>6&&impact.time<9)
  ok(g,view(bomber,{fire:true}))
  tick(g,1)
  const bomb=g.grenades.find(e=>e.bomb)
  assert.ok(bomb)
  tick(g,170)
  const blast=g.events.find(e=>e.type==='grenadeBlast'&&e.grenade===bomb.id)
  assert.ok(blast&&blast.y<.2)
}
console.log('Scale and simulation passed: nine maps, sparse routes, combat, flight, carrier recovery, submarines, landings, logistics, drones, production and validation.')
