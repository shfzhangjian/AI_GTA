import assert from 'node:assert/strict'
import {command,createGame,snapshot,step} from '../src/sim.js'
import {coastDistance,isWater} from '../src/maps.js'

const game=options=>createGame({mapId:21,seed:42,races:[0,1],...options})
const wings=['北辰舰队','东部编队','岚湾联队','南部编队']
const manifest=['tank','scout','infantry','infantry','infantry','engineer','medic']
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const transports=g=>g.entities.filter(e=>e.team===0&&e.assault)

// No human orders, teleportation, damage injection or clock skips during this
// run. Track actual hulls and projectile IDs all the way to the result.
const g=game({ai:true})
const q=g.quartet,{lanes,ports,cityTarget}=g.map.scenario
const patrol=g.byId.get(q.patrol),lab=g.byId.get(q.city)
const initial=snapshot(g)
assert.equal(g.bot.team,1)
assert.equal(initial.quartet.deadline,1440)
assert.equal(q.fronts.length,4)
assert.equal(patrol.kind,'destroyer')
assert.equal(lab.kind,'lab')
assert.ok(distance(lab,cityTarget)<30)
assert.ok(!g.reserves&&!g.beachheads,'ordinary reserve timer and beach scoring stay off')
assert.ok(g.entities.filter(u=>!u.team&&!u.air&&!u.naval).every(u=>u.x<0))
assert.ok(!g.entities.some(u=>u.landingFrom))
const ferry=new Map()
for(const [i,f] of q.fronts.entries()){
  assert.equal(f.force,wings[i])
  assert.ok(!f.secured&&f.hold===0&&distance(f,lanes[i])<1)
  assert.ok(g.entities.some(u=>u.bunker&&u.team===1&&u.lane===i))
  const ships=transports(g).filter(e=>e.lane===i)
  assert.ok(ships.length>=2)
  for(const u of ships){
    assert.equal(u.wing,f.force)
    assert.deepEqual(u.manifest,manifest)
    assert.ok(u.cargo===manifest.length&&u.loadingUntil>0&&u.depart>=u.loadingUntil)
    assert.ok(coastDistance(g.map,u.x,u.z)>=u.r&&distance(u,ports[i])<140)
    assert.ok(distance(u,u.ramp.end)>4000&&distance(u.ramp.shore,f)<180)
    ferry.set(u.id,{x:u.x,z:u.z,lane:i,depart:u.depart})
  }
}

