// Full snapshots recover independently after tab throttling or a lost connection.
// The host is the only simulation. A remote tab never submits HP, gold or positions.
import {unit} from '../src/sim.js'
import { IDS, TASK_KEYS, clamp } from '../src/data.js'
const poses=['Idle','Run','Attack','Cast','Skill','Ult','Die']
const types=[...IDS,'core','tower','caster','soldier','siege','wolf','golem','titan','dragon']
const q=v=>Math.round(v*100)
const step=(v)=>v/100
export function packEvent(e){
 const x={...e}
 for(const k of ['u','a','b','target'])if(x[k]?.id)x[k]=x[k].id
 for(const k of ['end','p'])if(x[k])x[k]={x:x[k].x,z:x[k].z}
 return x
}
function activeCall(c){
 return c?[q(c.x),q(c.z),q(c.until)]:null
}
export function snapshot(m,events){
 const rows=m.units.map(u=>{
  let row=[u.id,types.indexOf(u.kind),u.team,q(u.x),q(u.z),q(u.angle),Math.ceil(u.hp),u.max,poses.indexOf(u.pose),u.seq,
    q(u.anim),u.run?1:0,q(Math.min(2,u.dead)),q(u.hit),u.locked?1:0,u.focus?.id||0,q(u.stun)]
  if(u.hero)row.push(u.lv,Math.floor(u.gold),u.bag,u.kills,u.deaths,u.assists,Math.floor(u.xp),u.required,u.cd.map(q),q(u.heal),
   q(u.recall),Math.round(u.shield),q(u.invul),q(u.slow),q(u.attack),q(u.respawn),u.bot?1:0,u.nick||'',u.bot ? TASK_KEYS.indexOf(u.task) : -1)
  return row
 })
 return {op:'state',t:q(m.t),score:m.score,buffs:m.buffs.map(b=>b.map(q)),winner:m.winner,wave:m.wave,rows,
  calls:[activeCall(m.call),activeCall(m.redCall)],until:[q(m.signalAt),q(m.redSignalAt)],
  shrines:m.shrines.map(p=>[p.x,p.z,q(p.cd)]),events}
}
export class RemoteMatch{
 constructor(bridge,index,send){
  this.networked=true;this.bridge=bridge;this.index=index;this.send=send
  this.input={x:0,z:0,fire:false,aim:null};this.all=new Map()
  this.shrines=[];this.t=0;this.winner=null
 }
 apply(packet){
  let map=new Map()
  let units=packet.rows.map(row=>{
   const [id,kind,side,ix,iz,angle,hp,max,pose,seq,anim,run,dead,hit,lock,focus,stun]=row
   let x=step(ix),z=step(iz),u=this.all.get(id)||unit(id,side,types[kind],x,z)
   let snap=Math.abs(x-u.x)+Math.abs(z-u.z)>2.8||!u.hp||this.last==null
   if(snap){u.x=x;u.z=z}
   Object.assign(u,{tx:x,tz:z,angle:step(angle),hp,max,pose:poses[pose],seq,anim:step(anim),run:!!run,
     dead:step(dead),hit:step(hit),locked:!!lock,target:focus,stun:step(stun),boss:kind>=types.length-2})
   if(u.hero){
    const [lv,gold,bag,kills,deaths,assists,xp,required,cd,heal,recall,shield,invul,slow,attack,respawn,bot,nick,task]=row.slice(17)
    Object.assign(u,{lv,gold,bag,kills,deaths,assists,xp,required,cd:cd.map(step),heal:step(heal),recall:step(recall),shield,invul:step(invul),slow:step(slow),attack:step(attack),respawn:step(respawn),bot:!!bot,nick,task:TASK_KEYS[task]})
   }
   map.set(id,u)
   return u
  })
  for(let u of units)u.focus=map.get(u.target)||null
  this.units=units;this.heroes=units.filter(u=>u.hero);this.me=this.heroes[this.index]
  this.buildings=units.filter(u=>u.structure);this.camps=units.filter(u=>u.neutral)
  const team=this.me.team
  this.last=performance.now();this.score=packet.score;this.t=step(packet.t);this.wave=packet.wave;this.winner=packet.winner
  this.buffs=packet.buffs.map(b=>b.map(step))
  let ping=packet.calls[team];this.call=ping?{x:step(ping[0]),z:step(ping[1]),until:step(ping[2])}:null
  this.signalAt=step(packet.until[team])
  this.shrines=packet.shrines.map(([x,z,t],i)=>Object.assign(this.shrines[i]||{x,z},{cd:step(t)}))
  let events=[]
  for(let event of packet.events){
    let e={...event}
    if(e.to!=null&&e.to!==this.me.id)continue
    let missing=false
    for(let k of ['a','b','u','target'])if(typeof e[k]==='number'){
     e[k]=map.get(e[k])||this.all.get(e[k]);if(!e[k])missing=true
    }
    if(missing)continue
    if(e.type==='damage'&&e.a!==this.me&&e.b!==this.me)continue
    if(team===1&&e.type==='banner'&&/^(我方|敌方)/.test(e.title)){
      e.title=e.title.replace(/^(我方|敌方)/,s=>s==='我方'?'敌方':'我方')
      e.bad=!e.bad
      if(e.title.includes('防御塔'))e.sub=e.bad?'注意防守':'全队获得 120 金币'
    }
    events.push(e)
  }
  this.all=map
  return events
 }
 blend(dt){
  // Short, bounded smoothing. Never move through a dash or respawn transition.
  for(let u of this.units){
    let k=1-Math.exp(-dt*(u===this.me?41:26))
    u.x+=(u.tx-u.x)*k;u.z+=(u.tz-u.z)*k
  }
 }
 flush(force=false){
  const {x,z,fire,aim}=this.input
  let controls=[x,z,+fire,aim?Math.round(aim.x*10)/10:null,aim?Math.round(aim.z*10)/10:null]
  let sig=controls.join('/'),now=performance.now()
  if(!force&&(now-this.sentAt<25||sig===this.prev&&now-this.sentAt<275))return
  this.sentAt=now;this.prev=sig;this.send({op:'input',controls})
 }
 command(k,a){this.send({op:'act',k,a})}
 cast(i){this.flush(true);this.command('skill',i)}
 sell(i){this.command('sell',i)}
 buy(i){this.command('buy',i)}
 potion(){this.command('heal')}
 back(){this.command('back')}
 clearTarget(){this.command('clear')}
 rally(){this.command('rally')}
 order(p,attack=false){this.command('move',[p.x,p.z,!!attack])}
}
