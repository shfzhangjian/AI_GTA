// Realtime combat is in simulation time. The display, input and particles never
// determine whether a blow lands. Horizontal axes are east and north (x, s).
import {dist,height,clamp,islandAt,blocks,rel} from './land.js'
import {movePlayer,checkpoint} from './player.js'

const {sin,cos,hypot,min,max,atan2,PI,abs}=Math
const names={wisp:'赤羽风灵',seer:'暮影咒灵',warden:'风暴之主'}
const spawn=[
 // species, x, north, hp, guarding bell index or 3 for the shrine
 ['wisp',.65,5.95,60,0],
 ['seer',.35,35.5,71,1],
 ['wisp',12.3,58.6,74,2],
 ['seer',17.9,54,66,2],
 ['warden',24.3,80.45,288,3],
 ['wisp',6.1,-5.8,70,-1],
 ['seer',-4.4,56.12,68,-1]
]
export const total=spawn.length
export const burstCD=4.6
const dTo=(u,v)=>dist(u.x,u.s,v.x,v.s)
const bearing=(u,v)=>atan2(v.x-u.x,v.s-u.s)
const facing=(u,v)=>cos(bearing(u,v)-u.yaw)
const position=(e,y=1)=>({x:e.x,y:e.y+y,s:e.s})
const turn=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*k
const damage=[0,19,23,35]
const comboTimes=[0,.4,.43,.62]
function actor(id){
 const [kind,x,s,hp,guard]=spawn[id]
 return {id,kind,name:names[kind],x,s,homeX:x,homeS:s,y:height(x,s),yaw:PI,
   radius:kind==='warden'?1.04:.59,guard,hp,maxHp:hp,phase:'idle',flash:0,timer:0,duration:0,
   speed:0,progress:0,attack:'',rage:false,seq:0,isle:islandAt(x,s),cooldown:.49,returning:false}
}
function resetFighter(){
 return {pose:'none',phase:0,stage:0,charge:0,counter:false,engaged:false,poseTime:0,duration:0,
   comboLeft:0,queued:0,dodgeQueue:0,burstQueue:0,dodgeCD:0,burstCD:0,perfect:0,inv:0,impact:false,
   hits:0,hitsLeft:0,lock:-1,manual:false,target:-1,freeze:0,ready:false,hitFlash:0,knock:0,
   dodgeYaw:0,knockYaw:0,landSafe:0,chargeLeft:0}
}
export function startBattles(p,cleared=[]){
 p.fight=resetFighter()
 p.enemies=spawn.map((_,id)=>{
   const e=actor(id)
   if(cleared[id]===true)Object.assign(e,{phase:'dead',hp:0,progress:1})
   return e
 })
 p.shots=[]
}
export function revive(p){
 if(!p.fight)return
 startBattles(p,p.enemies.map(e=>!e.hp))
 p.fight.inv=1.5
}
function setPose(f,pose,duration){
 Object.assign(f,{pose,phase:0,poseTime:0,duration,impact:false})
}
function transition(e,phase,duration=0){
 Object.assign(e,{phase,progress:0,duration,timer:0,speed:0})
}
export function focusEnemy(p,range=11){
 const f=p.fight
 let best=null,score=Infinity
 for(const e of p.enemies){
    let d=dTo(e,p)
    if(!e.hp||e.isle!==islandAt(p.x,p.s)||d>range||abs(p.y-e.y)>3.7)continue
    const rank=d-.52*facing(p,e)-(f.lock===e.id?1.2:0)
    if(rank<score){score=rank;best=e}
 }
 return best
}
export function toggleLock(p,emit){
 const f=p.fight
 if(f.lock>=0){f.lock=-1;f.manual=true;emit('unlock');return true}
 if(!f.engaged)return false
 const e=focusEnemy(p,12)
 if(!e)return false
 f.lock=e.id;f.manual=false;f.ready=true;emit('lock',e)
 return true
}
function moveEnemy(e,dx,ds){
 let x=e.x+dx,s=e.s+ds
 for(const [bx,bs,r] of blocks){
   if(Math.abs(x-bx)>r+e.radius)continue
   if(dist(x,s,bx,bs)<r+e.radius){
     const a=atan2(s-bs,x-bx)
     x=bx+cos(a)*(r+e.radius+.01);s=bs+sin(a)*(r+e.radius+.01)
   }
 }
 if(rel(e.isle,x,s)>.92||islandAt(x,s)!==e.isle)return
 e.x=x;e.s=s;e.y=height(x,s)
}
function startStrike(p,emit,burst=false){
 const f=p.fight,e=focusEnemy(p,burst?6:4.95)
 if(e)p.yaw=bearing(p,e)
 f.queued=0
 f.counter=f.perfect>0
 if(burst){
   f.burstCD=burstCD;f.burstQueue=0;f.comboLeft=0;f.stage=3
   setPose(f,'burst',.64);f.inv=max(.32,f.inv)
   emit('burst')
 }else{
   f.stage=f.comboLeft>0?f.stage%3+1:1
   if(f.counter){f.stage=3;f.perfect=0;f.inv=max(.45,f.inv)}
   f.comboLeft=comboTimes[f.stage]+.43
   setPose(f,'combo',comboTimes[f.stage])
   emit('swing'+f.stage)
 }
}
function hitFoes(p,emit){
 const f=p.fight,burst=f.pose==='burst'
 f.impact=true
 const range=burst?5.7:f.counter?4.7:[0,2.95,3.05,3.52][f.stage]
 let hit=false
 for(const e of p.enemies){
   if(e.hp<=0||dTo(e,p)>range+e.radius*.31||abs(e.y-p.y)>2.3||e.isle!==islandAt(p.x,p.s))continue
   if(!burst&&f.stage<3&&facing(p,e)<.025)continue
   const amount=burst?48:f.counter?61:damage[f.stage]
   e.hp=max(0,e.hp-amount)
   e.flash=1
   f.hits++;f.hitsLeft=1.62
   const q={...position(e,e.kind==='warden'?1.66:1.03),amount,stage:f.stage,crit:f.counter||burst,id:e.id}
   emit('hit',q)
   hit=true
   if(!e.hp){
     transition(e,'dead',.85)
     e.attack=''
     if(f.lock===e.id)f.lock=-1
     p.shots=p.shots.filter(v=>v.owner!==e.id)
     p.hearts=e.kind==='warden'?3:min(3,p.hearts+1)
     p.energy=1;p.exhausted=false
     emit('defeat',{...q,name:e.name,guard:e.guard})
     continue
   }
   if(e.kind==='warden'){
     // The second phase is signalled by a new crown glow and a faster pattern.
     if(!e.rage&&e.hp<=e.maxHp*.5){
       e.rage=true;transition(e,'stun',.5);e.cooldown=.1;emit('rage',e)
     }else if(f.counter&&!burst){transition(e,'stun',.76);e.cooldown=.18}
   }else{
      if(burst||f.stage===3){
        transition(e,'stun',.52);e.cooldown=.22
        let a=bearing(p,e);moveEnemy(e,sin(a)*.56,cos(a)*.56)
      }
   }
 }
 if(hit)f.freeze=burst||f.stage===3?.083:.047
}
function perfect(p,e,emit){
 const f=p.fight
 if(f.perfect>1.38)return
 f.perfect=1.85;f.burstCD=max(0,f.burstCD-1.5);f.inv=max(f.inv,.53)
 if(e.hp){transition(e,'stun',.94);e.cooldown=.23}
 f.freeze=.072;emit('perfect',position(p))
}
function injure(p,e,emit){
 const f=p.fight
 if(p.home>0||p.hearts<=0||f.landSafe>0)return
 if(f.pose==='dodge'&&f.inv>0){perfect(p,e,emit);return}
 if(f.inv>0)return
 p.hearts=max(0,p.hearts-1)
 f.inv=1.28;f.hitFlash=.46;f.hits=f.hitsLeft=f.comboLeft=f.queued=f.burstQueue=0
 f.charge=f.chargeLeft=0
 f.knockYaw=bearing(e,p);f.knock=.18
 setPose(f,'hurt',.31)
 emit('hurt',position(p,1.16))
 if(!p.hearts){
   p.home=1.06;p.fallen=true
   p.shots.length=0
   emit('fallen')
 }
}
function dodge(p,input,emit){
 const f=p.fight
 if(f.dodgeCD>0||p.energy<.18||!p.grounded||f.pose==='hurt'||f.pose==='dodge')return
 let focus=focusEnemy(p,7)
 const dir=hypot(input.x,input.s)>.16?atan2(input.x,input.s):focus?bearing(focus,p):p.yaw
 f.dodgeYaw=dir;p.yaw=dir
 f.inv=max(.33,f.inv);f.dodgeCD=.53;f.dodgeQueue=f.queued=f.burstQueue=f.chargeLeft=f.charge=0
 p.energy=max(0,p.energy-.18);p.unlock=.55
 setPose(f,'dodge',.28);emit('dodge')
 // A last moment sidestep also earns a counter if it clears the entire circle.
 for(const e of p.enemies){
   if(e.phase==='windup'&&e.attack!=='orb'&&e.duration-e.timer<.205&&dTo(p,e)<e.range&&abs(e.y-p.y)<1.75){
     perfect(p,e,emit);break
   }
 }
}
function startWindup(p,e,emit){
 const boss=e.kind==='warden'
 e.attack=e.kind==='seer'||(boss&&e.seq%3===1)?'orb':boss?'quake':'sweep'
 e.seq++
 e.range=e.attack==='orb'?12:boss?(e.rage?4.1:3.55):2.65
 e.yaw=bearing(e,p)
 transition(e,'windup',boss?(e.rage?.68:.96):e.attack==='orb'?.94:.79)
 emit('warning',e)
}
function launchOrb(p,e,emit){
 const boss=e.kind==='warden',speed=boss?7:5.9
 for(const offset of (boss?(e.rage?[-.68,-.34,0,.34,.68]:[-.38,0,.38]):[0])){
   const yaw=e.yaw+offset
   p.shots.push({owner:e.id,x:e.x,s:e.s,y:e.y+1.14,vx:sin(yaw)*speed,vs:cos(yaw)*speed,life:2.16})
 }
 emit('orb',e)
}
function enemyMind(p,e,dt,emit){
 e.timer+=dt;e.flash=max(0,e.flash-dt*5.8);e.cooldown=max(0,e.cooldown-dt)
 e.progress=e.duration?clamp(e.timer/e.duration):0
 if(!e.hp){e.progress=1-(e.duration?clamp(1-e.timer/e.duration):0);return}
 const f=p.fight,d=dTo(p,e),boss=e.kind==='warden',ranged=e.kind==='seer'
 const near=e.isle===islandAt(p.x,p.s)&&d<(e.guard===0&&e.phase==='idle'?5.86:e.guard<0?6:12)
 const sees=near&&p.y-e.y<2.9&&!p.home&&f.ready
 if(e.phase==='idle'){
   if(!sees){
     const left=dist(e.x,e.s,e.homeX,e.homeS)
     if(left>.04){
       let a=atan2(e.homeX-e.x,e.homeS-e.s)
       moveEnemy(e,sin(a)*dt*2,cos(a)*dt*2);e.yaw=turn(e.yaw,a,dt*7)
     }else if(d<11)e.yaw=turn(e.yaw,bearing(e,p),dt*3)
     return
   }
   transition(e,'chase');e.cooldown=.65
 }
 if(e.phase==='stun'||e.phase==='recover'||e.phase==='strike'){
   if(e.progress>=1){
     if(e.phase==='strike'){transition(e,'recover',boss?(e.rage?.62:.9):.84);e.cooldown=boss?.71:1.04}
     else transition(e,'chase')
   }
   return
 }
 if(e.phase==='windup'){
   if(e.progress<.49)e.yaw=turn(e.yaw,bearing(e,p),dt*7)
   if(e.progress>=1){
     transition(e,'strike',.29)
     if(e.attack==='orb')launchOrb(p,e,emit)
     else{
       emit('pulse',e)
       if(d<=e.range&&abs(e.y-p.y)<(boss?1.28:1.19)&&islandAt(p.x,p.s)===e.isle)injure(p,e,emit)
     }
   }
   return
 }
 if(!sees){
   if(p.home||d>13||e.isle!==islandAt(p.x,p.s)){transition(e,'idle');e.attack=''}
   return
 }
 e.yaw=turn(e.yaw,bearing(e,p),dt*9)
 let ready=d<(ranged?8.8:boss?(e.seq%3===1?8:2.98):2.17)&&e.cooldown<=0&&f.landSafe<=0
 if(ready){startWindup(p,e,emit);return}
 const speed=(boss?(e.rage?3.67:2.85):ranged?2.02:2.56)
 const stop=boss?2.02:ranged?3.62:1.51
 e.speed=d>stop?speed:0
 const a=bearing(e,p)
 if(e.speed)moveEnemy(e,sin(a)*speed*dt,cos(a)*speed*dt)
 if(d<e.radius+.63)moveEnemy(e,-sin(a)*dt*3.2,-cos(a)*dt*3.2)
}
function shots(p,dt,emit){
 for(const o of p.shots){
   o.x+=dt*o.vx;o.s+=dt*o.vs;o.life-=dt
   const floor=height(o.x,o.s)
   if(floor>-8)o.y+=(floor+.93-o.y)*dt*4.5
   if(o.life<=0)continue
   const e=p.enemies[o.owner]
   if(blocks.some(([x,s,r])=>dist(x,s,o.x,o.s)<r)){
     o.life=0;emit('block',o);continue
   }
   if(dTo(o,p)<.78&&o.y>p.y-.05&&o.y<p.y+1.85){
      injure(p,e,emit);o.life=0;emit('block',o)
   }
 }
 if(p.shots.length)p.shots=p.shots.filter(o=>o.life>0)
}
export function tick(p,input,dt,emit){
 const f=p.fight
 if(!f){movePlayer(p,input,dt,emit);return}
 if(input.attack)f.queued=.32
 if(input.dodge)f.dodgeQueue=.19
 if(input.burst)f.burstQueue=.62
 if(f.freeze>0){f.freeze-=dt;return}
 if(p.home>0){
   if(!p.fallen){movePlayer(p,{},dt,emit);return}
   p.home-=dt
   if(p.home<=0){
      p.fallen=false;p.hearts=3
      checkpoint(p,emit)
   }
   return
 }
 if(input.attack||input.burst||input.dodge||input.action||input.jump||hypot(input.x,input.s)>.03)f.ready=true
 for(const k of ['queued','dodgeQueue','burstQueue','comboLeft','perfect','inv','dodgeCD','burstCD','hitsLeft','hitFlash','knock','landSafe'])f[k]=max(0,f[k]-dt)
 if(!f.hitsLeft)f.hits=0
 if(f.pose!=='none'){
   f.poseTime+=dt;f.phase=clamp(f.poseTime/f.duration)
   if((f.pose==='combo'||f.pose==='burst')&&!f.impact&&f.phase>=(f.pose==='burst'?.38:.35)){
     f.impact=true;hitFoes(p,emit)
   }
   if(f.phase>=1){f.pose='none';f.phase=0;f.counter=false}
 }
 if(f.dodgeQueue>0)dodge(p,input,emit)
 if(f.pose==='none'&&p.grounded){
   if(f.burstQueue>0&&f.burstCD<=0){
     f.chargeLeft=.34;f.burstQueue=0;emit('gather')
   }
   if(f.chargeLeft>0){
     f.chargeLeft=max(0,f.chargeLeft-dt);f.charge=1-f.chargeLeft/.34
     if(!f.chargeLeft){f.charge=0;startStrike(p,emit,true)}
   }else if(f.queued||(input.chain&&focusEnemy(p,4.98)))startStrike(p,emit)
 }
 let x=input.x,s=input.s,fast=input.fast,allowed=f.pose==='none'&&!f.chargeLeft
 if(!allowed){x=0;s=0;fast=false}
 const wasGround=p.grounded
 movePlayer(p,{...input,x,s,fast,jump:allowed&&input.jump,action:allowed&&input.action,hold:allowed&&input.hold},dt,emit)
 if(!wasGround&&p.grounded){f.landSafe=.6}
 if(p.home>0)return
 for(const e of p.enemies)enemyMind(p,e,dt,emit)
 shots(p,dt,emit)
 const list=p.enemies.filter(e=>e.hp&&e.phase!=='idle'&&dTo(p,e)<12&&islandAt(p.x,p.s)===e.isle)
 f.engaged=list.length>0
 if(!list.length){f.lock=-1;f.manual=false}
 else if(!list.some(e=>e.id===f.lock)&&!f.manual){
   f.lock=list.reduce((a,b)=>dTo(p,a)<dTo(p,b)?a:b).id
 }
 f.target=f.lock>=0?f.lock:focusEnemy(p)?.id??-1
}
