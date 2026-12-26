import {Matrix4,Vector3} from 'three'
import {volumes,clearance} from './chassis.js'
import {halfThickness,attachmentRadius} from './papermotion.js'
import {contains} from './cutgeometry.js'
import {plugs,jackLeads} from './harness.js'

// All planning is done in the owner's frame. Inflate the solids by the
// insulation radius and a small margin. Test entire spans, not just samples.
const pad=.024, gap=.046, lip=.08
const V=a=>new Vector3(...a)
const frame=q=>q.m?new Matrix4().fromArray(q.m):new Matrix4()
const clamp=x=>Math.max(0,Math.min(1,x))
const valid=(a,n=3)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite)
const offset=(p,n,d)=>p.clone().addScaledVector(n,d)
const d1=new Vector3(),d2=new Vector3(),delta=new Vector3()
function distanceSq(a,b,c,d){
 d1.subVectors(b,a);d2.subVectors(d,c);delta.subVectors(a,c)
 const u=d1.lengthSq(),v=d2.lengthSq(),w=d1.dot(d2),x=d1.dot(delta),y=d2.dot(delta)
 const det=u*v-w*w
 let s=det>1e-18?clamp((w*y-v*x)/det):0
 const t=v?clamp((w*s+y)/v):0
 if(u)s=clamp((w*t-x)/u)
 return delta.addScaledVector(d1,s).addScaledVector(d2,-t).lengthSq()
}

