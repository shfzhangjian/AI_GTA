import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Matrix4,Vector3} from 'three'
import {cablesClear,traceCable} from './cableRoute.js'
import {circle} from './chassis.js'
import {plugs} from './harness.js'

function panel(id,w=4.6,h=2.1,m=new Matrix4()){
 return {id,m:m.toArray(),r:[[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]]]}
}
function port(panel,xy){
 panel.r.push(circle(xy,.094,32).reverse())
 ;(panel.ports??=[]).push({xy})
 return {pid:panel.id,xy,from:1}
}
const terminal=(pos,normal=[0,0,1])=>({pos,normal})
function route(doc,p,a,b,via=[],existing=[]){
 const {path,error}=traceCable(doc,p,a,b,via,existing)
 assert.ok(path,error)
 assert.deepEqual(path[0],a.pos)
 assert.deepEqual(path.at(-1),b.pos)
 assert.ok(cablesClear(doc,p,[...existing,path]))
 for(let i=1;i<path.length;i++)assert.ok(new Vector3(...path[i-1]).distanceTo(new Vector3(...path[i]))>1e-8)
 const aligned=(u,v,w)=>new Vector3(...v).sub(new Vector3(...u)).normalize().dot(new Vector3(...w))>.9999
 assert.ok(aligned(path[0],path[1],a.normal)&&aligned(path.at(-1),path.at(-2),b.normal))
 return path
}
function crossing(path,center,normal){
 const i=path.findIndex(pt=>new Vector3(...pt).distanceTo(new Vector3(...center))<1e-6)
 assert.ok(i>0&&i+1<path.length)
 for(const s of [-1,1]){
   const offset=new Vector3(...path[i+s]).sub(new Vector3(...center))
   assert.ok(offset.dot(new Vector3(...normal))*s<-.06)
   assert.ok(offset.cross(new Vector3(...normal)).length()<1e-6)
 }
 return i
}

test('A route on a transformed owner uses only its specified holes in order',()=>{
 const p=panel(1),q=panel(2,4.6,2,new Matrix4().makeRotationY(Math.PI/2).setPosition(1.1,0,-.95))
 const doc={parts:[p,q]},a=terminal([-1,0,.3]),b=terminal([1.7,0,-.95],[1,0,0])
 const v1=port(p,[-.3,0]),v2={...port(q,[0,0]),from:-1}
 port(p,[-.9,.1])
 const transform=new Matrix4().makeRotationX(.435).setPosition(3,2,1)
 for(const part of doc.parts)part.m=transform.clone().multiply(new Matrix4().fromArray(part.m)).toArray()
 const path=route(doc,p,a,b,[v1,v2])
 assert.ok(crossing(path,[-.3,0,0],[0,0,1])<crossing(path,[1.1,0,-.95],[-1,0,0]))
 assert.ok(traceCable(doc,p,a,b,[v1,v1]).error)
 assert.ok(traceCable(doc,p,a,b,[v1],[path]).error)
 assert.ok(traceCable(doc,p,a,b,[{...v1,xy:[0,0]}]).error)
 q.r.pop()
 assert.equal(cablesClear(doc,p,path),false)
 assert.ok(traceCable(doc,p,a,b,[v1,v2]).error)
})

test('Undeclared ports remain solid. An edge detour is legal',()=>{
 const p=panel(1,3,2),doc={parts:[p]}
 port(p,[0,0])
 const a=terminal([0,0,.18]),b=terminal([0,0,-.18],[0,0,-1])
 const path=route(doc,p,a,b)
 assert.ok(path.some(([x,y])=>Math.abs(x)>1.52||Math.abs(y)>1.02))
 const blocked=panel(2,.3,.3,new Matrix4().makeTranslation(0,0,.072))
 doc.parts.push(blocked)
 assert.ok(traceCable(doc,p,a,b,[{pid:1,xy:[0,0],from:1}]).error)
})

test('A wide obstacle requires a multi-bend detour, with clearance at the metal lip',()=>{
 const p=panel(1,3.2,3.2),doc={parts:[p]}
 port(p,[0,0])
 const a=terminal([0,0,.19]),b=terminal([0,0,-.19],[0,0,-1])
 const path=route(doc,p,a,b)
 assert.ok(path.some(([x,y])=>Math.max(Math.abs(x),Math.abs(y))>1.62))
 assert.equal(cablesClear(doc,p,[[-.5,0,.061],[.5,0,.061]]),false)
 assert.equal(cablesClear(doc,p,[[-.5,0,.081],[.5,0,.081]]),true)
})

