// Landing waves use the same movement, crew assignment, line of sight and
// damage as player units. The sea lanes are resolved against this board's
// shoreline and actual dock footprints before the fleet is assembled.
import {canStand,clearSegment} from './navigation.js'
import {shorePoint} from './islands.js'

const offset=(p,yaw,z,x=0)=>({
  x:p.x+Math.sin(yaw)*z+Math.cos(yaw)*x,z:p.z+Math.cos(yaw)*z-Math.sin(yaw)*x
})
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const bearing=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
export const batteryRange=17500
export const supplyLimit=g=>g.quartet?.inland?680:g.quartet||g.mapId===21?420:g.fronts?.length?180:130
export function reinforceHull(u,scale){
  u.durability=scale
  u.hp=u.maxHp=Math.round(u.maxHp*scale)
}
const cargo=['tank','scout','infantry','infantry','infantry','engineer','medic']
export const cargoCost=defs=>cargo.reduce((n,kind)=>n+defs[kind].pop,0)

function landingLane(g,coast,api,index){
  const {beaches,approach}=g.map.scenario
  const beach=beaches[coast],yaw=bearing(approach[coast],beach)
  const r=api.DEFS.landing.r
  const taken=g.entities.filter(u=>u.assault&&u.team!==coast)
  const free=(p,radius)=>!g.entities.some(u=>!u.air&&dist(u,p)<radius+u.r+.85)
  const sign=index%2?-1:1
  const lanes=index===1?[0]:[]
  for(const s of [sign,-sign]){
    for(const i of [65,58,53,48,45,72,80,90,100,110,120,130,140,155,170,185,200,218,235])lanes.push(i*s)
  }
  for(const lane of lanes){
    const shore=lane?shorePoint(g.map,offset(beach,yaw,0,lane),0):beach
    const end=offset(shore,yaw,-61)
    if(taken.some(u=>dist(shore,u.ramp.shore)<44)||!canStand(g.nav,end.x,end.z,r,true))continue
    const sand=offset(shore,yaw,8)
    if(!canStand(g.nav,sand.x,sand.z,api.DEFS.tank.r))continue
    const length=index===1?136:index===2?245:257
    for(const l of [length,length+20,length+40,length+62,length-22,length-42,156,115]){
      const start=offset(end,yaw,-l)
      if(!free(start,r)||!clearSegment(g.nav,start.x,start.z,end.x,end.z,r,true))continue
      const ship=api.spawn(g,1-coast,'landing',start.x,start.z,yaw)
      // A narrower channel may require a shorter run. Delay that departure
      // instead of making the last ship travel at an unnatural speed.
      const depart=[0,6,11,25][Math.min(index,3)]+(length-l)/api.speed(g,ship)
      reinforceHull(ship,2.1)
      Object.assign(ship,{manifest:cargo,cargo:cargo.length,assault:index,autoLand:true,
        depart:g.time+Math.max(2,depart),ramp:{end,shore,yaw}})
      return ship
    }
  }
}

export function assemble(g,coast,api){
  for(let i=1;i<=3;i++)landingLane(g,coast,api,i)
}
export function reliefShip(g,coast,api,wave){
  const ship=landingLane(g,coast,api,wave+3)
  if(ship)ship.depart=g.time+2
  return ship
}

// A manual move or pilot assignment leaves the formation. R reissues the
// assigned beach order without overriding an occupied bridge.
export function launchLanding(g,e,api){
  if(e.control)return '请手动驶向岸边或先退出驾驶'
  const p=e.ramp.end
  e.autoLand=true
  e.depart=Math.min(g.time,e.depart)
  api.assign(e,'move',p.x,p.z)
  return ''
}
export function moveConvoy(g,e,api){
  if(!e.autoLand||!e.cargo||e.control||g.time<e.depart)return
  if(dist(e,e.ramp.end)<1.2){
    api.navalSpecial(g,e,api)
  }else if(e.order!=='move')launchLanding(g,e,api)
}

export function convoySnapshot(e){
  if(e.assault)return {assault:e.assault,autoLand:e.autoLand,manifest:[...e.manifest],depart:e.depart,
    shoreX:e.ramp.shore.x,shoreZ:e.ramp.shore.z,...(e.landedAt!=null&&{landedAt:e.landedAt})}
  if(e.landingFrom)return {landingFrom:e.landingFrom,landingSlot:e.landingSlot,landedAt:e.landedAt,unloading:e.unloading}
  if(e.bunker)return {bunker:true}
  if(e.battery)return {battery:true}
  if(e.relief)return {relief:e.relief}
}