function cableSegments(points){
 if(points.length===1)points=[points[0],points[0]]
 return points.slice(1).map((b,i)=>{
   const a=points[i]
   return {a,b,lo:a.clone().min(b).addScalar(-gap),hi:a.clone().max(b).addScalar(gap)}
 })
}
function touches(a,b,{lo,hi,a:c,b:d}){
 if(a.x<lo.x&&b.x<lo.x||a.x>hi.x&&b.x>hi.x||
    a.y<lo.y&&b.y<lo.y||a.y>hi.y&&b.y>hi.y||
    a.z<lo.z&&b.z<lo.z||a.z>hi.z&&b.z>hi.z)return false
 return distanceSq(a,b,c,d)<gap*gap
}
function sheet(q,owner){
 const local=frame(q).invert().multiply(frame(owner))
 const outer=q.r[0].map(([x,y])=>new Vector3(x,y,0))
 const shapes=volumes(q)
 for(const g of q.gears||[])shapes.push({xy:g.xy,radius:attachmentRadius[g.kind],z:g.face*(halfThickness+.108),half:.108})
 // Ports never act as shortcuts. Only an explicit straight pass down the
 // centre of a real cut-out is allowed to cross the thickness of the sheet.
 const ports=(q.ports||[]).filter(({xy})=>valid(xy,2)&&contains([q.r[0]],xy)&&!contains(q.r,xy)&&clearance(q.r,xy)>pad)
 return {q,local,outer,shapes,ports}
}
const start=new Vector3(),end=new Vector3(),c=new Vector3(),d=new Vector3()
function clip(z,half){
 const h=half+pad,l=z-h,r=z+h
 if(start.z<l&&end.z<l||start.z>r&&end.z>r)return false
 const dz=end.z-start.z
 c.copy(start);d.copy(end)
 if(start.z<l||start.z>r)c.lerp(end,((start.z<l?l:r)-start.z)/dz)
 if(end.z<l||end.z>r)d.lerp(start,(end.z-(end.z<l?l:r))/dz)
 c.z=d.z=0
 return true
}
function hitsPart(a,b,{q,local,outer,shapes,ports},allowed){
 start.copy(a).applyMatrix4(local);end.copy(b).applyMatrix4(local)
 for(const s of shapes){
   if(!clip(s.z,s.half))continue
   const dx=d.x-c.x,dy=d.y-c.y,x=c.x-s.xy[0],y=c.y-s.xy[1]
   const t=clamp(-(x*dx+y*dy)/(dx*dx+dy*dy||1))
   if((x+t*dx)**2+(y+t*dy)**2>=(s.radius+pad)**2)continue
   // A plug may be touched axially at the centre of its outside cap.
   if(s.socket&&x*x+y*y<1e-8&&(x+dx)**2+(y+dy)**2<1e-8&&
      (start.z-s.z)*s.socket>s.half-.0001&&(end.z-s.z)*s.socket>s.half-.0001)continue
   return true
 }
 // The brass lips stand proud of both surfaces by .023. A close pass
 // above the paper must clear the raised annulus as well.
 if(ports.length&&clip(0,.054)){
   const dx=d.x-c.x,dy=d.y-c.y
   for(const {xy} of ports){
     const x=c.x-xy[0],y=c.y-xy[1]
     const t=clamp(-(x*dx+y*dy)/(dx*dx+dy*dy||1))
     if((x+t*dx)**2+(y+t*dy)**2<(.122+pad)**2&&
        Math.max(x*x+y*y,(x+dx)**2+(y+dy)**2)>(.092-pad)**2)return true
   }
 }
 if(!clip(0,halfThickness))return false
 if((allowed===true||allowed===q)&&ports.some(({xy:[x,y]})=>
     (x-c.x)**2+(y-c.y)**2<1e-8&&(x-d.x)**2+(y-d.y)**2<1e-8))return false
 let inside=false
 for(let i=0,j=outer.length-1;i<outer.length;j=i++){
   const u=outer[i],v=outer[j]
   if((u.y>c.y)!==(v.y>c.y)&&c.x<(v.x-u.x)*(c.y-u.y)/(v.y-u.y)+u.x)inside=!inside
   if(distanceSq(c,d,u,v)<pad*pad)return true
 }
 return inside
}
function environment(doc,owner){
 const sheets=doc.parts.map(q=>sheet(q,owner)),segments=[]
 for(const p of doc.parts)if(p.power?.mounts){
   const toOwner=frame(owner).invert().multiply(frame(p))
   for(const line of jackLeads(doc,p)){
     segments.push(...cableSegments(line.map(pt=>V(pt).applyMatrix4(toOwner))))
   }
   for(const t of plugs(doc,p)){
     const panel=sheets.find(s=>s.q.id===t.pid)
     const center=V(t.pos).applyMatrix4(toOwner).applyMatrix4(panel.local)
     panel.shapes.push({xy:[center.x,center.y],radius:.074,z:center.z-t.face*.0305,half:.0305,socket:t.face})
   }
 }
 function clear(a,b,allowed=null){
   for(const s of sheets)if(hitsPart(a,b,s,allowed))return false
   for(const e of segments)if(touches(a,b,e))return false
   return true
 }
 return {sheets,segments,clear}
}

// Recheck a saved route or a partially drawn preview after a new attachment,
// a cut or a changed fold. Both a single polyline and a list are accepted.
export function cablesClear(doc,owner,paths){
 if(!Array.isArray(paths))return false
 const {clear,segments}=environment(doc,owner)
 for(const line of valid(paths[0])?[paths]:paths){
   if(!Array.isArray(line)||!line.every(p=>valid(p)))return false
   const v=line.map(V)
   if(v.length===1&&!clear(v[0],v[0],true))return false
   for(let i=1;i<v.length;i++)if(!clear(v[i-1],v[i],true))return false
   segments.push(...cableSegments(v))
 }
 return true
}

function simple(path){
 const pieces=cableSegments(path)
 for(let i=1;i<pieces.length;i++){
   let length=0
   for(let j=i-1;j>=0;j--){
     const e=pieces[j]
     if(length>gap*1.65&&touches(path[i],path[i+1],e))return false
     length+=e.a.distanceTo(e.b)
   }
 }
 return true
}

