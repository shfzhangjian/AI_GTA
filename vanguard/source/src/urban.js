// Serialized combat state lives on the authority. The map itself remains
// immutable, so match replays and other rooms never inherit broken buildings.
import {nearestPoint,updateNav} from './navigation.js'
const directions=[[1,0],[0,1],[-1,0],[0,-1]]
const slots=[0,-3,3]
const ready=u=>u.hp>0&&!u.down&&!u.evac&&!u.unloading
const gap=(u,b)=>Math.hypot(u.x-b.x,u.z-b.z)
const wallAt=(b,p)=>Math.abs(p.x-b.x)>Math.abs(p.z-b.z)?(p.x>b.x?0:2):(p.z>b.z?1:3)
const available=(g,id)=>g.map.city?.buildings[id-1]?.bid===id&&!g.nav.fallen.has(id)
const pos=(b,wall,offset,inside)=>{
  const [dx,dz]=directions[wall]
  const d=inside?(dx?b.w:b.d)*.5-.6:b.r+1.45
  return {x:b.x+dx*d-dz*offset,z:b.z+dz*d+dx*offset}
}
export function urbanStart(g){
  if(!g.map.city?.buildings.some(b=>b.bid))return
  g.nav.fallen=new Set()
  g.urban={lots:g.map.city.buildings.filter(b=>b.bid),damage:new Map(),wrecks:[],rubble:[]}
}
export function urbanSnapshot(g){
  const {damage,rubble,wrecks}=g.urban
  return {scars:Array.from(damage,([id,hp])=>({id,hp})),rubble:rubble.map(p=>({...p})),wrecks:wrecks.map(p=>({...p}))}
}

export function windowArc(u,other){
  if(!u.garrison)return true
  const [dx,dz]=directions[u.wall],x=other.x-u.x,z=other.z-u.z
  return dx*x+dz*z>.32*Math.hypot(x,z)
}
export function urbanCover(g,u){
  if(u.garrison)return true
  const city=g.urban
  return city&&(city.wrecks.some(v=>gap(u,v)<6.2)||city.rubble.some(b=>gap(u,b)<b.r+1.6))
}
export function recordWreck(g,e){
  if(!g.urban||!['tank','scout','beam','missile','hauler'].includes(e.kind))return
  if(!g.map.city.districts.some(d=>Math.abs(e.x-d.x)<d.nx*96+105&&Math.abs(e.z-d.z)<d.nz*96+115))return
  const wrecks=g.urban.wrecks
  if(wrecks.some(w=>gap(w,e)<3))return
  wrecks.push({x:e.x,z:e.z,kind:e.kind,yaw:e.yaw,at:g.time})
  if(wrecks.length>58)wrecks.shift()
}
function vacant(g,u,id){
  let free=7
  for(const t of g.entities){
    if(t===u||!ready(t))continue
    if(t.garrison===id||t.entering===id){
      if(t.team!==u.team)return -1
      free&=~(1<<t.seat)
    }
  }
  return free&1?0:free&2?1:free&4?2:-1
}
function exitPoint(g,u,b){
  const p=pos(b,u.wall,slots[u.seat],false)
  return nearestPoint(g.nav,p.x,p.z,u.r,false,(x,z)=>g.entities.some(t=>t!==u&&!t.air&&!t.garrison&&
    (x-t.x)**2+(z-t.z)**2<(u.r+t.r+.12)**2))
}
export function leaveBuilding(g,u){
  if(u.garrison){
    const b=g.map.city.buildings[u.garrison-1]
    const p=exitPoint(g,u,b)
    if(p)Object.assign(u,p)
    u.y=b.y||0
    u.garrison=null
  }
  u.entering=u.wall=u.seat=u.holdUntil=u.door=null
  u.focus=u.route=null
  u.scan=0
}
function takeWindow(g,u,b,api){
  const control=u.control
  api.idle(u)
  u.garrison=b.bid
  u.entering=u.door=null
  const yaw=(1-u.wall)*Math.PI/2
  Object.assign(u,pos(b,u.wall,slots[u.seat],true),{y:(b.y||0)+4.2,yaw,aim:yaw,scan:0})
  if(control){u.order='control';u.control=control;control.yaw=yaw}
  api.emit(g,u,'breach',{bid:b.bid,wall:u.wall})
}

