// Northwind airhead. Positions are shared by the simulation, terrain and clients.
// A world unit is 1.25 m; each runway measures 3,400 m by 60 m.
import {nearestPoint} from './navigation.js'

export const RUNWAYS=[-350,350]
export const TOWER={x:-126,z:-74}
export const HANGARS=[[-347,-138,72,51],[-251,-138,72,51],[-389,143,92,57],[400,147,86,56],[514,147,86,56],[472,-144,67,47]]
export const PARKED=[[-269,105,-.29],[248,-115,.3],[-374,-54,.28],[392,-84,-.32]]
export const BARRIERS=[[127,63],[137,-79],[-143,69],[34,-142],[-46,142],[192,158],[208,-168],[-187,-165]]
export function airportMap(map,rand){
  map.scenario={type:'airport',bases:[{x:0,z:0},{x:3400,z:0}],focus:{x:0,z:0},approach:[],beaches:[],docks:[]}
  const occupied=(x,z,r,h)=>map.obstacles.push({x,z,r,h,urban:true})
  occupied(TOWER.x,TOWER.z,9,39)
  for(const [x,z,w,d] of HANGARS){
    for(const sign of [-1,1])occupied(x+sign*w*.24,z,d*.46,19)
  }
  for(const [x,z,yaw] of PARKED){
    for(const station of [-23,-13,-3,7,17,24])occupied(x+Math.sin(yaw)*station,z+Math.cos(yaw)*station,4,9)
  }
  for(const [x,z] of BARRIERS)for(const sign of [-1,1])occupied(x+sign*2,z,1.95,1.64)
  for(const z of RUNWAYS)map.roads.push({path:[[-1360,z],[1360,z]],w:24})
  map.roads.push({path:[[-1840,0],[3400,0]],w:10},{path:[[0,-1200],[0,1200]],w:8})
  for(let i=0;i<171;i++){
    const z=(i%2?1:-1)*(490+rand()*590),x=(rand()-.5)*3600
    if(Math.abs(x)>38)map.trees.push({x,z})
  }
  return map
}

const titles=['跑道空降','机降突袭','货场突围','两翼夹击','低空突防','空地总攻']
const lanes=[[242,-176],[203,132],[-244,54],[205,-181],[-170,171],[231,178]]
const clamp=t=>Math.max(0,Math.min(1,t))
const smooth=t=>(t=clamp(t),t*t*(3-2*t))
export function prepareAirport(d){
  d.countdown=d.wave?14:10
  d.airport.title=titles[d.wave]
  ;[d.x,d.z]=lanes[d.wave]
}
function kit(u,index){
  const type=['uav',null,'aa',null,'at','jam',null,null,'at',null][index%10]
  if(type)u.kit=type
}
export function initAirport(g,api){
  const d=g.defense
  d.airport={title:titles[0],transports:[],drops:[],serial:0}
  if(d.level===0)d.hq.maxHp=d.hq.hp=4800
  g.entities.filter(e=>!e.team&&e.kind==='infantry').forEach(kit)
  for(const side of [0,1]){
    const x=side?3400:0
    api.spawn(g,side,'airfield',x-185,11,Math.PI*.5)
    api.spawn(g,side,'reactor',x-110,32,0)
    const jammer=api.spawn(g,side,'jammer',x-68,66,0)
    // Keep the sentries on the near side of the added antenna platform.
    for(const u of g.entities){
      if(u.kind==='infantry'&&Math.hypot(u.x-jammer.x,u.z-jammer.z)<u.r+jammer.r)u.z-=4
    }
    for(let i=0;i<2;i++)api.spawn(g,side,'medic',x-15,36+i*6,1.57)
  }
  for(const sign of [-1,1]){
    for(let i=0;i<8;i++){
      const x=sign*(i<4?111:24)+(i%4)*2.3,z=sign*(i<4?58:114)
      const u=api.spawn(g,0,'infantry',x,z,sign*1.57)
      kit(u,i+1)
    }
  }
  api.recalc(g)
}

