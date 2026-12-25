import {DECK_LANE} from './scale.js'
// Naval combat is simulated by the same 20 Hz authority as land and air.
// Deck coordinates are relative to the moving hull, including its heading.
import {METRES} from './scale.js'
import {coastDistance,coastZ, HALF_W, HALF_H} from './maps.js'
import {nearestPoint} from './navigation.js'
import {shorePoint} from './islands.js'
import {launchLanding} from './convoy.js'

const clamp=(x,l,h)=>Math.min(h,Math.max(l,x))
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const bearing=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
const forward=(ship,z,x=DECK_LANE)=>({
  x:ship.x+Math.sin(ship.yaw)*z+Math.cos(ship.yaw)*x,
  z:ship.z+Math.cos(ship.yaw)*z-Math.sin(ship.yaw)*x
})
const atSea=e=>e&&e.hp>0&&e.naval
const freeDeck=(g,ship)=>!ship.deckDisabled&&!g.entities.some(u=>u.deck&&u.carrier===ship.id&&u.hp>0)
const smooth=t=>t*t*(3-2*t)

// Local +Z is the slipway. Sample across a pier-width to avoid jitter
// from small shoreline features while placing a new dry dock.
export function dockYaw(map,x,z){
  if(!map.geo)return 0
  const d=coastDistance
  return Math.atan2(d(map,x+28,z)-d(map,x-28,z),d(map,x,z+28)-d(map,x,z-28))
}

export function initShip(e){
  Object.assign(e,{naval:true,vx:0,vz:0,speed:0,launchCooldown:0,torpedoCooldown:0,
    ciwsCooldown:0,specialCooldown:0,submerged:false,cargo:e.kind==='landing'?5:0})
}

export function deployNavy(g,api){
  for(let team=0;team<2;team++){
    const s=team?-1:1
    const ship=(kind,x,z,yaw)=>{
      const r=api.DEFS[kind].r
      const pos=nearestPoint(g.nav,s*x,z,r,true,(a,b)=>g.entities.some(u=>u.naval&&Math.hypot(u.x-a,u.z-b)<r+u.r+30))
      return api.spawn(g,team,kind,pos.x,pos.z,s*yaw)
    }
    const rear=g.map.id===8
    const carrier=ship('carrier',rear?-5000:-2390,rear?3520:2470,1.76)
    carrier.launchCooldown=2.8+team*.36
    if(!rear)api.assign(carrier,'move',-1600*s,2320)
    const jet=api.spawn(g,team,'fighter',carrier.x,carrier.z,carrier.yaw)
    jet.carrier=carrier.id;jet.deck='parked';jet.deckProgress=0
    serviceDeck(g,jet,0,api)
    if(rear){
      ship('destroyer',-3840,2880,1.73)
      ship('destroyer',-4240,4080,1.83)
      ship('submarine',-3200,3840,1.8)
      ship('landing',-5120,coastZ(g.map,-5120*s)+61,Math.PI)
      continue
    }
    const vanguard=ship('destroyer',-470,1650,1.59)
    vanguard.launchCooldown=1.32+team*.48;vanguard.torpedoCooldown=2.15+team*.25
    const escort=ship('destroyer',-1270,1190,1.32)
    escort.launchCooldown=.3+team*.2;escort.torpedoCooldown=4.2+team*.5
    const sub=ship('submarine',-380,2390,1.59)
    sub.torpedoCooldown=.65+team*.23;sub.launchCooldown=3.6
    ship('landing',-960,coastZ(g.map,-960*s)+60,Math.PI)
    // Patrol boats screen the lighter northern flank.
    const scouts=g.entities.filter(u=>u.team===team&&u.kind==='boat')
    for(const [i,e] of scouts.slice(1).entries()){
      e.x=(-190-i*166)*s;e.z=1060-i*155;e.yaw=e.aim=1.52*s
      api.assign(e,'attackMove',320*s,1060-i*155)
    }
  }
}

function deckEvent(g,e,api,phase){
  api.emit(g,e,'deck',{phase,carrier:e.carrier})
}

