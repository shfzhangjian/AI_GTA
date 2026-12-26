import * as T from 'three/webgpu'
import {attribute,normalWorld,positionLocal,uniform,vec3,float,abs,dot,smoothstep,mix} from 'three/tsl'

export const clock=uniform(0)
export const ink=0x17223c,blue=0x344764,steel=0x758aa1,silver=0xb2c5cf,white=0xf7f2db,
 orange=0xff5421, gold=0xffb12b,cold=0x59e6ff, red=0xc83331
export const v=(x,y,z)=>new T.Vector3(x,y,z)
const palette=new Map()
export function color(n){
 if(!palette.has(n))palette.set(n,new T.Color(n))
 return palette.get(n)
}
// Hand-picked local colours, seven lighting levels, cool shadows and a travelling metal highlight.
function finish(metal){
 const m=new T.MeshBasicNodeMaterial({side:T.DoubleSide})
 const base=attribute('pigment','vec3')
 const lit=dot(normalWorld,vec3(-.49,.79,.36)).mul(.5).add(.5).clamp(0,1)
 const k=lit.mul(6.99).floor().div(6)
 const shade=mix(vec3(.23,.28,.46),vec3(1.19,1.07,.97),k)
 let c=base.mul(shade)
 if(metal){
  const t=clock.mod(9).div(2).min(1)
  const line=abs(dot(positionLocal,vec3(1,.3,.37)).sub(float(42).sub(t.mul(t).mul(104))))
  const gleam=float(1).sub(smoothstep(.02,2.4,line)).mul(.5).mul(lit)
  c=c.add(vec3(1,.84,.59).mul(gleam))
 }
 m.colorNode=c
 return m
}
export const paint=finish(false),enamel=finish(true)
export const shadow=new T.MeshBasicMaterial({color:0x18233e,transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,blending:T.NormalBlending})
const shape=new T.BoxGeometry(),rock=new T.DodecahedronGeometry(1),tmp=new T.Vector3(),Y=v(0,1,0)
export class Kit {
 constructor(){this.pos=[];this.rgb=[]}
 tri(n,a,b,c){
  this.pos.push(...a,...b,...c)
  const {r,g,b:B}=color(n)
  this.rgb.push(r,g,B,r,g,B,r,g,B)
 }
 face(n,...p){for(let i=1;i<p.length-1;i++)this.tri(n,p[0],p[i],p[i+1])}
 stamp(geom,n,x,y,z,w,h,d,rot){
  const a=geom.attributes.position,idx=geom.index,co=color(n)
  for(let i=0;i<(idx?idx.count:a.count);i++){
   tmp.fromBufferAttribute(a,idx?idx.getX(i):i)
   tmp.x*=w;tmp.y*=h;tmp.z*=d
   if(rot)tmp.applyQuaternion(rot)
   this.pos.push(tmp.x+x,tmp.y+y,tmp.z+z)
   this.rgb.push(co.r,co.g,co.b)
  }
 }
 box(n,x,y,z,w,h,d,rz=0,rx=0,ry=0){
  this.stamp(shape,n,x,y,z,w,h,d,(rz||rx||ry)?new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)):null)
 }
 lump(n,x,y,z,w,h,d){this.stamp(rock,n,x,y,z,w,h,d)}
 bar(n,a,b,w,d=w){
  const u=v(...a),k=v(...b).sub(u),l=k.length();u.addScaledVector(k,.5)
  this.stamp(shape,n,u.x,u.y,u.z,w,l,d,new T.Quaternion().setFromUnitVectors(Y,k.normalize()))
 }
 tube(n,x,y,z,r,l,axis='y',end=r,count=10){
  const ring=(t,s)=>Array.from({length:count},(_,i)=>{
   const a=Math.PI*2*(i+.5)/count, u=s*Math.cos(a),v=s*Math.sin(a)
   return axis==='x'?[x+t,y+u,z+v]:axis==='y'?[x+u,y+t,z+v]:[x+u,y+v,z+t]
  })
  let L=ring(-l/2,r),R=ring(l/2,end)
  this.face(n,...L);this.face(n,...R.reverse());R.reverse()
  for(let i=0;i<count;i++){let j=(i+1)%count;this.face(n,L[i],R[i],R[j],L[j])}
 }
 // Cross sections [station, elevation, half-beam, height, optional base colour]
 hull(rows,z=0){
  const ring=([x,y,w,h])=>[[.58,1],[1,.38],[.91,-.52],[.5,-1],[-.5,-1],[-.91,-.52],[-1,.38],[-.58,1]].map(([a,b])=>[x,y+b*h,z+a*w])
  let last
  for(let row of rows){
   const r=ring(row),co=row[4]
   if(last)for(let i=0;i<8;i++){
    const j=(i+1)%8
    this.face(Array.isArray(co)?co[[0,1,2,3,3,2,1,0][i]]:co,last[i],last[j],r[j],r[i])
   }
   else this.face(ink,...r)
   last=r
  }
  this.face(blue,...last)
 }
 mesh(material=paint){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
  g.setAttribute('pigment',new T.Float32BufferAttribute(this.rgb,3))
  g.computeVertexNormals()
  return new T.Mesh(g,material)
 }
}
export const signs=[-1,1]
export function node(parent,obj,x=0,y=0,z=0,name=''){
 obj.position.set(x,y,z);obj.name=name;parent.add(obj);return obj
}
