import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Quaternion} from 'three'
import {createAthlete,pose} from '../src/athlete.js'
import {blockingPose} from '../src/gestures.js'
import assert from 'node:assert/strict'
const {scene}=await new GLTFLoader().parseAsync(new Uint8Array(readFileSync(new URL('../assets/athlete.glb',import.meta.url))).buffer,'')
const g=createAthlete(scene,0)
const bones=g.getObjectByName('Player').skeleton.bones
const prev=bones.map(()=>new Quaternion()), q=new Quaternion()
let bad=0,n=0
for(const tag of ['high','double','fist','low','pat','jump','hug','pat-loss','fist-loss','low-loss','hug-loss']){
 const [kind,loss]=tag.split('-')
 for(let variant=0;variant<4;variant++)for(let player=0;player<2;player++){
  const gesture={kind,loss:!!loss,player,variant}
  g.userData.hero=variant*2+player
  const worst={}
  for(let i=0;i<=240;i++){
   const phase=i/240,root=blockingPose(gesture,phase)
   pose(g,{action:'five',phase,time:phase*1.4,gesture,...root,festival:kind==='double'})
   g.rotation.y=root.yaw;g.position.set(root.x,root.y,root.z)
   g.updateMatrixWorld(true)
   for(let j=0;j<bones.length;j++){
    const b=bones[j]
    b.getWorldQuaternion(q)
    const deg=prev[j].angleTo(q)*180/Math.PI
    assert(Number.isFinite(deg),tag+' '+b.name)
    if(i&&deg>+String(process.env.DEG||22)&&(!worst[b.name]||deg>worst[b.name].deg))worst[b.name]={deg,phase}
    prev[j].copy(q)
   }
   n++
  }
  const list=Object.entries(worst).filter(([k])=>!/Knuckle|Digits|Tips|Thumb/.test(k))
  if(list.length){
   bad++
   console.log(tag,variant,player,list.map(([k,{deg,phase}])=>k+' '+Math.round(deg)+'° at '+phase.toFixed(3)).join(', '))
  }
 }
}
console.log(n,'poses',bad,'clips over limit')
assert.equal(bad,0)
