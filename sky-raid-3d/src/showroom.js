import * as T from 'three/webgpu'
import {platform} from './pad.js'
import {armor} from './vehicles.js'
import {aircraft,spin} from './planes.js'
import {clock,node,Kit,signs} from './forge.js'
const $=id=>document.getElementById(id)
export class Showroom {
 constructor(){
  const scene=this.scene=new T.Scene()
  this.camera=new T.OrthographicCamera(-50,50,28,-28,.1,400)
  this.camera.position.z=140
  const g=this.group=node(scene,new T.Group())
  this.models=[0,1,2].map(i=>node(g,aircraft(i))).concat([0,1,2].map(i=>node(g,armor(i))))
  this.pad=node(g,platform())
  this.drag=0;this.bank=0;this.turn=0;this.speed=0
  this.wings=signs.map((s,i)=>{
   const w=node(scene,aircraft(2))
   w.scale.setScalar(i?.132:.091)
   w.rotation.set(.41,-2.5,.18)
   const kit=new Kit()
   for(let z of [-4,4])kit.face(0xffe6d3,[-23,1,z],[-330,1,z-3],[-330,1,z+3],[-23,1,z+.98])
   const streaks=node(w,kit.mesh(new T.MeshBasicMaterial({color:0xfff1dc,opacity:.62,transparent:true,side:T.DoubleSide})))
   streaks.renderOrder=1
   return w
  })
  const el=$('space')
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);this.drag=e.pointerId;this.startX=e.clientX;this.startY=e.clientY}
  el.onpointermove=e=>{
   if(!this.drag||this.drag!==e.pointerId)return
   const d=(e.clientX-this.startX)*5/innerWidth
   this.turn+=d;this.speed=Raid.clamp(d*40,-2.6,2.6)
   this.bank=Raid.clamp(this.bank+(e.clientY-this.startY)*4/innerHeight,-1.5,2)
   this.startX=e.clientX;this.startY=e.clientY
  }
  el.onlostpointercapture=()=>this.drag=0
  this.angle=0
 }
 select(i){
  this.pad.visible=i>=3
  this.models.forEach((g,j)=>g.visible=i===j)
  this.type=i;this.switched=performance.now()/1000;this.speed=this.bank=this.turn=this.angle=0
  const a=i<3?Raid.ships[i]:Raid.tanks[i-3]
  $('planeName').textContent=a.id+'  '+a.name
  $('planeClass').textContent=a.type
 }
 draw(r,t,dt){
  clock.value=t
  const aspect=innerWidth/innerHeight,narrow=aspect<=1.10,h=100/aspect,cam=this.camera
  cam.top=h/2;cam.bottom=-h/2;cam.updateProjectionMatrix()
  if(!this.drag){this.turn+=this.speed*dt;this.speed*=Math.exp(-dt*4);this.bank*=Math.exp(-dt*1.7)}
  this.angle+=(this.turn-this.angle)*(1-Math.exp(-14*dt))
  const g=this.group,entry=Math.max(0,1-(t-this.switched)*1.75)**3.4
  g.position.set((narrow?1:18)+entry*14,(narrow?h*.234:-h*.027)+Math.sin(t*.9)*.68,0)
  g.scale.setScalar((narrow?1.49:Math.min(1.06,h/47))*(this.type===1?.92:1)*(1-entry*.19))
  g.rotation.set(.74+this.bank,-2.23+.085*Math.sin(t*.47)+this.angle,.08+.105*Math.sin(t*.67),'XYZ')
  if(this.type>=3){
   g.scale.multiplyScalar((narrow?.97:1)*(this.type===3?1.14:1.08))
   g.position.y-=g.scale.x*5.5+Math.sin(t*.9)*.68
   g.rotation.set(.53+this.bank,-2.25+.115*Math.sin(t*.46)+this.angle,.01)
   this.models[this.type].getObjectByName('turret').rotation.y=.19*Math.sin(t*.76)
  }else spin(this.models[this.type],t)
  this.wings.forEach((g,i)=>{
   g.visible=!narrow&&this.type<3
   g.position.set((i?0:-8)+Math.cos(.27*t+i)*1.12,h*(i?.289:.36)+Math.sin(.64*t+i)*.59,-50)
   spin(g,t)
  })
  r.render(this.scene,cam)
 }
}