// First try a relaxed cubic between the two terminal normals. Displace its
// belly in a fan perpendicular to the chord. The quartic weight has zero
// derivative at both ends so all detours leave the plugs tangentially.
function bow(a,b,clear){
 const u=b.p.clone().sub(a.p),dist=u.length()
 u.normalize()
 const down=new Vector3(0,-1,0)
 if(Math.abs(u.y)>.94)down.set(1,0,0)
 down.addScaledVector(u,-down.dot(u)).normalize()
 const across=u.clone().cross(down)
 const n=Math.min(68,Math.ceil(16+dist*7))
 const bend=Math.min(.105,.095*dist)
 for(const size of [bend,0,.18,.34,.55,.82,1.14]){
   const count=size<=bend?1:8
   for(let j=0;j<count;j++){
     const theta=j*Math.PI/4
     const v=down.clone().multiplyScalar(size*Math.cos(theta)).addScaledVector(across,size*Math.sin(theta))
     const handle=Math.min(.52,dist*.42)+size*.25
     const ctrl1=offset(a.p,a.n,handle),ctrl2=offset(b.p,b.n,handle)
     const path=[a.p]
     for(let i=1;i<=n;i++){
       const t=i/n,f=1-t
       const q=i===n?b.p:a.p.clone().multiplyScalar(f**3)
         .addScaledVector(ctrl1,3*f*f*t).addScaledVector(ctrl2,3*f*t*t)
         .addScaledVector(b.p,t**3).addScaledVector(v,16*t*t*f*f)
       if(!clear(path.at(-1),q))break
       path.push(q)
     }
     if(path.length===n+1&&simple(path))return path
   }
 }
 return null
}

const steps=[]
for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
 if(x||y||z)steps.push({x,y,z,len:Math.hypot(x,y,z)})
}
// Bounded, weighted A* is only needed when no single gentle bend works.
// A visible goal is connected directly, which keeps long free spans cheap.
function search(a,b,step,clear){
 const open=[],best=new Map()
 function offer(x,y,z,p,cost,prev){
   const key=(x*8192+y)*8192+z
   if(cost>=(best.get(key)??Infinity)-1e-7||prev&&!clear(prev.p,p))return
   best.set(key,cost)
   const score=cost+1.48*p.distanceTo(b)
   let lo=0,hi=open.length
   while(lo<hi){
     const i=(lo+hi)>>1
     if(open[i].score>score)lo=i+1
     else hi=i
   }
   open.splice(lo,0,{key,x,y,z,p,cost,prev,score})
 }
 offer(0,0,0,a,0,null)
 for(let i=0;i<1750&&open.length;i++){
   const cur=open.pop()
   if(cur.cost!==best.get(cur.key))continue
   if(clear(cur.p,b)){
     const raw=[b]
     for(let q=cur;q;q=q.prev)raw.push(q.p)
     const path=[a]
     for(let j=raw.length-1;j>0;){
       let k=0
       while(k<j-1&&!clear(raw[j],raw[k]))k++
       if(path.at(-1).distanceToSquared(raw[k])>1e-10)path.push(raw[k])
       j=k
     }
     return path
   }
   for(const d of steps){
     const x=cur.x+d.x,y=cur.y+d.y,z=cur.z+d.z
     offer(x,y,z,new Vector3(x*step,y*step,z*step).add(a),cur.cost+d.len*step,cur)
   }
 }
 return null
}

// Fillet only as far as the swept cable fits. Recheck the actual chords
// that will be rendered so a smooth corner cannot clip a tight obstacle.
function roundCorners(path,clear){
 const out=[path[0]]
 for(let i=1;i<path.length-1;i++){
   const a=path[i-1],b=path[i],c=path[i+1]
   const u=a.clone().sub(b).normalize(),v=c.clone().sub(b).normalize()
   let r=Math.min(.32,b.distanceTo(a)*.46,b.distanceTo(c)*.46)
   for(;r>.002;r*=.48){
     const x=offset(b,u,r),y=offset(b,v,r)
     const corner=[x]
     for(let j=1;j<=9;j++){
       const t=j/9,f=1-t
       const p=x.clone().multiplyScalar(f*f).addScaledVector(b,2*t*f).addScaledVector(y,t*t)
       if(!clear(corner.at(-1),p))break
       corner.push(p)
     }
     if(corner.length===10){out.push(...corner);break}
   }
   if(r<=.002)out.push(b)
 }
 out.push(path.at(-1))
 return out
}

