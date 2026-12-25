// Serialized combat state lives on the authority. The map itself remains
// immutable, so match replays and other rooms never inherit broken buildings.
import {nearestPoint,updateNav} from './navigation.js'
import {plan,gaps,holeKey,normals as directions,cast,walk,door} from './rooms.js'
import {sweep} from './rooms-ai.js'
export {cast as roomCast} from './rooms.js'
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
  g.urban={lots:g.map.city.buildings.filter(b=>b.bid),damage:new Map(),wrecks:[],rubble:[],holes:new Map(),breaches:[]}
}
export function urbanSnapshot(g){
  const {damage,rubble,wrecks}=g.urban
  return {scars:Array.from(damage,([id,hp])=>({id,hp})),rubble:rubble.map(p=>({...p})),wrecks:wrecks.map(p=>({...p})),breaches:g.urban.breaches.map(p=>({...p}))}
}

export function windowArc(u,other,g){
  if(!u.garrison)return true
  const [dx,dz]=directions[u.wall],x=other.x-u.x,z=other.z-u.z
  if(g){
    const d=Math.hypot(x,z)||.001
    const height=e=>e.stance==='prone'?.37:e.stance==='crouch'?.9:1.25
    const sy=u.y+height(u),ty=(other.y??0)+(other.kind?height(other):0)
    return cast(g,u,x/d,z/d,(ty-sy)/d,d,sy)>=d-.01
  }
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
function vacant(g,u,id,assault=false){
  let free=assault?63:7
  for(const t of g.entities){
    if(t===u||!ready(t))continue
    if(t.garrison===id||t.entering===id){
      if(t.team!==u.team){if(!assault)return -1;continue}
      free&=~(1<<t.seat)
    }
  }
  return free?31-Math.clz32(free&-free):-1
}
function exitPoint(g,u,b){
  const p=pos(b,u.wall,slots[u.seat%3],false)
  return nearestPoint(g.nav,p.x,p.z,u.r,false,(x,z)=>g.entities.some(t=>t!==u&&!t.air&&!t.garrison&&
    (x-t.x)**2+(z-t.z)**2<(u.r+t.r+.12)**2))
}
export function leaveBuilding(g,u){
  if(u.garrison){
    const b=g.map.city.buildings[u.garrison-1]
    // Downed survivors are transferred to the medical route. Keep the
    // last position of a fatal casualty for the shot and death events.
    if(u.hp>0){
      const p=exitPoint(g,u,b)
      if(p)Object.assign(u,p)
      u.y=b.y||0
    }
    u.garrison=null
  }
  u.entering=u.wall=u.seat=u.holdUntil=u.door=null
  u.floor=u.stairs=u.sweeping=u.roof=u.walkRoom=u.pathRoom=u.climbing=u.cleared=u.entry=u.waitRoom=null
  u.focus=u.route=null
  u.scan=0
}
function takeWindow(g,u,b,api){
  const control=u.control
  api.idle(u)
  u.garrison=b.bid
  u.entering=u.door=null
  const yaw=(1-u.wall)*Math.PI/2+(u.sweeping?Math.PI:0)
  const floor=u.sweeping?0:1
  Object.assign(u,u.entry??pos(b,u.wall,slots[u.seat],true),{floor,y:(b.y||0)+plan(b).Y[floor],yaw,aim:yaw,scan:0})
  u.waitRoom=g.time+(u.sweeping?u.seat*.57:0)
  u.stairs=u.roof=false
  if(u.sweeping&&u.autoPost)u.holdUntil??=g.time+100
  if(control){u.order='control';u.control=control;control.yaw=yaw}
  api.emit(g,u,'breach',{bid:b.bid,wall:u.wall})
}

// Reserve a window while approaching an actual doorway. In first person the
// player has to be at the facade. Strategic orders can walk to it first.
export function station(g,u,id,api,wall=null,auto=false,assault=false,opening){
  if(!g.urban||!ready(u)||u.kind!=='infantry'||u.garrison||u.entering)return false
  const b=g.map.city.buildings[id-1]
  if(!b?.bid||!available(g,id)||gap(u,b)>145)return false
  const seat=vacant(g,u,id,assault)
  if(seat<0)return false
  const side=wall??wallAt(b,u)
  const gate=pos(b,wallAt(b,u),0,false)
  const door=nearestPoint(g.nav,gate.x,gate.z,u.r)
  if(!door||gap(door,b)>b.r+4)return false
  const close=gap(u,door)<4.3||gap(u,b)<b.r+3
  if(u.control&&!close)return false
  const entry=assault?entryPoint(g,u,b,side,seat,opening):null
  Object.assign(u,{entering:id,wall:side,seat,door,expires:g.time+76,autoPost:auto,sweeping:assault,entry})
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
      if(!Number.isSafeInteger(cmd.bid)||!(cmd.type==='assault'?raid:station)(g,u,cmd.bid,api))continue
    }
    u.directed=true
    changed=true
  }
  return changed?'':cmd.type==='assault'?'请率步兵靠近楼房，每方至多突入 6 人':'请率步兵靠近空闲楼房，每栋最多 3 人'
}
export function buildingStep(g,u,api,dt=.05){
  u.walkRoom=false
  if(u.garrison&&u.autoPost&&!u.directed&&g.time>=u.holdUntil){
    leaveBuilding(g,u)
    if(u.column)u.column.dest=-1
  }
  if(u.garrison&&u.sweeping&&!u.control)sweep(g,u,g.map.city.buildings[u.garrison-1],dt,api,windowArc)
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
      if(hit>=13)breakWalls(g,b,impact,hit,radius)
      damage.set(id,hp)
      api.emit(g,source,'masonry',{bid:id,x:impact.x,z:impact.z,y:impact.y||b.y||0,hp})
      continue
    }
    damage.delete(id)
    g.urban.holes.delete(id)
    g.urban.breaches=g.urban.breaches.filter(p=>p.id!==id)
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

