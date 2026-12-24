// Optional asymmetric survival rules. The defending HQ and all reinforcements
// are ordinary simulated units. In LAN the second player controls a separate
// attacking army while the timed columns stay under server control.
import {nearestPoint} from './navigation.js'

const waves=[
  {dx:1,dz:0,reward:260,units:{scout:4,infantry:8}},
  {dx:.66,dz:-.75,reward:350,units:{scout:5,infantry:9,tank:2}},
  {dx:-1,dz:.1,reward:525,units:{scout:5,tank:3,infantry:7},boss:'tank'},
  {dx:-.3,dz:-.95,reward:600,units:{scout:5,heli:3,beam:3,tank:3,infantry:5}},
  {dx:.5,dz:.87,reward:740,units:{scout:7,heli:3,tank:5,beam:3,infantry:7}},
  {dx:.97,dz:-.24,reward:1000,units:{scout:6,tank:6,heli:4,beam:5,infantry:9},boss:'beam'}
]
const format=t=>Math.max(0,Math.round(t*100)/100)
function prepare(g){
  const d=g.defense,w=waves[d.wave]
  d.phase='prepare'
  d.countdown=d.wave?20:40
  d.reward=w.reward
  d.boss=null
  d.x=Math.round(d.hq.x+w.dx*450)
  d.z=Math.round(d.hq.z+w.dz*450)
}
export function initDefense(g,level){
  const hq=g.structures.find(u=>!u.team&&u.kind==='hq')
  g.defense={hq,level,wave:0,total:waves.length,bonus:0,remaining:0}
  prepare(g)
}
export function defenseSnapshot(g){
  const {hq,level,...d}=g.defense
  return {...d,countdown:format(d.countdown)}
}
export function launchWave(g,team,api){
  if(!g.defense)return '当前不是守塔模式'
  if(team!==0)return '仅守方可以提前开始下一波'
  const d=g.defense
  if(d.phase!=='prepare')return '请先击退当前攻势'
  const w=waves[d.wave++],side=d.wave%2?1:-1
  const roster=[]
  for(const [kind,count] of Object.entries(w.units)){
    for(let i=0;i<count;i++)roster.push({kind})
  }
  if(w.boss)roster.push({kind:w.boss,boss:true})
  for(const [i,{kind,boss}] of roster.entries()){
    const def=api.DEFS[kind]
    const yard=(i%7-3)*17,rank=18*Math.floor(i/7)
    const x=d.x+w.dx*rank+w.dz*yard*side
    const z=d.z+w.dz*rank-w.dx*yard*side
    const pos=def.air?{x,z}:nearestPoint(g.nav,x,z,def.r,false,(a,b)=>g.entities.some(u=>
      !u.air&&Math.hypot(u.x-a,u.z-b)<def.r+u.r+2))
    if(!pos)continue
    const u=api.spawn(g,1,kind,pos.x,pos.z,Math.atan2(d.hq.x-pos.x,d.hq.z-pos.z))
    u.wave=d.wave
    u.boss=!!boss
    const difficulty=[.78,1,1.26][d.level]
    u.maxHp=u.hp=Math.round(u.hp*difficulty*(1+d.wave*.07)*(boss?(d.wave===3?4:7):1))
    if(boss)d.boss=u.id
    // Assault groups close to short range to threaten the HQ directly.
    u.assaultRange=boss?260:kind==='infantry'?120:kind==='beam'?234:176
    u.launchCooldown=def.air?2+i%3:0
    api.assign(u,'attack',d.hq.x,d.hq.z,d.hq.id)
  }
  d.phase='active';d.countdown=0
  d.remaining=g.entities.filter(u=>u.wave===d.wave).length
  api.emit(g,d.hq,'wave',{x:d.x,z:d.z,wave:d.wave,total:d.total,boss:d.boss})
}
export function advanceDefense(g,dt,api){
  const d=g.defense
  if(g.winner!==null){
    d.phase=g.winner?'lost':'won'
    return
  }
  if(d.phase==='prepare'){
    d.countdown-=dt
    if(d.countdown<=1e-7)launchWave(g,0,api)
    return
  }
  d.remaining=0
  for(const u of g.entities){
    if(u.wave!==d.wave||u.hp<=0||u.down)continue
    d.remaining++
    if(u.order==='idle')api.assign(u,'attack',d.hq.x,d.hq.z,d.hq.id)
  }
  if(d.boss&&!g.byId.has(d.boss))d.boss=null
  if(d.remaining)return
  d.bonus+=d.reward
  g.players[0].credits+=d.reward
  api.emit(g,d.hq,'waveClear',{wave:d.wave,reward:d.reward})
  if(d.wave===d.total){
    g.winner=0
    d.phase='won'
  }else prepare(g)
}
