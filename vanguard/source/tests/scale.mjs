#!/usr/bin/env node
// Run with node tests/scale.mjs. No browser or prebuilt assets required.
import assert from 'node:assert/strict'
import {Box3, Group, Matrix4, Raycaster, Vector3} from 'three'
import {DEFS, command, createGame, step} from '../src/sim.js'
import {makeModel, animateModel} from '../src/models.js'
import {createMap} from '../src/maps.js'
import {forest} from '../src/terrain-natural.js'
import {METRES, DECK_LANE} from '../src/scale.js'

function within(value, min, max, label) {
  assert(value >= min && value <= max, `${label}: ${value} outside [${min}, ${max}]`)
}

// Box3.setFromObject(root) includes retracted landing gear and other hidden
// meshes. Evaluate visible geometry in the actual animated pose instead.
function bounds(root) {
  const box = new Box3()
  root.updateWorldMatrix(true, true)
  root.traverseVisible(node => {
    if (node.isMesh) box.union(new Box3().setFromObject(node, true))
  })
  assert(!box.isEmpty(), root.name + ' is missing its mesh')
  const {x, z} = box.getSize(new Vector3())
  return {box, width:x, length:z, top:box.max.y, bottom:box.min.y}
}

// Doors are baked into each building. Measure the front faces of their slats,
// not the larger outer frames. z is the plane of the relevant closed shutter.
function shutter(model,z,part='body') {
  const body = model.getObjectByName(part)
  const vertices = body.geometry.attributes.position
  const v = new Vector3(), box = new Box3()
  for (let i=0; i<vertices.count; i++) {
    v.fromBufferAttribute(vertices, i).applyMatrix4(body.matrixWorld)
    if (Math.abs(v.z-z)<.0001) box.expandByPoint(v)
  }
  assert(!box.isEmpty(), `${model.name}: no shutter found at z=${z}`)
  return box.getSize(new Vector3())
}

const people = ['infantry','medic','engineer']
const armor = ['scout','tank','beam','missile']
const aircraft = ['heli','fighter','bomber']
const hover = ['scout','tank','beam']
const samples = Object.fromEntries(Object.keys(DEFS).map(k=>[k,[]]))
const rows = []
assert.equal(METRES, 1.25)
assert.equal(DEFS.infantry.height*METRES, 1.75)

for (const race of [0,1,2]) for (const team of [0,1]) for (const detail of [false,true]) {
  const variant = `race=${race} team=${team} detail=${detail}`
  const models = {}, size = {}
  for (const [kind,def] of Object.entries(DEFS)) {
    const label = kind+' '+variant
    const root = models[kind] = makeModel(kind,team,race)
    animateModel(root,0,false,0,0,detail)
    const measured = size[kind] = bounds(root)
    samples[kind].push(measured)
    const {width,length,top,bottom} = measured
    const raised = kind==='fighter'
    // Airframe dimensions are measured with gear down for overall height,
    // gear up for fuselage length (the hook extends behind the exhaust).
    let standingTop=top
    if(raised){
      animateModel(root,0,false,0,0,detail,{deck:'parked'})
      standingTop=bounds(root).top
      animateModel(root,0,false,0,0,detail)
    }
    within(standingTop/def.height,people.includes(kind)?.94:.975,people.includes(kind)?1.10:1.025,label+' height')
    within(def.eye, 0, top, label+' eye')
    if(def.length){
      const across=def.building?def.length:def.width
      const along=def.building?def.width:def.length
      within(width/across,.975,1.025,label+' X vs simulation')
      within(length/along,.975,1.025,label+' Z vs simulation')
    }
    if(def.naval||kind==='dock')within(bottom,-def.height*.78,-.1,label+' draft')
    else within(bottom,-.18,raised?.33:race===2?.21:.09,label+' foundation or suspension')
    if (people.includes(kind)) {
      within(top*METRES,1.65,1.93,label+' helmet height in metres')
      within(def.eye/top,.79,.94,label+' eye to helmet')
    }
  }
  assert(size.scout.width < size.tank.width && size.tank.width < size.beam.width, variant+' armor')
  assert(size.heli.length < size.fighter.length && size.fighter.length < size.bomber.length, variant+' aircraft')
  assert(size.boat.length < size.submarine.length && size.submarine.length < size.destroyer.length, variant+' naval')
  assert(size.carrier.length > 5*size.fighter.length, variant+' flight deck length')
  assert(size.carrier.width > 2*size.fighter.width, variant+' flight deck width')
  assert(size.landing.width > 2*size.tank.width, variant+' landing craft beam')
  const crew = bounds(models.carrier.getObjectByName('handlers'))
  within(crew.top-crew.bottom,1.34,1.46,variant+' deck crew stature')
  within(crew.bottom-DEFS.carrier.deckHeight,0,.06,variant+' deck crew footwear')
  const wing = bounds(models.carrier.getObjectByName('reserveJets'))
  within(wing.bottom-DEFS.carrier.deckHeight,0,.1,variant+' folded jet wheels')
  within(wing.width,detail?10.5:6.6,detail?11.6:7.2,variant+' folded rack width')
  const load=models.hauler.getObjectByName('load')
  animateModel(models.hauler,0,false,0,0,detail,{load:0})
  assert.equal(load.visible,false)
  animateModel(models.hauler,1,false,0,0,detail,{load:210,status:'卸货',transfer:.5})
  assert(load.visible&&models.hauler.getObjectByName('tipper').rotation.x<-.5)


  function clearance(door, kinds) {
    for (const kind of kinds) {
      assert(door.x>size[kind].width+.06, variant+' '+kind+' door width')
      assert(door.y>size[kind].top+.06, variant+' '+kind+' door height')
    }
  }
  // The psionic faction uses fabrication pads instead of steel garage doors.
  if (race!==2) {
    const face=(race ? 1.540807*5.221 : 1.36412345*4.781)
    const garage=shutter(models.factory,face+.161,'services')
    garage.x/=3
    clearance(garage,armor)
    const pedestrian=shutter(models.factory,face+.171+.322+.043/2,'services')
    clearance(pedestrian,people)
    within(pedestrian.y*METRES,2,2.35,variant+' access door metres')
  }
  clearance(shutter(models.airfield,-.176*5.406),aircraft)
}

