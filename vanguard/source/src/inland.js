// The ports are now supply heads. Reinforcements enter at the waterfront
// and the eastern garrison, then use the regular pathfinder and weapon AI.
import {reinforceHull} from './convoy.js'
import {station,raid} from './urban.js'
import {nearestPoint} from './navigation.js'

const active=u=>u.hp>0&&!u.down&&!u.evac&&!u.unloading&&u.progress>=1
const dist=(u,p)=>Math.hypot(u.x-p.x,u.z-p.z)
const foot=u=>u.kind==='infantry'
const combat=(u,api)=>active(u)&&!u.air&&!u.naval&&api.DEFS[u.kind].damage>0
const formations=['北街突击队','港区装甲群','南街突击队']
const towns=['港区路口','中央街区','东部干道','指挥中心']
const occupy=(p)=>p.infantry>0&&p.count>=3&&p.count>p.defenders
const holdTime=[10,12,12,18]
const round=t=>Math.round(100*t)/100

export function inlandSnapshot(c){
  if(!c)return null
  const {start,index,armor,support,reinforcements}=c
  return {start,index,armor,support,reinforcements,objectives:c.objectives.map(p=>({...p,hold:round(p.hold)}))}
}

function march(g,api,u,c){
  // A player taking over a squad, even to stop it, cancels future dispatches.
  if(u.garrison||u.entering||!u.column||u.directed||u.control||!active(u))return
  const {flank,slot}=u.column,p=c.objectives[c.index]
  const outer=flank&&c.index===1&&u.x<p.x-48
  const side=flank*(outer?96:c.index===3?41:26)
  const x=p.x+(outer?0:(slot%7-3)*6-(c.index===3?24:4))
  const z=p.z+side+(Math.floor(slot/7)%5-2)*6
  const goal=nearestPoint(g.nav,x,z,u.r)
  if(!goal)return
  u.column.outer=outer
  u.column.dest=c.index
  api.assign(u,'move',goal.x,goal.z)
}

function advance(g,api,c){
  for(const u of g.entities){
    if(u.garrison||u.entering||!u.column||u.directed||u.control||!active(u))continue
    const p=c.objectives[c.index]
    if(u.column.dest!==c.index||u.column.outer&&u.x>=p.x-48||
       u.order==='idle'&&dist(u,p)>p.r-5)march(g,api,u,c)
  }
}

function landingReserve(g,api,c,deploy,initial){
  const b=g.quartet.fronts[1]
  const n=initial?3:2
  const start=initial?0:c.reinforcements%3
  for(let j=0;j<n;j++){
    const line=(j+start)%3,flank=line-1
    for(let i=0;i<20;i++){
      const kind=i<3?'tank':i===3?'scout':i===4?'engineer':i===5?'medic':'infantry'
      const p={x:b.x+98-12*(i%5),z:b.z+flank*96+10*(Math.floor(i/5)-2)}
      const u=deploy(g,api,0,kind,p,1,formations[line])
      if(!u)continue
      // Assault detachments carry extra protection for the street fighting.
      reinforceHull(u,1.8)
      u.column={flank,slot:i+c.reinforcements*9}
      if(i>=6&&i<=9)u.kit=['uav','aa','jam','at'][i-6]
      march(g,api,u,c)
    }
  }
  c.reinforcements++
  c.relief=g.time+70
  api.recalc(g)
}

function counter(g,api,c,deploy,report){
  const p=c.objectives[c.index],hq=c.objectives[3]
  const from={x:Math.min(hq.x+180,p.x+365),z:p.z}
  let size=0
  for(const sign of [-1,1]){
    for(let i=0;i<12;i++){
      const kind=i<3?'tank':i===3?'scout':i===4?'medic':'infantry'
      const x=from.x+12*(i%4),z=p.z+sign*(88+9*Math.floor(i/4))
      const u=deploy(g,api,1,kind,{x,z},1,'守备装甲预备队')
      if(!u)continue
      if(i>=5&&i<=8)u.kit=['uav','jam','aa','at'][i-5]
      api.assign(u,'move',p.x-15+(i%5)*9,p.z+sign*(8+7*Math.floor(i/4)))
      size++
    }
  }
  // The existing garrison also has to travel from the command compound.
  const reserve=g.entities.filter(u=>u.team&&foot(u)&&active(u)&&!u.directed&&
    !u.control&&!u.sortied&&!u.garrison&&!u.entering&&u.order==='idle'&&dist(hq,u)<150)
  for(const [i,u] of reserve.slice(0,14).entries()){
    u.sortied=true
    api.assign(u,'move',p.x+40+i%4*8,p.z+(i%2?1:-1)*(30+i*3))
  }
  if(size){
    c.armor++
    report(g,api,p,'装甲反击','守军装甲队从两翼驰援'+p.name+'，注意街口。','Incoming','Push')
  }
  api.recalc(g)
}

