// Scenario orders are issued once at spawn. Players can replace any of them.
// The same fictional forces and facilities are used on every island.
import {nearestPoint} from './navigation.js'
import {assemble,cargoCost,reliefShip,supplyLimit,reinforceHull} from './convoy.js'
import {dockYaw,serviceDeck} from './naval.js'
import {HALF_W,HALF_H} from './maps.js'

const bearing=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function offset(p,yaw,along,side=0){
  const dx=Math.sin(yaw),dz=Math.cos(yaw)
  return {x:p.x+dx*along+dz*side,z:p.z+dz*along-dx*side}
}

function placement(g,{DEFS,spawn}){
  const open=(p,d,except)=>nearestPoint(g.nav,p.x,p.z,d.r,!!d.naval,(x,z)=>
    g.entities.some(u=>u!==except&&!u.air&&Math.hypot(u.x-x,u.z-z)<d.r+u.r+(d.naval?22:.8)))
  function place(team,kind,p,yaw){
    const d=DEFS[kind]
    const point=d.air?{
      x:Math.min(HALF_W-50,Math.max(50-HALF_W,p.x)),
      z:Math.min(HALF_H-50,Math.max(50-HALF_H,p.z))
    }:open(p,d)
    if(point)return spawn(g,team,kind,point.x,point.z,yaw)
  }
  return {open,place}
}
export function deployMission(g,api){
  const {bases,docks,approach,beaches,focus,type}=g.map.scenario
  const {DEFS,assign,spawn}=api
  const city=type==='city',raid=type==='air'&&!g.defense,islands=type==='islands'&&!g.defense
  const attacker=g.defense?-1:type==='landing'?0:type==='defend'?1:-1
  const {open,place}=placement(g,api)
  // Advance an existing squad, keeping the starting population and access to
  // production the same for either side.
  function vanguard(team,origin,yaw,roster,to,facing=yaw){
    const pool=g.entities.filter(u=>u.team===team&&dist(u,bases[team])<200)
    for(const [kind,a,b] of roster){
      const index=pool.findIndex(u=>u.kind===kind)
      if(index<0)continue
      const u=pool.splice(index,1)[0]
      const pos=open(offset(origin,yaw,a,b),DEFS[kind],u)
      if(!pos)continue
      Object.assign(u,pos,{yaw:facing,aim:facing,cooldown:(u.id%7)*.13})
      if(to)assign(u,'attackMove',to.x,to.z)
    }
  }

  for(const team of [0,1]){
    const home=bases[team],enemy=bases[1-team],s=team?-1:1
    const yaw=bearing(home,enemy)
    const local=(kind,dx,dz,angle=yaw)=>place(team,kind,{x:home.x+s*dx,z:home.z+s*dz},angle)
    local('airfield',-139,-30,team*Math.PI-.43)
    local('sam',-79,-7)
    local('jammer',91,34)
    local('mine',-126,54,-.65)
    local('hauler',-110,51,s*1.85)
    local('hauler',-24,16,-s*1.32)
    local('medic',-26,43)
    local('drone',120,125)
    if(!city)local('missile',99,71)
    if(raid)local('sam',65,-100)
    if(city){
      if(!g.defense){
        const centre=offset(focus,yaw,-105)
        // Stagger armour along the boulevard. On the old square, spread
        // the foot column across the open approaches on either side.
        const boulevard=g.map.id===18,square=g.map.id===19
        const squad=boulevard?
          [['tank',5,0],['tank',-12,0],['tank',-29,0],['beam',-42,0],['scout',11,12],['scout',13,-12],['medic',-28,-9]]:
          [['tank',-11,6],['tank',-25,-7],['scout',5,-6],['scout',7,10],['beam',-28,10],['medic',-14,-9]]
        if(square)squad.push(['engineer',-19,12],['engineer',-24,8])
        for(let i=0;i<(square?16:11);i++){
          const flank=(i%2?1:-1)*(13+i*1.25)
          squad.push(['infantry',32-i%3*7,square?flank:(i-5)*3.2])
        }
        vanguard(team,centre,yaw,squad,offset(focus,yaw,145))
      }
      continue
    }
    const dock=docks[team]
    spawn(g,team,'dock',dock.x,dock.z,dockYaw(g.map,dock.x,dock.z))
  }
  if(city)return

  // Every assault formation starts afloat. Split shore positions into the
  // trench line, two reinforced gun positions and the inland reserve.
  const fronts=g.fronts=islands?[0,1]:attacker>=0?[1-attacker]:[]
  if(fronts.length)g.beachheads=fronts.map(coast=>({
    team:1-coast,coast,x:beaches[coast].x,z:beaches[coast].z,count:0,progress:0,secured:false,securedAt:null
  }))
  // Island HQs must survive sustained off-map-range fire long enough for
  // a second reserve column to affect the battle. They remain destructible.
  if(fronts.length)for(const u of g.structures)if(u.kind==='hq')reinforceHull(u,3)
  for(const coast of fronts){
    const beach=beaches[coast],yaw=bearing(approach[coast],beach)
    const inland=(a,b)=>offset(beach,yaw,a,b)
    const defense=[['tank',174,55],['tank',212,-49],['scout',107,-31],['scout',165,37],
      ['beam',229,19],['medic',183,26],['engineer',153,-37]]
    for(const side of [-1,1]){
      for(const u of [12,17,22,26,41,46,51,54])defense.push(['infantry',146,side*u])
      const gun=place(coast,'turret',inland(94,side*45),yaw+Math.PI)
      gun.bunker=true
      reinforceHull(gun,1.7)
    }
    if(!islands){
      for(let i=0;i<8;i++)place(coast,'infantry',inland(249+i%3*13,(i-3.5)*10),yaw+Math.PI)
      place(coast,'tank',inland(266,-37),yaw+Math.PI)
      place(coast,'medic',inland(280,20),yaw+Math.PI)
      place(coast,'sam',inland(214,42),yaw+Math.PI)
    }
    vanguard(coast,beach,yaw,defense,null,yaw+Math.PI)
  }
  for(const coast of fronts){
    const invader=1-coast,beach=beaches[coast],yaw=bearing(approach[coast],beach)
    const inland=(a,b)=>offset(beach,yaw,a,b)
    assemble(g,coast,api)
    place(invader,'boat',inland(-165,145),yaw)
    place(invader,'boat',inland(-181,-173),yaw)
    place(invader,'destroyer',inland(-250,-224),yaw)
    if(!islands){
      place(invader,'destroyer',inland(-337,210),yaw)
      // Those crews are now aboard the transports. Retain a home guard.
      const pool=g.entities.filter(u=>u.team===invader&&u.kind==='infantry').slice(-12)
      g.entities=g.entities.filter(u=>!pool.includes(u))
      for(const u of pool)g.byId.delete(u.id)
    }
    const home=bases[invader],course=bearing(home,beach)
    // The supply depots support embarked crews as well as the fleet itself.
    for(let i=0;i<4;i++)place(invader,'reactor',offset(home,course,-110,(i-1.5)*37),course)
    const battery=g.entities.find(u=>u.team===invader&&u.kind==='missile')
    for(const [i,unit] of [battery,...[-1,1].map(side=>place(invader,'missile',offset(battery,course,0,side*22),course))].entries()){
      unit.battery=true
      unit.cooldown=10
      unit.aim=unit.yaw=course
      unit.salvo=i
    }
  }

  const contact=[[],[]]
  for(const team of [0,1]){
    const home=bases[team],enemy=bases[1-team],dock=docks[team]
    const yaw=bearing(home,enemy),out=dockYaw(g.map,dock.x,dock.z)
    const vessel=(kind,a,b)=>place(team,kind,offset(dock,out,a,b),yaw)
    const carrier=vessel('carrier',810,370)
    if(carrier){
      const jet=spawn(g,team,'fighter',carrier.x,carrier.z,carrier.yaw)
      Object.assign(jet,{carrier:carrier.id,deck:'parked',deckProgress:0})
      serviceDeck(g,jet,0,api)
    }
    if(team!==attacker&&!islands)vessel('landing',240,147)
    vessel('boat',152,-239)
    if(islands){
      // Opposing columns use a matching order. Each escort has its own
      // opening contact instead of the entire fleet firing on one boat.
      for(const [kind,a,b] of [['destroyer',-245,-19],['submarine',-269,134],
          ['boat',-131,21],['boat',-187,-146],['boat',-93,137],
          ['usv',-114,-92],['heli',-283,-147]]){
        const unit=place(team,kind,offset(focus,yaw,a,b),yaw)
        contact[team].push(unit)
      }
    }else{
      vessel('usv',128,-134)
      if(team===attacker){
        const p=beaches[1-team],heading=bearing(approach[1-team],p)
        place(team,'submarine',offset(p,heading,-450,210),heading)
        place(team,'destroyer',offset(p,heading,-478,-138),heading)
      }else{
        vessel('submarine',486,-315)
        vessel('destroyer',355,-145)
      }
    }
    if(team===attacker){
      const beach=beaches[1-team],course=bearing(approach[1-team],beach)
      place(team,'heli',offset(beach,course,-248,97),course)
      place(team,'fighter',offset(beach,course,-1380,-173),course)
      place(team,'bomber',offset(beach,course,-1004,72),course)
      for(const lane of [-155,155]){
        const wing=place(team,'fighter',offset(beach,course,-1850,lane),course)
        assign(wing,'attackMove',beach.x,beach.z)
      }
      continue
    }
    if(!islands)place(team,'heli',offset(home,yaw,155,-84),yaw)
    if(raid){
      for(const lane of [-147,147]){
        const fighter=place(team,'fighter',offset(focus,yaw,team?-277:-849,lane),yaw)
        fighter.launchCooldown=team?2.1:.25
        assign(fighter,'attackMove',enemy.x,enemy.z)
      }
      const followUp=offset(home,yaw,640,-300)
      for(const [i,kind] of ['fighter','bomber'].entries()){
        const plane=place(team,kind,offset(followUp,yaw,-i*305,i*155),yaw)
        assign(plane,'attackMove',enemy.x,enemy.z)
      }
      for(const [i,kind] of ['factory','airfield'].entries()){
        const target=g.structures.find(u=>u.team!==team&&u.kind===kind)
        const origin=team?home:target
        const bomber=place(team,'bomber',offset(origin,yaw,team?-408:-1080-i*210,team?i*120:0),yaw)
        bomber.launchCooldown=2.3
        assign(bomber,'attack',target.x,target.z,target.id)
      }
    }else{
      place(team,'fighter',offset(home,yaw,335,-244),yaw)
      place(team,'bomber',offset(home,yaw,-448,217),yaw)
    }
  }
  // Stagger first salvos. An arriving transport needs time to lower the ramp
  // before both fleets have ranged their guns. No damage or armour modifiers.
  for(const u of g.entities){
    const def=DEFS[u.kind]
    if(u.naval){
      const delay=1.2+(u.id%9)*.51
      u.launchCooldown=delay
      u.torpedoCooldown=delay+2.5
    }
    if(raid&&u.team&&def.damage){
      u.cooldown=(u.air?1.5:5)+u.id%3
      if(u.air)u.launchCooldown=u.cooldown
    }
    if(!def.damage||!fronts.length)continue
    const coast=fronts.find(i=>dist(u,beaches[i])<Math.min(1460,Math.max(def.range,def.launchRange||0)+220))
    if(coast===undefined||u.kind==='sam')continue
    const foot=['infantry','medic','engineer'].includes(u.kind)
    const time=foot?.25+(u.id%7)*.29:u.kind==='missile'?14+(u.id%6)*1.2:
      coast===u.team?7.4+(u.id%9)*1.1:1.9+(u.id%7)*.69
    u.cooldown=time
    if(u.launchCooldown!==undefined)u.launchCooldown=time
    if(u.naval)u.torpedoCooldown=time+1
  }
  for(const coast of fronts){
    const invader=1-coast,beach=beaches[coast]
    const near=(team,kind)=>g.entities.filter(u=>u.team===team&&u.kind===kind)
      .sort((a,b)=>dist(a,beach)-dist(b,beach))
    const escorts=near(invader,'destroyer')
    const guns=near(coast,'turret').filter(u=>u.bunker)
    for(const [i,gun] of guns.entries()){
      const escort=escorts[i%escorts.length]
      assign(gun,'attack',escort.x,escort.z,escort.id)
      if(dist(escort,gun)<1500)assign(escort,'attack',gun.x,gun.z,gun.id)
    }
    if(islands)continue
    const sub=near(invader,'submarine')[0]
    sub.submerged=true
    const launcher=near(coast,'missile')[0],target=escorts[0]
    assign(launcher,'attack',target.x,target.z,target.id)
    launcher.cooldown=3.25
    const bomber=near(invader,'bomber')[0],sam=near(coast,'sam')[0]
    assign(bomber,'attack',sam.x,sam.z,sam.id)
    bomber.launchCooldown=3
    const fighter=near(invader,'fighter').find(u=>!u.deck)
    assign(fighter,'attackMove',beach.x,beach.z)
  }
  for(const team of [0,1]){
    for(const [i,u] of contact[team].entries()){
      const target=contact[1-team][i]
      if(!u||!target)continue
      assign(u,'attack',target.x,target.z,target.id)
      u.cooldown=[.4,2.5,1,1.9,3.5,3.9,5.1][i]+team*.17
      u.launchCooldown=2.3+i*.84+team*.4
      u.torpedoCooldown=5.9+i*1.47+team*.5
    }
  }
}

