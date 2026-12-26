// A mount has two addresses. The chassis stores the projected drive
// coordinates and the paper face owns the physical device.
import {Matrix4,Vector3} from 'three'
import {contains} from './cutgeometry.js'
import {halfThickness,intersects} from './papermotion.js'
import {axles,circle,deviceAt,deviceSize,distance,gearStation,innerZ,installGear,
        linkedPanels,mountSide,panelFrame,partKeys,pitch,volumes} from './chassis.js'

const panelById=(doc,id)=>doc.parts.find(q=>q.id===id)
const openCircuit=power=>Object.assign(power,{wires:[],routes:[],wired:false,on:false})

// Stage only the mutable records. A rejected placement never erases a good
// circuit, changes an axle reference, or detaches the previous installation.
function stage(doc,owner){
 const parts=doc.parts.map(q=>({...q,devices:{...q.devices}}))
 const p=parts.find(q=>q.id===owner.id)
 p.bores=(owner.bores||[]).map(h=>({...h}))
 const power=p.power={...owner.power,mounts:{...owner.power?.mounts}}
 if(!owner.power?.mounts)for(const k of partKeys)if(power[k]){
   const xy=power[k].slice()
   power.mounts[k]={pid:p.id,face:1,xy}
   p.devices[k]={owner:p.id,face:1,xy:xy.slice()}
 }
 function commit(){
   for(let i=0;i<parts.length;i++){
     const devices=parts[i].devices
     if(Object.keys(devices).length)doc.parts[i].devices=devices
     else delete doc.parts[i].devices
   }
   for(let i=0;i<p.bores.length;i++){
     if(p.bores[i].gear)owner.bores[i].gear=true
     else delete owner.bores[i].gear
   }
   if(partKeys.some(k=>power[k]))owner.power=power
   else delete owner.power
   return ''
 }
 return {parts,p,power,commit}
}
function detach(s,kind){
 const old=s.power.mounts[kind],q=old&&panelById(s,old.pid)
 if(q?.devices[kind]?.owner===s.p.id)delete q.devices[kind]
 delete s.power.mounts[kind]
 delete s.power[kind]
 if(kind==='motor')for(const h of axles(s.p))delete h.gear
 openCircuit(s.power)
}

const rect=(x,y)=>[[-x,-y],[x,-y],[x,y],[-x,y]]
function footprint(panel,xy,kind){
 const [w,h]=deviceSize[kind]
 const [x,y]=xy
 if(!rect(w,h).every(([u,v])=>contains(panel.r,[x+u,y+v])))return false
 // Corners alone miss through-holes and slots entirely inside a housing.
 // Clip every paper edge to the expanded rectangular mounting plate.
 for(const ring of panel.r)for(let i=0;i<ring.length;i++){
   const a=ring.at(i-1),b=ring[i]
   let lo=0,hi=1
   for(let j=0;j<2;j++){
     const d=b[j]-a[j],s=xy[j]-a[j],r=(j?h:w)+.008
     if(Math.abs(d)<1e-9){if(Math.abs(s)>r){lo=2;break}}
     else{
       lo=Math.max(lo,s/d-r/Math.abs(d))
       hi=Math.min(hi,s/d+r/Math.abs(d))
     }
   }
   if(lo<=hi)return false
 }
 return true
}

// Use the same separating-axis test as the moving paper. The gear and
// motor case are separate so only the two meshing tooth rings can overlap.
function solid(q,xy,a,b,profile){
 const m=new Matrix4().fromArray(q.m)
 m.multiply(new Matrix4().makeTranslation(xy[0],xy[1],(a+b)/2))
 m.scale(new Vector3(1,1,Math.abs(b-a)/(2*halfThickness)))
 const ring=typeof profile==='number'?circle([0,0],profile/Math.cos(Math.PI/12),12):profile
 return {m:m.toArray(),r:[ring]}
}
function deviceSolids(state,q,kind){
 const {owner,xy,face}=deviceAt(q,kind)
 const [w,h,height]=deviceSize[kind]
 const add=(a,b,shape)=>solid(q,xy,face*a,face*b,shape)
 if(kind!=='motor')return [add(.032,.032+height,rect(w,h))]
 const base=panelById(state,owner)
 const depth=base?gearStation(base).depth:innerZ
 const result=[add(.032,.335,rect(w,h)),add(.33,depth+.095,.048)]
 const pinion=add(depth,depth+.106,.45)
 pinion.pinion=true
 result.push(pinion)
 return result
}
function blocked(state,kind,panel,hole){
 const gear=kind==='gear'
 const {axis,z}=gearStation(state.p)
 const active=gear?[solid(state.p,hole.xy,z,z+.106*axis,.45)]:deviceSolids(state,panel,kind)
 const fixed=[]
 for(const q of state.parts){
   // The candidate begins .001 above its own paper. Test every sheet,
   // including the opposite wall and scraps outside the connected chassis.
   fixed.push({r:q.r,m:q.m,gears:q.gears,power:{routes:q.power?.routes}})
   for(const k of partKeys){
     const device=deviceAt(q,k)
     if(!device||q===panel&&k===kind)continue
     for(const item of deviceSolids(state,q,k)){
       if(gear&&item.pinion&&device.owner===state.p.id)continue
       fixed.push(item)
     }
   }
   for(const v of volumes(q)){
     if(partKeys.includes(v.kind))continue
     if(gear&&q===state.p&&v.xy===hole.xy&&['gear','shaft','cap'].includes(v.kind))continue
     fixed.push(solid(q,v.xy,v.z-v.half,v.z+v.half,v.radius))
   }
 }
 return intersects(active,fixed)
}

