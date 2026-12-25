// Authoritative field medicine. All route choices, assignments and recovery
// timers live on the host, so the same snapshot also works for late joiners.
import {canStand,clearSegment} from './navigation.js'

const FOOT=new Set(['infantry','medic','engineer'])
const d2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2
const pct=n=>Math.round(1000*n)/1000
const alive=e=>e&&e.hp>0&&!e.down
const worker=(p,u)=>p!==u&&p.team===u.team&&FOOT.has(u.kind)&&alive(u)&&!u.garrison&&!u.entering&&!u.control&&!u.evac

// A soldier can be saved from one lethal hit. There must be someone in the
// area capable of rendering aid, even if they are already handling a casualty.
export function tryDown(g,e){
  if(!FOOT.has(e.kind)||e.down||e.saved)return false
  let nearby=0
  for(const u of g.entities){
    if(u===e||u.team!==e.team||!FOOT.has(u.kind)||!alive(u))continue
    const d=d2(e,u)
    if((u.kind==='medic'&&d<=26*26)||(d<=12*12&&++nearby>=2)){
      e.down=16
      e.fellAt=g.time
      e.hp=1
      e.repairing=e.moving=false
      e.order='idle'
      e.tx=e.tz=e.focus=e.target=e.control=e.route=null
      e.repairTarget=e.healTarget=null
      e.evac=null
      e.aid=e.carry=e.revive=0
      e.triage=g.time+.35
      g.events.push({type:'downed',id:e.id,team:e.team,kind:e.kind,x:e.x,z:e.z,yaw:e.yaw})
      return true
    }
  }
  return false
}

// The stretcher is rigid. Find a single straight, rearward run with clearance
// for the lead and trailing soldiers, avoiding rocks, buildings and the sea.
function evacuation(g,p,solo){
  let base=null,threat=null
  for(const u of g.entities){
    if(!alive(u))continue
    if(u.team===p.team&&u.kind==='hq')base=u
    if(u.team!==p.team&&(!threat||d2(p,u)<d2(p,threat)))threat=u
  }
  let heading=p.team?Math.PI/2:-Math.PI/2
  if(base&&d2(base,p)>15*15) heading=Math.atan2(base.x-p.x,base.z-p.z)
  else if(threat) heading=Math.atan2(p.x-threat.x,p.z-threat.z)
  let best=null,score=-Infinity
  const reachable=(x,z)=>canStand(g.nav,x,z,.46,false)
  for(const offset of [0,.35,-.35,.7,-.7,1.05,-1.05,1.4,-1.4,1.75,-1.75,2.1,-2.1,2.6,-2.6,Math.PI]){
    const yaw=heading+offset,dx=Math.sin(yaw),dz=Math.cos(yaw)
    const front={x:p.x+dx*1.09,z:p.z+dz*1.09},back={x:p.x-dx*1.09,z:p.z-dz*1.09}
    if(!reachable(front.x,front.z)||(!solo&&!reachable(back.x,back.z)))continue
    for(const length of [11,8,5,3,0]){
      const x=p.x+length*dx,z=p.z+length*dz
      if(!clearSegment(g.nav,p.x,p.z,x+1.16*dx,z+1.16*dz,.51,false))continue
      const value=length+4.2*Math.cos(offset)
      if(value>score){
        score=value
        best={front,back:solo?front:back,yaw,x:p.x,z:p.z,dx,dz,length}
      }
      break
    }
    if(score>15.1)break
  }
  return best
}

function dispatch(g,p,api){
  const candidates=g.entities.filter(u=>worker(p,u)&&d2(p,u)<=26*26)
    .sort((a,b)=>d2(p,a)-d2(p,b)||a.id-b.id)
  const medic=candidates.find(u=>u.kind==='medic')
  const squad=candidates.filter(u=>u!==medic&&d2(p,u)<=12*12)
  if(!medic&&squad.length<2)return
  const lead=medic||squad.shift(), partner=squad[0]
  let lane=evacuation(g,p,!partner)
  if(!lane&&medic)lane=evacuation(g,p,true)
  if(!lane)return
  function call(u,destination){
    api.assign(u,'move',destination.x,destination.z)
    u.evac=p.id
    u.repairTarget=u.healTarget=null
  }
  p.rescueRoute=lane
  p.med=lead.id
  call(lead,lane.back)
  if(partner&&lane.back!==lane.front){
    p.helper=partner.id
    call(partner,lane.front)
  }
  p.order='idle'
  p.deadline=g.time+7.5
}

function release(g,p,api){
  for(const id of [p.med,p.helper]) {
    const u=g.byId.get(id)
    if(u?.evac!==p.id)continue
    u.evac=null
    api.idle(u)
  }
  p.med=p.helper=null
  p.rescueRoute=null
}

function reach(g,u,target,p,api,dt){
  if(d2(u,target)>.046){
    if(u.tx==null)api.assign(u,'move',target.x,target.z)
    u.moving=false
    api.advance(g,u,dt)
    u.aim=u.yaw
    return false
  }
  u.x=target.x;u.z=target.z
  u.moving=false
  u.yaw=u.aim=Math.atan2(p.x-u.x,p.z-u.z)
  return true
}