// Scripted reinforcements draw from the same population cap as production.
// Replacement supply comes from a visible reactor that can also be lost.
export function reinforce(g,team,api,wave){
  const sc=g.map.scenario
  if(!sc||!g.map.geo||g.defense||g.winner!==null)return 0
  const {type,bases,beaches,approach,focus}=sc
  const {DEFS,assign}=api,{place}=placement(g,api)
  const home=bases[team],enemy=bases[1-team],course=bearing(home,enemy)
  const p=g.players[team],first=g.sequence
  if(p.cap<supplyLimit(g)&&p.cap-p.pop<16){
    const site=offset(home,course+wave*1.7,138)
    place(team,'reactor',site,course)
    api.recalc(g)
  }
  const afterSupply=g.sequence
  let room=Math.min(29,p.cap-p.pop)
  const add=(kind,pos,yaw,dest)=>{
    const cost=DEFS[kind].pop
    if(cost>Math.max(0,room))return
    const u=place(team,kind,pos,yaw)
    if(!u)return
    room-=cost
    if(dest)assign(u,'attackMove',dest.x,dest.z)
    return u
  }
  const air=(kind,lane,range)=>{
    const dest=team&&type==='air'?home:enemy
    const origin=offset(dest,course,-range,lane)
    return add(kind,origin,course,dest)
  }
  const defend=type==='landing'?team===1:type==='defend'?team===0:false
  const coast=defend?team:1-team
  const shore=beaches[coast],yaw=bearing(approach[coast],shore)
  const attack=type!=='air'&&!defend
  if(type==='air'){
    for(const lane of [-127,134])air('fighter',lane,1750)
    air(team?'heli':'bomber',0,team?320:2300)
    air('bomber',-38,2480)
  }else{
    if(type==='islands'){
      add(wave%2?'destroyer':'submarine',offset(focus,course,-505,121),course,focus)
      add('boat',offset(focus,course,-399,-129),course,focus)
    }
    if(wave===1){
      const origin=offset(shore,yaw,-1080,attack?-420:420)
      const carrier=add('carrier',origin,yaw,offset(shore,yaw,-600,attack?-444:444))
      if(carrier){
        carrier.relief=wave
        const jet=add('fighter',carrier,carrier.yaw)
        if(jet){
          Object.assign(jet,{carrier:carrier.id,deck:'parked',deckProgress:0})
          serviceDeck(g,jet,0,api)
          assign(jet,'attackMove',shore.x,shore.z)
        }
      }
    }
    if(attack){
      if(wave>1&&room>=cargoCost(DEFS)+DEFS.landing.pop){
        const ship=reliefShip(g,coast,api,wave)
        if(ship)room-=cargoCost(DEFS)+DEFS.landing.pop
      }
      if(type!=='islands')add('destroyer',offset(shore,yaw,-532,-210),yaw,shore)
      const support=add('bomber',offset(shore,yaw,-1150,34),yaw,enemy)
      if(support)support.launchCooldown=1.6
      add('heli',offset(shore,yaw,-473,84),yaw,shore)
      if(type!=='islands')add('boat',offset(shore,yaw,-193,135),yaw)
    }
    if(!attack||type==='islands'){
      const p=beaches[team],angle=bearing(approach[team],p)
      const units=wave%2?['tank','scout','medic','engineer','infantry','infantry','infantry','infantry','infantry']:
        ['beam','missile','tank','medic','infantry','infantry','infantry']
      for(const [i,kind] of units.entries()){
        const side=(i%2?-1:1)*(12+Math.floor(i/2)*7)
        const origin=offset(p,angle,327+i*3,side)
        const u=add(kind,origin,angle+Math.PI,offset(p,angle,125,side))
        if(u)u.relief=wave
      }
      add('heli',offset(p,angle,372,73),angle+Math.PI,p)
    }
  }
  if(afterSupply===g.sequence){
    // At maximum supply, a stationary gun still provides a useful reserve.
    const site=type==='air'?offset(home,course,145):offset(beaches[team],bearing(approach[team],beaches[team]),118)
    place(team,type==='air'?'sam':'turret',site,course)
  }
  return g.sequence-first
}