function support(g,api,c,deploy,report){
  const p=c.objectives[c.index]
  const targets=g.entities.filter(u=>u.team&&combat(u,api)&&dist(u,p)<530)
  const score=u=>dist(u,p)-(u.kind==='missile'?540:0)-(u.kind==='tank'||u.kind==='turret'||u.kind==='sam'?170:0)
  targets.sort((a,b)=>score(a)-score(b))
  if(!targets.length)return
  const ships=g.entities.filter(u=>!u.team&&u.kind==='destroyer'&&active(u)&&
    !u.control&&!u.directed&&u.order==='idle'&&u.launchCooldown<=0&&dist(u,p)<4100)
  let count=0
  const naval=ships.slice(0,4)
  for(const u of naval){
    const t=targets[count%targets.length]
    u.aim=Math.atan2(t.x-u.x,t.z-u.z)
    api.launchMissile(g,u,t)
    count++
  }
  // Keep surviving aircraft on station. Replace losses, never clone a
  // surviving flight on every radio call.
  const escort=g.entities.filter(u=>!u.team&&u.wing==='近距支援队'&&active(u))
  for(let i=escort.length;i<4;i++){
    const kind=i===3?'bomber':'heli'
    const origin={x:p.x-(i===3?1430:912),z:p.z+(i%2?-1:1)*(135+45*i)}
    const jet=deploy(g,api,0,kind,origin,1,'近距支援队')
    if(jet)escort.push(jet)
  }
  for(const u of escort){
    if(u.control||u.directed)continue
    const t=targets[count%targets.length]
    api.assign(u,'attack',t.x,t.z,t.id)
    count++
  }
  if(count){
    c.support++
    report(g,api,p,ships.length?(count>naval.length?'海空协同':'舰队支援'):'空中支援',p.name+'附近发现守军，支援火力已接令。','Flight','Hold')
  }
  api.recalc(g)
}

export function beginInland(g,api,deploy,report){
  const q=g.quartet,{cityTarget,bases}=g.map.scenario
  const c=q.inland={start:round(g.time),index:0,armor:0,support:0,reinforcements:0,
    attack:g.time+12,cover:g.time+23,check:g.time+2,sortie:0,
    objectives:[cityTarget.x-260,cityTarget.x,cityTarget.x+250,bases[1].x].map((x,i)=>({
      x,z:bases[1].z,r:[62,69,68,83][i],name:towns[i],hold:0,need:holdTime[i],
      count:0,infantry:0,defenders:0,secured:false
    }))}
  const b=q.fronts[1]
  for(const u of g.entities){
    if(u.team||!u.landingFrom||u.lane!==1||u.directed||u.control||dist(u,b)>340)continue
    u.column={flank:Math.sign(Math.round((u.z-b.z)/125)),slot:u.id%33}
    march(g,api,u,c)
  }
  for(let j=0;j<3;j++){
    const p=c.objectives[j]
    for(const side of [-1,1])for(let i=0;i<9;i++){
      const u=deploy(g,api,1,i===0?'tank':i===1?'scout':'infantry',
        {x:p.x+22+i%4*6,z:p.z+side*(12+Math.floor(i/4)*7)},1,'街区守备队')
      if(u)api.assign(u,'attackMove',p.x-28,p.z+side*(8+i*4))
    }
  }
  // Garrison squads walk in through the street-facing side of the block.
  // Take the first facade on each block. A western window on the second
  // building faces a solid wall and cannot cover the cross street.
  for(const x of [1880,1976,2072,2168,2264,2360,2456])for(const side of [-1,1]){
    const b=g.urban.lots.find(b=>b.x===x&&b.z===cityTarget.z+32*side)
    if(!b||g.nav.fallen.has(b.bid))continue
    for(let i=0;i<3;i++){
      const u=deploy(g,api,1,'infantry',{x:x+17+i*3,z:b.z-side*13},1,'楼内守备班')
      if(u&&i===0)u.kit='at'
      if(u)station(g,u,b.bid,api,i===0?2:side===1?3:1)
    }
  }
  landingReserve(g,api,c,deploy,true)
  q.next=c.attack
  report(g,api,c.objectives[0],'向岛内推进','四处滩头已稳固。装甲纵队掩护步兵，向港区路口前进。','Push','Hold')
}

