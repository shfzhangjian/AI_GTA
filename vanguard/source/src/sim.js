import {drive,traverse,groundVehicle} from './ground-drive.js'
import {rememberGround,separateGround} from './ground-contact.js'
import {squadOrder,squadSnapshot,infantry,armored,obstructed,cease,sightHeight,height,adjust,kitStep,droneStep,groupStep} from './squad.js'
import {respondInCity,roomMove,roomCast,breachEntry,urbanStart,urbanSnapshot,urbanCover,windowArc,leaveBuilding,buildingStep,postOrder,structureHit,recordWreck} from './urban.js'
// Shared simulation for local play and the authoritative LAN host.
// Distances are in world units, all timers are seconds, +Z is yaw 0.
import {initDefense,advanceDefense,launchWave,defenseSnapshot} from './defense.js'
import {robotStep,robotSnapshot} from './unmanned.js'
import {economyStep,freightSnapshot} from './economy.js'
import { METRES } from './scale.js'
import { createMap, isWater, groundHeight, coastDistance, coastZ, HALF_W, HALF_H, BASE_X, BASE_Z } from './maps.js'
import { makeNav, updateNav, canStand, nearestPoint, route, hasCover } from './navigation.js'

import {stepMedical,medicalSnapshot,tryDown} from './medical.js'
import {trenchCover} from './city.js'
import {updateBeachheads,strikeDisabledCarrier,batteryRange,supplyLimit,fireSupport,moveConvoy,convoySnapshot,cargoCost} from './convoy.js'
import {deployQuartet,updateQuartet,quartetSnapshot,shieldIntercept} from './quartet.js'
import {deployMission,reinforce} from './missions.js'
import {deckClosed,sail,dockYaw,landingPlan,initShip,deployNavy,serviceDeck,deckCommand,navalStep,navalSpecial,navalAI,intercept,fireTorpedo,navalLock} from './naval.js'
import {initFlight,fly,deployFlare} from './aviation.js'
export {bombImpact} from './aviation.js'

function spec(name,cost,time,hp,r,height,extra={}) {
  return { name,cost,time,hp,r,height,eye:height*.75,speed:0,range:0,damage:0,pop:0,
    reload:0,building:true,...extra }
}
function unit(name,cost,time,hp,r,height,eye,producer,speed,pop,range,damage,reload) {
  return spec(name,cost,time,hp,r,height,{building:false,eye,producer,speed,pop,range,damage,reload})
}
// Lengths in metres are converted here once. Movement, range and velocity
// are subsequently in world units (and seconds), including on the LAN host.
const hull=(length,width)=>({length:length/METRES,width:width/METRES})
export const DEFS = {
  drone:{...unit('侦察无人机',90,4,85,.65,.48,.31,'airfield',16,1,1100,0,0),...hull(1.6,1.6),air:true,altitude:72,turn:2},
  usv:{...unit('无人巡逻艇',150,6,220,3.8,3.2,2.4,'dock',18,1,880,24,.43),naval:true,length:9.6,width:2.8},
  jammer:spec('反无人机阵地',225,7,460,3.5,5.2,{range:950,damage:75,reload:1.2,eye:4.5}),
  hq: spec('指挥中心',0,0,3300,20,16.8,{...hull(42,32),supply:32,income:2}),
  factory: spec('战车工厂',350,12,1050,18.5,12,hull(40,28)),
  lab: spec('科技中心',320,10,800,11,14.4,hull(22,22)),
  reactor: spec('聚能反应炉',240,9,680,11,12.8,{...hull(24,24),supply:14,income:1}),
  turret: spec('自动炮塔',200,7,540,3.6,4,{...hull(7,7),range:520,damage:30,reload:1.1,eye:3.25}),
  airfield: spec('战术机场',460,15,1280,31,14.4,{...hull(64,54),supply:20}),
  dock:spec('海军船坞',480,18,1600,77,30.4,hull(190,56)),
  mine:spec('采矿站',320,11,750,9,10.4,hull(18,18)),
  hauler:{...unit('运输车',120,5,175,3.7,3.2,2.65,'hq',11,1,0,0,0),...hull(9,3.8)},
  sam: spec('防空导弹阵地',295,10,550,6.8,4.8,
    {...hull(14,12),range:2370,damage:124,reload:6.4,eye:3.92,launchRange:2370,launchReload:6.4,radius:17}),
  medic: unit('医疗兵',105,5,100,.4,1.4,1.25,'hq',2.75,1,118,5,.8),
  heli:{...unit('武装直升机',320,10,315,6,3.6,1.92,'airfield',59,3,650,13,.21),
    ...hull(17,15),air:true,altitude:68,turn:.91,launchRange:2020,launchReload:6.5,warhead:155,radius:21},
  fighter:{...unit('战斗机',390,13,330,6,3.84,2.4,'airfield',207,4,880,15,.13),
    ...hull(18,13),air:true,altitude:270,turn:.43,launchRange:3200,launchReload:5.7,warhead:215,radius:19},
  bomber:{...unit('轰炸机',480,16,580,14,6.4,4,'airfield',155,5,750,720,3.6),
    ...hull(34,40),air:true,altitude:195,turn:.32,launchRange:2600,launchReload:7.5,warhead:355,radius:26,bombRadius:55},
  infantry: unit('突击步兵',55,3.3,85,.36,1.4,1.25,'hq',2.82,1,166,9,.45),
  engineer: unit('工程兵',95,5,95,.39,1.4,1.25,'hq',2.65,1,117,6,.72),
  scout: {...unit('侦察车',115,5,168,2.5,2.16,1.89,'factory',18,2,489,13,.41),...hull(6.5,2.8)},
  tank: {...unit('主战坦克',210,8,380,3.15,2.16,1.88,'factory',12.9,3,1180,87,3.2),...hull(9.8,3.65)},
  beam: {...unit('光束坦克',310,10,285,3.22,2.38,2.09,'factory',11.8,4,1360,78,2.2),...hull(9.8,3.65)},
  missile: {...unit('巡航导弹车',360,12,310,4.2,3.6,2.49,'factory',12.7,4,3880,275,10),...hull(11,3),radius:30},
  boat: {...unit('巡逻艇',165,7,270,9,5.6,3.44,'dock',15,2,890,38,1.5),naval:true,...hull(24,6)},
  carrier:{...unit('航空母舰',760,24,3800,124,49.6,34.4,'dock',12,7,1490,27,.55),
    naval:true,...hull(330,78),deckHeight:16,supply:23,ciwsRange:510,ciwsReload:3.6,
    launchRange:5650,launchReload:11,warhead:475,radius:35},
  destroyer:{...unit('导弹驱逐舰',395,13,1480,58,30.4,14.4,'dock',13.5,4,1930,99,2.5),
    naval:true,...hull(155,20),ciwsRange:325,ciwsReload:3.8,
    launchRange:4840,launchReload:7.8,warhead:440,radius:36,torpedoRange:1980,torpedoReload:15},
  submarine:{...unit('攻击潜艇',330,12,810,41,9.6,7.2,'dock',11,3,545,31,.95),
    naval:true,...hull(110,11),launchRange:3800,launchReload:9,warhead:365,radius:33,
    torpedoRange:2340,torpedoReload:10},
  landing:{...unit('两栖登陆舰',295,11,910,49,19.2,10.4,'dock',10.25,5,740,22,.58),
    naval:true,...hull(132,23)}
}
export const GRENADE={reload:8,radius:5.2,speed:16,gravity:7.848,fuse:3.25,damage:132}
export const TECH = {
  weapons:{name:'火力强化',desc:'武器伤害每级提高 20%',time:14,cost:275,max:3},
  armor:{name:'复合装甲',desc:'单位和建筑耐久上限每级提高 20%',time:16,cost:300,max:3},
  drive:{name:'推进系统',desc:'全军移动速度每级提高 15%',time:11,cost:200,max:3},
  economy:{name:'能量增幅',desc:'资源产出每级提高 25%',time:13,cost:250,max:3}
}

const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a))
const direction=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
const d2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2
const sq=(x,z)=>x*x+z*z
const own=(obj,key)=>typeof key==='string' && Object.hasOwn(obj,key)
const alive=e=>e.hp>0
const ready=e=>e.hp>0 && e.progress>=1
const active=e=>ready(e)&&!e.down&&!e.evac
const hostile=(a,b)=>b && b.team!==a.team && b.hp>0 && !b.down && !b.unloading
const canTarget=(e,u)=>u.submerged||u.deck==='parked'||e.submerged ? false : e.kind==='sam' ? u.air&&!u.ecm :
  !u.air || e.air || (e.naval&&e.kind!=='submarine') || e.kind==='beam' || e.kind==='scout' || e.kind==='turret'
const armoredTarget=(u)=>armored(u)||u.kind==='missile'
const needsLauncher=(g,e,u)=>!g.legacyDuel&&infantry(e)&&armoredTarget(u)
const equipped=(g,e,u)=>!needsLauncher(g,e,u)||e.kind==='infantry'&&e.kit==='at'
// The tube's optic extends its range against vehicles only. Incoming
// defense waves still obey the shorter engagement radius of their mission.
const attackRange=(e,u,def)=>!e.wave&&e.kit==='at'&&armoredTarget(u)?260:def.range
const torpedoOnly=(e,u)=>u?.naval&&DEFS[e.kind].torpedoRange&&(e.submerged||u.submerged)
const eye=e=>e.y+sightHeight(e,DEFS[e.kind])
const bounded=(x,z)=>Number.isFinite(x)&&Number.isFinite(z)&&Math.abs(x)<=HALF_W&&Math.abs(z)<=HALF_H
const round=n=>Math.round(n*1000)/1000 || 0

