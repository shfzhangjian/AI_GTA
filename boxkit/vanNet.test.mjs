import test from 'node:test'
import assert from 'node:assert/strict'
import {vanNet,rimPrint} from './vanNet.js'
import {addSheet,blank,flex,group,ids,pos,norm,shift,M,matrix} from './craftdata.js'
import {circle,drill,fitDevice,mountShaft,mountWheel,wheelFrom,installGear,wheelCount} from './chassis.js'
import {intersects} from './papermotion.js'
import {findMate,intact} from './twinAxle.js'
import {Vector3} from 'three'
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-7,x+' != '+y)
const face=(doc,key)=>doc.parts.find(p=>p.van===key)
function aligned(d){
  for(const h of d.links){
    const a=ids(d,h.a),b=ids(d,h.b)
    near(pos(a,h.ap).distanceTo(pos(b,h.bp)),0)
    h.line.forEach((v,i)=>near(pos(a,v).distanceTo(pos(b,h.localLine[i])),0))
  }
}
function permutations(xs){
  if(!xs.length)return [[]]
  return xs.flatMap((x,i)=>permutations(xs.filter((q,j)=>i!==j)).map(p=>[x,...p]))
}
test('all five painted panels are coplanar and linked at the intended hinges',()=>{
  const d=vanNet(2),roof=face(d,'roof')
  assert.equal(d.parts.length,5)
  assert.equal(new Set(d.parts.map(p=>p.van)).size,5)
  assert.equal(d.links.length,4)
  assert.equal(group(d,roof.id).length,5)
  assert.equal(new Set(d.links.map(h=>h.foldID)).size,4)
  for(const h of d.links){
    assert.equal(h.kind,'fold')
    assert.equal(h.a,roof.id)
    assert.equal(h.angle,0)
    assert.equal(Math.abs(h.target),90)
  }
  for(const p of d.parts){
    near(p.m[14],0)
    assert.equal(p.stock,2)
    assert.ok(p.ink.length>10)
    assert.ok(p.ink.every(s=>s.w>0&&s.face===1&&s.pts.flat().every(Number.isFinite)))
    assert.equal(intersects([p],d.parts.filter(q=>q!==p)),false)
  }
  aligned(d)
})
test('every one of the 24 folding orders clears all other panels and unfolds again',()=>{
  for(const order of permutations([0,1,2,3])){
    const d=vanNet(),initial=d.parts.map(p=>p.m.slice())
    for(const i of order){
      const link=d.links[i]
      assert.ok(flex(d,link,link.target,true),'blocked '+order+' at '+i)
      aligned(d)
    }
    const walls=d.parts.filter(p=>p.van!=='roof')
    for(const p of walls){
      near(pos(p,[0,0]).z,-1.05)
      near(Math.min(...p.r[0].map(v=>pos(p,v).z)),-2.1)
      assert.equal(intersects([p],walls.filter(q=>q!==p)),false)
    }
    near(norm(face(d,'near')).y,-1)
    near(norm(face(d,'far')).y,1)
    near(norm(face(d,'nose')).x,1)
    near(norm(face(d,'tail')).x,-1)
    for(const i of order.reverse())assert.ok(flex(d,d.links[i],0,true))
    d.parts.forEach((p,i)=>p.m.forEach((v,k)=>near(v,initial[i][k])))
  }
})
test('after an arbitrary rigid transform, front and rear bores still share the correct axle lines',()=>{
  const d=vanNet(),a=face(d,'near'),b=face(d,'far')
  shift(group(d,a.id),M().makeTranslation(1.1,.17,-1).multiply(M().makeRotationAxis(new Vector3(1,2,-1).normalize(),.77)))
  for(const link of d.links)assert.ok(flex(d,link,link.target,true))
  aligned(d)
  for(const x of [-1.43,1.43]){
    const q=pos(a,[x,-.76]).sub(pos(b,[x,.76]))
    near(q.length(),1.44)
    near(q.normalize().dot(norm(a)),1)
  }
  const origin=matrix(a).invert()
  for(const p of d.parts)for(const v of p.r[0])assert.ok(pos(p,v).applyMatrix4(origin).y>=-1.051)
})
test('two-sided wheel ink follows the centre of a trimmed paper disc',()=>{
  const p=addSheet(blank()),origin=[.64,-.56]
  p.r=[circle(origin,.56)]
  rimPrint(p)
  for(const f of [-1,1]){
    const strokes=p.ink.filter(s=>s.face===f)
    assert.ok(strokes.length>20)
    assert.deepEqual(strokes[0].pts[0],origin)
  }
  assert.equal(drill(p,origin),'')
  const w=wheelFrom(p)
  near(w.radius,.56)
  assert.deepEqual(w.ink,p.ink)
})
test('a folded net has room for both sets of bores, four wheels and each drive component',()=>{
  const d=vanNet(),a=face(d,'near'),b=face(d,'far')
  for(const h of d.links)assert.ok(flex(d,h,h.target,true))
  const q=addSheet(blank());q.r=[circle([0,0],.56)]
  rimPrint(q)
  assert.equal(drill(q,[0,0]),'')
  const wheel=wheelFrom(q)
  for(const x of [-1.43,1.43]){
    assert.equal(drill(a,[x,-.76]),'')
    assert.equal(drill(b,[x,.76]),'')
    const bore=a.bores.at(-1)
    const mate=findMate(d,a,bore)
    assert.equal(mate.part.id,b.id)
    near(mate.depth,-1.44)
    assert.equal(mountShaft(a,bore),'')
    bore.twin={depth:-mate.depth,pid:mate.part.id}
    assert.ok(intact(d,a,bore))
    assert.equal(mountWheel(a,bore,wheel),'')
    assert.equal(mountWheel(a,bore,wheel,-1),'')
  }
  assert.equal(fitDevice(a,'motor',[-1.43,.02]),'')
  assert.equal(fitDevice(a,'battery',[-.27,-.15]),'')
  assert.equal(fitDevice(a,'switch',[.66,-.23]),'')
  assert.equal(installGear(a,a.bores[0]),'')
  assert.equal(wheelCount(a),4)
  near(a.power.motor[0],-1.43)
  near(a.power.motor[1],.02)
  assert.deepEqual(a.power.battery,[-.27,-.15])
  assert.deepEqual(a.power.switch,[.66,-.23])
  assert.equal(a.bores[0].gear,true)
})