function section(a,b,clear){
 const len=a.p.distanceTo(b.p)
 if(len<gap)return null
 function lead(t,n){
   for(let d=Math.min(n,len*.26);d>=.01;d*=.5){
     const p=offset(t.p,t.n,d)
     if(clear(t.p,p))return {p,n:t.n}
   }
 }
 const p=lead(a,.031),q=lead(b,.031)
 if(!p||!q)return null
 const curve=bow(p,q,clear)
 if(curve){
   const path=[a.p,...curve,b.p]
   if(simple(path))return path
 }
 for(const step of [.151,.079,.328]){
   const u=lead(a,step),v=lead(b,step)
   const path=search(u.p,v.p,step,clear)
   if(!path)continue
   const rounded=roundCorners([a.p,...path,b.p],clear)
   if(simple(rounded))return rounded
 }
 return null
}

function terminal(t){
 if(!valid(t?.pos)||!valid(t?.normal))return null
 const n=V(t.normal)
 return n.lengthSq()>1e-10?{p:V(t.pos),n:n.normalize()}:null
}

export function traceCable(doc,owner,a,b,via=[],existing=[]){
 const first=terminal(a),last=terminal(b)
 if(!first||!last)return {error:'请重新选择两个接线柱'}
 const {sheets,segments,clear}=environment(doc,owner)
 for(const line of existing){
   if(!Array.isArray(line)||!line.every(p=>valid(p)))return {error:'已有导线的路径已改变，请重新接线'}
   segments.push(...cableSegments(line.map(V)))
 }
 if(!clear(first.p,first.p)||!clear(last.p,last.p))return {error:'接线柱被挡住了，挪开附近的零件或导线'}
 const bridges=[]
 for(const {pid,xy,from} of via){
   const board=sheets.find(s=>s.q.id===pid)
   const port=valid(xy,2)&&board?.ports.find(p=>Math.hypot(xy[0]-p.xy[0],xy[1]-p.xy[1])<.001)
   if(!port||Math.abs(from)!==1)return {error:'穿线孔已改变，请重新选择孔位和穿入方向'}
   const pose=board.local.clone().invert()
   const center=V([...port.xy,0]).applyMatrix4(pose)
   const n=new Vector3(0,0,from).transformDirection(pose)
   const entry={p:offset(center,n,lip),n},exit={p:offset(center,n,-lip),n:n.clone().negate()}
   if(!clear(entry.p,exit.p,board.q))return {error:'穿线孔已有导线或被零件挡住了，请换一个孔'}
   const [span]=cableSegments([entry.p,exit.p])
   bridges.push({entry,center,exit,span})
   segments.push(span)
 }
 const path=[]
 let start=first
 for(let i=0;i<=bridges.length;i++){
   const prev=bridges[i-1],next=bridges[i]
   // Reserve future tunnels, but allow this section to touch its own lips.
   if(next)segments.splice(segments.indexOf(next.span),1)
   const leg=section(start,next?.entry||last,clear)
   if(!leg)return {error:'导线绕不过去，请换一个穿线孔或挪开挡路的零件'}
   path.push(...leg)
   segments.push(...cableSegments(leg))
   if(prev)segments.push(prev.span)
   if(next){path.push(next.center);start=next.exit}
 }
 if(!simple(path))return {error:'导线会绕回自己，请换一个穿线孔'}
 return {path:path.map(v=>v.toArray())}
}