export function createGame({mapId=0,seed=1,races=[0,1],edits=[],ai=true,defense=false,difficulty=1,playerTeam=0}={}) {
  if(mapId===22)defense=true
  const map=createMap(mapId,seed,edits)
  const players=[0,1].map(i=>({
    race:[0,1,2].includes(races[i])?races[i]:0,credits:1450,income:0,pop:0,cap:0,
    kills:0,tech:{weapons:0,armor:0,drive:0,economy:0}
  }))
  const level=[0,1,2].includes(difficulty)?difficulty:1
  // Side selection changes ownership, never the scenario's deployment.
  // Legacy openings and tower mode keep their original fixed sides.
  const botTeam=map.scenario&&playerTeam===1?0:1
  const g={map,nav:makeNav(map),players,time:0,winner:null,entities:[],byId:new Map(),events:[],
    sequence:1,projectileId:1000000,grenades:[],missiles:[],structures:[],opaque:map.obstacles.filter(o=>!o.soft),tick:0,
    bot:ai&&!defense ? {team:botTeam,level,think:1,train:6,tech:16,build:42,attack:[110,75,48][level],n:0,wave:0} : null}
  urbanStart(g)
  for(let team=0;team<2;team++) base(g,team)
  if(defense)initDefense(g,level,simAPI)
  if(map.scenario){
    if(map.id===21&&!defense)deployQuartet(g,simAPI)
    else if(map.id!==22)deployMission(g,simAPI)
    if(map.geo){
      if(!defense&&!g.quartet)g.reserves={wave:1,at:35}
      for(const e of g.entities)settle(g,e)
    }
    recalc(g)
    return g
  }
  // Opening encounters use normal orders so either player may immediately take over.
  if(!defense&&mapId===3 && ai){
    // The twilight mission begins with a damaged perimeter and two enemy wedges.
    // This asymmetric ambush is solo only. Both LAN teams get a forward detachment.
    const hq=g.structures.find(b=>b.team===0&&b.kind==='hq')
    for(const b of g.structures)if(!b.team){
      if(b.kind==='hq')b.hp*=.41
      if(b.kind==='reactor'&&b.x>hq.x+6)b.hp*=.21
      if(b.kind==='turret'&&b.z>hq.z+3)b.hp*=.51
    }
    const raid=[
      ['beam',-14,17],['scout',-11,20],['tank',-5,19],['infantry',-6,15],
      ['infantry',-8,17],['infantry',0,18],['infantry',-7,20],
      ['beam',10,18],['tank',8,15],['scout',3,19],
      ['infantry',7,17],['infantry',4,15],['infantry',5,18]
    ]
    for(const [kind,dx,dz] of raid){
      const x=hq.x+dx*8,z=hq.z+dz*8
      const u=spawn(g,1,kind,x,z,Math.atan2(hq.x-x,hq.z-z))
      const pos=nearestPoint(g.nav,x,z,u.r,false,(a,b)=>g.entities.some(o=>o!==u&&sq(o.x-a,o.z-b)<(o.r+u.r+.45)**2))
      if(pos)Object.assign(u,pos)
      u.cooldown=(u.id%7)*.08
      assign(u,'attackMove',hq.x,hq.z)
    }
  }else if(!defense&&(mapId===1 || mapId===3)) for(let team=0;team<2;team++) {
    const sign=team?-1:1, center=mapId===1?160:0
    const detachment=[
      ['infantry',-4,-4],['infantry',-4.7,-1.4],['infantry',-5.4,1.6],
      ['infantry',-3.3,3.3],['infantry',-7.6,6.9],['infantry',-9.7,-4.8],
      ['infantry',-11.1,2.6],['scout',-7.8,-3.6],['scout',-8,4.2],
      ['tank',-11.8,-2.1],['beam',-8.7,.4]]
    for (const [kind,x,z] of detachment){
      const where=nearestPoint(g.nav,x*sign*11,center+(z-x*.26)*sign*8,DEFS[kind].r,false,
        (i,j)=>g.entities.some(o=>sq(o.x-i,o.z-j)<(o.r+DEFS[kind].r+.35)**2))
      if(!where)continue
      const u=spawn(g,team,kind,where.x,where.z,sign*Math.PI/2+.27)
      u.cooldown=(u.id%7)*.09
      assign(u,'attackMove',sign*170,center-sign*50)
    }
  }
  if(!defense&&mapId===6){
    const vehicles=[-18,-13.3,-8.8,-4.3,.3],forward=Math.atan2(3,-1)
    for(let team=0;team<(ai?1:2);team++){
      const sign=team?-1:1
      const pool=g.entities.filter(u=>u.team===team&&!DEFS[u.kind].building)
      const take=(kind,offset,side)=>{
        const i=pool.findIndex(u=>u.kind===kind)
        if(i<0)return
        const u=pool.splice(i,1)[0], x=(offset-(ai?0:4))*sign*12-75
        const pos=nearestPoint(g.nav,x,200-x/3+side*8,u.r,false,
          (a,b)=>g.entities.some(v=>v!==u&&sq(a-v.x,b-v.z)<(u.r+v.r+.2)**2))
        if(!pos)return
        Object.assign(u,pos,{yaw:forward+team*Math.PI,aim:forward+team*Math.PI})
        assign(u,'attackMove',sign*700,200-sign*230+side*8)
      }
      vehicles.forEach((x,i)=>take(['scout','tank','beam','tank','scout'][i],x,0))
      for(let i=0;i<14;i++)take('infantry',-19+i*1.62,(i%2?-1:1)*(2.4+Math.sin(i*1.71)*.9))
    }
  }
  for(const team of [0,1]){
    const s=team?-1:1
    spawn(g,team,'missile',(-BASE_X+99)*s,(BASE_Z+71)*s,2.04+team*Math.PI)
  }
  for(const team of [0,1])reinforcements(g,team)
  if(!defense&&mapId>=7)deployNavy(g,simAPI)
  for(const team of [0,1]){
    const s=team?-1:1,x=-BASE_X*s,z=BASE_Z*s
    if(g.nav.sea)spawn(g,team,'dock',x,coastZ(g.map,x)+10,0)
    spawn(g,team,'mine',x-126*s,z+54*s,-.65)
    spawn(g,team,'hauler',x-110*s,z+51*s,s*1.85)
    spawn(g,team,'hauler',x-24*s,z+16*s,-s*1.32)
  }
  for(const team of [0,1]){
    const s=team?-1:1,x=-BASE_X*s,z=BASE_Z*s,front=!defense&&mapId===7
    spawn(g,team,'drone',front?-245*s:x+s*120,front?1460:z+125*s,s*1.57)
    if(g.nav.sea){
      const pos=nearestPoint(g.nav,front?-204*s:x+124*s,front?1335:coastZ(g.map,x+124*s)+93,DEFS.usv.r,true)
      spawn(g,team,'usv',pos.x,pos.z,s*1.64)
    }
    const dest=g.nav.sea?{x:x+107*s,z:coastZ(g.map,x+107*s)-42}:{x:x+91*s,z:z+34*s}
    const pos=nearestPoint(g.nav,dest.x,dest.z,DEFS.jammer.r,false,(a,b)=>g.entities.some(u=>!u.air&&sq(u.x-a,u.z-b)<(u.r+5)**2))
    spawn(g,team,'jammer',pos.x,pos.z,0)
  }
  recalc(g)
  return g
}

function maxHealth(g,team,kind) {
  const p=g.players[team]
  return Math.round(DEFS[kind].hp*[1,1.25,.9][p.race]*(1+.2*p.tech.armor))
}
// Unit coordinates, projectiles, hit tests and cameras use the same datum.
function settle(g,e){
  if(e.naval||e.deck||e.kind==='dock')return
  const floor=groundHeight(g.map,e.x,e.z)
  e.y=e.air?Math.max(e.y,floor+5):e.garrison?e.y:floor
}
function spawn(g,team,kind,x,z,yaw,progress=1) {
  const def=DEFS[kind], maxHp=maxHealth(g,team,kind), id=g.sequence++
  const e={id,team,kind,x,y:0,z,yaw,aim:yaw,r:def.r,hp:maxHp*(.1+.9*progress),maxHp,
    progress,repairing:false,queue:[],moving:false,order:'idle',target:null,tx:null,tz:null,
    focus:null,route:null,control:null,cooldown:0,grenadeCooldown:0,scan:id%4*.05,heal:0,rally:null}
  if(def.air)initFlight(e,def)
  if(def.naval)initShip(e)
  if(g.map.geo)settle(g,e)
  g.entities.push(e)
  g.byId.set(e.id,e)
  if(def.building) {
    g.structures.push(e)
    updateNav(g.nav,g.structures)
  }
  return e
}

function base(g,team) {
  const s=team?-1:1
  const home=g.map.scenario?.bases[team]??{x:-BASE_X*s,z:BASE_Z*s}
  const put=(kind,x,z,yaw)=>spawn(g,team,kind,home.x+x*5.25*s,home.z+z*5.25*s,yaw+(team?Math.PI:0))
  put('hq',0,0,-.52)
  put('factory',-9,6,.58)
  put('factory',14.5,-2.5,-.62)
  put('lab',-4.4,-10,-.35)
  put('reactor',-10.8,-5,-.45)
  put('reactor',5,-10.5,-.45)
  put('reactor',9,-6,-.45)
  put('turret',-17.5,-9,-1.7)
  put('turret',17,-10.6,2.46)
  put('turret',14,6,1.03)
  put('turret',-7,13,-.82)
  put('scout',-17,2.8,-1.75)
  put('scout',17.25,2.6,1.88)
  put('scout',12.2,2.1,2.38)
  put('scout',10,-12.55,2.02)
  put('tank',7.4,1.85,1.16)
  put('tank',9.45,7.5,2.39)
  put('tank',5.2,8.1,2.55)
  put('beam',.05,9.55,2.28)
  put('engineer',-13.25,7.6,-.6)
  put('engineer',3.65,12.1,1.77)
  const troops=[[-16.3,5.6],[-15.5,7],[-14.8,5.25],[-16,9.75],[-13,9.8],
    [-10.2,12.5],[-9.6,14],[-11.45,13.8],[-12.8,12.35],
    [-1.4,12.4],[-.3,13.8],[7,13.8],[8.25,12.6],[8.12,14.2],
    [12.55,-14.55],[13.95,-14.35],[13.25,-12.6]]
  troops.forEach(([x,z],i)=>put('infantry',x,z,Math.cos(i*2.01)*2.7))
  if(g.nav.sea&&!g.map.scenario) {
    for(const [dx,dz] of [[0,150],[-85,145],[85,155]]) {
      const x=(-BASE_X+dx)*s,z=coastZ(g.map,x)+dz
      const pos=nearestPoint(g.nav,x,z,DEFS.boat.r,true)
      if(pos)spawn(g,team,'boat',pos.x,pos.z,s*1.69)
    }
  }
}

function reinforcements(g,team){
  const s=team?-1:1,front=!g.defense&&g.map.id===1
  // Locate new facilities without replacing player-painted terrain, changing
  // the existing numbered squads, or blocking the entrances of older bases.
  function site(kind,x,z){
    let best=null,min=Infinity
    for(let i=-34;i<=34;i++)for(let j=-34;j<=34;j++){
      const d=i*i+j*j
      if(d>=min || buildError(g,g.map,team,kind,x+i,z+j))continue
      best={x:x+i,z:z+j}
      min=d
    }
    if(best)spawn(g,team,kind,best.x,best.z,team?Math.PI-.43:-.43)
  }
  function foot(x,z){
    const pos=nearestPoint(g.nav,x,z,.4,false,(a,b)=>g.entities.some(e=>
      !e.air && sq(e.x-a,e.z-b)<(e.r+.65)**2))
    if(pos)spawn(g,team,'medic',pos.x,pos.z,s*1.85)
  }
  site('airfield',s*(-BASE_X-139),s*(BASE_Z-30))
  site('sam',s*(-BASE_X-79),s*(BASE_Z-7))
  foot((-BASE_X-26)*s,(BASE_Z+43)*s)
  if(front||!g.defense&&g.map.id===3&&!g.bot)foot(-120*s,(front?160:0)+20*s)
  else if(!g.defense&&g.map.id===3 && !team)foot(-BASE_X+33,BASE_Z+52)
  const planes=front?[['heli',-243,247],['fighter',-1080,55],['bomber',-1490,155]]:
    [['heli',-BASE_X+112,BASE_Z+55],['fighter',-BASE_X+265,BASE_Z+355],['bomber',-BASE_X-300,BASE_Z+120]]
  for(const [kind,x,z] of planes){
    const a=spawn(g,team,kind,x*s,front?160+(z-160)*s:z*s,Math.PI/2+.21+Math.PI*team)
    if(front){
      a.launchCooldown=kind==='fighter'?.6:kind==='heli'?1.3:2.15
      assign(a,'attackMove',s*790,160-s*170)
    }
  }
  if(front){
    // Two boats in the channel support the forward detachment. One remains
    // at the home harbor. Keep the bay entrance passable on both sides.
    const fleet=g.entities.filter(e=>e.team===team&&e.kind==='boat')
    for(const [i,u] of fleet.slice(1).entries()){
      const x=(-130-i*180)*s,z=coastZ(g.map,x)+57+i*35
      const p=nearestPoint(g.nav,x,z,u.r,true)
      if(p)Object.assign(u,p)
      assign(u,'attackMove',s*250,coastZ(g.map,250*s)+50)
    }
    // The forward site is a map objective, outside normal build range.
    const p=nearestPoint(g.nav,-333*s,160+50*s,DEFS.sam.r,false,
      (x,z)=>g.entities.some(e=>!e.air && sq(e.x-x,e.z-z)<(e.r+2.25)**2))
    if(p){
      const sam=spawn(g,team,'sam',p.x,p.z,1.6*s)
      sam.cooldown=2.5+team*.23
    }
  }
}

