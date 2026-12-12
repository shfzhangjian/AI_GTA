import * as T from 'three'
import {V,PI,TAU,sin,cos,min,max,abs,hypot,height,rng,canvasMap} from './world.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const rand=rng(52)
function model(fn){
 const parts=[]
 fn((x,y,z,w,h,d,c,a=0,shape=0)=>{
  let g=shape?new T.CylinderGeometry(w,h,d,10):new T.BoxGeometry(w,h,d)
  const v=g.attributes.position.count,colors=new Float32Array(v*3),color=new T.Color(c)
  for(let i=0;i<v;i++)color.toArray(colors,3*i)
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  g.rotateZ(a);g.translate(x,y,z);parts.push(g)
 })
 return mergeGeometries(parts)
}
export class Effects{
 constructor(scene){
  this.scene=scene
  const orange=0xff5720,white=0xfff3d7,dark=0x242628
  const cone=model(b=>{
    b(0,.046,0,.54,.09,.54,dark)
    b(0,.375,0,.036,.215,.59,orange,0,1);b(0,.425,0,.089,.131,.14,white,0,1)
  })
  const barrier=model(b=>{
   for(let s of [-1,1]){
    b(.97*s,.07,0,.25,.14,.81,dark)
    b(.97*s,.53,0,.113,.98,.12,0x646572)
    b(.97*s,1.12,0,.118,.118,.27,orange,0,1)
   }
   b(0,.67,0,2.55,.56,.2,white)
   for(let i=-2;i<=2;i++)b(i*.46,.67,0,.251,.602,.207,orange,-.45)
  })
  const crate=model(b=>{
   b(0,.495,0,.94,.94,.94,0x9f6940)
   for(const s of [-1,1])for(const t of [-1,1]){
    b(0,.5+s*.405,t*.46,1,.11,.1,0xd0985d)
    b(t*.43,.5,s*.46,.11,1,.1,0xb17b4a)
    b(t*.46,.5+s*.41,0,.1,.1,.91,0xc38755)
   }
   b(0,.5,.47,.11,1.09,.08,0xc78e52,-.74);b(0,.5,-.47,.11,1.09,.08,0xc78e52,.74)
  })
  const post=model(b=>{
    b(0,.45,0,.088,.104,.9,0x20363a,0,1);b(0,.72,0,.098,.098,.134,0xffbb24,0,1)
  })
  this.objects=[]
  const add=(type,x,z,yaw=0,main=false)=>this.objects.push({type,x,z,yaw,main,y:height(x,z),radius:[.25,1,.61,.15][type],gone:false})
  for(let z=-280;z<=280;z+=80)for(let x=-320;x<=320;x+=80){
   let s=rand()<.5?1:-1
   if(x===-320&&z===200)s=1
   add(0,x+s*9.11,z-18.25);add(0,x+s*9.11,z-15.75)
   if(rand()<.5)add(1,x+s*9.98,z+16,PI/2)
   if(rand()<.6){add(2,x-s*10.42,z+5,.06);add(2,x-s*10.45,z+6.17,-.15)}
   if(abs(z)<270)for(let i=0;i<3;i++)add(3,z-14+i*2.7,x+s*11.32)
  }
  for(let i=0;i<7;i++)add(1,-320+(i-3)*2.8,-2,0,true)
  for(let x of [-329,-311])for(let i of [2,5,8])add(0,x, i)
  this.props=[cone,barrier,crate,post].map((g,n)=>{
   const m=new T.InstancedMesh(g,new T.MeshStandardMaterial({vertexColors:true}),this.objects.filter(o=>o.type===n).length)
   m.castShadow=m.receiveShadow=true;scene.add(m);let j=0
   for(const o of this.objects)if(o.type===n){o.mesh=m;o.id=j++}
   return m
  })
  this.particles=[]
  this.gibs=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.51}),280)
  this.gibs.castShadow=true
  this.flare=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({blending:T.AdditiveBlending,transparent:true,depthWrite:false}),160)
  this.streaks=[]
  for(let m of [this.gibs,this.flare]){
   m.frustumCulled=false;m.setColorAt(0,new T.Color());m.count=0;scene.add(m)
  }
  this.scratch=new T.Object3D()
  this.reset()
  this.ring=new T.Group()
  const bright=new T.MeshBasicMaterial({transparent:true,color:new T.Color(2.5,1.5,.1),opacity:.92,side:T.DoubleSide,depthWrite:false})
  for(let i=0;i<2;i++){
   const m=new T.Mesh(new T.RingGeometry(3.6-i*.45,3.76-i*.55,80),bright)
   m.rotation.x=-PI/2;this.ring.add(m)
  }
  const map=canvasMap(4,64,c=>{
   const g=c.createLinearGradient(0,0,0,64);g.addColorStop(0,'#ffce1900');g.addColorStop(1,'#ffcc20b0');c.fillStyle=g;c.fillRect(0,0,4,64)
  })
  const glow=new T.Mesh(new T.CylinderGeometry(3.7,3.7,1.4,56,1,true),new T.MeshBasicMaterial({map,depthWrite:false,side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending}))
  glow.position.y=.7;this.ring.add(glow);scene.add(this.ring)
 }
 reset(){
   for(let o of this.objects){
    o.gone=false;const m=new T.Matrix4().makeRotationY(o.yaw);m.setPosition(o.x,o.y,o.z);o.mesh.setMatrixAt(o.id,m);o.mesh.instanceMatrix.needsUpdate=true
   }
   this.particles.length=this.streaks.length=0;this.broken=0;this.main=0
 }
 burst(p,n=9,speed=4,colors=[0xff7b27,0xf7daa2,0x302b27],vx=0,vz=0){
  for(let i=0;i<n;i++){
   const a=rand()*TAU,t=rand()*speed,d=rand()*.19+.07
   this.particles.push({pos:p.clone(),vel:V(vx*.38+sin(a)*t,1+t*1.44,vz*.38+cos(a)*t),rot:V(rand(),rand(),rand()),size:V(d*(1+rand()*2),d*.55,d*.79),color:new T.Color(colors[i%colors.length]),life:1.55+rand()})
  }
  for(let i=0;i<8;i++){
   const w=V(rand()-.5,rand(),rand()-.5).multiplyScalar(8)
   this.trace(p,p.clone().addScaledVector(w,.055),false,.1+rand()*.21,w)
  }
 }
 trace(p,q,red=false,life=.073,v=null){
  const start=p.clone().lerp(q,v?0:.03),end=q.clone()
  this.streaks.push({p:start,q:end,c:new T.Color(red?5:6,red?.13:3,red?.018:.39),life,v})
 }
 smash(o,vx=0,vz=0){
  if(o.gone)return
  o.gone=true;this.broken++;if(o.main)this.main++
  o.mesh.setMatrixAt(o.id,new T.Matrix4().makeScale(0,0,0));o.mesh.instanceMatrix.needsUpdate=true
  this.burst(V(o.x,o.y+.38,o.z),o.type===1?19:10,4.4,o.type===2?[0xeeb971,0x986340,0x573420]:undefined,vx,vz)
 }
 update(dt,wp){
   const m=this.scratch
   this.ring.visible=!!wp
   if(wp)this.ring.position.set(wp.x,height(wp.x,wp.z)+.049,wp.z)
   const a=this.gibs;a.count=0
   this.particles=this.particles.filter(o=>{
    o.life-=dt;if(o.life<=0||a.count>=280)return false
    o.vel.y-=17*dt;o.pos.addScaledVector(o.vel,dt)
    if(o.pos.y<.08&&o.vel.y<0){o.pos.y=.08;o.vel.multiplyScalar(.64);o.vel.y*=-.61}
    o.rot.addScaledVector(o.vel,dt)
    m.position.copy(o.pos);m.rotation.set(o.rot.x,o.rot.y,o.rot.z);m.scale.copy(o.size).multiplyScalar(min(1,o.life*3.5));m.updateMatrix()
    a.setMatrixAt(a.count,m.matrix);a.setColorAt(a.count++,o.color);return true
   })
   const f=this.flare;f.count=0
   this.streaks=this.streaks.filter(o=>{
    o.life-=dt;if(o.life<=0||f.count>=160)return false
    if(o.v){o.v.y-=dt*13;o.p.addScaledVector(o.v,dt);o.q.addScaledVector(o.v,dt)}
    m.position.copy(o.p).lerp(o.q,.5);m.scale.set(.026,.026,o.p.distanceTo(o.q));m.lookAt(o.q);m.updateMatrix()
    f.setMatrixAt(f.count,m.matrix);f.setColorAt(f.count++,o.c);return true
   })
   for(const mesh of [a,f])if(mesh.count){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
 }
}