export const deckClosed='飞行甲板损毁，请先维修航母'
export function deckCommand(g,e,api){
  if(e.deckDisabled||e.deck==='parked'&&g.byId.get(e.carrier)?.deckDisabled)return deckClosed
  if(e.kind==='carrier'){
    const jet=g.entities.find(u=>u.carrier===e.id&&u.deck==='parked'&&u.hp>0)
    if(jet)return deckCommand(g,jet,api)
    if(!freeDeck(g,e))return '甲板起降作业中'
    const next=g.entities.filter(u=>u.team===e.team&&u.kind==='fighter'&&u.hp>0&&!u.deck)
      .sort((a,b)=>distance(e,a)-distance(e,b))[0]
    if(!next)return '请先在航母上生产战斗机'
    next.carrier=e.id
    e=next
  }
  if(e.kind!=='fighter')return '请选择舰载战斗机或航母'
  if(e.deck==='parked'){
    if(!atSea(g.byId.get(e.carrier)))return '航母已失联'
    e.deck='takeoff';e.deckProgress=0
  }else if(e.deck)return '飞机正在起降'
  else{
    const choices=g.entities.filter(u=>u.team===e.team&&u.kind==='carrier'&&atSea(u)&&freeDeck(g,u))
    if(!choices.length&&g.entities.some(u=>u.team===e.team&&u.deckDisabled))return deckClosed
    if(!choices.length)return '无可用甲板，请先让其他战机起飞'
    const ship=choices.find(u=>u.id===e.carrier)||choices.sort((a,b)=>distance(e,a)-distance(e,b))[0]
    e.carrier=ship.id;e.deck='landing';e.deckProgress=0
    // Store a banked approach with a final straight segment astern. Its
    // endpoint and final tangent track the hull even during a course change.
    const duration=clamp((distance(e,forward(ship,-260))+1250)/(api.speed(g,e)*.76),12,175)
    e.approach={x:e.x,y:e.y,z:e.z,yaw:e.yaw,elapsed:0,duration,
      side:Math.cos(ship.yaw)*(e.x-ship.x)-Math.sin(ship.yaw)*(e.z-ship.z)>0?1:-1}
    if(!e.control)api.idle(e)
  }
  deckEvent(g,e,api,e.deck)
  return ''
}

// Called after the hull advances and separation resolves. This avoids
// alternating one-tick lag between a moving carrier and its aircraft.
export function serviceDeck(g,e,dt,api){
  const ship=g.byId.get(e.carrier)
  if(!atSea(ship)){
    if(e.deck==='parked')api.damage(g,{id:e.carrier,team:1-e.team},e,e.hp)
    else{e.deck=null;e.carrier=null;e.altitude=api.DEFS.fighter.altitude}
    return
  }
  if(ship.deckDisabled){
    if(e.deck==='landing'){
      e.deck=e.approach=null
      e.deckProgress=0
      e.altitude=api.DEFS.fighter.altitude
      e.homeX=ship.x;e.homeZ=ship.z
      deckEvent(g,e,api,'waveoff')
      return
    }
    if(e.deck==='takeoff'){
      e.deck='parked';e.deckProgress=0
      deckEvent(g,e,api,'aborted')
    }
  }
  const deck=api.DEFS.carrier.deckHeight
  const start=forward(ship,-72)
  const d=api.DEFS.fighter
  let point=start, y=deck, pitch=0,roll=0,yaw=ship.yaw
  if(e.deck==='parked'){
    e.hp=Math.min(e.maxHp,e.hp+dt*22)
    e.launchCooldown=Math.max(0,e.launchCooldown-dt*2)
    e.flareCooldown=Math.max(0,e.flareCooldown-dt*2)
    if(!ship.deckDisabled&&['move','attack','attackMove'].includes(e.order))deckCommand(g,e,api)
  }
  if(e.deck==='takeoff'){
    const t=e.deckProgress=Math.min(1,e.deckProgress+dt/4.9)
    const z=-72+217*t*t
    point=forward(ship,z)
    y=deck+Math.max(0,z-116)*.22
    pitch=clamp((z-96)*.006,0,.26)
    if(t>=1){
      e.deck=null;e.altitude=d.altitude
      e.homeX=ship.x;e.homeZ=ship.z
      deckEvent(g,e,api,'airborne')
    }
  }else if(e.deck==='landing'){
    if(e.approach){
      const a=e.approach
      a.elapsed+=dt
      const t=Math.min(1,a.elapsed/a.duration),v=1-t
      const end=forward(ship,-260),p1=forward(a,468,0),p2=forward(ship,-745)
      const side=a.side*487*Math.sin(t*Math.PI)**2
      const coord=(axis,delta)=>v**3*a[axis]+3*v*v*t*p1[axis]+3*v*t*t*p2[axis]+t**3*end[axis]+side*delta
      point={x:clamp(coord('x',Math.cos(ship.yaw)),1-HALF_W,HALF_W-1),
        z:clamp(coord('z',-Math.sin(ship.yaw)),1-HALF_H,HALF_H-1)}
      y=a.y+(26.14-a.y)*smooth(t)+80*Math.sin(Math.PI*t)
      const target=t>.92?ship.yaw:bearing(e,point)
      const change=angle(target-e.yaw)
      yaw=angle(e.yaw+clamp(change,-dt*d.turn,dt*d.turn))
      roll=e.roll+(clamp(change*4,-.92,.92)-e.roll)*Math.min(1,dt*5)
      pitch=clamp((y-e.y)/Math.max(.01,distance(e,point)),-.18,.21)
      if(t>=1){
        e.approach=null;e.entryHeight=y
      }
    }else{
      const t=e.deckProgress=Math.min(1,e.deckProgress+dt/4.3)
      const z=-260+188*(1-(1-t)**1.45)
      point=forward(ship,z)
      y=deck+Math.max(0,-104-z)*.065
      pitch=-.12*Math.sin(Math.min(1,t/.65)*Math.PI)
      if(t>=1){
        e.deck='parked';e.deckProgress=0
        deckEvent(g,e,api,'parked')
      }
    }
  }
  e.vx=dt?(point.x-e.x)/dt:0;e.vz=dt?(point.z-e.z)/dt:0
  e.vy=dt?(y-e.y)/dt:0
  e.speed=Math.hypot(e.vx,e.vz);e.moving=e.speed>.1
  Object.assign(e,{...point,y,pitch,roll,yaw,aim:yaw})
}

