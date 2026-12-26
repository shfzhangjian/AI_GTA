import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {pose,createAthlete,dress} from '../src/athlete.js'
const data = await new GLTFLoader().parseAsync(new Uint8Array(readFileSync('assets/athlete.glb')).buffer,'')
const g=createAthlete(data.scene,0), bones=[]
g.traverse(m=>{if(m.isBone)bones.push(m)})
for (const action of ['dig','spike','set','serve','run']){
  let last={},dist={}
  for(let i=0;i<=240;i++){
   let p=i/240, dt=(p-.55)*({spike:.87,serve:1.05}[action]||.64)
   let jump=['spike','serve'].includes(action)?Math.max(0,1-Math.pow(dt/(action==='spike'?.383:.214),2)):0
   pose(g,{time:p,action,phase:action==='run'?0:p,jump,speed:action==='run'?1:0,step:p*2.35})
   g.updateMatrixWorld(true)
   for(const b of bones){
    const r=b.getWorldQuaternion(new T.Quaternion())
    if(i>0){
      let a=r.angleTo(last[b.name])*180/Math.PI
      assert(Number.isFinite(a)&&a<24, action+' '+b.name+' discontinuity at '+p)
      if(a>3&&(!dist[b.name]||dist[b.name][0]<a))dist[b.name]=[Math.round(a),p.toFixed(3)]
    }
    last[b.name]=r
   }
  }
  console.log(action,dist)
}