// Simulate a moving catapult in local deck coordinates, from both spawn yaws.
// Measure the actual lane with downward rays and compare the deployed wheels,
// the shuttle centre and the island with the simulation's aircraft position.
const deck = DEFS.carrier.deckHeight
assert.equal(deck*METRES,20)
assert.equal(DECK_LANE*METRES,-12)
assert.equal(DEFS.carrier.length*METRES,330)
assert.equal(DEFS.carrier.width*METRES,78)
const down = new Raycaster(new Vector3(),new Vector3(0,-1,0),0,.6)
let laneChecks = 0, minGap = Infinity
for (const race of [0,1,2]) {
  const g = createGame({mapId:7,seed:1,ai:false,races:[race,race]})
  const carriers = g.entities.filter(e=>e.kind==='carrier')
  assert.equal(carriers.length,2)
  const pairs = carriers.map(ship=>({
    ship, jet:g.entities.find(e=>e.carrier===ship.id && e.deck==='parked'),
    carrier:makeModel('carrier',ship.team,race), plane:makeModel('fighter',ship.team,race)
  }))
  for (let tick=0;tick<=110;tick++) {
    for (const {ship,jet,carrier,plane} of pairs) {
      assert(jet,'missing carrier fighter')
      animateModel(plane,g.time,false,0,0,true,jet,g)
      animateModel(carrier,g.time,false,0,0,true,ship,g)
      assert.equal(plane.getObjectByName('gear').visible,!!jet.deck && jet.deckProgress < .9996)
      if (tick===110) assert.equal(jet.deck,null,'catapult failed to release')
      if (!jet.deck || jet.pitch>0) continue
      const local = new Vector3(jet.x-ship.x,jet.y-ship.y,jet.z-ship.z)
        .applyAxisAngle(new Vector3(0,1,0),-ship.yaw)
      const jetBox = bounds(plane).box.translate(local)
      const island = bounds(carrier.getObjectByName('island')).box
      minGap = Math.min(minGap,island.min.x-jetBox.max.x)
      assert(!island.intersectsBox(jetBox)&&minGap>.7,'insufficient clearance from the island')
      const shuttle = carrier.getObjectByName('shuttle')
      within(Math.abs(local.x-shuttle.position.x),0,.01,'lane alignment')
      if(local.z<=20)within(shuttle.position.z-local.z,3.9,4.0,'nose gear alignment')
      else within(shuttle.position.z,23.9,24,'release location')
      if(!tick)within(local.z,-72.01,-71.99,'parked centre')
      within(Math.abs(local.y-deck),0,.01,'simulation deck height')
      for (const x of [jetBox.min.x,local.x,jetBox.max.x]) {
        down.ray.origin.set(x,deck+.3,local.z)
        const [hit] = down.intersectObject(carrier.getObjectByName('body'),false)
        assert(hit,'missing flight deck below aircraft')
        within(hit.point.y-deck,-.01,.08,'deck markings')
        within(jetBox.min.y-hit.point.y,-.06,.03,'wheel contact')
        laneChecks++
      }
      if (!tick) assert.equal(command(g,ship.team,{type:'deck',id:ship.id}),'')
    }
    step(g,.05)
  }
}
assert(laneChecks>500 && minGap>.1, 'insufficient catapult clearance')

// Inspect both foliage meshes with the real instance transforms on each map.
let count=0, shortest=Infinity, tallest=0
for(let id=0;id<9;id++) {
  const trees = createMap(id,1).trees
  if (!trees.length) continue
  const root = new Group()
  forest(root,trees.map(t=>({...t,y:0})),{value:0})
  const matrix = new Matrix4()
  const heights = root.userData.forest.map(geometry=>{
    geometry.computeBoundingBox()
    return geometry.boundingBox
  })
  let n=0
  for(const group of root.children) for(let i=0;i<group.count;i++) {
    group.getMatrixAt(i,matrix)
    for(const box of heights) {
      const canopy = box.clone().applyMatrix4(matrix)
      within(canopy.max.y,DEFS.infantry.height*2.5,DEFS.infantry.height*11,'tree height on map '+id)
      assert(canopy.min.y<=0,'floating tree')
      shortest = Math.min(shortest,canopy.max.y)
      tallest = Math.max(tallest,canopy.max.y)
    }
    n++
  }
  assert.equal(n,trees.length)
  count+=n
}
assert(count>0,'no trees measured')

for(const [kind,list] of Object.entries(samples)) {
  const range = key=>{
    const values = list.map(v=>v[key])
    return [...new Set([Math.min(...values),Math.max(...values)].map(x=>x.toFixed(2)))].join('–')
  }
  rows.push({kind, width:range('width'), length:range('length'), top:range('top'), defined:DEFS[kind].height})
}
console.table(rows)
console.log(`Scale OK: ${rows.length*12} model poses, ${count} trees (${shortest.toFixed(2)}–${tallest.toFixed(2)}), ${laneChecks} deck samples at y=${deck}, minimum wing gap ${minGap.toFixed(2)} in world units.`)
