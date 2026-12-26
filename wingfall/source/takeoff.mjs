// Sample the live character rig, including cloth and flight controls.
// Run: node source/takeoff.mjs
// Then: blender --background --factory-startup -P source/takeoff.py
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {createPilot} from '../src/pilot.js'
import {spawn,step,dt} from '../src/flight.mjs'
import {animatePilot} from '../src/aero.js'

const base=fileURLToPath(new URL('../',import.meta.url)),out=base+'work/takeoff/'
fs.mkdirSync(out,{recursive:true})
const buf=fs.readFileSync(base+'assets/pilot.glb')
const model=await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'')
const pilot=createPilot(model)
pilot.setSuit(0)
const nodes=[],groups=[],materials=[],faces=[],swatches=[]
let count=0
model.scene.traverse(node=>{
  if(!node.isMesh)return
  const geo=node.geometry,mat=node.material,id=materials.findIndex(row=>row.name===mat.name)
  const mi=id>=0?id:materials.push({name:mat.name,roughness:mat.roughness,metallic:mat.metalness})-1
  const {position,color}=geo.attributes
  groups.push({name:node.name,material:mi,first:count,length:position.count,faces:geo.index.count/3})
  nodes.push(node)
  for(let i=0;i<geo.index.count;i++)faces.push(geo.index.getX(i)+count)
  for(let i=0;i<color.count;i++)swatches.push(color.getX(i),color.getY(i),color.getZ(i),1)
  count+=position.count
})
fs.writeFileSync(out+'triangles.bin',new Uint32Array(faces))
fs.writeFileSync(out+'colors.bin',new Float32Array(swatches))
const fps=24,keys=[],positions=new Float32Array(count*3)
const file=fs.openSync(out+'xyz.bin','w'),point=new T.Vector3()
const flight=spawn(0)
let tick=0
try{
  for(let k=-228;k<=342;k+=5){
    const t=k*dt
    while(tick<k){step(flight,{assist:true});tick++}
    const p=k<0?{...flight,time:t,s:53*t}:flight
    animatePilot(pilot,p,t)
    pilot.root.position.add(new T.Vector3(0,-2428.98,53*t))
    pilot.root.updateMatrixWorld(true)
    const anchor=pilot.root.position
    // Blender is Z-up. Keep location keyframes separate from the mesh for editing.
    keys.push({time:t,position:[anchor.x,-anchor.z,anchor.y]})
    let i=0
    for(const node of nodes){
      const pos=node.geometry.attributes.position
      for(let j=0;j<pos.count;j++){
        point.fromBufferAttribute(pos,j).applyMatrix4(node.matrixWorld).sub(anchor)
        positions[i++]=point.x;positions[i++]=-point.z;positions[i++]=point.y
      }
    }
    if(i!==positions.length||!positions.every(Number.isFinite))throw Error('Bad frame '+k)
    fs.writeSync(file,positions)
  }
}finally{fs.closeSync(file)}
fs.writeFileSync(out+'scene.json',JSON.stringify({fps,keys,count,groups,materials},null,2))
console.log('Baked',count,'vertices in',keys.length,'poses at',fps,'fps')
