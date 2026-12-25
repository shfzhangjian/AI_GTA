// The four fronts share the same clock and map. Timed events dispatch units
// and issue initial orders. After that the normal simulation owns each unit.
import {beginInland,updateInland,inlandSnapshot} from './inland.js'
import {nearestPoint} from './navigation.js'
import {reinforceHull} from './convoy.js'
import {dockYaw} from './naval.js'

const east=Math.PI/2,west=-east
const names=['霜岬','长浦','晴川','南屿']
const wings=['北辰舰队','东部编队','岚湾联队','南部编队']
const cargo=['tank','scout','infantry','infantry','infantry','engineer','medic']
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const offset=(a,x,z=0)=>({x:a.x+x,z:a.z+z})
const aim=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)
const active=u=>u&&u.hp>0&&!u.down&&!u.evac
const deadline=1440

export function quartetSnapshot(q){
  const {phase,title,detail,x,z,next}=q
  return {phase,title,detail,x,z,next,deadline,inland:inlandSnapshot(q.inland),intercepts:[...q.intercepts],losses:[...q.losses],
    fronts:q.fronts.map(b=>({...b,hold:Math.round(b.hold*100)/100})),log:q.log.map(e=>({...e}))}
}

function report(g,api,p,title,detail,call,answer){
  const q=g.quartet
  const entry={time:Math.round(g.time*10)/10,title,detail,x:p.x,z:p.z}
  q.log.push(entry)
  if(q.log.length>24)q.log.shift()
  Object.assign(q,{title,detail,x:p.x,z:p.z})
  api.emit(g,{...p,id:0,kind:'hq',team:0},'dispatch',{title,detail,call,answer})
}
function deploy(g,api,team,kind,p,lane,wing=team?'列岛守备军':wings[lane],yaw=team?west:east){
  const d=api.DEFS[kind]
  const pos=d.air?p:nearestPoint(g.nav,p.x,p.z,d.r,!!d.naval,(x,z)=>g.entities.some(
    u=>!u.air&&(u.x-x)**2+(u.z-z)**2<(u.r+d.r+(d.naval?5:.7))**2))
  if(!pos)return
  return Object.assign(api.spawn(g,team,kind,pos.x,pos.z,yaw),{lane,wing})
}

function transport(g,api,lane,side,depart,offshore,wing=wings[lane]){
  const {ports,lanes}=g.map.scenario
  const shore=offset(lanes[lane],0,side)
  const p=offshore?offset(shore,-offshore):offset(ports[lane],61,side)
  const ship=deploy(g,api,0,'landing',p,lane,wing,offshore?east:west)
  if(!ship)return
  const q=g.quartet
  reinforceHull(ship,3.5)
  Object.assign(ship,{assault:++q.ship,manifest:cargo,cargo:7,autoLand:true,
    loadingUntil:offshore?0:26+lane*1.2+(side>0?2:0),depart,ramp:{shore,end:offset(shore,-61),yaw:east}})
  return ship
}

function sortie(g,api,team,p,target,n,lane,wing,runway=false){
  if(!active(target))return
  for(let i=0;i<n;i++){
    const from=offset(p,(team?1:-1)*i*52,(i%2?-1:1)*Math.ceil(i/2)*64)
    const jet=deploy(g,api,team,i%3===2?'fighter':'bomber',from,lane,wing,aim(from,target))
    api.assign(jet,'attack',target.x,target.z,target.id)
    jet.launchCooldown=(runway?4:1.3)+i*.38
    if(runway){jet.y=12+i*5;jet.vy=24;jet.pitch=.18}
  }
}