export function raid(g,u,id,api,auto=false){return station(g,u,id,api,null,auto,true)}
function breakWalls(g,b,impact,hit,radius){
  const a=plan(b),id=b.bid,X=impact.x-b.x,Z=impact.z-b.z,y=(impact.y??0)-(b.y||0)
  let floor=0
  while(floor<a.roof-1&&a.Y[floor+1]<y)floor++
  let holes=gaps(g,b)
  const range=Math.min(4.2,Math.max(1.3,radius*.52))
  const candidates=[]
  for(const p of a.walls){
    if(holes?.has(holeKey(floor,p)))continue
    const dist=Math.hypot(Math.max(0,Math.abs(X-p.x)-p.w/2),Math.max(0,Math.abs(Z-p.z)-p.d/2))
    if(dist<range+(p.wall>=0?3.4:0))candidates.push({p,dist})
  }
  candidates.sort((a,b)=>a.dist-b.dist)
  for(const {p,dist} of candidates.slice(0,hit>60?3:hit>28?2:1)){
    if(dist>range&&dist>candidates[0].dist+.05)continue
    if(!holes)g.urban.holes.set(id,holes=new Set())
    holes.add(holeKey(floor,p))
    g.urban.breaches.push({id,part:p.part,floor,x:p.x+b.x,z:p.z+b.z,y:(b.y||0)+a.Y[floor],wall:p.wall,at:g.time})
  }
}
function entryPoint(g,u,b,side,seat,opening){
  const [x,z]=directions[side],offset=seat%2?-.39:.39
  const gap=opening??g.urban.breaches.find(p=>p.id===b.bid&&!p.floor&&p.wall===side)
  const t=gap?(gap.z-b.z)*x-(gap.x-b.x)*z:0
  const p=pos(b,side,t+offset,true),inset=.23+(2-Math.floor(seat/2))*.74
  // A shallow entrance line avoids stacking the entire squad in one spot.
  const length=side===0?Math.min(.69,inset):inset
  return {x:p.x-x*length,z:p.z-z*length}
}
// Enter a ground-floor breach by walking towards it. The exterior navmesh
// stops at the lot's larger bounding disk, before the actual wall.
export function breachEntry(g,u,dx,dz,api){
  if(!g.urban||u.kind!=='infantry'||!u.control)return false
  for(const p of g.urban.breaches){
    if(p.floor||p.wall<0||gap(p,u)>7.5)continue
    const [x,z]=directions[p.wall]
    if((u.x-p.x)*x+(u.z-p.z)*z<0||dx*x+dz*z>=-.15*Math.hypot(dx,dz))continue
    if(Math.abs((u.x-p.x)*z-(u.z-p.z)*x)>1.56)continue
    return station(g,u,p.id,api,p.wall,false,true,p)
  }
  return false
}
export function roomMove(g,u,dx,dz){
  const b=g.map.city.buildings[u.garrison-1],a=plan(b)
  u.pathRoom=u.climbing=null
  if(!u.floor&&!u.stairs){
    const x=u.x-b.x+dx,z=u.z-b.z+dz
    for(const p of a.walls){
      if(p.wall<0)continue
      const [nx,nz]=directions[p.wall]
      if(nx*dx+nz*dz<=0||nx*x+nz*z<(nx?a.W:a.D)-.37)continue
      const t=Math.abs((x-p.x)*nz-(z-p.z)*nx)
      if(t>(nx?p.d:p.w)/2-.33)continue
      if((door(p,0)&&t<=.65)||gaps(g,b)?.has(holeKey(0,p))){
        u.wall=p.wall
        leaveBuilding(g,u)
        return true
      }
    }
  }
  return walk(g,u,b,dx,dz)
}

// City skirmish AI can decide to enter a contested building on its own.
// The four-island campaign deploys its own columns in inland.js.
export function respondInCity(g,army,api){
  if(!g.urban||g.quartet||g.bot.nextBlock>g.time)return
  g.bot.nextBlock=g.time+5
  const foot=army.filter(u=>u.kind==='infantry'&&!u.garrison&&!u.entering&&!u.control&&!u.repairing)
  if(foot.length<2)return
  const occupied=new Set(),assigned=new Set()
  for(const u of g.entities){
    const id=u.garrison||u.entering
    if(id&&ready(u))(u.team===g.bot.team?assigned:occupied).add(id)
  }
  let score=Infinity,choice
  for(const b of g.urban.lots){
    if(assigned.has(b.bid)||!available(g,b.bid))continue
    const contest=occupied.has(b.bid)
    if(!contest&&assigned.size>=2)continue
    const squad=foot.filter(u=>gap(u,b)<(contest?130:63)).sort((u,v)=>gap(u,b)-gap(v,b))
    if(squad.length<2)continue
    if(!contest&&!g.entities.some(u=>u.team!==g.bot.team&&!u.air&&ready(u)&&gap(u,b)<142))continue
    const value=gap(squad[1],b)-(contest?200:0)
    if(value<score){score=value;choice={b,squad:squad.slice(0,contest?5:3)}}
  }
  if(choice)for(const u of choice.squad){
    if(raid(g,u,choice.b.bid,api,true))u.holdUntil=g.time+95
  }
}