export function updateInland(g,dt,api,deploy,report,deadline){
  const q=g.quartet,c=q.inland,p=c.objectives[c.index]
  // Reserve rifle squads moving in from the side streets contest the routes
  // left behind the lead armor. They use the same door and line-of-sight rules.
  const flank=[ [84,1848],[119,1944],[152,2040],[190,2136],[230,2328],[279,2424] ][c.sortie]
  if(flank&&g.time-c.start>=flank[0]){
    c.sortie++
    for(const side of [-1,1])for(let i=0;i<8;i++){
      const x=flank[1],z=p.z+side*(67+i*3)
      const u=deploy(g,api,1,i===0?'scout':'infantry',{x:x+(i%3-1)*3,z},1,'侧街增援队')
      if(u)api.assign(u,'move',x-45+i*3,p.z+side*(i%3-1)*5)
    }
    api.recalc(g)
  }
  if(g.time>=c.attack){
    counter(g,api,c,deploy,report)
    c.attack=g.time+(c.index===3?65:118)
  }
  if(g.time>=c.cover){
    support(g,api,c,deploy,report)
    c.cover=g.time+33
  }
  if(g.time>=c.relief){
    const count=g.entities.filter(u=>u.column&&active(u)).length
    if(count<125){
      landingReserve(g,api,c,deploy,false)
      report(g,api,p,'后续部队上岸','增援纵队已从长浦滩头出发，向'+p.name+'推进。','Ready','Hold')
    }else c.relief=g.time+24
  }
  if(g.time>=c.check){
    advance(g,api,c)
    // Dispatch close groups to hostile buildings. Player orders take precedence.
    const occupied=new Set(g.entities.filter(u=>u.team===1&&active(u)&&u.garrison).map(u=>u.garrison))
    for(const id of occupied){
      const b=g.map.city.buildings[id-1]
      if(b.x>p.x+210)continue
      const squad=g.entities.filter(u=>!u.team&&u.column&&active(u)&&!u.control&&!u.directed&&
        !u.posted&&!u.garrison&&!u.entering&&foot(u)&&!u.kit&&dist(u,b)<98).sort((u,v)=>dist(u,b)-dist(v,b))
      for(const u of squad.slice(0,4)){
        if(raid(g,u,id,api,true)){u.posted=true;u.holdUntil=g.time+95}
      }
    }
    for(const u of g.entities){
      if(!u.column||u.directed||u.control||u.posted||!foot(u)||!active(u)||
         u.id%3!==0||u.x<1830||u.x>2480)continue
      const b=g.urban.lots.find(b=>b.x>u.x-4&&b.x<u.x+29&&Math.abs(b.z-p.z)===32&&dist(u,b)<44&&!g.nav.fallen.has(b.bid))
      if(b&&station(g,u,b.bid,api,b.z>p.z?3:1,true)){
        u.posted=true
        u.holdUntil=g.time+48
      }
    }
    c.check=g.time+3
  }
  q.next=Math.min(deadline,c.attack,c.relief,c.cover)
  p.count=p.infantry=p.defenders=0
  for(const u of g.entities){
    if(!combat(u,api)||u.disembarkUntil>g.time||dist(u,p)>p.r)continue
    if(u.team)p.defenders++
    else if(!api.DEFS[u.kind].building){
      p.count++
      if(foot(u))p.infantry++
    }
  }
  // A contested street loses progress. Vehicles alone cannot take the flag.
  p.hold=Math.max(0,Math.min(p.need,p.hold+(occupy(p)?dt:-2*dt)))
  if(p.hold<p.need-1e-6)return
  p.hold=p.need
  p.secured=true
  p.securedAt=round(g.time)
  if(c.index===3){
    const hq=g.structures.find(u=>u.team===1&&u.kind==='hq')
    hq.team=0
    hq.queue.length=0
    hq.repairing=false
    api.recalc(g)
    g.winner=0
    report(g,api,p,'指挥中心已占领','联合舰队控制长浦指挥中心，四岛战役胜利。','Win')
    return
  }
  g.players[0].credits+=350
  const dest=c.objectives[++c.index]
  advance(g,api,c)
  c.attack=Math.min(c.attack,g.time+9)
  c.cover=Math.min(c.cover,g.time+18)
  q.next=Math.min(q.next,c.attack)
  report(g,api,dest,p.name+'已占领','前往'+dest.name+'，保持地面优势并保护步兵。','Push','Hold')
}