export function deployQuartet(g,api){
  const map=g.map.scenario,{lanes,ports,docks,bases,focus,cityTarget}=map
  g.fronts=[1]
  const q=g.quartet={phase:0,inland:null,ship:0,log:[],losses:[0,0],intercepts:[0,0],next:10,
    fronts:lanes.map((p,i)=>({...p,name:names[i],force:wings[i],hold:0,secured:false,count:0,defenders:0,landed:0})),
    volley:[]}
  for(const u of g.structures)if(u.kind==='hq')reinforceHull(u,4)
  for(const team of [0,1]){
    const b=bases[team],s=team?-1:1
    const d=docks[team]
    api.spawn(g,team,'dock',d.x,d.z,dockYaw(g.map,d.x,d.z))
    for(const [kind,x,z] of [['airfield',-144,-32],['mine',-120,72],['hauler',-103,64],['medic',42,-5],['sam',77,84]])
      deploy(g,api,team,kind,offset(b,x*s,z*s),1)
  }
  const patrol=deploy(g,api,0,'destroyer',focus,3,'礁区巡逻队',.24)
  q.patrol=patrol.id
  sortie(g,api,1,offset(focus,1490,-220),patrol,6,3,'列岛突击机群')
  q.city=deploy(g,api,1,'lab',cityTarget,1,'港区指挥网').id
  for(const [i,b] of lanes.entries()){
    const port=ports[i]
    for(const side of [-1,1]){
      const tower=deploy(g,api,1,'turret',offset(b,120,side*48),i)
      tower.bunker=true
      for(let j=0;j<5;j++)deploy(g,api,1,'infantry',offset(b,143+j%2*5,side*(13+j*7)),i)
      deploy(g,api,1,'scout',offset(b,182,side*52),i)
      deploy(g,api,0,'destroyer',offset(port,268,side*173),i)
      transport(g,api,i,side*63,27+i*1.2+(side===1?14:0),0)
    }
    deploy(g,api,1,'tank',offset(b,197),i)
    deploy(g,api,1,'medic',offset(b,170,-21),i)
    deploy(g,api,1,'sam',offset(b,246,-86),i,'天幕防空群')
    deploy(g,api,0,'sam',offset(port,-95,88),i)
    for(let j=0;j<5;j++){
      const unit=deploy(g,api,0,'missile',offset(port,-61-j%2*9,-63+j*22),i)
      unit.battery=true
    }
    const battery=deploy(g,api,1,'missile',offset(b,367,105),i,'列岛反击群')
    battery.battery=true
  }
  q.airbase=deploy(g,api,1,'airfield',offset(lanes[2],542,-252),2,'外海盟军').id
  report(g,api,focus,'暗礁突袭','巡逻驱逐舰遭遇突击机群，正独立迎击。','Incoming','Attack')
}

// Coastal air defence launches a visible counter-round. It resolves only
// after it meets a still-live projectile; one battery cannot reserve a swarm.
export function shieldIntercept(g,p,api){
  if(p.torpedo||p.kind==='sam'||p.age<.2)return false
  if(p.screen){
    if(g.time<p.screen.at)return false
    const e=p.screen
    api.emit(g,e,'intercept',{missile:p.id,target:p.target,source:p.source,shield:true,
      tx:p.x,ty:p.y,tz:p.z})
    return true
  }
  for(const e of g.entities){
    if(e.kind!=='sam'||e.team===p.team||!active(e)||e.progress<1||e.screenUntil>g.time)continue
    const d=Math.hypot(distance(e,p),p.y-e.y)
    if(d>720)continue
    const delay=Math.min(.88,d/1120)
    if(p.flight-p.age<delay)continue
    e.screenUntil=g.time+7
    const y=e.y+api.DEFS.sam.eye
    p.screen={kind:e.kind,id:e.id,x:e.x,y,z:e.z,team:e.team,at:g.time+delay}
    api.emit(g,e,'screen',{y,missile:p.id,flight:delay,tx:p.x+p.vx*delay,ty:p.y+p.vy*delay,tz:p.z+p.vz*delay})
    break
  }
  return false
}

