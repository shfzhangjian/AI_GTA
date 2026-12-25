// Aircraft have independent flight and weapon systems. Ground pathfinding does
// not apply to them. All trajectories run here on the authority at 20 Hz.
import {windowArc} from './urban.js'
import {HALF_W,HALF_H,groundHeight} from './maps.js'

const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a))
const course=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const airborne=u=>u?.air===true
const usable=u=>u && u.hp>0 && !u.down && !u.submerged && u.deck!=='parked'

export function initFlight(e,d){
  const speed=e.kind==='heli'?0:d.speed*.77
  Object.assign(e,{air:true,y:d.altitude,speed,homeX:e.x,homeZ:e.z,
    vx:Math.sin(e.yaw)*speed,vz:Math.cos(e.yaw)*speed,vy:0,
    altitude:d.altitude,pitch:0,roll:0,launchCooldown:0,flareCooldown:0,ecm:0})
  return e
}

export function bombImpact(e){
  const vy=e.vy||0,time=(vy+Math.sqrt(vy*vy+15.696*Math.max(.1,e.y-.09)))/7.848
  return {x:e.x+e.vx*time,z:e.z+e.vz*time,time}
}

export function deployFlare(g,e,emit){
  e.flareCooldown=10
  e.ecm=2
  // Send each seeker to a separate decoy trajectory astern. A missile
  // already close enough can still produce splash damage.
  let i=0
  for(const p of g.missiles){
    if(p.target!==e.id)continue
    p.lost=true
    p.target=null
    const a=e.yaw+Math.PI+(i++%2?-.63:.63)
    p.tx=e.x+Math.sin(a)*196
    p.tz=e.z+Math.cos(a)*196
    p.ty=Math.max(.15,e.y-24)
  }
  emit(g,e,'flare',{y:e.y+.65,yaw:e.yaw})
}

// A valid designation is not necessarily visible through a window.
// Respect the partition and ceiling tests used by troops on the ground.
export function airContact(g,e,target){
  return usable(target)&&(!target.garrison||windowArc(target,e,g))
}
function selectTarget(g,e,api){
  const d=api.DEFS[e.kind]
  const designated=g.byId.get(e.target)
  if(airContact(g,e,designated))return designated
  let best=null,score=Infinity
  const from=e.order==='idle'?{x:e.homeX,z:e.homeZ}:e
  const radius=e.order==='idle'?d.launchRange*.69:d.launchRange
  for(const u of g.entities){
    if(u.team===e.team||!usable(u)||dist(from,u)>radius+u.r)continue
    if(g.quartet?.inland&&u.team&&u.kind==='hq')continue
    const air=airborne(u),def=api.DEFS[u.kind]
    if(e.kind==='bomber'&&air)continue
    const s=dist(e,u)+(e.kind==='fighter'&&air?-1450:0)
      +(e.kind==='bomber'&&def.building?-460:0)
      +(u.kind==='sam'?-380:0)+(e.focus===u.id?-145:0)
    if(s<score&&airContact(g,e,u)){best=u;score=s}
  }
  return best
}

function raiseFloor(g,e,defs){
  let min=e.kind==='heli'?6:18
  // Look ahead and begin climbing before the actual rock face or roof.
  // Stay centered above narrow gaps where the wing tips could clip a cliff.
  const look=1.9
  const tx=e.vx*look,tz=e.vz*look,len=tx*tx+tz*tz
  if(g.map.geo){
    const clearance=min
    for(let i=0;i<=10;i++){
      const k=i/10
      min=Math.max(min,groundHeight(g.map,e.x+tx*k,e.z+tz*k)+clearance-k*4)
    }
  }
  for(const list of [g.map.obstacles,g.structures])for(const o of list){
    const dx=o.x-e.x,dz=o.z-e.z,r=o.r+e.r
    if(Math.abs(dx)>Math.abs(tx)+r || Math.abs(dz)>Math.abs(tz)+r)continue
    const f=clamp((dx*tx+dz*tz)/Math.max(.0001,len),0,1)
    if((dx-tx*f)**2+(dz-tz*f)**2>=r*r)continue
    const h=o.kind?defs[o.kind].height+o.y:(o.soft?6:o.h||4)
    min=Math.max(min,h+6-f*10)
  }
  return min
}

