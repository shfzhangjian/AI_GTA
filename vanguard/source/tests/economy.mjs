// These run the same clock, delivery logic and production queues as the LAN host.
import assert from 'node:assert/strict'
import {createGame,command,snapshot,step,DEFS} from '../src/sim.js'
import {SILO,LOAD,RESERVE,YIELD} from '../src/economy.js'
import {isWater,coastZ} from '../src/maps.js'

const game=(mapId=5,race=0)=>createGame({mapId,ai:false,seed:42,races:[race,1],edits:[{kind:'clear'}]})
const all=(g,kind,team=0)=>g.entities.filter(e=>e.team===team&&e.kind===kind)
const unit=(g,kind,team=0)=>all(g,kind,team)[0]
const ok=(g,c)=>assert.equal(command(g,0,c),'')
const reject=(g,c)=>assert.ok(command(g,0,c))
const train=(g,id,kind)=>ok(g,{type:'train',kind,id})
const near=(a,b)=>assert.ok(Math.abs(a-b)<.001,a+' should equal '+b)
const read=(s,e)=>s.entities.find(u=>u.id===e.id)

for(const race of [0,1,2]){
  const g=game(5,race),player=g.players[0],trucks=all(g,'hauler')
  const mine=unit(g,'mine'),hq=unit(g,'hq'),start=player.credits
  assert.equal(trucks.length,2)
  near(player.income,5*(race===0?1.15:1))
  step(g,4)
  near(mine.stock,YIELD*4)
  near(mine.reserve,RESERVE-mine.stock)
  near(player.credits,start+player.income*4)
  const before=snapshot(g)
  assert.equal(read(before,mine).stock,Math.floor(mine.stock))
  assert.ok(trucks.every(u=>read(before,u).load===0))
  // Mining and loading do not pay the player. Require a real round trip.
  let underway=null,unloading=false
  for(let i=0;i<1000&&!player.trips;i++){
    step(g)
    if(player.trips)break
    const loaded=trucks.find(u=>u.load===LOAD)
    if(loaded&&loaded.delivery===hq.id){
      const s=JSON.parse(JSON.stringify(snapshot(g)))
      const e=read(s,loaded)
      assert.equal(e.load,LOAD)
      assert.equal(e.delivery,hq.id)
      if(e.transfer>0&&e.transfer<1)unloading=true
      if(loaded.moving)underway=loaded.id
    }
  }
  const amount=Math.round(LOAD*(race===0?1.15:1))
  assert.ok(underway&&unloading)
  assert.equal(player.trips,1)
  assert.equal(player.delivered,amount)
  near(player.credits,start+g.time*player.income+amount)
  const event=g.events.find(e=>e.type==='delivery'&&!e.team)
  assert.equal(event.id,underway)
  assert.equal(event.station,hq.id)
  assert.equal(event.amount,amount)
  near(mine.reserve+mine.stock+trucks.reduce((sum,u)=>sum+u.load,0)+LOAD,RESERVE)
}

{
  const g=game(),p=g.players[0],mine=unit(g,'mine'),trucks=all(g,'hauler')
  // Redirect both trucks while cargo is in transit. Destruction loses the
  // cargo, and a mine with no available transport must stop at silo capacity.
  step(g,16)
  const loaded=trucks.find(t=>t.load===LOAD)
  assert.ok(loaded)
  ok(g,{type:'move',ids:trucks.map(t=>t.id),x:-5600,z:1800})
  step(g,1)
  assert.equal(loaded.status,'调动')
  assert.equal(loaded.load,LOAD)
  assert.equal(loaded.delivery,null)
  loaded.hp=0
  step(g,58)
  assert.ok(!g.byId.has(loaded.id))
  assert.equal(p.trips||0,0)
  near(mine.stock,SILO)
  near(mine.reserve,RESERVE-LOAD-SILO)
  const reserve=mine.reserve
  step(g,.5)
  near(mine.reserve,reserve)
}

