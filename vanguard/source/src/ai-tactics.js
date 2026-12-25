// The language model may choose one key only. IDs, prices, targets and map
// coordinates are derived again from the current game snapshot on execution.
import {DEFS,TECH,buildError} from './sim.js'
import {metric} from './scale.js'

export const orders=Object.freeze({
  defend:'守卫基地',advance:'地空部队进攻敌方指挥中心',hold:'保持现有指令',
  infantry:'生产步兵',tank:'生产坦克',bomber:'生产轰炸机',missile:'生产巡航导弹车',engineer:'派工程兵抢修',repair:'晶矿维修',
  upgrade:'升级科技',fortify:'增建炮塔',antiair:'加强防空',reactor:'扩充人口',
  air:'空军支援',navy:'调动舰队',land:'登陆舰驶向对岸或放下跳板'
})
const land=new Set(['infantry','scout','tank','beam','missile'])
const air=new Set(['fighter','bomber','heli'])
const fleet=new Set(['boat','usv','destroyer','submarine'])
const structure=u=>DEFS[u.kind].building
const ready=u=>u.progress===1&&!u.down
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const nearest=(units,at)=>units.reduce((v,u)=>!v||distance(u,at)<distance(v,at)?u:v,null)
const name=u=>DEFS[u.kind].name
const pct=u=>Math.round(100*u.hp/u.maxHp)
const skip=detail=>({cmd:null,detail})
const ids=units=>units.map(u=>u.id)
const count=(units,kind)=>units.filter(e=>e.kind===kind).length
// Zero is the host's valid pilot ID. Rescue crews, occupied decks, ongoing
// repairs and the autonomous supply chain must survive a model decision.
const free=u=>ready(u)&&u.pilot==null&&!u.wave&&!u.evac&&!u.carry&&!u.revive&&
  !u.deck&&!u.repairing&&!u.repairTarget&&!u.healTarget&&!u.delivery&&
  u.kind!=='hauler'&&u.order!=='control'&&u.order!=='haul'

function context(state,team){
  if((team!==0&&team!==1)||!state?.players?.[team]||!Array.isArray(state.entities))return null
  const living=state.entities.filter(e=>e.hp>0&&Object.hasOwn(DEFS,e.kind))
  const own=living.filter(e=>e.team===team),enemies=living.filter(e=>e.team===1-team)
  const base=own.find(u=>u.kind==='hq'),goal=enemies.find(u=>u.kind==='hq')
  if(!base||!goal||state.winner!=null)return null
  const enemy=enemies.filter(e=>ready(e)&&!e.deck&&!structure(e)&&DEFS[e.kind].damage>0)
  const threat=nearest(enemy,base)
  const nearby=enemy.filter(u=>distance(u,base)<=DEFS.turret.range*2)
  const incoming=state.defense&&team===0?state.defense:null
  const towards=nearest(nearby,base)||incoming||threat||goal
  const facing=Math.atan2(towards.z-base.z,towards.x-base.x)
  const units=own.filter(u=>!u.unloading&&free(u))
  const damaged=units.filter(u=>u.hp<u.maxHp&&!['infantry','engineer','medic'].includes(u.kind))
    .sort((a,b)=>Number(b===base)-Number(a===base)||pct(a)-pct(b))
  const queues={}
  for(const u of own)for(const q of u.queue)queues[q.key]=(queues[q.key]||0)+1
  return {own,units,base,goal,enemy,enemies,nearby,threat,queues,facing,damaged,p:state.players[team],islands:state.islands,cap:state.supplyLimit||130}
}

