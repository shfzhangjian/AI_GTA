// Cardboard solids: a polygon with holes is split into convex prisms just
// once. Projecting both solids on all separating axes gives the full time
// interval of contact, even when a pointer skips across the entire obstacle.
import {Vector3,Vector2,Matrix4,Box3,ShapeUtils,Quaternion} from 'three'
import {pitch,volumes} from './chassis.js'
export const halfThickness=.031
export const attachmentRadius=[.45,.425,.685]
const vector=()=>new Vector3(), EPS=1e-7
const polygons=new WeakMap()
function tiles(rings){
 if(polygons.has(rings))return polygons.get(rings)
 const loops=rings.map(r=>r.map(p=>new Vector2(...p))),ring=loops[0]
 let sign=0,convex=loops.length===1&&ring.length<=12
 for(let i=0;convex&&i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],c=ring[(i+2)%ring.length]
  const turn=(b.x-a.x)*(c.y-b.y)-(c.x-b.x)*(b.y-a.y)
  if(Math.abs(turn)<1e-10)continue
  if(sign*turn<0)convex=false
  sign=Math.sign(turn)
 }
 const all=loops.flat()
 const cells=convex?[ring]:ShapeUtils.triangulateShape(ring,loops.slice(1)).map(f=>f.map(i=>all[i]))
 polygons.set(rings,cells)
 return cells
}
function append(axes,v){
 if(v.lengthSq()<1e-16)return
 v.normalize()
 if(!axes.some(a=>Math.abs(a.dot(v))>1-1e-11))axes.push(v)
}
function collider(p,only=null){
 const m=new Matrix4().fromArray(p.m)
 const half=vector().setFromMatrixColumn(m,2).multiplyScalar(halfThickness)
 const normal=half.clone().normalize(),bounds=new Box3()
 const cells=(only?[]:tiles(p.r)).map(loop=>{
  const pts=loop.map(v=>new Vector3(v.x,v.y,0).applyMatrix4(m))
  const box=new Box3().setFromPoints(pts).expandByVector(new Vector3(Math.abs(half.x),Math.abs(half.y),Math.abs(half.z)))
  bounds.union(box)
  const edges=[normal],axes=[normal]
  for(let i=0;i<pts.length;i++){
   const e=pts[i].clone().sub(pts[(i+1)%pts.length])
   append(edges,e);append(axes,vector().crossVectors(e,normal))
  }
  return {box,pts,half,edges,axes}
 })
 function cylinder({xy,radius,z,half,pinionFor,drivenBy}){
  const r=radius/Math.cos(Math.PI/12)
  const ring=Array.from({length:12},(_,i)=>[Math.cos(i*Math.PI/6)*r,Math.sin(i*Math.PI/6)*r])
  const t=m.clone().multiply(new Matrix4().makeTranslation(xy[0],xy[1],z)).scale(new Vector3(1,1,half/halfThickness))
  const solid=collider({m:t.toArray(),r:[ring]})
  for(const cell of solid.cells){
    cell.attachment=true
    if(pinionFor!=null||drivenBy!=null)Object.assign(cell,{pinionFor,drivenBy,hub:vector().setFromMatrixPosition(t)})
    cells.push(cell)
  }
  bounds.union(solid.box)
 }
 if(only!=='car')for(const g of p.gears||[]){
   cylinder({xy:g.xy,radius:attachmentRadius[g.kind],z:g.face*(halfThickness+.108),half:.108})
 }
 if(only!=='gears')for(const v of volumes(p))cylinder(v)
 if(!only)for(const {path} of [...(p.power?.routes||[]),...(p.rc?.lines||[])]){
   // Give loose sheets and moving parts a continuous solid to hit, including
   // the bend at each eyelet. Each short prism follows the actual cable.
   const r=.0235,ring=[[-r,-r],[r,-r],[r,r],[-r,r]]
   for(let i=1;i<path.length;i++){
     const a=vector().fromArray(path[i-1]),b=vector().fromArray(path[i])
     const dir=b.clone().sub(a),len=dir.length()
     if(len<1e-7)continue
     const q=new Quaternion().setFromUnitVectors(new Vector3(0,0,1),dir.normalize())
     const relative=new Matrix4().compose(a.lerp(b,.5),q,new Vector3(1,1,(len/2+.012)/halfThickness))
     const solid=collider({r:[ring],m:m.clone().multiply(relative).toArray()})
     for(const cell of solid.cells){cell.attachment=true;cells.push(cell)}
     bounds.union(solid.box)
   }
 }
 return {id:p.id,box:bounds,cells}
}
const xyz=['x','y','z']
function near(a,b,at,v){
 for(let k of xyz){
  let l=a.min[k]+at[k],h=a.max[k]+at[k]
  if(l+Math.min(0,v[k])>=b.max[k]-EPS||h+Math.max(0,v[k])<=b.min[k]+EPS)return false
 }
 return true
}
function intervals(a,b,at,v){
 let first=-Infinity,last=Infinity,normal=null
 function test(n){
  let al=Infinity,ar=-Infinity,bl=Infinity,br=-Infinity
  for(let p of a.pts){let d=p.dot(n);al=Math.min(al,d);ar=Math.max(ar,d)}
  for(let p of b.pts){let d=p.dot(n);bl=Math.min(bl,d);br=Math.max(br,d)}
  const thick=Math.abs(a.half.dot(n))+Math.abs(b.half.dot(n))
  let lo=bl-ar-thick-at.dot(n),hi=br-al+thick-at.dot(n)
  let vel=v.dot(n)
  if(Math.abs(vel)<1e-10)return lo < -EPS&&hi > EPS
  let t0=lo/vel,t1=hi/vel
  if(t1<t0)[t0,t1]=[t1,t0]
  if(t0>first){first=t0;normal=n}
  last=Math.min(last,t1)
  return first<last-1e-11&&first<1&&last>1e-10
 }
 for(let n of a.axes)if(!test(n))return null
 for(let n of b.axes)if(!test(n))return null
 if(Math.abs(a.axes[0].dot(b.axes[0]))<1-1e-11){
  for(let x of a.edges)for(let y of b.edges){
   const n=vector().crossVectors(x,y)
   if(n.lengthSq()>1e-16&&!test(n.normalize()))return null
  }
 }
 return {time:first,normal}
}
function meshed(a,b){
 if(a.pinionFor==null||a.pinionFor!==b.drivenBy)return false
 const offset=a.hub.clone().sub(b.hub),n=a.axes[0]
 return Math.abs(n.dot(b.axes[0]))>.999999&&Math.abs(n.dot(offset))<.002&&Math.abs(offset.length()-pitch)<.002
}
function sweep(moving,fixed,at,v,staticCheck=false,hinges=null){
 let best=null
 for(let part of moving)for(let obstacle of fixed){
  if(!near(part.box,obstacle.box,at,v))continue
  const sharedCrease=hinges?.some(h=>h.a===obstacle.id&&h.b===part.id)
  for(let a of part.cells)for(let b of obstacle.cells){
   // Adjacent paper faces may meet along their common crease. Axles, wheels
   // and other hardware still have to clear the moving and fixed faces.
   if(sharedCrease&&!a.attachment&&!b.attachment)continue
   if(!near(a.box,b.box,at,v))continue
     // A motor on the far wall and the through axle live on different
     // panels. Only their matched, coplanar tooth rings interlock.
     if(staticCheck&&a.hub&&b.hub&&(meshed(a,b)||meshed(b,a)))continue
   let hit=intervals(a,b,at,v)
   if(!hit)continue
   if(staticCheck)return hit
   // An old save may already overlap. Allow those pieces to be separated.
   if(hit.time < -EPS || !hit.normal)continue
   if(!best||hit.time<best.time)best=hit
  }
 }
 return best
}
export function intersects(a,b){
 if(!a.length||!b.length)return false
 return !!sweep(a.map(p=>collider(p)),b.map(p=>collider(p)),vector(),vector(),true)
}
// Test a prospective installation without requiring the caller to publish
// the edited part first. A wheel cutout consumed by the operation can be
// ignored by id. Internal gear meshing is validated by the chassis module.
export function carBlocked(doc,part,ignore=[]){
 const active=collider(part,'car')
 if(!active.cells.length)return false
 const skip=new Set([part.id,...ignore.map(q=>q?.id??q)])
 const others=doc.parts.filter(q=>!skip.has(q.id)).map(q=>collider(q))
 if(part.gears?.length)others.push(collider(part,'gears'))
 return !!sweep([active],others,vector(),vector(),true)
}
// The paper is only 0.062 units thick. Limit each angular check to a
// fraction of that distance, measured at the farthest point on the part.
export function clearTurn(parts,others,origin,axis,degrees,hinges=null){
 if(!others.length||!degrees)return true
 const statics=others.map(p=>collider(p))
 const radius=parts.reduce((r,p)=>{
   const box=collider(p).box
   return Math.max(r,box.getCenter(vector()).distanceTo(origin)+box.getSize(vector()).length()/2)
 },0)
 const rad=degrees*Math.PI/180,n=Math.max(1,Math.ceil(radius*Math.abs(rad)/.034))
 const matrices=parts.map(p=>new Matrix4().fromArray(p.m))
 const transform=new Matrix4(),rot=new Matrix4(),center=new Matrix4().makeTranslation(...origin.toArray())
 const inverse=center.clone().invert(),zero=vector()
 for(let j=1;j<=n;j++){
  rot.makeRotationAxis(axis,rad*j/n)
  transform.copy(center).multiply(rot).multiply(inverse)
  for(let i=0;i<parts.length;i++){
    const p={...parts[i],m:transform.clone().multiply(matrices[i]).toArray()}
    if(sweep([collider(p)],statics,zero,zero,true,hinges))return false
  }
 }
 return true
}
export function mover(moving,fixed){
 const active=moving.map(p=>collider(p)),others=fixed.map(p=>collider(p)),offset=vector()
 return (delta,plane=null)=>{
  let at=offset.clone(),d=delta.clone()
  for(let i=0;i<4&&d.lengthSq()>1e-14;i++){
   const hit=sweep(active,others,at,d)
   if(!hit){at.add(d);break}
   const t=Math.max(0,hit.time-.00008/d.length())
   at.addScaledVector(d,t)
   if(!plane)break
   const wall=hit.normal.clone().addScaledVector(plane,-hit.normal.dot(plane))
   if(wall.lengthSq()<1e-10)break
   wall.normalize()
   d.multiplyScalar(1-t);d.addScaledVector(wall,-wall.dot(d))
  }
  const result=at.clone().sub(offset);offset.copy(at)
  return result
 }
}