function barrage(g,team,targets,lane=null){
  const guns=g.entities.filter(u=>u.team===team&&u.battery&&(lane==null||u.lane===lane))
  for(const [i,u] of guns.entries()){
    const target=targets(u,i)
    if(target)g.quartet.volley.push({at:g.time+(i%5)*.24,id:u.id,point:{x:target.x,z:target.z},target:target.id})
  }
}
function launch(g,api,q){
  q.volley=q.volley.filter(order=>{
    if(order.at>g.time+.001)return true
    const u=g.byId.get(order.id)
    if(active(u)&&u.order==='idle'&&!u.control&&u.cooldown<=.01&&!(u.manualUntil>g.time)){
      const t=g.byId.get(order.target)
      u.aim=aim(u,t||order.point)
      api.launchMissile(g,u,t||null,order.point.x,order.point.z)
    }
    return false
  })
}
// Update fire missions from surviving units. Explicit player fire orders
// always take precedence over the reserve group's automatic support.
function reserveFire(g){
  const target=g.entities.filter(u=>u.team===1&&active(u)&&u.kind==='missile'&&
    distance(u,g.map.scenario.lanes[1])<1800)
  if(target.length)barrage(g,0,(u,i)=>target[i%target.length])
}
function coastalFire(g){
  const {lanes}=g.map.scenario
  const targets=lanes.map((p,i)=>g.entities.filter(u=>u.team===1&&u.lane===i&&active(u)&&
    !u.air&&!u.naval&&distance(u,p)<330).sort((a,b)=>Number(!!b.bunker)-Number(!!a.bunker)||b.maxHp-a.maxHp))
  barrage(g,0,(u,j)=>targets[u.lane][j%5]||offset(lanes[u.lane],145,j%5*28-56))
}

function reserves(g,api,i){
  const b=g.map.scenario.lanes[i]
  for(let j=0;j<8;j++){
    const u=deploy(g,api,1,j===0?'tank':j===1?'scout':'infantry',offset(b,349+j*7,17-(j%4)*10),i,'岛内机动队')
    if(u)api.assign(u,'attackMove',b.x+66,b.z+(j-4)*4)
  }
}
function ships(g,api,team,i){
  const b=g.map.scenario.lanes[i]
  for(const [j,kind] of ['destroyer','destroyer','submarine','boat','boat'].entries()){
    const s=team?-1:1
    const p=offset(b,team?-540:-2310,(j%2?1:-1)*(164+j*60))
    const ship=deploy(g,api,team,kind,p,i)
    if(ship)api.assign(ship,'move',ship.x+s*680,ship.z)
  }
}