export function fitMount(doc,owner,kind,panel,face,at){
 if(!owner||!panel||!doc.parts.includes(owner)||!doc.parts.includes(panel)||!partKeys.includes(kind))return '请选择车身和要安装的组件'
 if(!Array.isArray(at)||at.length!==2||!at.every(Number.isFinite))return '请选择纸板上的安装位置'
 if(!linkedPanels(doc,owner).has(panel.id))return '请先把这块纸板连到车身上'
 const side=mountSide(owner,kind,panel,face)
 if(side)return side
 const existing=deviceAt(panel,kind)
 if(existing&&existing.owner!==owner.id)return '这块板已经装有另一辆车的组件'
 const state=stage(doc,owner),q=panelById(state,panel.id)
 detach(state,kind)
 const frame=panelFrame(owner,panel)
 let xy=at.slice()
 if(kind==='motor'){
   const inv=frame.clone().invert()
   const holes=axles(owner).map(h=>new Vector3(...h.xy,0).applyMatrix4(inv).toArray())
   if(!holes.length)return '请先在车身上穿好车轴'
   const [x,y]=holes.sort((a,b)=>distance(a,at)-distance(b,at))[0]
   const t=distance([x,y],at)<1e-6?Math.PI/2:Math.atan2(at[1]-y,at[0]-x)
   xy=[x+pitch*Math.cos(t),y+pitch*Math.sin(t)]
 }
 if(!footprint(q,xy,kind))return '组件底座不能跨过孔洞或纸板边缘'
 const mount={pid:q.id,face,xy}
 if(kind==='motor'&&q.id!==owner.id){
   // The far side can be folded from a rotated piece. Its local tooth
   // phase must be subtracted when positioning the driven gear.
   mount.phase=Math.atan2(frame.elements[1]*face,frame.elements[0]*face)
 }
 state.power.mounts[kind]=mount
 state.power[kind]=new Vector3(...xy,0).applyMatrix4(frame).toArray().slice(0,2)
 q.devices[kind]={xy:xy.slice(),face,owner:owner.id}
 if(blocked(state,kind,q))return '这个位置会碰到车轴、轮子、纸板或其他组件'
 return state.commit()
}

export function fitGear(doc,owner,h){
 if(!owner?.power?.motor||!h?.shaft||!owner.bores?.includes(h)||!doc.parts.includes(owner))return '先装好马达，再选择要驱动的车轴'
 if(Math.abs(distance(h.xy,owner.power.motor)-pitch)>.002)return '齿轮够不到这根轴，请点靠近马达的轴'
 if(owner.power.mounts){
   const m=owner.power.mounts.motor,panel=m&&panelById(doc,m.pid)
   if(panel?.devices?.motor?.owner!==owner.id||!linkedPanels(doc,owner).has(m.pid))return '请重新安装马达'
 }
 const state=stage(doc,owner),hole=state.p.bores[owner.bores.indexOf(h)]
 for(const other of axles(state.p))delete other.gear
 hole.gear=true
 if(blocked(state,'gear',state.p,hole))return '齿轮会碰到纸板或其他零件，请留出传动空间'
 if(!owner.power.mounts)return installGear(owner,h)
 return state.commit()
}
// Check the complete gear pair before offering a snap target. Short side
// panels often have room on the pitch circle but not directly above the axle.
export function motorSeat(doc,owner,panel,face,hole){
 const parts=doc.parts.map(p=>({...p,bores:p.bores?.map(h=>({...h}))}))
 const temp={...doc,parts},p=panelById(temp,owner.id),q=panelById(temp,panel.id)
 if(mountSide(p,'motor',q,face))return
 const inv=panelFrame(p,q).invert(),h=p.bores[owner.bores.indexOf(hole)]
 const xs=p.r[0].map(a=>a[0]),mid=(Math.min(...xs)+Math.max(...xs))*.5
 const inward=h.xy[0]>mid?-1:1
 for(const angle of [0,.71,-.71,.86,-.86,1.05,-1.05,1.26,-1.26]){
   const x=h.xy[0]+inward*pitch*Math.sin(angle),y=h.xy[1]+pitch*Math.cos(angle)
   const v=new Vector3(x,y,0).applyMatrix4(inv),xy=[v.x,v.y]
   if(!fitMount(temp,p,'motor',q,face,xy)&&!fitGear(temp,p,h))return xy
 }
}
export function removeGear(owner){
 if(!axles(owner).some(h=>h.gear))return '还没有装传动齿轮'
 for(const h of axles(owner))delete h.gear
 if(owner.power)owner.power.on=false
 return ''
}
export function unmount(doc,owner,kind){
 if(!owner?.power?.[kind]||!partKeys.includes(kind)||!doc.parts.includes(owner))return '还没有安装这个组件'
 const state=stage(doc,owner)
 detach(state,kind)
 return state.commit()
}
