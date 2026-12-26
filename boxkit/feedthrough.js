import * as T from 'three'
import {circle,distance,clearance,volumes,deviceSize,axles,panelFrame,linkedPanels} from './chassis.js'
import {contains} from './cutgeometry.js'
import {plugs} from './harness.js'
import {connect,disconnect} from './wiring.js'
import {traceCable,cablesClear} from './cableRoute.js'

export const holeR=.094
export function outerFace(owner,p){
 const ys=owner.r[0].map(pt=>pt[1])
 const shafts=axles(owner),center=new T.Vector3(0,(Math.min(...ys)+Math.max(...ys))/2,-(shafts.find(h=>h.twin)?.twin.depth||0)/2)
 if(shafts.length)center.x=shafts.reduce((n,h)=>n+h.xy[0],0)/shafts.length
 return center.applyMatrix4(panelFrame(owner,p).invert()).z>.015?-1:1
}
export function eyelets(mesh,p){
 for(const port of p.ports)for(const s of [-1,1]){
   const ring=new T.Mesh(new T.TorusGeometry(.107,.015,10,32),new T.MeshStandardMaterial({color:0xf8ad41,metalness:.45,roughness:.43}))
   ring.position.set(...port.xy,s*.039)
   ring.userData.carHit={pid:p.id,kind:'port',xy:port.xy,face:s}
   ring.castShadow=ring.receiveShadow=true;mesh.add(ring)
 }
}
export const onPort=(a,b)=>a.pid===b.pid&&distance(a.xy,b.xy)<.002
export const busy=(owner,pid,xy)=>owner.power?.routes?.some(r=>r.via.some(v=>onPort(v,{pid,xy})))
// A later wheel or attachment can block an existing run or move a jack to
// its alternate seat. Reject the edit if either end would be left in air.
export function harnessClear(doc,owner){
 const {routes=[],wires=[]}=owner.power||{}
 if(!owner.power?.mounts)return true
 if(routes.length!==wires.length)return false
 if(!routes.length)return true
 const sockets=new Map(plugs(doc,owner).map(t=>[t.id,new T.Vector3(...t.pos)]))
 for(const [i,r] of routes.entries()){
   const [a,b]=wires[i]||[]
   if(!r?.path?.length||!sockets.has(a)||!sockets.has(b))return false
   if(sockets.get(a).distanceTo(new T.Vector3(...r.path[0]))>.002||
      sockets.get(b).distanceTo(new T.Vector3(...r.path.at(-1)))>.002)return false
   for(const v of r.via){
     const q=doc.parts.find(p=>p.id===v.pid)
     if(!q?.ports?.some(h=>distance(h.xy,v.xy)<.002))return false
     const c=new T.Vector3(...v.xy,0).applyMatrix4(panelFrame(owner,q))
     if(!r.path.some(t=>c.distanceTo(new T.Vector3(...t))<.002))return false
   }
 }
 return cablesClear(doc,owner,[...routes,...(owner.rc?.lines||[])].map(r=>r.path))
}
export const wiringClear=doc=>doc.parts.every(p=>!p.power?.routes?.length||harnessClear(doc,p))
export function pierce(doc,owner,p,xy){
 if(!linkedPanels(doc,owner).has(p.id))return '请先把纸板连到车身上'
 if(!contains(p.r,xy)||clearance(p.r,xy)<.151)return '线孔太靠近边缘或已有孔，请往里移一点'
 if(volumes(p).some(v=>{
   if(Math.abs(v.z)>=v.half+.16)return false
   const extent=deviceSize[v.kind]
   return extent?Math.hypot(...xy.map((x,i)=>Math.max(0,Math.abs(x-v.xy[i])-extent[i])))<.13:distance(v.xy,xy)<v.radius+.13
 }))return '孔口会被零件挡住，换个位置'
 const m=new T.Matrix4().fromArray(p.m).invert().multiply(new T.Matrix4().fromArray(owner.m))
 const projected=pt=>new T.Vector3(...pt).applyMatrix4(m)
 const collision=pt=>Math.abs(pt.z)<.18&&distance([pt.x,pt.y],xy)<.158
 if(plugs(doc,owner).some(t=>collision(projected(t.pos))))return '这里有接线柱，请避开'
 if(owner.power?.routes?.some(r=>r.path.some(v=>collision(projected(v)))))return '这里已经有电线经过'
 const core=new T.Vector3(...xy,0).applyMatrix4(new T.Matrix4().fromArray(p.m))
 for(const panel of doc.parts)if(panel!==p){
   const v=core.clone().applyMatrix4(new T.Matrix4().fromArray(panel.m).invert())
   if(Math.abs(v.z)<.132&&contains(panel.r,[v.x,v.y]))return '孔口紧贴另一块纸板，请换个位置'
   if(volumes(panel).some(o=>Math.abs(v.z-o.z)<o.half+.09&&distance([v.x,v.y],o.xy)<o.radius+.126))return '孔口会碰到另一面的组件'
 }
 const before=p.r,ports=p.ports
 p.r=[...p.r,circle(xy,holeR,32).reverse()]
 p.ports=[...(ports||[]),{xy:xy.slice()}]
 if(!wiringClear(doc)){
   p.r=before
   if(ports)p.ports=ports
   else delete p.ports
   return '这里已铺设导线，线孔请避开电线'
 }
 return ''
}
export function closePort(owner,p,xy){
 if(busy(owner,p.id,xy))return '先拆下穿过这个孔的导线'
 const index=p.ports?.findIndex(a=>distance(xy,a.xy)<.002)
 const i=p.r.findIndex((r,i)=>i>0&&r.every(q=>Math.abs(distance(q,xy)-holeR)<.005))
 if(i<1||index==null||index<0)return '没有找到完整的线孔'
 p.ports.splice(index,1);p.r.splice(i,1)
 return ''
}
export function linkCable(doc,owner,start,end,via=[]){
 const terms=plugs(doc,owner),a=terms.find(t=>t.id===start),b=terms.find(t=>t.id===end)
 if(!a||!b)return '请先装上马达、电池和开关'
 const power={...owner.power},msg=connect({power},start,end)
 if(msg)return msg
 const panel=id=>doc.parts.find(p=>p.id===id)
 let face=a.face*outerFace(owner,panel(a.pid))
 const connected=linkedPanels(doc,owner)
 for(const [i,v] of via.entries()){
   if(!connected.has(v.pid)||!panel(v.pid))return '请选车身上的线孔'
   if(v.from*outerFace(owner,panel(v.pid))!==face)return '从这块纸板的另一面穿入'
   if(busy(owner,v.pid,v.xy)||via.slice(0,i).some(u=>onPort(v,u)))return '这个孔已有导线，请另打一个孔'
   face*=-1
 }
 if(face!==b.face*outerFace(owner,panel(b.pid)))return '先点线孔，把线穿到另一面'
 const routes=power.routes||[]
 const result=traceCable(doc,owner,a,b,via,routes.map(r=>r.path))
 if(result.error)return result.error
 const all=[...routes,{via:structuredClone(via),path:result.path}]
 if(!cablesClear(doc,owner,all.map(r=>r.path)))return '这里放不下导线，请改用另一个孔'
 power.routes=all;owner.power=power
 return ''
}
export function unlinkCable(owner,i){
 const msg=disconnect(owner,i)
 if(!msg)owner.power.routes?.splice(i,1)
 return msg
}
