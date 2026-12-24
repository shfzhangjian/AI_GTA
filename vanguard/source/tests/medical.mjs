import assert from 'node:assert/strict'
import * as T from 'three'
import {createGame,step,command,snapshot} from '../src/sim.js'
import {tryDown} from '../src/medical.js'
import {canStand} from '../src/navigation.js'
import {FieldService} from '../src/field-service.js'

function fixture(){
  const g=createGame({ai:false,mapId:5,edits:[{kind:'clear'}]})
  const all=(kind,team=0)=>g.entities.filter(e=>e.team===team&&e.kind===kind)
  const [patient,buddy,spare]=all('infantry')
  const [medic]=all('medic')
  const [engineer]=all('engineer')
  const [attacker]=all('infantry',1)
  Object.assign(patient,{x:0,z:0})
  Object.assign(buddy,{x:0,z:2})
  Object.assign(medic,{x:-3,z:.3})
  return {g,patient,buddy,spare,medic,engineer,attacker}
}

// A full round-trip through JSON verifies the renderer never depends on
// simulation-only object references or on having seen the previous frame.
function visual(snapshot){
  const state=JSON.parse(JSON.stringify(snapshot))
  const units=new Map(), scene=new T.Scene(),cam=new T.PerspectiveCamera()
  const fx=new FieldService(scene)
  for(const e of state.entities){
    const root=new T.Group()
    root.position.set(e.x,e.y??0,e.z)
    root.rotation.y=e.yaw
    units.set(e.id,{e,root})
  }
  fx.update(.016,state.time,units,cam,state,0)
  scene.updateMatrixWorld()
  scene.traverseVisible(m=>assert(m.matrixWorld.elements.every(Number.isFinite)))
  return fx
}

{
  const {g,patient,buddy,medic,attacker}=fixture()
  patient.hp=1
  Object.assign(attacker,{x:5,z:0,scan:0,cooldown:0,yaw:-1.5,aim:-1.5})
  step(g)
  assert(patient.down>0)
  assert.equal(patient.hp,1)
  attacker.x=777
  const events=new Set(),seen=new Set()
  for(let i=0;i<305;i++){
    const state=snapshot(g),p=state.entities.find(e=>e.id===patient.id)
    for(const event of state.events)events.add(event.type)
    const stage=p.revive?'recover':p.carry?'carry':p.aid?'stabilize':p.down?'injury':'ready'
    if(!seen.has(stage)){
      const fx=visual(state)
      if(stage==='carry'||stage==='stabilize'){
        assert.equal(p.med,medic.id)
        assert.equal(p.helper,buddy.id)
        for(const id of [medic.id,buddy.id]){
          const carrier=state.entities.find(e=>e.id===id)
          assert.equal(carrier.evac,patient.id)
          assert(fx.replaces(carrier))
          assert(fx.active.has('lifter'+id))
          assert(command(g,0,{type:'control',id,dx:1,dz:0,yaw:1}))
        }
      }
      if(p.down)assert(fx.active.has('patient'+patient.id))
      fx.reset()
      assert.equal(fx.active.size,0)
      seen.add(stage)
    }
    for(const e of [patient,medic,buddy])assert(canStand(g.nav,e.x,e.z,e.r,false))
    if(stage==='carry'){
      for(const e of [medic,buddy])assert(Math.abs(Math.hypot(e.x-patient.x,e.z-patient.z)-1.09)<1e-6)
    }
    step(g)
  }
  assert.deepEqual([...seen],['injury','stabilize','carry','recover','ready'])
  for(const k of ['downed','rescue','revive','heal'])assert(events.has(k))
  assert(patient.hp>patient.maxHp*.7&&patient.x< -7)
  assert(!medic.evac&&!buddy.evac)
  assert.equal(tryDown(g,patient),false)
}

for(const solo of [true,false]){
  const {g,patient,buddy,spare,medic}=fixture()
  if(solo)buddy.x=33
  else {medic.x= -50;Object.assign(spare,{x:-1,z:-2})}
  assert(tryDown(g,patient))
  step(g,2)
  assert(patient.med)
  assert.equal(Boolean(patient.helper),!solo)
  step(g,5)
  assert(patient.carry>0)
  const fx=visual(snapshot(g))
  assert.equal(fx.active.get('patient'+patient.id).trolley.visible,solo)
  step(g,8)
  assert(!patient.down&&patient.saved)
  if(!solo)assert(patient.hp<.5*patient.maxHp)
}

{
  const {g,patient,buddy,medic}=fixture()
  assert(tryDown(g,patient))
  step(g,3)
  assert(medic.evac)
  medic.hp=0
  step(g,.1)
  assert(!buddy.evac&&!patient.med)
  step(g,20)
  assert(!g.byId.has(patient.id))
  assert(snapshot(g).events.some(e=>e.type==='death'&&e.id===patient.id))
}

{
  const {g,engineer}=fixture()
  const tank=g.entities.find(e=>!e.team&&e.kind==='tank')
  const hq=g.entities.find(e=>!e.team&&e.kind==='hq')
  Object.assign(engineer,{x:-7,z:12})
  Object.assign(tank,{x:-7,z:16,hp:120})
  hq.hp=1100
  assert.equal(command(g,0,{type:'repair',ids:[hq.id]}),'')
  step(g,.15)
  const snapshot1=snapshot(g)
  assert(tank.hp>120&&hq.hp>1100)
  assert.equal(snapshot1.entities.find(e=>e.id===engineer.id).repairTarget,tank.id)
  const fx=visual(snapshot1)
  assert(fx.active.get('fix'+hq.id).root.visible)
  assert(fx.active.has('operator'+engineer.id))
  assert(fx.flashes.lines.count>12&&fx.flashes.lights.count>=4)
}

console.log('Medical evacuation, interruptions, recovery, repairs and replicated poses passed.')
