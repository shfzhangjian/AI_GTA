import * as T from 'three/webgpu'
import {Kit,node,ink,steel,white,gold,blue,silver,signs} from './forge.js'
import {structure,ruin} from './district.js'
const {W,H,level,road,rand,clamp}=Raid
const shade=new T.MeshBasicMaterial({color:0x192039,transparent:true,depthWrite:false,opacity:.34,side:T.DoubleSide})
const quad=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
const silhouettes=new Map()
export function patchShadow(scene,w,d,kind=null){
 if(kind!==null&&!silhouettes.has(kind)){
  const half=kind===1?[[16,0],[10,4],[4,5],[3,13],[-3,13],[-6,4],[-22,2],[-23,7],[-26,7],[-28,0]]:
   kind===0?[[18,0],[12,3],[7,5],[11,8],[11,12],[6,13],[2,25],[-4,25],[-6,4],[-15,2],[-18,11],[-22,11],[-21,0]]:
   [[26,0],[13,3],[7,5],[-9,22],[-14,22],[-13,7],[-20,13],[-24,13],[-21,6],[-22,0]]
  const p=new T.Shape()
  p.moveTo(...half[0]);for(const [x,z] of half.slice(1))p.lineTo(x,z)
  for(const [x,z] of half.slice(1,-1).reverse())p.lineTo(x,-z)
  silhouettes.set(kind,new T.ShapeGeometry(p).rotateX(-Math.PI/2))
 }
 const o=new T.Mesh(silhouettes.get(kind)||quad,shade)
 if(kind===null)o.scale.set(w,1,d)
 else o.scale.setScalar(w/40)
 scene.add(o);return o
}
function harbor(kit,x,z){
 const a=(co,u,y,v,w,h,d)=>kit.box(co,x+u,y,z+v,w,h,d)
 a(0x757678,0,1,0,64,6,126)
 for(let i of signs){
  a(white,i*29,4.1,0,3,1,121)
  for(let j=-3;j<=3;j++)a(blue,i*32,2,j*18,6,8,5)
 }
 for(let i=0;i<3;i++)for(let j=0;j<2;j++){
  a([gold,0xb14932,0x297ca1][(i+j)%3],-16+i*15,11,j*29,13,14,27)
  for(let n=-3;n<=3;n++)a(blue,-16+i*15,18.1,j*29+n*3,12,.45,.74)
 }
 a(ink,0,10,-45,24,17,13)
 a(silver,0,17,-45,27,3,17)
}
function surroundings(land){
 const {m,index}=land,k=new Kit(),r=rand(m.seed)
 for(let i=0;i<240;i++){
  const x=r()*W,z=r()*H,d=level(x,z,m)
  if(d<22||d>135||Math.abs(z-road(x,m))<220||land.build.some(b=>Math.hypot(b.x-x,b.y-z)<56))continue
  const radius=11+r()*29
  for(let j=0;j<4;j++){
   let u=x+r()*radius*1.53,v=z+r()*radius,b=radius*(.51+r()*.63)
   k.lump([0x42586a,0x9b4935,0x68839c][index],u,.5,v,b,b*1.31,b*.87)
   k.lump([0x688a49,0xeb9851,0xe5f3ff][index],u-3,b*.71,v,b*.85,b*.64,b*.71)
  }
 }
 for(let x of [202,929,1675,2160,2490]){
  let z=0
  while(z<500&&level(x,z,m)<0)z+=8
  if(z<500&&index!==1)harbor(k,x,z-42)
 }
 for(let x=0;x<W;x+=16){
  const z=road(x,m)
  if(level(x,z,m)>28)continue
  const a=Math.atan2(road(x+16,m)-z,16)
  for(let s of signs){
   let f=(x)=>[x-Math.sin(a)*30*s,5,road(x,m)+Math.cos(a)*30*s]
   k.bar(white,f(x),f(x+16),2.2)
   k.box(gold,...f(x),3,8,3)
  }
 }
 return k.mesh()
}
const heights={crane:46,hangar:26,radar:38,refinery:54,block:43,tree:19,house:20,tower:48,wall:13,crate:14,oil:28,relay:35}
export class Stage {
 constructor(scene,m,land){
  this.scene=scene;this.land=land||Raid.world(m)
  const map=this.map=Raid.paintMap(this.land)
  const c=map.getContext('2d')
  const r=rand(2346+m)
  // Weathering, maintenance markings and road verges on the terrain atlas.
  for(let i=0;i<20000;i++){
   const x=r()*W,y=r()*H
   if(level(x,y,this.land.m)<0)continue
   c.fillStyle=i%2?'#08132615':'#fffcc51c';c.fillRect(x|0,y|0,2+r()*7,2)
  }
  for(let {x,y} of this.land.pads){
   c.fillStyle='#f8eabb8a'
   for(let a of signs)for(let b of signs){
    if(level(x+a*183,y+b*88,this.land.m)<25)continue
    c.fillRect(x+a*183,y+b*88,-a*20,2);c.fillRect(x+a*183,y+b*88,2,-b*16)
   }
  }
  // The playable area ends at the airstrips. Extend the coast beyond the camera bounds.
  const atlas=Raid.surface(W+1024,H),a=atlas.getContext('2d')
  a.drawImage(map,512,0)
  for(const side of [-1,1]){
   const x0=side<0?0:W
   for(let z=0;z<H;z+=4){
    let coast=123+52*Math.sin(z/80)+22*Math.sin(z/27)+12*Math.sin(z/12)
    for(let i=0;i<512;i+=4){
     const u=x0+side*i,edge=Math.min(coast-i,level(u,z,this.land.m))+r()*6
     const {water,soil}=this.land.m
     a.fillStyle=edge<0?water[edge<-85?0:edge<-47?1:edge<-20?2:3]:edge<5?'#f5f6dc':soil[edge<20?0:edge<28?1:Math.cos(u/98+z/55)+Math.sin(z/42-u/66)+r()*.6>1?2:3]
     a.fillRect(512+u-(side<0?4:0),z,4,4)
     if(r()<.041){a.fillStyle='#f4ffd137';a.fillRect(512+u,z,edge<0?11:4,2)}
    }
   }
   const z=road(x0,this.land.m)
   a.fillStyle='#354758';a.fillRect(512+x0,z-33,side*65,66)
   a.fillStyle=this.land.m.road;a.fillRect(512+x0,z-24,side*60,48)
   for(let j=-2;j<=2;j++){a.fillStyle='#f8d96c';a.fillRect(512+x0+side*47,z+j*10-2,side*9,5)}
  }
  const tex=this.texture=new T.CanvasTexture(atlas)
  tex.colorSpace=T.SRGBColorSpace
  tex.magFilter=T.NearestFilter;tex.minFilter=T.LinearMipmapLinearFilter
  const geometry=new T.PlaneGeometry(W+1024,H,468,220).rotateX(-Math.PI/2),p=geometry.attributes.position
  for(let i=0;i<p.count;i++){
   const x=p.getX(i)+W/2,z=p.getZ(i)+H/2,sea=level(x,z,this.land.m)
   if(sea<0&&Math.abs(z-road(x,this.land.m))>33)p.setY(i,Math.max(-6,sea*.23))
  }
  this.ground=node(scene,new T.Mesh(geometry,new T.MeshBasicMaterial({map:tex})),W/2,0,H/2)
  this.ocean=node(scene,new T.Mesh(quad,new T.MeshBasicMaterial({color:this.land.m.water[0]})),W/2,-6.5,H/2)
  this.ocean.scale.set(9000,1,9000)
  this.ridge=node(scene,surroundings(this.land))
  this.lots=this.land.build.map(b=>{
   const obj=node(scene,structure(b,m),b.x,0,b.y),h=heights[b.kind]
   const sh=patchShadow(scene,b.w+h*.35,b.h+h*.24)
   sh.position.set(b.x+h*.27,.45,b.y+h*.24)
   return {obj,h,b,sh,dish:obj.getObjectByName('dish')}
  })
  this.foam=[]
  for(let i=0;i<3600;i++){
   let x=r()*W,z=r()*H
   if(level(x,z,this.land.m)<-24&&Math.abs(z-road(x,this.land.m))>47)this.foam.push([x,z,i])
  }
 }
 release(){
  this.texture.dispose();this.ground.material.dispose();this.ground.geometry.dispose()
  this.ocean.material.dispose();this.ridge.geometry.dispose()
 }
 draw(s,seen,fx){
  for(let {obj,b,sh,dish,h} of this.lots){
   if(!b.hp&&!obj.userData.ruin){
    const progress=clamp((s.t-b.destroyed)/.45,0,1)
    if(!obj.userData.broken){
     obj.userData.broken=true
     if(seen(b)&&progress<1)fx.break(b,h)
    }
    if(progress<1){
     obj.scale.y=1-.94*progress*progress
     obj.rotation.z=(b.id%2?1:-1)*progress*(b.kind==='tower'?1.4:.38)
     obj.position.y=-progress*progress*4
    }else{
     obj.clear();obj.scale.setScalar(1);obj.rotation.z=0;obj.position.y=0
     node(obj,ruin(b));obj.userData.ruin=true;sh.visible=false
    }
   }
   obj.visible=seen(b,128);sh.visible=obj.visible&&b.hp>0
   if(!obj.visible)continue
   if(dish)dish.rotation.y=s.t*1.56
   if(!b.hp&&s.t-b.destroyed<8&&b.kind!=='tree')fx.fire(b,s.t)
   if(b.hp&&b.hp<b.max*.5&&b.kind!=='tree')fx.smoke(b.x,h,b.y,s.t+b.id,.56)
  }
  for(let [x,z,n] of this.foam){
   if(!seen({x,y:z}))continue
   let j=Math.sin(n+s.t*2)
   if(j>.2)fx.box(0x9ee1ec,x+6*j,-5,z,10*j,.6,1.5)
  }
 }
}
