import * as T from 'three/webgpu'
import {Kit,paint,clock,node,signs,ink,blue,steel,silver,white,orange,gold,cold,red} from './forge.js'
import {armor} from './vehicles.js'
import {Debris} from './fx.js'
const {rand,clamp}=Raid
const W=920,H=600
function tile(k,x,z,ch,m,r,i){
 const snow=m===Raid.arenas[3],river=ch==='~',ice=ch==='i',bridge=ch==='='
 const n=river?0x2389d4:ice?0x71cfee:m.soil
 const shade=v=>((n>>16)*v<<16)|(((n>>8)&255)*v<<8)|((n&255)*v|0)
 const floor=river?-3:0
 k.box(shade(.94+.06*r()),x,floor-5,z,40.1,10,40.1)
 for(let j=0;j<6;j++){
  let u=x+r()*31-15,v=z+r()*32-16
  k.box(river?0x49c5ee:ice?0xd9ffff:shade(r()>.45?.8:.9),u,floor+.19,v,
   (river||ice?8:2)+r()*5,.3,river?1.6:2+r()*2,0,0,ice?.68:0)
 }
 if(bridge){
  for(let q=-2;q<=2;q++)k.box(q%2?0xd98a3e:0xe6a055,x,.52,z+q*8,40,1.35,7.46)
  for(let d of signs)for(let j of signs)k.box(blue,x+d*16,1.5,z+j*15,1.9,1,1.9)
 }
 if(ch==='t'){
  for(let j=0;j<18;j++){
   const u=x+r()*35-17,v=z+r()*35-17
   k.box([0x276444,0x39884b,0x7fba42,0x57a342][j%4],u,2,v,9,6+r()*7,10)
  }
  for(let d of signs){
   const u=x+12*d,v=z-8
   k.box(0x714429,u,5,v,4,12,4)
   for(let j=0;j<3;j++)k.box([0x144e3a,0x1c7241,0x68ad39][j],u,10+6*j,v,17-4*j,8,16-4*j)
  }
 }else if(ch==='.'&&r()<.18&&i>23&&i<276){
  for(let j=0;j<3;j++)k.box(snow?white:shade(.7),x+r()*9,1,z+r()*9,2,2+r()*3,2)
 }
}
function fort(k){
 k.box(ink,0,5,0,37,10,37);k.box(0x1c957c,0,10,0,34,7,34);k.box(0x24415b,0,14,0,29,3,29)
 for(let a of signs)for(let b of signs){
  k.box(0x55ffd4,a*15,12,b*15,6,10,6)
  k.box(white,a*15,18,b*15,5,2,5)
 }
 for(let j=0;j<10;j++){
  const v=i=>[Math.cos(i*Math.PI/5-Math.PI/2)*(i%2?6:15),16,Math.sin(i*Math.PI/5-Math.PI/2)*(i%2?6:15)]
  k.face(0xffdc35,[0,16,0],v(j),v(j+1))
 }
}
function block(k,b,m){
 if(b.kind==='brick'){
  k.box(0x5a3431,0,9,0,39.5,18,39.5)
  for(let row=0;row<3;row++){
   const widths=row===1?[10,20,10]:[20,20]
   let x=-20
   for(let w of widths){
    for(let d of signs)k.box(m.brick,x+w/2,3.1+6*row,d*10,w-1,5.4,19)
    x+=w
   }
  }
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
   const w=j===1&&i!==1?10:20
   if(j!==1&&i===2)continue
   const x=j!==1?i*20-10:(i-1)*15,z=(j-1)*13
   k.box(m.brick+((j*3+i)%3===1?0x0d0c04:0),x,18.5,z,w-1.9,3,11.1)
   k.box(m.brick+0x241d12,x,20,z-4.8,w-2.1,.27,1.5)
  }
 }else if(b.kind==='steel'){
  k.box(ink,0,10,0,39.8,20,39.8)
  k.box(steel,0,16,0,38,13,38)
  k.box(silver,0,23,0,33,2,33);k.box(blue,0,24,0,22,1.2,23)
  k.box(steel,0,25,0,18,1,19)
  for(let a of signs)for(let d of signs)k.box(blue,13*a,24,13*d,3,2,3)
 }else{
  k.box(blue,0,1,0,38,3,38)
  for(let [x,z] of [[-8,-9],[9,-9],[0,8]]){
   k.tube(ink,x,12,z,8.5,20)
   k.tube(red,x,12,z,8.8,17)
   k.tube(orange,x,23,z,8.5,2)
   k.tube(gold,x,12,z,9,4)
   k.tube(ink,x+4,24,z,2,1)
  }
 }
}
function perimeter(k,r,index){
 k.box(0x132136,W/2,-18,H/2,1700,16,1150)
 for(let d of signs){
  for(let i=0;i<31;i++)for(let j=0;j<3;j++){
   const x=(i-4)*40,z=H/2+d*(332+j*40)
   k.box(0x26344a,x,-19,z,39,28,39)
   if(r()<.4)k.box(0x314863,x,-6,z,31,8,32)
  }
  for(let i=0;i<15;i++){
   const x=W/2+d*469,z=i*40+20
   k.box(blue,x,2,z,17,14,39);k.box(steel,x,10,z,14,3,38)
   k.box(ink,x,12,z,5,2,16);k.box(i%3?0x53617c:gold,x,13,z,3,2,11)
   for(let j=0;j<4;j++){
    let u=x+d*(29+j*32),v=z+r()*18-9
    k.box(0x23364b,u,-10,v,31,17,36)
    if(r()<.69){
     const h=8+r()*34
     k.box(0x24334a,u,h/2-5,v,22,h,26)
     k.box(0x30465b,u,h-4,v,18,4,21)
     if(index===5||index===4)for(let n=0;n<3;n++)k.box([0x144139,0x185746,0x21604b][n],u,h+n*6,v,24-5*n,8,22-5*n)
     if(r()<.16)k.box(0xff9038,u,h,v,5,4,5)
    }
   }
  }
  for(let j=0;j<23;j++){
   const x=j*40+20,z=H/2+d*308,gate=d<0&&j%5===1
   k.box(blue,x,3,z,39,14,16)
   k.box(gate?red:steel,x,11,z,39,3,14)
   if(gate){
    for(let s of signs)k.box(0xffc795,x+s*5,13,z,14,1,3,0,0,s*.57)
   }else k.box(ink,x,13,z,21,1,4)
  }
 }
}
export class Arena{
 constructor(view,index,land){
  this.v=view
  this.land=land||Raid.grid(index)
  this.scene=new T.Scene()
  this.scene.background=new T.Color(0x132136)
  this.cam=new T.OrthographicCamera(-500,500,350,-350,1,3000)
  this.fx=new Debris(this.scene);this.last=0;this.objects=new Map()
  const g=this.land,r=rand(index*321),k=new Kit()
  g.tiles.forEach((ch,i)=>tile(k,(i%23+.5)*40,(Math.floor(i/23)+.5)*40,ch,g.m,r,i))
  perimeter(k,r,index)
  this.stage=node(this.scene,k.mesh())
  this.meshes=[this.stage]
  const stand=new Kit();fort(stand);this.base=node(this.scene,stand.mesh(),460,0,540);this.meshes.push(this.base)
  this.batches=[]
  for(let kind of ['brick','steel','oil']){
   const items=g.build.filter(b=>b.kind===kind)
   if(!items.length)continue
   const part=new Kit();block(part,items[0],g.m)
   const m=node(this.scene,new T.InstancedMesh(part.mesh().geometry,paint,items.length))
   m.frustumCulled=false
   this.meshes.push(m);this.batches.push({items,m})
  }
  this.stamp=new T.Object3D()
  this.mode=0;this.shake=0
  this.label()
 }
 release(){
  for(let m of this.meshes){m.geometry.dispose();m.dispose?.()}
  for(let m of this.fx.groups)m.dispose()
  this.scene.clear()
 }
 label(){document.getElementById('camera').textContent=['战术 C','俯视 C'][this.mode]}
 switchCamera(){this.mode=1-this.mode;this.label()}
 target(aim,p){
  if(!this.scale)return {ax:0,ay:0}
  return {ax:(aim.x*this.v.w-this.cx)/this.scale+W/2-p.x,ay:(aim.y*this.v.h-this.cy)/this.scale/this.sin+H/2-p.y}
 }
 frame(){
  const {w,h}=this.v,cam=this.cam
  const a=this.mode?1.46:Math.PI*.303
  this.sin=Math.sin(a)
  this.cx=w*.5;this.cy=h*.528
  this.scale=Math.min(w/972,h*.775/(637*this.sin))
  const halfX=w*.5/this.scale,halfY=h*.5/this.scale
  const x=W*.5+Math.sin(clock.value*173)*this.shake
  cam.left=-halfX;cam.right=halfX
  cam.top=this.cy/this.scale;cam.bottom=cam.top-2*halfY
  cam.position.set(x,1050*this.sin,H*.5+1050*Math.cos(a));cam.lookAt(x,0,H*.5);cam.updateProjectionMatrix()
 }
 walls(s){
  const stamp=this.stamp,f=this.fx
  for(let {items,m} of this.batches){
   m.count=0
   for(let b of items){
    if(!b.hp){
     if(!b.rubble){f.break(b,17);b.rubble=true}
     if(b.kind==='oil'&&s.t-b.destroyed<5)f.fire(b,s.t)
     for(let j=-2;j<3;j++)f.box(j%2?0x523a38:0x80594a,b.x+j*7,1,b.y+11*Math.cos(b.id+j*2),8,3,6,j)
     continue
    }
    const high=b.kind==='steel'?1:.42+.58*b.hp/b.max
    stamp.position.set(b.x,0,b.y);stamp.scale.set(1,high,1);stamp.updateMatrix()
    m.setMatrixAt(m.count++,stamp.matrix)
    f.box(0x423a42,b.x+2,.52,b.y+3,40,.53,40)
    if(b.hp<b.max){
     f.line(ink,b.x-6,high*20+1,b.y-19,b.x+4,high*20+1,b.y,2)
     f.line(ink,b.x+4,high*20+1,b.y,b.x-4,high*20+1,b.y+15,2)
    }
   }
   m.instanceMatrix.needsUpdate=true
  }
 }
 vehicle(p,id,t){
  const friend=p.ship!==undefined,type=friend?p.ship:p.type,key=(friend?'p':'e')+p.id
  let o=this.objects.get(key)
  if(!o){
   o=node(this.scene,armor(type,!friend));this.objects.set(key,o)
   o.top=o.getObjectByName('turret');o.gun=o.getObjectByName('barrel')
  }
  o.visible=true;o.scale.setScalar(type===3?1.34:friend?1.13:1.05)
  o.position.set(p.x,1,p.y);o.rotation.y=-p.a
  o.top.rotation.y=p.a-p.tur
  const age=t-p.fired
  o.gun.position.x=-Math.max(0,1-age*6)*3.5
  const f=this.fx
  f.box(0x453d40,p.x+2,.8,p.y+3,26,1,23)
  if(friend)f.ring(p.immune>0?cold:p.id===id?0xffe73e:0x6dffac,p.x,1.4,p.y,22,20,1.95,p.immune>0)
  if(age<.09){
   const x=p.x+Math.cos(p.tur)*25,z=p.y+Math.sin(p.tur)*25
   f.box(gold,x,14,z,10,11,12,age*19,1);f.box(white,x,16,z,7,8,7,age*24)
  }
  if(p.hp<p.max*.35)f.smoke(p.x,17,p.y,t+p.id,.26)
 }
 draw(s,id,dt,aim){
  const {w,h,hud:c,device,audio}=this.v,p=s.players.find(u=>u.id===id)||s.players[0],f=this.fx
  clock.value=s.t;f.start();this.shake*=Math.exp(-dt*10)
  for(let e of s.fx){
   if(e.id<=this.last)continue
   this.last=e.id
   audio(e.k,e.n,Raid.dist(e,p),e.x-p.x,e.unit)
   f.pop(e,s.t,10)
   if(e.k==='boom')this.shake=Math.max(this.shake,e.n*2)
  }
  this.frame();this.walls(s)
  this.base.visible=!!s.truck.hp
  if(s.truck.hp<110)f.smoke(459,12,546,s.t,.4)
  for(let o of this.objects.values())o.visible=false
  const cars=[...s.enemies,...s.players.filter(p=>p.hp)]
  for(let e of cars)this.vehicle(e,id,s.t)
  for(let [key,o] of this.objects)if(!o.visible){this.scene.remove(o);this.objects.delete(key)}
  for(let q of s.shots){
   const x=q.x,z=q.y,u=Math.cos(q.a),v=Math.sin(q.a)
   f.line(q.owner?q.style==='pierce'?cold:gold:0xff3321,x,13,z,x-22*u,13,z-22*v,4)
   f.line(q.owner?white:0xff8e53,x,13,z,x-8*u,13,z-8*v,6)
  }
  for(let q of s.drops){
   const y=8+Math.sin(s.t*5)*2
   f.box(0x13ac60,q.x,y,q.y,21,15,20);f.box(white,q.x,y+8,q.y,14,2,4);f.box(white,q.x,y+8,q.y,4,2,14)
  }
  for(let z of s.zones){
   const heal=z.k==='heal',mark=z.k==='ping',n=heal?0x66ffa4:mark?gold:orange
   f.ring(n,z.x,12,z.y,heal?128:mark?31:39,38,3,true)
   if(!heal)f.line(n,z.x,18,z.y,z.x,mark?55:25+z.ttl*64,z.y,3)
  }
  f.update(s.t,dt);f.end()
  device.render(this.scene,this.cam)
  c.clearRect(0,0,w,h)
  const sc=this.scale
  for(let e of cars){
   const x=Math.round(this.cx+(e.x-W/2)*sc),y=Math.round(this.cy+(e.y-H/2)*sc*this.sin-23*sc)
   const mine=e.id===id&&e.ship!==undefined,ally=e.ship!==undefined
   const size=Math.max(14,Math.round(sc*(e.type===3?50:32)))
   const fill=ally?mine?'#ffdb42':Raid.palette[e.slot]:'#ff5539'
   c.fillStyle='#11172b';c.fillRect(x-(size>>1)-1,y-1,size+2,5)
   c.fillStyle=e.hit>s.t-.1?'#fff':fill;c.fillRect(x-(size>>1),y,Math.ceil(size*e.hp/e.max),3)
   if(ally){
    c.fillStyle=fill;c.font='12px Pixel';c.textAlign='center'
    c.strokeStyle='#081b31';c.lineWidth=3
    const name=mine?'▼':e.name
    c.strokeText(name,x,y-4);c.fillText(name,x,y-4)
   }
  }
  if(aim.manual){
   const x=Math.round(aim.x*w),y=Math.round(aim.y*h)
   for(let r of [4,2]){
    c.fillStyle=r===4?'#182339':'#fff7bc'
    for(let d of signs){c.fillRect(x+d*5,y-r/2,d*7,r);c.fillRect(x-r/2,y+d*5,r,d*7)}
   }
  }
 }
}
