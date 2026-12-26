/** Palm-to-palm separation at 1 mm resolution for all unique pairings.
 * Rasterise each hand's front surface along the axis between the partners.
 * A negative distance indicates overlap. Run via node qa/five-contact.mjs.
 */
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Vector3} from 'three'
import {createAthlete,pose} from '../src/athlete.js'
import {sampleAction,moves} from '../src/motions.js'
import roster from '../art/roster.json' with {type:'json'}
const url=new URL('../assets/athlete.glb',import.meta.url)
const {scene}=await new GLTFLoader().parseAsync(new Uint8Array(readFileSync(url)).buffer,'')
const w=651,h=471
function player(id){
 const actor=createAthlete(scene,roster[id].default,id)
 const skin=actor.getObjectByName('Player'),{index,attributes:a}=skin.geometry
 const points=new Map(),faces=[]
 for(let i=0;i<index.count;i+=3){
  const ids=[index.getX(i),index.getX(i+1),index.getX(i+2)]
  const bone=skin.skeleton.bones[a.skinIndex.getX(ids[0])]
  if(!/Hand|Fore|Digits|Knuckle|Thumb|Tips/.test(bone.name))continue
  for(const v of ids)if(!points.has(v))points.set(v,new Vector3())
  faces.push(ids.map(i=>points.get(i)))
 }
 return (phase,festival)=>{
  pose(actor,{...sampleAction('five',phase),time:phase*1.3+id*.719,festival})
  actor.updateMatrixWorld(true)
  skin.skeleton.update()
  for(const [i,p] of points){
   skin.getVertexPosition(i,p).applyMatrix4(skin.matrixWorld).multiplyScalar(1000)
   p.x+=(w-1)/2
   p.y-=1560
  }
  const buf=new Float32Array(w*h).fill(-Infinity)
  for(const [a,b,c] of faces){
   const y0=Math.max(0,Math.ceil(Math.min(a.y,b.y,c.y))),y1=Math.min(h-1,Math.max(a.y,b.y,c.y))
   const x0=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x))),x1=Math.min(w-1,Math.max(a.x,b.x,c.x))
   const bx=b.x-a.x,by=b.y-a.y,cx=c.x-a.x,cy=c.y-a.y
   const d=bx*cy-cx*by
   if(Math.abs(d)<1e-7)continue
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const u=((x-a.x)*cy-(y-a.y)*cx)/d,v=(bx*(y-a.y)-by*(x-a.x))/d
    if(u<0||v<0||u+v>1)continue
    const k=y*w+x
    buf[k]=Math.max(buf[k],a.z+u*(b.z-a.z)+v*(c.z-a.z))
   }
  }
  return buf
 }
}
const players=roster.map((_,i)=>player(i))
for(const festival of [false,true]){
 for(const ms of [-95,-40,0,40,95]){
  const phase=moves.five.contact+ms/(1000*moves.five.length)
  const hands=players.map(sample=>sample(phase,festival))
  let min=Infinity,max=-Infinity,n=0,low=Infinity,high=-Infinity
  for(let i=0;i<players.length;i++)for(let j=0;j<i;j++){
   const a=hands[i],b=hands[j]
   for(const side of festival?[-1,1]:[0]){
    let nearest=Infinity,at
    const x0=(w-1)/2+side*170-105
    for(let y=0,k=0;y<h;y++,k+=w)for(let x=x0;x<=x0+210;x++){
     const gap=940-a[k+x]-b[k+w-1-x]
     if(gap<nearest){nearest=gap;at=y+1560}
    }
    low=Math.min(low,at)
    high=Math.max(high,at)
    max=Math.max(max,nearest)
    min=Math.min(min,nearest)
    n++
   }
  }
  console.log(festival?'double':'single',ms+'ms',n+' contacts',min.toFixed(2),max.toFixed(2),'mm','y',low,high)
  assert.ok(min>=-2)
  if(Math.abs(ms)<=40)assert.ok(max<2&&low>1795&&high<1870)
  else assert.ok(min>5)
 }
}
