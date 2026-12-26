import * as T from 'three'
import {driveInfo,axles,partKeys,deviceAt,gearStation,innerZ,wheelAt,wheelZ,axleEnds} from './chassis.js'
import {addWires} from './wiring.js'
import {powerProp,shaftProp} from './powerprops.js'
import {steerAxle,addControls} from './rcModel.js'
export {driveInfo}

function mount(parent,p,obj,kind,xy,z=0){
 obj.userData.carHit={pid:p.id,kind,xy}
 obj.position.set(...xy,z)
 parent.add(obj)
 return obj
}
function rolls(part,rate,base=0){
 part.userData.roll={rate,base}
 part.rotation.z=base
}
export function attachCar(mesh,p,small,paperPart,doc){
 const power=p.power,shafts=axles(p)
 if(!power&&!shafts.length&&!p.devices)return
 for(const h of shafts){
   const hub=mount(mesh,p,new T.Group(),'shaft',h.xy)
   if(p.rc?.rod&&h.kingpin){steerAxle(hub,p,h,paperPart,small);continue}
   const [a,b]=axleEnds(p,h)
   const pin=shaftProp(b-a)
   pin.position.z=(b+a)/2
   for(const cap of pin.children)if(cap.name==='axle-cap'){
     const side=Math.sign(cap.position.z)
     cap.userData.carHit={pid:p.id,kind:'cap',xy:h.xy,side}
     cap.visible=!!wheelAt(h,side)
   }
   hub.add(pin)
   let angle=0
   if(h.gear&&power?.motor){
     const [x,y]=power.motor
     const {axis,z,phase}=gearStation(p)
     angle=(2*Math.atan2(h.xy[1]-y,h.xy[0]-x)+Math.PI/12-phase)%(Math.PI/6)
     const gear=mount(hub,p,powerProp('gear'),'gear',[0,0],z)
     if(axis<0)gear.rotation.y=Math.PI
     const m=power.mounts?.motor,panel=doc?.parts.find(q=>q.id===m?.pid)
     let xy=h.xy
     if(panel&&panel!==p){
       const loc=new T.Vector3(...xy,0).applyMatrix4(new T.Matrix4().fromArray(p.m)).applyMatrix4(new T.Matrix4().fromArray(panel.m).invert())
       xy=[loc.x,loc.y]
     }
     gear.userData.carHit={pid:panel?.id??p.id,kind:'gear',xy,owner:p.id,face:m?.face??1}
   }
   for(const face of [1,-1]){
       const w=wheelAt(h,face)
       if(!w)continue
       const pair=mount(hub,p,new T.Group(),'wheel',[0,0],wheelZ(h,face))
       Object.assign(pair.userData.carHit,{xy:h.xy,side:face})
       if(face<0)pair.rotation.x=Math.PI
       pair.scale.z=1.8
       const local=new T.Matrix4().makeTranslation(-w.xy[0],-w.xy[1],0)
       pair.add(paperPart({...w,m:local.toArray()},small))
   }
   const radius=(h.wheel||h.back)?.radius
   if(radius)rolls(hub,-1/radius,angle)
   else hub.rotation.z=angle
 }
 for(const kind of partKeys){
   const device=deviceAt(p,kind)
   if(!device)continue
   const {owner,face,xy}=device
   const source=owner===p.id?p:doc?.parts.find(q=>q.id===owner)
   const place=(obj,z=.032)=>{
     mount(mesh,p,obj,kind,xy,z*face)
     if(face===-1)obj.rotation.y=Math.PI
     Object.assign(obj.userData.carHit,{owner,face})
     return obj
   }
   if(kind==='switch'){
     for(const value of [true,false]){
       const o=place(powerProp(kind,value))
       o.userData.carSwitch=value
       o.visible=value===!!source?.power?.on
     }
   }else{
     const o=place(powerProp(kind))
     if(kind==='motor'){
       const {depth,axis}=source?gearStation(source):{depth:innerZ,axis:1}
       const driven=axles(source).find(h=>h.gear)
       const gear=place(powerProp('gear'),depth)
       if(depth>innerZ){
         const stem=new T.Mesh(new T.CylinderGeometry(.041,.041,depth-.36,24).rotateX(Math.PI/2),new T.MeshStandardMaterial({color:0xb5c3ca,metalness:.53,roughness:.34}))
         stem.position.z=(depth+.42)/2
         stem.castShadow=true
         o.getObjectByName('rotor').add(stem)
       }
       const radius=(driven?.wheel||driven?.back)?.radius
       if(radius)for(const item of [gear,o])rolls(item.getObjectByName('rotor'),axis/radius)
     }
   }
 }
 if(p.rc)addControls(mesh,p)
 if(power&&!power.mounts)addWires(mesh,p)
}
export function switchCar(root,on){
 root.traverse(o=>{if('carSwitch' in o.userData)o.visible=o.userData.carSwitch===!!on})
}
export function spinCar(root,travel,front){
 root.traverse(o=>{
   const r=o.userData.roll
   if(r)o.rotation.z=r.base+(front?.[o.userData.rcWheel]??travel)*r.rate
 })
}
// Project the assembled chassis into the room's forward (+Z) frame. Scraps
// stay on the workbench and do not change the car's scale or footprint.
export function carPose(doc,model){
 const info=driveInfo(doc)
 if(!info.ready)return model
 for(const o of [...model.children])if(!info.connected.has(o.userData.pid)){
   o.removeFromParent()
   o.traverse(q=>{
     if(q.userData.fitting)return
     q.geometry?.dispose()
     if(q.material)for(const m of [].concat(q.material)){
       if(m.map&&!m.map.userData.shared)m.map.dispose()
       m.dispose()
     }
   })
 }
 const g=new T.Group()
 g.add(model)
 const mat=new T.Matrix4().makeRotationY(-Math.PI/2)
 mat.multiply(new T.Matrix4().makeRotationZ(-info.slope)).multiply(new T.Matrix4().fromArray(info.p.m).invert())
 g.applyMatrix4(mat)
 return g
}
