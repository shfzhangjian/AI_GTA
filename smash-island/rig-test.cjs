const {profiles}=require('./profiles.js')
const {bindKit}=require('./uniform.js')
const packs=require('./athletes.json')
const assert=require('node:assert/strict')
const T=require('three')
const {createRig}=require('./rig.js')
const pos=b=>b.getWorldPosition(new T.Vector3())
let count=0
for(let id=0;id<profiles.length;id++)for(let j=0;j<2;j++){
 const rig=createRig(id,j),f=j?1:-1
 const limbs=[...rig.arms,...rig.legs]
 assert.ok(rig.bones.every(b=>b.isBone))
 assert.equal(new Set(rig.bones.map(b=>b.name)).size,rig.bones.length)
 assert.equal(rig.face.parent.parent,rig.arms[0].end)
 const meshes=[bindKit(rig,packs[id])]
 for(const mesh of meshes){
  const w=mesh.geometry.attributes.skinWeight
  for(let i=0;i<w.count;i++)assert.ok(Math.abs(w.getX(i)+w.getY(i)-1)<1e-6)
 }
 for(const [x,y,serve,dash] of [[-.77,profiles[id].serve,true,false],[-.66,2.74,true,false],[-1.16,.83], [1.22,.82],[-1.97,.54,false,true],[1.81,.65,false,true],[0,.73],[.43,2.34]]){
  const p={id,x:2,z:-7.5*f,run:dash?1:0,stride:2.6,hx:Math.sign(x)*f,hz:0,dashAge:dash?.14:1}
  const b={x:2+x*f,y,z:p.z+(serve?.79:.89)*f}
  p.stroke={...b,at:0,serve,kind:'flat',side:x>0?1:-1}
  for(let k=-20;k<31;k++){
   rig.pose(p,b,k/60)
   for(let l of limbs){
    assert.ok(Math.abs(pos(l.upper).distanceTo(pos(l.lower))-l.len)<1e-6)
    assert.ok(Math.abs(pos(l.end).distanceTo(pos(l.lower))-l.len)<1e-6)
   }
   for(const mesh of meshes){
    for(let vi=0;vi<packs[id].n;vi+=137){
     const pt=mesh.getVertexPosition(vi,new T.Vector3())
     assert.ok(Number.isFinite(pt.length()))
    }
   }
   if(k===0){
    assert.ok(rig.touches(b),'contact '+JSON.stringify({id,j,x,y}))
    assert.ok(!rig.touches({...b,z:b.z+f*.5}))
    assert.ok(!rig.touches({...b,x:b.x+2}))
    count++
   }
  }
 }
 console.log('Athlete',id,'side',j,'bones',rig.bones.length)
}
console.log('Verified',count,'contacts and',count*2,'misses')
