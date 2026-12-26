import assert from 'node:assert/strict'
import {Scene,PerspectiveCamera} from 'three'
import {createSignatures} from '../src/signatures.js'

const scene=new Scene(),fx=createSignatures(scene)
const camera=new PerspectiveCamera(50,1.6,.03,130)
const mesh=scene.children.find(child=>child.isMesh)
const {geometry:g}=mesh
const cap=g.getAttribute('position').count
const actions=['surge','aegis','zephyr','eclipse','volt','frost','bloom','dusk']
const peak={}
const impacts=new Set()
function sample(action,time,yaw=0){
 const sign=Math.cos(yaw),dive=action==='zephyr'||action==='bloom',block=action==='aegis'||action==='frost'
 const finish=dive?Infinity:block?.315:.462
 const d=Math.min(time,finish)
 const base=dive?.348:block?2.726:2.93
 const height=d<0?base-3*d-4.905*d*d:dive?base+6.7*d-4.905*d*d:
  base+(.108-base)*d/finish+4.905*d*(finish-d)
 const ball={x:sign*(action==='eclipse'||action==='dusk'?3*Math.sin(d*5.72):d*2),y:height,z:sign*(.42+(dive?3.6:block?9:17)*d)}
 const hitter={x:0,y:dive?0:block?.61:.71,z:dive?-.85*sign:0,yaw}
 const landing=time>=finish?{...ball,t:4+finish}:null
 return {action,t:4+time,powerTime:time,ball,hitter,camera,landing}
}
function check(action){
 const n=g.drawRange.count
 assert(mesh.visible&&n>0,action+' missing effect')
 assert(n%3===0&&n<=g.index.count,action+' triangle budget')
 const limit=g.index.array.subarray(0,n).reduce((a,b)=>Math.max(a,b),0)+1
 assert(limit<cap,action+' vertex budget')
 for(const name of ['position','color']){
  const a=g.getAttribute(name)
  assert(a.array.subarray(0,limit*a.itemSize).every(Number.isFinite),action+' invalid '+name)
 }
 peak[action]=Math.max(peak[action]||0,limit)
 return g.getAttribute('position').array.slice(0,limit*3)
}
function off(){
 assert.equal(scene.children.filter(c=>c.visible).length,0,'residual geometry')
}
for(const yaw of [0,Math.PI]){
 camera.position.set(2.8,3.1,7.5)
 camera.lookAt(0,1,0)
 for(const action of actions){
  const armed={...sample(action,-.15,yaw),powerTime:Infinity,charging:true}
  fx.update(armed);check(action)
  for(const fps of [24,60,240]){
   for(let i=-Math.ceil(.28*fps);i<=Math.ceil(.89*fps);i++){
    const t=i/fps,frame=sample(action,t,yaw)
    fx.update(frame)
    if(t<.88&&i%Math.ceil(fps/20)===0){
     const first=check(action)
     fx.update(frame)
     assert.deepEqual(check(action),first,action+' changed during freeze')
    }
   }
   const rewind=sample(action,.019,yaw)
   fx.update(rewind)
   const after=check(action)
   fx.clear();off();fx.update(rewind)
   assert.deepEqual(check(action),after,action+' stale trail after rewind')
  }
  fx.update({...armed,charging:false});off()
  fx.update(sample(action,1.45,yaw));off()
  fx.update({...sample(action,.1,yaw),intensity:0});off()
 }
}
// Instant studio changes and grazing replay angles must not leak any state.
camera.position.set(-5,1.7,0);camera.lookAt(0,1.7,0)
for(const action of actions){
 for(const time of [-.25,0,.04,.125,.225,.3,.32,.46,.48,.58]){
  fx.update(sample(action,time))
  check(action)
  if(time===0)impacts.add(g.drawRange.count)
 }
 // A studio seek without history may supply just the original contact point.
 const frame=sample(action,.123),anchor=sample(action,0).ball
 fx.clear();fx.update({...frame,anchor})
 const first=check(action)
 fx.clear();fx.update({...frame,anchor:{...anchor,x:anchor.x+1}})
 assert.notDeepEqual(check(action),first,action+' ignored contact anchor')
 // Two arcs with identical endpoints should leave visibly different trails.
 function arc(amount){
  fx.clear()
  for(let i=0;i<=12;i++){
   const step=sample(action,i/60)
   step.ball.x+=amount*i*(12-i)/36
   fx.update(step)
  }
  return check(action)
 }
 assert.notDeepEqual(arc(0),arc(1),action+' did not follow ball history')
}
assert.equal(impacts.size,actions.length,'distinct impact geometry per hero')
fx.update(sample(undefined,0));off()
assert.equal(scene.children.length,1)
console.log(actions.length+' signatures, both directions, 24/60/240 fps, freeze, rewind, switch and landing OK. Sampled peak vertices / '+cap,peak)