const capital=g.structures.find(e=>e.team===1&&e.kind==='hq')
const engagements=new Set(),streetOrders=new Set(),controlled=new Set()
const windowFire=[0,0],fallen=new Set()
let transition,peak=0
const launches=new Map(),screens=new Map(),stopped=new Set(),detonated=new Set()
const interceptions=[0,0],salvo=new Set(),sources=new Set(),crossed=new Set()
const landed=new Set(),firstLanding=new Map(),secured=new Set(),mainForces=new Set()
let patrolLoss,patrolHit=false,portHit=false,airResponse=false,northCounter=false
let surfaceBattle=false,firstCapture,cityScreen=false
for(let i=1;i<=initial.quartet.deadline*20+1&&g.winner===null;i++){
  step(g)
  if(q.inland){
    const c=q.inland
    peak=Math.max(peak,g.entities.length)
    assert.ok(q.fronts.every(p=>p.secured))
    if(!transition){
      transition=snapshot({...g,events:[]})
      assert.equal(g.winner,null)
      assert.equal(c.index,0)
      assert.ok(g.entities.some(e=>e.column&&e.landingFrom&&e.order==='move'))
    }
    for(const [index,p] of c.objectives.entries()){
      if(!p.secured){assert.ok(index>=c.index);continue}
      assert.equal(p.hold,p.need)
      assert.ok(p.count>=3&&p.infantry&&p.count>p.defenders)
      assert.ok(p.securedAt>(c.objectives[index-1]?.securedAt??c.start))
      controlled.add(p.name)
    }
    if(!c.objectives[3].secured){
      assert.equal(g.winner,null)
      assert.ok(g.byId.get(capital.id)===capital&&capital.hp>0&&capital.team===1)
    }
  }
  for(const e of g.events){
    if((e.type==='shot'||e.type==='missileLaunch')&&g.byId.get(e.id)?.garrison)windowFire[e.team]++
    if(e.type==='collapse')fallen.add(e.bid)
    if(q.inland&&(e.type==='missileLaunch'||e.type==='shot')){
      const u=g.byId.get(e.id)
      if(e.kind==='tank'&&u?.wing==='守备装甲预备队')engagements.add('counter')
      if(!e.team&&e.kind==='destroyer'&&e.tx>1600&&Math.abs(e.tz+1300)<250)engagements.add('navy')
      if(!e.team&&u?.wing==='近距支援队')engagements.add('air')
      if(e.kind==='infantry'&&Math.abs(e.z+1300)<210&&e.x>1830&&e.x<2250)streetOrders.add(e.team)
    }
    if(e.type==='missileLaunch'){
      const source=g.byId.get(e.id)
      launches.set(e.missile,{...e,at:g.time,lane:source?.lane})
      if(!e.team&&source?.battery&&g.time>354&&g.time<360){
        salvo.add(e.missile)
        sources.add(source.lane)
      }
      if(e.torpedo&&g.time>165)surfaceBattle=true
    }
    if(e.type==='screen'){
      const launch=launches.get(e.missile)
      assert.ok(launch&&launch.team!==e.team&&!launch.torpedo)
      assert.ok(e.flight>0)
      screens.set(e.missile,{id:e.id,at:g.time})
    }
    if(e.type==='intercept'){
      const launch=launches.get(e.missile)
      assert.ok(launch&&launch.id===e.source&&launch.team!==e.team)
      assert.ok(!launch.torpedo&&!stopped.has(e.missile)&&!detonated.has(e.missile))
      if(e.shield){
        const screen=screens.get(e.missile)
        assert.ok(screen&&screen.id===e.id&&g.time>screen.at)
        if(launch.target===lab.id)cityScreen=true
      }
      stopped.add(e.missile)
      interceptions[e.team]++
    }
    if(e.type==='missileBlast'){
      assert.ok(!stopped.has(e.missile),'intercepted rounds cannot detonate')
      detonated.add(e.missile)
      const launch=launches.get(e.missile)
      if(e.target===patrol.id&&e.damage>0&&['fighter','bomber'].includes(launch?.kind))patrolHit=true
      if(!q.inland&&e.target===lab.id&&e.damage>0&&launch?.target===lab.id){
        assert.equal(launch.lane,2)
        assert.ok(launch.at>=107&&g.time<145&&lab.hp<lab.maxHp)
        portHit=true
      }
    }
    if(e.type==='death'&&e.id===patrol.id){
      const killer=g.byId.get(e.killer)
      assert.ok(killer?.air&&killer.team===1)
      patrolLoss=g.time
    }
    if(e.type==='special'&&e.team===0&&e.troops){
      const ship=g.byId.get(e.id),front=q.fronts[ship.lane]
      assert.ok(!landed.has(ship.id)&&ship.cargo===0)
      assert.ok(isWater(g.map,ship.x,ship.z)&&distance(ship,ship.ramp.end)<4)
      const troops=e.troops.map(id=>g.byId.get(id))
      assert.deepEqual(troops.map(u=>u.kind),manifest)
      for(const u of troops){
        assert.ok(u.landingFrom===ship.id&&u.unloading&&u.wing===ship.wing&&u.lane===ship.lane)
        assert.ok(!isWater(g.map,u.x,u.z)&&distance(u,ship.ramp.shore)<24)
      }
      landed.add(ship.id)
      if(!firstLanding.has(front))firstLanding.set(front,g.time)
      if(ferry.has(ship.id))crossed.add(ship.lane)
      if(ship.lane===1&&distance(ship,front)<260)mainForces.add(ship.wing)
    }
    if(e.type==='beachhead'){
      const f=q.fronts.find(p=>distance(p,e)<1)
      assert.ok(f?.secured&&!secured.has(f)&&f.hold>=11.99)
      assert.ok(f.count>=2&&f.count>f.defenders&&f.landed>=1)
      // Control can pass from a first wave to recently landed reinforcements.
      assert.ok(e.bonus>0&&g.time-firstLanding.get(f)>=12)
      secured.add(f)
      firstCapture??=f
    }
  }
  g.events=[]
  if(i===20*20||i===200*20){
    for(const [id,origin] of ferry){
      const u=g.byId.get(id)
      assert.ok(u?.autoLand&&u.cargo===manifest.length&&u.landedAt==null)
      if(g.time<origin.depart)assert.ok(distance(u,origin)<1&&u.order==='idle')
      else assert.ok(u.x>origin.x+500&&isWater(g.map,u.x,u.z))
    }
  }
  if(i===60*20)airResponse=g.entities.some(u=>u.air&&u.wing==='外海盟军'&&u.team===1&&u.y>20)
  if(i===307*20)northCounter=g.entities.some(u=>u.team===1&&u.lane===0&&u.wing==='岛内机动队')
  if(secured.size<4)assert.notEqual(g.winner,0)
}

