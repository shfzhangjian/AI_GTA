import test from 'node:test'
import assert from 'node:assert/strict'
import {cutRegion,foldRegion,contains,regionArea} from './cutgeometry.js'

const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]
const sheet=[rect(-3,-2,6,4)]
const hole=rect(-1,-1,2,2)
const frame=[...sheet,hole]
const finger=[[[-3,-2],[3,-2],[3,2],[1,2],[1,-1],[-1,-1],[-1,2],[-3,2]]]
const sum=regions=>regions.reduce((s,r)=>s+regionArea(r),0)
const near=(a,b,eps=1e-6)=>assert.ok(Math.abs(a-b)<eps,[a,b])
function valid(regions) {
  for(const r of regions){
    assert.ok(regionArea(r)>0)
    for(const ring of r){
      assert.ok(ring.length>=3)
      assert.notDeepEqual(ring[0],ring.at(-1))
      assert.ok(ring.every(p=>p.length===2&&p.every(Number.isFinite)))
    }
  }
}

test('winding, holes and edges',()=>{
  for(const f of [frame,[sheet[0].toReversed(),hole.toReversed()]]){
    near(regionArea(f),20)
    assert.ok(contains(f,[2,0]))
    assert.ok(!contains(f,[0,0]))
    assert.ok(!contains(f,[4,0]))
    assert.ok(contains(f,[-3,0]))
  }
})
test('straight scissors take away exactly one blade width',()=>{
  const regions=cutRegion(sheet,[[-4,0],[4,0]])
  valid(regions)
  assert.equal(regions.length,2)
  near(sum(regions),24-.024*6)
  assert.ok(regions.every(r=>!contains(r,[0,0])))
})
test('closed outline leaves a punch and a ring',()=>{
  for(const regions of [cutRegion(sheet,hole,true),cutRegion(sheet,[...hole,hole[0]])]){
    valid(regions)
    assert.equal(regions.length,2)
    assert.equal(regions[0].length,2)
    assert.equal(regions[1].length,1)
    assert.ok(!contains(regions[0],[0,0]))
    assert.ok(contains(regions[1],[0,0]))
    near(regionArea(regions[1]),1.976**2)
    assert.ok(sum(regions)<24)
  }
})
test('loop cut with a second existing hole inside it',()=>{
  const pieces=cutRegion(frame,rect(-1.5,-1.5,3,3),true)
  valid(pieces)
  assert.equal(pieces.length,2)
  assert.ok(pieces.every(p=>p.length===2))
})
test('short finishing gap, open slits and notches',()=>{
  const bridged=cutRegion(sheet,[[-2.94,0],[2.94,0]])
  assert.equal(bridged.length,2)
  const slit=cutRegion(sheet,[[-1,0],[1,0]])
  const notch=cutRegion(sheet,[[-4,0],[1,0]])
  assert.equal(slit.length,1);assert.equal(slit[0].length,2)
  assert.equal(notch.length,1);assert.equal(notch[0].length,1)
  assert.ok(!contains(notch[0],[0,0]))
  valid([...bridged,...slit,...notch])
})
test('outside, wholly in hole or zero-length strokes return nothing',()=>{
  assert.deepEqual(cutRegion(sheet,[[4,1],[3.07,1]]),[])
  assert.deepEqual(cutRegion(frame,[[-.7,0],[.7,0]]),[])
  assert.deepEqual(cutRegion(sheet,[[1,1],[1,1]]),[])
  assert.deepEqual(cutRegion(sheet,[]),[])
})
test('a single path may leave and reenter the sheet',()=>{
  const regions=cutRegion(sheet,[[-4,1],[4,1],[4,-1],[-4,-1]])
  valid(regions)
  assert.equal(regions.length,3)
  near(sum(regions),24-.024*12)
})
test('crossed strokes produce independent closed interiors',()=>{
  const regions=cutRegion(sheet,[[-2,-1],[2,1],[-2,1],[2,-1]],true)
  valid(regions)
  assert.equal(regions.length,3)
  assert.ok(regions.some(p=>contains(p,[0,.7])))
  assert.ok(regions.some(p=>contains(p,[0,-.7])))
})
test('reversing the fold reverses the sides and endpoints',()=>{
  const f=foldRegion(frame,[-4,.28],[5,.28])
  const g=foldRegion(frame,[1,.28],[0,.28])
  valid([...f.plus,...f.minus])
  assert.ok(contains(f.plus[0],[0,1.5]))
  near(sum(f.plus),sum(g.minus))
  near(sum(f.plus)+sum(f.minus),20)
  assert.deepEqual(f.start,[-3,.28])
  assert.deepEqual(g.start,[3,.28])
  assert.deepEqual(f.end,g.start)
})
test('fold misses and edge-only folds',()=>{
  assert.equal(foldRegion(sheet,[0,0],[0,0]),null)
  assert.equal(foldRegion(sheet,[-3,-2],[3,-2]),null)
  assert.equal(foldRegion(sheet,[-4,-3],[3,-3]),null)
})
test('concave and oblique creases conserve area and orientation',()=>{
  const f=foldRegion(finger,[-4,0],[4,0])
  assert.equal(f.plus.length,2)
  assert.equal(f.minus.length,1)
  for(const r of [frame,finger,...cutRegion(sheet,[[-4,0],[1,.5],[4,1]])]){
    for(let i=0;i<89;i++){
      const a=[.3,-.2],b=[Math.cos(i)*3,Math.sin(i)*3]
      const g=foldRegion(r,a,b)
      if(!g)continue
      valid([...g.plus,...g.minus])
      near(sum(g.plus)+sum(g.minus),regionArea(r),1e-5)
      for(const [list,sign] of [[g.plus,1],[g.minus,-1]]){
        for(const [x,y] of list.flat(2))
          assert.ok(sign*((x-a[0])*(a[1]-b[1])+(y-a[1])*(b[0]-a[0]))>=-1e-5)
      }
    }
  }
})
