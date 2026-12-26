import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Vector3} from 'three'
import {contains,cutRegion,foldRegion} from './cutgeometry.js'
import {homeMask,dragMask,bindMask,maskPath,maskSegments,outline} from './facemask.js'
import {stencils} from './stencils.js'

const quad=(l,b,r,t)=>[[l,b],[r,b],[r,t],[l,t]]
const panel=(id,r,m=new Matrix4())=>({id,r,m:m.toArray()})
const full=panel(1,[quad(-3,-2.025,3,2.025)])
const near=(x,y,eps=1e-7)=>assert.ok(Math.abs(x-y)<eps,x+' != '+y)
function onPaper(m,p){
 assert.ok(contains(p.r,m.c))
 const line=outline(m)
 for(let i=0;i<line.length;i++){
   const a=line[i],b=line[(i+1)%line.length]
   for(const t of [0,.25,.5,.75,1])assert.ok(contains(p.r,a.map((x,k)=>x+t*(b[k]-x))))
 }
}
test('catalogue masks retain the scale and centre of the original unfolded sheet',()=>{
 for(const [i] of stencils.entries()){
   const m=homeMask(full,1,i)
   assert.deepEqual(m.c,[0,0]);onPaper(m,full)
   if(i===4)near(m.size,4.05*.39)
 }
})
test('initial placement fits a concave panel, a punched frame, and an oblique sliver',()=>{
 const figures=[
  panel(2,[[[0,0],[4,0],[4,.44],[.42,.44],[.42,4],[0,4]]]),
  panel(3,[quad(-2,-2,2,2),quad(-1.5,-1.5,1.5,1.5)]),
  panel(4,[[[0,0],[1.97,3.99],[2,4],[.031,.01]]])
 ]
 for(const p of figures){
   const m=homeMask(p,1,4)
   assert.ok(m.size>.002);onPaper(m,p)
   for(const target of [[7,7],[0,0],[3,3],[-4,.15]])assert.ok(contains(p.r,dragMask(m,p,target)))
 }
})
test('switching fold panels binds the new ID, hit position and face, and shrinks to fit',()=>{
 const f=foldRegion(full.r,[2.5,-3],[2.5,3])
 const thin=panel(2,f.minus[0],new Matrix4().makeRotationY(2.1))
 const before=homeMask(full,1,4),m=bindMask(before,thin,-1,[2.76,.442])
 assert.equal(m.id,2);assert.equal(m.face,-1);assert.deepEqual(m.c,[2.76,.442])
 assert.ok(m.size<before.size);onPaper(m,thin)
 assert.deepEqual(maskPath(m,full),[])
 const cut=maskPath(m,thin)
 assert.deepEqual(cut,outline(m));assert.deepEqual(cut.maskSurface,{id:2,face:-1})
 assert.equal(cutRegion(thin.r,cut,true).length,2)
})
test('artwork reads upright after horizontal, vertical and in-plane flips',()=>{
 const art=homeMask(full,1,4),line=outline(art)
 for(const [m,face] of [[new Matrix4().makeRotationX(Math.PI),-1],[new Matrix4().makeRotationY(Math.PI),-1],[new Matrix4().makeRotationZ(1.32),1]]){
  const placed=homeMask(full,face,4,null,m)
  onPaper(placed,full)
  if(face===-1)near(placed.size,art.size)
  for(const [i,[x,y]] of outline(placed).entries()){
    const q=new Vector3(x,y,0).applyMatrix4(m)
    near(q.x/placed.size,line[i][0]/art.size);near(q.y/placed.size,line[i][1]/art.size)
  }
 }
})
test('a hand-drawn stencil on the back retains its exact stroke coordinates',()=>{
 const pts=[[-2,-1],[.43,.722],[1.9,.133],[-.29,-1.345]]
 const m=homeMask(full,-1,0,pts,new Matrix4().makeRotationX(Math.PI))
 for(const [i,p] of outline(m).entries())p.forEach((x,j)=>near(x,pts[i][j]))
})
test('the cut guide skips holes and off-board portions without connecting separate runs',()=>{
 const region=[quad(-2,-2,2,2),quad(-1,-1,1,1)]
 assert.deepEqual(maskSegments(region,[[-3,0],[3,0]]),[[[-2,0],[-1,0]],[[1,0],[2,0]]])
 assert.deepEqual(maskSegments(region,[[0,3],[0,-3]]),[[[0,2],[0,1]],[[0,-1],[0,-2]]])
 assert.deepEqual(maskSegments(region,[[0,0],[0,.5]]),[])
 assert.deepEqual(maskSegments(region,[[2.2,0],[2.2,4]]),[])
 assert.deepEqual(maskSegments(region,[[0,1],[0,2]]),[[[0,1],[0,2]]])
})
