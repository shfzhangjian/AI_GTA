import * as T from 'three'
import {V,TAU,PI,cos,sin,clamp,rng,max,min,abs,atan2,hypot,road,inside,height,streets,pads} from './world.js'
import {roofAt} from './city.js'
import {Skyway} from './skyway.js'
import {Effects} from './effects.js'
export const angle=a=>atan2(sin(a),cos(a)),ease=(a,b,k,t)=>a+(b-a)*(1-Math.exp(-k*t))
const turn=(a,b,k,t)=>a+angle(b-a)*(1-Math.exp(-k*t))
export const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),yaw=(a,b)=>atan2(a.x-b.x,a.z-b.z)
const forward=a=>V(-sin(a),0,-cos(a)),right=a=>V(cos(a),0,-sin(a))
export const vehicleNames={sport:'赤焰 K7',sedan:'巡游轿车',taxi:'城市出租车',van:'运输车',heli:'海鸥 H6'}
const points=[null,V(-313,0,80),V(-313,0,-2),V(-316,0,-80),V(-160,0,-76),V(-160,0,-76),V(80,0,-76)]
const clearLine=(a,b)=>{
 let n=dist(a,b)/2
 for(let i=1;i<n;i++)if(inside(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,.06))return false
 return true
}
const roof=(x,z)=>{
 let y=roofAt(x,z)
 for(let u of [-2.5,0,2.5])for(let v of [-2.5,0,2.5])y=max(y,roofAt(x+u,z+v))
 return y
}
export function route(a,b){
 if(!b)return []
 const near=p=>abs(road(p.x)-p.x)<abs(road(p.z)-p.z)
 if(clearLine(a,b)&&(abs(a.x-b.x)<15||abs(a.z-b.z)<15))return [a,b]
 let k=near(a),j=near(b),start=k?V(road(a.x),0,a.z):V(a.x,0,road(a.z)),end=j?V(road(b.x),0,b.z):V(b.x,0,road(b.z))
 if(k!==j)return [a,start,V(k?start.x:end.x,0,k?end.z:start.z),end,b]
 const x=k?road(b.z):road(b.x)
 return [a,start,V(k?start.x:x,0,k?x:start.z),V(k?end.x:x,0,k?x:end.z),end,b]
}
export class Game{
 constructor(scene,camera,makePerson,makeCar,sound){
  this.scene=scene;this.cam=camera;this.audio=sound
  this.fx=new Effects(scene);this.skyway=new Skyway(scene)
  this.keys=new Set();this.muted=false;this.time=0;this.view=0;this.state='play';this.quality=1
  const r=rng(998)
  const actor=(model,x,z,a,kind)=>{
   const root=model.root
   scene.add(root)
   const init=V(x,height(x,z)+(kind==='heli'?1.51:0),z)
   root.position.copy(init);root.rotation.y=a
   return {model,root,p:root.position,a,init,base:a,speed:0,kind}
  }
  const car=(kind,x,z,a=0,k=0)=>actor(makeCar(kind,k),x,z,a,kind)
  this.hero=actor(makePerson('hero',1),-314.25,194.7,-.28,'hero')
  this.sport=car('sport',-312.68,193,0)
  this.parked=[this.sport,...pads.map(([x,z])=>car('heli',x,z,0,1)),car('sedan',-170,-71.4,-PI/2,4),car('taxi',-86,88,-PI/2),car('van',-247.8,52,PI),car('sedan',88,-200,0,1),car('sedan',-311.5,-203),car('van',240,248,-PI/2),car('taxi',-72,266)]
  this.cops=[0,1,2].map(i=>car('patrol',-320,240+10*i,0,i))
  this.chopper=car('heli',-343,106)
  this.cars=[]
  for(let i=0;i<144;i++){
   const s=(i%2?1:-1),axis=!!(i%4<2),a=axis?-s*PI/2:s>0?0:PI
   const k=streets[Math.floor(i/4)%9]+s*(i<108?3.32:7.55)
   const h=-320+(Math.floor(i/36)*161+r()*124)
   if(k<-309&&k>-314&&!axis)continue
   const o=car(['sedan','taxi','sedan','van','sedan'][i%5],axis?h:k,axis?k:h,a,i)
   Object.assign(o,{axis,s,cruise:9+r()*4,slow:0})
   this.cars.push(o)
  }
  this.walkers=Array.from({length:40},(_,i)=>actor(makePerson('civilian',i),0,0,0,'civilian'))
  this.rivals=[[-144,-84],[-151,-73],[-139,-75]].map(([x,z],i)=>actor(makePerson('rival',i),x,z,PI/2,'rival'))
  this.rand=r
  this.reset()
 }
 reset(){
  this.keys.clear();this.fx.reset();this.skyway.reset();this.rand=rng(308)
  this.player=this.hero
  for(let o of [this.hero,...this.parked,...this.rivals,...this.cars,...this.cops,this.chopper]){
   o.p.copy(o.init);o.root.rotation.set(0,o.base,0);o.root.visible=true;o.speed=0;o.a=o.base;o.side=0;o.door=0;o.slow=0
   o.model.setBeam?.(false);o.model.setDoor?.(0)
  }
  for(let i=0;i<this.walkers.length;i++)this.spawnWalker(this.walkers[i],true,i)
  for(let r of this.rivals){r.life=3;r.wait=.8;r.root.visible=false}
  for(let p of this.cops)p.active=p.root.visible=false
  this.chopper.root.visible=false
  Object.assign(this,{state:'play',time:0,hp:100,boost:1,stars:0,heatTime:0,immortal:0,stage:0,free:false,tracked:null,elapsed:0,finishTime:0,
    flight:0,vy:0,shake:0,red:0,combo:0,jump:0,gun:0,cool:0,aimTime:0,hit:0,cameraYaw:-.185,tilt:.068,camBack:0,
    crash:0,sw:0,locationTime:0,msg:'',msgTime:0,moved:false,orbit:0,clearTime:0,flash:0,steer:0,fired:0,autoLook:0})
  this.cam.fov=51;this.focus(1,true)
 }
 get mirror(){return this.stars>0&&this.driving&&!this.air&&!this.keys.has('KeyB')}
 get driving(){return this.player!==this.hero}
 get air(){return this.player.kind==='heli'}
 get p(){return this.player.p}
 get goal(){if(this.air)return this.tracked||this.skyway.goal;return this.tracked||(this.free?null:this.stage===0?this.sport.p:points[this.stage])}
 get target(){return this.stage===5&&!this.free?this.rivals.filter(o=>o.life>0).sort((a,b)=>dist(a.p,this.p)-dist(b.p,this.p))[0]:null}
 get nearest(){return this.parked.reduce((a,o)=>dist(o.p,this.p)<(a?dist(a.p,this.p):o.kind==='heli'?5.5:4.4)?o:a,null)}
 get district(){const {x,z}=this.p;return x<-264?'棕榈海岸':z<-210?'北屿湾':x>180?'东港区':z>155?'南城旧街':x<-90?'日落广场':'云顶中心'}
 toast(s,t=2){this.msg=s;this.msgTime=t}
 check(i,txt){
  this.stage=i;this.tracked=null;this.flash=.24
  this.toast(txt,2.2);this.audio.event(i===7?'win':'checkpoint')
 }
 key(code){
  if(code==='KeyN'){this.muted=!this.muted;this.audio.set(!this.muted);this.toast(this.muted?'声音已关闭':'声音已开启');return}
  if(this.state==='fail'){if(code==='KeyR'||code==='Enter')this.reset();return}
  if(code==='Escape'||code==='KeyP'||code==='KeyM'||code==='Tab'){
   let map=code==='KeyM'||code==='Tab'
   this.state=this.state==='play'?(map?'map':'pause'):map&&this.state==='pause'?'map':'play';this.keys.clear();return
  }
  if(this.state==='pause'&&['KeyG','KeyR','KeyV'].includes(code))this.state='play'
  if(this.state!=='play')return
  this.moved=true
  if(code==='KeyF')this.enter()
  if(code==='KeyG'){
   if(this.stage>=7){this.reset();return}
   this.free=!this.free;this.tracked=null
   this.toast(this.free?'自由漫游　·　按 G 继续委托':'已继续委托　·　落日急件')
   if(this.free){this.stars=0;this.heatTime=0}
   else if(this.stage===0&&this.driving&&!this.air)this.check(1,'驶入金色标记，取走急件')
   else if(this.stage>1&&this.stage<5)this.alert(2)
  }
  if(code==='KeyH'&&this.driving)this.audio.event('horn')
  if(code==='KeyV'){this.view=(this.view+1)%2;this.toast(this.view?'远景跟随':'近景跟随',1)}
  if(code==='Space'&&!this.driving&&this.jump<=.001){this.vy=5.7;this.audio.event('jump')}
  if(code==='KeyR')this.recover()
  if(code==='KeyJ'||code==='Mouse0')this.fire()
 }
 enter(){
  const p=this.player
  if(!this.driving){
   const v=this.nearest
   if(!v)return this.toast('靠近小地图上的车辆或直升机')
   this.hero.root.visible=false;this.player=v;v.door=.48
   this.vy=this.jump=this.orbit=0;this.tilt=v.kind==='heli'?.14:.12;this.steer=0
   if(this.air){this.tracked=null;this.toast('空格升空　·　C 降落　·　W 向前',3)}
   else if(!this.free&&this.stage===0){this.check(1,'沿海岸大道向北，取走急件');this.elapsed=0}
  }else{
   if(this.air&&p.p.y>height(p.p.x,p.p.z)+1.83)return this.toast('按住 C 降到地面，再按 F 离开')
   if(abs(p.speed)>5)return this.toast('按住空格刹停后下车')
   p.speed=0;p.side=0;p.door=.55
   const v=this.hero
   v.p.copy(p.p).addScaledVector(right(p.a),this.air?2.65:-1.78)
   if(inside(v.p.x,v.p.z,.45)||abs(v.p.x)>354||abs(v.p.z)>354)v.p.copy(p.p).addScaledVector(right(p.a),this.air?-2.65:1.78)
   v.p.y=height(v.p.x,v.p.z);v.a=p.a;v.root.visible=true;v.speed=0;this.player=v;this.tilt=.1;this.orbit=0;this.gun=0
   if(this.target){this.cameraYaw=yaw(v.p,this.target.p);this.autoLook=1.4;this.toast('按住 J 或鼠标左键反击',2.5)}
  }
  this.audio.event('door');this.focus(.05,true)
 }
 recover(){
  const p=this.player
  if(this.air){p.p.copy(p.init);p.a=0}
  else{
   if(abs(road(p.p.x)-p.p.x)<abs(road(p.p.z)-p.p.z))p.p.x=road(p.p.x)+6.8
   else p.p.z=road(p.p.z)+6.8
   p.p.x=clamp(p.p.x,-328,328);p.p.z=clamp(p.p.z,-328,328);p.p.y=0
   p.a=Math.round(p.a/(PI/2))*PI/2
  }
  p.speed=p.side=0;this.orbit=this.vy=this.jump=0;this.cameraYaw=p.a;this.focus(0,true)
  p.root.rotation.y=p.a;this.toast('已返回安全位置')
 }
 alert(n){
  this.stars=max(this.stars,n);this.heatTime=15;this.clearTime=0
 }
 harm(n){
  if(this.immortal>0||this.state!=='play')return
  this.red=.32;this.immortal=.58;this.hp=max(0,this.hp-n);this.shake=max(this.shake,.18)
  this.audio.event('hit')
  if(this.hp===0){this.state='fail';this.keys.clear();this.audio.event('fail')}
 }
 fire(){
  if(this.driving||this.cool>0)return
  this.cool=.16;this.gun=.63;this.shake=.10;this.fired++
  this.audio.event('fire')
  const a=this.p.clone();a.y+=1.34
  const f=forward(this.cameraYaw),b=a.clone().addScaledVector(f,48)
  b.y=max(.1,b.y-Math.tan(this.tilt-.085)*48)
  let aim=null,best=.68,prop=null,k=49
  for(let o of this.rivals){
   if(!o.root.visible||o.life<=0)continue
   let e=abs(angle(yaw(this.p,o.p)-this.cameraYaw))
   if(e<best&&dist(this.p,o.p)<46&&clearLine(a,o.p)){aim=o;best=e}
  }
  if(aim){
   b.copy(aim.p);b.y+=1.19;aim.life--;this.hit=.14;this.hero.a=yaw(this.p,b);this.autoLook=.36
   this.fx.burst(b,3,1.7,[0xff6822,0xffd084])
   if(aim.life===0)aim.root.visible=false
  }else{
   for(let o of this.fx.objects){
    if(o.gone)continue
    const d=dist(o,this.p)
    if(d<k&&abs(angle(yaw(a,o)-this.cameraYaw))*d<o.radius+.54&&clearLine(a,o)){k=d;prop=o}
   }
   if(prop){this.fx.smash(prop);b.set(prop.x,prop.y+.4,prop.z);this.audio.event('break')}
   else for(let i=1;i<48;i++)if(inside(a.x+f.x*i,a.z+f.z*i)){b.copy(a).addScaledVector(f,i);this.fx.burst(b,3,1);break}
  }
  this.fx.trace(a.addScaledVector(f,.78),b)
  if((this.stage!==5&&this.stage!==6)||this.free)this.alert(this.fired>5?2:1)
 }
 move(p,dx,dz,r){
  let hit=false
  let x=clamp(p.p.x+dx,-354.9,348),z=clamp(p.p.z+dz,-349,349)
  if(inside(x,p.p.z,r)||abs(p.p.x+dx-x)>.0001)hit=true
  else p.p.x=x
  if(inside(p.p.x,z,r)||abs(p.p.z+dz-z)>.0001)hit=true
  else p.p.z=z
  return hit
 }
 drive(dt,throttle,steer,sprint){
  const p=this.player,brake=this.keys.has('Space')
  const v=p.speed,k=p.kind==='sport'?1:p.kind==='van'?.65:.8
  this.steer=ease(this.steer,steer,9,dt)
  const accel=throttle>0&&this.boost>.012&&sprint&&!brake
  this.boost=clamp(this.boost+(accel?-.32:.115)*dt,0,1)
  if(brake)p.speed=Math.sign(v)*max(0,abs(v)-dt*26)
  else if(throttle!==0){
   let power=throttle*v<0?23:throttle<0?8:accel?23:13.7
   p.speed+=dt*throttle*power*k
   p.speed*=Math.exp(-(.063+.006*abs(v))*dt)
  }else p.speed=Math.sign(v)*max(0,abs(v)*Math.exp(-dt*.19)-1.2*dt)
  // Gradual assists for the single sharp turn and drop-off on the introductory job.
  if(!this.free&&!sprint&&v>0){
   let d=null,limit=10
   if(this.stage===3&&cos(p.a)>.7&&p.p.z>-88)d=p.p.z+71
   if(this.stage===4&&sin(p.a)<-.6&&p.p.x<-150){d=-165-p.p.x;limit=6}
   if(this.stage===5&&dist(p.p,points[5])<18){d=0;limit=4}
   if(d!==null&&v>Math.sqrt(limit*limit+max(d,0)*29))p.speed=max(limit,v-21*dt)
  }
  p.speed=clamp(p.speed,-10,52)
  p.a+=this.steer*dt*Math.sign(v)*min(1,abs(v)*.17)*(2.44/(1+abs(v)*.031))*(brake?1.42:1)
  if(!steer&&abs(this.steer)<.26&&abs(v)>3){
   let snap=Math.round(p.a/(PI/2))*PI/2
   if(abs(snap-p.a)<.23)p.a=turn(p.a,snap,5,dt)
  }
  p.side=ease(p.side,this.steer*v*(brake?.48:.125),brake?3:6.4,dt)
  const vel=forward(p.a).multiplyScalar(p.speed).addScaledVector(right(p.a),p.side)
  if(this.move(p,vel.x*dt,vel.z*dt,1.68)){
   if(abs(v)>7&&this.crash<=0){this.shake=.38;this.crash=.48;this.harm(abs(v)>20?10:4);this.fx.burst(this.p.clone().addScaledVector(forward(p.a),2),6,3)}
   p.speed*=-.26;p.side=0
  }
  p.p.y=ease(p.p.y,height(p.p.x,p.p.z),20,dt)
  p.root.rotation.set(0,p.a,-this.steer*min(.043,abs(v)*.0016),'YXZ')
  for(let o of this.fx.objects){
   if(o.gone||abs(o.x-p.p.x)>3||abs(o.z-p.p.z)>3)continue
   let dx=o.x-p.p.x,dz=o.z-p.p.z
   if(abs(cos(p.a)*dx-sin(p.a)*dz)<1+o.radius&&abs(sin(p.a)*dx+cos(p.a)*dz)<2.08+o.radius){
    this.fx.smash(o,vel.x,vel.z);p.speed*=.965;this.shake=.17;this.audio.event('break')
    if(this.fx.broken%4===0)this.alert(2)
   }
  }
 }
 fly(dt,throttle,steer,sprint){
   const p=this.player
   p.a+=steer*dt*1.14;p.speed=ease(p.speed,throttle*(sprint?43:27),1.6,dt)
   const lift=Number(this.keys.has('Space'))-Number(this.keys.has('KeyC'))
   const n=p.p.clone().addScaledVector(forward(p.a),dt*p.speed)
   n.x=clamp(n.x,-351,346);n.z=clamp(n.z,-348,348)
   const top=roof(n.x,n.z)
   if(n.y<top+2.5&&top>0){
     this.toast('前方有建筑　·　按空格升高',.6);p.speed=0
   }else if(n.y>2.1)p.p.copy(n)
   else if(throttle)this.toast('按住空格升空',.45)
   const floor=roof(p.p.x,p.p.z)
   const minH=floor>0?floor+2.7:height(p.p.x,p.p.z)+1.51
   p.p.y=clamp(p.p.y+lift*dt*16,minH,226)
   if(p.p.y<=minH+.02)p.speed=0
   p.root.rotation.set(-p.speed*.004,p.a,steer*.13,'YXZ')
 }
 walk(dt,throttle,steer,sprint){
  const h=this.hero
  let d=forward(this.cameraYaw).multiplyScalar(throttle).addScaledVector(right(this.cameraYaw),-steer)
  h.speed=ease(h.speed,d.lengthSq()?(sprint?7.3:3.35):0,14,dt)
  if(d.lengthSq())h.a=turn(h.a,atan2(-d.x,-d.z),16,dt)
  if(this.gun>0)h.a=turn(h.a,this.cameraYaw,18,dt)
  this.vy-=15.8*dt;this.jump=max(0,this.jump+this.vy*dt)
  if(this.jump===0)this.vy=0
  if(d.lengthSq()){
    d.normalize().multiplyScalar(h.speed*dt)
    this.move(h,d.x,d.z,.38)
    for(const v of this.parked){
     if(v.p.y>2||dist(v.p,h.p)>3)continue
     const q=h.p.clone().sub(v.p).applyAxisAngle(V(0,1,0),-v.a)
     const w=v.kind==='heli'?1.61:1.21,z=v.kind==='heli'?2.7:2.42
     if(abs(q.x)<w&&abs(q.z)<z){
      if(w-abs(q.x)<z-abs(q.z))q.x=Math.sign(q.x||1)*w
      else q.z=Math.sign(q.z||1)*z
      h.p.copy(v.p).add(q.applyAxisAngle(V(0,1,0),v.a))
     }
    }
  }
  h.p.y=height(h.p.x,h.p.z)+this.jump;h.root.rotation.y=h.a
  h.model.update(dt,h.speed,this.gun>0,this.jump)
 }