// Reserve a window while approaching an actual doorway. In first person the
// player has to be at the facade. Strategic orders can walk to it first.
export function station(g,u,id,api,wall=null,auto=false){
  if(!g.urban||!ready(u)||u.kind!=='infantry'||u.garrison||u.entering)return false
  const b=g.map.city.buildings[id-1]
  if(!b?.bid||!available(g,id)||gap(u,b)>145)return false
  const seat=vacant(g,u,id)
  if(seat<0)return false
  const side=wall??wallAt(b,u)
  const gate=pos(b,wallAt(b,u),0,false)
  const door=nearestPoint(g.nav,gate.x,gate.z,u.r)
  if(!door||gap(door,b)>b.r+4)return false
  const close=gap(u,door)<4.3||gap(u,b)<b.r+3
  if(u.control&&!close)return false
  Object.assign(u,{entering:id,wall:side,seat,door,expires:g.time+76,autoPost:auto})
  if(close)takeWindow(g,u,b,api)
  else api.assign(u,'move',door.x,door.z)
  return true
}
export function postOrder(g,units,cmd,api){
  if(!g.urban)return '当前区域没有可进驻的楼房'
  let changed=false
  for(const u of units){
    if(u.kind!=='infantry')continue
    if(cmd.type==='exit'){
      if(!u.garrison&&!u.entering)continue
      leaveBuilding(g,u)
      if(!u.control)api.idle(u)
    }else{
      if(!Number.isSafeInteger(cmd.bid)||!station(g,u,cmd.bid,api))continue
    }
    u.directed=true
    changed=true
  }
  return changed?'':'请率步兵靠近空闲楼房，每栋最多 3 人'
}
export function buildingStep(g,u,api){
  if(u.garrison&&u.autoPost&&!u.directed&&g.time>=u.holdUntil){
    leaveBuilding(g,u)
    if(u.column)u.column.dest=-1
  }
  if(!u.entering)return
  const b=g.map.city.buildings[u.entering-1]
  if(!available(g,u.entering)||g.time>=u.expires||u.control||u.evac||u.down){
    leaveBuilding(g,u)
  }else if(gap(u,u.door)<3.8||gap(u,b)<b.r+2.2)takeWindow(g,u,b,api)
  else if(u.order==='idle')api.assign(u,'move',u.door.x,u.door.z)
}

// Use actual blast-to-facade distance, including the height above the roof.
// Only explosive rounds and heavy guns compromise the load-bearing shell.
export function structureHit(g,api,source,impact,amount,radius,primary=0){
  if(!g.urban||!amount||amount<1)return
  const {damage,lots,rubble}=g.urban
  for(const b of lots){
    const id=b.bid
    if(g.nav.fallen.has(id)||Math.abs(b.x-impact.x)>radius+b.w||Math.abs(b.z-impact.z)>radius+b.d)continue
    const d=id===primary?0:Math.hypot(Math.max(0,Math.abs(b.x-impact.x)-b.w*.5),
      Math.max(0,Math.abs(b.z-impact.z)-b.d*.5),Math.max(0,(impact.y||0)-(b.y||0)-b.h))
    if(d>=radius)continue
    const hit=amount*(1-d/radius)**1.6
    if(hit<3)continue
    const prev=damage.get(id)??1
    const hp=Math.max(0,prev-hit/b.integrity)
    if(hp>0){
      damage.set(id,hp)
      api.emit(g,source,'masonry',{bid:id,x:impact.x,z:impact.z,y:impact.y||b.y||0,hp})
      continue
    }
    damage.delete(id)
    g.nav.fallen.add(id)
    const debris={id,at:g.time,x:b.x,z:b.z,r:b.r*.89}
    rubble.push(debris)
    g.opaque=g.opaque.filter(o=>o.bid!==id)
    updateNav(g.nav,g.structures)
    api.emit(g,source,'collapse',{bid:id,x:b.x,z:b.z,y:b.y||0,h:b.h})
    for(const u of g.entities){
      if(u.entering===id){leaveBuilding(g,u);api.idle(u)}
      if(u.garrison!==id)continue
      leaveBuilding(g,u)
      if(u.team!==source.team&&ready(u))api.damage(g,source,u,54)
    }
  }
}
