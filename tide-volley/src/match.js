import {teamCelebrate,approach,posePartners,reactionRate,gestureEvent} from './celebration.js'
import {moves,diving,blocking,attacking,serving,digging,lift,travel,smooth} from './motions.js'
import {heroes,isSpecial,shieldMove,rescueMove,powerMove,curveMove} from './roster.js'
import {matchup} from './pairs.js'
import {TeamPlay,powered,linked,finishShot} from './teams.js'
export const clamp=(x,l,h)=>Math.min(h,Math.max(l,x))
export const mix=(a,b,t)=>a+(b-a)*t
const rnd=(a,b)=>mix(a,b,Math.random()),pi=Math.PI
export const side=i=>i<2?1:-1
const face=i=>i<2?pi:0
const teammate=i=>i<2?1-i:5-i
export const R=.108,H=2.24
const g=9.81,drag=.255
const vec=(x,y,z)=>({x,y,z})
const member=(x,z,i)=>({x,y:0,z,yaw:face(i),action:'ready',phase:0,speed:0,jump:0,look:0,time:0,vx:0,vz:0,moveX:0,moveZ:0,exitSpeed:0,tx:x,tz:z,step:0,moveAt:0,turn:face(i),miss:0,transition:1,direction:1,plan:null})
const turnDiff=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
export function offset(action,yaw){
 const [x,y,z]=moves[action].offset
 return vec(Math.cos(yaw)*x+Math.sin(yaw)*z,y,-Math.sin(yaw)*x+Math.cos(yaw)*z)
}
export function held(p){
 const o=offset('hold',p.yaw)
 return vec(p.x+o.x,p.y+o.y,p.z+o.z)
}
// The analytic linear-drag solution has the same time base on every device.
const glide=t=>-Math.expm1(-drag*t)/drag
function velocity(a,b,t){
 const m=glide(t)
 return vec((b.x-a.x)/m,(b.y-a.y+g/drag*(t-m))/m,(b.z-a.z)/m)
}
function sample(f,t){
 const m=glide(t),{start:a,v}=f
 const bend=f.bend?f.bend*Math.sin(pi*clamp(t/f.total,0,1)):0
 return vec(a.x+v.x*m+bend,a.y+v.y*m-g/drag*(t-m),a.z+v.z*m)
}
function atHeight(f,height){
 let lo=0,hi=f.total
 for(let j=0;j<23;j++){
  const mid=(lo+hi)*.5
  if(sample(f,mid).y>height)lo=mid
  else hi=mid
 }
 return hi
}
// For a charged press, the opposing attacker drives the ball into the
// blocker’s high hands. Solve for the arc and exact crossing before plant.
function pressCrossing(start){
 const landing=vec(start.x*.34,R,-Math.sign(start.z)*5.63)
 const m=moves.aegis,y=m.offset[1]+m.height
 let lo=.4,hi=.9,cross,point,t
 for(let i=0;i<15;i++){
  t=(lo+hi)/2
  const v=velocity(start,landing,t)
  cross=-Math.log1p(drag*start.z/v.z)/drag
  point=sample({start,v},cross)
  if(point.y<y)lo=t
  else hi=t
 }
 return {point,t,cross}
}
export const durationOfWindow=(action,casual)=>diving(action)?(casual?.66:.49):attacking(action)?(casual?.53:.34):(casual?.57:.36)
export function teamShot(combo,s,aim=0,depth=0){
 const x=aim?aim*Math.max(1.92,Math.abs(combo.x)):s*combo.x
 const z=clamp(combo.z+depth*.74,2.66,7.58)
 return {x,z,t:combo.flight+.026*(z-combo.z)}
}
export const serveTypes=['serve','jumpfloat','float','sky','under']
export const attackTypes=['spike','roll','cut','pokey']
export class Match extends TeamPlay{
 constructor(opts={},emit=()=>{}){
  super()
  this.opts=opts;this.emit=emit;this.score=[0,0];this.server=0;this.t=0;this.rot=0;this.points=0
  this.best=0;this.perfect=0;this.maxRally=0;this.aim=0;this.depth=0;this.done=false
  this.hero=heroes[opts.hero]?opts.hero:0;this.skill=heroes[this.hero].skill
  this.meter=0;this.armed=false;this.serveType='serve';this.style='spike';this.blocks=0;this.saves=0;this.specials=0
  this.initTeams();this.reset()
 }
 reset(){
  this.resetTeams();this.celebration=null
  this.state='wait';this.rally=0;this.flight=null;this.slow=false;this.records=[];this.events=[];this.freeze=0
  this.p=[member(-1.05,4.95,0),member(2.15,3.2,1),member(-1.82,-4.35,2),member(1.88,-4.05,3)]
  const s=this.server,p=this.p[s];p.action='hold';p.z=p.tz=side(s)*8.52
  this.serverAt=this.t;this.ball=held(p);this.aim=0;this.depth=0;this.topspin=0;this.lastHit=this.t-1
  this.defensive=false;this.blockPlan=null;this.powerAt=-100;this.powerKind=null;this.savedAttack=false;this.peak=null;this.landing=null;this.attacks=0;this.returnCount=0
  this.record()
 }
 get input(){
  return this.state==='flight'&&this.flight.i===0&&!this.flight.miss&&!serving(this.flight.action)?this.flight:null
 }
 get left(){return this.flight?this.flight.duration-this.flight.elapsed:1}
 get window(){return durationOfWindow(this.flight?.action,this.opts.easy)}
 get armedAttack(){return this.armed&&attacking(this.skill)}
 get canBlock(){
  const f=this.flight
  return this.state==='flight'&&!this.defensive&&!(this.armed&&rescueMove(this.skill))&&this.t-this.powerAt>1&&f.i>=2&&!f.miss&&
    (moves[f.action].group===3||digging(f.action)||attacking(f.action)&&this.left>.83)
 }
 get canDive(){
  return this.input?.land&&!diving(this.input.action)&&this.input.quality==null&&this.left>.26
 }
 choose(){
  const atServe=this.state==='wait'&&this.server===0
  const a=atServe?serveTypes:attackTypes,k=atServe?'serveType':'style'
  this[k]=a[(a.indexOf(this[k])+1)%a.length]
  if(!atServe&&!linked(this.input?.action)&&attacking(this.input?.action)&&!this.armedAttack&&this.input.quality==null)this.changeAttack(this.style)
  return moves[this[k]].label
 }
 power(){
  if(this.meter<100||this.done||this.paired||this.state==='point')return false
  this.armed=true
  this.prepare()
  return true
 }
 // Queue one signature. Input is consumed only on contact, never on a miss.
 prepare(){
  if(!this.armed||this.state!=='flight')return
  const f=this.input
  if(linked(f?.action))return
  if(shieldMove(this.skill)){
   if(this.canBlock)this.block()
   if(this.blockPlan?.i===0&&!shieldMove(this.blockPlan.kind)&&this.blockPlan.at-this.t>.36){
    this.beginBlock(0,this.flight)
   }
  }else if(f&&attacking(f.action)&&this.armedAttack){
   if(f.action!==this.skill&&this.left>.055)this.changeAttack(this.skill)
  }else if(rescueMove(this.skill)&&f?.land&&digging(f.action)&&!rescueMove(f.action)){
   // A late command can still upgrade a dive already in progress.
   if(f.action==='dive'&&this.left>.04){
    this.p[0].plan.action=f.action=this.skill
    this.planDuel(f.source,0,'save',this.p[0].plan.at,f.end,f.shot)
   }else if(this.left>.39){
    const old=f.quality
    this.receive(f,0,this.skill)
    f.quality=old
   }
  }

 }
 changeAttack(a){
  const f=this.input
  if(!f||!attacking(f.action))return
  const q=this.p[0].plan
  // Short shots use a slightly different wrist position. Move the set
  // endpoint continuously over the final part of the flight.
  const old=offset(f.action,q.yaw),o=offset(a,q.yaw)
  if((o.z!==old.z||o.x!==old.x||o.y!==old.y)&&this.left>.055){
   f.end=vec(f.end.x+o.x-old.x,f.end.y+o.y-old.y,f.end.z+o.z-old.z)
   const remaining=this.left
   f.start={...this.ball};f.v=velocity(f.start,f.end,remaining);f.duration=remaining;f.elapsed=0
  }
  f.action=a;q.action=a;q.anchor={...f.end}
  const guard=this.blockPlan
  if(shieldMove(guard?.kind)&&finishShot(a))this.planDuel(f.i,guard.i,'block',guard.at,guard.plan.anchor,a)
 }
 block(){
  if(!this.canBlock)return false
  this.defensive=true
  const f=this.flight
  this.target(0,clamp(this.p[f.attacker??f.i].x,-1.82,1.82),.58)
  this.target(1,0,4.58)
  if(attacking(f.action)){
   this._clash=null;this.p[1].plan=null
   this.beginBlock(0,f)
  }
  return true
 }
 dive(){
  const f=this.input
  if(!this.canDive)return false
  this.receive(f,0,f.land.z<3.02?'pancake':'dive')
  return true
 }
 hit(){
  if(this.state==='point'){
   if(this.t>this.scoredAt+.35&&!this.done){this.done=true;this.emit('end',this.won)}
   return 'next'
  }
  if(this.focus())return 'focus'
  if(this.state==='wait'&&this.server===0){this.serve();return 'serve'}
  const f=this.input
  if(!f||f.quality!=null)return
  if(this.left>this.window)return 'early'
  f.quality=clamp(1-Math.abs(this.left-.115)/(this.window-.05),.08,1)
  f.aim=this.aim;f.depth=this.depth
  if(attacking(f.action)&&!linked(f.action)){
   this.changeAttack(this.armedAttack?this.skill:this.style==='spike'&&this.aim?
    (Math.sign(f.end.x)===this.aim?'line':'cross'):this.style)
  }
  return 'lock'
 }
 serve(){
  const i=this.server,p=this.p[i],a=i===0?this.serveType:serveTypes[this.points%3]
  const m=moves[a],o=offset(a,p.yaw)
  this.state='flight'
  this.fly(i,a,vec(p.x+o.x,m.height+o.y,p.z+o.z+Math.cos(p.yaw)*travel(a,m.contact)),m.contact*m.length,p.yaw)
  this.flight.quality=.88;this.flight.aim=this.aim;this.flight.depth=this.depth
 }
 target(i,x,z){
  const p=this.p[i]
  p.tx=x;p.tz=side(i)*z;p.turn=face(i)
 }
 // Feet have to reach the takeoff point before airborne root travel begins.
 plan(i,action,end,yaw,at,extra={}){
  const p=this.p[i],m=moves[action],o=offset(action,yaw)
  const entry=clamp(m.contact-(at-this.t)/m.length,0,1)
  const initial=travel(action,entry)
  const step=travel(action,m.contact)-initial
  const x=end.x-o.x,z=end.z-o.z
  p.plan={action,anchor:{...end},at,x,z,yaw,step,initial,begin:at-m.contact*m.length,finish:at+(1-m.contact)*m.length,...extra}
  p.tx=x-step*Math.sin(yaw);p.tz=z-step*Math.cos(yaw);p.turn=yaw
  p.moveAt=this.t
  return p.plan
 }
 fly(i,action,end,duration,yaw){
  const start={...this.ball},v=velocity(start,end,duration)
  this.flight={i,action,start,end,duration,v,elapsed:0,miss:false,quality:null}
  this.plan(i,action,end,yaw,this.t+duration)
  return this.flight
 }
 beginBlock(i,f,allow=true){
  const human=i===0,aiMate=i===1
  const strong=human||!aiMate&&(this.opts.easy?this.points%3===2:this.points%3!==0)
  const skill=this.lineup[i].skill
  const shield=allow&&shieldMove(skill)&&this.ready(i,skill)
  const kind=shield?skill:human&&blocking(this.opts.netStyle)&&!powered(this.opts.netStyle)?this.opts.netStyle:strong?(this.aim&&human?'angleblock':'block'):'softblock'
  const press=shield?pressCrossing(f.end):null
  const jitter=shield?0:human?this.aim*.18:aiMate?(this.attacks===0?.86:rnd(-.81,.81)):rnd(-1.02,1.02)
  const contact=press?.point??vec(f.end.x*.84+jitter,moves[kind].height+moves[kind].offset[1],0)
  const at=this.t+this.left+(press?.cross??.068)
  const plan=this.plan(i,kind,contact,face(i),at)
  this.blockPlan={i,at,x:contact.x,kind,plan,drive:press?.t}
  if(shield)this.planDuel(f.i,i,'block',at,contact,f.action)
 }
 prepareDefense(f){
  const home=f.i>=2,team=home?0:1
  // If both defenders have a skill, spend one. A queued player move
  // takes precedence. Otherwise favor the better counter to this attack.
  const defenders=[2*team,2*team+1].filter(i=>{
   const a=this.lineup[i].skill
   return this.ready(i,a)&&(rescueMove(a)||shieldMove(a))&&!(home&&this.defensive&&i===1&&shieldMove(a))
  })
  const priority=i=>i===0?-5:matchup(this.school(f.i,f.action),this.lineup[i].skill)
  defenders.sort((a,b)=>priority(a)-priority(b))
  const chosen=defenders[0]
  let blocker=home?(this.defensive?0:1):f.end.x<0?2:3
  if(chosen!=null){
   if(shieldMove(this.lineup[chosen].skill))blocker=chosen
   else{
    blocker=teammate(chosen);f.saver=chosen
    this.target(chosen,chosen%2?1.45:-1.45,4.36)
   }
  }
  if(home) this.defensive=blocker===0
  this.beginBlock(blocker,f,chosen===blocker)
 }
 receive(f,i,action){
  const p=this.p[i]
  const d=atHeight(f,moves[action].offset[1])
  const end=sample(f,d)
  let yaw=face(i)+clamp((f.start.x-end.x)*.06,-.24,.24)*-side(i)
  if(diving(action)){
   const dx=end.x-p.x,dz=end.z-p.z
   yaw=Math.hypot(dx,dz)<.92?face(i):Math.atan2(dx,dz)
  }else if(['single','lunge','chicken'].includes(action)){
   const mirror=side(i)*(end.x-p.x)<0
   if(mirror)yaw+=side(i)*1.55
  }
  Object.assign(f,{action,end,duration:d,i})
  const at=this.t+d-f.elapsed
  this.plan(i,action,end,yaw,at)
  if(rescueMove(action))this.planDuel(f.source,i,'save',at,end,f.shot)
 }
 attack(i,action,quality){
  const s=side(i),serve=serving(action),f=this.flight,superShot=finishShot(action)
  const block=serve?null:this.blockPlan
  const shield=shieldMove(block?.kind)
  let x,z,t
  if(i<2){
   const a=f.aim??this.aim,d=f.depth??this.depth
   const error=(1-quality)*rnd(-1.1,1.1)
   x=a*3.1+error;z=5.7+d*1.1
   if(serve){
    t=({serve:1.39,float:1.72,jumpfloat:1.54,sky:2.56,under:1.96})[action]
    z+=rnd(-.18,.18)
   }else{
    z+=(1-quality)*rnd(-.63,.63)
    t=(.836-.424*quality)+.041*(z-5.7)+.014*Math.abs(x-this.ball.x)
    if(powerMove(action)||action==='tandem')t=(action==='tandem'?.261:.277)+.016*Math.abs(x-this.ball.x)+.029*(z-5.7)
    if(curveMove(action)){
     x=(a||-Math.sign(this.ball.x)||1)*3.32;z=5.25+d*.96
     t=.395+.02*(z-5.25)+.009*Math.abs(x-this.ball.x)
    }
    if(action==='cut'){x=3.31*(a||1);z=2.03+d*.5;t=.72}
    if(action==='roll'){x=(a||1)*2.5;t=1.23;z=5.34+d*1.95}
    if(action==='pokey'){x=(a||1)*1.73;t=.878;z=1.68+d*.46}
   }
  }else{
   if(!serve)this.attacks++
   const wide=!serve&&this.attacks===1&&this.points%3===0
   x=wide?2.24:rnd(-3.26,1.62);z=wide?3.83:rnd(4.27,6.54)
   t=serve?1.59:wide?.887:(this.opts.easy?.824:.664)+rnd(-.055,.105)+.03*(z-5.7)
   if(superShot){
    const receiver=this.p[block?teammate(block.i):0]
    x=clamp(receiver.x+(receiver.x<0?.45:-.45),-2.72,2.72);z=6.1
    if(curveMove(action))x=clamp(receiver.x*1.4,-2.76,2.76)
    t=this.opts.easy?.598:.53
   }else if(this.defensive&&!serve){
    x=this.ball.x*.34;z=5.63;t=.54
    if(this.blocks>0&&this.points%3===2){x=-Math.sign(this.ball.x)*3.4;t=.78}
   }else if(action==='roll'||action==='pokey'){t=1.08;z=action==='roll'?6.08:2.24}
  }
  const who=block?teammate(block.i):i>=2?0:x<0?2:3
  const rec=this.p[who]
  const role=this.lineup[who].skill
  const rescue=!shield&&!serve&&rescueMove(role)&&this.ready(who,role)
  const combo=action==='tandem'?this.combos[i>>1]:null
  if(combo){
   const shot=teamShot(combo,s,i===0?f.aim:0,i===0?f.depth:0)
   x=shot.x;z=shot.z;t=shot.t
   if(i>=2)t+=this.opts.easy?.355:.264
  }else if(action==='volt'){
   x=i<2?(f.aim||Math.sign(this.ball.x)||1)*2.46:clamp(rec.x+.65,-2.9,2.9)
   z=6.76;t=i<2?.299+.012*Math.abs(x-this.ball.x):.582
  }else if(action==='dusk'){
   x=i<2?(f.aim||-Math.sign(this.ball.x)||1)*3.16:clamp(rec.x-.65,-2.7,2.7)
   z=i<2?3.49+(f.depth||0)*.64:4.23;t=i<2?.357:.596
  }
  if(shield){x=this.ball.x*.34;z=5.63;t=block.drive}
  else if(rescue){
   x=clamp(rec.x+(rec.x>0?-2.91:2.91),-3.16,3.16);z=4.12;t=superShot?.673:.858
  }
  const landing=vec(x,R,-s*z),start={...this.ball}
  for(let k=0;k<10;k++){
   const v=velocity(start,landing,t),tc=-Math.log(1+drag*start.z/v.z)/drag
   if(sample({start,v},tc).y>H+R+.035)break
   t+=.034
  }
  const v=velocity(start,landing,t)
  const out=this.flight={start,v,elapsed:0,total:t,land:landing,miss:false,quality:null,shot:action,source:i}
  if(combo&&!shield)out.bend=combo.bend*s*(rescue?.5:1)
  if(curveMove(action)&&!shield)out.bend=-Math.sign(x||1)*(rescue?.91:i>=2?.97:Math.min(action==='dusk'?1.32:1.72,4.05-Math.abs(start.x)))
  if(combo&&this._link){this._link.bend=out.bend||0;this._link.flight=out.total}
  this.target(i,i===0?-1.3:(i===2?-1.82:1.82),4.4)
  if(i>=2)this.target(5-i,i===2?1.82:-1.82,4.28)
  else this.target(teammate(i),i===0?1.95:-1.3,i===0?3.25:4.45)
  const intercept=sample(out,atHeight(out,1.1))
  const gap=Math.hypot(rec.x-intercept.x,rec.z-intercept.z+s*.7)
  const width=Math.abs(intercept.x-rec.x)
  const forceDive=i>=2&&!serve&&this.attacks===1&&this.points%3===0&&!superShot
  let pick=gap>2.65||forceDive?(z<3.18?'pancake':'dive'):width>1.78?'lunge':'dig'
  if(i<2&&!serve&&t<.55&&gap>1.74)pick='dive'
  if(serve&&gap<3.12)pick=gap>1.97?'lunge':'dig'
  if(!serve&&gap<1.51&&this.attacks>1)pick=['chicken','tomahawk','single','dig'][this.rally%4]
  if(i>=2&&!serve&&this.attacks===1&&this.points%3===1)pick='lunge'
  if(superShot&&who===0)pick='dig'
  if(who===0&&digging(this.opts.passStyle)&&!powered(this.opts.passStyle))pick=this.opts.passStyle
  if(rescue||!shield&&who===0&&rescueMove(role)&&this.ready(0,role))pick=role
  this.receive(out,who,pick)
  if(block&&!rescue&&!(forceDive&&block.i===1&&!shield)&&(!superShot||shield)&&(shield||block.i<2||this.rally<18)){
   const cross=-Math.log(1+drag*start.z/v.z)/drag
   const wouldCross=sample(out,cross)
   const hand=block.plan.anchor,def=this.p[block.i]
   const strike=block.at-this.t
   // A reachable block ends the incoming free flight at the palms.
   // Solve the short, final arc before the ball leaves the spiker's hand.
   if(Math.abs(wouldCross.x-hand.x)<.26&&Math.abs(wouldCross.y-hand.y)<.224&&
      Math.hypot(def.x-block.plan.x,def.z-block.plan.z)<.21&&strike>.025){
    out.v=velocity(start,hand,strike)
    out.block={...block,cross:strike,at:{...hand}}
   }else if(shield)this._clash=null
  }
  this.blockPlan=null
  if(i<2&&!serve&&!rescue){
   const pressure=(this.opts.easy?.235:.078)+.22*quality+Math.max(0,gap-1.5)*.12+Math.min(.21,this.rally*.019)
   if(superShot||this.rally>=24||Math.random()<pressure*(.4+.60*quality)){
    rec.moveAt=this.t+t*.49;out.beaten=true
    rec.tx+=Math.sign(rec.x-x||1)*.57
   }
  }
  this.topspin=(serve&&action.includes('float')?1.6:superShot?39:serve?14:24)*-s
  if(i===0&&!serve)this.savedAttack=false
 }
 deflect(i,action,end,duration){
  this.flight={i:teammate(i),start:{...this.ball},end,action:'dig',elapsed:0,duration,miss:true,v:velocity(this.ball,end,duration)}
  this.defensive=false
  this.struck(i,action,1)
 }
 reject(f){
  const b=f.block
  f.block=null
  const p=this.p[b.i],o=offset(b.kind,p.yaw)
  const dx=b.at.x-(p.x+o.x),dy=b.at.y-(p.y+o.y)
  const shield=shieldMove(b.kind)
  if(Math.hypot(dx,dy,p.z+o.z)>.012||p.jump<.76){
   if(shield)this._clash=null
   return false
  }
  const s=side(b.i)
  this.ball={...b.at,z:s*.001}
  this.p[f.i].plan=null
  this.target(f.i,s===1?-1:1,4.3)
  if(shield&&this.settleDuel(this.ball)==='break'){
   p.recoilAt=this.t
   const x=clamp(this.ball.x+(this.ball.x>0?-1.63:1.63),-3.76,3.76)
   this.deflect(b.i,b.kind,vec(x,R,s*3.12),.476)
   return true
  }
  if(b.i===0)this.blocks++
  if(b.kind==='softblock'){
   const mate=teammate(b.i)
   this.organize(mate,b.i,vec(clamp(this.ball.x*-.24,-1.3,1.3),1.99,s*2.87),1.21,'set',face(mate)-s*.53)
   this.defensive=false
   this.struck(b.i,b.kind,1)
  }else{
   this.ball.z=-s*.001
   const end=shield?vec(clamp(b.at.x+((b.i===0&&this.aim)||-Math.sign(b.at.x)||1)*1.13,-3.72,3.72),R,-s*3.02):
    vec(clamp(b.at.x+dx*2,-3.8,3.8),R,-s*1.8)
   this.deflect(b.i,b.kind,end,shield?.293:.407)
  }
  return true
 }
 struck(i,action,q){
  this.lastHit=this.t;this.lastTouch=i;this.rally++
  this.maxRally=Math.max(this.maxRally,this.rally)
  const v=this.flight.v
  this.speed=Math.round(3.6*Math.hypot(v.x+(this.flight.bend?pi*this.flight.bend/this.flight.total:0),v.y,v.z))
  const perfect=i===0&&q>=.78&&!serving(action)
  if(perfect)this.perfect++
  if(i===0){
   this.best=Math.max(this.best,this.speed)
   if(diving(action))this.saves++
   if(isSpecial(action)){
    this.armed=false;this.meter=0;this.powerAt=this.t;this.powerKind=action;this.specials++
   }else this.meter=Math.min(100,this.meter+(serving(action)?21:perfect?43:26)+(diving(action)?9:0))
  }
  if(digging(action)||moves[action].group===3)this.topspin=5.1
  const e={kind:'hit',t:this.t,i,action,perfect,speed:this.speed,at:{...this.ball},q}
  this.reward(i,action,perfect)
  this.rememberHighlight(e)
  const yaw=this.p[i].yaw
  this.p[i].exitSpeed=Math.max(0,(v.x+(this.flight.bend?pi*this.flight.bend/this.flight.total:0))*Math.sin(yaw)+v.z*Math.cos(yaw))
  this.events.push(e);this.emit('hit',e)
  if(e.duel)this.freeze=.172
  else if(powered(action))this.freeze=diving(action)?.105:.142
  else if(attacking(action)||blocking(action))this.freeze=perfect?.069:.034
 }
 organize(setter,attacker,end,duration,form,yaw){
  if(this.wantsLink(setter>>1)){
   form='relay';end.y=moves.relay.height+moves.relay.offset[1]
   yaw=face(setter)+side(setter)*Math.sign(end.x)*.65
   duration=Math.max(1.37,duration)
   this.openLink(setter,attacker,this.t+duration,end)
  }
  const f=this.fly(setter,form,end,duration,yaw)
  f.attacker=attacker
 }
 contact(f){
  const {i,action}=f,p=this.p[i],s=side(i)
  const o=offset(action,p.yaw)
  const gap=Math.hypot(p.x+o.x-f.end.x,p.z+o.z-f.end.z)
  if(gap>.012||f.beaten||(i===0&&f.quality==null)){
   if(this._clash&&!this._clash.resolved)this._clash=null
   f.miss=true
   if(i===0)this.emit('miss',gap>.012?'距离太远':'错过触球')
   return
  }
  const q=powered(action)?1:attacking(action)&&i===0&&this.savedAttack?Math.max(.93,f.quality??.83):f.quality??.83
  if(serving(action)||attacking(action))this.attack(i,action,q)
  if(digging(action)){
   if(rescueMove(action)&&finishShot(f.shot)&&this.settleDuel(this.ball)==='break'){
    this.deflect(i,action,vec(clamp(this.ball.x+Math.sin(p.yaw)*1.39,-3.65,3.65),R,s*5.69),.51)
    return
   }
   const setter=teammate(i)
   if(i===0)this.returnCount++
   const x=(setter%2?1.39:-1.39)+(1-q)*rnd(-.57,.57)
   if(rescueMove(action)&&s===1)this.savedAttack=true
   const form=rescueMove(action)?'jumpset':s===1&&moves[this.opts.setStyle]?.group===3&&!powered(this.opts.setStyle)?this.opts.setStyle:['set','bump','backset','jumpset'][(this.points+this.returnCount+(s===1?-1:0)+4)%4]
   const hand=moves[form]
   const end=vec(x,hand.offset[1]+hand.height,s*rnd(1.74,2.28))
   this.target(i,clamp(p.x,-2.1,2.1),3.45)
   const quick=this.readyHitter(setter)&&!this.readyHitter(i)
   if(!this.wantsLink(i>>1)&&(quick||i===0&&this.opts.setStyle==='second'&&!this.armedAttack&&!rescueMove(action))){
    const type=quick?this.lineup[setter].skill:'pokey'
    const m=moves[type],target=vec(x,m.height+m.offset[1],s*.94)
    const next=this.fly(setter,type,target,1.44,face(setter)+s*.14)
    next.aim=-1;next.depth=0;next.second=true
    this.prepareDefense(next)
   }else{
    this.organize(setter,i,end,rescueMove(action)?1.67:diving(action)?1.395:1.21,form,face(i)+Math.sign(x)*s*.89+(form==='backset'?pi:0))
    if(i>=2){
     this.target(this.defensive?0:1,clamp(this.p[i].x,-1.65,1.65),1.14)
     this.target(this.defensive?1:0,-.67,4.52)
    }
   }
  }
  if(moves[action].group===3){
   const attacker=f.attacker
   const x=attacker===0?clamp(this.p[0].x*.61-.71,-2.51,.23):(attacker===2?-1:1)*rnd(1.09,2.04)
   const type=action==='relay'?'tandem':this.readyHitter(attacker)?this.lineup[attacker].skill:attacker===0?this.style:
    this.attacks===0||this.defensive?'spike':['spike','roll','cross','line','pokey'][this.attacks%5]
   const m=moves[type],end=type==='tandem'?this._link.to:vec(x,m.offset[1]+m.height,s*rnd(.79,1.12))
   this.target(i,i%2?1.95:-1.9,3.83)
   const next=this.fly(attacker,type,end,type==='tandem'?this._link.combo.period:1.215,face(attacker)+s*end.x*.085)
   if(s===1)this.defensive=false
   this.prepareDefense(next)
  }
  this.struck(i,action,q)
 }

