// Scenario orders are issued once at spawn. Players can replace any of them.
// The same fictional forces and facilities are used on every island.
import {nearestPoint} from './navigation.js'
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

  // Each front keeps a clear central ramp. The two wings use ordinary
  // infantry, medics and engineers, independently selectable from the ship.
  const fronts=islands?[0,1]:attacker>=0?[1-attacker]:[]
  for(const coast of fronts){
    const invader=1-coast,p=approach[coast],beach=beaches[coast],yaw=bearing(p,beach)
    const inland=(a,b)=>offset(beach,yaw,a,b)
    place(invader,'landing',p,yaw)
    place(invader,'boat',offset(p,yaw,-48,67),yaw)
    if(!islands){
      place(invader,'landing',inland(-260,129),yaw)
      place(invader,'boat',inland(-112,-95),yaw)
      place(invader,'destroyer',inland(-351,-115),yaw)
    }
    const defense=[['tank',174,55],['tank',212,-49],['scout',107,-31],['scout',149,38],
      ['beam',229,19],['medic',183,26],['engineer',153,-37]]
    const assault=[['tank',31,-54],['scout',25,34],['engineer',18,-46],['missile',24,63]]
    for(let i=0;i<10;i++){
      const side=i%2?1:-1
      defense.push(['infantry',149+i%4*12,side*(14+Math.floor(i/2)*9)])
      if(i<7)assault.push(['infantry',13+i%3*6,side*(12+Math.floor(i/2)*8)])
    }
    if(!islands){
      assault.push(['tank',14,84],['beam',21,-88],['scout',15,-19])
      for(let i=0;i<8;i++)assault.push(['infantry',13+i%3*6,(i%2?1:-1)*(49+Math.floor(i/2)*7)])
      for(let i=0;i<7;i++)defense.push(['infantry',221+i%4*9,(i%2?1:-1)*(21+Math.floor(i/2)*9)])
      // A second line replaces some of the withdrawn base garrison.
      for(let i=0;i<8;i++){
        const flank=(i-3.5)*10
        const u=place(coast,'infantry',inland(294+i%3*13,flank),yaw+Math.PI)
        const rally=inland(117,flank)
        if(u)assign(u,'attackMove',rally.x,rally.z)
      }
      place(coast,'tank',inland(266,-37),yaw+Math.PI)
      place(coast,'medic',inland(280,20),yaw+Math.PI)
    }
    vanguard(coast,beach,yaw,defense,inland(92,0),yaw+Math.PI)
    vanguard(invader,beach,yaw,assault,inland(119,0))
    place(invader,'medic',inland(14,-26),yaw)
    for(const side of [-1,1])place(coast,'turret',inland(176,side*58),yaw+Math.PI)
    if(!islands)place(coast,'sam',inland(214,42),yaw+Math.PI)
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
    if(team!==attacker)vessel('landing',240,147)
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
      vessel('submarine',486,-315)
      vessel('destroyer',355,-145)
    }
    if(team===attacker){
      const beach=beaches[1-team],course=bearing(approach[1-team],beach)
      place(team,'heli',offset(beach,course,-248,97),course)
      place(team,'fighter',offset(beach,course,-1380,-173),course)
      place(team,'bomber',offset(beach,course,-1004,72),course)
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
  // Give each launcher a distinct opening objective. Coastal batteries and
  // escorts exchange fire without dropping both volleys on the infantry.
  for(const coast of fronts){
    const invader=1-coast,beach=beaches[coast]
    const near=(team,kind)=>g.entities.filter(u=>u.team===team&&u.kind===kind)
      .sort((a,b)=>dist(a,beach)-dist(b,beach))[0]
    const salvo=(launcher,target,delay)=>{
      if(!launcher||!target)return
      assign(launcher,'attack',target.x,target.z,target.id)
      launcher.cooldown=delay
    }
    salvo(near(invader,'missile'),near(coast,'turret'),1.85)
    if(!islands)salvo(near(coast,'missile'),near(invader,'destroyer'),3.25)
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
  if(p.cap<130&&p.cap-p.pop<16){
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
    if(attack){
      // Divide the arrival between the sea, the air and the landing party
      // so that the entire wave cannot be lost to one ground explosion.
      if(type!=='islands')add('destroyer',offset(shore,yaw,-532,-210),yaw,shore)
      const support=add('bomber',offset(shore,yaw,-1150,34),yaw,enemy)
      if(support)support.launchCooldown=1.6
      add('heli',offset(shore,yaw,-473,84),yaw,shore)
    }
    if(attack&&wave%2&&room>=10){
      const ship=add('landing',approach[coast],yaw)
      if(ship){
        const start=g.sequence
        if(!api.navalSpecial(g,ship,api)){
          for(let id=start;id<g.sequence;id++){
            const u=g.byId.get(id)
            room-=DEFS[u.kind].pop
            assign(u,'attackMove',enemy.x,enemy.z)
          }
        }else assign(ship,'move',approach[coast].x,approach[coast].z)
      }
    }
    const units=wave%2?['tank','scout','medic','engineer','infantry','infantry','infantry','infantry','infantry']:
      ['beam','missile','tank','medic','infantry','infantry','infantry']
    for(const [i,kind] of units.entries()){
      const side=(i%2?-1:1)*(12+Math.floor(i/2)*7)
      const origin=offset(shore,yaw,(attack?18:185)+i*2,side)
      add(kind,origin,attack?yaw:yaw+Math.PI,attack?enemy:offset(shore,yaw,67,side))
    }
    if(attack&&type!=='islands')add('boat',offset(shore,yaw,-193,135),yaw)
    if(!attack)add('heli',offset(shore,yaw,372,73),yaw+Math.PI,shore)
  }
  if(afterSupply===g.sequence){
    // At maximum supply, a stationary gun still provides a useful reserve.
    const site=type==='air'?offset(home,course,145):offset(beaches[team],bearing(approach[team],beaches[team]),118)
    place(team,type==='air'?'sam':'turret',site,course)
  }
  return g.sequence-first
}
