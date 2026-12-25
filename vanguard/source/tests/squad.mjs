import assert from 'node:assert/strict'
import {createGame,command,step,snapshot} from '../src/sim.js'
import {makeModel,animateModel} from '../src/models.js'
import {Box3} from 'three'
function fixture(){
  const g=createGame({ai:false,mapId:5,edits:[{kind:'clear'}]})
  function place(team,kind,x,z){
    const u=g.entities.find(e=>e.team===team&&e.kind===kind&&!e.test)
    return Object.assign(u,{x,z,test:true,cooldown:30})
  }
  const tick=n=>{for(let i=0;i<n;i++)step(g,.05)}
  const equip=(units,kit)=>command(g,units[0].team,{type:'kit',ids:units.map(u=>u.id),kit})
  return {g,place,tick,equip}
}
for(const kind of ['infantry','tank']){
  const {g,place,tick}=fixture()
  const u=place(0,kind,0,0),buddy=place(0,kind,0,10),red=place(1,kind,0,27)
  const fire=()=>command(g,0,{type:'control',id:u.id,yaw:0,pitch:0,dx:0,dz:0,fire:true})
  u.aim=0 // Start trained on the friendly obstruction.
  u.cooldown=0
  assert.equal(fire(),'')
  tick(2)
  const shots=()=>g.events.filter(e=>e.id===u.id&&e.type==='shot')
  assert.equal(shots().length,0)
  assert.ok(snapshot(g).entities.find(e=>e.id===u.id).blocked)
  assert.equal(buddy.hp,buddy.maxHp)
  if(kind==='infantry')assert.equal(command(g,0,{type:'stance',pose:'prone',ids:[buddy.id]}),'')
  else buddy.x=6
  tick(4)
  assert.equal(shots()[0]?.target,red.id)
  assert.ok(red.hp<red.maxHp)
  assert.equal(buddy.hp,buddy.maxHp)
}
{
  const {g,place,tick,equip}=fixture()
  const feet=Array.from({length:5},(_,i)=>place(0,'infantry',i*2,0))
  const u=feet[0],budget=g.players[0].credits
  assert.ok(equip(feet,['uav']))
  assert.equal(equip(feet,'uav'),'')
  assert.equal(g.players[0].credits,budget-270)
  assert.equal(feet.filter(f=>f.kit==='uav').length,2)
  assert.equal(equip(feet,'uav'),'')
  assert.equal(g.players[0].credits,budget-270)
  assert.equal(equip([feet[4]],'rifle'),'')
  const red=place(1,'tank',0,97)
  tick(32)
  assert.equal(new Set(feet.map(u=>u.squad)).size,1)
  const d=g.byId.get(u.link)
  assert.equal(d.operator,u.id)
  assert.equal(d.designated,red.id)
  assert.ok(command(g,0,{type:'move',ids:[d.id],x:0,z:50}))
  tick(90)
  assert.ok(g.events.some(e=>e.type==='missileLaunch'&&e.id===d.id&&e.target===red.id))
  assert.ok(red.hp<red.maxHp)
  assert.ok(!g.events.some(e=>e.type==='shot'&&e.id===u.id&&!e.target))
}
{
  const {g,place,tick,equip}=fixture()
  const u=place(0,'infantry',0,0),v=place(1,'infantry',8,94)
  place(1,'tank',0,90)
  assert.equal(equip([u],'uav'),'')
  assert.equal(equip([v],'jam'),'')
  tick(78)
  assert.ok(g.events.some(e=>e.type==='scramble'&&e.target===u.link))
  assert.ok(!g.events.some(e=>e.type==='missileLaunch'&&e.id===u.link))
}
{
  const {g,place,tick,equip}=fixture()
  const u=place(0,'infantry',0,0),v=place(1,'heli',0,160)
  assert.equal(equip([u],'aa'),'')
  tick(50)
  assert.deepEqual(g.events.filter(e=>e.id===u.id&&e.type==='missileLaunch').map(e=>e.target),[v.id])
}
for(const stance of ['prone','crouch','stand']){
  const r=makeModel('infantry')
  animateModel(r,1,false,0,0,true,{stance})
  r.updateMatrixWorld()
  const box=new Box3()
  r.traverseVisible(n=>{if(n.isMesh)box.expandByObject(n)})
  const expected={prone:.52,crouch:1.02,stand:1.4}[stance]
  assert.ok(Math.abs(box.max.y-expected)<.09,stance)
}
console.log('Safe fire, squad orders, drone strike, jammer, air defense and animated pose dimensions passed')

// A drone jam interrupts scouting as well as attack sorties. The ordinary
// scout must stop moving and acquiring marks during the same cooldown.
{
  const {g,place,tick}=fixture()
  const scout=place(1,'drone',0,75)
  place(0,'infantry',10,4)
  scout.jammed=g.time+1
  const x=scout.x,z=scout.z
  tick(2)
  assert.equal(scout.x,x);assert.equal(scout.z,z)
  assert.equal(scout.mark,null)
  tick(23)
  assert.ok(scout.mark)
}
