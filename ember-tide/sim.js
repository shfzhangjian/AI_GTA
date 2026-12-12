// 60 Hz simulation. Distances are measured in world pixels, time in seconds.
(() => {
'use strict';
const {max,min,abs,cos,sin,atan2,hypot,PI}=Math, clamp=(x,a,b)=>min(b,max(a,x));
const chapters=[
 ['落日港','潮水停在黄昏的那天，失踪三年的姐姐发来一条讯息。','烬，是我，澜。去找十二座灯塔。天黑前，千万别让它们一起点亮。','在锚爪的铁壳里，你找到了一盘录音。海浪声中，姐姐轻轻敲着儿时你们约定的暗号。她还活着。','ruins island bridge ruins rise'],
 ['风车海堤','堤坝上的风车逆风旋转，把海水送回天空。','追着逆风走。那些风车正把整片海的热量送进城里。','第二座灯塔熄灭，风停了。堤下的泥滩露出一排脚印，尽头是通往雨幕城的旧列车。','rise mill bridge island mill ruins'],
 ['雨幕城','一场持续了三年的雨，反复落在同一块霓虹招牌上。','你听到的报时声，是日心在重播灾难前最后一分钟。','执刑官留下了乘客名单。末班列车上有你和澜的名字，只有你一人刷卡出站。','roof wire stairs ruins wire roof'],
 ['荧光林','从废弃车站下方，生长出一片盛满记忆的森林。','那些蓝色的光，是来不及说出口的话。替我捡起它们吧。','花后枯萎，树根里传来你的哭声。那天，是澜把最后一个救生舱让给了你。','tree island tree fall rise mill tree'],
 ['沉船坞','退潮时，末班列车从一艘沉船的甲板上浮起。','驾驶室里有我的潜航日志。把它带到海底矿井。','潜航日志的最后一行写着「日心需要一个人的记忆来维持黄昏，我自愿留下。」','bridge roof fall island stairs wire bridge'],
 ['熔芯矿井','矿井最深处，所有的管道都在随着心跳震动。','我以为停住时间，就能等到你回来。可是海已经快烧干了。','熔炉停转。隔着铁壁，你和澜的心跳第一次重合。你答应她，接下来要一起走。','wire mill cinder fall stairs cinder roof'],
 ['冰脊高架','热流散去，高架上的冻雨凝成了通向云层的冰梯。','往北走，哥哥留下的信号……等等，我哪来的哥哥？','霜脊狼王倒下，陌生的记忆涌回云端。日心在用整座城的往事填补澜逐渐失去的记忆。','stairs fall mill ice rise fall ice bridge'],
 ['雷云塔','万道闪电将城市里每个梦境都投射到云上。','我记不起你的脸了。再敲一次我们的暗号，好吗？','两短一长。沉默许久，云端传来一模一样的回应。天眼关闭，你看见了云上的庭院。','mill wire stairs cinder roof mill wire stairs'],
 ['月影庭院','没有月亮的夜空下，庭院里悬着十二轮月影。','这里和我们家一模一样。只是院子里的秋千永远不会停。','九尾散作萤火。你从秋千下挖出两张回家的船票，背面写着「明早六点，码头见」。','tree ice mill fall tree wire rise island'],
 ['赤潮要塞','赤潮逆流而上，将最后一支守军唤醒。','将军守的是我签下的契约。只要黄昏结束，我也会消失。','你撕碎契约。绯红将军单膝跪下，将一枚日心钥匙交到你手中。钥匙背面刻着「紧急返航」。','cinder roof wire ice stairs cinder fall wire roof'],
 ['星轨天梯','脚下是整片燃烧的海，头顶只剩一线星光。','我想起来了。我们约好要坐最早的船，去看第一场日出。','最后一条星轨接通了救生舱。三年来，它一直在等第二个乘客。现在只差把太阳送回海里。','stairs mill ice fall wire rise mill cinder stairs'],
 ['日心之门','门后的太阳睁开眼睛，最后一盏灯照亮了归途。','烬，再听我数一次。三、二、一……现在，快跑！','黑夜终于降临。第二天清晨，码头的汽笛准时响起。你敲了两短一长，一只温暖的手从身后牵住了你。','roof cinder wire stairs ice fall tree mill wire cinder']
];
const size={crawler:[26,20],flyer:[28,22],sentry:[24,29],brute:[36,37],wisp:[22,24],hunter:[24,32]};
const keys={left:1,right:2,jump:4,shoot:8,slash:16,dash:32,burst:64,drop:128};
function create(stage=0,players=1,difficulty=1) {
 const ps=[],es=[],pl=[],hz=[],loot=[],cp={x:0,y:288,active:false};
 const g={stage,difficulty,ps,es,pl,hz,loot,cp,cam:0,t:0,clock:0,boss:null,arena:0,limit:0,bullets:[],events:[],freeze:0,kills:0,shards:0,deaths:0,won:0,lost:0,outcome:'',sign:0,opening:1,serial:0};
 const health=[10,7,5][difficulty];
 for(let id=0;id<players;id++)ps.push({id,x:92+id*44,y:288,vx:0,vy:0,dir:1,ground:true,jumps:0,hp:health,maxHp:health,charge:25,aim:0,shotDir:1,manualAim:false,lockDir:0,targetId:null,pendingAim:null,inv:0,hurt:0,dash:0,slash:0,fire:0,dashCD:0,slashCD:0,burst:0,coyote:.1,buffer:0,drop:0,prev:0,pending:0,down:0,revive:0,safeX:95,safeY:288});
 let x=0;
 function tile(dx,w,y=288,type='ground',range=0,rate=0){
   const p={x:x+dx,w,y,h:type==='ground'?380-y:13,type};
   if(type==='lift')Object.assign(p,{base:y,range,rate});
   pl.push(p);return p;
 }
 function mob(kind,dx,y=288,patrol=37){
   const [w,h]=size[kind],hp=Math.ceil(({crawler:3,flyer:3,sentry:4,brute:9,wisp:4,hunter:5})[kind]*(1+stage*.047)*(players===2?1.3:1)*[.75,1,1.23][difficulty]);
   es.push({id:++g.serial,x:x+dx,y,home:x+dx,base:y,patrol,w,h,kind,hp,maxHp:hp,vx:0,vy:0,dir:-1,phase:1,hurt:0,warn:0,cd:1+(dx%7)/14});
 }
 function item(dx,y,type='shard'){loot.push({x:x+dx,y,type})}
 function hazard(dx,y,w,type='spikes'){hz.push({x:x+dx,y:y-(type==='laser'?76:13),w,h:type==='laser'?76:13,type,active:type!=='laser',warn:false})}
 tile(0,460);tile(245,98,224,'ledge');mob('crawler',364,288,60);
 if(stage>0)mob('flyer',434,188);
 x+=460;
 const chunks=chapters[stage][4].split(' '), mid=Math.floor(chunks.length/2);
 for(let i=0;i<chunks.length;i++){
   if(i===mid){tile(0,210);cp.x=x+105;x+=210}
   let peak=[235,131];
   const big=stage>2&&i%2?'brute':'sentry',fly=stage>2&&i%2?'wisp':'flyer',run=stage>1&&i%2?'hunter':'crawler';
   switch(chunks[i]){
    case 'ruins':
     tile(0,480);tile(45,132,228,'ledge');tile(196,115,174,'ledge');tile(346,88,224,'ledge');
     mob(big,252,288);mob(fly,400,176);peak=[255,149];break;
    case 'island':
     tile(0,84);tile(184,116,263);tile(391,89);
     tile(105,67,195,'ledge');tile(297,76,170,'ledge');
     mob('crawler',242,263);mob(fly,386,150);peak=[143,170];break;
    case 'bridge':
     tile(0,180);tile(305,175);tile(176,130,232,stage>=3?'crumble':'ledge');
     mob(run,93,288,55);mob(big,404);peak=[240,204];break;
    case 'rise':
     tile(0,480);tile(95,109,227,'ledge');tile(232,138,165,'ledge');
     hazard(214,288,44);mob(fly,210,129);mob(run,393,288,54);peak=[324,140];break;
    case 'mill':
     tile(0,105);tile(361,119);tile(126,88,232,'lift',38,2);tile(242,90,190,'lift',41,-2.3);
     mob(fly,300,127);mob(big,426);peak=[287,120];break;
    case 'roof':
     tile(0,187,251);tile(295,185,241);tile(170,125,175,'ledge');
     mob(big,104,251);mob(run,402,241,53);mob(fly,275,140);break;
    case 'wire':
     tile(0,480);hazard(125,288,15,'laser');hazard(363,288,15,'laser');
     tile(186,104,205,'ledge');mob(big,242);mob(fly,422,160);peak=[240,180];break;
    case 'stairs':
     tile(0,110);tile(172,96,229);tile(334,146,184);tile(25,96,173,'ledge');
     mob(run,220,229,24);mob('sentry',400,184);peak=[75,148];break;
    case 'tree':
     tile(0,133);tile(336,144);tile(58,104,199,'ledge');tile(205,83,157,'ledge');tile(201,101,263,'lift',21,2.4);
     mob('wisp',101,147);mob(big,419);peak=[244,129];break;
    case 'fall':
     tile(0,86);tile(398,82);tile(106,83,256,'crumble');tile(231,96,203,'crumble');tile(358,92,151,'crumble');
     mob(fly,271,140);mob('crawler',432,288,19);peak=[409,123];break;
    case 'cinder':
     tile(0,240);tile(362,118);tile(47,96,216,'ledge');tile(198,113,164,'lift',33,2);hazard(144,288,65);
     mob('brute',64,288,22);mob('sentry',420);mob(fly,351,147);peak=[90,187];break;
    case 'ice':
     tile(0,155);tile(310,170,254);tile(144,90,224,'crumble');tile(278,95,167,'ledge');
     hazard(379,254,18,'laser');mob(run,83);mob(fly,259,137);peak=[315,145];break;
   }
   if(i===0||i===mid||i===chunks.length-1)item(...peak);
   else if(i===mid-1||i===mid+2)item(peak[0],peak[1],'heal');
   x+=480;
 }
 tile(0,260);item(135,258,'heal');g.arena=x+260;x=g.arena;tile(0,640);
 tile(99,105,214,'ledge');tile(414,118,214,'ledge');
 g.limit=x+640;
 return g;
}
function event(g,type,x,y,n=0){g.events.push({type,x,y,n})}
function reduce(o,dt,list){for(const key of list)o[key]=max(0,o[key]-dt)}
function harm(g,p,amount=1,force=0,pit=false) {
 if(p.down||g.won||(!pit&&(p.inv||p.dash||p.burst)))return;
 p.hp=max(0,p.hp-amount);p.inv=1.1;p.hurt=.12;p.charge=min(100,p.charge+9);
 p.vx=force;p.vy=-127;p.ground=false;
 event(g,'hit',p.x,p.y-18,p.id);
 if(p.hp<=0){p.down=5;p.vy=0;p.vx=0;p.dash=0;p.slash=0;p.inv=0;g.deaths++}
}
function damage(g,p,e,n,close=false) {
 if(e.hp<=0)return;
 e.hp=max(0,e.hp-n);e.hurt=.12;
 if(!p.burst)p.charge=min(100,p.charge+(close?11:3.6));
 event(g,close?'slice':'spark',e.x,e.y-e.h*.5,n);
 if(e.hp)return;
 if(e===g.boss){
  g.won=1.8;g.bullets=[];g.freeze=.1;event(g,'victory',e.x,e.y-e.h/2);
 }else{
  g.kills++;event(g,'explode',e.x,e.y-e.h*.5);
  if(g.kills%5===0&&e.kind!=='wisp'&&e.kind!=='flyer')g.loot.push({type:'heal',x:e.x,y:e.y-19});
 }
}
function fireball(g,e,angle,speed,r=5,gravity=0,dy=.52){
 let q={x:e.x,y:e.y-e.h*dy,vx:cos(angle)*speed,vy:sin(angle)*speed,gravity,r,life:5.5,owner:-1};
 g.bullets.push(q);return q;
}
function closest(g,e){
 const [a,b]=g.ps;
 return b&&!b.down&&(a.down||abs(e.x-b.x)<abs(e.x-a.x))?b:a;
}
function startBoss(g){
 const w=g.stage===11?118:90,hp=Math.ceil((109+g.stage*8+(g.stage===11?42:0))*(g.ps.length===2?1.55:1)*[.72,1,1.23][g.difficulty]);
 g.boss={x:g.arena+505,y:288,vx:0,vy:0,dir:-1,stage:g.stage,hp,maxHp:hp,phase:1,h:w,w,hurt:0,warn:0,cd:1.35,attack:0,move:0,age:0};
 g.bullets=[];g.es=[];g.sign=2.2;
 for(const p of g.ps){
  p.x=max(p.x,g.arena+48+p.id*32);p.y=min(p.y,288);p.hp=max(p.hp,Math.ceil(p.maxHp*.65));p.down=0;p.inv=1.4;p.safeX=g.arena+69;p.safeY=288;
 }
 event(g,'boss',g.boss.x,200);
}
// Each guardian rotates a distinct set of attacks. Enraged guardians attack faster.
const attacks=[
 ['wave','fan','rush','fan'],['fan','dive','rain','dive'],['beam','rush','fan','wave'],
 ['circle','seeds','fan','rain'],['wave','leap','seeds','rush'],['rain','wave','leap','beam'],
 ['rush','leap','rush','fan'],['beam','rain','circle','beam'],['dive','circle','rush','seeds'],
 ['rush','beam','wave','leap','fan'],['circle','rain','dive','beam','circle'],['beam','circle','leap','rain','rush','seeds','wave']
];
function bossStep(g,b,dt){
 let target=closest(g,b),stage=b.stage,fly=[1,3,7,10,11].includes(stage);
 b.phase=b.hp<b.maxHp*.27&&stage>4?3:b.hp<b.maxHp*.57?2:1;
 const anger=b.phase-1,spd=(1+.085*anger+.015*stage)*[.78,1,1.1][g.difficulty];
 b.hurt=max(0,b.hurt-dt);b.age+=dt;
 if(b.move>0){
  b.move=max(0,b.move-dt);
  let v=1-b.move/b.dur;
  b.x=b.from+(b.to-b.from)*v;
  b.y=b.fy+(288-b.fy)*v-(b.mode==='leap'?sin(v*PI)*151:b.mode==='dive'?-sin(v*PI)*18:0);
  if(!b.move){
   event(g,'slam',b.x,288);b.vx=0;
   if(b.mode==='leap'||anger>0)for(let dir of [-1,1])fireball(g,b,dir<0?PI:0,134*spd,6,0,.09);
  }
 }else if(b.warn>0){
  b.warn=max(0,b.warn-dt);
  if(b.warn===0) {
   const a=atan2(b.ty-(b.y-b.h*.52),b.tx-b.x),side=b.dir,mode=b.mode;
   b.cd=(1.28-.1*anger)/spd;
   event(g,'enemyFire',b.x,b.y-b.h/2);
   if(['dive','rush','leap'].includes(mode)){
    b.from=b.x;b.fy=b.y;b.to=clamp(b.tx+side*(mode==='leap'?0:112),g.arena+62,g.limit-62);
    b.dur=b.move=(mode==='leap'?.85:.62)/spd;b.vx=(b.to-b.x)/b.dur;
   }else if(mode==='beam'){
    g.bullets.push({beam:true,x:b.tx,y:164,w:30+anger*4,life:.38,owner:-1});
    if(anger)g.bullets.push({beam:true,x:b.tx+side*124,y:164,w:30,life:.38,owner:-1});
    event(g,'slam',b.tx,285);
   }else if(mode==='rain'){
    for(let k=-2;k<=2;k++){
     let q=fireball(g,b,PI/2,185*spd,7);q.x=b.tx+k*98;q.y=-6-abs(k)*16;
    }
   }else if(mode==='wave'){
    for(let j=0;j<2+anger;j++){
     let q=fireball(g,b,side===-1?PI:0,(134+j*43)*spd,7);q.y=278;
    }
   }else if(mode==='seeds'){
    for(let j=-2;j<=2;j++)fireball(g,b,-PI/2+side*(.61+j*.23),310*spd,6,420*spd);
   }else if(mode==='circle'){
    let count=13+anger*4;
    for(let j=0;j<count;j++)fireball(g,b,a+2*PI*j/count,96*spd,6);
   }else for(let j=-1-anger;j<=1+anger;j++)fireball(g,b,a+j*.23,148*spd);
  }
 }else{
  b.dir=target.x>=b.x?1:-1;
  if(fly)b.y+=(185+sin(b.age*2)*39-b.y)*dt*3;
  else {b.y=288;b.vx=abs(b.x-target.x)>176?b.dir*(24+stage*1.7):0;b.x=clamp(b.x+b.vx*dt,g.arena+59,g.limit-59)}
  b.cd-=dt;
  if(b.cd<=0){
    const seq=attacks[stage];b.mode=seq[b.attack++%seq.length];b.warn=max(.52,.88/spd);b.tx=target.x;b.ty=target.y-15;b.vx=0;
    event(g,'warn',b.x,b.y-b.h);
  }
 }
 for(const p of g.ps)if(abs(p.x-b.x)<b.w*.38+5&&p.y>b.y-b.h*.8&&p.y-28<b.y)
  harm(g,p,1,Math.sign(p.x-b.x)*169);
}
function enemyStep(g,e,dt){
 if(e.x>g.cam+720||e.x<g.cam-100||e.hp<=0)return;
 const p=closest(g,e),dx=p.x-e.x,dy=p.y-16-e.y+e.h/2;
 const mobile=['flyer','wisp'].includes(e.kind),melee=['hunter','brute','crawler'].includes(e.kind),r=abs(dx);
 e.dir=dx>0?1:-1;
 e.hurt=max(0,e.hurt-dt);
 if(mobile){
  e.y=e.base+sin(g.t*2.7+e.id)*22;e.x=e.home+sin(g.t*1.45+e.id)*41;
 }else if(melee){
  const velocity=e.kind==='hunter'?93:e.kind==='brute'?33:49;
  const chase=r<164?clamp(p.x,e.home-e.patrol,e.home+e.patrol):e.home+sin(g.t*1.65+e.id)*e.patrol;
  e.vx=clamp((chase-e.x)*5,-velocity,velocity);e.x+=e.vx*dt;
  if(r>=164)e.dir=e.vx>0?1:-1;
 }
 if((!melee||e.kind==='brute')&&r<325){
  e.cd-=dt;
  if(e.cd<.45)e.warn=max(0,e.cd);
  if(e.cd<=0){
   const speed=(114+g.stage*3)*[.84,1,1.12][g.difficulty];
   fireball(g,e,atan2(dy,dx),speed,4);if(e.kind==='wisp')fireball(g,e,atan2(dy,dx)+.32,speed,4);
   event(g,'enemyFire',e.x,e.y-15);
   e.cd=e.kind==='sentry'?1.9:2.45;
  }
 }
 for(const q of g.ps)if(abs(q.x-e.x)<e.w*.41+6&&q.y>e.y-e.h+2&&q.y-27<e.y-2)harm(g,q,1,Math.sign(q.x-e.x)*154);
}
// A small distance bias keeps two nearby enemies from stealing focus every frame.
// Only the ID travels in snapshots. Regular enemies start at 1, the guardian is 0.
function autoTarget(g,p,targets){
 let best=Infinity,target=null;
 for(const e of targets){
  if(e.hp<=0||e.x<g.cam||e.x>g.cam+640||e.y<0||e.y-e.h>360)continue;
  const dist=hypot(e.x-p.x,e.y-e.h*.5-p.y+16);
  if(dist>535+min(e.w,e.h)*.4)continue;
  const score=dist-((e.id??0)===p.targetId?30:0);
  if(score<best){best=score;target=e}
 }
 return target;
}
// Movement, melee and dashes keep using dir. Only the ranged attack reads
// shotDir and aim. Explicit angles are world space, positive clockwise.
function rangedStep(g,p,mask,press,command,targets){
 p.manualAim=Number.isFinite(command);
 const auto=command==='auto'&&!!(mask&keys.shoot);
 const target=auto?autoTarget(g,p,targets):null;
 p.targetId=target?(target.id??0):null;
 if(p.manualAim){
  const x=cos(command),y=sin(command);
  if(abs(x)>.001)p.shotDir=x<0?-1:1;
  p.aim=atan2(y,abs(x));
  p.lockDir=0;
 }else if(auto){
  p.lockDir=0;
  p.shotDir=p.dir;p.aim=0;
  if(target){
   let dx=target.x-p.x,dy=target.y-target.h*.5-p.y+16;
   // Flyers bob on a fixed path. Aim at their position on arrival.
   if(target.kind==='flyer'||target.kind==='wisp'){
    const t=g.t+max(0,hypot(dx,dy)-13)/520;
    dx=target.home+sin(t*1.45+target.id)*41-p.x;
    dy=target.base+sin(t*2.7+target.id)*22-target.h*.5-p.y+16;
   }
   if(abs(dx)>.001)p.shotDir=dx<0?-1:1;
   p.aim=atan2(dy,abs(dx));
  }
 }else if(command==='lock'&&(mask&keys.shoot)){
  if(!p.lockDir||(press&keys.shoot))p.lockDir=p.dir;
 }else p.lockDir=0;
 if(!(mask&keys.shoot)||p.fire||p.slash||p.dash)return;
 if(!p.manualAim&&!auto){
  p.shotDir=p.lockDir||p.dir;
  let best=480;
  p.aim=0;
  for(const e of targets){
   const dx=e.x-p.x,dy=e.y-e.h*.51-p.y+16;
   if(dx*p.shotDir<-e.w*.24||!e.hp||abs(dy)>192)continue;
   const dist=hypot(dx,dy);if(dist>=best)continue;
   p.aim=atan2(dy,max(6,abs(dx)));best=dist;
  }
 }
 p.fire=.13;
 const ux=p.shotDir*cos(p.aim),uy=sin(p.aim);
 g.bullets.push({owner:p.id,x:p.x+ux*13,y:p.y-16+uy*13,vx:ux*520,vy:uy*520,r:3,life:1.02,gravity:0,power:1});
 event(g,'fire',p.x+ux*15,p.y-16+uy*15,p.id);
}
function heroStep(g,p,dt,targets){
 const press=p.pending,mask=p.prev|press,command=p.pendingAim;
 p.pending=0;p.pendingAim=null;
 if(p.down){
  p.targetId=null;
  const friend=g.ps[1-p.id];
  if(!friend||friend.down)return;
  p.down-=dt;const near=hypot(p.x-friend.x,p.y-friend.y)<52;p.revive=near?p.revive+dt:0;
  if(p.down<=0||p.revive>.85){
   p.x=friend.x;p.y=friend.y;p.hp=near?p.maxHp:Math.ceil(p.maxHp/2);p.down=p.revive=0;p.inv=2;p.jumps=0;event(g,'heal',p.x,p.y-16);
  }return;
 }
 reduce(p,dt,['inv','dash','slash','fire','dashCD','slashCD','burst','coyote','buffer','drop','hurt']);
 let dir=(mask&2?1:0)-(mask&1?1:0);
 if(dir&&!p.dash&&!p.slash)p.dir=dir;
 if(press&keys.jump)p.buffer=.17;
 if((mask&keys.drop)&&!p.buffer&&p.ground&&p.y<288){
  if(g.pl.some(b=>b.type!=='ground'&&abs(b.y-p.y)<3&&p.x>b.x-6&&p.x<b.x+b.w+6)){p.drop=.22;p.ground=false;p.coyote=0}
 }
 if((press&32)&&!p.dashCD){
  // Dash carries an existing ascent. Flat dashes still arrest a fall.
  p.dash=.155;p.dashCD=.7;p.hurt=0;p.vy=min(0,p.vy);event(g,'dash',p.x,p.y-16,p.dir);
 }
 if(p.buffer>0&&(p.coyote||p.ground||p.jumps<2)){
  p.jumps=p.coyote||p.ground?1:2;p.vy=p.jumps===1?-351:-318;p.buffer=p.coyote=0;p.ground=false;
  event(g,'jump',p.x,p.y,p.jumps);
 }
 if(p.dash)p.vx=506*p.dir;
 else if(!p.hurt){
  let accel=(p.ground?1750:1390)*dt;
  p.vx+=clamp(dir*163-p.vx,-accel,accel);
  p.vx=clamp(p.vx,-182,182);
 }
 if(!p.dash||p.vy!==0)p.vy=min(492,p.vy+dt*(p.vy<0&&!(mask&keys.jump)?1580:895));
 let x0=g.boss?g.arena:g.cp.active?g.cp.x-102:0;
 p.x=clamp(p.x+p.vx*dt,x0+10,g.limit-10);
 const last=p.y;p.y+=p.vy*dt;p.ground=false;
 for(const b of g.pl){
  if(b.broken||p.x<b.x-6||p.x>b.x+b.w+6||p.drop&&b.type!=='ground')continue;
  if(p.vy>=0&&last<=b.y+2&&p.y>=b.y-.02){
   p.y=b.y;p.vy=0;p.ground=true;p.jumps=0;p.coyote=.095;
   if(b.type==='crumble'&&!b.shake)b.shake=.56;
   if(b.type==='ground'&&p.x>=b.x+21&&p.x<=b.x+b.w-21&&!g.hz.some(h=>p.x>h.x-22&&p.x<h.x+h.w+22)){
    p.safeX=p.x;p.safeY=b.y;
   }
  }
 }
 if(p.y>388){
  const f=g.ps[1-p.id];
  if(f&&!f.down&&f.ground){p.x=f.x;p.y=f.y}else{p.x=p.safeX;p.y=p.safeY}
  p.vy=p.vx=p.dash=0;p.jumps=0;harm(g,p,1,0,true);
 }
 for(const h of g.hz)if(h.active&&p.x>h.x-5&&p.x<h.x+h.w+5&&p.y>h.y+3&&p.y-26<h.y+h.h)harm(g,p,1,p.x<h.x+h.w/2?-125:125);
 for(const i of g.loot){
  if(i.taken||abs(p.x-i.x)>20||abs(p.y-16-i.y)>28)continue;
  if(i.type==='heal'&&p.hp>=p.maxHp)continue;
  i.taken=true;event(g,i.type,i.x,i.y);
  if(i.type==='heal')p.hp=min(p.maxHp,p.hp+3);
  else{g.shards++;for(const q of g.ps){
   q.charge=g.shards===3?100:min(100,q.charge+25);if(g.shards===3&&!q.down)q.hp=q.maxHp;
  }
  if(g.shards===3)event(g,'memory',i.x,i.y)}
 }
 if((press&64)&&p.charge>=99.99){
  p.charge=0;p.burst=.64;p.inv=max(p.inv,1.24);g.freeze=.085;
  event(g,'burst',p.x,p.y-15,p.id);
  for(const e of targets)if(abs(e.x-p.x)<420)damage(g,p,e,24);
  g.bullets=g.bullets.filter(q=>q.owner>=0);
 }
 if(mask&16&&!p.slashCD){
  p.slash=.22;p.slashCD=.345;event(g,'slash',p.x,p.y-17,p.dir);
  for(const e of targets)if(e.hp&&abs(e.x-p.x)<52+e.w*.45&&(e.x-p.x)*p.dir>-16-e.w*.33&&p.y>=e.y-e.h-17&&p.y-47<e.y+12){
    damage(g,p,e,5,true);g.freeze=.037;
  }
 }
 if(p.slash)for(const q of g.bullets)if(q.owner<0&&!q.beam&&hypot(q.x-p.x,q.y-p.y+15)<50){
   q.owner=p.id;q.vx=p.dir*360;q.vy=-q.vy*.22;q.gravity=0;q.power=5;event(g,'parry',q.x,q.y);
 }
 rangedStep(g,p,mask,press,command,targets);
}
function tick(g,inputs,dt=1/60,pressed=[],aims=[]){
 if(g.outcome)return;
 // Track held state separately from physical presses. A key may be released
 // and pressed again between ticks, or while a hit briefly freezes movement.
 for(const p of g.ps){
  const command=aims[p.id]===undefined?'auto':aims[p.id];
  const manual=Number.isFinite(command);
  const held=(inputs[p.id]||0)|(manual?keys.shoot:0);
  if(manual||((command==='lock'||command==='auto')&&((held|pressed[p.id])&keys.shoot)))p.pendingAim=command;
  p.pending|=(held&~p.prev)|(pressed[p.id]||0);
  p.prev=held;
 }
 g.clock+=dt;
 if(g.freeze>0){g.freeze-=dt;return}
 g.t+=dt;g.sign=max(0,g.sign-dt);
 if(g.won){g.won-=dt;if(g.won<=0)g.outcome='clear';return}
 if(g.lost){g.lost-=dt;if(g.lost<=0)g.outcome='dead';return}
 for(const b of g.pl){
  if(b.type==='lift'){
   let prev=b.y;b.y=b.base+sin(g.t*b.rate)*b.range;
   for(const p of g.ps)if(p.ground&&abs(p.y-prev)<.1&&p.x>=b.x-6&&p.x<=b.x+b.w+6)p.y=b.y;
  }
  if(b.shake>0){b.shake-=dt;if(b.shake<=0){b.broken=true;b.cooldown=2.1}}
  if(b.broken&&(b.cooldown-=dt)<=0){b.broken=false;b.shake=0}
 }
 for(const h of g.hz)if(h.type==='laser'){const cycle=(g.t+h.x*.005)%3.4;h.active=cycle<1.5;h.warn=cycle>2.85}
 const targets=g.boss?[g.boss]:g.es;
 for(const p of g.ps)heroStep(g,p,dt,targets);
 let alive=g.ps.filter(p=>!p.down);
 if(!alive.length){g.lost=.93;return}
 if(alive.length===2){
  let [a,b]=alive;if(a.x>b.x)[a,b]=[b,a];
  if(b.x-a.x>508)b.x=a.x+508;
 }
 const lead=max(...alive.map(p=>p.x)),tail=min(...alive.map(p=>p.x));
 if(!g.cp.active&&lead>=g.cp.x){
  g.cp.active=true;event(g,'checkpoint',g.cp.x,246);
  for(const p of g.ps){p.hp=p.maxHp;p.down=0;p.safeX=g.cp.x;p.safeY=288;if(p.x<g.cp.x-90){p.x=g.cp.x-35;p.y=288}}
 }
 if(!g.boss&&lead>=g.arena+100)startBoss(g);
 const dest=g.boss?g.arena:clamp(min((lead+tail)*.5-222,tail-54),0,g.arena);
 g.cam=clamp(g.cam+(dest-g.cam)*min(1,dt*8),max(0,lead-609),min(tail-15<0?0:tail-15,g.arena));
 if(g.boss)bossStep(g,g.boss,dt);else for(const e of g.es)enemyStep(g,e,dt);
 for(const q of g.bullets){
  q.life-=dt;
  if(q.beam){
   for(const p of g.ps)if(abs(q.x-p.x)<q.w*.5+4)harm(g,p);
   continue;
  }
  q.vy+=q.gravity*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;
  if(q.owner<0){
   for(const p of g.ps)if(abs(p.x-q.x)<6+q.r&&q.y>=p.y-29-q.r&&q.y<=p.y+q.r&&!p.down&&!p.dash){
    harm(g,p,1,Math.sign(q.vx)*93);q.life=0;break;
   }
  }else for(const e of targets)if(e.hp>0&&abs(q.x-e.x)<e.w*.48+q.r&&q.y>e.y-e.h-q.r&&q.y<e.y+q.r){
    damage(g,g.ps[q.owner],e,q.power);q.life=0;break;
  }
 }
 g.bullets=g.bullets.filter(q=>q.life>0&&q.x>g.cam-155&&q.x<g.cam+790&&q.y<380);
 g.es=g.es.filter(e=>e.hp>0);
 if(g.ps.every(p=>p.down)&&!g.won)g.lost=.93;
}
function retry(old){
 const g=create(old.stage,old.ps.length,old.difficulty);
 g.deaths=old.deaths;
 if(old.cp.active){
  const boss=!!old.boss,x=boss?g.arena+69:g.cp.x;
  g.cp.active=true;g.cam=boss?g.arena:x-155;g.clock=old.clock;g.opening=0;g.kills=old.kills;
  g.es=g.es.filter(e=>e.x>=x&&old.es.some(o=>o.id===e.id));
  g.loot.forEach((i,j)=>{if(i.type==='shard'&&old.loot[j]?.taken){i.taken=true;g.shards++}});
  for(const p of g.ps){p.x=p.safeX=x+p.id*35;p.inv=1.75;p.charge=50}
  if(boss)startBoss(g);
 }
 return g;
}
window.Sim={create,tick,retry,chapters,keys};
})();
