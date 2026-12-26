import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {terminals,standardWires,wireState,connect,disconnect,addWires,terminalMarks} from './wiring.js'

function panel(){
 return {
   id:31,power:{motor:[-1.43,.02],battery:[-.27,-.15],switch:[.66,-.23],wired:false,on:false},
   bores:[-1.43,1.43].map(x=>({shaft:true,xy:[x,-.76],gear:x<0,wheel:{radius:.56}})),
   r:[[[-2.3,-1.05],[2.3,-1.05],[2.3,1.05],[-2.3,1.05]]]
 }
}
const anyOrder=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]
const allLoops=[]
for(const s of ['1','2'])for(const b of ['+','-'])for(const m of ['+','-']){
 const opposite=sign=>sign==='+'?'-':'+'
 allLoops.push({direction:b===m?1:-1,wires:[['S'+s,'B'+b],['M'+m,'S'+(3-Number(s))],['B'+opposite(b),'M'+opposite(m)]]})
}
test('8 equivalent loops, 6 connection orders and 8 endpoint orders',()=>{
 for(const {direction,wires} of allLoops)for(const order of anyOrder)for(let flips=0;flips<8;flips++){
   const p=panel()
   for(let i=0;i<3;i++){
     const pair=wires[order[i]].slice()
     if(flips&(1<<i))pair.reverse()
     const before=wireState(p)
     assert.equal(before.free.length,6-2*i)
     assert.equal(before.direction,0)
     assert.equal(connect(structuredClone(p),...before.next),'')
     assert.equal(connect(p,...pair),'')
     assert.equal(p.power.wired,i===2)
   }
   const result=wireState(p)
   assert.equal(result.ready,true)
   assert.equal(result.next,null)
   assert.equal(result.direction,direction)
   assert.deepEqual(result.free,[])
 }
})
test('reject short circuits, self, branches, bypasses and duplicates without mutating',()=>{
 const p=panel()
 function reject(...pair){
   const before=structuredClone(p)
   assert.ok(connect(p,...pair))
   assert.deepEqual(p,before)
 }
 for(const pair of [['B+','B-'],['M+','M-'],['S1','S2'],['S2','S2'],['S1','X']])reject(...pair)
 assert.equal(connect(p,'B+','S1'),'')
 for(const pair of [['S1','B+'],['S2','B-'],['B+','M-'],['S1','M-']])reject(...pair)
 const q=panel()
 assert.equal(connect(q,'M-','B+'),'')
 assert.ok(connect(q,'M+','B-'))
 assert.ok(disconnect(q,10))
 assert.ok(disconnect(q,-1))
})
test('partial mounts and wires on different paper panels are not a circuit',()=>{
 for(const missing of ['motor','battery','switch']){
   const p=panel()
   delete p.power[missing]
   assert.equal(wireState(p).ready,false)
   assert.equal(terminals(p).length,0)
   assert.ok(connect(p,'S1','M+'))
 }
 assert.ok(connect(null,'B+','M-'))
 assert.equal(wireState(null).ready,false)
})
test('legacy connections, removing live wire and rebuilding with fresh arrays',()=>{
 const p=panel()
 p.power.wired=p.power.on=true
 const copied=wireState(p)
 assert.deepEqual(copied.wires,standardWires())
 copied.wires[1].reverse()
 assert.notDeepEqual(copied.wires,wireState(p).wires)
 assert.equal(disconnect(p,1),'')
 assert.equal(p.power.on,false)
 assert.equal(p.power.wired,false)
 assert.equal(p.power.wires.length,2)
 assert.equal(connect(p,...wireState(p).next),'')
 assert.equal(p.power.wired,true)
 assert.equal(p.power.on,false)
 assert.equal(disconnect(p,2),'')
 assert.equal(disconnect(p,1),'')
 assert.equal(disconnect(p,0),'')
 assert.deepEqual(p.power.wires,[])
})
test('terminal overlays, attached pigtails and removable wire meshes align',()=>{
 const p=panel(),ts=terminals(p)
 const marks=terminalMarks(p,'M+',[.2,.77,.7])
 assert.equal(ts.length,6)
 for(const t of ts){
   const mark=marks.getObjectByName(t.id)
   assert.deepEqual(mark.position.toArray(),[...t.xy,t.z])
   for(const q of ts)if(q!==t)assert.ok(mark.position.distanceTo(marks.getObjectByName(q.id).position)>.38)
 }
 assert.ok(marks.children.some(o=>o.geometry?.type==='TubeGeometry'))
 for(const {wires} of allLoops){
   p.power.wires=wires
   const mesh=new T.Group()
   addWires(mesh,p)
   const hoses=mesh.children.filter(o=>o.userData.carHit?.kind==='wire')
   assert.equal(hoses.length,3)
   hoses.forEach((o,index)=>{
     assert.deepEqual(o.userData.carHit,{pid:p.id,kind:'wire',index,xy:[0,0]})
     assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
     o.geometry.computeBoundingBox()
     assert.ok(o.geometry.boundingBox.max.z<.736)
     for(const pt of o.geometry.parameters.path.getPoints(100)){
       for(const [x,y] of [...p.bores.map(h=>h.xy),p.power.motor]){
         assert.ok(Math.hypot(x-pt.x,y-pt.y)>.1)
       }
     }
   })
 }
})
