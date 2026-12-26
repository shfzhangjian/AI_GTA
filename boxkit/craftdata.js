import * as T from 'three'
import {cutRegion,foldRegion,contains,regionArea} from './cutgeometry.js'
import {stock} from './pack.js'
import {mover,clearTurn,attachmentRadius,halfThickness as SIDE} from './papermotion.js'
import {attachFittings} from './mechanism.js'
import {attachCar} from './powertrain.js'
import {volumes,partKeys} from './chassis.js'
import {addHarness} from './harness.js'
import {eyelets} from './feedthrough.js'

export const M=()=>new T.Matrix4()
export const V=(p,z=0)=>new T.Vector3(p[0],p[1],p[2]??z)
export const matrix=p=>M().fromArray(p.m)
export const pos=(p,xy,z=0)=>V(xy,z).applyMatrix4(matrix(p))
export const norm=p=>new T.Vector3(0,0,1).transformDirection(matrix(p))
export const ids=(doc,id)=>doc.parts.find(p=>p.id===id)
export const tr=v=>M().makeTranslation(v.x,v.y,v.z)
export const around=(c,m)=>tr(c).multiply(m).multiply(tr(c.clone().negate()))
export const turn=(c,axis,deg)=>around(c,M().makeRotationAxis(axis,deg*Math.PI/180))
export const shift=(ps,m)=>{for(const p of ps)p.m=m.clone().multiply(matrix(p)).toArray()}
export function bounds(parts){
 const box=new T.Box3()
 for(const p of parts){
   const m=matrix(p),e=m.elements
   for(const q of p.r[0])box.expandByPoint(V(q).applyMatrix4(m))
   for(const route of p.power?.routes||[])for(const q of route.path)box.expandByPoint(V(q).applyMatrix4(m))
   const devices=volumes(p)
   for(const g of p.gears||[])devices.push({xy:g.xy,radius:attachmentRadius[g.kind],z:g.face*(SIDE+.108),half:.108})
   for(const {xy,radius,z,half} of devices){
     // Project each local cylinder onto the three world axes. A wheel on
     // a tilted panel can extend much farther in depth than its shaft.
     const center=V(xy,z).applyMatrix4(m)
     const extent=i=>Math.hypot(e[i],e[i+4])*radius/Math.cos(Math.PI/12)+Math.abs(e[i+8])*half
     const reach=new T.Vector3(extent(0),extent(1),extent(2))
     box.expandByPoint(center.clone().sub(reach));box.expandByPoint(center.add(reach))
   }
 }
 return box
}
export function group(doc,id,skip=null){
 let set=new Set([id])
 for(let k of set)for(let link of doc.links){
  if(link===skip)continue
  if(link.a===k)set.add(link.b)
  if(link.b===k)set.add(link.a)
 }
 return doc.parts.filter(p=>set.has(p.id))
}
export function blank(){
 return {next:1,parts:[],links:[]}
}
export function addSheet(doc,i=0,w=6,h=4.05){
 const x=w/2,y=h/2,k=doc.parts.length
 const p={id:doc.next++,r:[[[-x,-y],[x,-y],[x,y],[-x,y]]],m:M().makeTranslation(k?(k%2?1.37:-1.37):0,k?-.4:0,k?bounds(doc.parts).max.z+.14:0).toArray(),stock:i,ink:[]}
 doc.parts.push(p);return p
}
export function copy(doc,id){
 const ps=group(doc,id), map=new Map(),folds=new Map(),copies=[]
 for(let old of ps){
  let p=structuredClone(old);map.set(old.id,p.id=doc.next++)
  copies.push(p)
 }
 shift(copies,M().makeTranslation(.47,-.34,bounds(doc.parts).max.z-bounds(ps).min.z+.125))
 for(const p of copies)for(const h of p.bores||[])if(h.twin)h.twin.pid=map.get(h.twin.pid)??h.twin.pid
 for(const p of copies){
   for(const mount of Object.values(p.power?.mounts||{}))mount.pid=map.get(mount.pid)??mount.pid
   for(const device of Object.values(p.devices||{}))device.owner=map.get(device.owner)??device.owner
   for(const route of p.power?.routes||[])for(const via of route.via)via.pid=map.get(via.pid)??via.pid
 }
 for(let l of [...doc.links])if(map.has(l.a)&&map.has(l.b)){
   let c=structuredClone(l);c.a=map.get(l.a);c.b=map.get(l.b)
   if(c.kind==='fold'){
     if(!folds.has(c.foldID))folds.set(c.foldID,doc.next++)
     c.foldID=folds.get(c.foldID)
   }
   doc.links.push(c)
 }
 doc.parts.push(...copies)
 return map.get(id)
}
export function remove(doc,id){
 doc.parts=doc.parts.filter(p=>p.id!==id)
 doc.links=doc.links.filter(l=>l.a!==id&&l.b!==id)
}
function distance(p,a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)))
 return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)
}
export function simplify(pts,tol=.012){
 if(pts.length<=2)return pts
 let max=tol,k=-1
 for(let j=1;j<pts.length-1;j++){const d=distance(pts[j],pts[0],pts.at(-1));if(d>max){max=d;k=j}}
 return k<0?[pts[0],pts.at(-1)]:simplify(pts.slice(0,k+1),tol).slice(0,-1).concat(simplify(pts.slice(k),tol))
}
function nearest(p,parts){
 let inside=parts.find(b=>contains(b.r,p));if(inside)return inside
 let d=Infinity,hit
 for(let part of parts)for(let r of part.r)for(let i=0;i<r.length;i++){
  const v=distance(p,r[i],r[(i+1)%r.length])
  if(v<d){hit=part;d=v}
 }
 return hit
}
function replace(doc,old,regions){
 const fresh=regions.map(r=>({...old,id:doc.next++,r,ink:[...old.ink]}))
 if(old.gears){
   for(let p of fresh)p.gears=[]
   for(let g of old.gears)nearest(g.xy,fresh).gears.push(g)
 }
 if(old.bores){
   for(const p of fresh)delete p.bores
   // A hole's centre lies outside the paper. Use its nearest surviving rim.
   for(const h of old.bores)(nearest(h.xy,fresh).bores??=[]).push(h)
 }
 if(old.ports){
   for(const p of fresh)delete p.ports
   for(const h of old.ports)(nearest(h.xy,fresh).ports??=[]).push(h)
 }
 if(old.power){
   for(const p of fresh)delete p.power
   for(const k of partKeys)if(old.power[k]){
     const p=nearest(old.power[k],fresh)
     ;(p.power??={wired:false,on:false})[k]=old.power[k]
   }
   for(const p of fresh)if(partKeys.every(k=>p.power?.[k])){
     p.power.wired=!!old.power.wired
     p.power.on=p.power.wired&&!!old.power.on
     if(old.power.wires)p.power.wires=structuredClone(old.power.wires)
   }
 }
 doc.parts=doc.parts.filter(p=>p!==old).concat(fresh)
 for(let l of doc.links){
   for(let f of ['a','b'])if(l[f]===old.id)l[f]=nearest(l[f+'p'],fresh).id
 }
 return fresh
}
export function separate(doc,p,path,closed=false,face=1){
 const regions=cutRegion(p.r,simplify(path,.011),closed,.031).filter(r=>regionArea(r)>.005).sort((a,b)=>regionArea(b)-regionArea(a))
 if(!regions.length)return []
 const ps=replace(doc,p,regions)
 const center=bounds([p]).getCenter(new T.Vector3())
 for(let i=0;i<ps.length;i++){
  let part=ps[i],d=bounds([part]).getCenter(new T.Vector3()).sub(center)
  if(ps.length>1){
   const n=norm(part)
   d.addScaledVector(n,-d.dot(n))
   if(d.length()<.06)d.set(.43,-.27,0).transformDirection(matrix(part))
   d.normalize().multiplyScalar(i===0?.078:.235)
   const moving=group(doc,part.id),fixed=doc.parts.filter(q=>!moving.includes(q))
   const move=mover(moving,fixed)
   // Leave a straight cut flat. Lift only the loose insert from a punched hole.
   const punched=i>0&&ps.some(q=>q!==part&&q.r.slice(1).some(h=>contains([h],part.r[0][0])))
   if(punched)shift(moving,tr(move(n.clone().multiplyScalar(.085*i*face))))
   shift(moving,tr(move(d,n)))
  }
 }
 return ps
}
export function markFold(doc,p,a,b,reverse=false){
 let r=foldRegion(p.r,a,b)
 if(!r)return null
 const regions=[...r.minus,...r.plus]
 if(!r.minus.length||!r.plus.length||regions.some(r=>regionArea(r)<.0012))return null
 const ps=replace(doc,p,regions),lo=ps.slice(0,r.minus.length),hi=ps.slice(r.minus.length)
 // Intersections divide the hinge into actual runs of paper. Leave holes open.
 let [u,v]=[r.start,r.end],dx=v[0]-u[0],dy=v[1]-u[1],l=Math.hypot(dx,dy)
 if(l<1e-5)return null
 const stops=[0,1]
 for(const part of ps)for(const ring of part.r)for(const [x,y] of ring){
    if(Math.abs((x-u[0])*dy-(y-u[1])*dx)/l<.001)stops.push(((x-u[0])*dx+(y-u[1])*dy)/(l*l))
 }
 stops.sort((a,b)=>a-b)
 const hinges=[]
 for(let j=1;j<stops.length;j++){
  let a=stops[j-1],b=stops[j];if((b-a)*l<.0008)continue
  let pt=t=>[u[0]+dx*t,u[1]+dy*t],c=pt((a+b)/2)
  const front=hi.find(p=>contains(p.r,[c[0]-dy*.0002/l,c[1]+dx*.0002/l]))
  const back=lo.find(p=>contains(p.r,[c[0]+dy*.0002/l,c[1]-dx*.0002/l]))
  if(!front||!back)continue
  let from=reverse?front:back,to=reverse?back:front
  if(hinges.some(h=>h.a===from.id&&h.b===to.id))continue
  hinges.push({a:from.id,b:to.id,ap:c,bp:c,kind:'fold',line:[pt(a),pt(b)],angle:0,foldID:doc.next})
 }
 if(!hinges.length)return null
 doc.next++
 doc.links.push(...hinges)
 return hinges[0]
}
export function flex(doc,link,angle,check=false){
 const links=doc.links.filter(l=>l.foldID===link.foldID)
 const ps=new Set()
 let rest={...doc,links:doc.links.filter(l=>l.foldID!==link.foldID)}
 for(let l of links)for(let p of group(rest,l.b))ps.add(p)
 if(links.some(l=>ps.has(ids(doc,l.a))))return false
 const base=ids(doc,link.a),pt=pos(base,link.line[0]),end=pos(base,link.line[1])
 const axis=end.sub(pt).normalize()
 if(check){
   const fixed=doc.parts.filter(p=>!ps.has(p))
   if(!clearTurn([...ps],fixed,pt,axis,angle-link.angle,links))return false
 }
 shift(ps,turn(pt,axis,angle-link.angle))
 for(let l of links)l.angle=angle
 return true
}
export function bond(doc,p,q,source,target,face=1,upright=false,side=1){
 let ps=group(doc,p.id)
 if(ps.includes(q))return false
 let b=pos(q,target),n=norm(q).multiplyScalar(face)
 let rot=new T.Quaternion().setFromUnitVectors(norm(p).multiplyScalar(side),n)
 if(upright)rot.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0).transformDirection(matrix(q)),Math.PI/2))
 if(upright){
   // Support the standing part on its lowest edge instead of burying it in the base.
   const height=v=>pos(p,v).applyQuaternion(rot).dot(n)
   let lowest=Infinity,foot=null
   for(let v of p.r[0]){
     const h=height(v)
     if(h<lowest-1e-6||Math.abs(h-lowest)<1e-6&&Math.abs(v[0]-source[0])<Math.abs(foot[0]-source[0])){foot=v;lowest=h}
   }
   for(let i=0;i<p.r[0].length;i++){
     const u=p.r[0][i],v=p.r[0][(i+1)%p.r[0].length]
     if(height(u)-lowest<1e-6&&height(v)-lowest<1e-6&&(source[0]-u[0])*(source[0]-v[0])<=0){
      const t=(source[0]-u[0])/(v[0]-u[0]||1);foot=[source[0],u[1]+(v[1]-u[1])*t];break
     }
   }
   source=foot
 }
 let a=pos(p,source)
 const offset=.074*(matrix(q).getMaxScaleOnAxis()+matrix(p).getMaxScaleOnAxis())*.5
 const dest=b.clone().addScaledVector(n,offset)
 shift(ps,tr(dest).multiply(M().makeRotationFromQuaternion(rot)).multiply(tr(a.clone().negate())))
 doc.links.push({kind:'glue',a:q.id,b:p.id,ap:target,bp:source})
 return true
}

