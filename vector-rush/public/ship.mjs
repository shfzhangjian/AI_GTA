import * as T from 'three'
import {skyMap} from './materials.mjs'
import {kits} from './sim.mjs'
import {fleet} from './fleet.mjs'
import {prefab} from './assets.mjs'
export function ship(id){
 const group=new T.Group(), body=prefab(fleet[id][0])
 group.userData.model=id
 group.add(body)
 body.traverse(o=>{
  if(!o.isMesh)return
  o.castShadow=o.receiveShadow=true
  const m=o.material=o.material.clone()
  m.envMapIntensity=.74
  if(m.name==='Polarized'){m.metalness=.7;m.roughness=.12}
  m.envMap=skyMap;m.envMapIntensity=.74
 })
 const fire=new T.Group();body.add(fire);fire.position.z=2.91
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128
 const ctx=canvas.getContext('2d'),gradient=ctx.createRadialGradient(64,64,0,64,64,64)
 gradient.addColorStop(0,'white');gradient.addColorStop(.22,'#66efff');gradient.addColorStop(.42,'#008cff99');gradient.addColorStop(1,'#0077ff00')
 ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128)
 const glow=new T.SpriteMaterial({map:new T.CanvasTexture(canvas),transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 for(const [x,y,size] of fleet[id][4]){
  const radius=size/.39
  const plume=new T.Mesh(new T.CylinderGeometry(.27,.39,1,16,1,true),new T.ShaderMaterial({
   blending:T.AdditiveBlending,transparent:true,depthWrite:false,
   vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 v;
    void main(){
     float intensity=pow(1.-v.y,1.6)*(.65+.35*sin(v.x*151.));
     gl_FragColor=vec4(mix(vec3(.03,.46,1.),vec3(.68,.98,1.),intensity),intensity);
    }`
  }))
  plume.rotation.x=Math.PI/2;plume.scale.set(radius,1,radius);plume.position.set(x,y,.5);fire.add(plume)
  const orb=new T.Sprite(glow);orb.scale.set(2.2*radius,2.2*radius,1);orb.position.set(x,y,3);body.add(orb)
  const streak=new T.Sprite(glow.clone());streak.scale.set(4.7*radius,.37,1);streak.material.opacity=.52;streak.position.set(x,y,3.12);body.add(streak)
  const core=new T.Mesh(new T.CircleGeometry(size,16),new T.MeshBasicMaterial({color:0xd8ffff}))
  core.position.set(x,y,2.93);body.add(core)
 }
 const shadow=new T.Mesh(new T.CircleGeometry(1,20),new T.MeshBasicMaterial({color:0x050a14,transparent:true,opacity:.55,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;shadow.scale.set(2.5,3.45,1);shadow.position.y=.13;group.add(shadow)
 const rack=new T.Group();body.add(rack)
 let equipped=-1
 const dome=new T.Mesh(new T.SphereGeometry(1,32,18),new T.MeshBasicMaterial({color:0x16eaff,transparent:true,opacity:.22,depthWrite:false,blending:T.AdditiveBlending}))
 dome.scale.set(4.54,2.25,5.11);dome.position.y=1.26
 const blast=new T.Mesh(new T.RingGeometry(.94,1,64),new T.MeshBasicMaterial({color:0xd856ff,transparent:true,side:T.DoubleSide,depthWrite:false}))
 blast.rotation.x=-Math.PI/2;blast.position.y=1.3
 group.add(dome,blast)
 group.animate=(p,t)=>{
  if(p.kit!==equipped){
   equipped=p.kit;rack.clear()
   if(equipped>=0)for(const side of [-1,1]){
    const part=prefab(kits[equipped][0])
    part.scale.x=side
    part.traverse(o=>{if(o.isMesh){o.castShadow=true;o.material.envMap=skyMap}})
    if(equipped===0){
     const boost=new T.Sprite(glow);boost.position.set(2.97,1.36,3.22);part.add(boost);part.boost=boost
    }
    rack.add(part)
   }
  }
  for(const part of rack.children){
   const d=part.scale.x
   part.position.x=d*(p.install*p.install*10+(p.active&&equipped===1?.32:0))
   part.position.y=p.install*2.5
   part.rotation.z=d*(p.install*.7+(p.active&&equipped===1?.22:0))
   if(part.boost)part.boost.scale.setScalar(p.active?3.9:1.46)
  }
  dome.visible=!!(p.active&&equipped===1)
  blast.visible=!!(p.active&&equipped===2)
  blast.scale.setScalar(2+(.68-p.active)*124)
  blast.material.opacity=p.active*1.4
  fire.scale.z=(p.jet?10:.48+p.v*.03)*(1+.12*Math.sin(t*44))
  body.position.y=1.24+Math.sin(t*4+p.id)*.09
  body.rotation.z=-p.vx*.022;body.rotation.y=-p.vx*.009
 }
 return group
}


