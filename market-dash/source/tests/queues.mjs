import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {makeQueues,queueInfo} from '../src/queues.js'
import {loadPeople} from '../src/people.js'
import {loadCarts} from '../src/carts.js'

const run={time:26,queues:true}
const left={x:-3.25,z:10.38,type:'cash',floor:0},right={...left,x:3.25}
const free={count:0,seconds:0}
assert.deepEqual(queueInfo(run,left),{count:2,seconds:4})
assert.deepEqual(queueInfo(run,right),free)
assert.deepEqual(queueInfo({...run,queues:false},left),free)
assert.deepEqual(queueInfo(run,{...left,floor:1}),free)
assert.deepEqual(queueInfo(run,{...left,type:'shelf'}),free)
for(const [t,count] of [[22,3],[24.49,3],[24.5,2],[27.25,1],[29.99,1],[30,0],[38.99,0]]){
  assert.equal(queueInfo({...run,time:t},left).count,count)
}
const scene=new T.Scene()
makeQueues(scene,{...run,queues:false}).update(1)
assert.equal(scene.children.length,0)
GLTFLoader.prototype.loadAsync=function(path){
  const data=readFileSync(new URL('../public'+path,import.meta.url))
  return this.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'')
}
await Promise.all([loadPeople(),loadCarts()])
const queues=makeQueues(scene,run)
assert.equal(scene.children.length,6)
for(let frame=0;frame<34*30;frame++){
  run.time=frame/30
  queues.update(1/30)
  const info=[left,right].map(o=>queueInfo(run,o))
  assert.ok(!info[0].count||!info[1].count)
  for(const [i,lane] of ['left','right'].entries()){
    let count=0
    for(let j=0;j<3;j++){
      const o=scene.getObjectByName('Checkout_'+lane+'_'+j)
      if(!o.visible)continue
      assert.ok(Number.isFinite(o.rotation.y))
      const {x,z}=o.position
      assert.ok(Math.abs(x)<11&&z>9&&z<11.78)
      if(Math.abs(x)>1.680001)count++
    }
    if(info[i].count)assert.equal(count,info[i].count)
  }
}
console.log('Verified both lanes over two full cycles, disabled queues, and real GLB shopper animation.')

// Verify the actual cashier guard too. Paying during a rush must leave the
// goods and finish state intact. The first free frame accepts the same cart.
const {fresh,goods,makeRun,use,update}=await import('../src/sim.js')
for(const [enabled,x,blocked] of [[true,-3.25,true],[true,3.25,false],[false,-3.25,false]]){
  const r=makeRun({...fresh(),queues:enabled},['mom','student'].map(id=>({id,cart:'classic',nav:true})))
  const till=r.levels[0].find(o=>o.type==='cash'&&o.x===x)
  const p=r.players[0]
  p.x=x;p.z=till.z-1.9;r.time=26
  p.bag=r.m.list.map(({id},uid)=>({uid,id,paid:goods[id].price}))
  const before=structuredClone(p.bag)
  use(r,p,till)
  if(blocked){
    assert.equal(p.finish,0)
    assert.deepEqual(p.bag,before)
    assert.match(p.msg,/2.*4/)
    for(let i=0;i<241;i++)update(r,[],1/60)
    assert.equal(queueInfo(r,till).count,0)
    use(r,p,till)
  }
  assert.ok(p.finish>0)
  assert.equal(p.counter,till)
}
console.log('Verified both checkout guards, waiting with goods intact and opting out.')
