import {strict as assert} from 'node:assert'
import * as T from 'three'
import {createSurge} from '../src/surge.js'
const scene=new T.Scene(),fx=createSurge(scene),mesh=scene.children[0],geometry=mesh.geometry
const camera=new T.PerspectiveCamera(45,1,.01,100)
camera.position.set(-3.8,4.1,10);camera.lookAt(0,0,0)
const hitter={x:0,y:.63,z:1.4,yaw:Math.PI}
const options={hitter,camera}
function compute(time,land=.4,base=2){
 let u=Math.min(time,land)
 const ball={x:4*u,y:3-5*u-4.9*u*u,z:1.2-18*u}
 const landing=time>=land?{...ball,t:base+land}:null
 return {t:base+time,powerTime:time,charging:time<0,ball,landing,...options}
}
const geom=()=>{
 let n=geometry.drawRange.count
 assert(n<=geometry.index.count)
 const vertexCount=1+geometry.index.array.subarray(0,n).reduce((a,b)=>Math.max(a,b),0)
 assert(vertexCount<=geometry.attributes.position.count)
 const data=geometry.attributes.position.array.subarray(0,vertexCount*3)
 assert(data.every(Number.isFinite))
 assert(geometry.attributes.color.array.subarray(0,vertexCount*4).every(Number.isFinite))
 return data.slice()
}
for(const freq of [24,60,240]){
 let old
 for(let i=-freq*.5;i<=freq*1.5;i++){
  const t=i/freq,params=compute(t)
  fx.update(params)
  const expected=geom()
  fx.update(params)
  assert.deepStrictEqual(geom(),expected)
  if(t>1.1)assert.equal(mesh.visible,false)
 }
}
fx.update({...compute(-.3),powerTime:Infinity})
assert(mesh.visible);geom()
fx.update({...compute(.1),powerTime:Infinity})
assert(!mesh.visible)
fx.update(compute(0));fx.update(compute(.1));fx.update(compute(.2,.2));geom()
fx.update(compute(.01))
const afterRewind=geom()
fx.clear();fx.update(compute(.01));assert.deepStrictEqual(geom(),afterRewind)
fx.clear();assert(!mesh.visible)
const params=Array.from({length:130},(_,i)=>compute((i-40)/120))
const start=performance.now()
for(let i=0;i<18;i++)for(const frame of params)fx.update(frame)
console.log('freeze, 24/60/240 fps, rewind, visibility, bounds and finite checks pass. avg CPU ms/update',((performance.now()-start)/18/130).toFixed(3))
