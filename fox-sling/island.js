import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export const V=(...a)=>new T.Vector3(...a)
const geometries=new Map(), mats=new Map()
function cached(k,f){if(!geometries.has(k))geometries.set(k,f());return geometries.get(k)}
export function mesh(parent,geo,color,x=0,y=0,z=0){
 if(!mats.has(color))mats.set(color,typeof color==='object'?color:new T.MeshLambertMaterial({color}))
 const m=new T.Mesh(geo,mats.get(color))
 parent.add(m);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;return m
}
export function box(p,c,x,y,z,a,b,d,r=.065){
 return mesh(p,cached([a,b,d,r].join(),()=>r?new RoundedBoxGeometry(a,b,d,1,r):new T.BoxGeometry(a,b,d)),c,x,y,z)
}
export function ball(p,c,x,y,z,a,b=a,d=a,detail=0){
 let m=mesh(p,cached('b'+detail,()=>detail===2?new T.SphereGeometry(1,16,10):new T.IcosahedronGeometry(1,detail)),c,x,y,z)
 m.scale.set(a,b,d);return m
}
export function pole(p,c,v,w,r,r2=r,sides=10){
 let m=mesh(p,cached('p'+[r,r2,sides].join(),()=>new T.CylinderGeometry(r2,r,1,sides)),c)
 return span(m,v,w)
}
export function span(m,v,w){
 m.position.copy(v).lerp(w,.5);m.scale.y=v.distanceTo(w)||.001
 m.quaternion.setFromUnitVectors(V(0,1,0),w.clone().sub(v).normalize());return m
}
export function group(p,x=0,y=0,z=0){let o=new T.Group();p.add(o);o.position.set(x,y,z);return o}
export function bake(parent){
 let parts=[]
 parent.updateWorldMatrix(true,true)
 let inv=parent.matrixWorld.clone().invert()
 parent.traverse(m=>{
  if(!m.isMesh)return
  let g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
  g.applyMatrix4(inv.clone().multiply(m.matrixWorld));g.deleteAttribute('uv')
  let c=m.material.color,colors=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<colors.length;i+=3)c.toArray(colors,i)
  g.setAttribute('color',new T.BufferAttribute(colors,3));parts.push(g)
 })
 parent.clear()
 const m=mesh(parent,mergeGeometries(parts),baked)
 return m
}
const baked=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
export const anchor=V(-7.12,2.33,0)
export const fork=i=>anchor.clone().add(V(.68*i,-.23,i*.46))
export function terrain(scene){
 let p=group(scene),seed=27
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const pick=a=>a[Math.floor(rand()*a.length)]
 function palm(x,y,z,h,lean){
  let point=V(x,y,z)
  for(let i=1;i<=11;i++){
   let q=i/11,next=V(x+lean*(1-(q-1)**2),y+q*h,z)
   pole(p,i%2?'#b05c31':'#ce7842',point,next,.24-.11*q,.2-.11*q,8)
   point=next
  }
  let size=h/4.8
  for(let j=0;j<12;j++){
   let ang=j*2.4,dx=Math.cos(ang)*size,dz=Math.sin(ang)*size,a=1.5+rand()*.84,lift=j<7?.64:1.2
   let col=pick(j<7?['#11894d','#169849','#3da931']:['#81cf20','#59bc1a','#9bd719'])
   function pt(i,side){
    let t=i/8,w=side*.45*Math.sin(Math.PI*t)**.66*(i===5?.56:1)
    return [point.x+dx*a*t+dz*w,h+y+size*(Math.sin(t*2.87)*lift-1.08*t*t+(lift-.6)*1.36*t-Math.abs(w)*.52),z+dz*a*t-dx*w]
   }
   let points=[]
   for(let i=0;i<8;i++)for(let s of [-1,1])points.push(...pt(i,0),...pt(i,s),...pt(i+1,s),...pt(i+1,s),...pt(i+1,0),...pt(i,0))
   let geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.computeVertexNormals()
   mesh(p,geo,col)
  }
  for(let j=0;j<3;j++)ball(p,'#884022',point.x+.28*Math.sin(j*3),h-.15-j*.095,z+.18,.21,.25,.22,1)
 }
 function flower(x,y,z,s){
  let col=pick(['#fffbe3','#ff533b','#ffbf11','#fffdf7'])
  for(let i=0;i<5;i++){let a=i*1.257;ball(p,col,x+Math.sin(a)*s,y+Math.cos(a)*s,z,s*.87,s*.91,s*.55,1)}
  ball(p,'#ffae10',x,y,z+.045,s*.71,s*.71,s*.51,1)
 }
 function bush(x,y,z,s){
  for(let j=0;j<8;j++){
   let t=rand()*2.9-1.45,k=s*(rand()*.35+.3)
   let b=ball(p,pick(['#198e39','#6ac515','#3eaf26','#a4d916','#11964b']),x+k*Math.sin(t)*.7,y+k*Math.cos(t)*.56,z+rand()*.36,k*.36,k,k*.33,1)
   b.rotation.z=-t
  }
 }
 function land(start,end){
  let w=end-start,x=(start+end)/2
  box(p,'#9c5136',x,-2.35,0,w-.28,4.15,4.4,.62)
  for(let i=0;i<Math.ceil(w);i++){
   let x=start+.53+i*.97,z=2.07+rand()*.28
   let m=box(p,pick(['#be6740','#cd7746','#a7583e','#a45639']),x,-2.32,z-.26,1.25,3.86,.94,.26)
   m.rotation.z=rand()*.1-.05
   box(p,pick(['#df8741','#e6984d','#eea95c']),x,-.85-rand()*.35,z-.19,1.26,1.2,1.07,.22).rotation.z=rand()*.21-.105
   for(let j=0;j<5;j++)ball(p,pick(['#f6b766','#9f5036','#a45735','#cf7640']),x+rand()-.5,-.81-rand()*1.9,z+.33,.06+rand()*.14,.09,.059)
   ball(p,'#11cfdf',x,-2.92,z-.44,1.3,.1,1.8,1)
   ball(p,'#dcffff',x,-2.85,z-.5,.93,.08,1.45,1)
  }
  box(p,'#509f1e',x,-.445,0,w+.12,.48,5.14,.23)
  box(p,'#9bd623',x,-.231,0,w+.18,.46,5.22,.22)
  for(let i=start+.25;i<end;i+=.4){
   let d=rand()*.24
   ball(p,'#45971d',i,-.48,2.47,.44,.21+d,.23,1)
   ball(p,pick(['#8ed51d','#9edc20','#8ed11e']),i,-.29,2.49,.42,.24+d*.68,.245,1)
   if(rand()<.26)for(let j=0;j<rand()*8+4;j++){
    let a=i+.08*Math.sin(j*1.6)
    ball(p,j%2?'#66b41d':'#328c37',a,-.56-j*.144,2.745,.144-j*.008,.162,.086,1).rotation.z=j%2?-.58:.58
   }
   if(rand()<.27)bush(i,-.16,2.22,.32+rand()*.37)
   if(rand()<.23)flower(i,-.04,2.59,.077+rand()*.043)
  }
  for(let i=0;i<75;i++){
   let a=start+rand()*w,z=rand()*4-2
   ball(p,pick(['#bcea37','#7ac022','#ceec45']),a,.002,z,.062+rand()*.16,.006,.05+rand()*.08)
  }
  for(let i=0;i<20;i++){
   let a=start+rand()*w
   bush(a,0,-2,.52+rand()*.57)
   if(i%2)flower(a,.26,-1.65,.12)
  }
 }
 land(-14.4,-4.85);land(2.85,14.2)
 palm(-11.74,0,-1.48,4.74,1.35);palm(-13,0,-1.44,3,-.92)
 for(let x of [-11.3,-10.76,-5.44,3.3,11.1,11.9,12.4]){
  const z=x===3.3||x===-5.44?-1.53:0
  ball(p,'#869ca4',x,.14,z-.58,.47,.43,.45,1)
  bush(x,0,z-.28,1.01);flower(x,.35,z+.14,.137)
 }
 let landMesh=bake(p)
 landMesh.scale.z=1.76
 const colors=landMesh.geometry.attributes.color
 const summer=colors.array.slice(),sand=summer.slice()
 for(let i=0;i<summer.length;i+=3){
  const [r,g,b]=[summer[i],summer[i+1],summer[i+2]]
  if(g>r&&g>b&&r>.095){sand[i]=Math.min(1,g*1.55);sand[i+1]=g*.97;sand[i+2]=g*.24}
  if(b>r&&g>r){sand[i]=.93;sand[i+1]=.55;sand[i+2]=.18}
 }
 scene.userData.season=i=>{colors.array.set(i===3?sand:summer);colors.needsUpdate=true}
 landMesh.material.clippingPlanes=[new T.Plane(V(0,1,0),2.9)]
 // slingshot with wrapped wooden handle and fork
 p=group(scene)
 let v=V(anchor.x,.99,0)
 pole(p,'#934420',V(anchor.x-.072,-.14,0),v,.224,.177)
 for(let j=0;j<7;j++)pole(p,j===3?'#e34329':'#ed5830',V(anchor.x-.04,.26+j*.086,0),V(anchor.x-.04,.343+j*.086,0),.222,.223)
 for(let i of [-1,1]){
  let end=fork(i),mid=V(anchor.x+i*.58,1.53,i*.39)
  pole(p,'#9f5124',v,mid,.2,.158)
  ball(p,'#ac5424',mid.x,mid.y,mid.z,.16,.17,.16,1)
  pole(p,'#b35821',mid,end.clone().add(V(0,.24,0)),.15,.175)
  for(let j=-1;j<=1;j++)pole(p,'#ffbb29',end.clone().add(V(.012*j,j*.081-.04,0)),end.clone().add(V(.012*j,j*.081+.04,0)),.192)
  pole(p,'#ffce71',end.clone().add(V(0,.239,0)),end.clone().add(V(0,.256,0)),.136)
 }
 ball(p,'#8e451f',anchor.x,.982,0,.201,.22,.202,1)
 bush(anchor.x+.11,0,.24,.4)
 bake(p)
 return p
}
