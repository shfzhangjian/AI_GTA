import {writeFileSync,existsSync, readFileSync} from 'node:fs'
import {dummyRig, rigFrom,pose,keys} from '../src/dance.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
let rig=dummyRig()
if(existsSync('public/dancer.glb')){
  const data=readFileSync('public/dancer.glb')
  const gltf=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
  rig=rigFrom(gltf.scene)
  console.log(keys.map(name=>[name,rig[name].position.toArray(),rig[name].quaternion.toArray()]))
}
const frames=[],markers=[],fps=30
let action=null
for(let f=0;f<240;f++){
  const beat=f/15
  const lane=[0,1,2,-1,0,1,3,-1][beat%8]
  if(lane>=0){
    markers.push({frame:f+1,name:['Kick','Pop','Jump','Spin'][lane],lane})
    action={beat,lane}
  }
  pose(rig,beat,action?{...action,age:(beat-action.beat)*.5}:null)
  frames.push(Object.fromEntries(keys.map(k=>[k,[...rig[k].position.toArray(),...rig[k].quaternion.toArray()].map(x=>+x.toFixed(7))])))
}
writeFileSync('blender/motion.json',JSON.stringify({fps,bpm:120,frames,markers}))