function recalc(g) {
  for (let team=0;team<2;team++) {
    const p=g.players[team]
    let cap=g.quartet?.inland?480:g.quartet?220:0,pop=0,income=0
    for(const e of g.entities) {
      if(e.team!==team || !alive(e)||e.wave) continue
      const def=DEFS[e.kind]
      if(ready(e)){
        cap+=def.supply||0
        income+=def.income||0
        pop+=def.pop+(e.manifest&&e.cargo?cargoCost(DEFS):0)
      }
      for (const q of e.queue) pop+=DEFS[q.key]?.pop||0
    }
    p.cap=Math.min(supplyLimit(g),cap)
    p.income=round(income*(p.race===0?1.15:1)*(1+p.tech.economy*.25))
    p.pop=pop
  }
}

// Same validation is used for the ghost under the client's pointer and
// for authoritative placement on the host, even when playing over LAN.
const buildRange=166
export function buildError(state,map,team,kind,x,z) {
  if(!own(DEFS,kind) || !DEFS[kind].building || kind==='hq') return '无法建造此建筑'
  const p=state.players[team],def=DEFS[kind],r=def.r
  if(!p || p.credits<def.cost) return '资源不足'
  if(!bounded(x,z) || Math.abs(x)>HALF_W-r || Math.abs(z)>HALF_H-r) return '超出地图边界'
  const dock=kind==='dock',reach=dock?1800:buildRange
  if(dock){
    const gap=map.geo?coastDistance(map,x,z):z-coastZ(map,x)
    if(!Number.isFinite(gap)||Math.abs(gap-10)>22)return '请沿海岸线布置船坞'
  }else if (isWater(map,x,z))return '请在陆地建造'
  for(let i=0; !dock&&i<12; i++)
    if(isWater(map,x+(r+.2)*Math.cos(i*Math.PI/6),z+(r+.2)*Math.sin(i*Math.PI/6)))
      return '距离岸边太近'
  for(const o of map.obstacles) if(sq(o.x-x,o.z-z)<(r+o.r+.45)**2) return '地形阻挡'
  let inRange=false,count=0
  for(const e of state.entities) {
    if(!alive(e)||e.air) continue
    const d=sq(e.x-x,e.z-z), other=DEFS[e.kind]
    if (d<(r+other.r+(other.building?.9:.2))**2) return '该位置已被占用'
    if(e.team===team && other.building) {
      if(ready(e) && d<=reach**2) inRange=true
      count++
    }
  }
  if(count>=35) return '已达建筑上限'
  return inRange ? '' : '请在己方建筑 '+reach*METRES+' 米内建造'
}

function idle(e) {
  if(e.air){e.homeX=e.x;e.homeZ=e.z}
  e.order='idle'
  e.tx=e.tz=e.focus=e.target=e.retry=e.route=e.control=null
  e.moving=false
}

function assign(e,order,x=null,z=null,target=null) {
  idle(e)
  e.order=order
  e.tx=x
  e.tz=z
  e.target=target
  e.scan=0
}

function formation(g,units,order,x,z) {
  const n=units.length
  if(!n) return
  const r=Math.max(...units.map(u=>u.r)),gap=2*r+(r<1?2:!g.legacyDuel&&units.some(armored)?11:5)
  const cx=units.reduce((s,u)=>s+u.x/n,0), cz=units.reduce((s,u)=>s+u.z/n,0)
  const yaw=Math.atan2(x-cx,z-cz), ux=Math.sin(yaw), uz=Math.cos(yaw)
  const cols=Math.ceil(Math.sqrt(n*1.45)),rows=Math.ceil(n/cols)
  // Give the leading units leading positions. Within rows, preserve the
  // cross-front ordering to avoid vehicles driving through the formation.
  units.sort((a,b)=>(b.x-a.x)*ux+(b.z-a.z)*uz)
  const occupied=new Set()
  for (let j=0;j<rows;j++) {
    const row=units.slice(j*cols,(j+1)*cols)
    row.sort((a,b)=>(a.x-b.x)*uz-(a.z-b.z)*ux)
    const ahead=((rows-1)*.5-j)*gap
    row.forEach((e,i)=>{
      const side=(i-(row.length-1)*.5)*gap
      const tx=clamp(x+ahead*ux+side*uz,1-HALF_W,HALF_W-1),tz=clamp(z+ahead*uz-side*ux,1-HALF_H,HALF_H-1)
      const pos=e.air?{x:tx,z:tz}:nearestPoint(g.nav,tx,tz,e.r,!!e.naval,
        (a,b)=>occupied.has(Math.round(a)+','+Math.round(b)))
      if(pos) {
        occupied.add(Math.round(pos.x)+','+Math.round(pos.z))
        assign(e,order,pos.x,pos.z)
      }
    })
  }
}

// The transport supplies the seat. A client cannot impersonate a teammate
// by including a player number in the command payload.
export function releasePilot(g,pilot) {
  for(const u of g.entities)if(u.control?.pilot===pilot)idle(u)
}

export function command(g,team,cmd,pilot=team) {
  if((team!==0 && team!==1)||!Number.isInteger(pilot)||pilot<0||pilot>3) return '玩家无效'
  if(g.winner!==null) return '战斗已结束'
  if(!cmd || typeof cmd!=='object'||Array.isArray(cmd)||typeof cmd.type!=='string') return '无效指令'
  const {type,kind,key,x,z,id}=cmd, e=g.byId.get(id),p=g.players[team]
  if(type==='nextWave')return launchWave(g,team,simAPI)||''
  const valid=e && !e.airbridge && !e.operator && !e.wave && e.team===team && active(e)
  const occupied=u=>u.control!=null && u.control.pilot!==pilot
  if(valid&&occupied(e))return '队友正在驾驶该单位'
  const loading=u=>u.loadingUntil>g.time
  const loadingMessage='部队正在登船，待跳板收起后可出航'
  if(valid&&loading(e)&&['control','special'].includes(type))return loadingMessage
  const grounded=u=>u.deck==='parked'&&g.byId.get(u.carrier)?.deckDisabled
  if(valid&&type==='control'&&grounded(e))return deckClosed
  if(type==='build') {
    const error=buildError(g,g.map,team,kind,x,z)
    if(error)return error
    p.credits-=DEFS[kind].cost
    spawn(g,team,kind,x,z,kind==='dock'?dockYaw(g.map,x,z):['mine','jammer'].includes(kind)?0:kind==='factory'?.58:kind==='turret'? (team?-1.7:1.7):-.45,0)
    return ''
  }
  if(type==='deck'){
    if(!valid)return '请选择己方航母或战斗机'
    if(e.kind==='carrier'){
      // Carrier shortcuts also act on a fighter. Preserve occupied decks
      // while excluding teammates' airborne fighters from automatic recall.
      if(g.entities.some(u=>u.carrier===e.id&&u.deck==='parked'&&occupied(u)))return '队友正在驾驶舰载机'
      const entities=g.entities.filter(u=>u.kind!=='fighter'||u.deck||!occupied(u))
      return deckCommand({...g,entities},e,simAPI)
    }
    return deckCommand(g,e,simAPI)
  }
  if(type==='special')return valid?navalSpecial(g,e,simAPI):'请选择己方潜艇或登陆舰'
  if(type==='torpedo'){
    if(!valid||!DEFS[e.kind].torpedoRange)return '请选择己方驱逐舰或潜艇'
    if(e.torpedoCooldown>1e-6)return '鱼雷装填中'
    if(!Number.isFinite(cmd.yaw)||!Number.isFinite(cmd.pitch))return '发射方向无效'
    fireTorpedo(g,e,navalLock(g,e,cmd.yaw,cmd.pitch,true,DEFS),cmd.yaw,simAPI)
    return ''
  }
  if(type==='flare'){
    if(!valid||!e.air||e.kind==='drone'||e.deck)return '请选择飞行中的己方航空器'
    if(e.flareCooldown>1e-6)return '干扰弹装填中'
    deployFlare(g,e,emit)
    return ''
  }
  if(type==='launch'){
    if(!valid||e.deck||e.kind==='drone'||e.submerged||(!e.air&&!(e.naval&&DEFS[e.kind].launchRange)))return '请先起飞或上浮后发射'
    if(e.launchCooldown>1e-6)return '飞弹装填中'
    const target=missileLock(g,e,cmd.yaw,cmd.pitch)
    if(!target)return '请将敌方目标置于准星内'
    launchMissile(g,e,target)
    return ''
  }
  if(type==='grenade'){
    if(!valid || e.kind==='hauler'||e.air || (e.naval&&e.kind!=='boat') || DEFS[e.kind].building) return '请选择可投掷的单位'
    if(!Number.isFinite(cmd.yaw)||!Number.isFinite(cmd.pitch)) return '投掷方向无效'
    if(e.grenadeCooldown>1e-6)return '投掷器冷却中'
    throwGrenade(g,e,cmd.yaw,cmd.pitch)
    return ''
  }
  if(type==='control' || type==='release') {
    if(!valid || ['hauler','drone','usv'].includes(e.kind)||DEFS[e.kind].building) return '请选择可操控的作战单位'
    if(type==='release') {
      if(e.control)idle(e)
      return ''
    }
    let {dx,dz,yaw,pitch,fire}=cmd
    if(![dx,dz,yaw,cmd.climb??0].every(Number.isFinite) || (pitch!==undefined && !Number.isFinite(pitch)))
      return '操控参数无效'
    dx=clamp(dx,-1,1)
    dz=clamp(dz,-1,1)
    const len=Math.max(1,Math.hypot(dx,dz))
    if(!e.control) {
      // A commander can occupy one unit at a time. Switching vehicles
      // relinquishes the previous one even if a release message was lost.
      releasePilot(g,pilot)
      if(e.assault)e.autoLand=false
      if(e.entering)leaveBuilding(g,e)
      if(g.urban)e.directed=true
      assign(e,'control')
    }
    e.control={pilot,dx:dx/len,dz:dz/len,yaw:angle(yaw),pitch:clamp(pitch||0,-1.49,1.49),
      fire:fire===true,aim:cmd.aim===true,climb:clamp(cmd.climb||0,-1,1),
      sprint:cmd.sprint===true && cmd.aim!==true && fire!==true && onFoot(e) && len>0,until:g.time+.45}
    if(g.legacyDuel||!armored(e))e.aim=e.control.yaw
    return ''
  }
  if(type==='train' || type==='research' || type==='cancel' || type==='rally') {
    if(!valid || (!DEFS[e.kind].building&&e.kind!=='carrier')) return '请选择已竣工的己方建筑'
    if(type==='cancel') {
      if(!Number.isInteger(cmd.index) || !e.queue[cmd.index]) return '队列位置无效'
      const [q]=e.queue.splice(cmd.index,1)
      p.credits+=q.cost
      recalc(g)
      return ''
    }
    if(type==='rally') {
      if(!['hq','factory','airfield','carrier','dock'].includes(e.kind) || !bounded(x,z)) return '集结点无效'
      e.rally={x,z}
      return ''
    }
    if(e.queue.length>=6) return '生产队列已满'
    let job
    if(type==='train'){
      if(e.deckDisabled)return deckClosed
      if(!own(DEFS,kind) || (DEFS[kind].producer!==e.kind&&!(kind==='fighter'&&e.kind==='carrier'))) return '此建筑无法生产该单位'
      if(DEFS[kind].naval&&!g.nav.sea) return '此战场没有可通航水域'
      if(p.pop+DEFS[kind].pop>p.cap) return '人口不足，请建造反应炉'
      job=DEFS[kind]
    } else {
      if(!own(TECH,key) || e.kind!=='lab') return '请选择科技中心'
      if(p.tech[key]>=TECH[key].max) return '该科技已达满级'
      if(g.structures.some(b=>b.team===team && b.queue.some(q=>q.key===key)))return '该科技已在研发队列中'
      job=TECH[key]
    }
    if(p.credits<job.cost) return '资源不足'
    p.credits-=job.cost
    e.queue.push({key:type==='train'?kind:key,progress:0,cost:job.cost})
    recalc(g)
    return ''
  }
  const orderLimit=g.quartet?supplyLimit(g):200
  if(!Array.isArray(cmd.ids)||!cmd.ids.length||cmd.ids.length>orderLimit||!cmd.ids.every(Number.isSafeInteger))return '请选择单位'
  const selected=[...new Set(cmd.ids)].map(i=>g.byId.get(i)).filter(b=>b?.team===team&&!b.airbridge&&!b.operator&&!b.wave&&active(b))
  const flyingOrder=type==='move'||type==='attackMove'||type==='attack'
  const group=selected.filter(u=>!occupied(u)&&!(flyingOrder&&(grounded(u)||loading(u))))
  if(selected.length&&!group.length){
    if(flyingOrder&&selected.some(loading))return loadingMessage
    if(flyingOrder&&selected.some(grounded))return deckClosed
    return '队友正在驾驶所选单位'
  }
  if(type==='kit'||type==='stance')return squadOrder(g,team,group,cmd)
  if(type==='assault'||type==='garrison'||type==='exit')return postOrder(g,group,cmd,simAPI)
  if(type==='bombard'){
    if(!bounded(x,z))return '目标超出战场'
    const trucks=group.filter(u=>u.kind==='missile')
    if(!trucks.length)return '请选择巡航导弹车'
    const inRange=trucks.filter(u=>sq(x-u.x,z-u.z)<=(u.battery?batteryRange:DEFS.missile.range)**2)
    if(!inRange.length)return '目标超出导弹射程'
    const ready=inRange.filter(u=>u.cooldown<1e-6)
    if(!ready.length)return '导弹装填中'
    for(const u of ready){
      u.aim=Math.atan2(x-u.x,z-u.z)
      if(u.battery)u.manualUntil=g.time+DEFS.missile.reload
      launchMissile(g,u,null,x,z)
    }
    return ''
  }
  if(type==='repair') {
    const hurt=group.filter(b=>b.hp<b.maxHp)
    if(!hurt.length) return '当前没有需要维修的单位'
    const on=hurt.some(b=>!b.repairing)
    if(on && p.credits<1) return '维修资源不足'
    for(const b of hurt) b.repairing=on
    return ''
  }
  const units=group.filter(b=>!DEFS[b.kind].building)
  if(type==='attack') {
    const target=g.byId.get(cmd.target)
    if(!target || target.team===team || !alive(target)||target.down) return '请选择敌方目标'
    if(g.quartet&&target.team&&target.kind==='hq'){
      const c=g.quartet.inland
      if(!c||c.index!==3)return '先占领滩头和三处街区，再派步兵占领指挥中心'
      const force=units.filter(u=>!u.naval&&!u.air&&DEFS[u.kind].damage)
      if(!force.length)return '请派地面部队进入占领圈'
      for(const u of force){if(u.garrison||u.entering)leaveBuilding(g,u);u.directed=true}
      // The command post blocks movement. Aim for its accessible forecourt.
      formation(g,force,'move',target.x-target.r-17,target.z)
      return ''
    }
    const equippedGroup=group.filter(b=>equipped(g,b,target)||b.kit==='uav')
    if(!equippedGroup.length&&group.some(infantry))return '装甲目标 · 请给步兵配备反装甲筒或无人机'
    const canAttack=equippedGroup.filter(b=>b.kind==='jammer'?target.kind==='drone':b.kind==='drone'?!target.submerged:b.kind==='usv'?!target.air&&!target.submerged&&target.kind!=='submarine':DEFS[b.kind].damage>0&&(canTarget(b,target)||torpedoOnly(b,target)))
    if(!canAttack.length)return '请选择作战单位'
    for(const b of canAttack){
      if(b.garrison||b.entering)leaveBuilding(g,b)
      if(g.quartet)b.directed=true
      if(b.assault)b.autoLand=false
      assign(b,'attack',target.x,target.z,target.id)
    }
    return ''
  }
  if(type==='stop') {
    if(!group.length)return '请选择单位'
    for(const b of group){if(b.entering)leaveBuilding(g,b);if(g.quartet)b.directed=true;if(b.assault)b.autoLand=false;idle(b)}
    return ''
  }
  if(type==='move' || type==='attackMove'){
    if(!units.length) return '请选择可移动单位'
    if(!bounded(x,z)) return '目标超出战场'
    for(const u of units){if(u.garrison||u.entering)leaveBuilding(g,u);if(g.quartet)u.directed=true;if(u.assault)u.autoLand=false}
    formation(g,units.filter(u=>!u.air&&!u.naval),type,x,z)
    formation(g,units.filter(u=>u.air),type,x,z)
    formation(g,units.filter(u=>u.naval),type,x,z)
    return ''
  }
  return '未知指令'
}