// The crew is excluded from ordinary pairwise separation: independently
// pushing each member would split the stretcher apart. Shift the entire team
// sideways around a vehicle that entered their path after dispatch instead.
function sidestep(g,lane,d,dt,defs){
  const x=lane.x+lane.dx*d,z=lane.z+lane.dz*d
  const traffic=[]
  for(const u of g.entities){
    if(!alive(u)||u.air||u.r<.9||defs[u.kind].building)continue
    const dx=u.x-x,dz=u.z-z
    if(dx*dx+dz*dz>25)continue
    const along=Math.max(0,Math.abs(dx*lane.dx+dz*lane.dz)-1.09)
    traffic.push({along,side:dx*lane.dz-dz*lane.dx,r:u.r+.35})
  }
  const old=lane.side||0
  if(!traffic.length&&!old)return 0
  function safe(side){
    for(const k of [-1.09,0,1.09]){
      if(!canStand(g.nav,x+lane.dz*side+k*lane.dx,z-lane.dx*side+k*lane.dz,.45,false))return false
    }
    return true
  }
  let best=0,cost=Infinity
  for(const side of [0,.28,-.28,.55,-.55,.81,-.81,1.08,-1.08,1.36,-1.36]){
    if(Math.abs(side)>Math.min(d,lane.length-d))continue
    let score=side*side*.057+(side-old)**2*.046
    for(const u of traffic){
      const gap=Math.hypot(side-u.side,u.along)-u.r
      if(gap<0)score+=gap*gap*1.72
    }
    if(score<cost&&(!side||safe(side))){best=side;cost=score}
  }
  const side=old+Math.max(-2.6*dt,Math.min(2.6*dt,best-old))
  return safe(side)?side:0
}

function triage(g,p,dt,api){
  if(p.revive){
    // The crew sets the litter down and frees the straps, then returns to duty.
    p.revive=Math.min(1,p.revive+dt/2.2)
    if(p.revive>.44&&p.med)release(g,p,api)
    if(p.revive>=1){
      p.saved=true
      p.down=p.revive=p.aid=p.carry=0
      p.hp=Math.ceil(p.maxHp*(p.trainedAid?.72:.43))
      api.idle(p)
      api.emit(g,p,'revive',{hp:p.hp})
    }
    return
  }
  if(!p.aid)p.down-=dt
  if(p.down<=0){
    release(g,p,api)
    p.down=p.hp=0
    if(g.players[p.killerTeam])g.players[p.killerTeam].kills++
    api.emit(g,p,'death',{killer:p.killer,yaw:p.yaw})
    return
  }
  if(!p.med){
    if(g.time>=p.triage){
      p.triage=g.time+.45
      dispatch(g,p,api)
    }
    return
  }
  const medic=g.byId.get(p.med),helper=g.byId.get(p.helper),lane=p.rescueRoute
  const present=u=>alive(u)&&u.evac===p.id
  if(!present(medic)||(p.helper&&!present(helper))||(!p.aid&&g.time>p.deadline)){
    release(g,p,api)
    p.down=Math.max(p.down,4)
    p.aid=p.carry=0
    p.triage=g.time+.45
    return
  }
  if(!p.aid){
    const rear=reach(g,medic,lane.back,p,api,dt)
    const front=!helper||reach(g,helper,lane.front,p,api,dt)
    if(!front||!rear)return
    p.trainedAid=medic.kind==='medic'
    p.yaw=p.aim=lane.yaw
  }
  if(p.aid<1){
    p.aid=Math.min(1,p.aid+dt/(p.trainedAid?2.3:3.2))
    if(p.aid===1)api.emit(g,p,'rescue',{med:p.med,helper:p.helper})
    return
  }
  // If a structure appeared in the lane after dispatch, stabilize in place.
  const speed=helper?2.6:1.95
  const d=Math.min(lane.length,p.carry*lane.length+speed*dt)
  if(!canStand(g.nav,lane.front.x+lane.dx*d,lane.front.z+lane.dz*d,.49,false)){
    p.revive=.001
    return
  }
  p.carry=lane.length?d/lane.length:1
  lane.side=sidestep(g,lane,d,dt,api.DEFS)
  for(const u of [medic,helper,p]){
    if(!u)continue
    const start=u===p?lane:u===medic?lane.back:lane.front
    u.x=start.x+lane.dx*d+lane.dz*lane.side
    u.z=start.z+lane.dz*d-lane.dx*lane.side
    u.yaw=u.aim=lane.yaw
    u.moving=d<lane.length
  }
  if(p.carry===1)p.revive=.001
}

function heal(g,medic,api){
  if(medic.nextHeal>g.time)return
  medic.nextHeal=g.time+.6
  medic.healTarget=null
  let target=null
  for(const u of g.entities) {
    if(u===medic||u.team!==medic.team||!FOOT.has(u.kind)||!alive(u)||u.hp>=u.maxHp)continue
    if(d2(u,medic)>16||!clearSegment(g.nav,medic.x,medic.z,u.x,u.z,.15,false))continue
    if(!target||u.hp*target.maxHp<target.hp*u.maxHp)target=u
  }
  if(!target)return
  const amount=Math.min(7,target.maxHp-target.hp)
  target.hp+=amount
  medic.healTarget=target.id
  api.emit(g,medic,'heal',{target:target.id,tx:target.x,tz:target.z,amount})
}

export function stepMedical(g,dt,api){
  for(const u of g.entities)if(u.hp>0&&u.down)triage(g,u,dt,api)
  for(const u of g.entities)if(u.kind==='medic'&&alive(u)&&!u.evac)heal(g,u,api)
}

export function medicalSnapshot(g,e){
  if(e.down)return {down:pct(e.down),fall:pct(Math.min(1,(g.time-e.fellAt)/.62)),
    med:e.med||0,helper:e.helper||0,aid:pct(e.aid),carry:pct(e.carry),revive:pct(e.revive)}
  if(e.evac)return {evac:e.evac,attending:!!g.byId.get(e.evac)?.aid}
  if(e.healTarget)return {healTarget:e.healTarget}
  return {}
}
