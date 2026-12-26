// Package the game geometry, actual sign textures and motion for Blender.
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {fileURLToPath} from 'node:url'
import fs from 'node:fs'
const dir=fileURLToPath(new URL('../work/ports6/',import.meta.url))
fs.mkdirSync(dir,{recursive:true})
const {outputFiles}=await build({stdin:{contents:"export {Scene} from 'three'; export {createPort} from './src/ports.js'",resolveDir:process.cwd()},bundle:true,globalName:'port',write:false})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await browser.newPage()
 await page.addScriptTag({content:outputFiles[0].text})
 for(const place of ['chongqing','hongkong','shenzhen']){
  const {events,weather}=JSON.parse(fs.readFileSync('video/'+place+'.json','utf8'))
  const study=await page.evaluate(({place,events,weather})=>{
   const scene=new port.Scene()
   const update=port.createPort(scene,place,weather).update
   const list=scene.children.map((node,k)=>{
    const meshes=[]
    const name=node.name||(place==='hongkong'?'Ferry ':'Traffic ')+(k+1)
    for(const mesh of node.isMesh?[node]:node.children){
     const g=mesh.geometry, attrs=g.attributes
     if(mesh.isInstancedMesh){
      meshes.push({type:mesh.material.isMeshBasicMaterial?'Lighting':'Structure',
       matrices:Array.from(mesh.instanceMatrix.array),rgb:Array.from(mesh.instanceColor.array),
       strength:mesh.material.isMeshBasicMaterial?mesh.material.color.r:0})
     }else{
      mesh.updateMatrix()
      const type=attrs.clad?'Facades':mesh.material.map?'Signs':'Water'
      meshes.push({type,xyz:Array.from(attrs.position.array),uv:Array.from(attrs.uv.array),
       indices:Array.from(g.index.array),rgb:attrs.clad?Array.from(attrs.clad.array):null,
       matrix:node===mesh?null:mesh.matrix.toArray(),image:mesh.material.map?.image.toDataURL()})
     }
    }
    return {name,meshes,frames:[]}
   })
   const camera=[]
   for(let f=0;f<300;f++){
    const s=5418+420*f/299,j=events.findIndex(e=>e[1]>=s),a=events[j-1],b=events[j]
    const t=(s-a[1])/(b[1]-a[1]),seconds=a[0]+t*(b[0]-a[0])
    camera.push([0,s-5500,a[2]+t*(b[2]-a[2])-198])
    update(s,seconds)
    scene.updateMatrixWorld(true)
    scene.children.forEach((node,k)=>list[k].frames.push(node.matrixWorld.toArray()))
   }
   for(const obj of list)if(obj.frames.every(m=>m.every((x,i)=>x===obj.frames[0][i])))obj.frames.length=1
   return {place,weather,camera,list}
  },{place,events,weather})
  let i=0
  for(const {meshes} of study.list)for(const mesh of meshes)if(mesh.image){
   const file=place+(++i)+'.png'
   fs.writeFileSync(dir+file,Buffer.from(mesh.image.split(',')[1],'base64'))
   mesh.image=file
  }
  fs.writeFileSync(dir+place+'.json',JSON.stringify(study))
  console.log(place,weather,study.list.length,'groups,',i,'signs')
 }
}finally{await browser.close()}
