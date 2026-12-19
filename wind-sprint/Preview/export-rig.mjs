import fs from 'node:fs'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {makeRunner} from './runner.js'

// FileReader bridge for the browser exporter when invoked from Node.
globalThis.FileReader=class{
  readAsArrayBuffer(blob){blob.arrayBuffer().then(a=>{this.result=a;this.onloadend()})}
}
export async function exportRig(game){
 const avatar=makeRunner(game,0)
 const {bones,mesh}=avatar
 const n=game.restGear()
 const sockets=new Int32Array(game.memory.buffer,game.sockets(),n)
 const pieces=new Float32Array(game.memory.buffer,game.actors(),12*n)
 const geos=[new T.BoxGeometry(),new T.SphereGeometry(.5,16,12),new T.CylinderGeometry(.5,.5,1,14),
  new T.ConeGeometry(.5,1,12),new RoundedBoxGeometry(1,1,1,2,.148)]
 const geometry=[mesh.geometry.toNonIndexed()]
 const transform=new T.Matrix4(),pos=new T.Vector3(),size=new T.Vector3(),rotation=new T.Quaternion(),tint=new T.Color()
 for(let j=0;j<n;j++){
    const k=j*12
    let part=geos[pieces[k+11]].clone()
    if(part.index)part=part.toNonIndexed()
    part.deleteAttribute('uv')
    pos.fromArray(pieces,k);size.fromArray(pieces,k+3);rotation.fromArray(pieces,k+6)
    transform.compose(pos,rotation,size);part.applyMatrix4(transform)
    tint.setHex(pieces[k+10])
    const length=part.getAttribute('position').count
    const c=new Float32Array(3*length),idx=new Uint16Array(4*length),weights=new Float32Array(4*length)
    for(let i=0;i<length;i++){
       c.set([tint.r,tint.g,tint.b],i*3);idx[i*4]=sockets[j];weights[i*4]=1
    }
    part.setAttribute('color',new T.BufferAttribute(c,3))
    part.setAttribute('skinIndex',new T.BufferAttribute(idx,4))
    part.setAttribute('skinWeight',new T.BufferAttribute(weights,4))
    geometry.push(part)
 }
 mesh.geometry=mergeGeometries(geometry)
 mesh.name='WindSprintFox'
 mesh.material.name='WindSprint_Colors'
 const animations=[]
 const names=JSON.parse(fs.readFileSync('../Motion/clips.json')).map(c=>c.name)
 for(const [clip,name] of names.entries()){
    const duration=game.duration(clip)
    const frames=Math.round(duration*60)
    const times=[],keys=bones.map(()=>({p:[],q:[]}))
    for(let j=0;j<=frames;j++){
       const u=j/frames
       times.push(u*duration);game.review(clip,u);avatar.update()
       bones.forEach((bone,k)=>{
           const track=keys[k]
           const q=bone.quaternion.toArray()
           if(track.q.length && q.reduce((v,c,i)=>v+c*track.q[track.q.length-4+i],0)<0)
              for(let l=0;l<4;l++)q[l]=-q[l]
           track.p.push(...bone.position.toArray());track.q.push(...q)
       })
    }
    const list=[]
    bones.forEach((bone,k)=>{
       if(k<2)list.push(new T.VectorKeyframeTrack(bone.name+'.position',times,keys[k].p))
       list.push(new T.QuaternionKeyframeTrack(bone.name+'.quaternion',times,keys[k].q))
    })
    animations.push(new T.AnimationClip(name,duration,list))
 }
 bones.forEach((bone,i)=>{
    bone.position.fromArray(avatar.bindOffsets[i]);bone.quaternion.identity()
 })
 mesh.updateMatrixWorld(true)
 const container=new T.Group()
 container.name='WindSprint'
 container.userData.credit='CMU Graphics Lab motion captures 127_08, 127_25, 127_29. NSF EIA-0196217. BVH conversion by Bruce Hahne.'
 container.add(mesh)
 const glb=await new GLTFExporter().parseAsync(container,{binary:true,animations,trs:true})
 fs.writeFileSync('../Motion/WindSprintFox.glb',new Uint8Array(glb))
 const bytes=Buffer.from(glb)
 const doc=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString('utf8'))
 if(doc.skins[0].joints.length!==23||doc.animations.length!==names.length)throw new Error('Bad skeleton export')
 console.log('GLB',glb.byteLength,'bytes,',doc.skins[0].joints.length,'joints,',doc.animations.map(c=>c.name))
}