const beats=[
  [10,'boarding'],[27,'departure'],[56,'sortie'],[84,'response'],[108,'peninsula'],[131,'city'],
  [167,'fleet'],[213,'north'],[265,'reinforce'],[306,'counter'],[355,'salvo'],
  [393,'sea'],[438,'support'],[474,'land'],[535,'joint'],[580,'reserve'],[628,'final'],[711,'last']
]
function stage(g,api,key){
  const q=g.quartet,{lanes,ports,cityTarget}=g.map.scenario
  const ship=(i,kind='landing')=>g.entities.find(u=>u.lane===i&&u.kind===kind&&u.team===0&&active(u))
  const send=(...args)=>report(g,api,...args)
  const activeTargets=()=>g.entities.filter(u=>!u.team&&u.naval&&active(u))
  switch(key){
    case 'boarding':
      send(offset(ports[1],30,-63),'四港登船',(g.byId.has(q.patrol)?'巡逻舰仍在作战。':'巡逻舰沉没。')+'东部、南部舰队与两支盟军开始登船。','Ready','Hold')
      break
    case 'departure':
      for(const e of g.entities){
        if(!e.team&&e.kind==='destroyer'&&e.id!==q.patrol&&lanes[e.lane]&&e.order==='idle'&&!e.control){
          api.assign(e,'move',lanes[e.lane].x-515,e.z)
        }
      }
      send(ship(3)||ports[3],'联合出航','四路航渡开始。点战区图切换编队，单机可用倍速。','Port','Ready')
      break
    case 'sortie':{
      const base=g.byId.get(q.airbase)
      const escorts=activeTargets().filter(u=>u.kind==='destroyer')
      const target=ship(2,'destroyer')||escorts[0]
      if(base&&target)sortie(g,api,1,offset(base,-55),target,6,2,'外海盟军',true)
      barrage(g,1,(u,i)=>escorts[i%escorts.length])
      send(base||lanes[2],'外海基地警报',base?'外海盟军机群起飞，沿岸反击群发射导弹。':'外海机场已失守，反击群独立作战。','Incoming','Flight')
      break
    }
    case 'response':{
      const target=g.entities.find(u=>u.team&&u.air)
      if(target)sortie(g,api,0,offset(ports[2],85),target,5,2,'东部航空队')
      send(ship(2,'destroyer')||ship(2)||ports[2],'护航截击','护航舰与防空阵地共同保护运输队。','Flight','Incoming')
      break
    }
    case 'peninsula':
      barrage(g,0,()=>g.byId.get(q.city)||cityTarget,2)
      send(offset(ports[2],-66,-20),'半岛远火','岚湾联队向长浦港区指挥站发射远程导弹。','Volley','Incoming')
      break
    case 'city':
      const station=g.byId.get(q.city)
      send(cityTarget,'长浦港区',!station?'港区指挥站已被摧毁。':station.hp<station.maxHp?
        '港区指挥站中弹，耐久剩余 '+Math.ceil(100*station.hp/station.maxHp)+'%。':'港区指挥站完好。','Fire','Hold')
      break
    case 'fleet':
      ships(g,api,1,1);ships(g,api,0,1)
      send(offset(lanes[1],-1425),'海峡遭遇战','驱逐舰与潜艇在长浦外海交火。','Ping','Fish')
      break
    case 'north':
      for(const side of [-1,1])transport(g,api,0,side*112,g.time+(side>0?12:1),748)
      deploy(g,api,0,'destroyer',offset(lanes[0],-708,230),0)
      send(offset(lanes[0],-748),'北线先遣队','北辰舰队先遣梯队抵达霜岬外海。','Port','Hold')
      break
    case 'reinforce':
      barrage(g,0,(u,j)=>offset(lanes[0],120+((j%2)*27),j*24-48),0)
      send(offset(lanes[0],-165),'霜岬抢滩','先遣登陆舰逼近滩头，舰炮支援。','Beach','Hold')
      break
    case 'counter':
      reserves(g,api,0)
      if(ship(0))sortie(g,api,1,offset(lanes[0],1360,290),ship(0),3,0,'北岛守备队')
      send(offset(lanes[0],120),'守军反击','守备军装甲预备队与空中编队向霜岬反击。','Hold','Push')
      break
    case 'salvo':
      coastalFire(g)
      send(offset(ports[3],-66,-20),'沿岸联合齐射','各港远火部队齐射，天幕防空群开始拦截。','Volley','Incoming')
      break
    case 'sea':
      ships(g,api,1,3);ships(g,api,0,3)
      send(offset(lanes[3],-975),'南线海战','南线舰队与列岛增援编队交火。','Fish','Attack')
      break
    case 'support':
      coastalFire(g)
      for(const i of [0,3])reserves(g,api,i)
      send(ship(3)||lanes[3],'第二轮火力支援','南北两线交战，守军向海岸增援。','Volley','Hold')
      break
    case 'land':{
      // The reserve group arrives from outside the play area. Escorts
      // have their own damage and interception cooldowns like every hull.
      const muster=offset(lanes[1],-1620,-390)
      const flagship=deploy(g,api,0,'carrier',muster,1,'联合增援舰队')
      if(flagship){
        api.assign(flagship,'move',lanes[1].x-720,muster.z)
        const target=g.entities.find(u=>u.team&&u.naval&&distance(u,flagship)<3000)
        if(target)sortie(g,api,0,offset(flagship,85),target,3,1,'联合增援舰队',true)
      }
      ships(g,api,0,1)
      reserveFire(g)
      send(muster,'联合舰队增援','增援航母编队抵达长浦外海，掩护登陆舰前进。','Port','Incoming')
      break
    }
    case 'joint':
      for(const side of [-1,1]){
        const sub=deploy(g,api,0,'submarine',offset(lanes[1],-639,side*271),1,'联合增援舰队')
        if(sub)sub.submerged=true
        const guard=deploy(g,api,0,'destroyer',offset(lanes[1],-856,side*326),1,'联合增援舰队')
        if(guard)api.assign(guard,'move',lanes[1].x-364,guard.z)
      }
      for(const [j,force] of wings.entries()){
        if(j!==1)transport(g,api,1,[-155,0,157,-208][j],g.time+3+j*3,765+45*j,force)
      }
      reserveFire(g)
      send(offset(lanes[1],-782),'三方会师','北辰、岚湾和南部编队支援东部主力，在长浦会合。','Port','Incoming')
      break
    case 'reserve':
      reserveFire(g)
      for(const i of [1,2])reserves(g,api,i)
      send(offset(lanes[1],190),'长浦反击','机动队从港区出动，争夺主岛。','Hold','Push')
      break
    case 'final':
      coastalFire(g)
      send(offset(lanes[1],25),'主岛登陆','掩护突击队上岸。每处滩头须保持兵力优势 12 秒。','Beach','Hold')
      break
    case 'last':
      for(const [i,f] of q.fronts.entries())if(!f.secured)transport(g,api,i,20,g.time+2,435)
      send(q.fronts.find(f=>!f.secured)||lanes[1],'末批增援','最后一批登陆舰抵达，守备军尚未放弃。','Port','Hold')
      break
  }
  api.recalc(g)
}

