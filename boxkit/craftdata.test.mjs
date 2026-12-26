import test from 'node:test'
import assert from 'node:assert/strict'
import {
  blank,addSheet,markFold,flex,separate,bond,copy,group,ids,pos,norm,shift,M
} from './craftdata.js'
import {contains,regionArea} from './cutgeometry.js'

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8, a+' ≠ '+b)
const coincident=(a,b)=>near(a.distanceTo(b),0)
const memberIDs=(doc,id)=>group(doc,id).map(p=>p.id).sort((a,b)=>a-b)

test('nested creases rotate in local coordinates and unfold to the original sheet',()=>{
  const d=blank(),p=addSheet(d,0,6,4)
  const parent=markFold(d,p,[0,-3],[0,3])
  assert.ok(flex(d,parent,78))
  const child=markFold(d,ids(d,parent.b),[-1.5,-3],[-1.5,3])
  assert.ok(flex(d,child,-47))
  assert.equal(d.parts.length,3)
  assert.equal(group(d,parent.a).length,3)
  near(d.parts.reduce((s,p)=>s+regionArea(p.r),0),24)
  for(const [link,deg] of [[parent,118],[child,-113],[parent,0],[child,0]]){
    assert.ok(flex(d,link,deg))
    for(const h of [parent,child]){
      const a=ids(d,h.a),b=ids(d,h.b)
      near(norm(a).dot(norm(b)),Math.cos(h.angle*Math.PI/180))
      for(const v of h.line)coincident(pos(a,v),pos(b,v))
    }
  }
  for(const piece of d.parts)
    piece.m.forEach((value,i)=>near(value,p.m[i]))
})

test('front and back drawings keep sheet coordinates after a cut; new ink is independent',()=>{
  const d=blank(),p=addSheet(d,2,6,4)
  const inks=[
    {face:1,c:'#ee7722',w:.08,pts:[[-2,1],[2,1]]},
    {face:-1,c:'#3688ff',w:.05,pts:[[-2,-1],[2,-1]]}
  ]
  p.ink=structuredClone(inks)
  const pieces=separate(d,p,[[0,-3],[0,3]])
  assert.equal(pieces.length,2)
  for(const q of pieces){
    assert.equal(q.stock,2)
    assert.deepEqual(q.ink,inks)
    for(const line of q.ink){
      const inside=line.pts.filter(pt=>contains(q.r,pt))
      assert.equal(inside.length,1)
      assert.ok(contains(q.r,inside[0]))
      assert.ok(!contains(q.r,[0,inside[0][1]]))
    }
  }
  pieces[0].ink.push({face:1,c:'#555',w:.05,pts:[[1,0]]})
  assert.deepEqual(pieces[1].ink,inks)
})

test('glue anchors move together; a cut leaves the bond attached to the correct side',()=>{
  const d=blank(),base=addSheet(d),badge=addSheet(d,1,1,1),other=addSheet(d,3,1,1)
  const from=[0,0],to=[-2,.5]
  assert.ok(bond(d,badge,base,from,to))
  assert.deepEqual(memberIDs(d,badge.id),[base.id,badge.id])
  assert.deepEqual(memberIDs(d,other.id),[other.id])
  assert.equal(bond(d,base,badge,to,from),false)
  assert.equal(d.links.length,1)
  const offset=pos(badge,from).sub(pos(base,to))
  near(offset.length(),.074)
  shift(group(d,badge.id),M().makeTranslation(-.2,1,.5))
  coincident(pos(badge,from).sub(pos(base,to)),offset)
  const pieces=separate(d,base,[[0,-3],[0,3]])
  const left=pieces.find(q=>contains(q.r,to))
  assert.equal(d.links[0].a,left.id)
  assert.deepEqual(memberIDs(d,badge.id),[badge.id,left.id])
  coincident(pos(badge,from).sub(pos(left,to)),offset)
})

test('editing a copied crease does not rotate the original or change its angle',()=>{
  const d=blank(),p=addSheet(d)
  const hinge=markFold(d,p,[-1,-3],[-1,3])
  assert.ok(flex(d,hinge,73))
  const original=structuredClone(group(d,hinge.a))
  const copiedID=copy(d,hinge.a)
  const cloned=d.links.find(l=>l.a===copiedID)
  assert.equal(cloned.angle,73)
  assert.ok(flex(d,cloned,-20))
  assert.equal(cloned.angle,-20)
  assert.equal(hinge.angle,73)
  assert.notEqual(hinge.foldID,cloned.foldID)
  assert.deepEqual(group(d,hinge.a),original)
  const duplicate=structuredClone(group(d,cloned.a))
  assert.ok(flex(d,hinge,0))
  assert.deepEqual(group(d,cloned.a),duplicate)
})

test('one multi-span crease stays synchronized within its copy only',()=>{
  const d=blank(),p=addSheet(d)
  p.r=[[[-3,-2],[3,-2],[3,2],[1,2],[1,-1],[-1,-1],[-1,2],[-3,2]]]
  const hinge=markFold(d,p,[-4,0],[4,0])
  assert.equal(d.links.length,2)
  const copiedID=copy(d,hinge.a)
  const clones=d.links.filter(l=>l.a===copiedID)
  assert.equal(clones.length,2)
  assert.ok(flex(d,clones[0],90))
  assert.equal(clones[1].angle,90)
  assert.equal(hinge.angle,0)
  for(const h of clones)near(norm(ids(d,h.b)).z,0)
})
