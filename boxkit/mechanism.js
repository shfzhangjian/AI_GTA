import {makeFitting} from './fittings.js'
import {contains} from './cutgeometry.js'
import {intersects,halfThickness,attachmentRadius,carBlocked} from './papermotion.js'

const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export const components=['齿轮','车轮','螺旋桨']
export function fitPart(doc,p,xy,face,kind){
 const neighbors=(p.gears||[]).filter(g=>g.face===face)
 let phase=0,spin=1
 if(kind===0){
   const peer=neighbors.filter(g=>g.kind===0).sort((a,b)=>dist(a.xy,xy)-dist(b.xy,xy))[0]
   if(peer&&Math.abs(dist(peer.xy,xy)-.78)<.235){
     const a=Math.atan2(xy[1]-peer.xy[1],xy[0]-peer.xy[0])
     xy=[peer.xy[0]+.78*Math.cos(a),peer.xy[1]+.78*Math.sin(a)]
     phase=2*a+Math.PI/12-peer.phase;spin=-peer.spin
   }
 }
 if(!contains(p.r,xy))return '把轴心装在纸板里面'
 for(let g of neighbors){
   const d=dist(g.xy,xy)
   if(d>=attachmentRadius[g.kind]+attachmentRadius[kind]+.01)continue
   if(kind===0&&g.kind===0&&Math.abs(d-.78)<.0001&&g.spin===-spin){
     const a=Math.atan2(xy[1]-g.xy[1],xy[0]-g.xy[0])
     if(Math.abs(Math.sin(6*(phase+g.phase-2*a-Math.PI/12)))<.0001)continue
   }
   return '零件挨得太近了，换个位置试试'
 }
 const gears=[...p.gears||[],{kind,xy,face,phase,spin}]
 if(carBlocked(doc,{...p,gears}))return '这里会碰到车轴或动力组件'
 if(intersects([{...p,gears}],doc.parts.filter(q=>q!==p&&!doc.links.some(l=>l.kind==='fold'&&[l.a,l.b].includes(p.id)&&[l.a,l.b].includes(q.id)))))return '这里被另一张纸挡住了'
 p.gears=gears
 return ''
}
export function attachFittings(mesh,p){
 for(let g of p.gears||[]){
  const part=makeFitting(g.kind),rotor=part.getObjectByName('rotor')
  part.position.set(...g.xy,g.face*(halfThickness+.001))
  if(g.face<0)part.rotation.x=Math.PI
  rotor.userData.transmission={phase:g.phase*g.face,spin:g.spin}
  rotor.rotation.z=g.phase*g.face
  mesh.add(part)
 }
}
export const fitted=doc=>doc?.parts.some(p=>p.gears?.length)
export function turnFittings(root,a){
 root.traverse(o=>{
  let g=o.userData.transmission
  if(g)o.rotation.z=g.phase+a*g.spin
 })
}