 tick(dt,axes={}){
  if(this.done)return
  if(this.freeze>0){this.freeze-=dt;return}
  this.prepare()
  const pending=this.input
  if(pending&&powered(pending.action)&&this.left<=.12&&pending.quality==null){
   pending.quality=1;pending.aim=this.aim;pending.depth=this.depth
  }
  const cue=this.specialCue,age=cue?this.t-cue.at:Infinity
  const active=this.input?.action
  this.slow=!!(active&&this.left<=this.window*.76&&this.left>0&&this.opts.bullet)
  let scale=this.slow?(powerMove(active)?.224:attacking(active)?.30:diving(active)?.48:.56):1
  if(this.opts.bullet&&this.t-this.lastHit<.12&&this.lastTouch===0&&attacking(this.events.at(-1)?.action))
   scale=this.t-this.powerAt<.13?.34:.48
  if(this.opts.bullet&&age>-.44&&age<.29){
   this.slow=true
   const into=smooth(-.44,-.09,age),out=smooth(.025,.29,age)
   scale=Math.min(scale,mix(1,.255,into*(1-out)))
  }
  if(this.focusWindow){this.slow=true;scale=Math.min(.237,scale)}
  const five=this.celebration
  if(five&&this.opts.bullet&&this.opts.cinematic)scale=reactionRate(five,this.t)
  dt*=scale
  if(five)for(const h of [five,five.away]){
   const next=h.steps.find(s=>!s.played)
   if(next&&next.at>this.t)dt=Math.min(next.at-this.t,dt)
  }
  if(this.state==='flight'){
   const b=this.flight.block
   if(b&&b.cross>this.flight.elapsed)dt=Math.min(dt,b.cross-this.flight.elapsed)
   if(!this.flight.miss&&this.left>0)dt=Math.min(dt,this.left)
  }
  if(!(dt>0))return
  this.t+=dt
  if(this.state==='wait'){
   this.ball=held(this.p[this.server])
   if(this.server!==0&&this.t-this.serverAt>1.18)this.serve()
  }
  const f=this.flight,ax=axes.x||0,az=axes.z||0
  if(this.state==='flight')f.elapsed+=dt
  this.p.forEach((p,i)=>{
   const previous={face:p.face,gesture:p.gesture,combo:p.combo,festival:p.festival,moveX:p.moveX,moveZ:p.moveZ,exitSpeed:p.exitSpeed,action:p.action,time:p.time,phase:p.phase,speed:p.speed,step:p.step,jump:p.jump,direction:p.direction,look:p.look,miss:p.miss}
   p.time=this.t
   if(p.plan&&p.plan.finish<this.t){
    if(p.plan.plantX===p.tx&&p.plan.plantZ===p.tz){p.tx=p.x;p.tz=p.z}
    p.plan=null
   }
   const q=p.plan,m=q&&moves[q.action],d=q?this.t-q.at:-100
   const act=q&&this.t>=q.begin?q.action:null
   const phase=act?clamp((this.t-q.begin)/m.length,0,1):0
   const jump=act?lift(act,d):0
   const preload=!m?0:m.height?Math.sqrt(m.height/4.905)+.03:diving(q.action)?.418:.074
   if(q&&!q.planted&&d>=-preload){
    q.planted=true
    const adjust=Math.hypot(p.tx-p.x,p.tz-p.z)<.205
    q.adjust=adjust;q.plantTime=this.t
    q.fromX=p.x;q.fromZ=p.z;q.plantX=p.tx;q.plantZ=p.tz
   }
   const manual=i===0&&!this.opts.assist&&!powered(q?.action)&&this.state==='flight'&&!serving(q?.action)&&!blocking(q?.action)&&!this.defensive
   const dx=p.tx-p.x,dz=p.tz-p.z,dist=Math.hypot(dx,dz)
   const cap=q?(powered(q.action)?9.25:i===0?7.8:6.8):this.defensive?5.8:3.9
   let v=0,mx=0,mz=0
   const group=i<2?five:five?.away
   const partner=group&&this.t>=group.start?group.team.indexOf(i):-1
   let encounter
   if(partner>=0){
    encounter=this.t<group.meet?approach(p,group.spots[partner],(this.t-group.start)/(group.meet-group.start),dt):{vx:0,vz:0,yaw:p.yaw}
    mx=encounter.vx;mz=encounter.vz;v=Math.hypot(mx,mz)
   }else if(q?.planted){
    const along=travel(act,phase)-q.initial
    const shift=q.adjust?smooth(q.plantTime,Math.max(q.plantTime+.001,q.at-.006),this.t):0
    p.x=mix(q.fromX,q.plantX,shift)+Math.sin(q.yaw)*along
    p.z=mix(q.fromZ,q.plantZ,shift)+Math.cos(q.yaw)*along
   }else if(this.state!=='point'&&this.t>=p.moveAt){
    if(manual&&!(q&&dist<.89&&-d<preload+.39)){
     const rate=5.88/Math.max(1,Math.hypot(ax,az))
     mx=rate*ax;mz=rate*az
    }else if(dist>.0001){
     const timeLeft=-d-preload
     // Slow the last stride as the athlete reaches the plant.
     const speed=Math.min(cap,dist/Math.max(dt,q?timeLeft>.14?timeLeft-.069:timeLeft*.54:.276))
     mx=dx*speed/dist;mz=dz*speed/dist
    }
    const ease=manual?.044:q?clamp((-d-preload)*.16,.004,.084):.08
    const spring=1-Math.exp(-dt/ease)
    mx=mix(p.vx,mx,spring);mz=mix(p.vz,mz,spring)
    if(!manual&&dist<.035&&mx*dx+mz*dz>0&&Math.hypot(mx,mz)*dt>=dist){mx=dx/dt;mz=dz/dt}
    p.x+=mx*dt;p.z+=mz*dt
    if(manual){p.x=clamp(p.x,-5.1,5.1);p.z=clamp(p.z,.36,8.7)}
    v=Math.hypot(mx,mz)
   }
   p.vx=mx;p.vz=mz
   p.speed=mix(p.speed,v/cap,Math.min(1,dt*17))
   const moving=p.speed>(['shuffle','run','retreat'].includes(previous.action)?.08:.15)
   p.step+=dt*v
   const yaw=encounter?encounter.yaw:q?q.yaw:p.turn+(moving?clamp(dx*-.5*side(i),-.82,.82):0)
   p.yaw+=clamp(turnDiff(p.yaw,yaw)*Math.min(1,dt*(q&&d>-.16?32:13)),-dt*(q?14:8),dt*(q?14:8))
   p.moveX=mx*Math.cos(p.yaw)-mz*Math.sin(p.yaw)
   p.moveZ=mx*Math.sin(p.yaw)+mz*Math.cos(p.yaw)
   if(v>.15&&Math.abs(mx)>.16)p.direction=Math.sign(-mx*side(i))||1
   const locomotion=Math.abs(mx)>Math.abs(mz)*(previous.action==='shuffle'?1.05:1.39)?'shuffle':mz*side(i)>.1?'retreat':'run'
   p.action=act||(this.state==='wait'&&i===this.server?'hold':moving?locomotion:'ready')
   p.combo=linked(p.action)?this.combos[i>>1]:null
   p.jump=jump;p.y=jump*(m?.height||0);p.phase=phase
   const missed=f&&f.i===i&&(f.beaten||f.miss||i===0&&f.quality==null&&this.left<.035)
   p.miss=mix(p.miss,missed?1:0,Math.min(1,dt*19))
   p.look=mix(p.look,clamp((this.ball.y-1.5)/Math.max(1,Math.hypot(this.ball.x-p.x,this.ball.z-p.z)),-.46,1),1-Math.exp(-dt*14))
   if(partner>=0)posePartners(p,partner,group,this.t)
   if(previous.action!==p.action){
    p.exitSpeed=0;p.recoilAt=undefined
    p.from=previous;p.changedAt=this.t
    const span=diving(previous.action)?.18:p.action==='cheer'?.21:.134
    p.blendTime=q&&d<0?Math.min(span,Math.max(.001,-d-.045)):span
   }
   if(p.from){
    const elapsed=this.t-p.changedAt
    p.transition=smooth(0,p.blendTime,elapsed)
    if(['shuffle','run','retreat'].includes(p.from.action))p.from={...p.from,step:p.step,time:p.time,speed:mix(p.from.speed,p.speed,dt*11)}
    if(p.transition>=1)p.from=null
   }
  })
  if(this.state==='flight'){
   const before=this.ball
   this.ball=sample(f,f.elapsed)
   if(before.z*this.ball.z<0&&Math.abs(this.ball.x)<4.25&&this.ball.y<=H+R){
    const at=this.ball;at.z=side(this.lastTouch)*.13
    this.flight={...f,start:at,v:vec(f.v.x*.27,-1.6,-.15*f.v.z),miss:true,elapsed:0,block:null}
    this.emit('net',at)
   }else if(!(f.block&&f.elapsed>=f.block.cross&&this.reject(f))&&!f.miss&&f.elapsed>=f.duration){
    this.ball={...f.end};this.contact(f)
   }
   if(this.ball.y<=R)this.scorePoint()
  }else if(this.state==='point'){
   const b=this.ball
   b.x+=this.bounce.x*dt;b.z+=this.bounce.z*dt;this.bounce.y-=g*dt;b.y+=this.bounce.y*dt
   if(b.y<R){b.y=R;this.bounce.y*=-.30;this.bounce.x*=.46;this.bounce.z*=.46}
   for(const h of [five,five.away])for(const step of h.steps)if(!step.played&&this.t>=step.at){
    step.played=true
    this.emit('gesture',gestureEvent(h,step))
   }
   if(this.t>=five.end){this.done=true;this.emit('end',this.won)}
  }
  this.rot+=this.topspin*dt
  if((!five||this.t-this.scoredAt<=.52)&&(!this.records.length||this.t-this.records.at(-1).t>=.016||this.t===this.lastHit))this.record()
 }
 scorePoint(){
  const b=this.ball,f=this.flight
  b.y=R;this.landing={...b,t:this.t}
  if(this.link&&this.t>this.link.at)this.link.landing=this.landing
  const out=Math.abs(b.x)>4||Math.abs(b.z)>8
  this.won=out?-side(this.lastTouch):(b.z>0?-1:1)
  this.score[this.won===1?0:1]++;this.points++;this.scoredAt=this.t
  this.bounce=vec(f.v.x*.21,1.72,f.v.z*.21);this.topspin*=.4;this.state='point'
  this.celebration=teamCelebrate(this)
  this.events.push({kind:'sand',t:this.t,at:{...b}})
  this.emit('point',{out,at:{...b},won:this.won})
 }
 record(){
  this.records.push({t:this.t,cue:this.specialCue,link:this.link,clash:this.clash,rot:this.rot,ball:{...this.ball},p:this.p.map(a=>({...a,plan:null}))})
  if(this.records.length>450)this.records.shift()
  const t=this.highlight?.e.t
  if(t!=null&&!this.peak&&this.t-t>1.65)
   this.peak={frames:this.records.slice(),events:this.events.slice(),t}
 }
 next(){
  this.server=this.won===1?0:(this.points%2)+2;this.done=false;this.reset()
 }
}
export function playback(frames,t){
 let j=frames.findIndex(f=>f.t>t)
 if(j<0)return frames.at(-1)
 if(!j)return frames[0]
 const a=frames[j-1],b=frames[j],u=(t-a.t)/(b.t-a.t)
 function blend(x,y,keys){
  const r={...(u>.5?y:x)}
  for(const k of keys)r[k]=mix(x[k],y[k],u)
  return r
 }
 return {...(u>.5?b:a),t,rot:mix(a.rot,b.rot,u),ball:blend(a.ball,b.ball,['x','y','z']),
  p:a.p.map((p,i)=>blend(p,b.p[i],['x','y','z','yaw','speed','jump','time','look','step','miss','moveX','moveZ',...(p.action===b.p[i].action&&p.gesture?.kind===b.p[i].gesture?.kind?['phase','transition']:[])]))}
}