// The long-range mission reserves launchers at the mainland base. These are
// regular, destructible units. Pilots and player orders preempt the salvo.
// Every rocket is a physical, interceptable projectile in the simulation.
const barrage=[2,4,10,18,22,37,39,107,177,247]
export function fireSupport(g,e,api){
  const {beaches,approach}=g.map.scenario
  const coast=1-e.team,beach=beaches[coast]
  const salvo=e.round||0
  if(salvo>=barrage.length||g.time<barrage[salvo]+e.salvo*.44)return
  e.round=salvo+1
  if(e.order!=='idle'||e.control||e.manualUntil>g.time)return
  const carrier=g.entities.find(u=>u.hp>0&&u.team===coast&&u.relief&&u.kind==='carrier')
  const side=e.salvo===1?-1:1
  const order=salvo===0?[[96,-45],[96,45],[170,4]][e.salvo]:[[146,-18],[146,18],[210,50*side]][e.salvo]
  const tanks=g.entities.filter(u=>u.team===coast&&['tank','beam','scout'].includes(u.kind)&&u.hp>0&&dist(u,beach)<340)
  const target=salvo===5||salvo===6?carrier:salvo>=2&&tanks[e.salvo]
  const aim=target||offset(beach,bearing(approach[coast],beach),...order)
  if(dist(e,aim)>batteryRange)return
  e.aim=bearing(e,aim)
  api.launchMissile(g,e,target||null,aim.x,aim.z)
  e.cooldown=14
}

// The attackers must actually get off their transports and hold the strip.
// The progress bar drains if troops withdraw, are evacuated, or lose control.
export function updateBeachheads(g,dt,api){
  for(const head of g.beachheads){
    if(head.secured)continue
    // Complete the first echelon before measuring the hold. A lost ship
    // or one reassigned by a player no longer blocks this objective.
    const incoming=g.entities.some(u=>u.team===head.team&&u.assault<=3&&
      (u.autoLand||g.time-u.landedAt<7.2))
    let lead, defenders=0, count=0
    for(const u of g.entities){
      if(u.air||u.naval||u.hp<=0||u.disembarkUntil>g.time||u.down||u.evac||u.progress<1||dist(head,u)>125)continue
      const d=api.DEFS[u.kind]
      if(u.team===head.coast){
        if(d.damage)defenders++
      }else if(!d.building&&d.damage&&u.kind!=='hauler'){
        count++
        if(u.disembarkUntil!=null)lead=u
      }
    }
    head.count=count
    const holding=lead&&count>=2&&count>defenders
    head.progress=lead&&!incoming?Math.min(1,Math.max(0,head.progress+(holding?1:-2)*dt/15)):0
    if(head.progress<1)continue
    head.secured=true
    head.securedAt=Math.round(g.time*1000)/1000
    const bonus=300
    g.players[head.team].credits+=bonus
    api.emit(g,lead,'beachhead',{...head,bonus})
  }
}

// Coordinate available reserves only once, on confirmation of a flight-deck
// hit. Explicit orders, a player at the controls or losses can prevent it.
export function strikeDisabledCarrier(g,ship,api){
  if(!ship.relief||ship.strikeCalled||!g.fronts?.includes(ship.team))return
  ship.strikeCalled=true
  const reserves=g.entities.filter(u=>u.team!==ship.team&&u.hp>0&&!u.control&&u.order==='idle')
  const submarine=reserves.filter(u=>u.kind==='submarine'&&dist(u,ship)<api.DEFS.submarine.torpedoRange)
    .sort((a,b)=>dist(a,ship)-dist(b,ship))[0]
  const fighter=reserves.find(u=>u.kind==='fighter'&&u.deck==='parked'&&!g.byId.get(u.carrier)?.deckDisabled)
  // Acquire the naval lock after the fighter has cleared its own deck.
  if(fighter)fighter.launchCooldown=Math.max(fighter.launchCooldown,3)
  for(const unit of [submarine,fighter])if(unit)api.assign(unit,'attack',ship.x,ship.z,ship.id)
}