export function snapshot(g) {
  const events=g.events
  g.events=[]
  return {
    time:round(g.time),winner:g.winner,
    ...(g.defense&&{defense:defenseSnapshot(g)}),
    ...(g.map.geo&&{islands:true,supplyLimit:supplyLimit(g)}),
    ...(g.beachheads&&{beachheads:g.beachheads.map(b=>({...b,progress:round(b.progress)}))}),
    ...(g.urban&&{urban:urbanSnapshot(g)}),
    ...(g.quartet&&{quartet:quartetSnapshot(g.quartet)}),
    ...(g.reserves&&{reserves:{...g.reserves}}),
    grenades:g.grenades.map(publicOrdnance),missiles:g.missiles.map(publicOrdnance),
    players:g.players.map(p=>({...p,tech:{...p.tech},credits:Math.floor(p.credits)})),
    entities:g.entities.map(e=>({
      ...squadSnapshot(g,e),
      ...(e.steer&&{steer:round(e.steer)}),
      ...(e.slewing&&{slewing:true}),
      ...(e.needATUntil>g.time&&{needsAT:true}),
      ...(e.kit==='at'&&!e.control&&e.focus&&g.byId.has(e.focus)&&!armoredTarget(g.byId.get(e.focus))&&{smallArm:true}),
      ...(e.airbridge&&{airbridge:e.airbridge}),
      ...(e.wave&&{wave:e.wave,boss:!!e.boss}),
      id:e.id,team:e.team,kind:e.kind,x:round(e.x),y:round(e.y),z:round(e.z),yaw:round(e.yaw),aim:round(e.aim),
      pilot:e.control?.pilot??null,moving:e.moving,hp:Math.min(e.maxHp,Math.ceil(e.hp)),maxHp:e.maxHp,progress:round(e.progress),repairing:e.repairing,
      queue:e.queue.map(q=>({key:q.key,progress:round(q.progress)})),
      grenadeCooldown:round(e.grenadeCooldown),cover:covered(g,e),
      aiming:!!(e.control?.aim && g.time<=e.control.until),
      sprinting:!!(e.control?.sprint && e.moving && g.time<=e.control.until),
      order:e.order,target:e.target??e.focus,tx:e.tx,tz:e.tz,cooldown:round(e.cooldown),
      ...(e.rally && {rally:{...e.rally}}),...medicalSnapshot(g,e),...freightSnapshot(e),...robotSnapshot(e),
      ...(e.repairTarget&&g.time<e.repairUntil?{repairTarget:e.repairTarget}:{}),
      ...convoySnapshot(e),
      ...(e.garrison&&{garrison:e.garrison,wall:e.wall??0,seat:e.seat??0,
        floor:e.floor??1,stairs:e.stairs??false,sweeping:!!e.sweeping,roof:!!e.roof}),
      ...(e.entering&&{entering:e.entering}),
      ...(e.wing&&{wing:e.wing,lane:e.lane,loadingUntil:e.loadingUntil??0}),
      ...(e.kind==='carrier'&&{deckDisabled:!!e.deckDisabled,deckHitX:e.deckHitX||0,deckHitZ:e.deckHitZ||0}),
      ...(e.cargo&&!e.wave&&!e.control&&!landingPlan(g,e,DEFS).error&&{canLand:true}),
      ...(e.naval?{naval:true,speed:round(e.speed),vx:round(e.vx),vz:round(e.vz),launchCooldown:round(e.launchCooldown),
        torpedoCooldown:round(e.torpedoCooldown),ciwsCooldown:round(e.ciwsCooldown),specialCooldown:round(e.specialCooldown),
        submerged:!!e.submerged,cargo:e.cargo}:{}),
      ...(e.air?{air:true,carrier:e.carrier??null,deck:e.deck??null,deckProgress:round(e.deckProgress),pitch:round(e.pitch),roll:round(e.roll),speed:round(e.speed),
        vx:round(e.vx),vy:round(e.vy),vz:round(e.vz),launchCooldown:round(e.launchCooldown),
        flareCooldown:round(e.flareCooldown),ecm:round(e.ecm)}:{})
    })),
    events
  }
}

function emit(g,e,type,extra) {
  if(g.events.length>2048) g.events.splice(0,1024)
  const event={type,id:e.id,kind:e.kind,team:e.team,x:e.x,y:e.y||0,z:e.z,...extra}
  // Omit optional metadata (for instance an absent stretcher partner)
  // consistently in local snapshots and their JSON representation over LAN.
  for(const key in event)if(event[key]===undefined)delete event[key]
  g.events.push(event)
}

