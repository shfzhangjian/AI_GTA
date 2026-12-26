import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {pose,createAthlete} from '../src/athlete.js'
import roster from '../art/roster.json' with {type:'json'}
const data = await new GLTFLoader().parseAsync(new Uint8Array(readFileSync('assets/athlete.glb')).buffer,'')
const g=createAthlete(data.scene,0), bones=[]
g.traverse(m=>{if(m.isBone)bones.push(m)})
import {moves,sampleAction,comboMotions} from '../src/motions.js'
// Pose style is keyed by hero. Geometry has a separate contact test.
const studies=[]
for(const action of Object.keys(moves)){
 const n=['relay','tandem'].includes(action)?comboMotions.length:action==='five'?2:1
 for(let style=0;style<n;style++)studies.push({action,style})
}
console.log('Checking',Object.keys(moves).length,'actions /',studies.length,'clips on',roster.length,'players with',bones.length,'bones and 241 samples per clip')
for (const hero of roster.keys())for(const {action,style} of studies){
 g.userData.hero=hero
 const dist={},last={}
 for(let i=0;i<=240;i++){
  const p=i/240
  const args=sampleAction(action,p,{style})
  if(action==='five')args.festival=style===1
  pose(g,args);g.updateMatrixWorld(true)
  for(const b of bones){
   const r=b.getWorldQuaternion(new T.Quaternion())
   if(i){
    let a=r.angleTo(last[b.name])*180/Math.PI
    assert(Number.isFinite(a))
    if(a>22&&(!dist[b.name]||dist[b.name][0]<a))dist[b.name]=[Math.round(a),p.toFixed(3)]
   }
   last[b.name]=r
  }
 }
 assert.equal(Object.keys(dist).length,0,[hero,action,style,JSON.stringify(dist)].join(' '))
}
