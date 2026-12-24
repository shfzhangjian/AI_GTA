// No DOM, WebGL, audio device or built bundle is required for these checks.
import assert from 'node:assert/strict'
import * as T from 'three'
import {createGame,command,snapshot,step,DEFS} from '../src/sim.js'
import {makeModel} from '../src/models.js'
import {DECK_LANE,METRES} from '../src/scale.js'
import {HALF_W,HALF_H,coastZ} from '../src/maps.js'
import {makeTerrain} from '../src/terrain.js'
globalThis.AUDIO_FILES={}
globalThis.localStorage={getItem(){return 'off'}}
globalThis.document={addEventListener(){}}
const {OceanFX}=await import('../src/ocean-fx.js')
delete globalThis.document
const game=createGame({mapId:7,races:[0,1],seed:42,ai:false})
const scene=new T.Scene(),fx=new OceanFX(scene)
const cam=new T.PerspectiveCamera(66,1,.08,26000)
const terrain=makeTerrain(game.map)
fx.reset(game.map)
const units=new Map()
const first=kind=>game.entities.find(e=>!e.team&&e.kind===kind)
const ship=first('carrier'),sub=first('submarine'),landing=first('landing')
const jet=game.entities.find(e=>e.carrier===ship.id&&e.deck)
const view={x:0,z:42,yaw:0,fps:0}
const run=()=>{
  const state=JSON.parse(JSON.stringify(snapshot(game)))
  for(const e of state.entities){
    if(!e.naval&&!e.deck&&!['infantry','medic','engineer'].includes(e.kind))continue
    const root=units.get(e.id)?.root||makeModel(e.kind,e.team,state.players[e.team].race)
    root.position.set(e.x,e.y,e.z)
    root.rotation.y=e.yaw
    fx.pose(root,e,state.time,.05)
    units.set(e.id,{root,e})
  }
  for(const e of state.events)fx.event(e,view,state.players[e.team]?.race,units)
  terrain.update(state.time,cam)
  fx.update(.05,state.time,units,cam,state,0)
  scene.updateMatrixWorld()
  scene.traverseVisible(m=>{
    assert(m.matrixWorld.elements.every(Number.isFinite))
    if(m.geometry?.instanceCount){
      assert(m.geometry.instanceCount<=m.geometry.attributes.anchor.count)
    }
  })
}
assert.equal(HALF_W*2*METRES,21600)
assert.equal(HALF_H*2*METRES,16200)
assert.equal(DEFS.carrier.length*METRES,330)
assert.equal(DEFS.carrier.width*METRES,78)
assert.equal(DEFS.carrier.deckHeight*METRES,20)
for(const x of [-HALF_W,HALF_W]){
  const z=HALF_H-8
  assert(coastZ(game.map,x)<z)
  cam.position.set(x,10,z);cam.lookAt(x,0,z-25);cam.updateMatrixWorld()
  terrain.update(0,cam)
  const water=terrain.root.getObjectByName('Tidal shelf')
  assert(water.visible&&Math.abs(water.position.x-x)<2&&Math.abs(water.position.z-z)<2)
}
cam.position.set(ship.x,48,ship.z+180);cam.lookAt(ship.x,0,ship.z);cam.updateMatrixWorld()
run()
const carrier=units.get(ship.id).root,parked=units.get(jet.id).root
const offset=new T.Vector3(DECK_LANE,DEFS.carrier.deckHeight,-72).applyQuaternion(carrier.quaternion).add(carrier.position)
assert(parked.position.distanceTo(offset)<.002)
assert.equal(command(game,0,{type:'special',id:landing.id}),'')
assert.equal(command(game,0,{type:'special',id:sub.id}),'')
assert.equal(command(game,0,{type:'deck',id:ship.id}),'')
run()
assert.equal(fx.marines.size,5)
let wakes=false,torpedoes=false
for(let i=0;i<104;i++){
  step(game,.05)
  run()
  if(i===29){
    const u=units.get(jet.id).e.deckProgress
    assert(u>0&&u<1)
    offset.set(DECK_LANE,DEFS.carrier.deckHeight,-72+217*u*u).applyQuaternion(carrier.quaternion).add(carrier.position)
    assert(parked.position.distanceTo(offset)<.005)
    for(const id of fx.marines.keys()){
      const r=units.get(id).root
      assert(r.position.y>.48 && r.position.y<3.9)
    }
  }
  wakes||=fx.tracks.get(ship.id)?.points.length>2
  torpedoes||=fx.ammo.size>0
}
assert(wakes&&torpedoes)
assert.equal(fx.marines.size,0)
assert(!jet.deck)
cam.position.set(sub.x,sub.y+DEFS.submarine.eye,sub.z)
cam.updateMatrixWorld()
run()
assert(fx.underwater(cam)&&fx.depths.root.visible)
fx.reset(game.map)
assert.equal(fx.event({...ship,type:'death'},view,0,units),true)
assert.equal(fx.wrecks.length,1)
fx.update(9.5,15,units,cam,{missiles:[]},0)
assert(Math.abs(fx.wrecks[0].mesh.rotation.z)>.1)
assert(fx.wrecks[0].mesh.position.y<0)
fx.update(15.5,30.5,units,cam,{missiles:[]},0)
assert.equal(fx.wrecks.length,0)
fx.reset({id:0})
assert(!fx.root.visible&&!fx.underwater(cam))
assert.equal(fx.columns.length+fx.tracks.size+fx.ammo.size,0)
terrain.dispose()
console.log('Ocean, launch deck, landing party, underwater, torpedo and wreck checks passed.')