assert.ok(patrolHit&&patrolLoss<10&&!g.byId.has(patrol.id))
assert.ok(airResponse&&surfaceBattle&&northCounter)
assert.ok(cityScreen&&portHit,'some but not all rounds reached the harbour command post')
assert.equal(sources.size,4)
assert.ok([...salvo].some(id=>stopped.has(id))&&[...salvo].some(id=>detonated.has(id)))
assert.deepEqual(interceptions,q.intercepts)
assert.ok(interceptions.every(n=>n>0)&&q.losses.every(n=>n>0))
assert.equal(crossed.size,4,'each port must send a transport all the way across')
assert.deepEqual(mainForces,new Set(wings),'the northern and peninsula groups land alongside both mainland fleets')
assert.equal(firstCapture,q.fronts[0])
assert.equal(secured.size,4)
assert.equal(g.winner,0)
assert.ok(g.time>600&&g.time<initial.quartet.deadline)
assert.equal(capital.team,0)
assert.deepEqual([...controlled],['港区路口','中央街区','东部干道','指挥中心'])
assert.ok(peak>=380&&q.inland.armor>=4&&q.inland.support>=5&&q.inland.reinforcements>=3)
assert.deepEqual(engagements,new Set(['air','navy','counter']))
assert.deepEqual(streetOrders,new Set([0,1]))
assert.equal(initial.quartet.inland,null)
assert.ok(transition.quartet.inland.objectives.every(p=>!p.secured&&p.hold===0))
const result=snapshot(g)
assert.ok(windowFire.every(n=>n>0)&&fallen.size>0,'garrison fire '+windowFire+' and falls '+fallen.size)
assert.equal(result.urban.rubble.length,fallen.size)
assert.deepEqual(initial.urban.rubble,[])
assert.ok(result.urban.wrecks.length>0)
console.log('Collapsed',fallen.size,'window shots',windowFire,'wrecks',result.urban.wrecks.length)
assert.ok(result.quartet.inland.objectives.every(p=>p.secured))
console.log('Peak',peak,'entities, counterattacks',q.inland.armor,'support',q.inland.support,'supply waves',q.inland.reinforcements,
  'HQ occupation',result.quartet.inland.objectives.at(-1))
assert.ok(result.quartet.fronts.every(f=>f.secured&&f.securedAt<=result.time))
assert.ok(initial.quartet.fronts.every(f=>!f.secured),'old network snapshots stay immutable')
assert.deepEqual(initial.quartet.intercepts,[0,0])
console.log('Four-island campaign passed at',result.time,'s,',landed.size,'transports landed,',interceptions,'interceptions')