// Both the command and the model's availability check must agree on the
// entire squad. A partial or blocked landing never spends the ship's cargo.
export function landingPlan(g,e,defs){
  const reach=78,geo=g.map.geo
  if(geo&&coastDistance(g.map,e.x,e.z)>reach)return {error:'请驶至距海滩 '+reach*METRES+' 米内'}
  const lane=e.ramp&&distance(e.ramp.end,e)<2?e.ramp:null
  if(e.autoLand&&!lane)return {error:'登陆编队航行中'}
  const marker=geo?g.map.scenario.approach.findIndex(p=>distance(e,p)<8):-1
  const aim=marker>=0?g.map.scenario.beaches[marker]:geo?shorePoint(g.map,e,-1.5):e
  const beach=lane?.shore||nearestPoint(g.nav,aim.x,aim.z,.6,false)
  if(!beach||distance(e,beach)>reach)return {error:'请驶至距海滩 '+reach*METRES+' 米内'}
  const yaw=lane?.yaw??(geo?bearing(e,beach):Math.PI)
  const dx=geo?Math.sin(yaw):0,dz=geo?Math.cos(yaw):-1
  const landing=[]
  for(const kind of e.manifest||['infantry','infantry','infantry','engineer','medic']){
    const r=defs[kind].r,i=landing.length
    const side=e.manifest?[0,-1,-5,-2.5,.5,3.5,6][i]:(i-2)*2.1
    const run=e.manifest?[15,7.8,2,2,2,2,2][i]:1.7+Math.abs(i-2)*.55
    const pos=nearestPoint(g.nav,beach.x+dx*run-dz*side,beach.z+dz*run+dx*side,r,false,(x,z)=>
      g.entities.some(u=>!u.air&&Math.hypot(u.x-x,u.z-z)<u.r+r+.58)||
      landing.some(v=>Math.hypot(v.x-x,v.z-z)<Math.max(1.7,r+defs[v.kind].r+.6)))
    if(!pos||distance(pos,beach)>(e.manifest?22:11))return {error:'滩头拥挤，请换一处沙滩'}
    landing.push({...pos,kind})
  }
  return {landing,beach,yaw,dx,dz}
}

