// Reuse the exact game instances for the editable Blender landmark study.
import {Scene} from 'three'
import {createParis} from '../src/paris.js'
import {fileURLToPath} from 'node:url'
import fs from 'node:fs'
const folder=fileURLToPath(new URL('../work/avenue/',import.meta.url))
fs.mkdirSync(folder,{recursive:true})
const scene=new Scene(),manifest=[]
createParis(scene)
for(const group of scene.children){
 for(const mesh of group.children){
  const k=manifest.length
  manifest.push({name:group.name,offset:-group.position.z-5620,metal:k===0,round:k===2,count:mesh.count,
   vertices:Array.from(mesh.geometry.attributes.position.array),faces:Array.from(mesh.geometry.index.array)})
  fs.writeFileSync(folder+k+'.bin',mesh.instanceMatrix.array)
  fs.writeFileSync(folder+k+'.rgb',mesh.instanceColor.array)
 }
}
fs.writeFileSync(folder+'shapes.json',JSON.stringify(manifest))