test('Continuous checks see obstacles between endpoints and after changes to a folded panel',()=>{
 const p=panel(1),doc={parts:[p]},across=[[-2,0,.22],[2,0,.22]]
 const ok=line=>cablesClear(doc,p,line)
 assert.ok(ok(across))
 assert.ok(!ok([[[0,0,.22]],across]))
 assert.ok(!ok([across,[[0,-1,.25],[0,1,.25]]]))
 assert.ok(ok([across,[[0,-1,.28],[0,1,.28]]]))
 assert.ok(!ok([[0,0,.2],[0,0,-.2]]))
 assert.ok(!ok([[-3,1.06,.015],[3,1.06,.015]]))
 p.bores=[{xy:[0,0],shaft:true,wheel:{radius:.5}}]
 assert.ok(!ok(across))
 assert.ok(!ok([[-2,.46,.805],[2,.46,.805]]))
 assert.ok(ok([[-2,.55,.805],[2,.55,.805]]))
 delete p.bores
 p.gears=[{xy:[0,0],face:1,kind:0}]
 assert.ok(!ok(across))
 delete p.gears
 const q=panel(2,.8,1.1,new Matrix4().makeRotationY(Math.PI/2).setPosition(.3,0,.9))
 doc.parts.push(q)
 assert.ok(ok(across))
 q.devices={switch:{owner:1,face:1,xy:[.32,0]}}
 assert.ok(!ok(across))
 assert.ok(!ok([[-2,0,.625],[2,0,.625]]))
})

test('A new lead curves around wires and an axle. A buried socket is refused',()=>{
 const p=panel(1),doc={parts:[p]}
 const a=terminal([-1,0,.15]),b=terminal([1,0,.15])
 p.bores=[{xy:[0,0],shaft:true,wheel:{radius:.5}}]
 const wire=[[.25,-.5,.32],[.25,.5,.32]]
 const path=route(doc,p,a,b,[],[wire])
 assert.ok(path.length>10)
 assert.ok(path.every(([x,y])=>Math.hypot(x,y)>.091))
 p.devices={battery:{face:1,xy:[1,0],owner:1}}
 assert.ok(traceCable(doc,p,a,b,[],[wire]).error)
 assert.ok(!cablesClear(doc,p,path))
})

// Independent folded van fixture. No rendering, editor state or sample
// harness is needed. The socket coordinates follow the real device models.
test('All eight circuits on the folded van, both hole assignments and installation orders',()=>{
 const p=panel(1),roof=panel(2,4.6,1.44,new Matrix4().makeRotationX(-Math.PI/2).setPosition(0,1.05,-.72))
 const far=panel(3,4.6,2.1,new Matrix4().makeRotationX(Math.PI).setPosition(0,0,-1.44))
 const ends=[-1,1].map(k=>panel(5+k,1.35,2.1,new Matrix4().makeRotationY(k*Math.PI/2).setPosition(2.30*k,0,-.72)))
 const doc={parts:[p,roof,far,...ends]}
 p.bores=[-1.43,1.43].map(x=>({xy:[x,-.76],shaft:true,twin:{pid:3,depth:1.44},wheel:{radius:.56},back:{radius:.56}}))
 p.bores[0].gear=true
 const motor={pid:p.id,xy:[-1.43,.02],face:-1,owner:p.id}
 const battery={pid:roof.id,xy:[-.1,0],face:-1,owner:p.id}
 const sw={pid:p.id,xy:[.64,.13],face:1,owner:p.id}
 p.power={mounts:{motor,battery,switch:sw}}
 p.devices={motor,switch:sw}
 roof.devices={battery}
 const ports=[port(p,[.15,-.15]),port(p,[1.1,.2])]
 const sockets=Object.fromEntries(plugs(doc,p).map(t=>[t.id,t]))
 const other=id=>id[0]+(id[1]==='+'?'-':'+')
 for(const swap of [0,1])for(const index of [0,1])for(const rev of [0,1])for(const b of ['B+','B-'])for(const m of ['M+','M-']){
   const [s1,s2]=swap?['S2','S1']:['S1','S2']
   const pairs=[[b,s1,index,-1],[s2,m,1-index,1],[other(m),other(b)]]
   if(rev)pairs.reverse()
   const paths=[]
   for(const [u,v,i,from] of pairs){
     const via=from?[{...ports[i],from}]:[]
     const path=route(doc,p,sockets[u],sockets[v],via,paths)
     if(from)crossing(path,[...ports[i].xy,0],[0,0,from])
     paths.push(path)
   }
 }
})
