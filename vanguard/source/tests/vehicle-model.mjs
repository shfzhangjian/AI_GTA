#!/usr/bin/env node
import assert from 'node:assert/strict'
import {Matrix4,Vector3} from 'three'
import {makeModel,animateModel} from '../src/models.js'
import {disposeGear} from '../src/vehicle-motion.js'

const flat=()=>0
const plane=(x,z)=>1.3+.11*x-.14*z
const near=(v,w,epsilon,label)=>assert(Math.abs(v-w)<epsilon,
  label+' expected '+w+' ± '+epsilon+', got '+v)
const read=(mesh,index)=>{
  const m=new Matrix4()
  mesh.getMatrixAt(index,m)
  return m
}
const phase=m=>Math.atan2(m.elements[6],m.elements[5])
function pose(root,t,{height=flat,steer=0,aim=0,recoil=0,detail=true}={}){
  animateModel(root,t,true,aim-root.rotation.y,recoil,detail,{steer,aim},null,false,height)
  root.updateMatrixWorld(true)
}
let poses=0,contacts=0
function contact(root,height){
  const g=root.userData.gear
  const wheels=root.getObjectByName('wheels')
  for(let i=0;i<wheels.count;i++){
    const v=new Vector3().setFromMatrixPosition(read(wheels,i))
    v.y-=g.h/2
    v.applyMatrix4(root.matrixWorld)
    near(v.y,height(v.x,v.z),.007,root.name+' axle '+i)
    contacts++
  }
  poses++
}
// Inspect actual tire blocks and shoes, not just the vehicle origin.
function visibleBase(root){
  const mesh=root.getObjectByName('shoes')||root.getObjectByName('wheels')
  const points=mesh.geometry.attributes.position,v=new Vector3()
  let bottom=Infinity
  for(let i=0;i<mesh.count;i++){
    const m=read(mesh,i).premultiply(root.matrixWorld)
    for(let j=0;j<points.count;j++){
      bottom=Math.min(bottom,v.fromBufferAttribute(points,j).applyMatrix4(m).y)
    }
  }
  near(bottom,0,.014,root.name+' lowest tread')
}
for(const race of [0,1,2])for(const kind of ['tank','beam','missile','scout','hauler']){
  const root=makeModel(kind,race%2,race),copy=makeModel(kind,race%2,race)
  const g=root.userData.gear,n=g.stations.length
  const wheels=root.getObjectByName('wheels'),shoes=root.getObjectByName('shoes')
  assert(wheels.isInstancedMesh&&wheels.count===2*n)
  assert.notEqual(wheels.instanceMatrix,copy.getObjectByName('wheels').instanceMatrix)
  if(g.links)assert(shoes.isInstancedMesh&&shoes.count===2*g.links)
  pose(root,0,{detail:false})
  contact(root,flat);visibleBase(root)
  const lower=g.links&&Math.round(.5*g.run*g.links/g.loop)
  const z0=g.links&&read(shoes,lower).elements[14]
  const advance=.071
  root.position.z=advance
  pose(root,.05)
  near(phase(read(wheels,n)),advance/g.radius,1e-5,'wheel speed')
  near(phase(read(copy.getObjectByName('wheels'),n)),0,1e-6,'clone isolation')
  if(g.links)near(read(shoes,lower).elements[14]+root.position.z,z0,1e-5,'track slip')
  visibleBase(root);contact(root,flat)
  // LOD swaps and stationary transforms do not move a wheel.
  pose(root,.1,{detail:false})
  near(phase(read(wheels,n)),advance/g.radius,1e-5,'at rest')
  root.position.z=0
  pose(root,.15,{steer:.55})
  near(phase(read(wheels,n)),0,1e-5,'reverse')
  if(g.links){
    root.rotation.y=.06
    pose(root,.2)
    near(phase(read(wheels,0)),.06*g.axle/g.radius,1e-5,'left differential')
    near(phase(read(wheels,n)),-.06*g.axle/g.radius,1e-5,'right differential')
  }else{
    const steered=-read(wheels,n*2-1).elements[2]
    assert(steered>.09&&steered<.15,'steering should move progressively')
    near(read(wheels,n).elements[2],0,.0001,'rear axle')
  }
  root.rotation.y=.65
  pose(root,.7,{aim:1.06})
  const turret=root.getObjectByName('aim')
  if(kind!=='hauler'){
    const dir=turret.getWorldDirection(new Vector3())
    near(Math.atan2(dir.x,dir.z),1.06,.0001,'turret bearing')
  }
  pose(root,.75,{aim:1.06,recoil:.8})
  assert(root.position.y<0&&root.rotation.x<0,'suspension recoil')
  contact(root,flat)
  for(const scale of [1,2.4]){
    root.scale.setScalar(scale)
    root.rotation.y=scale-.22
    root.position.set(81,0,-35)
    pose(root,1+scale,{height:plane})
    contact(root,plane)
    const normal=new Vector3(0,1,0).applyQuaternion(root.quaternion)
    near(normal.angleTo(new Vector3(-.11,1,.14)),0,.00001,'slope fit')
  }
  disposeGear(root);disposeGear(copy)
}
// A shallow bump at only one road wheel must not tilt the entire hull.
const test=makeModel('tank'),g=test.userData.gear
const bump=(x,z)=>x>0&&Math.abs(z-g.stations[2])<.05?.14:0
pose(test,0,{height:bump})
contact(test,bump)
near(test.rotation.x,0,.00001,'isolated suspension')
disposeGear(test)
console.log('Vehicle model OK:',poses,'poses,',contacts,'ground contacts, independent belts, wheels, steering and turret bearings.')
