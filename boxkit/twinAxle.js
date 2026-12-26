// All geometry stays in local sheet coordinates. The axle direction is the
// normal of its owner, independent of the room camera and the net's pose.
import {Matrix4,Vector3} from 'three'
import {contains,regionArea} from './cutgeometry.js'

const alignment=.015, halfSheet=.031, shaftRadius=.085
const matrix=p=>new Matrix4().fromArray(p.m)
const distance=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
function connected(doc,id,omit){
 const live=new Set(doc.parts.map(p=>p.id))
 const found=new Set([id])
 for(const a of found)for(const l of doc.links||[]){
   const b=l.a===a?l.b:l.b===a?l.a:null
   if(b!=null&&b!==omit&&live.has(b))found.add(b)
 }
 return found
}
function project(m,part,xy){
 const to=matrix(part).invert().multiply(m)
 const e=to.elements
 if(Math.hypot(e[8],e[9])>.001*Math.abs(e[10])||!e[10])return null
 const v=new Vector3(xy[0],xy[1],0).applyMatrix4(to)
 const depth=-v.z/e[10]
 // Thin glued laminations and panels still lying flat are not axle supports.
 if(Math.abs(depth)<.18)return null
 const point=[v.x+depth*e[8],v.y+depth*e[9]]
 if(!contains([part.r[0]],point))return null
 return {part,xy:point,depth}
}

export function opposite(doc,p,xy){
 if(!p||!xy||!contains([p.r[0]],xy))return null
 const group=connected(doc,p.id),source=matrix(p)
 // A divider does not replace the outer wall. Among nearly coincident
 // sheets, prefer the structural panel to an applied sticker on its back.
 const hits=[]
 for(const part of doc.parts){
   if(part.id===p.id||!group.has(part.id))continue
   const h=project(source,part,xy)
   if(h)hits.push(h)
 }
 if(!hits.length)return null
 const far=Math.max(...hits.map(h=>Math.abs(h.depth)))
 const layer=hits.filter(h=>far-Math.abs(h.depth)<.16)
 return layer.sort((a,b)=>regionArea([b.part.r[0]])-regionArea([a.part.r[0]])||Math.abs(a.depth)-Math.abs(b.depth))[0]
}

function distanceToSegment(p,a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1]
 const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)))
 return Math.hypot(a[0]+dx*t-p[0],a[1]+dy*t-p[1])
}
const side=(a,b,q)=>(b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0])
function blocked(m,xy,depth,part){
 // Clip the shaft to the thickness of this panel, including the radius
 // swept normal to the panel. Test the remaining segment against the paper
 // and all its hole rims. An open central cavity remains traversable.
 const to=matrix(part).invert().multiply(m),e=to.elements
 const v=new Vector3(xy[0],xy[1],0).applyMatrix4(to)
 const w=halfSheet+shaftRadius*Math.hypot(e[2],e[6])
 let lo=Math.min(0,depth),hi=Math.max(0,depth)
 if(Math.abs(e[10])<1e-10){
   if(Math.abs(v.z)>=w)return false
 }else{
   const t0=(-v.z-w)/e[10],t1=(-v.z+w)/e[10]
   lo=Math.max(lo,Math.min(t0,t1));hi=Math.min(hi,Math.max(t0,t1))
   if(hi<=lo)return false
 }
 const point=t=>[v.x+t*e[8],v.y+t*e[9]],a=point(lo),b=point(hi)
 if(contains(part.r,a)||contains(part.r,b))return true
 for(const ring of part.r)for(let i=0;i<ring.length;i++){
   const c=ring.at(i-1),d=ring[i]
   if(side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0)return true
   if(Math.min(distanceToSegment(a,c,d),distanceToSegment(b,c,d),distanceToSegment(c,a,b))<shaftRadius)return true
 }
 return false
}

export function findMate(doc,p,h){
 if(!h?.xy)return null
 const hit=opposite(doc,p,h.xy)
 if(!hit)return null
 const {part,xy,depth}=hit
 let hole=null,best=alignment-1e-10
 for(const candidate of part.bores||[]){
   const error=distance(candidate.xy,xy)
   if(error<best){best=error;hole=candidate}
 }
 if(!hole)return null
 const m=matrix(p)
 if(doc.parts.some(q=>q.id!==p.id&&q.id!==part.id&&blocked(m,h.xy,depth,q)))return null
 return {part,hole,depth}
}

export function intact(doc,p,h){
 if(!h?.twin)return true
 if(!h.shaft||!(h.twin.depth>0))return false
 const mate=findMate(doc,p,h)
 return !!mate&&!mate.hole.shaft&&mate.part.id===h.twin.pid&&Math.abs(mate.depth+h.twin.depth)<alignment
}

export function locked(doc,pid){
 // A folded bridge carrying a live route must stay rigid until it is
 // disconnected. Unrelated flaps and loose, drilled sheets remain editable.
 for(const owner of doc.parts)if(owner.power?.mounts){
   const pins=new Set(Object.values(owner.power.mounts).map(m=>m.pid))
   for(const r of owner.power.routes||[])for(const v of r.via)pins.add(v.pid)
   if(!pins.size)continue
   if(pid===owner.id||pins.has(pid))return true
   const remaining=connected(doc,owner.id,pid)
   if([...pins].some(id=>!remaining.has(id)))return true
 }
 for(const p of doc.parts)for(const h of p.bores||[]){
   if(!h.shaft||!h.twin)continue
   if(p.id===pid||h.twin.pid===pid)return true
   // A roof or another connecting piece must not be removed while it is
   // the only link between two supports. Unrelated tabs remain editable.
   if(connected(doc,p.id).has(h.twin.pid)&&!connected(doc,p.id,pid).has(h.twin.pid))return true
 }
 return false
}