export function navalSpecial(g,e,api){
  if(e.specialCooldown>1e-6)return '特殊能力冷却中'
  if(e.kind==='submarine'){
    e.submerged=!e.submerged
    e.specialCooldown=3.5
    api.emit(g,e,'special',{submerged:e.submerged})
    return ''
  }
  if(e.kind!=='landing')return '请选择登陆舰或潜艇'
  if(!e.cargo)return '已完成登陆'
  const {error,landing,beach,yaw,dx,dz}=landingPlan(g,e,api.DEFS)
  if(error)return e.ramp&&distance(e,e.ramp.end)>2?launchLanding(g,e,api):error
  if(g.map.geo){
    if(!e.control)api.idle(e)
    e.yaw=yaw;e.thrust=e.rudder=0
  }
  const troops=landing.map(u=>api.spawn(g,e.team,u.kind,u.x,u.z,yaw))
  // Keep the beachhead broad. A compact squad formation would force
  // the two outside riflemen to cut across their own medics.
  for(const [i,u] of troops.entries()){
    u.disembarkUntil=g.time+(e.assault?7.2:4.8)
    if(e.assault){
      Object.assign(u,{landingFrom:e.id,landingSlot:i,landedAt:g.time,unloading:true})
      const zone=g.quartet?.fronts[e.lane]
      if(zone)Object.assign(u,{lane:e.lane,wing:e.wing})
      const enemy=zone?{x:zone.x+94,z:beach.z}:g.map.scenario.bases[1-e.team]
      api.assign(u,'attackMove',enemy.x+(i-3)*3,enemy.z)
      continue
    }
    const lane=(i-2)*1.67,run=28+(i===2?1.5:0)
    const p=nearestPoint(g.nav,u.x+dx*run-dz*lane,u.z+dz*run+dx*lane,u.r,false)
    if(p)api.assign(u,'attackMove',p.x,p.z)
  }
  if(e.assault){e.autoLand=false;e.landedAt=g.time}
  e.cargo=0;api.recalc(g)
  api.emit(g,e,'special',{troops:troops.map(u=>u.id),tx:beach.x,tz:beach.z})
  return ''
}

export function navalLock(state,e,yaw,pitch,torpedo,defs){
  if(!Number.isFinite(yaw)||!Number.isFinite(pitch))return null
  const d=defs[e.kind],range=torpedo?d.torpedoRange:d.launchRange
  if(!range||(!torpedo&&e.submerged))return null
  let best=null,score=Infinity
  for(const u of state.entities){
    if(u.team===e.team||!atSea(u)||u.submerged&&!torpedo)continue
    const def=defs[u.kind],l=distance(e,u)
    if(l>range+def.r)continue
    const delta=Math.abs(angle(bearing(e,u)-yaw))
    const elevation=Math.atan2(u.y+def.height*.46-e.y-d.eye,l)
    const pitchError=torpedo?0:Math.abs(pitch-elevation)
    if(delta>.135+Math.atan2(def.r*.7,l)||pitchError>.18+Math.atan2(def.height*.6,l))continue
    const value=delta+pitchError*.8+l*.0004
    if(value<score){best=u;score=value}
  }
  return best
}

export function fireTorpedo(g,e,target,yaw,api){
  const def=api.DEFS[e.kind],l=def.torpedoRange
  const vx=Math.sin(yaw)*24,vz=Math.cos(yaw)*24
  const p={id:g.projectileId++,source:e.id,kind:e.kind,team:e.team,missile:true,torpedo:true,
    x:e.x,y:e.y-3,z:e.z,vx,vy:0,vz,age:0,flight:l/24+.55,
    target:target?.id??null,tx:target?.x??e.x+l*Math.sin(yaw),tz:target?.z??e.z+l*Math.cos(yaw),
    ty:Math.min(-3,(target?.y||0)+2),radius:6.8,
    strength:(e.kind==='submarine'?385:275)*(1+.2*g.players[e.team].tech.weapons)}
  e.torpedoCooldown=def.torpedoReload
  g.missiles.push(p)
  api.emit(g,e,'missileLaunch',{missile:p.id,torpedo:true,y:p.y,target:p.target,
    tx:p.tx,ty:p.ty,tz:p.tz,radius:p.radius})
}

export function intercept(g,p,api){
  if(p.torpedo||p.age<.15)return false
  for(const e of g.entities){
    if(e.team===p.team||!e.naval||e.hp<=0||e.ciwsCooldown>1e-6)continue
    const d=api.DEFS[e.kind]
    const range=e.assault?122:d.ciwsRange
    if(!range||Math.hypot(distance(p,e),p.y-d.eye)>range)continue
    e.ciwsCooldown=e.assault?7.5:d.ciwsReload
    api.emit(g,e,'intercept',{missile:p.id,target:p.target,source:p.source,y:d.eye,tx:p.x,ty:p.y,tz:p.z})
    return true
  }
  return false
}

