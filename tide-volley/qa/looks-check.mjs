/** Validate shared bind rig, palettes, outfit combinations and contact surfaces.
 * Run node qa/looks-check.mjs from the game root after the Blender export. */
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Color, Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {pose,createAthlete,dress} from '../src/athlete.js'
import {moves,sampleAction} from '../src/motions.js'
import roster from '../art/roster.json' with {type:'json'}

const {scene}=await new GLTFLoader().parseAsync(new Uint8Array(readFileSync('assets/athlete.glb')).buffer,'')
const bodies=scene.getObjectByName('Body').children
assert.deepEqual(Object.keys(bodies[0].morphTargetDictionary),roster.slice(1).map(h=>h.key))
const pieces=new Set(),materials=new Set()
scene.traverse(m=>{
 if(!m.isSkinnedMesh)return
 pieces.add(m.parent.name==='Reef'?m.name:m.parent.name)
 materials.add(m.material.name)
})
assert.equal(new Set(roster.map(h=>h.key)).size,roster.length)
for(const entry of roster){
 assert.equal(entry.wear.length,4)
 assert.equal(entry.kits.length,4)
 assert.ok(entry.wear[entry.default])
 for(const outfit of entry.wear)for(const item of outfit)assert.ok(pieces.has(item),item)
 for(const m in entry.tints)assert.ok(materials.has(m),m)
 for(const tint of [...entry.kits.flat(),...Object.values(entry.tints)])assert.match(tint,/^#[0-9a-f]{6}$/i)
}
const p=new Vector3()
const contact=[],feet=[]
let vertices=0,poses=0
const kitGeometry=new Set()
for(const [hero,profile] of roster.entries()){
 const g=createAthlete(scene,profile.default,hero)
 const skin=g.getObjectByName('Player')
 assert.equal(skin.skeleton.bones.length,36)
 assert.equal(g.userData.hero,hero)
 const teamColors=['#1f82c1','#402bd4','#aadaff']
 for(let style=0;style<4;style++){
  dress(g,style,hero)
  const geo=skin.geometry
  assert.equal(g.userData.hero,hero)
  assert(!kitGeometry.has(geo))
  kitGeometry.add(geo)
  assert.deepEqual(Object.keys(geo.morphAttributes),[])
  const {color,position,skinWeight,normal,fabricRoughness,skinIndex}=geo.attributes
  for(const attr of [color,skinWeight,normal,fabricRoughness])assert.equal(attr.count,position.count)
  const glove=[],sole=[]
  for(let i=0;i<position.count;i++){
   const joint=skin.skeleton.bones[skinIndex.getX(i)].name
   if(/^(Hand|Digits|Thumb|Knuckle|Tips|Fore)/.test(joint))glove.push(i)
   if(/^Foot/.test(joint))sole.push(i)
   assert(Number.isFinite(normal.getX(i))&&Number.isFinite(color.getX(i)))
   const sum=skinWeight.getX(i)+skinWeight.getY(i)+skinWeight.getZ(i)+skinWeight.getW(i)
   assert(Math.abs(sum-1)<.0001,'skinning weights should sum to one')
  }
  // Ball contact surfaces must have identical rest positions for every build.
  const bind=glove.map(i=>p.fromBufferAttribute(position,i).toArray())
  if(!contact.length)contact.push(...bind)
  else assert.deepEqual(bind,contact)
  const stance=sole.map(i=>p.fromBufferAttribute(position,i).toArray())
  if(!feet.length)feet.push(...stance)
  else assert.deepEqual(stance,feet,'foot geometry must match the sand probes')
  for(const [action,m] of Object.entries(moves)){
   pose(g,sampleAction(action,m.contact))
   g.updateMatrixWorld(true)
   skin.skeleton.update()
   for(let i=0;i<position.count;i++){
    skin.getVertexPosition(i,p)
    assert(Number.isFinite(p.lengthSq())&&p.lengthSq()<10,action)
    vertices++
   }
   poses++
  }
  for(const team of [1,2,3]){
   dress(g,style,hero,team,teamColors)
   assert.equal(g.userData.hero,hero)
   assert.equal(g.userData.team,team)
   const shirt=skin.geometry
   assert.equal(shirt.index.count,geo.index.count+(team===2?0:(116-88)*3))
   const c=new Color(teamColors[0])
   const col=shirt.attributes.color
   let top=0
   for(let i=0;i<col.count;i++){
    if(Math.abs(col.getX(i)-c.r)<.001&&Math.abs(col.getY(i)-c.g)<.001&&Math.abs(col.getZ(i)-c.b)<.001)top++
   }
   assert(top>0,'team top missing')
  }
  dress(g,style,hero,0,teamColors)
  assert.equal(skin.geometry,geo)
  if(style===profile.default)console.log(profile.name,geo.index.count/3,'triangles')
 }
}
assert(contact.length>0&&feet.length>0)
const guests=[4,5,6].map(i=>createAthlete(scene,i).getObjectByName('Player'))
for(const g of guests){
 assert.equal(g.skeleton.bones.length,36)
 assert.ok(g.geometry.index.count/3>20000)
}
assert.notEqual(guests[0].skeleton.bones[1],guests[1].skeleton.bones[1])
console.log(kitGeometry.size,'hero/kit combinations +',kitGeometry.size*3,'team variants;',contact.length,'shared hand/forearm vertices;',feet.length,'shared foot vertices;',poses,'skinned poses;',vertices,'vertices')
