import * as T from 'three'
export const pi=Math.PI, tau=pi*2, {sin,cos,abs,min,max,hypot,atan2,exp,sqrt}=Math
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), clamp=(v,a=0,b=1)=>max(a,min(v,b)), lerp=(a,b,t)=>a+(b-a)*t
export const gap=(a,b)=>atan2(sin(a-b),cos(a-b))
export const colors=[0xff521e,0x03def6,0xf94ba2,0x9ded38], css=c=>'#'+c.toString(16).padStart(6,'0')
export const keys=[['KeyW','KeyA','KeyS','KeyD','KeyE','KeyQ','KeyR'],['ArrowUp','ArrowLeft','ArrowDown','ArrowRight','Enter','ShiftRight','Slash'],['KeyI','KeyJ','KeyK','KeyL','KeyO','KeyU','KeyP'],['KeyT','KeyF','KeyG','KeyH','KeyY','KeyV','KeyB']]
export const labels=[['WASD','E','Q','R'],['↑←↓→','回车','右Shift','/'],['IJKL','O','U','P'],['TFGH','Y','V','B']]
export const games=[
 ['超级冰滑梯',-68,36,'521 m','坐上冰爬犁，顺着冰槽俯冲。前倾减小风阻，左右压弯，向后制动。','前倾加速 · 左右压弯 · 后退减速',0x68edff],
 ['山林雪圈',91,18,'300 m','坐进充气雪圈，在起伏的雪道上漂移。左右移重心，穿过金色拱门。','左右漂移 · 穿过金门 · 后退制动',0xfcc14a],
 ['双板滑雪',125,53,'大回转','保持重心，左右刻滑穿过旗门。按动作键起跳，越过雪坡。','左右转弯 · 后退刹车 · 动作键起跳',0x99ffb0],
 ['极光冰场',19,31,'两圈计时','顺着光环滑完两圈，速度越快越要提前入弯。动作键蹬冰。','前进滑行 · 左右转向 · 动作键蹬冰',0x6de7ff],
 ['雪花摩天轮',54,-35,'50 秒','坐进观景舱，升到冰宫上空。向左右转头，将极光和烟花尽收眼底。','左右转头 · 观赏夜景',0xffa7e2],
 ['森林转马',-37,11,'30 秒','骑上驯鹿，随转盘升降。左右变换视角，动作键向朋友挥手。','左右环视 · 动作键挥手',0xffdb82],
 ['冰壶挑战',-28,76,'三壶计分','左右瞄准，按住动作键蓄力，松开发壶。滑行中按住扫冰，延长滑距。','左右瞄准 · 按住蓄力 · 松开发壶 · 按住扫冰',0x83adff],
 ['雪球靶场',5,77,'45 秒','瞄准摇摆的雪人靶。按住动作键调整抛物线，松开投出雪球。','左右瞄准 · 按住蓄力 · 松开投掷',0xff8b77]
].map(([name,x,z,tag,desc,hint,color],id)=>({id,name,x,z,tag,desc,hint,color}))
let seed=39581
export function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const B=new T.BoxGeometry(), O=new T.SphereGeometry(1,12,8), I=new T.IcosahedronGeometry(1,0), Y=V(0,1,0)
const cyls=new Map()
export function batch(parent){
 const list=new Map(), helper=new T.Object3D()
 function add(g,c,x,y,z,w,h,d,lit=0,rot){
   let bucket=list.get(g)
   if(!bucket)list.set(g,bucket=[[],[]])
   helper.position.set(x,y,z);helper.scale.set(w,h,d)
   if(rot?.isQuaternion)helper.quaternion.copy(rot); else helper.rotation.set(...(rot||[0,0,0]),'YXZ')
   helper.updateMatrix();bucket[+!!lit].push([helper.matrix.clone(),new T.Color(c).multiplyScalar(lit||1)])
 }
 const box=(c,x,y,z,w,h,d,lit=0,rot)=>add(B,c,x,y,z,w,h,d,lit,rot)
 const ball=(c,x,y,z,r,h=r,d=r,lit=0,rough=false)=>add(rough?I:O,c,x,y,z,r,h,d,lit)
 function cyl(c,x,y,z,r,h,rt=r,n=10,lit=0,rot){
   const k=n+':'+Math.round(rt/r*100)
   if(!cyls.has(k))cyls.set(k,new T.CylinderGeometry(rt/r,1,1,n))
   add(cyls.get(k),c,x,y,z,r,h,r,lit,rot)
 }
 function beam(c,a,b,r,lit=0,n=6){
   const d=b.clone().sub(a), m=a.clone().lerp(b,.5)
   cyl(c,m.x,m.y,m.z,r,d.length(),r,n,lit,new T.Quaternion().setFromUnitVectors(Y,d.normalize()))
 }
 function flush(){
   const mats=[new T.MeshStandardMaterial({roughness:.68,metalness:.09}),new T.MeshBasicMaterial({toneMapped:false})]
   for(const [geo,groups] of list)groups.forEach((items,k)=>{
     if(!items.length)return
     let mesh=new T.InstancedMesh(geo,mats[k],items.length)
     items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
     mesh.computeBoundingSphere();mesh.matrixAutoUpdate=false;parent.add(mesh)
   })
   list.clear()
 }
 return {box,ball,cyl,beam,flush,add}
}
export function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
export function disc(parent,x,y,z,r,c,segments=64){
 const m=new T.Mesh(new T.CircleGeometry(r,segments),new T.MeshBasicMaterial({color:c}))
 m.rotation.x=-pi/2;m.position.set(x,y,z);parent.add(m);return m
}
export function shadowTexture(){
 return texture(128,128,g=>{const grad=g.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'#fff');grad.addColorStop(.45,'#ffffff94');grad.addColorStop(1,'#ffffff00');g.fillStyle=grad;g.fillRect(0,0,128,128)})
}
export function makeShadow(parent,tex,w=1.5,h=1.1){
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,color:0x0d234e,opacity:.52,depthWrite:false}))
 mesh.rotation.x=-pi/2;parent.add(mesh);return mesh
}
