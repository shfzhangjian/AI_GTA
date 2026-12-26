/** Inspect the actual skinned triangles against the simulator's ball and ground.
 * Read-only. Columns in mm. Negative values mean overlap. Pass action names
 * as arguments to restrict the report, e.g. node qa/bake-contact.mjs block dive.
 */
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Triangle,Vector3} from 'three'
import {pose,createAthlete} from '../src/athlete.js'
import {moves,sampleAction} from '../src/motions.js'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const {scene}=await new GLTFLoader().parseAsync(new Uint8Array(readFileSync('assets/athlete.glb')).buffer,'')
const g=createAthlete(scene,0)
let skin
g.traverse(o=>{if(o.isSkinnedMesh)skin=o})
const {bones}=skin.skeleton,geo=skin.geometry,ix=geo.index
const count=geo.attributes.position.count
const tri=new Triangle(),tmp=new Vector3(),delta=new Vector3()
const points=Array.from({length:count},()=>new Vector3())
const joints=points.map((_,i)=>{
 const ids=geo.attributes.skinIndex,w=geo.attributes.skinWeight
 let j=0
 for(let k=1;k<4;k++)if(w.getComponent(i,k)>w.getComponent(i,j))j=k
 return bones[ids.getComponent(i,j)].name
})
// Every vertex from the sole, plus regular samples on the upper body, to
// detect penetration while rolling onto a hip, forearm or shoulder.
const floorProbes=points.map((_,i)=>i).filter(i=>/Foot/.test(joints[i])||!(i%17))
function sample(name,t){
 const args=sampleAction(name,t)
 pose(g,args)
 g.position.set(args.x??0,args.y??0,args.z??0)
 g.rotation.y=args.yaw??0
 g.updateMatrixWorld(true)
 skin.skeleton.update()
 return args
}
function place(i){
 return skin.getVertexPosition(i,points[i]).applyMatrix4(skin.matrixWorld)
}
function contact(name){
 const m=moves[name]
 if(!m.offset||name==='hold')return ''
 sample(name,m.contact)
 const center=new Vector3(...m.offset).applyMatrix4(g.matrixWorld)
 for(let i=0;i<count;i++)place(i)
 const nearest={}
 for(let k=0;k<ix.count;k+=3){
  const [a,b,c]=[ix.getX(k),ix.getX(k+1),ix.getX(k+2)]
  const joint=joints[a]
  if(!/Hand|Fore|Arm|Thumb|Knuckle|Digits|Tips/.test(joint))continue
  tri.set(points[a],points[b],points[c]).closestPointToPoint(center,tmp)
  const d=tmp.distanceTo(center)-.108
  if(!nearest[joint]||nearest[joint].d>d)nearest[joint]={d,point:tmp.clone()}
 }
 const sorted=Object.entries(nearest).sort((a,b)=>a[1].d-b[1].d)
 const [j,best]=sorted[0]
 assert.ok(Number.isFinite(best.d)&&Math.abs(best.d)<.008,name+' contact out of tolerance '+best.d)
 delta.copy(best.point).sub(center).normalize().multiplyScalar(best.d)
 const touches=sorted.filter(([k,q])=>k===j||q.d<.015)
 return touches.map(([name,q])=>name+' '+mm(q.d)).join(' / ')+(Math.abs(best.d)>.008?'   Δball '+delta.toArray().map(mm).join(','):'')
}
const mm=d=>Math.round(d*1000)
const args=process.argv.slice(2)
console.log('Action       Min Y   stance gap   Nearest arm surface to ball, mm')
for(const name of args.length?args:Object.keys(moves)){
 let min=1,max=-1,at=0,region=''
 const n=Math.ceil(30*moves[name].length)
 for(let j=0;j<=n;j++){
  const args=sample(name,j/n)
  let ground=1
  let joint
  for(const i of floorProbes){const y=place(i).y;if(y<ground){ground=y;joint=joints[i]}}
  if(ground<min){min=ground;at=j/n;region=joint}
  if(!args.jump)max=Math.max(max,ground)
 }
 assert.ok(min>-.012,name+' ground penetration '+min)
 console.log(name.padEnd(12),String(mm(min)).padStart(5),String(mm(max)).padStart(8),'    ',contact(name),min<-.018?'  '+region+' min Y at phase '+at.toFixed(2):'')
}
