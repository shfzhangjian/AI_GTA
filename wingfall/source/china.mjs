// Export original landmark surfaces, materials and per-bay UVs to Blender.
import {Scene} from 'three'
import {createChina} from '../src/china.js'
import {fileURLToPath} from 'node:url'
import fs from 'node:fs'
const folder=fileURLToPath(new URL('../work/china5/transfer/',import.meta.url))
fs.mkdirSync(folder,{recursive:true})
const list=[]
for(const city of ['beijing','shanghai']){
 const hit=createChina(new Scene(),city)
 for(const m of hit.root.children){
  const key=list.length
  for(const [attr,ext] of [['position','xyz'],['uv','uv'],['base','rgb'],['treatment','id']]){
   const data=m.geometry.attributes[attr].array
   if(data.some(z=>!isFinite(z)))throw new Error(m.name+' contains an invalid coordinate')
   fs.writeFileSync(folder+key+'.'+ext,data)
  }
  fs.writeFileSync(folder+key+'.idx',new Uint32Array(m.geometry.index.array))
  list.push({key,name:m.name,city})
 }
}
fs.writeFileSync(folder+'shapes.json',JSON.stringify(list))