export function step(g,dt=.05) {
  if(g.winner!==null || !Number.isFinite(dt) || dt<=0) return
  // Keep collision tests reliable when a host catches up after a late frame.
  if(dt>.051) {
    while(dt>1e-7 && g.winner===null) {
      step(g,Math.min(.05,dt))
      dt-=.05
    }
    return
  }
  g.time+=dt
  g.tick++
  if(!g.legacyDuel)rememberGround(g)
  if(g.quartet)updateQuartet(g,dt,simAPI)
  if(g.reserves&&g.time+1e-7>=g.reserves.at){
    const {wave,at}=g.reserves
    for(const team of [0,1]){
      const count=reinforce(g,team,simAPI,wave)
      const hq=g.structures.find(u=>u.team===team&&u.kind==='hq')
      if(count&&hq)emit(g,hq,'reinforce',{wave,count})
    }
    g.reserves=wave<4?{wave:wave+1,at:at+70}:null
    recalc(g)
  }
  if(g.bot && !g.modelOpponent && g.time>=g.bot.think) botTurn(g)
  for(const p of g.players) p.credits=Math.min(99999,p.credits+p.income*dt)
  stepMedical(g,dt,simAPI)
  if(!g.legacyDuel&&g.tick%10===1)groupStep(g,simAPI)
  let changed=false
  const n=g.entities.length
  // Alternate order to avoid a permanent first-shot advantage for the host.
  for(let i=0; i<n; i++) {
    const e=g.entities[(g.tick&1)?i:n-1-i]
    if(!alive(e) || e.down || e.evac || e.airbridge) continue
    if(e.progress<1) {
      const old=e.progress
      e.progress=Math.min(1,e.progress+dt/DEFS[e.kind].time)
      if(e.progress>.999999)e.progress=1
      e.hp=Math.min(e.maxHp,e.hp+(e.progress-old)*.9*e.maxHp)
      if(ready(e)){
        if(e.maxHp-e.hp<1e-6)e.hp=e.maxHp
        emit(g,e,'built')
        changed=true
      }
      continue
    }
    if(e.queue.length && produce(g,e,dt)) changed=true
    if(e.disembarkUntil>g.time)continue
    if(e.unloading)e.unloading=false
    if(e.entering||e.garrison)buildingStep(g,e,simAPI,dt)
    if(e.repairing || e.kind==='engineer') service(g,e,dt)
    if(e.naval){e.lastX=e.x;e.lastZ=e.z;e.sailed=false}
    if(e.assault)moveConvoy(g,e,simAPI)
    if(e.battery&&!g.quartet)fireSupport(g,e,simAPI)
    if(e.kind==='mine'||e.kind==='hauler')economyStep(g,e,dt,simAPI)
    if(e.kit)kitStep(g,e,simAPI)
    if(e.operator)droneStep(g,e,dt,simAPI)
    else if(['drone','usv','jammer'].includes(e.kind))robotStep(g,e,dt,simAPI)
    else if(DEFS[e.kind].damage) act(g,e,dt)
    if(e.shunt||e.shelter)adjust(g,e,dt,simAPI)
    // Service stops, cancelled orders, and lost inputs all brake to rest.
    if(!g.legacyDuel&&e.droveAt!==g.tick&&groundVehicle(e)&&(e.driveSpeed||e.steer))
      drive(g,e,0,0,0,dt)
    if(e.naval&&e.kind!=='boat'&&e.kind!=='usv'&&!e.sailed)e.moving=sail(g,e,0,0,0,dt,simAPI)
  }
  separate(g)
  if(!g.legacyDuel)separateGround(g,DEFS)
  for(const e of g.entities){
    if(e.naval&&e.lastX!=null){
      e.vx=(e.x-e.lastX)/dt;e.vz=(e.z-e.lastZ)/dt
      e.speed=Math.hypot(e.vx,e.vz)
    }
    if(g.map.geo)settle(g,e)
    if(e.deck&&alive(e))serviceDeck(g,e,dt,simAPI)
  }
  advanceOrdnance(g,dt)
  if(g.entities.some(e=>!alive(e))){
    changed=true
    for(const e of g.entities) if(!alive(e)) g.byId.delete(e.id)
    g.entities=g.entities.filter(alive)
    if(g.structures.some(e=>!alive(e))){
      g.structures=g.structures.filter(alive)
      updateNav(g.nav,g.structures)
    }
  }
  if(changed)recalc(g)
  if(g.beachheads)updateBeachheads(g,dt,simAPI)
  if(g.defense)advanceDefense(g,dt,simAPI)
}

function produce(g,e,dt) {
  if(e.deckDisabled)return false
  const q=e.queue[0],def=DEFS[q.key],p=g.players[e.team]
  q.progress=Math.min(1,q.progress+dt/(def||TECH[q.key]).time)
  if(q.progress<.999999) return false
  if(def) {
    const boat=!!def.naval
    if(e.kind==='carrier'&&g.entities.some(u=>u.carrier===e.id&&u.deck))return false
    const forward=e.r+def.r+(boat?42:1)
    const x=e.x+Math.sin(e.yaw)*forward,z=e.z+Math.cos(e.yaw)*forward
    const pos=def.air?{x:e.x,z:e.z}:nearestPoint(g.nav,x,z,def.r,boat,(a,b)=>g.entities.some(u=>
      !u.air && !DEFS[u.kind].building && sq(a-u.x,b-u.z)<(u.r+def.r+.25)**2))
    if(!pos) return false
    const u=spawn(g,e.team,q.key,pos.x,pos.z,boat&&!g.map.geo?(e.team?-1.7:1.7):e.yaw)
    if(def.air){u.y=e.kind==='carrier'?16:23;u.vy=5}
    if(e.kind==='carrier'){
      u.carrier=e.id;u.deck='parked';u.deckProgress=0
      serviceDeck(g,u,0,simAPI)
    }
    if(e.rally)formation(g,[u],'move',e.rally.x,e.rally.z)
    emit(g,u,'spawn')
  }else{
    p.tech[q.key]++
    if(q.key==='armor') {
      for(const u of g.entities) if(u.team===e.team && alive(u)) {
        const maxHp=Math.round(maxHealth(g,u.team,u.kind)*(u.durability||1))
        // Divide first so a fully repaired structure stays exactly at 100%.
        u.hp=(u.hp/u.maxHp)*maxHp
        u.maxHp=maxHp
      }
    }
    emit(g,e,'researched',{key:q.key})
  }
  e.queue.shift()
  return true
}

function checkDeckRepair(g,e){
  if(e.deckDisabled&&e.hp/e.maxHp>=e.deckRestore){
    e.deckDisabled=false
    emit(g,e,'deckReady',{y:DEFS.carrier.deckHeight})
  }
}

function service(g,e,dt) {
  const p=g.players[e.team]
  e.heal-=dt
  if(e.repairing) {
    const rate=DEFS[e.kind].building?38:24
    const gain=Math.min(rate*dt,e.maxHp-e.hp,p.credits/.18)
    p.credits=Math.max(0,p.credits-gain*.18)
    e.hp+=gain
    if(gain>0)checkDeckRepair(g,e)
    if(e.hp>=e.maxHp) e.repairing=false
    if(e.heal<=0 && gain>0){
      emit(g,e,'repair',{target:e.id,tx:e.x,tz:e.z})
      e.heal=.5
    }
  }
  if(e.kind!=='engineer' || e.heal>0) return
  let target=null, urgency=1
  for(const u of g.entities){
    if(u.team!==e.team || !active(u) || onFoot(u) || u.air || u.hp>=u.maxHp || d2(e,u)>(6+u.r)**2) continue
    if(u.hp/u.maxHp < urgency){target=u;urgency=u.hp/u.maxHp}
  }
  if(target){
    target.hp=Math.min(target.maxHp,target.hp+7)
    checkDeckRepair(g,target)
    if(target.hp>=target.maxHp)target.repairing=false
    e.repairTarget=target.id;e.repairUntil=g.time+.55
    emit(g,e,'repair',{target:target.id,tx:target.x,tz:target.z})
  }
  e.heal=.5
}

// Clamp motion against the true static footprint while allowing the chassis
// to slide along walls under direct control or when pushed by squadmates.
function slide(g,e,dx,dz){
  const {x,z,r}=e, boat=!!e.naval
  if(canStand(g.nav,x+dx,z+dz,r,boat)){
    e.x+=dx;e.z+=dz
  }else if(Math.abs(dx)>.0001 && canStand(g.nav,x+dx,z,r,boat)) {
    e.x+=dx
  }else if(Math.abs(dz)>.0001 && canStand(g.nav,x,z+dz,r,boat)) {
    e.z+=dz
  }else return false
  return true
}

function separate(g) {
  // Soft separation keeps opposing squads from stacking while allowing
  // traffic through narrow gaps. Parked units yield to moving units.
  const units=g.entities.filter(u=>(g.legacyDuel||u.naval)&&!u.air&&!u.garrison&&!u.down&&!u.evac&&!DEFS[u.kind].building && alive(u))
  for(let i=0;i<units.length;i++){
    const a=units[i]
    for(let j=i+1;j<units.length;j++) {
      const b=units[j]
      if(!!a.naval!==!!b.naval)continue
      const ships=a.naval&&(a.kind!=='boat'||b.kind!=='boat')
      let sep=ships?(DEFS[a.kind].length+DEFS[b.kind].length)*.51:(a.r+b.r)*.94
      let dx=b.x-a.x,dz=b.z-a.z
      if(Math.abs(dx)>=sep || Math.abs(dz)>=sep) continue
      let d=dx*dx+dz*dz
      if(d>=sep*sep-.0005) continue
      if(d<.00001){dx=.01;dz=0;d=.0001}
      d=Math.sqrt(d)
      if(ships){
        // Project both oblong hulls on their separation axis. A nearby
        // escort beside a carrier need not be shoved a full ship length away.
        const reach=e=>{
          const def=DEFS[e.kind]
          const alignment=Math.abs(dx*Math.sin(e.yaw)+dz*Math.cos(e.yaw))/d
          return .5*(def.width+(def.length-def.width)*alignment)
        }
        sep=reach(a)+reach(b)+.45
        if(d>=sep)continue
      }
      const push=Math.min(.25,(sep-d)*.64)/d
      const share=a.control?.1:b.control?.9:a.moving===b.moving?.5:a.moving?.3:.7
      slide(g,a,-dx*push*share,-dz*push*share)
      slide(g,b,dx*push*(1-share),dz*push*(1-share))
    }
  }
}

function speed(g,e){
  const p=g.players[e.team]
  return DEFS[e.kind].speed*(e.stance==='prone'?.32:e.stance==='crouch'?.65:1)*[1,.9,1.25][p.race]*(1+p.tech.drive*.15)
}

function advance(g,e,dt) {
  const nav=g.nav
  if(!e.route || e.epoch!==nav.epoch) {
    e.route=route(nav,e,e.tx,e.tz)
    e.epoch=nav.epoch
    e.stuck=0
  }
  const nodes=e.route
  const vehicle=!g.legacyDuel&&groundVehicle(e)
  while(nodes.length && d2(e,nodes[0])<(vehicle?(nodes.length>1?2.56:.0324):.04))nodes.shift()
  if(!nodes.length){
    if(e.order!=='attack')idle(e)
    else e.retry=g.time+1
    return
  }
  const waypoint=nodes[0],distance=Math.sqrt(d2(e,waypoint))
  // Cruise faster between fronts and slow down near combat or destination.
  const remaining=Math.hypot(e.tx-e.x,e.tz-e.z)
  const cruise=e.naval||e.focus?1:1+.08*clamp((remaining-75)/165,0,1)
  const step=Math.min(1,speed(g,e)*cruise*dt/distance)
  const dx=(waypoint.x-e.x)*step, dz=(waypoint.z-e.z)*step
  if(e.naval&&e.kind!=='boat'&&e.kind!=='usv'){
    e.moving=sail(g,e,dx,dz,speed(g,e)*cruise,dt,simAPI,distance)
  }else if(vehicle){
    drive(g,e,dx,dz,speed(g,e)*cruise,dt,distance)
    if(e.moving&&Math.abs(e.driveSpeed)<.15){e.stuck=0;return}
  }else if(slide(g,e,dx,dz)){
    e.moving=true
    const yaw=Math.atan2(dx,dz)
    const turn=e.naval?clamp(10/DEFS[e.kind].length,.36,8):8
    e.yaw=angle(e.yaw+clamp(angle(yaw-e.yaw),-turn*dt,turn*dt))
  }
  if(!e.moving || Math.sqrt(d2(e,waypoint))>distance-.01)e.stuck+=dt
  else e.stuck=0
  if(e.stuck>.2)e.route=null
}

function intersects(origin,ux,uz,max,o,r) {
  const dx=o.x-origin.x, dz=o.z-origin.z
  const t=dx*ux+dz*uz
  if(t<=0 || t>=max+r)return false
  const perp=dx*uz-dz*ux
  if(Math.abs(perp)>r)return false
  return t-Math.sqrt(r*r-perp*perp)<max
}
function inSight(g,a,b,d) {
  if((a.garrison&&!windowArc(a,b,g))||(b.garrison&&!windowArc(b,a,g)))return false
  if(a.kind==='missile'||a.air||b.air||a.kind==='sam')return true
  const dx=(b.x-a.x)/d,dz=(b.z-a.z)/d, max=Math.max(.1,d-b.r*.7)
  if(g.map.geo&&d>10){
    const low=a.kind?eye(a):groundHeight(g.map,a.x,a.z)+.2
    const high=b.y+DEFS[b.kind].height*.55
    const n=Math.min(96,Math.ceil(d/9))
    for(let i=1;i<n;i++){
      const t=i/n
      if(groundHeight(g.map,a.x+dx*d*t,a.z+dz*d*t)>low+(high-low)*t+.06)return false
    }
  }
  for(const o of g.opaque) if(!(o.bid&&(o.bid===a.garrison||o.bid===b.garrison))&&intersects(a,dx,dz,max,o,o.r*.9)) return false
  for(const o of g.structures) {
    if(o!==a && o!==b && alive(o) && intersects(a,dx,dz,max,o,o.r*.89)) return false
  }
  return true
}

