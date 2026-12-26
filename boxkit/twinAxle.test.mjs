import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Vector3} from 'three'
import {opposite,findMate,intact,locked} from './twinAxle.js'
import {drill} from './chassis.js'
import {flex,blank,addSheet,markFold,ids} from './craftdata.js'
import {vanNet} from './vanNet.js'

const M=()=>new Matrix4()
const xyz=(x=0,y=0,z=0)=>M().makeTranslation(x,y,z)
const box=(id,m,w=4,h=2)=>({id,m:m.toArray(),r:[[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]]]})
const close=(u,v)=>assert.ok(Math.abs(u-v)<1e-8,`${u} ≠ ${v}`)
const near=(xy,uv)=>{close(xy[0],uv[0]);close(xy[1],uv[1])}
function rig(depth=1.24){
 const p=box(1,M()),far=box(2,xyz(0,0,-depth).multiply(M().makeRotationX(Math.PI)))
 const roof=box(3,xyz(0,1,-depth/2).multiply(M().makeRotationX(Math.PI/2)),4,depth)
 const d={parts:[p,roof,far],links:[{a:p.id,b:roof.id,kind:'fold'},{a:roof.id,b:far.id,kind:'glue'}]}
 assert.equal(drill(p,[.8,-.48]),'')
 assert.equal(drill(far,[.8,.48]),'')
 const h=p.bores[0]
 h.shaft=true;h.twin={pid:far.id,depth}
 return {d,p,far,roof,h}
}

test('projection and reverse lookup on rotated, folded, unmarked panels',()=>{
 const {d,p,far,h}=rig(2.21)
 const pose=xyz(17,-9,3).multiply(M().makeRotationAxis(new Vector3(1,3,2).normalize(),.91))
 for(const q of d.parts)q.m=pose.clone().multiply(M().fromArray(q.m)).toArray()
 const r=opposite(d,p,h.xy)
 assert.equal(r.part,far)
 close(r.depth,-2.21);near(r.xy,[.8,.48])
 const mate=findMate(d,p,h)
 assert.equal(mate.hole,far.bores[0])
 const back=findMate(d,far,mate.hole)
 assert.equal(back.hole,h)
 close(back.depth,-2.21)
 assert.equal(intact(d,p,h),true)
})
test('same normal yields opposite signs; off-panel points and flat layers fail',()=>{
 const {d,p,far}=rig()
 far.m=xyz(.15,-.21,-1.24).toArray()
 let x=opposite(d,p,[.48,.15])
 near(x.xy,[.33,.36]);close(x.depth,-1.24)
 close(opposite(d,far,x.xy).depth,1.24)
 assert.equal(opposite(d,p,[-1.95,0]),null)
 far.m=xyz(0,0,-.074).toArray()
 assert.equal(opposite(d,p,[.8,.3]),null)
})
test('a user-folded sheet keeps original UV coordinates on both flaps',()=>{
 const d=blank(),sheet=addSheet(d,0,5.12,4)
 const first=markFold(d,sheet,[-3,-.53],[3,-.53],true)
 assert.ok(flex(d,first,90,true))
 const second=markFold(d,ids(d,first.a),[3,.69],[-3,.69],true)
 assert.ok(flex(d,second,90,true))
 const p=ids(d,first.b),far=ids(d,second.b)
 const hit=opposite(d,p,[.66,-1.5])
 assert.equal(hit.part,far);near(hit.xy,[.66,1.66]);close(hit.depth,-1.22)
 assert.equal(drill(p,[.66,-1.5]),'')
 assert.equal(drill(far,hit.xy),'')
 assert.equal(findMate(d,p,p.bores[0]).hole,far.bores[0])
})
test('matching is strictly below 0.015, including roundoff at the cutoff',()=>{
 const {d,p,far,h}=rig()
 far.bores.unshift({xy:[.813,.48]})
 assert.equal(findMate(d,p,h).hole,far.bores[1])
 far.bores.pop()
 for(const dx of [.01499,.015,.01501]){
   far.bores[0].xy=[.8+dx,.48]
   assert.equal(!!findMate(d,p,h),dx<.015)
 }
})
test('a divider blocks insertion unless a real through-hole clears the axle',()=>{
 const {d,p,far,h}=rig()
 const divider=box(4,xyz(0,0,-.58),5,2)
 d.parts.push(divider)
 d.links.push({a:3,b:4,kind:'glue'})
 assert.equal(opposite(d,p,h.xy).part,far)
 assert.equal(findMate(d,p,h),null)
 assert.equal(intact(d,p,h),false)
 assert.equal(drill(divider,h.xy),'')
 assert.equal(intact(d,p,h),true)
})
test('a loose obstruction or an edge-on sheet blocks the axle, never becomes a side',()=>{
 const {d,p,far,h}=rig()
 const blocker=box(4,xyz(.8,-.48,-.61).multiply(M().makeRotationY(Math.PI/2)),.8,.7)
 d.parts.push(blocker)
 assert.equal(opposite(d,p,h.xy).part,far)
 assert.equal(findMate(d,p,h),null)
 blocker.m[12]=.97
 assert.ok(findMate(d,p,h))
 blocker.m=xyz(.8,-.48,-.32).toArray()
 assert.equal(findMate(d,p,h),null)
 d.links.length=0
 assert.equal(opposite(d,p,h.xy),null)
})
test('small glued decals do not replace the structural wall',()=>{
 const {d,p,far,h}=rig()
 const sticker=box(4,xyz(.8,-.48,-1.314),.38,.38)
 d.parts.push(sticker);d.links.push({a:2,b:4,kind:'glue'})
 assert.equal(opposite(d,p,h.xy).part,far)
 assert.equal(locked(d,sticker.id),false)
})
test('locks follow bridge parts and release as soon as the shaft is taken out',()=>{
 const {d,p,far,h,roof}=rig()
 for(const q of [p,far,roof])assert.equal(locked(d,q.id),true)
 d.links.push({a:p.id,b:far.id,kind:'glue'})
 assert.equal(locked(d,roof.id),false)
 h.shaft=false
 assert.equal(locked(d,p.id),false)
 assert.equal(intact(d,p,h),false)
})
test('depth change, side tilt, removed distant hole and stale id all invalidate a pin',()=>{
 for(const edit of [
   ({far})=>{far.m[14]+=.09},
   ({far})=>{far.m=M().fromArray(far.m).multiply(M().makeRotationY(.07)).toArray()},
   ({far})=>{far.bores=[]},
   ({h})=>{h.twin.pid=9}
 ]){
   const all=rig()
   edit(all)
   assert.equal(intact(all.d,all.p,all.h),false)
 }
})
test('both projected axes stay coaxial on the actual four-fold van net',()=>{
 const d=vanNet()
 for(const l of d.links)assert.ok(flex(d,l,l.target,true))
 const p=d.parts.find(q=>q.van==='near'),far=d.parts.find(q=>q.van==='far')
 for(const x of [-1.43,1.43]){
   const xy=[x,-.76],target=opposite(d,p,xy)
   assert.equal(target.part,far);near(target.xy,[x,.76])
   close(target.depth,-1.44)
   assert.equal(drill(p,xy),'')
   assert.equal(drill(far,target.xy),'')
   const h=p.bores.at(-1)
   h.shaft=true;h.twin={pid:far.id,depth:1.44}
   assert.ok(intact(d,p,h));assert.equal(findMate(d,far,far.bores.at(-1)).hole,h)
 }
})