function steer(g,e,dt,api,target,control) {
  const d=api.DEFS[e.kind],heli=e.kind==='heli'
  const max=api.speed(g,e)
  let yaw=e.yaw,throttle=heli?0:.72
  let vx=0,vz=0
  if(control){
    const c=control
    const right=-c.dx*Math.cos(c.yaw)+c.dz*Math.sin(c.yaw)
    const forward=c.dx*Math.sin(c.yaw)+c.dz*Math.cos(c.yaw)
    yaw=c.yaw-(heli?0:.6*right)
    if(heli){
      vx=c.dx*max*(c.aim?.62:1);vz=c.dz*max*(c.aim?.62:1)
    }else throttle=clamp(.73+forward*.27,.46,1)
    e.altitude=clamp(e.altitude+c.climb*dt*(heli?12:44),heli?6:18,heli?650:1450)
  }else{
    // Fixed-wing aircraft patrol in a bank around their rally point. The
    // minimum throttle and finite turn rate carry them past each target.
    const moving=e.order==='move'||e.order==='attackMove'
    const attacking=target && e.order!=='move'
    const dest=attacking?target:moving?{x:e.tx,z:e.tz}:{x:e.homeX,z:e.homeZ}
    const distance=dist(e,dest)
    if(moving && !attacking && distance<(heli?18:410)){
      e.homeX=e.tx;e.homeZ=e.tz
      api.idle(e)
    }
    if(heli){
      const delta=distance-(attacking?422:0)
      const v=clamp(delta*.39,-max*.38,max)
      if(distance>.12)yaw=course(e,dest)
      vx=Math.sin(yaw)*v;vz=Math.cos(yaw)*v
    }else if(!attacking&&!moving) {
      const orbit=e.kind==='fighter'?643:695
      yaw=course(e,dest)+(e.team?-1:1)*clamp(Math.PI/2+(orbit-distance)*.002,.35,2.8)
    }else{
      yaw=course(e,dest)
      throttle=attacking?.86:1
    }
    e.altitude=d.altitude+(e.ecm>0?55:0)
  }
  // Automatic recovery begins early enough to bank along the map edge.
  const margin=heli?85:805
  if((Math.abs(e.x)>HALF_W-margin&&e.x*Math.sin(yaw)>0)||
     (Math.abs(e.z)>HALF_H-margin&&e.z*Math.cos(yaw)>0)){
    yaw=Math.atan2(-e.x,-e.z)
    if(heli){vx=Math.sin(yaw)*max*.55;vz=Math.cos(yaw)*max*.55}
  }
  const rate=clamp(turn(yaw-e.yaw)*3.2,-d.turn,d.turn)
  e.yaw=turn(e.yaw+rate*dt)
  if(!heli){vx=Math.sin(e.yaw)*max*throttle;vz=Math.cos(e.yaw)*max*throttle}
  const blend=1-Math.exp(-dt*(heli?1.3:2.8))
  if(heli){
    const fraction=Math.min(1,dt*9/(Math.hypot(vx-e.vx,vz-e.vz)||1))
    e.vx+=(vx-e.vx)*fraction;e.vz+=(vz-e.vz)*fraction
  }else{
    const speed=e.speed+clamp(max*throttle-e.speed,-dt*19,dt*14)
    e.vx=Math.sin(e.yaw)*speed;e.vz=Math.cos(e.yaw)*speed
  }
  e.speed=Math.hypot(e.vx,e.vz)
  e.moving=e.speed>.1
  const floor=raiseFloor(g,e,api.DEFS)
  const height=Math.max(floor,e.altitude)
  const rise=heli?11:44
  e.vy+=(clamp((height-e.y)*1.4,-rise,rise)-e.vy)*blend
  e.y=Math.max(floor,e.y+e.vy*dt)
  e.x=clamp(e.x+e.vx*dt,2-HALF_W,HALF_W-2)
  e.z=clamp(e.z+e.vz*dt,2-HALF_H,HALF_H-2)
  e.roll+=((heli?.18:.88)*rate/d.turn-e.roll)*blend
  e.pitch+=(clamp(Math.atan2(e.vy,Math.max(8,e.speed))-(heli?e.speed*.004:0),-.42,.47)-e.pitch)*blend
}

export function fly(g,e,dt,api) {
  const d=api.DEFS[e.kind]
  e.launchCooldown=Math.max(0,e.launchCooldown-dt)
  e.flareCooldown=Math.max(0,e.flareCooldown-dt)
  e.ecm=Math.max(0,e.ecm-dt)
  const control=e.control
  if(control && g.time>control.until){
    if(g.time>control.until+1.55){
      e.homeX=e.x;e.homeZ=e.z;api.idle(e)
    }else{
      control.dx=control.dz=control.climb=0;control.fire=false
    }
  }
  if(e.target && !usable(g.byId.get(e.target))){
    e.homeX=e.x;e.homeZ=e.z;api.idle(e)
  }
  if(!e.control && e.flareCooldown<=0){
    const incoming=g.missiles.find(m=>m.target===e.id && dist(e,m)<470)
    if(incoming && (e.id+incoming.id)%3!==1)deployFlare(g,e,api.emit)
  }
  const target=e.control?null:selectTarget(g,e,api)
  e.focus=target?.id??null
  steer(g,e,dt,api,target,e.control)
  e.aim=e.control?e.control.yaw:target?course(e,target):e.yaw
  if(e.control){
    if(e.control.fire && e.cooldown<1e-6){
      if(e.kind==='bomber')api.dropBomb(g,e)
      else api.manualFire(g,e,d)
    }
    return
  }
  if(!target)return
  const range=Math.hypot(dist(e,target),e.y-target.y)
  const facing=Math.abs(turn(e.aim-e.yaw))
  if(e.launchCooldown<1e-6 && !target.ecm && range<d.launchRange+target.r &&
     (e.kind==='heli'||facing<.7)){
    api.launchMissile(g,e,target)
  }
  if(e.cooldown>=1e-6)return
  if(e.kind==='bomber'){
    if(!target.air && dist(bombImpact(e),target)<target.r+22)api.dropBomb(g,e)
  }else if(range<d.range+target.r && (e.kind==='heli'||facing<.4)){
    api.shoot(g,e,target)
  }
}