// Prefer active threats; protect infantry from firing at distant generators
// while enemy weapons in range are shooting at the squad.
function acquire(g,e,def) {
  let target=null,best=Infinity
  for(const u of g.entities) {
    if(!hostile(e,u) || !canTarget(e,u)||!equipped(g,e,u)) continue
    if(g.quartet?.inland&&u.team&&u.kind==='hq')continue
    const dist2=d2(e,u)+(e.garrison?(u.y-e.y)**2:u.y*u.y)
    if(dist2>(attackRange(e,u,def)+u.r)**2)continue
    if(e.kit==='at'&&e.kitAt>g.time&&armoredTarget(u))continue
    const d=Math.sqrt(dist2),score=d-u.r+(DEFS[u.kind].damage?0:12)+(u.kind==='hq'?-3:0)
      - (e.kit==='at'&&armoredTarget(u)?90:0) - (e.focus===u.id?2:0) + u.hp/u.maxHp - (e.contact===u.id?5:0)
      + (e.obstructed===u.id&&e.blockedUntil>g.time?500:0)
    if(score<best && inSight(g,e,u,d)){
      best=score
      target=u
    }
  }
  return target
}

function damage(g,source,victim,n) {
  if(!alive(victim)||victim.down||victim.unloading)return
  if(victim.spottedUntil>g.time)n*=1.15
  // The island command post changes hands by occupation, never by shelling.
  if((g.quartet||g.map.id===22)&&victim.team===1&&victim.kind==='hq')return
  if(victim.garrison&&victim.garrison!==source.garrison)n*=.45
  if(infantry(victim)&&!g.legacyDuel){
    victim.hitUntil=g.time+2.8
    n*=victim.stance==='prone'?.68:victim.stance==='crouch'?.83:1
  }
  victim.hp-=n
  if(alive(victim))return
  recordWreck(g,victim)
  const down=tryDown(g,victim)
  if(victim.garrison||victim.entering)leaveBuilding(g,victim)
  if(down){victim.killer=source.id;victim.killerTeam=source.team;return}
  victim.hp=0
  g.players[source.team].kills++
  emit(g,victim,'death',{killer:source.id,yaw:victim.yaw})
  if(victim.kind==='carrier')for(const u of g.entities)if(u.carrier===victim.id&&u.deck==='parked')damage(g,source,u,u.hp)
  if(g.quartet)g.quartet.losses[victim.team]++
  if(victim.kind==='hq' && g.winner===null&&(!g.quartet||!victim.team)){
    g.winner=source.team
    if(g.quartet)Object.assign(g.quartet,{title:'指挥网中断',detail:'联合舰队指挥中心失守，列岛守备军获胜。'})
  }
}

function shoot(g,e,target,tx,tz,ty,building=0) {
  const def=DEFS[e.kind]
  if(e.kind==='missile'||e.kind==='sam')return launchMissile(g,e,target,tx,tz)
  if(!g.legacyDuel&&infantry(e)){
    if(target&&armoredTarget(target)){
      if(e.kit!=='at'||e.kind!=='infantry'){
        e.needATUntil=g.time+1.25
        e.scan=0
        return
      }
      if(e.kitAt>g.time)return
      const y=target.y+DEFS[target.kind].height*.55
      if(obstructed(g,e,target.x,y,target.z,DEFS,4.5))return cease(g,e,target)
      e.kitAt=g.time+7.5
      e.blockedUntil=0
      return launchMissile(g,e,target,null,null,{radius:4.5,warhead:156})
    }
    // The player carries the tube until switching kit. An automatic team
    // can put it away and use its small arm on a soft target.
    if(e.control&&e.kit==='at'){
      e.needATUntil=g.time+.65
      return
    }
  }
  e.cooldown=def.reload
  if(target){
    tx=target.x
    tz=target.z
    ty=target.y+height(target,DEFS[target.kind])*.55
  }
  if(!g.legacyDuel&&(infantry(e)||armored(e)||e.kind==='turret')&&
    obstructed(g,e,tx,ty,tz,DEFS,e.kind==='tank'?2.25:0)){
    cease(g,e,target)
    return
  }
  e.blockedUntil=0
  // Small ground weapons can suppress deck crews but barely damage a hull.
  // Heavy anti-ship missiles and torpedoes bypass this gunnery modifier.
  const hardened=g.fronts?.length&&target&&(target.naval&&DEFS[target.kind].length>40||target.kind==='tank')
  const armor=hardened?e.kind==='destroyer'?.28:e.kind==='tank'||e.kind==='beam'?.115:e.kind==='turret'?.08:.02:1
  const amount=armor*def.damage*(e.boss?1.9:1)*(1+.2*g.players[e.team].tech.weapons)*(e.control?1.2:1)*(target&&covered(g,target)?.65:1)
  // Gunfire resolves on the firing tick. The tracer renderer receives
  // distance-dependent flight time, unlike physical guided projectiles.
  const velocity=e.kind==='tank'?1120:def.air?805:e.kind==='destroyer'?715:640
  const flight=e.kind==='beam'?0:Math.hypot(tx-e.x,tz-e.z,ty-eye(e))/velocity
  const actual=target?Math.min(target.hp,amount*(target.spottedUntil>g.time?1.15:1)):0
  emit(g,e,'shot',{y:eye(e),target:target?.id??null,tx,tz,ty,flight,damage:round(actual)})
  if(g.urban&&['tank','destroyer','turret','beam','boat'].includes(e.kind)){
    const hit=target?.garrison||building
    structureHit(g,simAPI,e,{x:tx,y:ty,z:tz},def.damage*(hit?1.25:.61),e.naval?20:12,hit)
  }
  if(!target)return
  damage(g,e,target,amount)
  if(e.kind==='tank' || e.kind==='boat'){
    for(const u of g.entities){
      if(u.team===e.team || u===target || !alive(u)) continue
      const d=Math.hypot(target.x-u.x,target.z-u.z,target.y-u.y)-u.r
      if(d<2.25)damage(g,e,u,amount*.45*(1-Math.max(0,d)/2.25))
    }
  }
}

function manualFire(g,e,def) {
  const {yaw,pitch}=e.control
  const ux=Math.sin(yaw),uz=Math.cos(yaw),slope=Math.tan(pitch)
  let max=controlledRange(e)
  if(e.kind==='missile'){
    const lock=e.control.aim?missileLock(g,e,yaw,pitch):null
    const distance=clamp(slope<0? -def.eye/slope:max,.5,max)
    launchMissile(g,e,lock,clamp(e.x+ux*distance,-HALF_W,HALF_W),clamp(e.z+uz*distance,-HALF_H,HALF_H))
    return
  }
  const sy=eye(e)
  if(e.garrison)max=roomCast(g,e,ux,uz,slope,max,sy)
  if(slope<0) max=Math.min(max,-sy/slope)
  if(g.map.geo){
    const above=t=>sy+slope*t-groundHeight(g.map,e.x+ux*t,e.z+uz*t)
    for(let t=4;t<max+4;t+=4){
      if(above(Math.min(t,max))>0)continue
      let lo=t-4,hi=Math.min(t,max)
      for(let n=0;n<7;n++){
        const mid=(lo+hi)/2
        if(above(mid)>0)lo=mid
        else hi=mid
      }
      max=hi;break
    }
  }
  let target=null,building=0
  function trace(obj,r,height,hittable,base=0){
    const dx=obj.x-e.x,dz=obj.z-e.z,t=dx*ux+dz*uz
    if(t<=0 || t-r>max)return
    const width=r+(hittable?.16+t*.015:0)
    const lateral=dx*uz-dz*ux
    if(Math.abs(lateral)>width)return
    const span=Math.sqrt(width*width-lateral*lateral)
    let near=Math.max(.01,t-span)
    if(sy+near*slope>base+height+.22){
      if(slope>=0)return
      near=(base+height+.22-sy)/slope
    }else if(sy+near*slope<base-.22){
      if(slope<=0)return
      near=(base-.22-sy)/slope
    }
    if(near>max || near>t+span)return
    max=near
    target=hittable?obj:null
    building=obj.bid||0
  }
  for(const o of g.opaque)if(!o.bid||o.bid!==e.garrison)trace(o,o.r*.9,o.h||4,false)
  for(const u of g.entities) {
    if(u===e || !alive(u) || u.down || !canTarget(e,u))continue
    const d=DEFS[u.kind]
    if(u.team===e.team && !d.building)continue
    if(u.garrison){
      if(!windowArc(u,e,g))continue
      // A window lies slightly inside its building's collision disk.
      if(building===u.garrison){
        const before=max
        max=Math.min(controlledRange(e),max+5)
        trace(u,u.r,d.height,true,u.y)
        if(target!==u)max=before
        continue
      }
    }
    trace(u,u.r,height(u,d),u.team!==e.team,u.y)
  }
  shoot(g,e,target,e.x+max*ux,e.z+max*uz,Math.max(.04,sy+max*slope),building)
}

function act(g,e,dt) {
  const def=e.wave?{...DEFS[e.kind],range:e.assaultRange}:DEFS[e.kind]
  e.cooldown=Math.max(0,e.cooldown-dt)
  e.grenadeCooldown=Math.max(0,e.grenadeCooldown-dt)
  if(e.air){if(!e.deck)fly(g,e,dt,simAPI);return}
  if(e.battery&&g.quartet&&!e.control&&e.order==='idle')return
  if(e.naval)navalStep(g,e,dt,simAPI)
  e.moving=!!(e.garrison&&e.walkRoom)
  if(e.control) {
    const c=e.control
    const aligned=traverse(g,e,c.yaw,dt)
    if(g.time>c.until){
      // An interrupted connection stops motion immediately on timeout,
      // then restores autonomous defense if the control session has gone.
      if(g.time>c.until+1.55)idle(e)
      return
    }
    if(e.naval&&e.kind!=='boat'&&e.kind!=='usv'){
      e.moving=sail(g,e,c.dx,c.dz,speed(g,e)*Math.hypot(c.dx,c.dz),dt,simAPI)
    }else if(!g.legacyDuel&&groundVehicle(e)){
      drive(g,e,c.dx,c.dz,speed(g,e)*Math.hypot(c.dx,c.dz)*(c.aim?.55:1),dt)
    }else{
      if(sq(c.dx,c.dz)>.0001){
        const step=speed(g,e)*dt*(c.aim?.55:c.sprint?1.65:1)
        const dx=c.dx*step,dz=c.dz*step
        e.moving=e.garrison?roomMove(g,e,dx,dz):breachEntry(g,e,dx,dz,simAPI)||slide(g,e,dx,dz)
      }
      e.yaw=(e.kind==='infantry'||e.kind==='engineer')?c.yaw:
        e.moving?Math.atan2(c.dx,c.dz):e.yaw
    }
    if(c.fire&&e.submerged){
      if(e.torpedoCooldown<1e-6)fireTorpedo(g,e,navalLock(g,e,c.yaw,c.pitch,true,DEFS),c.yaw,simAPI)
    }else if(c.fire && aligned && e.cooldown<1e-6)manualFire(g,e,def)
    return
  }
  let forced=g.byId.get(e.target)
  // Sonar designations are valid for torpedoes only. Close to firing
  // distance without allowing the deck gun to hit a submerged hull.
  if(e.order==='attack'&&hostile(e,forced)&&torpedoOnly(e,forced)){
    e.aim=direction(e,forced)
    if(d2(e,forced)>(def.torpedoRange*.91+forced.r)**2){
      if(sq(e.tx-forced.x,e.tz-forced.z)>4){e.tx=forced.x;e.tz=forced.z;e.route=null}
      advance(g,e,dt)
    }
    return
  }
  if(e.order==='attack' && (!hostile(e,forced)||!canTarget(e,forced)||!equipped(g,e,forced)&&e.kit!=='uav')) {
    idle(e)
    forced=null
  }
  e.scan-=dt
  let target=g.byId.get(e.focus)
  if(e.scan<=0 || (target && (!hostile(e,target)||!canTarget(e,target)||!equipped(g,e,target)))){
    e.scan=.2
    target=null
    if(forced) {
      const d=Math.sqrt(d2(e,forced))
      if(d<=attackRange(e,forced,def)+forced.r && inSight(g,e,forced,d)&&equipped(g,e,forced))target=forced
      else if(sq(e.tx-forced.x,e.tz-forced.z)>2.25 || (e.retry && g.time>e.retry)){
        e.tx=forced.x
        e.tz=forced.z
        e.retry=null
        e.route=null
      }
    }
    if(!target)target=acquire(g,e,def)
    e.focus=target?.id??null
  }
  if(!e.garrison&&!def.building && (e.order==='move' || (e.order==='attackMove'&&!target)
      || (forced&&forced!==target && !e.retry&&!(e.kit==='uav'&&armoredTarget(forced)&&d2(e,forced)<450**2))))advance(g,e,dt)
  if(hostile(e,target)){
    const aligned=traverse(g,e,direction(e,target),dt)
    if(e.kind==='infantry'||e.kind==='engineer') e.yaw=e.aim
    if(aligned&&e.cooldown<1e-6){
      const d=Math.sqrt(d2(e,target))
      if(d<=attackRange(e,target,def)+target.r && inSight(g,e,target,d))shoot(g,e,target)
      else e.scan=0
    }
  }else traverse(g,e,e.yaw,dt)
}

