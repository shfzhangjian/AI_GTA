import * as T from 'three/webgpu'
import {color,node,orange,ink,blue,steel,gold,cold,white,red,v} from './forge.js'
const tau=2*Math.PI, {clamp,rand}=Raid
const stamp=new T.Object3D(),axis=v(0,1,0),vec=v(0,0,0)
const smoke=[0x333347,0x454458,0x645a60,0x91858a]
const fire=[0xffffd2,0xffed63,0xffa52d,0xff5620,0xc93626,0x742528]
const burn=(t)=>fire[clamp(Math.floor(t*6),0,5)]
const geo=new T.BoxGeometry(),cloud=new T.DodecahedronGeometry(.5),mat=new T.MeshBasicMaterial()
// Quantised, faceted highlights preserve volume even on a cluster of overlapping smoke puffs.
const light=new T.MeshBasicMaterial({vertexColors:true})
const normals=cloud.attributes.normal,shades=[]
for(let j=0;j<normals.count;j++){
 const l=.55+Math.round(3*(-.45*normals.getX(j)+.72*normals.getY(j)+.41*normals.getZ(j)))*.14
 shades.push(l*1.4,l,l*.92)
}
cloud.setAttribute('color',new T.Float32BufferAttribute(shades,3))
export class Debris{
 constructor(scene){
  this.groups=[geo,cloud].map((g,i)=>{
   let m=node(scene,new T.InstancedMesh(g,i?light:mat,i?2100:3800))
   m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage)
   m.setColorAt(0,color(white));return m
  })
  this.bits=[];this.flares=[];this.wrecks=[]
 }
 start(){for(let m of this.groups)m.count=0}
 end(){
  for(let m of this.groups){
   m.visible=!!m.count
   if(!m.count)continue
   m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true
  }
 }
 add(i,n){
  const m=this.groups[i];if(m.count>=m.instanceMatrix.count)return
  stamp.updateMatrix();m.setMatrixAt(m.count,stamp.matrix);m.setColorAt(m.count++,color(n))
 }
 box(n,x,y,z,w,h,d,rot=0,shape=0){
  stamp.position.set(x,y,z);stamp.scale.set(w,h,d);stamp.rotation.set(rot*.42,rot,rot*.61)
  this.add(shape,n)
 }
 line(n,x,y,z,u,a,b,r){
  vec.set(u-x,a-y,b-z)
  const l=vec.length();if(!l)return
  stamp.position.set((x+u)*.5,(a+y)*.5,(z+b)*.5)
  stamp.scale.set(r,l,r);stamp.quaternion.setFromUnitVectors(axis,vec.normalize())
  this.add(0,n)
 }
 ring(n,x,y,z,r,dots=38,w=1.7,skip=false){
  for(let i=0;i<dots;i+=skip?2:1){
   const a=tau*i/dots,b=tau*(i+1)/dots
   this.line(n,x+r*Math.cos(a),y,z+r*Math.sin(a),x+r*Math.cos(b),y,z+r*Math.sin(b),w)
  }
 }
 break(b,h){
  const r=rand(b.id+81)
  const debris={brick:[0x9d4a36,0xc46c42,0x864037,0x663032],tree:[0x376745,0x93562f],oil:[orange,steel],crane:[gold,blue],refinery:[red,white]}
  const colors=debris[b.kind]||[ink,steel,0x999684,0xcebb91]
  for(let j=0;j<(b.kind==='tree'?5:23);j++){
   const a=r()*tau,sp=30+r()*75
   this.bits.push({x:b.x+(r()-.5)*b.w,y:r()*h,z:b.y+(r()-.5)*b.h,
    vx:sp*Math.cos(a),vy:28+r()*105,vz:sp*Math.sin(a),
    angle:r()*6,size:2+r()*6,col:colors[j%colors.length],remaining:1.4+r(),bounce:0})
  }
 }
 pop(o,t,height){
  if(o.k==='boom'||o.k==='hit'||o.k==='spark'){
   const scale=o.k==='boom'?o.n:o.k==='spark'?.21:.52
   this.flares.push({x:o.x,z:o.y,y:height,t,seed:o.id,n:scale})
   if(o.k==='boom'&&['jet','drone','tank','sam','boss','flak','boat'].includes(o.unit)){
    let air=height>40,s=o.unit==='boss'?1.84:o.unit==='drone'?.65:1
    const r=rand(o.id)
    this.wrecks.push({t,x:o.x,z:o.y,a:o.a,h:height,air,s,seed:o.id})
    for(let j=0;j<9;j++){
     const a=tau*r(),speed=r()*83
     this.bits.push({x:o.x,y:height,z:o.y,vx:Math.cos(a)*speed,vy:42+r()*80,vz:Math.sin(a)*speed,angle:j,size:s*(r()*5+2),col:[ink,steel,red,blue][j%4],remaining:r()+1.5,bounce:0})
    }
   }
  }
 }
 smoke(x,y,z,t,k){
  for(let j=0;j<9;j++){
   const f=(t*.73+j/9)%1
   let d=k*(17+f*23)*(1-f**4)
   this.box(smoke[Math.floor(f*4)],x+k*(35*f+Math.sin(j+t*2)*7),y+k*f*82,z+Math.cos(j*6.8)*7*k,d,d*1.16,d,j+t*.31,1)
  }
 }
 fire(b,t){
  const k=clamp((8-t+b.destroyed)*.25,.02,1)*Math.min(1,b.w/39)
  const x=b.x,z=b.y
  this.smoke(x,9,z,b.id+t,k)
  for(let j=0;j<11;j++){
   const u=(t*1.8+j/11)%1,x1=x+Math.sin(j*4)*10*k,z1=z+Math.cos(j*7)*10*k
   const d=(17-u*13)*k
   this.box(burn(u*.71+.23),x1+u*5,5+u*26*k,z1,d,d*1.72,d,j+u,1)
   this.box(gold,x1,6+u*9*k,z1+4,d*.64,d,d*.64,u)
   if(j%2)this.box(orange,x1+u*28,10+u*58*k,z1+7,1.25,3,1.25)
  }
 }
 update(t,dt){
  for(let w of this.wrecks){
   const age=t-w.t,flight=Math.min(age,.83),side=Math.sin(w.a),dir=Math.cos(w.a)
   const offset=w.air?flight*67:0
   const x=w.x+offset*dir,z=w.z+offset*side,y=w.air?Math.max(3,w.h-73*age*age):3
   const scale=w.s*clamp(7-age,0,1)
   this.box(0x312c36,x,y,z,16*scale,7*scale,12*scale,y>3?flight*7:0)
   this.box(0x46404c,x-3,y+3,z,8*scale,6*scale,10*scale,y>3?flight*7:0)
   if(age<4)this.smoke(x,y,z,age,.33*scale)
   if(w.air&&y===3&&!w.fell){
    w.fell=true;this.flares.push({x,z,y,t,seed:w.seed+1,n:.86})
   }
  }
  this.wrecks=this.wrecks.filter(w=>t-w.t<7)
  for(let b of this.bits){
   b.remaining-=dt;b.vy-=263*dt
   b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt
   if(b.y<2){
    b.y=2;b.vy=-b.vy*.36;b.vx*=.53;b.vz*=.53;b.bounce++
   }
   if(b.bounce<3)b.angle+=dt*b.size*2.1
   let d=b.size*clamp(b.remaining*3,0,1)
   this.box(b.col,b.x,b.y,b.z,d,d*.55,d*1.4,b.angle)
  }
  this.bits=this.bits.filter(b=>b.remaining>0).slice(-820)
  for(let o of this.flares){
   const {x,y,z,n,seed}=o,age=t-o.t,f=clamp(age/(n<.35?.23:.96),0,1),r=rand(seed)
   const size=16*Math.pow(n,.86)*(1-(1-Math.min(1,f*9+.16))**3)
   if(f<.4&&n>.4){
    const u=size*(.4-f)*2.86
    this.box(f<.21?0xfffecc:gold,x,y+size*.3,z+size*.42,u,u*1.34,u,t,1)
   }
   if(f<.55&&n>.35)this.ring(f<.12?white:gold,x,2,z,6+n*55*(1-(1-f*1.7)**2),30,3.4*(1-f*1.7))
   for(let j=0;j<13;j++){
    const a=r()*tau,dx=Math.cos(a),dz=Math.sin(a),q=r(),rise=r(),radius=size*q*(.54+f)
    const d=size*(1-f**2)*(.72+r()*.87)
    if(n>.35){
     let v=f*.96+q*.39-.062
     let co=v>.9?smoke[j%3]:burn(v)
     this.box(co,x+dx*radius+f*8,y+rise*size*(.5+f*2)+3,z+dz*radius,d,d*1.13,d,j+f*2,1)
    }
    if(f<.56){
     let l=(size*.48+101*Math.pow(n,.72)*f)*(.35+q)
     let u=x+dx*l,h=y+rise*l*1.7-54*f*f+5,b=z+dz*l
     if(h>0)this.line(f<.24?0xffffad:orange,u,h,b,u-dx*6*n,h-rise*6*n,b-dz*6*n,Math.min(2,n+.66))
    }
   }
  }
  this.flares=this.flares.filter(o=>t-o.t<.98).slice(-64)
 }
}