export function navalStep(g,e,dt,api){
  const d=api.DEFS[e.kind]
  e.launchCooldown=Math.max(0,e.launchCooldown-dt)
  e.torpedoCooldown=Math.max(0,e.torpedoCooldown-dt)
  e.ciwsCooldown=Math.max(0,e.ciwsCooldown-dt)
  e.specialCooldown=Math.max(0,e.specialCooldown-dt)
  if(e.kind==='submarine')e.y+=clamp((e.submerged?-25:0)-e.y,-dt*2.1,dt*2.1)
  if(e.control||!d.launchRange)return
  let missile=null,torpedo=null,best=Infinity,closest=Infinity
  for(const u of g.entities){
    if(u.team===e.team||!atSea(u))continue
    const l=distance(e,u),r=api.DEFS[u.kind].r
    const score=l-r-(u.id===e.target?100:0)-(u.kind==='carrier'?15:0)-(u.kind==='destroyer'?6:0)
    if(!u.submerged&&score<best&&l<d.launchRange+r){missile=u;best=score}
    const priority=u.id===e.target?-Infinity:score
    if(d.torpedoRange&&priority<closest&&l<d.torpedoRange+r){torpedo=u;closest=priority}
  }
  if(torpedo&&e.torpedoCooldown<1e-6)fireTorpedo(g,e,torpedo,bearing(e,torpedo),api)
  if(missile&&e.launchCooldown<1e-6&&!e.submerged)api.launchMissile(g,e,missile)
}

export function navalAI(g,army,enemy,issue){
  for(const e of army){
    if(e.deck==='parked'&&!g.byId.get(e.carrier)?.deckDisabled&&g.time>1.4)issue({type:'deck',id:e.id})
    if(e.kind==='submarine'&&!e.submerged&&g.time>4.2)issue({type:'special',id:e.id})
    if(e.assault)continue
    if(e.kind==='landing'&&e.cargo&&g.map.geo){
      const {approach,beaches}=g.map.scenario
      const point=approach[enemy.team],first=g.sequence
      if(distance(e,beaches[enemy.team])<88&&issue({type:'special',id:e.id})){
        // Retain the landing animation but replace the short beach order.
        const ids=Array.from({length:g.sequence-first},(_,i)=>first+i)
        issue({type:'attackMove',ids,x:enemy.x,z:enemy.z})
      }else if(e.order==='idle')issue({type:'move',ids:[e.id],x:point.x,z:point.z})
    }else if(e.kind==='landing'&&e.cargo&&g.time>5){
      if(e.z-coastZ(g.map,e.x)<74)issue({type:'special',id:e.id})
      else if(e.order==='idle')issue({type:'move',ids:[e.id],x:enemy.x,z:coastZ(g.map,enemy.x)+61})
    }
    if(e.kind==='carrier'&&g.time>18&&!e.queue.length&&freeDeck(g,e))
      issue({type:'train',kind:'fighter',id:e.id})
  }
}

// A rudder changes course, never strafes. Reverse thrust is available for
// short manoeuvres. Slowing before tight turns keeps heavy hulls off shoals.
export function sail(g,e,dx,dz,speed,dt,api,remaining=Infinity){
  if(e.assault&&e.landedAt!=null&&g.time-e.landedAt<7.2)return false
  const d=api.DEFS[e.kind],mass=d.length/68
  let demand=speed,turn=0
  if(Math.hypot(dx,dz)>.0001){
    const course=Math.atan2(dx,dz)
    let error=angle(course-e.yaw)
    if(Math.abs(error)>2.51&&(e.control||remaining<d.length)){
      error=angle(course+Math.PI-e.yaw)
      demand*=-.57
    }
    const maxRate=clamp(9.2/d.length,.04,.25)
    turn=clamp(error*2.15,-maxRate,maxRate)
    // Leave enough distance to brake into the last waypoint.
    demand=Math.sign(demand)*Math.min(Math.abs(demand),Math.sqrt(4*remaining/Math.sqrt(mass)))
    demand*=Math.max(.065,Math.cos(error))
  }else demand=0
  const blend=1-Math.exp(-dt*5/Math.sqrt(mass))
  e.rudder=(e.rudder||0)+(turn-(e.rudder||0))*blend
  e.yaw=angle(e.yaw+e.rudder*dt)
  const acceleration=(Math.abs(demand)>Math.abs(e.thrust||0)?1.4:2.2)/Math.sqrt(mass)
  e.thrust=(e.thrust||0)+clamp(demand-(e.thrust||0),-acceleration*dt,acceleration*dt)
  const step=clamp(e.thrust*dt,-remaining,remaining)
  e.sailed=true
  if(Math.abs(step)<.00001)return false
  if(!api.slide(g,e,Math.sin(e.yaw)*step,Math.cos(e.yaw)*step)){
    e.thrust=0
    return false
  }
  return true
}
