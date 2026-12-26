(()=>{
const {W,H,TAU,clamp,rand,dist,bearing,delta,ships,world,road,level}=Raid
// Health, travel speed, range, reload, projectile speed, hit, radius
const types={
 tank:[93,37,225,2.5,139,12,14], flak:[66,0,275,1.9,165,8,13],
 sam:[72,18,339,3.6,105,15,15], drone:[38,89,180,1.6,187,6,10],
 jet:[78,148,260,1.9,200,9,15], boat:[119,27,349,2.7,154,10,18],
 boss:[1120,43,305,1.33,152,12,36]
}
const inside=(o,b,d=0)=>Math.abs(o.x-b.x)<b.w/2+d&&Math.abs(o.y-b.y)<b.h/2+d
class Battle {
 constructor(map,crew){
  this.map=map; this.land=world(map);this.r=rand(195+map)
  this.players=[]; this.enemies=[];this.shots=[];this.fx=[];this.drops=[];this.zones=[];this.inputs={}
  this.t=0;this.uid=0;this.end='';this.score=0;this.kills=0;this.stage=0
  this.boss=false;this.wave=11;this.combo=0;this.comboT=0;this.flash=''
  this.truck={x:190,y:this.road(190),hp:510,max:510,a:0}
  crew.forEach(p=>this.addPilot(p))
  this.scale=1+(crew.length-1)*.76
  for(let b of this.land.build)if(b.kind==='radar')b.max=b.hp=Math.round(b.hp*this.scale)
  for(let i=0;i<3;i++){
   const x=this.land.stops[i],side=i===1?1:-1
   let group=['tank','flak','tank','sam',...(i||map?['drone','flak']:[]),...(map===2?['jet']:map===1?['tank']:[])]
   if(i===0)group.unshift('drone')
   group.forEach((k,j)=>{
    const u=x+[-180,-107,97,149,225,-220,50,11,209][j]
    this.spawn(k,u,this.road(u)+side*[28,-66,73,-79,33,139,-156,0,48][j])
   })
  }
  for(let b of [620,1480,2340]){
   let y=18
   while(level(b,y,this.land.m)<-35)y+=12
   if(y<580)this.spawn('boat',b,y)
  }
  this.spawn('flak',474,this.road(474)-90)
  this.spawn('tank',495,this.road(495)+20)
  for(let i=1;i<crew.length;i++)for(const x of this.land.stops){
   const u=x+60*i-138
   this.spawn(i===1?'sam':i===2?'jet':'tank',u,this.road(u)+(-1)**i*124)
  }
  this.say('掩护车队，摧毁沿途雷达')
 }
 road(x){return road(x,this.land.m)}
 say(msg){this.flash=msg;this.until=this.t+3.2}
 event(k,o,n=1){
  const h=o.h??(o.ship!==undefined?58:o.air?52:o.kind==='boss'?25:8)
  this.fx.push({id:++this.uid,k,x:o.x,y:o.y,n,t:this.t,h,unit:k==='boom'?o.kind:undefined,a:o.a})
 }
 addPilot(info){
  let id=info.id, i=this.players.length,p={id,name:info.name,ship:info.ship,kills:0,slot:info.slot??i,points:0,up:[0,0,0]}
  this.players.push(p);this.inputs[id]={};this.revive(p)
  p.x+=48*(i%2);p.y+=(i>1?90:0)+(i%2?34:0)
 }
 revive(p){
  let s=ships[p.ship]
  Object.assign(p,{hp:s.hp,max:s.hp,x:this.truck.x+33,y:this.truck.y-48,a:0,vx:0,vy:0,gun:0,alt:0,boost:0,inv:3,dead:0,burst:0,sup:p.sup||0,ping:0})
 }
 spawn(kind,x,y){
  const [hp,,,,,,rad]=types[kind],air=['jet','drone'].includes(kind)
  if(!air&&kind!=='boat'){
   if(level(x,y,this.land.m)<0||this.land.build.some(b=>inside({x,y},b,rad)))y=this.road(x)
  }
  const max=Math.round(hp*(kind==='boss'?this.scale:1+(this.scale-1)*.53)*(1+this.map*.1))
  this.enemies.push({id:++this.uid,kind,x,y,rad,hp:max,max,a:Math.PI,cd:.6+this.r()*1.1,air,clock:this.r()*6})
 }
 shoot(o,a,speed,dmg,ttl,owner,kind='gun',extra={}){
  const altitude=owner?58+(o.boost>3.53?19:0):o.air?52:o.kind==='boss'?37:18
  const goal=owner?o.fireHeight:extra.lock?58:10
  const range=owner?o.fireRange:dist(o,this.players.find(p=>p.id===extra.lock)||this.truck)
  this.shots.push({x:o.x,y:o.y,id:++this.uid,a,speed,dmg,ttl,owner,kind,h:altitude,goal,slope:(goal-altitude)/Math.max(24,range),...extra})
 }
 hurtEnemy(e,dmg,owner){
  if(e.hp<=0)return
  e.hp-=dmg;e.hit=this.t
  if(e.hp>0)return
  const boss=e.kind==='boss',player=this.players.find(p=>p.id===owner)
  this.event('boom',e,boss?4:1.24)
  this.kills++; this.combo=this.comboT>0?Math.min(this.combo+1,9):1;this.comboT=3.8
  let points=(boss?1500:100)+25*(this.combo-1)
  this.score+=points
  if(player){player.kills++;player.points+=points;player.sup=Math.max(0,player.sup-.9)}
  this.event('points',e,points)
  if(this.kills%4===0||boss)this.drops.push({x:e.x,y:e.y,id:++this.uid,ttl:25})
  if(boss){this.boss='down';this.say('指挥车已摧毁，护送车队抵达终点')}
 }
 damage(b,dmg,owner){
  if(b.hp<=0)return
  b.hp=Math.max(0,b.hp-dmg);b.hit=this.t
  if(b.hp)return
  b.destroyed=this.t;this.event('boom',b,b.kind==='tree'?.43:b.kind==='oil'?2:1.2)
  if(b.kind==='oil'||b.kind==='refinery')this.blast(b,109,160,owner)
  if(b.kind==='radar'){this.score+=400;this.say('雷达离线   +400')}
 }
 blast(o,r,dmg,owner){
  for(let e of this.enemies){
   const d=Math.max(0,dist(e,o)-e.rad)
   if(d<r)this.hurtEnemy(e,dmg*(1-d/r*.66),owner)
  }
  for(let b of this.land.build){
   if(!b.hp)continue
   const d=Math.hypot(Math.max(0,Math.abs(o.x-b.x)-b.w/2),Math.max(0,Math.abs(o.y-b.y)-b.h/2))
   if(d<r)this.damage(b,Math.round(dmg*(1-d/r*.6)),owner)
  }
 }
 zone(k,o,owner,time,r,dmg=0){
  this.zones.push({id:++this.uid,k,x:clamp(o.x,0,W),y:clamp(o.y,0,H),owner,time,life:time,r,dmg})
 }
 pilot(p,dt){
  let v=this.inputs[p.id]||{},s=ships[p.ship]
  if(p.dead){p.dead=Math.max(0,p.dead-dt);if(!p.dead)this.revive(p);return}
  for(let k of ['gun','alt','boost','sup','inv','ping'])p[k]=Math.max(0,p[k]-dt)
  let x=v.x||0,y=v.y||0,l=Math.hypot(x,y),dir=l?Math.atan2(y,x):p.a
  let target=null,best=425
  for(const e of [...this.enemies,...this.land.build.slice(0,3)]){
   if(e.hp<=0)continue
   const d=dist(e,p);if(d<best){target=e;best=d}
  }
  const aim=v.manual?{x:p.x+v.ax,y:p.y+v.ay}:target||{x:p.x+Math.cos(dir)*221,y:p.y+Math.sin(dir)*221}
  const a=bearing(p,aim);p.aim=a
  p.fireRange=dist(p,aim)
  p.fireHeight=this.enemies.some(e=>e.air&&dist(e,aim)<27)?52:13
  if(v.mod>=1&&v.mod<=3&&p.up.reduce((a,b)=>a+b,0)<Math.min(2,this.stage)){
   p.up[v.mod-1]++
   if(v.mod===3){p.hp=Math.min(p.max,p.hp+95);p.sup=0;this.event('heal',p)}
  }
  if(v.dash&&!p.boost){
   p.boost=4;p.inv=Math.max(p.inv,.59)
   p.dx=Math.cos(l?dir:a);p.dy=Math.sin(l?dir:a)
   this.event('fly',p)
  }
  const dash=p.boost>3.68, cruise=!l&&p.ship!==1?(p.ship===0?36:58):0
  const velX=dash?p.dx*465:l?x*s.speed/Math.max(1,l):Math.cos(p.a)*cruise
  const velY=dash?p.dy*465:l?y*s.speed/Math.max(1,l):Math.sin(p.a)*cruise
  const f=Math.min(1,dt*(dash?25:s.inertia))
  p.vx+=(velX-p.vx)*f;p.vy+=(velY-p.vy)*f
  p.x=clamp(p.x+p.vx*dt,41,W-41);p.y=clamp(p.y+p.vy*dt,83,H-68)
  let facing=p.ship===1||!l||v.fire||v.alt?a:dir
  p.a+=clamp(delta(p.a,facing),-dt*8,dt*8)
  if(v.fire&&!p.gun){
   p.gun=s.rate/(1+p.up[0]*.32)
   const spread=(this.r()-.5)*.041
   this.shoot(p,a+spread,580,s.damage,.74,p.id,'gun',{fly:!!target?.air&&!v.manual})
   this.event('gun',p)
  }
  if(v.alt&&!p.alt){
   p.alt=s.cd*(1-p.up[1]*.21);this.event(p.ship===0?'release':'launch',p)
   const len=Math.min(365,dist(p,aim)),center={x:p.x+len*Math.cos(a),y:p.y+len*Math.sin(a)}
   if(p.ship===0)for(let i=-2;i<=2;i++)this.zone('bomb',{x:center.x+Math.cos(a)*i*39,y:center.y+Math.sin(a)*i*39},p.id,.4+(i+2)*.115,65,87)
   if(p.ship===1)for(let i=-3;i<=3;i++)this.shoot(p,a+i*.07,345,52,Math.max(.22,len/345)+.04,p.id,'rocket')
   if(p.ship===2){
    const near=this.enemies.filter(e=>e.hp>0&&dist(p,e)<490).sort((e,f)=>dist(aim,e)-dist(aim,f))
    for(let i=0;i<4;i++)this.shoot(p,a+(i-1.5)*.37,319,82,1.98,p.id,'homing',{lock:near[i%Math.min(near.length,3)]?.id})
   }
  }
  if(v.ping&&!p.ping){
   p.ping=2;this.zones=this.zones.filter(z=>z.k!=='ping'||z.owner!==p.id);this.zone('ping',aim,p.id,5,28)
  }
  if(!p.sup&&(v.strike||v.heal)){
   p.sup=21-p.up[2]*5
   if(v.heal){this.zone('heal',p,p.id,7,123);this.say(p.name+' 投放维修场')}
   else {
    this.say(p.name+' 呼叫重型空袭')
    this.zone('strike',aim,p.id,1.6,136,280)
   }
  }
  for(let d of this.drops)if(d.ttl>0&&dist(p,d)<32){
   d.ttl=0;p.hp=Math.min(p.max,p.hp+46);p.sup=Math.max(0,p.sup-4);this.event('heal',p)
  }
 }
 enemy(e,dt){
  let [,,range,delay,speed,dmg]=types[e.kind],move=types[e.kind][1]
  e.cd-=dt;e.clock+=dt
  if(e.kind==='boss'){
   e.special=(e.special??1.5)-dt
   if(e.special<=0){
    e.special=e.hp<e.max*.52?4.5:6.5
    if(this.map===0){
     for(let i of [-1,1])this.spawn('drone',e.x+28,e.y+i*48)
    }else if(this.map===1){
     for(let p of this.players)if(!p.dead)for(let i=-1;i<=1;i++)this.zone('danger',{x:p.x+85*i,y:p.y-28*i},0,1.8+i*.25,51,24)
    }else for(let p of this.players)if(!p.dead)for(let i of [-1,1])this.shoot(e,bearing(e,p)+.62*i,112,17,4.2,0,'sam',{lock:p.id})
   }
  }
  let trg=this.truck,d=dist(e,trg),boss=e.kind==='boss'
  for(let p of this.players)if(!p.dead&&dist(e,p)<d*(e.kind==='tank'?.82:1.26)){trg=p;d=dist(e,p)}
  if(d>530&&!e.reinforce&&!boss)return
  const a=bearing(e,trg),angry=boss&&e.hp<e.max*.52
  e.a+=clamp(delta(e.a,a),-dt*3.8,dt*3.8)
  if(e.kind==='jet')e.a+=Math.sin(e.clock*1.7)*dt*2
  let m=e.kind==='boat'?Math.cos(e.clock*.6):e.kind==='jet'?1:d>range*.74?1:boss||e.air?.62:0
  let dir=e.kind==='boat'?0:e.kind==='jet'?e.a:(boss||e.air)&&d<=range*.74?a+Math.PI/2:a
  const pos={x:clamp(e.x+Math.cos(dir)*m*move*dt,15,W-15),y:clamp(e.y+Math.sin(dir)*m*move*dt,15,H-15)}
  if(e.air||(e.kind==='boat'?level(pos.x,pos.y,this.land.m)<0:!this.land.build.some(b=>b.hp&&inside(pos,b,e.rad*.45)))){e.x=pos.x;e.y=pos.y}
  if(e.cd>0||d>range)return
  e.cd=delay*(angry?.69:1)*(1-this.map*.06)
  this.event(e.kind==='sam'?'launch':boss||e.kind==='tank'?'enemy':'flak',e)
  let n=boss?(angry?9:6):e.kind==='flak'||e.kind==='boat'?3:1
  for(let i=0;i<n;i++){
   let aa=a+(i-(n-1)/2)*(boss?.22:.145)
   this.shoot(e,aa,speed,dmg,3.35,0,e.kind==='sam'?'sam':'red',{lock:trg.id||0})
  }
  if(boss){this.zone('danger',trg,0,1.55,62,22)}
 }
 hit(p,dmg){
  if(p.inv||p.dead)return
  p.hp=Math.max(0,p.hp-dmg);p.hit=this.t;this.event('hit',p)
  if(!p.id)return
  p.inv=.43
  if(!p.hp){p.dead=5;this.event('boom',p,2)}
 }
 projectile(q,dt){
  q.ttl-=dt
  const dy=q.slope*dt*q.speed
  q.h=dy<0?Math.max(q.goal,q.h+dy):Math.min(q.goal,q.h+dy)
  if(q.kind==='homing'||q.kind==='sam'){
   let obj=q.owner?this.enemies.find(e=>e.id===q.lock):q.lock?this.players.find(p=>p.id===q.lock):this.truck
   if(obj){const v=(q.owner?7.2:1.28)*dt;q.a+=clamp(delta(q.a,bearing(q,obj)),-v,v)}
  }
  q.x+=Math.cos(q.a)*dt*q.speed;q.y+=Math.sin(q.a)*dt*q.speed
  if(q.owner){
   let direct=q.kind==='gun',e=this.enemies.find(e=>e.hp>0&&dist(e,q)<e.rad+5)
   let b=!e&&!q.fly&&q.kind!=='homing'&&this.land.build.find(b=>b.hp&&b.kind!=='tree'&&inside(q,b,1))
   if(direct){
    if(e)this.hurtEnemy(e,q.dmg,q.owner)
    else if(b)this.damage(b,q.dmg,q.owner)
    if(e||b){q.ttl=0;this.event('spark',q)}
   }else if(e||b||q.ttl<=0){q.ttl=0;this.event('boom',q,.87);this.blast(q,47,q.dmg,q.owner)}
  }else{
   for(let p of [...this.players,this.truck]){
    if(p.dead||dist(p,q)>(p.id?12:19))continue
    this.hit(p,q.dmg);q.ttl=0;this.event('spark',q);break
   }
   if(q.ttl>0&&q.kind!=='sam'){
    const cover=this.land.build.find(b=>b.hp&&['block','wall','hangar'].includes(b.kind)&&inside(q,b))
    if(cover){this.damage(cover,q.dmg,0);this.event('spark',q);q.ttl=0}
   }
  }
 }
 advance(dt){
  let t=this.truck,i=this.stage,x=this.land.stops[i]||2510
  if(i===3&&!this.boss){
   this.boss=true;this.spawn('boss',2480,this.road(2480));this.say(['指挥车出动 · 拦截无人机','指挥车出动 · 躲避炮击','指挥车出动 · 小心追踪弹'][this.map])
  }
  const stop=i===3?this.boss!=='down':this.land.build[i].hp>0
  if(t.x<x-(stop?140:0)){
   t.x+=dt*54/Math.hypot(1,this.road(t.x+1)-this.road(t.x));t.y=this.road(t.x)
   t.a=Math.atan2(this.road(t.x+6)-t.y,6)
  }else if(!stop){
   if(i===3){this.end='win';this.score+=Math.round(t.hp*3);return}
   this.stage++;t.hp=Math.min(t.max,t.hp+64);this.event('heal',t);this.say(this.stage<3?'车队已补给 · 可选择一项强化':'车队已补给 · 最后一战')
  }
  this.wave-=dt
  if(this.wave<=0){
   this.wave=13-this.map-(this.players.length-1)*1.56
   for(let i=0;i<Math.min(5,this.players.length+1);i++){
    let k=(i===0&&this.map||this.r()<.24)?'jet':'drone'
    if(this.players.length>=2&&i===1){
     const x=clamp(t.x+240,200,W-100)
     this.spawn(this.map===1?'tank':'sam',x,this.road(x)+52)
     continue
    }
    this.spawn(k,clamp(t.x+this.r()*480-180,30,W-40),t.y+(this.r()>.5?-1:1)*370)
    this.enemies.at(-1).reinforce=true
   }
  }
 }
 tick(dt){
  if(this.end)return
  this.t+=dt;this.comboT-=dt
  this.fx=this.fx.filter(e=>this.t-e.t<.32)
  this.advance(dt)
  for(let p of this.players)this.pilot(p,dt)
  for(let e of this.enemies)if(e.hp>0)this.enemy(e,dt)
  for(let q of this.shots)this.projectile(q,dt)
  for(let z of this.zones){
   z.time-=dt
   if(z.k==='heal'){
    for(let p of [...this.players,this.truck])if(!p.dead&&dist(p,z)<z.r)p.hp=Math.min(p.max,p.hp+dt*(p.id?17:23))
   }else if(z.k!=='ping'&&z.time<=0){
    this.event('boom',z,z.k==='strike'?3.35:1.3)
    if(z.owner)this.blast(z,z.r,z.dmg,z.owner)
    else for(let p of [...this.players,this.truck])if(dist(p,z)<z.r)this.hit(p,z.dmg)
   }
  }
  this.shots=this.shots.filter(q=>q.ttl>0);this.zones=this.zones.filter(z=>z.time>0)
  this.enemies=this.enemies.filter(e=>e.hp>0);this.drops=this.drops.filter(d=>(d.ttl-=dt)>0)
  if(this.truck.hp<=0)this.end='loss'
 }
 snapshot(){
  const {t,map,stage,boss,players,truck,enemies,shots,zones,drops,fx,score,kills,combo,comboT,end,flash,until}=this
  const damage=this.land.build.filter(b=>b.hp!==b.max||b.kind==='radar').map(b=>[b.id,b.hp,b.max,b.hit,b.destroyed])
  return {t,map,stage,boss,players,truck,enemies,shots,zones,drops,fx,score,kills,combo,comboT,end,flash,until,damage}
 }
}
Raid.Battle=Battle
})()