// The opponent issues regular player commands and pays for every unit,
// repair and technology. Difficulty adjusts response time and force sizes.
function botTurn(g) {
  const bot=g.bot,team=bot.team,p=g.players[team],k=bot.level,t=g.time
  bot.think=t+1
  const own=g.entities.filter(e=>e.team===team&&active(e))
  const buildings=own.filter(e=>DEFS[e.kind].building)
  const army=own.filter(e=>!DEFS[e.kind].building&&(!g.map.scenario||e.kind!=='hauler'))
  const hq=buildings.find(e=>e.kind==='hq')
  const enemy=g.structures.find(e=>e.kind==='hq'&&e.team!==team)
  if(!hq || !enemy)return
  const issue=cmd=>!command(g,team,cmd)
  const factory=buildings.find(e=>e.kind==='factory'&&!e.queue.length)
  const lab=buildings.find(e=>e.kind==='lab'&&!e.queue.length)
  if(!g.legacyDuel&&!g.quartet&&p.credits>=425&&t>=(bot.equipAt||0)){
    const squad=army.filter(e=>e.kind==='infantry'&&!e.control&&!e.evac)
    if(squad.filter(u=>u.kit==='at').length<Math.floor(squad.length/4)){
      const soldier=squad.find(e=>!e.kit&&!e.unloading)
      if(soldier)issue({type:'kit',kit:'at',ids:[soldier.id]})
    }
    bot.equipAt=t+15
  }
  if(g.urban&&!g.quartet)respondInCity(g,army,simAPI)
  if(g.nav.sea)navalAI(g,army,enemy,issue)
  if(bot.tech<=t && lab) {
    const priority=k===2?['weapons','armor','economy','drive']:['economy','weapons','armor','drive']
    priority.sort((a,b)=>p.tech[a]-p.tech[b])
    if(issue({type:'research',key:priority[0],id:lab.id}))bot.tech=t+[65,38,22][k]
  }
  if(bot.train<=t && p.pop<p.cap) {
    const airport=buildings.find(e=>e.kind==='airfield'&&!e.queue.length)
    const roster=g.nav.sea&&g.map.id>=7?['destroyer','fighter','landing','submarine','missile','tank','medic','carrier']:['tank','medic','fighter','beam','heli','engineer','missile','bomber','scout','infantry']
    let kind=roster[bot.n%roster.length]
    const producer=DEFS[kind].naval?buildings.find(b=>b.kind==='dock'):DEFS[kind].producer==='airfield'?airport:DEFS[kind].producer==='factory'?factory:hq
    if(!producer || DEFS[kind].pop+p.pop>p.cap || (p.credits<DEFS[kind].cost&&p.credits>130))kind='infantry'
    if(issue({type:'train',kind,id:kind==='infantry'?hq.id:producer.id})){
      bot.train=t+[13,8,5][k]
      bot.n++
    }
  }
  if(bot.build<=t && p.credits>300) {
    let kind=(!lab && !buildings.some(b=>b.kind==='lab'))?'lab':
      !buildings.some(b=>b.kind==='factory')?'factory':
      !buildings.some(b=>b.kind==='airfield')?'airfield':
      p.cap<supplyLimit(g) && p.pop>p.cap-10?'reactor':
      buildings.filter(b=>b.kind==='sam').length<2?'sam':'turret'
    if(kind==='turret'&&buildings.filter(e=>e.kind==='turret').length>=5+k)kind='reactor'
    if(kind!=='reactor'||p.cap<supplyLimit(g)) {
      for(let i=0;i<24;i++) {
        const a=(kind==='turret'?Math.PI:0)+(team?0:Math.PI)+Math.sin(i*2.4)*1.2
        const x=hq.x+Math.cos(a)*(110+i%7*8),z=hq.z+Math.sin(a)*(95+i%7*8)
        if(issue({type:'build',kind,x,z})) break
      }
    }
    bot.build=t+[86,53,37][k]
  }
  if(p.credits>350) {
    const critical=buildings.filter(e=>!e.repairing && e.hp<e.maxHp*(.3+k*.15))
    if(critical.length)issue({type:'repair',ids:critical.map(e=>e.id)})
  }
  const close=g.entities.find(u=>u.team!==team&&!u.down&&!DEFS[u.kind].building&&d2(u,hq)<265**2)
  if(close) {
    const reserve=army.filter(e=>!e.garrison&&!e.entering&&e.order==='idle' && !e.naval && !e.focus)
    if(reserve.length)issue({type:'attackMove',ids:reserve.map(e=>e.id),x:close.x,z:close.z})
  }
  if(!g.quartet&&bot.attack<=t) {
    const wave=army.filter(e=>!e.garrison&&!e.entering&&!e.naval && (e.order==='idle' || !close)
      &&(!g.map.geo||!e.deck&&(e.air||d2(e,enemy)<d2(e,hq))))
    wave.sort((a,b)=>d2(a,enemy)-d2(b,enemy))
    const size=Math.min(wave.length, (bot.wave===0?[7,13,20]:[12,21,32])[k]+bot.wave*2)
    if(size)issue({type:'attackMove',ids:wave.slice(0,size).map(e=>e.id),x:enemy.x,z:enemy.z})
    if(size||g.map.geo){
      const navy=army.filter(e=>e.naval&&!(g.map.geo&&e.cargo))
      if(navy.length){
        const target=g.map.geo?g.map.scenario.approach[enemy.team]:{x:enemy.x,z:coastZ(g.map,enemy.x)+120}
        issue({type:'attackMove',ids:navy.map(e=>e.id),x:target.x,z:target.z})
      }
    }
    bot.wave++
    bot.attack=t+[91,63,44][k]
  }
}

const onFoot=e=>e.kind==='infantry'||e.kind==='engineer'||e.kind==='medic'
const covered=(g,e)=>onFoot(e)&&(urbanCover(g,e)||hasCover(g.nav,e.x,e.z,e.r)||trenchCover(g.map,e.x,e.z))
const controlledRange=e=>e.battery?batteryRange:e.kit==='at'?260*(e.control?.aim?1.32:1):DEFS[e.kind].range*1.15*(e.control?.aim?1.32:1)

// These helpers also drive the reticle in the browser. The host computes all
// trajectories and checks the actual lock against its own state when firing.
export function grenadeLaunch(entity,yaw,pitch) {
  const elevation=clamp(pitch+.22,-1.15,1.4)
  const v=GRENADE.speed*Math.cos(elevation)
  return {x:entity.x,y:(entity.y||0)+sightHeight(entity,DEFS[entity.kind]),z:entity.z,
    vx:Math.sin(yaw)*v,vy:Math.sin(elevation)*GRENADE.speed,vz:Math.cos(yaw)*v}
}

export function missileLock(state,entity,yaw,pitch,torpedo=false){
  if(entity?.naval)return navalLock(state,entity,yaw,pitch,torpedo,DEFS)
  if(!entity || (!entity.air && !DEFS[entity.kind]?.air && !['sam','missile'].includes(entity.kind))||!Number.isFinite(yaw)||!Number.isFinite(pitch))return null
  const ux=Math.sin(yaw)*Math.cos(pitch),uy=Math.sin(pitch),uz=Math.cos(yaw)*Math.cos(pitch)
  const def=DEFS[entity.kind],range=entity.battery?batteryRange:def.launchRange||1.15*1.32*def.range
  let lock=null,score=Infinity
  for(const e of state.entities) {
    if(!hostile(entity,e)||e.ecm||!canTarget(entity,e))continue
    const target=DEFS[e.kind],dx=e.x-entity.x,dz=e.z-entity.z,dy=(e.y||0)+target.height*.56-(entity.y||0)-def.eye
    const dist=Math.hypot(dx,dz,dy)
    if(dist>range+target.r)continue
    const depth=dx*ux+dy*uy+dz*uz
    if(depth<=.01)continue
    const offset=Math.sqrt(Math.max(0,dx*dx+dy*dy+dz*dz-depth*depth))
    // The target silhouette plus a narrow assist cone. Rank by angular error.
    if(offset>depth*.112+target.r*.6) continue
    const error=offset/depth+.00012*dist
    if(error<score){lock=e;score=error}
  }
  return lock
}

function publicOrdnance(p) {
  const {id,source,team,kind,x,y,z,vx,vy,vz}=p
  const result={id,source,team,kind,x:round(x),y:round(y),z:round(z),
    vx:round(vx),vy:round(vy),vz:round(vz)}
  if(p.bomb)result.bomb=true
  if(p.torpedo)result.torpedo=true
  if(p.missile)Object.assign(result,{lost:!!p.lost,target:p.target,tx:round(p.tx),ty:round(p.ty),tz:round(p.tz)})
  else result.fuse=round(p.fuse)
  return result
}

function throwGrenade(g,e,yaw,pitch){
  const launch=grenadeLaunch(e,yaw,pitch)
  e.grenadeCooldown=GRENADE.reload
  const p={...launch,id:g.projectileId++,source:e.id,kind:e.kind,team:e.team,
    fuse:GRENADE.fuse,radius:GRENADE.radius,strength:GRENADE.damage*(1+g.players[e.team].tech.weapons*.2)}
  g.grenades.push(p)
  emit(g,e,'grenadeThrow',{...launch,grenade:p.id,radius:p.radius})
}