// Focused negative cases use a fresh host with the model and both bots off.
{
  const host=game({ai:false,playerTeam:1})
  assert.equal(host.bot,null)
  const ship=transports(host)[0],id=ship.id
  const move={type:'move',ids:[id],x:ship.x+300,z:ship.z}
  for(const cmd of [move,{type:'control',id,dx:0,dz:0,yaw:0},{type:'special',id}]){
    assert.match(command(host,0,cmd),/登船/)
  }
  assert.ok(ship.autoLand&&!ship.control)
  assert.ok(command(host,1,move),'enemy cannot commandeer the transport')
  const airbase=host.byId.get(host.quartet.airbase)
  airbase.hp=0
  step(host)
  assert.ok(!host.byId.has(airbase.id))
  host.time=ship.loadingUntil+.1
  assert.equal(command(host,0,move),'')
  assert.equal(ship.autoLand,false)
  host.time=55.9
  step(host,1.5)
  assert.ok(!host.entities.some(u=>u.air&&u.wing==='外海盟军'))
  assert.ok(host.events.some(e=>e.type==='missileLaunch'&&e.team===1&&e.kind==='missile'))
}
{
  const host=game({ai:false})
  // Advance just the clock. Even after every scripted event, unoccupied
  // objectives must never become secured by a timer.
  const end=snapshot(host).quartet.deadline
  host.time=end-.1
  step(host)
  assert.equal(host.winner,null)
  step(host)
  assert.equal(host.winner,1)
  assert.ok(host.quartet.fronts.every(f=>!f.secured&&f.landed===0))
  const at=host.time
  step(host,30)
  assert.equal(host.time,at)
}
console.log('Embarkation, missing airfield, multiplayer ownership and defender timeout passed')

// A controlled fixture isolates the last block. Merely driving armor into
// an empty objective must not win, nor may an empty street advance on time.
{
  const host=game({ai:false})
  const q=host.quartet
  for(const f of q.fronts)f.secured=true
  step(host)
  const c=q.inland,post=c.objectives[3]
  assert.ok(c&&c.index===0&&!c.objectives[0].secured)
  const tank=host.entities.find(u=>u.column&&u.kind==='tank')
  const hq=host.structures.find(u=>u.kind==='hq'&&u.team)
  assert.match(command(host,0,{type:'attack',ids:[tank.id],target:hq.id}),/占领/)
  assert.equal(command(host,0,{type:'stop',ids:[tank.id]}),'')
  c.index=3
  for(const p of c.objectives.slice(0,3))p.secured=true
  for(const u of host.entities)if(u.team&&u!==hq&&distance(u,post)<120)u.hp=0
  const blue=host.entities.filter(u=>u.column&&u.kind==='tank').slice(1,4)
  const soldier=host.entities.find(u=>u.column&&u.kind==='infantry')
  for(const [i,u] of blue.entries())Object.assign(u,{x:hq.x-40,z:hq.z+8*i})
  post.hold=17.99
  c.check=host.time
  step(host)
  assert.equal(tank.order,'idle','manual stop survives automatic dispatch')
  assert.equal(post.infantry,0)
  assert.ok(post.count>=3&&post.hold<17.99&&!post.secured)
  assert.equal(host.winner,null)
  Object.assign(soldier,{x:hq.x-45,z:hq.z})
  assert.equal(command(host,0,{type:'attack',ids:[soldier.id],target:hq.id}),'')
  assert.equal(soldier.order,'move')
  assert.ok(Math.hypot(soldier.tx-hq.x,soldier.tz-hq.z)<post.r)
  const defense=host.entities.filter(u=>u.team&&u.kind==='infantry'&&u.hp>0).slice(0,4)
  for(const [i,u] of defense.entries())Object.assign(u,{x:hq.x+40,z:hq.z+4*i})
  const before=post.hold
  step(host)
  assert.ok(post.infantry&&post.defenders>=post.count&&post.hold<before)
  host.time=snapshot(host).quartet.deadline-.04
  step(host)
  assert.equal(host.winner,1)
  assert.equal(hq.team,1)
}
console.log('Armor-only entry, contested occupation, player stop and city timeout passed')