{
  const g=game(),p=g.players[0],lab=unit(g,'lab'),hq=unit(g,'hq')
  ok(g,{type:'research',id:lab.id,key:'economy'})
  train(g,hq.id,'hauler')
  ok(g,{type:'build',kind:'mine',x:hq.x+120,z:hq.z+38})
  step(g,36)
  assert.ok(p.tech.economy===1&&p.trips>=1)
  assert.equal(g.events.find(e=>e.type==='delivery'&&!e.team).amount,Math.round(LOAD*1.15*1.25))
  assert.equal(all(g,'hauler').length,3)
  assert.equal(all(g,'mine').length,2)
  assert.ok(all(g,'mine').every(m=>m.reserve<RESERVE))
  reject(g,{type:'build',kind:'dock',x:hq.x,z:hq.z+90})
}

{
  const g=game(4),hq=unit(g,'hq'),port=unit(g,'dock'),airport=unit(g,'airfield')
  const x=port.x-410,z=coastZ(g.map,x)+10
  reject(g,{type:'build',kind:'dock',x,z:z+140})
  reject(g,{type:'build',kind:'dock',x,z:z-85})
  ok(g,{type:'build',kind:'dock',x,z})
  const pier=all(g,'dock')[1]
  assert.equal(pier.yaw,0)
  assert.equal(pier.progress,0)
  assert.equal(DEFS.dock.length*1.25,190)
  for(const kind of ['boat','carrier','destroyer','submarine','landing','usv']){
    assert.equal(DEFS[kind].producer,'dock')
    reject(g,{type:'train',kind,id:hq.id})
    reject(g,{type:'train',kind,id:pier.id})
  }
  for(const kind of ['usv','drone','hauler','jammer']){
    reject(g,{type:'control',id:unit(g,kind).id,yaw:0,dx:0,dz:0})
  }
  train(g,airport.id,'drone')
  ok(g,{type:'build',kind:'jammer',x:hq.x+138,z:hq.z+47})
  step(g,19)
  assert.equal(pier.progress,1)
  assert.equal(all(g,'jammer').length,2)
  const drone=all(g,'drone')[1]
  assert.ok(drone.y>71&&drone.air)
  train(g,pier.id,'usv')
  step(g,6)
  const boat=all(g,'usv')[1]
  assert.ok(boat.naval&&isWater(g.map,boat.x,boat.z))
  assert.ok(boat.z>pier.z)
  const x0=boat.x
  ok(g,{type:'move',ids:[boat.id],x:boat.x+340,z:boat.z+100})
  step(g,2)
  assert.ok(boat.x>x0+5&&isWater(g.map,boat.x,boat.z))
  const target=unit(g,'boat',1)
  Object.assign(target,{x:boat.x+170,z:boat.z,cooldown:10})
  ok(g,{type:'attack',ids:[boat.id],target:target.id})
  step(g,.2)
  assert.ok(g.events.some(e=>e.type==='shot'&&e.id===boat.id&&e.target===target.id))
}

{
  const g=game(),drone=unit(g,'drone'),spotted=unit(g,'infantry',1),inf=unit(g,'infantry')
  Object.assign(drone,{x:0,z:0})
  Object.assign(spotted,{x:100,z:0,cooldown:20})
  Object.assign(inf,{x:45,z:0,cooldown:2})
  step(g,.1)
  const observed=snapshot(g)
  assert.ok(read(observed,spotted).spot>g.time)
  assert.equal(read(observed,drone).mark,spotted.id)
  const hp=spotted.hp
  inf.cooldown=0
  ok(g,{type:'attack',ids:[inf.id],target:spotted.id})
  step(g,.05)
  near(hp-spotted.hp,DEFS.infantry.damage*1.15)
  drone.x=-2100
  step(g,5.1)
  assert.ok((read(snapshot(g),spotted).spot||0)<=g.time)
  const jammer=unit(g,'jammer'),intruder=unit(g,'drone',1)
  Object.assign(intruder,{x:jammer.x+105,z:jammer.z})
  step(g,.05)
  assert.ok(g.events.some(e=>e.type==='shot'&&e.id===jammer.id&&e.target===intruder.id))
}

console.log('Economy and unmanned systems passed: ore conservation, deliveries, upgrades, interruption, shipyards, USVs, spotting and counter-drone fire.')