function dropBomb(g,e){
  const d=DEFS.bomber
  const launch={x:e.x,y:e.y,z:e.z,vx:e.vx,vy:e.vy,vz:e.vz}
  const p={...launch,id:g.projectileId++,source:e.id,kind:e.kind,team:e.team,bomb:true,
    fuse:23,radius:d.bombRadius,strength:d.damage*(1+g.players[e.team].tech.weapons*.2)}
  e.cooldown=d.reload
  g.grenades.push(p)
  emit(g,e,'grenadeThrow',{...launch,bomb:true,grenade:p.id,radius:p.radius})
}

function launchMissile(g,e,target,x,z,kit){
  const def=kit||DEFS[e.kind],sy=eye(e)
  if(target){x=target.x;z=target.z}
  const ty=target?target.y+DEFS[target.kind].height*.55:groundHeight(g.map,x,z)+.05
  const distance=Math.hypot(x-e.x,z-e.z,ty-sy)
  const cruise=e.kind==='missile'
  const flight=e.battery?.8+distance/394:cruise?.8+distance/235:e.naval?.55+distance/263:.33+distance/490
  // The long crossing on Long Cape puts the launch depot directly behind
  // its shipyard. Use a higher arc for that mission's mainland battery.
  const ceiling=e.battery&&g.quartet?710:e.battery&&g.map.id===11?480:236
  const direct=kit&&e.kit==='at'
  const peak=direct?Math.min(distance*.005,.85):cruise?clamp(distance*.18,15,ceiling):clamp(distance*.052,5,80)
  const p={id:g.projectileId++,source:e.id,team:e.team,kind:e.kind,missile:true,
    x:e.x,y:sy,z:e.z,sy,tx:x,ty,tz:z,target:target?.id??null,
    vx:(x-e.x)/flight,vy:(ty-sy+4*peak)/flight,vz:(z-e.z)/flight,
    age:0,flight,peak,radius:def.radius,cap:e.battery?546:cruise?302:e.naval?371:615,
    strength:(def.warhead||def.damage)*(1+.2*g.players[e.team].tech.weapons)}
  if(kit)e.cooldown=.7
  else if(e.air||e.naval)e.launchCooldown=def.launchReload
  else e.cooldown=def.reload
  g.missiles.push(p)
  emit(g,e,'missileLaunch',{missile:p.id,y:p.y,target:p.target,tx:x,ty,tz:z,radius:p.radius})
}

// Earliest hit along a swept projectile segment against a vertical cylinder.
// Even a fast rocket at the 20 Hz simulation rate cannot tunnel through a rifleman.
function cylinderTime(p,dx,dy,dz,o,r,h,base=-.25) {
  const a=dx*dx+dz*dz, ox=p.x-o.x,oz=p.z-o.z, c=ox*ox+oz*oz-r*r
  const b=ox*dx+oz*dz
  let lo=0,hi=1
  if(a>1e-9){
    const discriminant=b*b-a*c
    if(discriminant<0)return Infinity
    const root=Math.sqrt(discriminant)
    lo=Math.max(0,(-b-root)/a)
    hi=Math.min(1,(-b+root)/a)
  }else if(c>0)return Infinity
  if(p.y>h){
    if(dy>=0)return Infinity
    lo=Math.max(lo,(h-p.y)/dy)
  }else if(dy>0)hi=Math.min(hi,(h-p.y)/dy)
  if(p.y<base){
    if(dy<=0)return Infinity
    lo=Math.max(lo,(base-p.y)/dy)
  }else if(dy<0)hi=Math.min(hi,(base-p.y)/dy)
  return lo<=hi?lo:Infinity
}

function travel(g,p,x,y,z) {
  const dx=x-p.x,dy=y-p.y,dz=z-p.z
  const floor=isWater(g.map,x,z)?-.06:groundHeight(g.map,x,z)+.09
  let hit=!p.torpedo&&y<=floor?(dy<0?clamp((floor-p.y)/dy,0,1):1):Infinity
  const indoor=g.byId.get(p.source)
  if(indoor?.garrison&&!p.torpedo){
    const length=Math.hypot(dx,dz)||1e-6
    const wall=roomCast(g,{garrison:indoor.garrison,x:p.x,z:p.z},dx/length,dz/length,dy/length,length,p.y)
    if(wall<length)hit=Math.min(hit,wall/length)
  }
  if(g.map.geo&&p.torpedo&&floor>0)hit=1
  if(!bounded(x,z)) hit=Math.min(hit,1)
  for(const o of g.opaque) {
    if(o.bid&&o.bid===g.byId.get(p.source)?.garrison)continue
    if(Math.abs(o.x-x)>o.r+Math.abs(dx)+.2||Math.abs(o.z-z)>o.r+Math.abs(dz)+.2) continue
    hit=Math.min(hit,cylinderTime(p,dx,dy,dz,o,o.r+.09,(o.h||4)+.09,p.torpedo?-10:-.25))
  }
  for(const u of g.entities){
    if(!alive(u)||u.id===p.source||u.down||u.unloading)continue
    const def=DEFS[u.kind]
    if((u.team===p.team&&!def.building)||(p.torpedo&&!u.naval)||u.deck==='parked')continue
    if(u.naval&&u.kind!=='boat'){
      // Trace against overlapping hull sections instead of a sphere as wide as the ship is long.
      const span=(def.length-def.width)/2, r=def.width*.56
      if(Math.hypot(u.x-x,u.z-z)>span+r+Math.hypot(dx,dz))continue
      const count=Math.ceil(span/r)
      for(let i=-count;i<=count;i++){
        const section={x:u.x+Math.sin(u.yaw)*span*i/count,z:u.z+Math.cos(u.yaw)*span*i/count}
        const h=u.kind==='carrier'&&i!==0?def.deckHeight:def.height
        hit=Math.min(hit,cylinderTime(p,dx,dy,dz,section,r,u.y+h+.09,u.y-(p.torpedo?7:.09)))
      }
      continue
    }
    if(Math.abs(u.x-x)>u.r+Math.abs(dx)+.2||Math.abs(u.z-z)>u.r+Math.abs(dz)+.2)continue
    hit=Math.min(hit,cylinderTime(p,dx,dy,dz,u,u.r+.09,u.y+def.height+.09,u.y-(p.torpedo?1.5:.09)))
  }
  const t=Math.min(hit,1)
  p.x=clamp(p.x+t*dx,-HALF_W,HALF_W)
  p.y=Math.max(p.torpedo?-45:-.06,p.y+t*dy)
  p.z=clamp(p.z+t*dz,-HALF_H,HALF_H)
  return hit<=1
}

function detonate(g,p) {
  const source={id:p.source,kind:p.kind,team:p.team,x:p.x,z:p.z}
  const hits=[]
  let total=0
  for(const u of g.entities){
    if(!hostile(p,u)||u.deck==='parked'||(p.torpedo&&!u.naval))continue
    // The capital ship's submerged hull reaches the same depth here as
    // in the swept contact test. A torpedo striking its keel is a direct hit.
    const draft=p.torpedo&&u.kind==='carrier'?7:0
    const d=Math.hypot(Math.max(0,Math.sqrt(d2(u,p))-u.r),Math.max(0,p.y-u.y-DEFS[u.kind].height,u.y-draft-p.y))
    if(d>=p.radius)continue
    // Solid cover stops blast pressure. Trees only mitigate direct fire.
    if(p.y<4+groundHeight(g.map,p.x,p.z) && !inSight(g,{x:p.x,y:p.y,z:p.z},u,Math.sqrt(d2(u,p))||.001))continue
    const amount=Math.min(u.hp,p.strength*(1-(d/p.radius)**1.45))
    hits.push({target:u.id,damage:round(amount)})
    total+=amount
    damage(g,source,u,amount)
    if(u.kind==='carrier'&&u.hp>0&&!u.deckDisabled&&p.kind==='missile'&&p.missile&&amount>=120){
      const dx=p.x-u.x,dz=p.z-u.z
      u.deckDisabled=true
      u.deckHitX=round(clamp(dx*Math.cos(u.yaw)-dz*Math.sin(u.yaw),-32,32))
      u.deckHitZ=round(clamp(dx*Math.sin(u.yaw)+dz*Math.cos(u.yaw),-138,138))
      u.deckRestore=Math.min(1,Math.max(.95,u.hp/u.maxHp+.03))
      emit(g,u,'deckDisabled',{source:p.source,missile:p.id,x:p.x,y:DEFS.carrier.deckHeight,z:p.z})
      strikeDisabledCarrier(g,u,simAPI)
    }
  }
  if(g.urban&&!p.torpedo)structureHit(g,simAPI,source,p,p.strength*.94,p.radius)
  const target=hits.find(h=>h.target===p.target)?.target??hits[0]?.target??null
  const extra=p.missile?{missile:p.id,...(p.torpedo&&{torpedo:true}),tx:p.tx,ty:p.ty,tz:p.tz}:{grenade:p.id,bomb:!!p.bomb}
  emit(g,source,p.missile?'missileBlast':'grenadeBlast',
    {...extra,y:p.y,radius:p.radius,hits,target,damage:round(total)})
}

function advanceOrdnance(g,dt){
  for(let i=g.grenades.length-1;i>=0;i--){
    const p=g.grenades[i]
    const h=Math.min(dt,p.fuse)
    const impact=travel(g,p,p.x+p.vx*h,p.y+p.vy*h-.5*GRENADE.gravity*h*h,p.z+p.vz*h)
    p.vy-=GRENADE.gravity*h
    p.fuse-=h
    if(impact||p.fuse<1e-6){
      detonate(g,p)
      g.grenades.splice(i,1)
    }
  }
  for(let i=g.missiles.length-1;i>=0;i--){
    const p=g.missiles[i]
    const target=g.byId.get(p.target)
    if(p.torpedo){
      if(hostile(p,target)){p.tx=target.x;p.tz=target.z;p.ty=Math.min(-3,target.y+2)}
      const dx=p.tx-p.x,dz=p.tz-p.z,len=Math.hypot(dx,dz),f=Math.min(1,dt*24/Math.max(len,.001))
      p.vx=dx*f/dt;p.vz=dz*f/dt;p.vy=(p.ty-p.y)*f/dt
      p.age+=dt
      const x=p.x+p.vx*dt,z=p.z+p.vz*dt
      if(travel(g,p,x,p.y+p.vy*dt,z)||!isWater(g.map,x,z)||f===1||p.age>=p.flight){
        detonate(g,p);g.missiles.splice(i,1)
      }
      continue
    }
    if(intercept(g,p,simAPI)||g.quartet&&shieldIntercept(g,p,simAPI)){
      if(g.quartet)g.quartet.intercepts[1-p.team]++
      g.missiles.splice(i,1);continue
    }
    if(target?.submerged){p.target=null;p.lost=true;p.ty=.05}
    // Recompute the intercept point from the live target. Lose the lock on
    // death, then finish at its last known position. Cap lateral correction.
    if(!p.lost&&hostile(p,target)){p.tx=target.x;p.tz=target.z;p.ty=target.y+DEFS[target.kind].height*.55}
    const dx=p.tx-p.x,dz=p.tz-p.z
    const f=Math.min(1,dt/Math.max(dt,p.flight-p.age),p.cap*dt/Math.max(.001,Math.hypot(dx,dz)))
    p.age+=dt
    const k=Math.min(1,p.age/p.flight)
    const y=p.sy*(1-k)+p.ty*k+4*p.peak*k*(1-k)
    p.vx=dx*f/dt;p.vy=(y-p.y)/dt;p.vz=dz*f/dt
    if(travel(g,p,p.x+dx*f,y,p.z+dz*f)||k>=1){
      detonate(g,p)
      g.missiles.splice(i,1)
    }
  }
}

const simAPI={DEFS,covered,navalSpecial,sail,spawn,formation,recalc,assign,idle,advance,damage,emit,slide,speed,shoot,manualFire,dropBomb,launchMissile}