export function updateQuartet(g,dt,api){
  const q=g.quartet
  while(!q.inland&&q.phase<beats.length&&g.time+.00001>=beats[q.phase][0]){
    const key=beats[q.phase++][1]
    stage(g,api,key)
    q.next=beats[q.phase]?.[0]??deadline
  }
  if(q.volley.length)launch(g,api,q)
  if(!q.inland)for(const f of q.fronts){
    let lead=null,count=0,defenders=0,landed=0
    for(const u of g.entities){
      if(!active(u)||u.air||u.naval||u.unloading||u.disembarkUntil>g.time||distance(f,u)>176)continue
      const d=api.DEFS[u.kind]
      if(!d.damage||u.progress<1)continue
      if(u.team)defenders++
      else if(!d.building){
        count++
        if(u.disembarkUntil!=null){lead=u;landed++}
      }
    }
    Object.assign(f,{count,defenders,landed})
    if(f.secured)continue
    const hold=count>=2&&landed&&count>defenders
    f.hold=lead?Math.max(0,Math.min(12,f.hold+(hold?dt:-2*dt))):0
    if(f.hold<12-1e-6)continue
    f.secured=true
    f.securedAt=Math.round(g.time*100)/100
    g.players[0].credits+=300
    api.emit(g,lead,'beachhead',{x:f.x,z:f.z,bonus:300})
    report(g,api,f,f.name+'已占领',f.force+'建立滩头阵地，获得 300 晶矿。','Secure','Hold')
  }
  if(q.inland)updateInland(g,dt,api,deploy,report,deadline)
  else if(q.fronts.every(f=>f.secured))beginInland(g,api,deploy,report)
  if(g.winner==null&&g.time>=deadline-.00001){
    g.winner=1
    const c=q.inland
    report(g,api,c?c.objectives[c.index]:q.fronts.find(f=>!f.secured),'防线稳固','战役时限已到，列岛守备军守住指挥中心。',null,'Win')
  }
}
