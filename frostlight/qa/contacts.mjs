import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {createContacts} from '../src/contacts.js'
import {park} from '../src/park.js'
import {games,V} from '../src/shared.js'
import assert from 'node:assert/strict'
const ctx=new Proxy({},{get:()=>()=>ctx})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
globalThis.window={}
GLTFLoader.prototype.loadAsync=async()=>({scene:new T.Group()})
const land=await park(new T.Scene(),{ctx,pool(){},road(){}})
const contacts=createContacts(land)
const q=V()
function test(x,z,r=.44){
  q.set(x,0,z)
  land.collide(q,r)
  return Math.hypot(q.x-x,q.z-z)
}
console.log('blockers',land.blockers.length)
const routes=[...new Set(land.crowd.map(a=>a.path))]
for(let j=0;j<routes.length;j++){
  const path=routes[j]
  for(let i=0;i<path.length;i++){
    const a=path[i],b=path[(i+1)%path.length]
    let depth=.00001,message=''
    for(let l=0;l<=200;l++){
      const x=a[0]+(b[0]-a[0])*l/200,z=a[1]+(b[1]-a[1])*l/200
      const d=test(x,z,.53)
      if(d>depth){depth=d;message=[j,i,a,b,x,z,depth].join('  ')}
    }
    assert.ok(!message,'route blocked '+message)
  }
}
for(const g of games)for(const x of [-1.545,-.515,0,.515,1.545])
  assert.ok((g.id===6?test(g.x+1.25,g.z+x):test(g.x+x,g.z))<.0001,'portal '+g.id)
for(let z=16.7;z>-35;z-=.1)for(const x of [-1.545,-.515,0,.515,1.545])assert.ok(test(x,z)<1e-6)
console.log('Main path OK')
function player(i,x,z){
  return {i,pos:V(x,0,z),shade:new T.Group(),person:{root:new T.Group()},speed:1,
    camera:new T.PerspectiveCamera(),first:true}
}
const move=(p,dx=0,dz=0)=>{
  p.pos.x+=dx;p.pos.z+=dz
  p.person.root.position.copy(p.pos)
  p.shade.position.copy(p.pos)
  p.camera.position.copy(p.pos)
}
const dt=1/60
const empty={...land,crowd:[]}
for(const kind of ['peer','npc','stationary','cross','stack','pin']){
  const a=player(0,-3,-6),b=player(1,0,-6)
  let list=[a,b],map=empty
  move(a);move(b)
  if(kind==='peer'){list=[a];a.peers=[{i:1,pos:b.pos,game:-1}]}
  if(kind==='npc'){list=[a];map={...land,crowd:[{npc:b.person,shade:b.shade}]}}
  if(kind==='stack'){
    list=[a,b,player(2,0,-6),player(3,0,-6)]
    a.pos.x=0
  }
  if(kind==='pin'){
    a.pos.set(0,0,-35)
    b.pos.set(0,0,-37.55)
  }
  const resolve=createContacts(map)
  let vibration=0
  for(let j=0;j<300;j++){
    const start=a.pos.clone()
    move(a,kind==='stack'||kind==='pin'?0:5.3*dt,kind==='pin'?-5.3*dt:0)
    if(kind==='cross')move(b,-5.3*dt)
    resolve(dt,list)
    if(j>120)vibration=Math.max(vibration,a.pos.distanceTo(start))
    const check=kind==='npc'?[a,{pos:b.person.root.position}]:kind==='stack'?list:[a,b]
    if(j>3)for(let i=0;i<check.length;i++)for(let k=i+1;k<check.length;k++)
      assert.ok(check[i].pos.distanceTo(check[k].pos)>.81,kind+' overlap')
    assert.ok(a.pos.distanceTo(a.person.root.position)<.0001)
    assert.ok(test(a.pos.x,a.pos.z)<.0001)
  }
  assert.ok(vibration<.001,kind+' vibrates '+vibration)
  if(kind==='npc')assert.ok(b.person.root.position.distanceTo(b.pos)<.02,'passive NPC moved')
  console.log(kind,'OK')
}
// Populate the park, then check all obstacle and pedestrian pairs on each tick.
let minGap=100,worst=0
const locals=[0,1,2,3].map(i=>player(i,(i-1.5)*1.03,16.7))
const seen=land.crowd.map(a=>new Set([a.part]))
for(let n=0;n<2400;n++){
  const list=n<320?locals:[]
  land.update(n/30,1/30,list)
  for(const p of list) move(p,0,-4.7/30)
  contacts(1/30,list)
  for(let i=0;i<land.crowd.length;i++){
    const a=land.crowd[i],p=a.npc.root.position
    seen[i].add(a.part)
    worst=Math.max(worst,test(p.x,p.z,.407*a.npc.root.scale.x))
    for(let j=0;j<i;j++){
      const b=land.crowd[j]
      minGap=Math.min(minGap,p.distanceTo(b.npc.root.position)-.407*(a.npc.root.scale.x+b.npc.root.scale.x))
    }
  }
}
console.log('NPC simulation',{minGap,worst,stalled:seen.filter(s=>s.size===1).length,players:locals.map(p=>p.pos.toArray())})
assert.ok(worst<.003&&minGap>-.003)
assert.ok(locals.every(p=>p.pos.z< -33))
const {createVisitors}=await import('../src/visitors.js')
const rinkScene=new T.Scene(),visitorUpdate=createVisitors(rinkScene,land)
const viewer=player(0,43,31)
viewer.camera.position.set(43,21,55)
viewer.camera.lookAt(43,0,31)
viewer.camera.fov=80
viewer.camera.updateProjectionMatrix()
let rinkMin=100
for(let i=0;i<1200;i++){
  const t=i/60
  viewer.pos.set(43+12*Math.sin(t*.4),0,31+4*Math.cos(t*.4))
  viewer.person.root.position.copy(viewer.pos)
  visitorUpdate(t,1/60,[viewer])
  const skaters=rinkScene.children.filter(o=>o.name==='Rink visitor'&&o.visible)
  assert.equal(skaters.length,4,'skater disappeared')
  for(const skater of skaters)rinkMin=Math.min(rinkMin,skater.position.distanceTo(viewer.pos))
}
assert.ok(rinkMin>1.17)
console.log('Skater clearance',rinkMin)