function choices(c){
  const {own,units,base,goal,enemy,enemies,nearby,queues,facing,damaged,p}=c
  const options={hold:skip('保留现有指令，不消耗晶矿')}
  const available=kind=>units.filter(u=>u.kind===kind&&u.queue.length<6)
    .sort((a,b)=>a.queue.length-b.queue.length)[0]
  for(const kind of ['infantry','tank','bomber','missile']){
    const d=DEFS[kind],at=available(d.producer)
    if(at&&p.pop+d.pop<=p.cap&&p.credits>=d.cost)options[kind]={
      cmd:{type:'train',kind,id:at.id},detail:name(at)+'生产'+d.name+'，消耗 '+d.cost+' 晶矿'}
  }
  const lab=available('lab')
  if(lab){
    const keys=nearby.length?['armor','weapons','drive','economy']:['weapons','economy','armor','drive']
    const key=keys.find(k=>!queues[k]&&p.tech[k]<TECH[k].max&&p.credits>=TECH[k].cost)
    if(key)options.upgrade={cmd:{type:'research',id:lab.id,key},
      detail:'研发'+TECH[key].name+' '+(p.tech[key]+1)+' 级，消耗 '+TECH[key].cost+' 晶矿'}
  }
  if(own.filter(structure).length<35){
    for(const [action,kind] of [['fortify','turret'],['antiair','sam'],['reactor','reactor']]){
      if(p.credits<DEFS[kind].cost||own.some(u=>u.kind===kind&&!ready(u)))continue
      if(kind==='reactor'&&p.cap>=c.cap)continue
      options[action]={build:kind,detail:'在基地旁建造'+DEFS[kind].name+'，消耗 '+DEFS[kind].cost+' 晶矿'}
    }
  }

  const target=damaged[0]
  if(target&&p.credits>=1)options.repair={cmd:{type:'repair',ids:[target.id]},
    detail:'用晶矿维修'+name(target)+'，当前耐久 '+pct(target)+'%'}
  const job=damaged.find(u=>!u.air&&!u.naval&&!u.moving&&u.kind!=='dock')
  if(job){
    const crew=nearest(units.filter(u=>u.kind==='engineer'&&u.order==='idle'),job)
    const d=DEFS[job.kind].r
    if(crew&&distance(crew,job)>d+6){
      const a=Math.atan2(crew.z-job.z,crew.x-job.x)
      options.engineer={cmd:{type:'move',ids:[crew.id],x:job.x+(d+2)*Math.cos(a),z:job.z+(d+2)*Math.sin(a)},
        detail:'调一名工程兵到'+name(job)+'旁自动维修'}
    }
  }

  // An explicit target keeps the offensive moving beyond incidental combat.
  // The normal attack order still uses each unit's own navigation and weapons.
  const ground=units.filter(u=>land.has(u.kind)&&!u.battery)
  const wings=units.filter(u=>air.has(u.kind)).slice(0,6)
  const across=u=>distance(u,goal)<distance(u,base)
  // Keep island garrisons on their own landmass, and give the newly landed
  // squad a way to continue the assault once the bow ramp is empty.
  const assault=units.filter(u=>wings.includes(u)||ground.includes(u)&&
    (c.islands?across(u)||distance(u,goal)<=DEFS[u.kind].range:u.kind!=='infantry')).slice(0,30)
  const group=assault.length||c.islands?assault:ground.slice(0,12)
  if(group.length)options.advance={cmd:{type:'attack',ids:ids(group),target:goal.id},
    detail:'调动 '+group.length+' 个作战单位进攻敌方指挥中心'}
  const home=c.islands?ground.filter(u=>!across(u)):ground
  if(home.length){
    const guards=home.sort((a,b)=>distance(b,base)-distance(a,base)).slice(0,12)
    options.defend={cmd:{type:'move',ids:ids(guards),x:base.x+84*Math.cos(facing),z:base.z+84*Math.sin(facing)},
      detail:'调动 '+guards.length+' 个地面单位回防指挥中心'}
  }
  if(wings.length){
    const at=nearest(nearby.filter(u=>!u.submerged),base)||goal
    options.air={cmd:{type:'attack',ids:ids(wings),target:at.id},
      detail:'调动 '+wings.length+' 架飞机支援，目标为敌方'+name(at)}
  }
  const transports=units.filter(u=>u.kind==='landing'&&u.cargo)
  const readyShip=nearest(transports.filter(u=>u.canLand&&(!c.islands||across(u))),goal)
  if(readyShip)options.land={cmd:{type:'special',id:readyShip.id},detail:'放下登陆舰跳板，派出登陆队'}
  else if(transports.some(u=>u.assault===1&&u.autoLand&&u.order==='idle')){
    const ship=transports.find(u=>u.assault===1&&u.autoLand&&u.order==='idle')
    options.land={cmd:{type:'special',id:ship.id},detail:'令首批登陆舰提前出发，后续编队保持原航线'}
  }else if(c.islands&&transports.some(u=>!u.assault)){
    const ship=nearest(transports.filter(u=>!u.assault),goal)
    options.land={transport:ship.id,detail:'调动登陆舰前往对岸滩头'}
  }
  const ships=units.filter(u=>fleet.has(u.kind))
  if(ships.length){
    const at=nearest(enemy.filter(u=>u.naval&&!u.submerged),ships[0])||enemies.find(u=>u.kind==='dock')
    if(at){
      const group=ships.filter(u=>!(u.kind==='usv'&&at.kind==='submarine')&&(!u.submerged||at.naval)).slice(0,6)
      if(group.length)options.navy={cmd:{type:'attack',ids:ids(group),target:at.id},
        detail:'调动 '+group.length+' 艘舰艇，目标为敌方'+name(at)}
    }
  }
  return options
}