const mats=[]
function map(canvas){
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return t
}
// Use the material's original UVs for both the texture and the live drawing.
// An eraser lays down the same unmarked paper fibres at the same coordinates.
function brush(c,material,color,w,clip){
 const ctx=c.getContext('2d'),scale=c.width/6.4
 ctx.setTransform(scale,0,0,-scale,c.width/2,c.height/2)
 ctx.lineCap=ctx.lineJoin='round';ctx.lineWidth=w
 if(color)ctx.strokeStyle=color
 else{
   const img=stock(material),pattern=ctx.createPattern(img,'repeat')
   pattern.setTransform(ctx.getTransform().inverse().scale(c.height/img.width,c.height/img.height))
   ctx.strokeStyle=pattern
 }
 return pts=>{
   if(clip){
    ctx.save();ctx.beginPath();ctx.moveTo(...clip[0])
    for(let a of clip)ctx.lineTo(...a)
    ctx.closePath();ctx.clip('evenodd')
   }
   ctx.beginPath();ctx.moveTo(...pts[0])
   for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i])
   if(pts.length===1)ctx.lineTo(pts[0][0]+.001,pts[0][1])
   ctx.stroke()
   if(clip)ctx.restore()
 }
}
export function beginInk(o,face,material,color,w,clip){
 const mat=o.material[face===1?0:1]
 if(mat.map.userData.shared){
   const c=document.createElement('canvas')
   c.width=960;c.height=720;c.getContext('2d').drawImage(mat.map.image,0,0,960,720)
   mat.map=map(c)
 }
 const stroke=brush(mat.map.image,material,color,w,clip)
 return pts=>{stroke(pts);mat.map.needsUpdate=true}
}
function paintMap(p,face,preview=false){
 let lines=p.ink.filter(l=>(l.face??1)===face)
 if(!lines.length&&mats[p.stock])return mats[p.stock]
 const c=document.createElement('canvas');c.width=preview?432:960;c.height=c.width*.75
 let ctx=c.getContext('2d'),img=stock(p.stock)
 for(let x=0;x<c.width;x+=c.height)ctx.drawImage(img,x,0,c.height,c.height)
 for(let l of lines)brush(c,p.stock,l.c,l.w,l.clip)(l.pts)
 const tx=map(c)
 if(!lines.length&&!preview){tx.userData.shared=true;mats[p.stock]=tx}
 return tx
}
let rib
function edgeMap(){
 if(!rib){
   let c=document.createElement('canvas');c.width=128;c.height=32
   const g=c.getContext('2d')
   g.fillStyle='#744325';g.fillRect(0,0,128,32)
   g.fillStyle='#e5b577';g.fillRect(0,0,128,5);g.fillRect(0,27,128,5)
   g.strokeStyle='#d99f5e';g.lineWidth=4;g.beginPath()
   for(let x=0;x<=128;x++)g.lineTo(x,16+Math.sin(x*Math.PI/32)*11)
   g.stroke();rib=map(c);rib.wrapS=T.RepeatWrapping;rib.userData.shared=true
 }
 return rib
}
export function paperPart(p,small=false,doc=null){
 let contours=p.r.map(r=>r.map(a=>new T.Vector2(...a)))
 let s=new T.Shape(contours[0]);s.holes=contours.slice(1).map(r=>new T.Path(r))
 const g=new T.ExtrudeGeometry(s,{depth:SIDE*2,bevelEnabled:false,steps:1})
 g.translate(0,0,-SIDE)
 const {uv,position:xyz,normal}=g.attributes
 const top=g.groups[0].count,back=top/2
 for(let i=0;i<top;i++)uv.setXY(i,.5+xyz.getX(i)/6.4,.5+xyz.getY(i)/4.8)
 for(let i=top;i<xyz.count;i+=6){
   let x=xyz.getX(i),y=xyz.getY(i)
   for(let k=i;k<i+6;k++)uv.setXY(k,Math.hypot(xyz.getX(k)-x,xyz.getY(k)-y)*4.52,.5+xyz.getZ(k)/(2*SIDE))
 }
 g.clearGroups()
 g.addGroup(0,back,normal.getZ(0)>0?0:1);g.addGroup(back,back,normal.getZ(0)>0?1:0);g.addGroup(top,xyz.count-top,2)
 let materials=[1,-1].map(sign=>new T.MeshStandardMaterial({map:paintMap(p,sign,small),roughness:.95}))
 materials.push(new T.MeshStandardMaterial({map:edgeMap(),roughness:1}))
 const obj=new T.Mesh(g,materials);obj.castShadow=obj.receiveShadow=true;obj.userData.pid=p.id
 obj.matrixAutoUpdate=false;obj.matrix.fromArray(p.m);obj.matrixWorldNeedsUpdate=true
 attachFittings(obj,p)
 attachCar(obj,p,small,paperPart,doc)
 if(p.ports?.length)eyelets(obj,p)
 if(doc&&p.power?.mounts)addHarness(obj,doc,p)
 return obj
}
export function modelOf(doc,small=false){
 const o=new T.Group()
 for(const p of doc.parts)o.add(paperPart(p,small,doc))
 return o
}
export function release(o){
 o.traverse(m=>{
  if(m.userData.fitting)return
  if(m.geometry)m.geometry.dispose()
  if(m.material)for(let q of [].concat(m.material)){if(q.map&&!q.map.userData.shared)q.map.dispose();q.dispose()}
 })
}
