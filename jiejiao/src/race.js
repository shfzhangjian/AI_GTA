import {clamp,mod,active,rng} from './track.js';
import {cities} from './cities.js';

export const cars=[
 // top speed, launch acceleration, lateral grip, mass, width, length
 ['trike','三蹦子','瓜摊老谢','漂移攒劲快，西瓜保熟，名次随缘。',30.8,12.8,1.16,0.84,1.52,3.45,'#21dad0'],
 ['micro','老头乐','王大爷','起步快，身段小，专钻早市的缝。',29.8,15.8,1.22,0.77,1.5,2.6,'#ffe54c'],
 ['sedan','运动轿车','阿飙','直线最快，过弯记得收一脚油。',34.2,10.8,1.01,1.15,1.87,4.52,'#ff4437'],
 ['medic','救护车','小何','按喇叭拉响警笛，震开身边的对手。',31.5,11.2,.96,1.32,2.08,5.1,'#73a7ff'],
 ['tow','拖板车','拖车老杨','块头大，碰撞占优，谁蹭谁吃亏。',32.6,9.7,.91,1.69,2.12,5.75,'#ff8f2d'],
 ['van','小面包','包师傅','加速带效果延长，送货从不迟到。',31.1,12.2,1.07,1.13,1.9,4.1,'#8ae580']
].map(([id,name,driver,tip,top,accel,grip,mass,width,len,color],i)=>({i,id,name,driver,tip,top,accel,grip,mass,width,len,color}));
export const fleet=[...cars,...cities.map(({id,special,color},index)=>{
 const [name,driver,tip,top,accel,grip,mass,width,len,height,engine]=special;
 return {id,i:6+index,name,driver,tip,top,accel,grip,mass,width,len,height,engine,color,local:true};
})];
export const garageFor=city=>[fleet[6+city.index],...cars];
export const items={
 soda:['喷射汽水','摇匀后加速冲刺','#ff8b26'],
 rind:['西瓜皮','车后连丢三块瓜皮','#87db40'],
 shoe:['追风拖鞋','自动追赶前车','#fc645c'],
 dance:['广场舞音箱','震晕周围对手','#ff7eae'],
 bubble:['泡泡雨衣','挡一次捣乱或碰撞','#34dcfc'],
 rush:['外卖催单','自动驾驶极速赶路','#ffd843'],
 spring:['弹簧板凳','腾空飞跃并提速','#bf92ff'],
 flour:['面粉快递','让前车减速糊窗','#fff3da']
};
export const prizes={...items,...Object.fromEntries(cities.map(c=>[c.id,[c.item[0],c.item[1],c.color]]))};
const approach=(a,b,t)=>a+(b-a)*(1-Math.exp(-t));
const cooldowns=['stun','shield','immune','flour','boost','rush','bump','roll','horn','slow','slip','wall','tea','glide','spark','iced','nap','trail','spice','anchor','flash'];
export class Race {
 constructor(sel=0,dir=1,laps=2,seed=Date.now(),track=active){
  this.track=track;this.city=track.city;
  const {L,features}=track;
  this.rand=rng(seed);this.dir=dir;this.laps=laps;this.time=0;this.goal=laps*L;
  const roster=garageFor(this.city).filter(c=>c.i!==sel);
  // Six grid places. Always include the host vehicle.
  roster.splice(1+this.city.index%5,1);
  this.entries=[fleet[sel],...roster].map((car,i)=>{
   const r={car,i,player:!i,d:0,x:0,v:0,vx:0,steer:0,y:0,vy:0,angle:0,air:0,
    lane:0,ai:0,item:null,charge:0,drift:false,useDelay:0,spin:0,hits:0,used:0,pickups:0,specials:0,beats:0,pulse:0,iceDrop:0,
    drifts:0,lap:1,lapAt:0,splits:[],finish:0,rank:1};
   for(const key of cooldowns)r[key]=0;
   r.d=[-19,-2,-4,-10.5,-12.5,-21][i];
   r.x=[-2.2,2.2,-2.2,2.2,-2.2,2.2][i];r.lane=r.x;
   r.pace=.925+this.rand()*.065;
   return r;
  });
  this.p=this.entries[0];this.order();this.events=[];this.traps=[];this.shots=[];
  this.slots=features.map(f=>({...f,d:mod(dir*f.d,L),x:f.x*dir,cool:0}));
  this.melons=[.251,.455,.464,.647,.947].map((f,i)=>({
   d:mod(dir*L*f,L),x:0,phase:this.rand()*6.28,speed:1.07+i*.091,cool:0
  }));
 }
 order(){
  this.sorted=[...this.entries].sort((a,b)=>a.finish||b.finish?(a.finish||1e6)-(b.finish||1e6):b.d-a.d);
  this.sorted.forEach((v,i)=>v.rank=i+1);
 }
 event(type,r,msg='',more={}){this.events.push({type,r,msg,...more})}
 boost(r,t,msg){
  r.boost=Math.max(t*(r.car.id==='gz'?1.21:1),r.boost);r.v=Math.max(r.v,r.car.top*.84);
  this.event('boost',r,msg);
 }
 ahead(r){
  return this.entries.filter(q=>q!==r&&!q.finish&&q.d>r.d).sort((a,b)=>a.d-b.d)[0];
 }
 collect(r,slot){
  let pool=r.rank===1?['rind','rind','bubble','dance','spring','soda']:r.rank<5?
   ['shoe','soda','rind','dance','bubble','spring','flour','shoe','soda','rush']:
   ['shoe','rush','soda','rush','spring','flour','dance','soda','rush'];
  pool=pool.filter(k=>k!==r.last);
  r.item=pool[Math.floor(this.rand()*pool.length)];
  if(slot&&(!r.pickups||slot.local||this.rand()<.12))r.item=this.city.id;
  if(r.car.id==='wh')this.boost(r,.58,'热面出锅！');
  r.last=r.item;r.pickups++;r.roll=.48;r.useDelay=.7+this.rand()*1.7;
  this.event('pickup',r);
 }
 hit(r,by,kind,force=1){
  if(r.finish||r.y>.75||r.rush>0||r.immune>0)return false;
  if(r.shield>0){
   r.shield=0;r.immune=1.2;this.event('shield',r,'挡住了！');return false;
  }
  if(kind==='sh'){r.flash=1.9;r.slow=2.2;r.v*=.51}
  else if(kind==='cd'){r.nap=3;r.slow=3;r.v*=.71}
  else if(kind==='wh'){r.anchor=2.75;r.slow=2.75;r.v*=.65}
  else if(kind==='hrb'){r.iced=2.45;r.slow=1.8;r.v*=.64;r.vx=(r.x<=0?1:-1)*8}
  else if(kind==='flour'){r.flour=2.45;r.v*=.6;r.slow=1.55}
  else{
   r.stun=(r.car.id==='hz'?.39:.72)*force;r.spin=r.stun;r.v*=1-.55*force;
   r.vx=(r.x>=by.x?1:-1)*5.4;r.drift=false;r.charge=0;
  }
  r.immune=2.35;r.boost=0;
  if(kind!=='melon')by.hits++;
  this.event('hit',r,kind==='melon'?'撞上'+this.city.prop+'了！':by.car.driver+'的'+prizes[kind][0],{by,kind});
  return true;
 }
 use(r=this.p){
  if(!r.item||r.roll>0||(r.stun>0&&r.item!=='hz')||r.finish)return;
  const k=r.item,front=this.ahead(r);
  r.item=null;r.used++;
  if(k===this.city.id){this.signature(r,k);return}
  if(k==='soda')this.boost(r,2.35,'汽水喷射！');
  if(k==='rind'){
   for(let j=-1;j<=1;j++)this.traps.push({d:r.d-r.car.len*.5-1.2-Math.abs(j)*1.3,x:clamp(r.x+j*1.65,-6.6,6.6),by:r,ttl:18});
   this.event('throw',r,'瓜皮三连！');
  }
  if(k==='bubble'){r.shield=9;this.event('shield',r,'套上雨衣！')}
  if(k==='dance'){
   this.event('horn',r,'全街开跳！',{wave:true});
   let n=0;
   for(const q of this.entries)if(q!==r&&Math.abs(this.track.distance(q.d,r.d))<23)n+=+this.hit(q,r,k,.85);
   if(!n) this.boost(r,1,'没人跳？自己冲！');
  }
  if(k==='spring'){this.jump(r,10.8);this.boost(r,1.65,'板凳起飞！')}
  if(k==='rush'){r.rush=3.45;r.immune=3.95;this.boost(r,3.75,'还有三秒超时！')}
  if(k==='shoe'||k==='flour'){
   if(!front){this.boost(r,1.6,'领跑奖励 · 冲刺！');return}
   this.shots.push({by:r,target:front,x:r.x,d:r.d,kind:k,ttl:9});
   this.event('throw',r,k==='shoe'?'拖鞋，追上去！':'面粉派送中！');
  }
 }
 signature(r,k){
  r.specials++;r.spark=1.5;
  const foes=this.entries.filter(o=>o!==r&&!o.finish);
  const ahead=foes.filter(o=>o.d>r.d).sort((a,b)=>a.d-b.d);
  const msg=this.city.item[2];
  this.event('power',r,msg,{kind:k});
  switch(k){
   case 'wh':
    if(ahead.length)this.hit(ahead[0],r,k);
    this.boost(r,ahead.length?2.75:1.7,'');
    break;
   case 'bj':
    this.jump(r,5);r.glide=3.6;r.immune=3.8;this.boost(r,3.6,'');break;
   case 'sh':
    for(const q of (ahead.length?ahead:foes.sort((a,b)=>b.d-a.d)).slice(0,3))this.hit(q,r,k);
    break;
   case 'cq':case 'xa':r.beats=3;r.pulse=0;this.tickSpecial(r,0);break;
   case 'cd':
    for(const q of foes)this.hit(q,r,k);
    this.boost(r,1.4,'');break;
   case 'gz':
    if(!ahead.length){this.boost(r,2.4,'');break}
    for(let j=0;j<3;j++)this.shots.push({kind:k,by:r,d:r.d-j*5,x:r.x+(j-1)*2,target:ahead[j%ahead.length],ttl:10});
    break;
   case 'hrb':r.trail=3;r.iceDrop=0;this.boost(r,1.45,'');break;
   case 'hz':
    for(const field of ['nap','iced','flash','anchor','slow','flour','stun'])r[field]=0;
    r.tea=7;r.immune=7;r.shield=7;this.boost(r,1.85,'');break;
   case 'sy':
    for(const x of [-4.6,0,4.6])this.shots.push({by:r,x,d:r.d+2,kind:k,ttl:4.8});
    this.boost(r,1.46,'');break;
  }
 }
 tickSpecial(r,dt){
  const k=this.city.id;
  if(r.beats>0&&(r.pulse-=dt)<=0){
   r.pulse=1.05;r.beats--;
   if(k==='xa'){this.boost(r,.93,'');r.v=Math.max(r.v,39)}
   else{
    this.boost(r,.52,'');
    for(const q of this.entries)if(q!==r&&Math.abs(this.track.distance(q.d,r.d))<28)this.hit(q,r,'cq',.86);
   }
   this.event('beat',r,'',{kind:k,wave:true});
  }
  if(r.trail>0&&(r.iceDrop-=dt)<=0){
   r.iceDrop=.145;
   this.traps.push({d:r.d-3,x:r.x,by:r,ice:true,ttl:4});
  }
 }
 jump(r,up){
  if(r.y>0)return;
  r.vy=up*(r.car.id==='sy'?1.17:1);r.y=.01;r.air=0;this.event('jump',r);
 }
 toot(){
  const r=this.p;if(r.horn>0||r.finish)return;
  const siren=r.car.id==='medic';r.horn=siren?5:.6;
  this.event(siren?'siren':'horn',r,siren?'借过一下！':'',{wave:siren});
  if(siren)for(const q of this.entries)if(q!==r&&!q.finish&&Math.abs(this.track.distance(q.d,r.d))<14&&q.shield<=0&&q.rush<=0){
   q.vx=q.x<r.x?-13:13;q.v*=.85;
  }
 }
 bot(r,dt){
  r.ai-=dt;r.useDelay-=dt;
  if(r.item&&r.useDelay<=0)this.use(r);
  if(r.ai<=0){
   r.ai=.55+this.rand()*.46;
   let target=clamp(this.track.frame(r.d+19,0,this.dir).curve*145,-4,4)+(this.rand()-.5)*3.3;
   let best=0;
   for(const f of this.slots){
    let g=this.track.distance(f.d,r.d);
    if(g<1||g>36||f.cool>0||(r.item&&f.kind==='box'))continue;
    let score=12-Math.abs(f.x-r.x)*1.8+(f.kind==='pad'?4:0);
    if(score>best){target=f.x;best=score}
   }
   for(const q of [...this.entries,...this.traps]){
    let g=this.track.distance(q.d,r.d);
    if(g<=0||g>14||Math.abs(target-q.x)>2.2)continue;
    target=q.x+(q.x>=0?-2.85:2.85);
   }
   r.lane=clamp(target,-5.6,5.6);
  }
 }
 drive(r,dt,input){
  const car=r.car,{L}=this.track;
  for(const key of cooldowns)r[key]=Math.max(0,r[key]-dt);
  if(!r.player)this.bot(r,dt);
  this.tickSpecial(r,dt);
  const curve=this.track.frame(r.d+2,0,this.dir).curve;
  const manual=r.player&&r.rush<=0;
  let steer=manual?input.steer:clamp(((r.player?0:r.lane)-r.x)*.42+curve*r.v*r.v*.031,-1,1);
  const gas=!manual||input.gas,brake=manual&&input.brake;
  if(r.stun>0)steer=0;
  r.steer=approach(r.steer,steer,dt*(car.id==='bj'?18:12));
  const turning=Math.abs(r.steer);
  const drift=manual&&input.drift&&r.stun===0&&r.v>11&&!brake&&(turning>.15||r.drift);
  if(drift&&!r.drift)this.event('skid',r);
  if(drift){
   if(r.y===0)r.charge=Math.min(1.65,r.charge+dt*(r.tea?2:1)*(car.id==='trike'?1.38:1)*(.22+turning+Math.min(.55,Math.abs(curve)*22)));
  }else{
   if(r.charge>.57&&r.stun===0&&!brake){
    this.boost(r,r.charge>1.3?1.65:.88,r.charge>1.3?'完美漂移！':'漂移加速！');r.drifts++;
   }
   r.charge=0;
  }
  r.drift=drift;
  let limit=car.top;
  if(!r.player)limit=(31.45+(car.top-31.5)*.35)*(r.pace+clamp((this.p.d-r.d)*.0014,-.072,.10))*clamp(1-Math.abs(curve)*2,.865,1);
  if(car.id==='sh'&&Math.abs(curve)<.004&&turning<.2)limit+=2.7;
  if(car.id==='cq'&&this.track.frame(r.d,0,this.dir).grade>.03)limit+=4.2;
  if(r.slow>0)limit*=r.nap?.66:.79;
  if(drift)limit*=.95;
  if(r.boost>0)limit=r.rush>0?48:car.top+10;
  const accel=car.accel*(1-.38*Math.min(1,r.v/limit))*(r.player?1:.87);
  if(brake){r.v=Math.max(0,r.v-22*dt);r.boost=0}
  else if(r.stun>0)r.v*=Math.exp(-dt*.56);
  else if(r.boost>0||gas)r.v+=clamp(limit-r.v,-dt*11,dt*(r.boost>0?26:accel));
  else r.v=Math.max(0,r.v-dt*6.1);
  const force=curve*Math.min(37,r.v)**2;
  const control=Math.min(1,r.v/12);
  let slide=r.steer*(drift?10.6:8.9)*car.grip*control-force*(drift?.225:.30);
  if(r.rush>0)slide=(r.player?-r.x:r.lane-r.x)*2;
  if(r.stun>0)slide=0;
  const friction=r.iced?.23:this.city.id==='hrb'&&car.id!=='hrb'?.67:1;
  r.vx=approach(r.vx,slide,dt*friction*(r.y>.2?2.5:drift?4.3:7.6));
  r.angle=approach(r.angle,r.steer*(drift?.47:.18)*control,dt*8.5);
  r.x+=dt*r.vx;
  const side=7.46-car.width/2;
  if(Math.abs(r.x)>side){
   const sign=Math.sign(r.x);
   if(r.wall<=0&&r.v>7){
    r.v*=r.shield>0?.97:.77;r.wall=.56;
    this.event('bump',r,'',{side:sign});
   }
   r.x=side*sign;r.vx=-sign*4;
  }
  const prev=r.d;
  r.d+=r.v*dt*clamp(1+curve*r.x*.68,.88,1.12)*(1-.017*turning);
  if(r.y>0){
   r.air+=dt;
   if(r.glide){r.y=2.5*Math.min(1,r.air*3,r.glide*2.6);r.vy=0}
   else{r.vy-=19.6*dt;r.y+=r.vy*dt}
   if(r.y<=0){r.y=0;r.vy=0;this.event('land',r);if(car.id==='sy')this.boost(r,.95,'落地冲浪！')}
  }
  for(const f of this.slots){
   if(f.cool>0)continue;
   const gap=this.track.distance(f.d,r.d);
   if(f.kind==='box'){
    // Opening gold boxes replenish quickly for the pack. Give new players a little pickup assist.
    const reach=car.width*.5+.62+(r.player&&!r.pickups?1.14:0);
    if(Math.abs(gap)<1.15&&Math.abs(f.x-r.x)<reach&&r.y<1.65&&!r.item){
     f.cool=f.local&&r.d<L*.06?.18:1;this.collect(r,f);
    }
   }else if(gap<=0&&gap>prev-r.d-.0001&&Math.abs(f.x-r.x)<2.32&&r.y===0){
    if(f.kind==='pad')this.boost(r,car.id==='van'?2.5:1.38,'压中加速带！');
    else if(r.v>8){this.jump(r,8.4);this.boost(r,1.1,'飞起来了！')}
   }
  }
  if(r.d>=r.lap*L){
   r.splits.push(this.time-r.lapAt);r.lapAt=this.time;
   if(r.d>=this.goal){r.finish=this.time-(r.d-this.goal)/Math.max(1,r.v);r.d=this.goal;this.event('finish',r)}
   else {r.lap++;this.event('lap',r,r.lap===this.laps?'最后一圈！':'又过一圈！')}
  }
 }
 step(dt,input={gas:true,steer:0}){
  if(this.p.finish)return;
  this.time+=dt;
  for(const f of this.slots)f.cool=Math.max(0,f.cool-dt);
  for(const m of this.melons){
   m.x=6.37*Math.sin(this.time*m.speed+m.phase);
   m.cool=Math.max(0,m.cool-dt);
   for(const r of this.entries){
    if(m.cool>0||r.finish||r.y>.86)continue;
    if(Math.abs(this.track.distance(r.d,m.d))<r.car.len*.42+.74&&Math.abs(r.x-m.x)<r.car.width*.5+.79){
     m.cool=3.45;
     if(r.boost||r.car.id==='tow'||r.car.id==='xa'){
      this.event('smash',r,this.city.prop+'开花了！');
      if(r.car.id==='xa')this.boost(r,1.6,'开道鼓响！');
     }
     else this.hit(r,m,'melon',.72);
     this.event('pulp',r);
    }
   }
  }
  for(const r of this.entries)if(!r.finish)this.drive(r,dt,input);
  for(const r of this.entries)for(const q of this.entries){
   if(q.i>=r.i||r.finish||q.finish||Math.abs(q.y-r.y)>1.2||r.rush>0||q.rush>0)continue;
   let gap=this.track.distance(q.d,r.d),dx=q.x-r.x,w=(q.car.width+r.car.width)*.48,l=(q.car.len+r.car.len)*.44;
   if(Math.abs(dx)>w||Math.abs(gap)>l)continue;
   const sum=r.car.mass+q.car.mass,sign=Math.sign(dx)||1;
   const push=(w-Math.abs(dx))*.54;
   r.x=clamp(r.x-sign*push,-6.3,6.3);q.x=clamp(q.x+sign*push,-6.3,6.3);
   if(r.bump>0||q.bump>0)continue;
   let fast=r.v>q.v?r:q,slow=fast===q?r:q;
   if(fast.shield<=0&&fast.car.id!=='cd')fast.v-=Math.min(fast.v*.13,Math.abs(r.v-q.v)*.27)*slow.car.mass;
   slow.v+=1.1;
   if(!r.shield)r.vx-=sign*12*q.car.mass/sum;
   if(!q.shield)q.vx+=sign*12*r.car.mass/sum;
   r.bump=q.bump=.75;this.event('bump',q);
  }
  for(const t of this.traps){
   t.ttl-=dt;
   for(const q of this.entries)if(q!==t.by&&Math.abs(this.track.distance(q.d,t.d))<1.4&&Math.abs(q.x-t.x)<(t.ice?1.99:1.35)&&q.y<.5&&!q.finish){
    this.hit(q,t.by,t.ice?'hrb':'rind');t.ttl=0;break;
   }
  }
  for(const b of this.shots){
   const q=b.target;b.ttl-=dt;
   if(b.kind==='sy'){
    b.d+=dt*51;
    for(const r of this.entries)if(r!==b.by&&!r.finish&&Math.abs(this.track.distance(b.d,r.d))<1.7&&Math.abs(b.x-r.x)<2.05){
     if(this.hit(r,b.by,'sy',.85)){b.ttl=0;break}
    }
    continue;
   }
   if(q.finish){b.ttl=0;continue}
   b.x=approach(b.x,q.x,dt*7);
   b.d+=clamp(q.d-b.d,-dt*57,dt*57);
   if(Math.abs(q.d-b.d)<1.6){this.hit(q,b.by,b.kind);b.ttl=0}
  }
  this.traps=this.traps.filter(t=>t.ttl>0);this.shots=this.shots.filter(t=>t.ttl>0);
  this.order();
 }
}
