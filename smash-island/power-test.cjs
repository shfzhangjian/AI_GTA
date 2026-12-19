const {profiles}=require('./profiles.js')
const {createRig}=require('./rig.js')
const {setStroke,strikeProfile}=require('./stroke.js')
const T=require('three')
const assert=require('node:assert/strict')
const loc=b=>b.getWorldPosition(new T.Vector3())
let contacts=0
for(let id=0;id<profiles.length;id++)for(let j=0;j<2;j++){
 const r=createRig(id,j),f=j?1:-1
 for(const [x,y,serve,dash,volley] of [[-1.31,.95],[1.24,.95],[-1.97,.58,false,true],[1.81,.61,false,true],[-.77,profiles[id].serve,true],[.41,2.38],[-1.2,1.48,false,false,true]]){
  let speeds=[],factors=[]
  for(const kind of ['soft','flat','heavy','lob','super']){
   const p={id,x:0,z:0,run:dash?1:0,stride:2.6,hx:Math.sign(x)*f,hz:0,dashAge:dash?.14:2}
   const b={x:x*f,y,z:(serve?.79:.89)*f}
   p.stroke=setStroke(p,{...b,side:x>0?1:-1,at:0,serve,volley},kind,1)
   factors.push(strikeProfile(p.stroke).factor)
   let start
   for(let k=-53;k<=76;k++){
    r.pose(p,b,k/120)
    const position=loc(r.face)
    assert.ok(Number.isFinite(position.length()))
    if(k===-3)start=position
    if(!k){
      assert.ok(r.touches(b),JSON.stringify([id,j,kind,x,y]))
      contacts++
    }
    if(k===3)speeds.push(+((start.distanceTo(position))*20).toFixed(2))
   }
  }
  assert.ok(factors[0]<factors[1]&&factors[1]<factors[2])
  if(!id&&!j) console.log(x,y,'racket speed',speeds)
  if(!dash&&!serve&&!volley&&y<2)assert.ok(speeds[0]<speeds[1]&&speeds[1]<speeds[2])
 }
}
console.log(contacts,'contact cases')
