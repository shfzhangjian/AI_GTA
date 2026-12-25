import * as T from 'three'
import {DEFS} from './sim.js'
// Coordinates come from the authoritative simulation, including mid-air collisions.
export function makeOrdnance(scene){
 const objects=new Map(),up=new T.Vector3(0,1,0),dir=new T.Vector3()
 function body(missile,bomb=false){
   const root=new T.Group()
   function add(geo,c,x,y,z,hot=false){
     const m=hot?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,metalness:.44,roughness:.42})
     const mesh=new T.Mesh(geo,m);mesh.position.set(x,y,z);mesh.castShadow=true;root.add(mesh);return mesh
   }
   if(bomb){
     add(new T.SphereGeometry(.245,14,10),0x3e4531,0,0,0).scale.y=2.63
     add(new T.CylinderGeometry(.2,.216,.086,12),0xf1ad37,0,.34,0)
     for(let i=0;i<4;i++){
       const a=i*Math.PI/2
       add(new T.BoxGeometry(.27,.38,.038),0x474c3c,.19*Math.cos(a),-.44,.19*Math.sin(a)).rotation.set(0,-a,-.3)
     }
   }else if(missile){
     add(new T.CylinderGeometry(.124,.14,1.2,12),0xc2ccd5,0,0,0)
     add(new T.ConeGeometry(.124,.41,12),0x263342,0,.805,0)
     add(new T.CylinderGeometry(.133,.132,.086,12),0xff9c29,0,.43,0)
     add(new T.CylinderGeometry(.143,.15,.22,12),0x333938,0,-.56,0)
     add(new T.CylinderGeometry(.126,.125,.06,12),0xffd871,0,-.684,0,true)
     for(let j=0;j<4;j++){
       const a=j*Math.PI/2
       add(new T.BoxGeometry(.22,.33,.038),0x5e6567,.197*Math.cos(a),-.37,.197*Math.sin(a)).rotation.set(0,-a,-.48)
     }
   }else{
     add(new T.SphereGeometry(.127,12,8),0x504f36,0,0,0).scale.y=1.28
     add(new T.CylinderGeometry(.09,.095,.075,8),0x282e31,0,.157,0)
     add(new T.CylinderGeometry(.13,.13,.033,12),0xff8837,0,-.028,0,true)
   }
   return root
 }
 const rocket=body(true),frag=body(false),bomb=body(false,true)
 function update(dt,time,state,puff,trail,lights,lightAt,controlled,pixel){
   const active=new Set()
   const actor=state.entities.find(e=>e.id===controlled)
   for(const p of [...state.missiles,...state.grenades]){
     if(p.torpedo)continue
     const big=p.fuse===undefined
     const cockpit=big&&p.source===controlled&&DEFS[p.kind]?.air
     // Offset the first few metres from the pilot's eye to the wing hardpoint.
     // Converge back onto the simulated path before reaching the target.
     const offset=pos=>{
       pos.set(p.x,p.y,p.z)
       if(!cockpit)return pos
       const u=actor
       if(!u)return pos
       const k=Math.max(0,1-Math.hypot(u.x-p.x,u.z-p.z,u.y+1-p.y)/55)
       const lateral=(p.id%2?1:-1)*(p.kind==='bomber'?6.3:2.89)*k
       pos.x+=lateral*Math.cos(u.yaw);pos.z-=lateral*Math.sin(u.yaw);pos.y-=k*1.67
       return pos
     }
     active.add(p.id)
     let obj=objects.get(p.id)
     if(!obj){
       obj=(big?rocket:p.bomb?bomb:frag).clone();objects.set(p.id,obj);scene.add(obj)
       // Tactical rounds, air-launched missiles and large cruise weapons
       // have distinct physical envelopes. The trail alone scales with zoom.
       const naval=DEFS[p.kind]?.naval
       const heavy=naval||p.kind==='missile'||p.kind==='sam'
       if(big)obj.scale.set(heavy?1.53:.83,heavy?2.85:1.76,heavy?1.53:.83)
       else if(p.bomb)obj.scale.set(.87,2.16,.87)
       else obj.scale.setScalar(.245)
       offset(obj.position)
       obj.userData.plume=[]
     }
     const old=obj.position.clone()
     if(big&&state.sampled)offset(obj.position)
     else obj.position.lerp(offset(dir),1-Math.exp(-dt*34))
     dir.set(p.vx,p.vy,p.vz).normalize()
     const {x,y,z}=obj.position
     if(big){
       obj.quaternion.setFromUnitVectors(up,dir)
       const size=obj.scale.x,k=obj.scale.y
       const glow=Math.min(6,Math.max(.12*size,pixel(x,y,z)*.94))
       const tip=dir.clone().multiplyScalar(-.68*k).add(obj.position)
       const tail=dir.clone().multiplyScalar(-3.82*k-Math.random()*.72).add(obj.position)
       trail(tip.x,tip.y,tip.z,tail.x,tail.y,tail.z,glow,0xffa124,3.1)
       lights.draw(tip.x,tip.y,tip.z,Math.max(2.66*size,glow*5),0xffc650,2)
       lightAt(x,y,z,0xff8c41,14*size,8)
       // Keep a sparse centerline across snapshots. Trail width expands
       // offshore without exhausting particles during a fleet-wide salvo.
       const plume=obj.userData.plume
       if(!plume.length||plume[0].distanceToSquared(tip)>169)plume.unshift(tip)
       if(plume.length>24)plume.pop()
       let start=tip
       for(let i=0;i<plume.length;i++){
         const point=plume[i]
         if(point===start)continue
         const fade=1-i/24
         const width=Math.max((.19+i*.055)*size,glow*.62)
         trail(start.x,start.y,start.z,point.x,point.y,point.z,width,0xc5dae7,.41*fade*fade)
         start=point
       }
       const n=Math.min(2,Math.ceil(old.distanceTo(obj.position)/5.5))
       if(n&&Math.random()<dt*34)for(let i=0;i<n;i++){
         const q=old.clone().lerp(obj.position,i/n).addScaledVector(dir,-.74*k)
         puff(q.x,q.y,q.z,(1.43+Math.random())*size,0xd8d8d4,cockpit?.18:.43,1.72,.53,1.22,0,0)
       }
     }else{
       if(p.bomb){
         obj.quaternion.setFromUnitVectors(up,dir)
         const r=Math.min(5,Math.max(.25,pixel(x,y,z)*1.6))
         lights.draw(x,y,z,r,0xffae48,.89)
         continue
       }
       obj.rotation.set(time*11,time*5,time*4)
       lights.draw(x,y,z,.42,0xffb33f,.85)
       if(y>.22)puff(x,y,z,.067,0xffb74e,.8,.29,.02,0,0,1)
     }
   }
   for(const [id,obj] of objects)if(!active.has(id)){scene.remove(obj);objects.delete(id)}
 }
 return {update,clear(){for(const o of objects.values())scene.remove(o);objects.clear()}}
}
