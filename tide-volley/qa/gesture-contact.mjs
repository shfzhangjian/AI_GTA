/** View both skinned performers along the axis between the partners.
 * Signed gaps (mm) along X, or Y for a pat/low slap. Negative values
 * are skin compression. Hug checks exclude arms wrapped behind backs.
 * node qa/gesture-contact.mjs --pairs   # all live routines at contact
 * HERO_A=0 HERO_B=5 VARIANT=0 DETAIL=1 node qa/gesture-contact.mjs
 */
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {pathToFileURL} from 'node:url'
import {duetSample,reaction} from '../src/reactions.js'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {createAthlete,pose} from '../src/athlete.js'
import {blockingPose} from '../src/gestures.js'
import roster from '../art/roster.json' with {type:'json'}
const {scene}=await new GLTFLoader().parseAsync(new Uint8Array(readFileSync(new URL('../assets/athlete.glb',import.meta.url))).buffer,'')
const px=+process.env.PIXEL||2,w=Math.ceil(1400/px),h=Math.ceil(2400/px)
function model(id){
 const actor=createAthlete(scene,roster[id].default,id)
 const skin=actor.getObjectByName('Player'),{index,attributes:a}=skin.geometry
 const names=skin.skeleton.bones.map(b=>b.name)
 const points=Array.from({length:a.position.count},()=>new Vector3()),faces=[]
 for(let i=0;i<index.count;i+=3){
  const j=index.getX(i),k=index.getX(i+1),l=index.getX(i+2)
  const bone=a.skinIndex.getX(j)
  faces.push([points[j],points[k],points[l],bone])
 }
 const depth=new Float32Array(w*h),part=new Uint16Array(w*h)
 return (root,heads)=>{
  const {kind,player,variant}=root.gesture
  pose(actor,root)
  actor.position.set(root.x,root.y,root.z)
  actor.rotation.y=root.yaw
  actor.updateMatrixWorld(true)
  skin.skeleton.update()
  let floor=10000
  for(let i=0;i<points.length;i++){
   const p=skin.getVertexPosition(i,points[i]).applyMatrix4(skin.matrixWorld).multiplyScalar(1000)
   floor=Math.min(floor,p.y)
   if(heads&&kind==='hug')p.set((p.x+700)/px,p.y/px,player?-p.z:p.z)
   else if(heads)p.set((p.z+700)/px,p.y/px,player?-p.x:p.x)
   else if(kind==='low'||kind==='pat'){
    const top=kind==='pat'?!player:Boolean(variant%2)!==Boolean(player)
    p.set((p.z+700)/px,(p.x+1200)/px,top?-p.y:p.y)
   }else p.set((p.z+700)/px,p.y/px,player?-p.x:p.x)
  }
  depth.fill(-Infinity)
  for(const [a,b,c,idx] of faces){
   const bone=names[idx]
   if(heads&&!/(Head|Eyes|Brow|Mouth|Tail|Lip|Lid|Jaw|Teeth|Enamel)/.test(bone))continue
   if(!heads&&kind==='low'&&!/(Hand|Knuckle|Digits|Tips|Thumb)/.test(bone))continue
   if(!heads&&kind==='pat'&&(player?bone!=='ArmL'&&bone!=='Spine':!/(Hand|Knuckle|Digits|Tips|Thumb)R/.test(bone)))continue
   if(kind==='hug'&&/(Hand|Knuckle|Digits|Tips|Thumb|Fore|Arm)/.test(bone))continue
   const y0=Math.max(0,Math.ceil(Math.min(a.y,b.y,c.y))),y1=Math.min(h-1,Math.max(a.y,b.y,c.y))
   const x0=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x))),x1=Math.min(w-1,Math.max(a.x,b.x,c.x))
   const bx=b.x-a.x,by=b.y-a.y,cx=c.x-a.x,cy=c.y-a.y
   const d=bx*cy-cx*by
   if(Math.abs(d)<1e-7)continue
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const u=((x-a.x)*cy-(y-a.y)*cx)/d,v=(bx*(y-a.y)-by*(x-a.x))/d
    if(u<0||v<0||u+v>1)continue
    const k=y*w+x,z=a.z+u*(b.z-a.z)+v*(c.z-a.z)
    if(z>depth[k]){depth[k]=z;part[k]=idx}
   }
  }
  return {depth,part,names,floor}
 }
}
const cache=new Map()
export function measure(ids,pose,heads=false){
  const [a,b]=ids.map((id,i)=>{
   if(!cache.has(id))cache.set(id,model(id))
   return cache.get(id)(pose[i],heads)
  })
  let min=Infinity
  const gaps={}
  for(let i=0;i<a.depth.length;i++){
   const gap=-a.depth[i]-b.depth[i]
   if(gap===Infinity||gap>min+500)continue
   const region=a.names[a.part[i]]+'/'+b.names[b.part[i]]
   if(!gaps[region]||gap<gaps[region].gap)gaps[region]={gap,y:Math.floor(i/w)*px,z:(i%w)*px-700}
   min=Math.min(gap,min)
  }
  const info=Object.entries(gaps).sort((a,b)=>a[1].gap-b[1].gap).slice(0,+process.env.DETAIL||1)
  return {min,info,floor:Math.min(a.floor,b.floor)}
}
function check(ids,pair,tag){
 const {phase,gesture:{kind,variant}}=pair[0]
 const {min,info,floor}=measure(ids,pair)
 const down=['pat','low'].includes(kind)
 console.log(ids.join(''),tag,variant,phase.toFixed(2),'floor',Math.round(floor),...info.map(([name,g])=>name+' '+g.gap.toFixed(1)+(down?' x'+(g.y-1200):' y'+g.y)+' z'+g.z))
 assert.ok(floor>-2,tag+' below court')
 if(Math.abs(phase-.55)<1e-7)assert.ok(Math.abs(min)<10,tag+' contact '+min+' mm')
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
 const args=process.argv.slice(2)
 const variants=process.env.VARIANT?[+process.env.VARIANT]:[0,1,2,3]
 const phases=process.env.PHASES?process.env.PHASES.split(',').map(Number):[.55]
 if(args.includes('--pairs')){
  for(let i=0;i<roster.length;i++)for(let j=i+1;j<roster.length;j++)for(const loss of [false,true]){
   const ids=args.includes('--reverse')?[j,i]:[i,j],score=reaction(ids,loss)
   for(const step of score.steps)for(const phase of phases){
    const p=(step.start+phase*(step.end-step.start))/score.length
    check(ids,duetSample(ids,loss,p),step.kind+(loss?'-loss':''))
   }
  }
 }else{
  const ids=[Number(process.env.HERO_A??0),Number(process.env.HERO_B??5)]
  for(const tag of args.length?args:['high','double','jump','low','fist','pat','hug','pat-loss','fist-loss','low-loss','hug-loss']){
   const [kind,loss]=tag.split('-')
   for(const variant of variants)for(const phase of phases){
    check(ids,[0,1].map(player=>{
     const gesture={kind,variant,loss:!!loss,player}
     return {action:'five',phase,gesture,time:phase*1.41,...blockingPose(gesture,phase),festival:kind==='double'}
    }),tag)
   }
  }
 }
}