function forces(units){
  const result={land:0,air:0,sea:0}
  for(const u of units)if(ready(u)&&!structure(u)&&DEFS[u.kind].damage>0)
    result[u.naval?'sea':u.air?'air':'land']++
  return result
}
export function brief(state,team){
  const c=context(state,team)
  if(!c)return {actions:[],status:'战局不可用或已结束'}
  const {p,own,base,goal,threat,nearby,enemy,queues}=c
  const d=state.defense
  return {
    team,seconds:Math.floor(state.time),credits:p.credits,income:p.income,pop:p.pop,cap:p.cap,
    economy:{mines:count(own,'mine'),haulers:count(own,'hauler'),cargo:own.reduce((n,u)=>n+(u.load||0),0)},
    base:{hp:base.hp,maxHp:base.maxHp,repairing:base.repairing,
      damagedBuildings:own.filter(u=>structure(u)&&ready(u)&&u.hp<u.maxHp).length,
      towers:count(own.filter(ready),'turret'),sam:count(own.filter(ready),'sam')},
    tech:{...p.tech},queues,forces:forces(own),
    readyBombers:count(c.units,'bomber'),readyMissiles:count(c.units,'missile'),
    attackingHQ:c.units.filter(u=>u.order==='attack'&&u.target===goal.id).length,wounded:own.filter(u=>u.down).length,
    enemy:{...forces(enemy),basePct:pct(goal),nearBase:nearby.length,
      nearest:threat?{kind:name(threat),meters:metric(distance(threat,base))}:null},
    defense:d?{wave:d.wave,total:d.total,phase:d.phase,countdown:Math.ceil(d.countdown),remaining:d.remaining||0,boss:!!d.boss}:null,
    actions:Object.keys(choices(c))
  }
}

export function plan(state,team,action,map){
  if(typeof action!=='string'||!Object.hasOwn(orders,action))return skip('未知行动，未下令')
  const c=context(state,team)
  if(!c)return skip('战局不可用或已结束')
  const choice=choices(c)[action]
  if(!choice)return skip(orders[action]+'当前不可用，保留现有指令')
  if(choice.transport){
    const point=map?.scenario?.approach?.[1-team]
    if(!point)return skip('当前战场没有登陆点')
    return {cmd:{type:'move',ids:[choice.transport],x:point.x,z:point.z},detail:choice.detail}
  }
  if(!choice.build)return choice
  if(!Array.isArray(map?.obstacles))return skip('缺少战场地形，无法建造')
  // A new building still needs the same map validation as a human placement.
  const kind=choice.build,angle=c.facing+(kind==='reactor'?Math.PI:0)
  for(const radius of [132,156,100,72,48]){
    for(let i=0;i<32;i++){
      const a=angle+Math.ceil(i/2)*(i%2?1:-1)*Math.PI/16
      const x=Math.round(c.base.x+radius*Math.cos(a)),z=Math.round(c.base.z+radius*Math.sin(a))
      if(!buildError(state,map,team,kind,x,z))return {cmd:{type:'build',kind,x,z},detail:choice.detail}
    }
  }
  return skip('基地周围没有可用建造位置')
}
