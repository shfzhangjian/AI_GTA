import {drive} from './ground-drive.js'
// Field units are controlled by the authoritative simulation. No renderer
// coordinates, wall-clock timers or local random numbers influence a shot.
import {canStand} from './navigation.js'

export const kits={uav:'无人机组',aa:'单兵防空',jam:'电子干扰',at:'反装甲手',rifle:'步枪手'}
export const poses={auto:'自动姿态',stand:'站立',crouch:'蹲伏',prone:'卧倒'}
export const armored=u=>u.kind==='tank'||u.kind==='scout'||u.kind==='beam'
export const infantry=u=>u.kind==='infantry'||u.kind==='medic'||u.kind==='engineer'
const ready=u=>u&&u.hp>0&&!u.down&&!u.evac&&!u.unloading&&!u.submerged&&u.progress>=1
const ground=u=>ready(u)&&!u.air&&!u.naval&&!u.garrison&&!u.entering&&!u.control
const range2=(u,v)=>(u.x-v.x)**2+(u.z-v.z)**2
export const sightHeight=(u,d)=>u.stance==='prone'?.37:u.stance==='crouch'?.9:d.eye
export const height=(u,d)=>u.stance==='prone'?.52:u.stance==='crouch'?1.02:d.height
const kitCost={at:85,aa:100,uav:135,jam:95,rifle:0}
export function squadOrder(g,team,units,cmd){
  const group=units.filter(u=>u.kind==='infantry'&&!(u.disembarkUntil>g.time))
  if(!group.length)return '请先选中步兵'
  if(cmd.type==='stance'){
    if(typeof cmd.pose!=='string'||!Object.hasOwn(poses,cmd.pose))return '未知姿态'
    for(const u of group){
      u.pose=cmd.pose
      u.stance=cmd.pose==='auto'?'stand':cmd.pose
    }
    return ''
  }
  if(typeof cmd.kit!=='string'||!Object.hasOwn(kitCost,cmd.kit))return '未知装备'
  // One specialist per four soldiers. The remaining riflemen stay with them.
  const equip=group.filter((_,i)=>cmd.kit==='rifle'||i%4===0).filter(e=>e.kit!==cmd.kit)
  const cost=equip.length*kitCost[cmd.kit]
  if(g.players[team].credits<cost)return '晶矿不足，每组需要 '+kitCost[cmd.kit]+' 晶矿'
  g.players[team].credits-=cost
  for(const u of equip){
    u.kit=cmd.kit
    u.needATUntil=0;u.scan=0
    u.kitAt=Math.max(u.kitAt||0,g.time+1.2)
  }
  return ''
}
export function squadSnapshot(g,e){
  return {
    ...(e.squad&&{squad:e.squad}),
    ...(e.stance&&{stance:e.stance,pose:e.pose||'auto'}),
    ...(e.kit&&{kit:e.kit,kitWait:Math.ceil(Math.max(0,(e.kitAt||0)-g.time)),link:e.link||0}),
    ...(e.operator&&{operator:e.operator,designated:e.designated}),
    ...(e.blockedUntil>g.time&&{blocked:true})
  }
}
// Ray against the friendly silhouette, interpolating elevation from muzzle
// to impact. The slight margin includes the rifleman's shoulders.
export function obstructed(g,u,x,y,z,defs,explosion=0){
  const dx=x-u.x,dz=z-u.z,l2=dx*dx+dz*dz
  if(l2<.002)return false
  const start=u.y+sightHeight(u,defs[u.kind])
  for(const f of g.entities){
    if(f===u||f.team!==u.team||f.hp<=0||f.submerged||f.deck||f.evac||f.unloading)continue
    const d=defs[f.kind]
    if(d.building||f.naval)continue
    const rx=f.x-u.x,rz=f.z-u.z
    const w=infantry(f)?.39:Math.max(.4,(d.width||f.r*1.42)*.5)
    if(explosion&&Math.abs(y-f.y)<explosion+1&&(f.x-x)**2+(f.z-z)**2<(explosion+w)**2)return true
    const t=(rx*dx+rz*dz)/l2
    if(t<=0||t>=1)continue
    if((rx-t*dx)**2+(rz-t*dz)**2>(w+.07)**2)continue
    const at=start+t*(y-start)
    if(at>=f.y-.06&&at<=f.y+(f.down?.32:height(f,d))+.06)return true
  }
  return false
}
export function cease(g,u,v){
  u.blockedUntil=g.time+.38
  u.obstructed=v?.id
  u.scan=0
  if(!u.control&&v&&ground(u)){
    const r=Math.hypot(v.x-u.x,v.z-u.z)||1,k=(u.id%2?1:-1)/r
    u.shunt={x:(v.z-u.z)*k,z:(u.x-v.x)*k,until:g.time+.49}
  }
  u.cooldown=.14
}
export function adjust(g,u,dt,api){
  if(!ground(u)||u.repairing||u.wave&&u.order==='idle')return
  const sh=u.shunt
  if(sh&&g.time<sh.until){
    if(armored(u)){
      if(u.droveAt!==g.tick)drive(g,u,sh.x,sh.z,api.speed(g,u)*.55,dt)
      return
    }
    const d=api.speed(g,u)*dt*.8
    if(api.slide(g,u,sh.x*d,sh.z*d))u.moving=true
  }else if(u.shelter&&u.shelter.until>g.time&&u.order!=='move'){
    const dx=u.shelter.x-u.x,dz=u.shelter.z-u.z,r=Math.hypot(dx,dz)
    if(r>.18){
      const d=Math.min(r,dt*api.speed(g,u))/r
      if(api.slide(g,u,dx*d,dz*d))u.moving=true
    }
  }
}
function findShelter(g,u,enemy){
  let dest,best=10
  const tryEdge=(b,r)=>{
    if(Math.abs(b.x-u.x)>r+10||Math.abs(b.z-u.z)>r+10)return
    const dx=b.x-enemy.x,dz=b.z-enemy.z,n=Math.hypot(dx,dz)||1
    const side=u.id%2?1:-1
    const x=b.x+((r+.62)*dx-.64*side*dz)/n,z=b.z+((r+.62)*dz+.64*side*dx)/n
    const d=Math.hypot(x-u.x,z-u.z)
    if(d<best&&canStand(g.nav,x,z,u.r)){dest={x,z,until:g.time+3.6};best=d}
  }
  for(const b of g.map.city?.barricades||[])tryEdge(b,1.3)
  for(const b of g.map.city?.wrecks||[])tryEdge(b,2.35)
  for(const b of g.urban?.wrecks||[])tryEdge(b,3.5)
  for(const b of g.urban?.rubble||[])tryEdge(b,b.r)
  if(dest)u.shelter=dest
}
// Local fire teams keep their original route and separate armor from foot
// troops. Share a live contact, never an old location or a dead target.
export function groupStep(g,api){
  const teams=[]
  for(const u of g.entities){
    if(!ready(u)||!armored(u)&&u.kind!=='infantry')continue
    const vehicle=armored(u),exposed=u.hitUntil>g.time
    if(!vehicle){
      const prone=!u.garrison&&exposed&&!u.moving&&u.hp<u.maxHp*.78
      u.stance=u.pose&&u.pose!=='auto'?u.pose:
        u.control||u.garrison||u.order==='move'?'stand':prone?'prone':(exposed||u.focus&&!u.moving&&api.covered(g,u))?'crouch':'stand'
    }
    if(!ground(u)){u.squad=u.contact=null;continue}
    const size=vehicle?3:5,r=vehicle?68:24
    let group=teams.find(t=>t.vehicle===vehicle&&t.lead.team===u.team&&t.members.length<size&&range2(t.lead,u)<r*r)
    if(!group){group={lead:u,vehicle,members:[]};teams.push(group)}
    group.members.push(u)
    const foe=g.byId.get(u.focus)
    if(ready(foe)&&foe.team!==u.team){
      if(!group.enemy||foe.hp<group.enemy.hp)group.enemy=foe
      if(!vehicle&&exposed&&u.order!=='move'&&!api.covered(g,u)&&!(u.shelter?.until>g.time))findShelter(g,u,foe)
    }
  }
  for(const t of teams)for(const u of t.members){
    u.squad=t.lead.id
    u.contact=t.enemy?.id
  }
}
const seek=(g,u,filter,limit)=>{
  let best,score=limit*limit
  for(const v of g.entities){
    if(v.team===u.team||!ready(v)||!filter(v))continue
    const r=range2(u,v)+(u.y-v.y)**2
    if(r<=score){score=r;best=v}
  }
  return best
}
export function kitStep(g,u,api){
  if(!u.kit||u.kit==='rifle'||u.kit==='at'||u.kitAt>g.time||u.garrison&&!u.roof||u.disembarkUntil>g.time)return
  u.kitAt=g.time+.37
  if(u.kit==='jam'){
    const v=seek(g,u,v=>v.kind==='drone',137)
    if(!v)return
    v.jammed=g.time+2.8
    u.kitAt=g.time+.75
    api.emit(g,u,'scramble',{target:v.id,tx:v.x,ty:v.y,tz:v.z})
    api.damage(g,u,v,62)
  }else if(u.kit==='aa'){
    const v=seek(g,u,v=>v.air&&!v.deck&&v.kind!=='drone'&&!v.ecm,720)
    if(!v||obstructed(g,u,v.x,v.y+1,v.z,api.DEFS))return
    u.kitAt=g.time+14
    api.launchMissile(g,u,v,null,null,{radius:7,warhead:128})
  }else if(u.kit==='uav'){
    if(ready(g.byId.get(u.link)))return
    const vehicle=v=>armored(v)||v.kind==='missile'
    const focus=g.byId.get(u.target)
    const v=ready(focus)&&vehicle(focus)&&focus.team!==u.team&&range2(u,focus)<460**2?focus:seek(g,u,vehicle,460)
    if(!v)return
    const d=api.spawn(g,u.team,'drone',u.x,u.z,u.yaw)
    Object.assign(d,{operator:u.id,designated:v.id,y:u.y+2.2,order:'attack',target:v.id,sortie:g.time,homeY:u.y})
    u.link=d.id;u.kitAt=g.time+24
    api.emit(g,u,'sortie',{drone:d.id,target:v.id,tx:v.x,ty:v.y,tz:v.z})
    api.recalc(g)
  }
}
export function droneStep(g,u,dt,api){
  const v=g.byId.get(u.designated),operator=g.byId.get(u.operator)
  if(!ready(v)||!ready(operator)||operator.kit!=='uav'||g.time-u.sortie>29){
    u.hp=0
    api.emit(g,u,'recall')
    return
  }
  if(u.jammed>g.time){u.vx=u.vz=u.speed=0;u.moving=false;return}
  const dx=v.x-u.x,dz=v.z-u.z,r=Math.hypot(dx,dz)
  const goal=Math.min(Math.max(v.y,u.homeY)+64,v.y+8+r*.55)
  u.vy=Math.max(-29,Math.min(23,(goal-u.y)*3))
  u.y+=u.vy*dt
  u.speed=Math.min(32,r/dt,Math.max(1.1,(g.time-u.sortie)*13))
  u.vx=u.speed*dx/(r||1);u.vz=u.speed*dz/(r||1)
  u.x+=u.vx*dt;u.z+=u.vz*dt
  u.yaw=u.aim=Math.atan2(dx,dz)
  u.pitch=Math.atan2(u.vy,u.speed)*.55;u.moving=true
  for(const b of g.opaque)if(b.h>u.y&&(u.x-b.x)**2+(u.z-b.z)**2<b.r*b.r*.76){
    u.hp=0;api.emit(g,u,'death',{yaw:u.yaw});return
  }
  if(r<32&&u.y-v.y<31&&!obstructed(g,u,v.x,v.y+1,v.z,api.DEFS,5.5)){
    api.launchMissile(g,u,v,null,null,{radius:5.5,warhead:172})
    u.hp=0
  }
}