// The jump is integrated analytically. Snapshot times and actual deployments use
// the very same trajectory, including opening drag and sideways wind.
export function dropPose(q,time){
  const t=Math.max(0,time-q.at),p=clamp(t/(q.until-q.at))
  if(q.mode==='lift'){
    const a=1-smooth(p)
    return {x:q.x,z:q.z,y:q.y*a,yaw:q.yaw,open:0}
  }
  const open=smooth((t-.59)/1.18)*(1-smooth((p-.978)/.022))
  const glide=(1-Math.exp(-2.8*t))*.62+.38*p
  const sway=open*Math.sin(p*Math.PI)
  return {x:q.x+(q.tx-q.x)*glide+.52*sway*Math.cos(q.id+1.37*t),
    z:q.z+(q.tz-q.z)*p+1.4*sway*Math.sin(t*.84+q.id*.7),
    y:Math.max(0,q.y*(1-p)+Math.max(0,5*t*(1-t/1.7))),
    open,yaw:q.yaw+.21*sway*Math.sin(t*.8)}
}
function dispatch(g,api,team,mode,x,z,sign,count){
  const cargo=mode==='cargo',speed=cargo?75:42
  const axis=cargo?1:0,travel=cargo?9:10
  const dx=-axis*sign,dz=-(1-axis)*sign
  const yaw=Math.atan2(dx,dz),range=cargo?travel*speed:travel*speed*.5
  const e=api.spawn(g,team,cargo?'bomber':'heli',x-dx*range,z-dz*range,yaw)
  e.airbridge=mode;e.moving=true
  e.speed=speed;e.vx=dx*speed;e.vz=dz*speed;e.vy=0
  e.y=cargo?97:73;e.altitude=e.y
  e.hp=e.maxHp=cargo?1860:2250
  const approach=g.time+travel,exit=approach+(cargo?6:10)
  const f={id:e.id,mode,team,at:g.time,approach,exit,x,z,dx,dz,count,released:0,yaw}
  g.defense.airport.transports.push(f)
  api.emit(g,e,'airlift',{mode,wave:g.defense.wave,tx:x,tz:z})
}
export function launchAirport(g,api){
  const d=g.defense,i=d.wave,sign=i%2?1:-1
  const [x,z]=lanes[i-1]
  if(i===1||i===3||i>=5)dispatch(g,api,1,'cargo',x+sign*85,z,sign,16)
  if(i===1||i===4||i===6)dispatch(g,api,1,'lift',309,87,1,8)
  if(i!==3)dispatch(g,api,1,'lift',i===1?263:x,i===1?116:z,Math.sign(i===1?116:z),8)
  if(i===1||i===4)dispatch(g,api,0,'lift',-97,95,1,6)
  if(i===3||i===6)dispatch(g,api,0,'cargo',-203,181,-1,10)
  if(i===4||i===6)dispatch(g,api,1,'lift',-200,-88,-1,10)
  // Armoured columns must approach by road; airborne infantry only appear
  // when their own feet reach the apron.
  const line=[['scout',i+2],['tank',[1,2,3,4,5,7][i-1]],['beam',i>=4?2:0],['heli',i>=4?1:0]]
  let n=0
  for(const [kind,total] of line){
    for(let j=0;j<total;j++,n++){
      const east=i===3||i===5?-1:1
      const x=east*(532+Math.floor(n/5)*23),z=(n%5-2)*17+(i%2?0:50)
      const u=api.spawn(g,1,kind,x,z,-east*Math.PI/2)
      assault(g,u,api,kind==='tank'&&j===0&&i%3===0)
    }
  }
  if(i===2||i===4||i===6){
    const support=d.level===0?6:d.level===1?2:1
    for(let j=0;j<support;j++){
      const u=api.spawn(g,0,'tank',-260,-38+j*15,Math.PI/2)
      api.assign(u,'move',-75+j*46,94)
    }
    if(d.level===0){
      api.spawn(g,0,'heli',-236,63,Math.PI/2)
      api.spawn(g,0,'medic',-45,-20,0)
    }
    api.recalc(g)
  }
  d.remaining=pendingAirport(g)
}
function assault(g,u,api,boss=false){
  const d=g.defense
  u.wave=d.wave;u.boss=boss
  if(boss)d.boss=u.id
  u.hp=u.maxHp=Math.round(u.hp*[.82,1,1.28][d.level]*(1+.05*d.wave)*(boss?3.8:1))
  u.assaultRange=u.kind==='infantry'?128:u.kind==='scout'?220:boss?346:295
  api.assign(u,'attack',d.hq.x,d.hq.z,d.hq.id)
}
function release(g,f,e,api){
  const a=g.defense.airport,cargo=f.mode==='cargo',j=f.released++
  const side=j%2?1:-1,dist=cargo?21:0
  const q={mode:f.mode,team:f.team,id:++a.serial,plane:e.id,at:g.time,
    until:g.time+(cargo?16.8+j%3*.19:3.04),yaw:f.yaw,
    x:e.x-f.dx*dist+side*f.dz*1.23,z:e.z-f.dz*dist-side*f.dx*1.23,y:e.y+(cargo?.16:.46),
    tx:e.x+f.dx*13,tz:e.z+side*(9+Math.floor(j/2)%3*2)}
  a.drops.push(q)
  api.emit(g,e,'drop',{dropId:q.id,mode:f.mode,team:e.team,x:q.x,z:q.z,y:q.y})
}
function deploy(g,q,api){
  const p=dropPose(q,q.until)
  const pt=nearestPoint(g.nav,p.x,p.z,api.DEFS.infantry.r,false,(x,z)=>g.entities.some(u=>
    !u.air&&Math.hypot(u.x-x,u.z-z)<u.r+.68))
  if(!pt)return
  const u=api.spawn(g,q.team,'infantry',pt.x,pt.z,q.yaw)
  kit(u,q.id)
  if(q.team)assault(g,u,api)
  else api.assign(u,'attackMove',40+(q.id%5)*4,q.z*.68)
  api.emit(g,u,'touchdown',{dropId:q.id,mode:q.mode,wave:g.defense.wave})
}
function pendingAirport(g){
  const {transports,drops}=g.defense.airport
  return drops.filter(q=>q.team).length+transports.reduce((n,f)=>n+(f.team?f.count-f.released:0),0)
}
export function advanceAirport(g,api){
  const a=g.defense.airport,now=g.time
  a.transports=a.transports.filter(f=>{
    const e=g.byId.get(f.id)
    if(!e||e.hp<=0)return false
    const cargo=f.mode==='cargo',elapsed=now-f.at,away=Math.max(0,now-f.exit)
    const lastY=e.y
    let dist
    if(cargo){
      dist=(now-f.approach)*75
      e.y=97+away*3
      e.speed=75
    }else{
      const approach=clamp(elapsed/10),escape=clamp(away/8)
      dist=-210*(1-approach)**2+168*escape**2+Math.max(0,away-8)*42
      e.y=73-54*smooth(approach)+51*smooth(escape)+.11*Math.sin(elapsed*2.23)
      e.speed=42*(1-approach+escape)
    }
    if(away>(cargo?11:15)){
      e.hp=0
      return false
    }
    e.x=f.x+dist*f.dx;e.z=f.z+dist*f.dz
    e.vx=f.dx*e.speed;e.vz=f.dz*e.speed;e.vy=(e.y-lastY)*20
    e.pitch=Math.atan2(e.vy,e.speed+21)*.43
    e.moving=true
    while(f.released<f.count&&now>=f.approach+(cargo?.21*f.released:1.58*Math.floor(f.released/2)))release(g,f,e,api)
    return true
  })
  let landed=false
  a.drops=a.drops.filter(q=>{
    if(q.mode==='lift'&&!g.byId.has(q.plane))return false
    if(now<q.until)return true
    deploy(g,q,api);landed=true
    return false
  })
  if(landed)api.recalc(g)
  return pendingAirport(g)
}
export function airportSnapshot(a){
  return {title:a.title,transports:a.transports.map(f=>({...f})),drops:a.drops.map(q=>({...q}))}
}