 spawnWalker(o,first=false,index=0){
  const r=this.rand
  let a=r()*TAU,l=first?20+r()*72:63+r()*44
  let x=clamp(this.p.x+sin(a)*l,-330,330),z=clamp(this.p.z+cos(a)*l,-330,330)
  o.axis=r()>.53;o.s=r()<.5?1:-1
  let near=o.axis?road(z):road(x)
  let lane=near+(r()>.5?1:-1)*(12.54+r()*1.33)
  let shift=road(o.axis?x:z)+(r()>.5?1:-1)*40
  if(abs(shift)>300)shift=clamp(shift,-280,280)
  if(first&&index<8){lane=(index<5?-306.6:-333)-r()*.35;shift=200;o.axis=false}
  let t=shift+r()*50-25
  o.p.set(o.axis?t:lane,.14,o.axis?lane:t)
  o.mid=shift;o.cruise=1.05+r()*.68
 }
 population(dt){
  const high=this.air&&this.p.y>72
  for(let o of this.walkers){
   let d=dist(o.p,this.p)
   if(d>115){this.spawnWalker(o);d=dist(o.p,this.p)}
   o.root.visible=d<86&&!high
   if(!o.root.visible)continue
   const coord=o.axis?'x':'z'
   const close=d<5.1&&(this.gun>0||this.driving)
   if(close)o.s=o.p[coord]>this.p[coord]?1:-1
   if(abs(o.p[coord]-o.mid)>26)o.s=o.p[coord]>o.mid?-1:1
   let v=close?4.6:o.cruise
   o.p[coord]+=o.s*dt*v
   o.root.rotation.y=turn(o.root.rotation.y,o.axis?-o.s*PI/2:o.s>0?PI:0,10,dt)
   o.model.update(dt,v,false)
  }
  for(let o of this.cars){
   const coord=o.axis?'x':'z',p=o.p
   let d=dist(p,this.p)
   o.root.visible=d<(high?320:176)
   const ahead=(this.p[coord]-p[coord])*o.s
   const avoid=this.p.y<2&&ahead>0&&ahead<10&&abs(this.p[o.axis?'z':'x']-p[o.axis?'z':'x'])<2.3
   let interval=((this.time+Math.floor((p[coord]+40)/80)*.6)%14)<7
   let atLight=o.s*(road(p[coord])-p[coord])
   o.slow-=dt
   const braking=avoid||o.slow>0||(interval===o.axis&&atLight>14.3&&atLight<21)
   o.speed=ease(o.speed,braking?0:o.cruise,braking?6:2,dt)
   p[coord]+=o.s*dt*o.speed
   if(abs(p[coord])>339)p[coord]=-338*o.s
   if(o.root.visible){
    if(d<3.3&&this.driving&&!this.air&&o.slow<=0&&abs(this.player.speed)>5&&this.crash<=0){
     o.slow=.96;this.shake=.27;this.crash=.92;this.player.speed*=.55;this.audio.event('hit')
     this.fx.burst(this.p.clone().lerp(p,.45),4,2.8);this.alert(1)
    }
    o.model.update(dt,o.speed,0,braking,this.time)
   }
  }
 }
 pursuit(dt){
  const onJob=!this.free&&this.stage>=2&&this.stage<5
  if(!onJob){
   this.heatTime-=dt
   if(this.heatTime<=0)this.stars=0
  }else this.stars=max(this.stars,this.stage===2?2:3)
  let i=0
  for(let o of this.cops){
   let idx=i++,d=dist(o.p,this.p)
   if(idx>=this.stars){o.active=o.root.visible=false;continue}
   const target=this.p
   if(!o.active||d>129){
    let a=Math.round(this.player.a/(PI/2))*PI/2
    const offset=idx===0?13:idx===1?22:32
    o.p.copy(target).addScaledVector(forward(a),-offset).addScaledVector(right(a),idx%2?2:-3.6)
    if(abs(sin(a))>.5)o.p.z=road(target.z)+idx*3-3
    else o.p.x=road(target.x)+idx*3-3
    o.p.y=0;o.p.x=clamp(o.p.x,-332,332);o.p.z=clamp(o.p.z,-332,332)
    o.active=o.root.visible=true;o.speed=abs(this.player.speed)*.9;o.a=a;d=dist(o.p,target)
   }
   let next=target
   if(!clearLine(o.p,target)){
    const path=route(o.p,target)
    next=path.slice(1).find(p=>dist(o.p,p)>7)||target
   }
   const desired=yaw(o.p,next)
   let u=clamp(angle(desired-o.a),-1,1)
   o.a=turn(o.a,desired,3.25,dt)
   const speed=(d<4?0:min(44,abs(this.player.speed)*.88+min(22,d*.68)))*(1-.46*abs(u))
   o.speed=ease(o.speed,speed,2.2,dt)
   const vel=forward(o.a).multiplyScalar(o.speed)
   if(this.move(o,vel.x*dt,vel.z*dt,1.35))o.speed*=.15
   for(let j=0;j<idx;j++){
    let q=this.cops[j].p,l=dist(o.p,q)
    if(l<4&&l>.01)this.move(o,(o.p.x-q.x)*dt*3,(o.p.z-q.z)*dt*3,1.35)
   }
   if(d<4.55&&this.p.y<1.8){
    o.speed*=.82
    if(this.time>this.sw&&this.stage!==5){
     this.harm(this.driving?4:5);this.sw=this.time+1.3
    }
    const dd=dist(o.p,target),separation=this.driving?4.43:2.12
    if(dd<separation&&dd>.001)this.move(o,(o.p.x-target.x)*(separation/dd-1),(o.p.z-target.z)*(separation/dd-1),1.35)
   }
   o.root.rotation.y=o.a;o.model.update(dt,o.speed,u,false,this.time)
  }
  const h=this.chopper
  const was=h.root.visible
  h.root.visible=this.stars>=2
  if(h.root.visible){
   const a=this.player.a+sin(this.time*.43)*.32
   let dest=this.p.clone().addScaledVector(right(a),-11).addScaledVector(forward(a),38)
   dest.y=max(this.p.y+9.6+sin(this.time*1.7)*1.15,roof(dest.x,dest.z)+6)
   if(!was||dist(h.p,this.p)>120)h.p.copy(dest)
   h.p.lerp(dest,1-Math.exp(-3.6*dt))
   h.p.y=max(h.p.y,roof(h.p.x,h.p.z)+4.2)
   h.root.rotation.set(-.064,turn(h.root.rotation.y,yaw(h.p,this.p),3,dt),sin(this.time)*.09,'YXZ')
   h.model.setBeam(true);h.model.aimAt(this.p.x,.042,this.p.z)
   h.model.update(dt,0,0,false,this.time)
  }
 }
 mission(dt){
  const p=this.p
  if(this.tracked&&dist(this.tracked,p)<5){this.tracked=null;this.toast('已到达标记位置')}
  const job=!this.free&&this.stage<7
  if(job&&this.stage>0&&!this.air)this.elapsed+=dt
  if(job&&this.driving&&!this.air){
   if(this.stage===1&&dist(points[1],p)<14){
    this.check(2,'急件已取　·　冲过前方路障');this.alert(2)
   }
   if(this.stage===2&&(this.fx.main>0||dist(points[2],p)<13&&p.z<-.6)){
    this.check(3,'将自动减速　·　按 D 右转');this.alert(3)
   }
   if(this.stage===3&&dist(points[3],p)<12)this.check(4,'右转　·　沿日落大道向东行驶')
   if(this.stage===4&&dist(points[4],p)<15){
    this.check(5,'刹停后下车，清除三名拦截者');this.stars=0;this.heatTime=0
   }
   if(this.stage===6&&dist(points[6],p)<13){
    this.check(7,'委托完成　·　现在可以自由探索',4);this.stars=0;this.heatTime=0;this.finishTime=this.elapsed
    try{
     const best=Number(localStorage.getItem('sunline.time'))||Infinity
     if(best>this.finishTime)localStorage.setItem('sunline.time',String(this.finishTime))
     this.best=min(best,this.finishTime)
    }catch{this.best=this.finishTime}
   }
  }
  for(let o of this.rivals){
   o.root.visible=job&&this.stage===5&&o.life>0
   if(!o.root.visible)continue
   const d=dist(o.p,p)
   o.p.x=o.init.x+sin(this.time*1.55+o.init.x)*1.24
   o.p.z=o.init.z+sin(this.time*1.28+o.init.z)*1.6
   o.root.rotation.y=yaw(o.p,p)
   let active=d<33&&!this.driving&&clearLine(o.p,p)
   o.model.update(dt,1.16,active)
   if(active){
    o.wait-=dt
    if(o.wait<=0){
     o.wait=1.35+this.rand()*.92
     const a=o.p.clone(),b=p.clone();a.y+=1.32;b.y+=1.16
     this.fx.trace(a,b,true,.128);this.audio.event('fire')
     if(this.rand()<.62)this.harm(5)
    }
   }
  }
  if(job&&this.stage===5&&!this.target){
   this.check(6,'道路已清空　·　重新上车交付急件');this.hp=min(100,this.hp+34)
  }
 }
 update(dt){
  if(this.state!=='play')return
  this.time+=dt
  for(const key of ['immortal','msgTime','gun','hit','crash','autoLook','aimTime','cool','red','orbit','flash'])this[key]=max(0,this[key]-dt)
  this.shake*=Math.exp(-6*dt)
  const has=(...k)=>k.some(v=>this.keys.has(v))
  const w=Number(has('KeyW','ArrowUp'))-Number(has('KeyS','ArrowDown'))
  const a=Number(has('KeyA','ArrowLeft'))-Number(has('KeyD','ArrowRight'))
  const sprint=has('ShiftLeft','ShiftRight')
  if(has('KeyQ','KeyE')){
    this.cameraYaw+=(has('KeyQ')?1:-1)*dt*2.38;this.orbit=1.63
  }
  if(this.air)this.fly(dt,w,a,sprint)
  else if(this.driving)this.drive(dt,w,a,sprint)
  else this.walk(dt,w,a,sprint)
  for(let o of this.parked){
   o.door=max(0,o.door-dt)
   o.model.setDoor?.(o.door>.23?1:0)
   o.model.update(dt,o.speed,o===this.player?this.steer:0,o===this.player&&(has('Space')||w<0),this.time,o===this.player?1:0)
  }
  this.mission(dt)
  if(has('KeyJ','Mouse0'))this.fire()
  this.population(dt);this.pursuit(dt)
  if(this.immortal<=0&&this.stars===0&&!this.target)this.hp=min(100,this.hp+dt*1.65)
  this.skyway.update(this,dt)
  this.fx.update(dt,!this.air&&this.goal&&this.goal!==this.sport.p&&(!this.target||this.tracked)?this.goal:null)
 }
 focus(dt,cut=false){
  const cam=this.cam,p=this.player,d=this.driving,air=this.air,v=abs(p.speed)
  if(d&&this.orbit<=0){
   this.cameraYaw=turn(this.cameraYaw,p.a+(this.keys.has('KeyB')?PI:0),this.keys.has('KeyB')?14:6.4,dt)
   this.tilt=ease(this.tilt,air?.155:.145,3.2,dt)
  }
  if(!d&&this.target&&this.orbit===0&&dist(this.p,this.target.p)<37&&(this.autoLook>0||this.gun>0)){
    this.cameraYaw=turn(this.cameraYaw,yaw(this.p,this.target.p),9,dt)
  }
  const fov=air?59:d?53+min(v*.23,11):this.gun>0?46:51
  cam.fov=cut?fov:ease(cam.fov,fov,8,dt);cam.updateProjectionMatrix()
  let dir=forward(this.cameraYaw),side=right(this.cameraYaw)
  let follow=air?16:d?5.95+v*.029:3.64
  if(this.view)follow*=1.44
  let shoulder=d?0:.65
  let center=this.p.clone();center.y+=air?1.68:d?1.54:this.gun>0?1.39:1.44
  if(this.view)center.y+=d?.83:.17
  const desired=center.clone().addScaledVector(dir,-follow*cos(this.tilt)).addScaledVector(side,shoulder)
  desired.y=max(.33,center.y+sin(this.tilt)*follow)
  let diff=desired.clone().sub(center),length=diff.length()
  for(let i=.2;i<length;i+=.2){
   const test=center.clone().addScaledVector(diff,i/length)
   if(inside(test.x,test.z,.4)&&(!air||roofAt(test.x,test.z)+.55>test.y)){length=max(.45,i-.22);break}
  }
  this.camBack=cut||this.camBack>length?length:ease(this.camBack,length,12,dt)
  cam.position.copy(center).addScaledVector(diff.normalize(),this.camBack)
  const look=dir.clone().multiplyScalar(cos(this.tilt));look.y=-sin(this.tilt)
  cam.lookAt(cam.position.clone().add(look))
  cam.rotateZ((d?-this.steer*min(.019,v*.0008):0)+this.shake*(Math.random()-.5)*.059)
  cam.rotateX(this.shake*(Math.random()-.5)*.078)
  cam.updateMatrixWorld()
 }
}
