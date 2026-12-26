import * as T from 'three/webgpu'
import {clock,white,orange,red,cold,ink,gold,node,v,signs} from './forge.js'
import {aircraft,spin} from './planes.js'
import {Stage,patchShadow} from './stage.js'
import {vehicle} from './district.js'
import {Debris} from './fx.js'
const {W,H,TAU,dist,clamp,road,delta}=Raid
const mint='#65ffbf',yellow='#ffce41',ice='#fffbd8',hot='#ff6649',sky='#80e5ff'
const tmp=v(0,0,0),origin=v(0,0,0),ground=new T.Plane(v(0,1,0),0),ray=new T.Raycaster()
const cameras=[[47,568],[78,785],[31,440]]
function elevation(p){
 if(p.ship!==undefined)return 58+(p.boost>3.48?20*Math.sin(Math.PI*clamp((4-p.boost)/.52,0,1)):0)
 return p.air?52:p.kind==='boss'?34:p.kind==='radar'?31:p.kind==='boat'?13:14
}
function label(c,str,x,y,color){
 x=Math.round(x);y=Math.round(y)
 c.font='13px Pixel, sans-serif';c.textBaseline='middle';c.textAlign='center'
 let w=Math.ceil(c.measureText(str).width/2)+4
 c.fillStyle='#071a32e0';c.fillRect(x-w,y-9,w*2,17)
 c.fillStyle=color;c.fillText(str,x,y)
}
function meter(c,x,y,w,f,col){
 x=Math.round(x-w*.5);y=Math.round(y)
 c.fillStyle='#061c34';c.fillRect(x-1,y-1,w+2,5);c.fillStyle=col;c.fillRect(x,y,Math.round(f*w),3)
}
function brackets(c,x,y,r,col){
 c.fillStyle=col
 for(let a of signs)for(let b of signs){
  c.fillRect(x+r*a,y+r*b,2,-b*7);c.fillRect(x+r*a,y+r*b,-a*7,2)
 }
}
export class Battlefield{
 constructor(el,mini,audio){
  this.el=el;this.mc=mini.getContext('2d');this.audio=audio;this.hud=el.getContext('2d')
  this.mode=0;this.zoom=1
  el.addEventListener('wheel',e=>{e.preventDefault();this.zoom=clamp(this.zoom*Math.exp(e.deltaY*.001),.7,1.38)},{passive:false})
 }
 switchCamera(){
  this.mode=(this.mode+1)%cameras.length
  this.zoom=1
  document.getElementById('camera').textContent=['斜视 C','俯视 C','低空 C'][this.mode]
 }
 init(index,land){
  this.stage?.release()
  this.scene=new T.Scene()
  this.lead=new T.Scene()
  this.scene.background=new T.Color(0x456e94)
  this.scene.fog=new T.Fog(0xa3c7df,820,1940)
  this.stage=new Stage(this.scene,index,land)
  this.land=this.stage.land;this.base=this.stage.map
  this.fx=new Debris(this.scene)
  this.camera=new T.PerspectiveCamera(43,1,4,4200)
  this.objects=new Map();this.labels=[]
  this.cx=null;this.last=0;this.shake=0;this.zoom=1;this.trajectories=new Map()
  this.seen=(o,m=62)=>{
   const a=this.project(o.x,0,o.y)
   return a.z<=1&&a.z>=-1&&a.x>=-m&&a.x<=this.w+m&&a.y>=-m&&a.y<=this.h+m
  }
 }
 receive(s){
  for(let [i,hp,max,t,destroyed] of s.damage)Object.assign(this.land.build[i],{hp,max,hit:t??-1,destroyed})
 }
 project(x,y,z){
  tmp.set(x,y,z).project(this.camera)
  return {x:(1+tmp.x)*this.w*.5,y:(1-tmp.y)*this.h*.5,z:tmp.z}
 }
 target(aim,p,s){
  if(!aim.manual||this.cx===null)return {ax:0,ay:0}
  ray.setFromCamera({x:aim.x*2-1,y:1-aim.y*2},this.camera)
  const point=ray.ray.intersectPlane(ground,origin)
  let x=point?.x??p.x,y=point?.z??p.y,nearest=Infinity
  // Compare cursor against projected silhouettes first; the terrain is behind them.
  for(let e of [...s.enemies,...this.land.build]){
   if(!e.hp||e.kind==='tree')continue
   const a=this.project(e.x,elevation(e),e.y)
   let d=Math.hypot(a.x-aim.x*this.w,a.y-aim.y*this.h)
   if(a.z<1&&d<nearest&&d<Math.max(16,(e.rad||e.w*.4)*this.w/765)){x=e.x;y=e.y;nearest=d}
  }
  return {ax:x-p.x,ay:y-p.y}
 }
 follow(p,dt){
  const cam=this.camera
  const [degrees,span]=cameras[this.mode],a=degrees*Math.PI/180
  const aspect=this.w/this.h,target=span*this.zoom*Math.max(1,Math.min(1.46,1.45/aspect))
  let x=p.x+47+(p.vx||0)*.18,y=p.y-4+(p.vy||0)*.22
  x=clamp(x,Math.min(W*.23,target*aspect*.19),W-Math.min(W*.23,target*aspect*.19))
  y=clamp(y,145,H-136)
  if(this.cx===null){this.cx=x;this.cy=y;this.pitch=a;this.radius=target}
  const f=1-Math.exp(-10*dt),z=1-Math.exp(-5.7*dt)
  this.cx+=(x-this.cx)*f;this.cy+=(y-this.cy)*f
  this.pitch+=(a-this.pitch)*z;this.radius+=(target-this.radius)*z
  const X=this.cx+this.shake*Math.sin(this.t*53),Z=this.cy+this.shake*Math.sin(this.t*61)
  this.shake*=Math.exp(-7*dt)
  cam.aspect=aspect
  cam.position.set(X,23+this.radius*Math.sin(this.pitch),Z+this.radius*Math.cos(this.pitch))
  cam.lookAt(X,23,Z);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 actor(key,kind,p,h,t,scale=1){
  let item=this.objects.get(key)
  if(!item){
   const jet=typeof kind==='number',obj=jet?aircraft(kind):vehicle(kind)
   const width=jet?40:kind==='boss'?71:32,depth=jet?32:kind==='boss'?48:24
   item={obj,sh:patchShadow(this.scene,width*scale,depth*scale,jet?kind:null),bank:0,rate:0,history:[],a:p.a}
   const layer=key==='p'+this.pilotId?this.lead:this.scene
   layer.add(obj);this.objects.set(key,item)
  }
  const {obj,sh}=item
  item.used=true;obj.visible=true;sh.visible=true
  obj.position.set(p.x,h,p.y)
  obj.rotation.set(0,-p.a,0,'YXZ')
  sh.rotation.y=-p.a;sh.position.set(p.x+h*.38,.7,p.y+h*.39)
  if(h>40&&Raid.level(sh.position.x,sh.position.z,this.land.m)<-8&&Math.abs(sh.position.z-road(sh.position.x,this.land.m))>43)sh.position.y=-5.4
  if(typeof kind==='number'){
   obj.scale.setScalar(scale)
   const lean=clamp(delta(item.a,p.a)/Math.max(this.dt,.008)*-.13,-.67,.67)
   for(let remain=this.dt;remain>0;remain-=.004){
    let d=Math.min(remain,.004)
    item.rate+=((lean-item.bank)*150-17*item.rate)*d;item.bank+=item.rate*d
   }
   item.a=p.a
   obj.rotation.x=item.bank+Math.sin(t*.8)*.04
   obj.rotation.z=kind===1?-.1:.034+Math.sin(t*1.9)*.018
   spin(obj,t,p.boost>3.5,p.alt||0)
   if(p.hp<p.max*.33){
    for(let j=0;j<9;j++){
     const f=(j/9+t*1.8)%1,d=4+6*f,l=22+f*57
     this.fx.box(j%2?0x465068:0x343349,p.x-Math.cos(p.a)*l,h+f*11,p.y-Math.sin(p.a)*l,d,d,d,t+j,1)
    }
   }
   if(kind!==1&&kind!==3){
    let trail=item.history
    if(!trail.length||t-trail.at(-1).t>.014){
     let a=22*scale
     trail.push({t,edges:signs.map(i=>[p.x-Math.sin(p.a)*a*i,h+1-item.bank*a*i,p.y+Math.cos(p.a)*a*i])})
    }
    while(trail.length&&trail[0].t<t-.24)trail.shift()
    for(let j=1;j<trail.length;j++)for(let i=0;i<2;i++){
     const a=trail[j-1].edges[i],b=trail[j].edges[i]
     if(Math.abs(a[0]-b[0])+Math.abs(a[2]-b[2])<70)this.fx.line(p.boost>3.53?cold:0xcbe8ee,...a,...b,1.37*j/trail.length)
    }
   }
  }else if(kind==='drone')spin(obj,t)
 }
 emit(s,p){
  for(let o of s.fx){
   if(o.id<=this.last)continue
   this.last=o.id
   const d=dist(o,p)
   if(d>760)continue
   this.audio(o.k,o.n,d,o.x-p.x,o.unit)
   if(!this.seen(o,90))continue
   if(o.k==='points'||o.k==='heal')this.labels.push(o)
   if(o.k==='boom'||o.k==='hit')this.shake=Math.max(this.shake,clamp(1-d/490,0,1)*Math.min(8,o.n*4.1))
   this.fx.pop(o,s.t,o.h||7)
  }
 }
 shot(q){
  const fx=this.fx,h=q.h??17,x=q.x,z=q.y,u=Math.cos(q.a),w=Math.sin(q.a)
  if(q.kind==='red'){
   fx.box(0xed2811,x,h,z,10,10,10,q.a,1);fx.box(0xfff690,x,h+2,z+1,8,8,8,q.a,1)
   fx.line(orange,x,h,z,x-u*14,h,z-w*14,3)
  }else{
   const gun=q.kind==='gun'
   let r=gun?1.75:3.6
   fx.line(gun?gold:orange,x,h,z,x-u*19,h-q.slope*19,z-w*19,r)
   fx.line(q.owner?0xffffb8:red,x,h+.48,z,x-u*10,h+.48-q.slope*10,z-w*10,r*1.4)
   if(!gun)for(let i=0;i<6;i++){
    let d=i*5+19,width=4.65-.47*i
    fx.box(0xbac4c5,x-u*d,h-q.slope*d,z-w*d,width,width,width,i,1)
   }
  }
 }
 support(z,t){
  const f=this.fx,c={strike:gold,heal:0x54ff98,danger:0xff3721,ping:cold,bomb:0xffdd6b}[z.k]
  const {x,y:b,r}=z
  f.ring(c,x,2,b,r,48,2.46)
  f.ring(c,x,2,b,r*z.time/z.life,36,1.8,true)
  if(z.k==='bomb'){
   const height=9+z.time*170
   f.box(ink,x,height,b,5,13,5);f.box(orange,x,height+6,b,7,3,7)
  }
  if(z.k==='heal'){
   for(let j=0;j<13;j++){
    const a=2.4*j+t*.26,y=3+(j*11+t*26)%48,u=x+Math.cos(a)*r*.81,w=b+Math.sin(a)*r*.81
    f.box(c,u,y,w,8,2,2);f.box(c,u,y,w,2,7,5)
   }
  }
  if(z.k==='strike'&&z.time<1.16){
   for(let i of [-1,0,1]){
    let u=x-(z.time-.26)*1130-Math.abs(i)*65
    this.actor('support'+z.id+'-'+i,2,{x:u,y:b+i*77,a:0,boost:4},139,t,1.42)
    if(z.time<.38)f.line(gold,u,135,b+i*77,x+i*33,6,b+i*42,2.3)
   }
  }
 }
 draw(s,id,dt,aim){
  if(!this.ready)return
  const p=s.players.find(o=>o.id===id)||s.players[0]
  if(!p)return
  this.t=clock.value=s.t;this.dt=dt;this.pilotId=id
  this.follow(p.dead?s.truck:p,dt)
  const fx=this.fx,t=s.t
  fx.start()
  for(let o of this.objects.values())o.used=false
  this.emit(s,p);this.stage.draw(s,this.seen,fx)
  for(let i=2;i>=0;i--){
   const x=s.truck.x-49*i,y=road(x,this.land.m)
   if(this.seen({x,y}))this.actor('truck'+i,i?'truck2':'truck',{x,y,a:Math.atan2(road(x+4,this.land.m)-y,4)},1,t)
  }
  for(let e of s.enemies)if(this.seen(e,76)){
   this.actor('e'+e.id,e.kind==='jet'?3:e.kind,e,e.air?52:e.kind==='boat'?0:1,t,.84)
   if(t-e.hit<.09)fx.box(gold,e.x,elevation(e)+5,e.y,12,11,12,t,1)
  }
  for(let a of s.players)if(!a.dead&&this.seen(a)){
   this.actor('p'+a.id,a.ship,a,elevation(a),t,1.28)
   if(a.inv>.05)fx.ring(cold,a.x,elevation(a)-4,a.y,35,40,1.33,true)
  }
  for(let q of s.shots)if(this.seen(q,100))this.shot(q)
  for(let z of s.zones)this.support(z,t)
  for(let d of s.drops){
   fx.box(0x0f7458,d.x,10,d.y,17,15,17)
   fx.box(white,d.x,18,d.y,13,2,4);fx.box(white,d.x,18,d.y,4,2,13)
   fx.ring(0x60ffa7,d.x,5,d.y,15+Math.sin(4*t)*2,18)
  }
  for(let [key,item] of this.objects)if(!item.used){
   item.obj.removeFromParent();item.sh.removeFromParent();this.objects.delete(key)
  }
  fx.update(t,dt);fx.end()
  this.device.render(this.scene,this.camera)
  // Keep the pilot readable through the near edge of a blast without flattening the model.
  if(this.lead.children.length){
   this.device.autoClear=false
   this.device.clearDepth()
   this.device.render(this.lead,this.camera)
   this.device.autoClear=true
  }
  this.overlay(s,p,aim);this.map(s,p)
 }
 overlay(s,p,aim){
  const c=this.hud,w=this.w,h=this.h,t=s.t
  c.clearRect(0,0,w,h)
  const mark=(o,name,col,y=0,offset=0)=>{
   if(!o)return
   let a=this.project(o.x,y,o.y),u=a.x-w/2,b=a.y-h*.5
   const topLimit=h*.5-(Math.abs(u)<w*.2?122:80)
   let k=Math.max(Math.abs(u)/(w*.5-44),Math.abs(b)/(b<0?topLimit:h*.5-78))
   const behindMap=a.x>w-145&&a.y<114
   if(!behindMap&&k<=1&&a.z<1)return {x:a.x,y:a.y+offset}
   const angle=Math.atan2(b,u)+(a.z>1?Math.PI:0)
   if(a.z>1)k=-k
   let x=w/2+u/k,y1=h/2+b/k
   if(behindMap){x=clamp(a.x,w-141,w-36);y1=132}
   if(x>w-142&&y1<130)y1=130
   c.save();c.translate(x,y1);c.rotate(angle)
   Raid.poly(c,col,[14,0,-6,-8,-2,0,-6,8],'#07142a');c.restore()
   label(c,name,x,y1+17,col)
  }
  const truck=mark(s.truck,'车队',mint,20)
  if(truck){
   const {x,y}=truck;meter(c,x,y-9,48,s.truck.hp/s.truck.max,mint);label(c,'护送',x,y-21,mint)
  }
  for(let e of s.enemies){
   let a=this.project(e.x,elevation(e),e.y),boss=e.kind==='boss'
   if(!this.seen(e)){if(boss)mark(e,'指挥车',hot);continue}
   meter(c,a.x,a.y-e.rad-8,boss?88:26,e.hp/e.max,hot)
   if(boss)label(c,'重型指挥车',a.x,a.y-57,hot)
  }
  if(s.stage<3){
   const g=this.land.build[s.stage]
   if(g.hp){
    const a=mark(g,'摧毁雷达',yellow,28)
    if(a){
     brackets(c,a.x,a.y,35,yellow)
     label(c,'摧毁雷达',a.x,a.y-59,yellow);meter(c,a.x,a.y-46,53,g.hp/g.max,yellow)
    }
   }
  }
  for(let z of s.zones)if(z.k!=='bomb'){
   const tag={ping:'集火',strike:'空袭',heal:'维修 +',danger:'撤离'}[z.k]
   let a=z.k==='ping'?mark(z,tag,sky,30):this.project(z.x,24,z.y)
   if(a)label(c,tag,a.x,a.y,z.k==='danger'?hot:z.k==='heal'?mint:z.k==='ping'?sky:yellow)
  }
  this.labels=this.labels.filter(z=>t-z.t<.93)
  for(let z of this.labels){
   const a=this.project(z.x,27+(t-z.t)*51,z.y)
   label(c,z.k==='points'?'+'+z.n:'+ 维修',a.x,a.y,z.k==='points'?yellow:mint)
  }
  for(let q of s.players)if(!q.dead){
   const mine=q.id===p.id,col=mine?mint:Raid.palette[q.slot]
   const a=mark(q,q.name,col,elevation(q))
   if(!a)continue
   if(s.players.length>1)label(c,mine?'我':q.name,a.x,a.y-40,col)
   if(!mine||q.hp<q.max)meter(c,a.x,a.y+31,36,q.hp/q.max,col)
  }
  if(aim.manual&&!p.dead){
   const x=aim.x*w,y=aim.y*h
   for(let col of ['#172334',ice]){
    c.strokeStyle=col;c.lineWidth=col===ice?1:3;c.beginPath();c.arc(x,y,10,0,TAU);c.stroke()
   }
   brackets(c,x,y,13,ice);Raid.circle(c,yellow,x,y,2)
  }
 }
 map(s,p){
  const c=this.mc,w=c.canvas.width,h=c.canvas.height,k=w/W,j=h/H
  if(this.base!==this.mapSource){
   this.mapSource=this.base;this.radar=Raid.surface(w,h)
   this.radar.getContext('2d').drawImage(this.base,0,0,w,h)
  }
  c.drawImage(this.radar,0,0)
  Raid.rect(c,'#15294757',0,0,w,h)
  for(let e of s.enemies)Raid.rect(c,hot,e.x*k-1,e.y*j-1,3,3)
  for(let b of this.land.build.slice(0,3))if(b.hp)brackets(c,b.x*k,b.y*j,4,yellow)
  for(let z of s.zones)if(z.k==='ping')Raid.circle(c,sky,z.x*k,z.y*j,4)
  const x=s.truck.x*k,y=s.truck.y*j
  Raid.rect(c,'#113345',x-4,y-4,9,9);Raid.rect(c,mint,x-3,y-3,7,7)
  for(let a of s.players){
   Raid.circle(c,'#112341',a.x*k,a.y*j,4)
   Raid.circle(c,p.id===a.id?ice:Raid.palette[a.slot],a.x*k,a.y*j,2)
  }
 }
}
