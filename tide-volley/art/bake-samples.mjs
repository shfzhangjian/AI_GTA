/** Shared Three.js sampling for the solo and two-player Blender projects. */
import {readFileSync,writeFileSync,existsSync,unlinkSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
import {Vector3,Matrix4} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {createAthlete,pose} from '../src/athlete.js'
import roster from './roster.json' with {type:'json'}

process.chdir(fileURLToPath(new URL('../',import.meta.url)))
export const fps=60
const {scene}=await new GLTFLoader().parseAsync(new Uint8Array(readFileSync('assets/athlete.glb')).buffer,'')
export function figure(id,role=0){
  const hero=roster[id]
  const group=createAthlete(scene,hero.default,id,role,hero.kits[hero.default])
  let skin
  group.traverse(o=>{if(o.isSkinnedMesh)skin=o})
  const {bones,boneInverses}=skin.skeleton
  const attr=skin.geometry.getAttribute('position')
  const indexes=new Set()
  for(let i=0;i<attr.count;i+=53)indexes.add(i)
  const si=skin.geometry.getAttribute('skinIndex'),sw=skin.geometry.getAttribute('skinWeight')
  for(let j=0;j<bones.length;j++){
    let best=-1,distance=0
    for(let i=0;i<attr.count;i++)if(si.getX(i)===j&&sw.getX(i)>.97){
      const d=new Vector3().fromBufferAttribute(attr,i).applyMatrix4(boneInverses[j]).lengthSq()
      if(d>distance){distance=d;best=i}
    }
    if(best>=0)indexes.add(best)
  }
  const probes=Array.from(indexes)
  const bind=probes.map(i=>new Vector3().fromBufferAttribute(attr,i).toArray())
  const names=bones.map(b=>b.name)
  const matrix=new Matrix4(),point=new Vector3()
  function sample(clip,args,check){
    const frame=clip.keys.length
    pose(group,args)
    group.position.set(args.x??0,args.y??0,args.z??0)
    group.rotation.y=args.yaw??0
    group.updateMatrixWorld(true)
    // Rest-relative skin transforms include root travel, jumps and turns.
    const row=bones.map((b,k)=>matrix.multiplyMatrices(b.matrixWorld,boneInverses[k]).toArray())
    if(!row.every(m=>m.every(Number.isFinite)))throw Error(clip.name+' has non-finite transforms at frame '+frame)
    clip.keys.push(row)
    if(check){
      skin.skeleton.update()
      clip.checks[frame]=probes.map(i=>skin.getVertexPosition(i,point).applyMatrix4(skin.matrixWorld).toArray())
    }
  }
  return {group,sample,bind,names}
}
export function bake(script,data){
  const blender=process.env.BLENDER_EXE||['C:/Program Files/Blender Foundation/Blender 5.3/blender.exe',
    '/Applications/Blender.app/Contents/MacOS/Blender'].find(existsSync)||'blender'
  const input='art/bake-'+process.pid+'.json'
  writeFileSync(input,JSON.stringify(data))
  try{
    const result=spawnSync(blender,['--background','--factory-startup','art/athlete.blend',
      '--python-exit-code','1','-P',script,'--',input],{windowsHide:true,stdio:'inherit'})
    if(result.error)throw result.error
    if(result.status!==0)throw Error('Baking failed, see Blender log')
  }finally{unlinkSync(input)}
}
