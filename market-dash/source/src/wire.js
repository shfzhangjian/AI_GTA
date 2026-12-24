import {diffAngle} from './sim.js'
import {wanderers} from './wander.js'

// Both peers construct the same fixtures from the original room plan. References
// are indices into that list, negative indices for drops, or bare ground points.
const fields = [
 'floor','nav','finish','spills','msg','until','cd','pin','choice','actions',
 'nextAction','counterIndex','side','ground','absent','vx','vz','step','stuck'
]
const pose = ['x','z','angle','speed','reach']
const motion = [...pose,'turn']
const point = ({x,z})=>({x,z})
const compact = n=>Math.round(n*1000)/1000
// Rejoining between broadcasts can expose the same interaction in both
// the welcome snapshot and the next tick. Number events without mutating them.
const eventIds=new WeakMap()
let sequence=0
function eventId(event){
 if(!eventIds.has(event))eventIds.set(event,++sequence)
 return eventIds.get(event)
}

export function snapshot(run){
 const fixtures=run.levels.flat(),drops=run.drops.slice()
 function ref(o){
  if(!o)return null
  if(!o.type)return point(o)
  if(o.type!=='drop')return fixtures.indexOf(o)
  // A just-collected drop can still be a navigation target or event source.
  let i=drops.indexOf(o)
  if(i<0)i=drops.push(o)-1
  return ~i
 }
 const players=run.players.map(p=>{
  const state={
   auto:ref(p.auto),goal:ref(p.goal),local:ref(p.local),counter:ref(p.counter),reviewed:ref(p.reviewed),
   adjust:p.adjust?{...p.adjust,o:ref(p.adjust.o)}:null,
   audit:p.audit?{...p.audit,till:ref(p.audit.till)}:null,
   path:p.path.map(point),navpath:p.navpath.map(point),bag:p.bag.map(item=>({...item}))
  }
  for(const key of fields)if(p[key]!=null)state[key]=p[key]
  for(const key of motion)state[key]=p[key]
  return state
 })
 const events=run.events.map(event=>{
  const {type,p,o,item}=event
  return {seq:eventId(event),type,p:p.n,o:ref(o),...(item?{item:{...item}}:{})}
 })
 // Swapping changes the stock reference but never the physical fixture.
 const shelves=fixtures.map(o=>{
  if(!o.s)return o.trick?{...o.trick}:null
  const i=run.plan.floors[o.floor].slots.indexOf(o.s)
  return o.s.override?[i,{...o.s.override}]:[i]
 })
 const wander=run.levels.map((_,floor)=>{
  if(!run.players.some(p=>!p.absent&&p.floor===floor))return null
  return run.wander?.[floor]?.map(n=>pose.map(k=>compact(n[k])))??null
 })
 return {
  time:run.time,done:run.done,queues:run.queues,serial:run.serial,
  players,shelves,events,wander,live:run.drops.length,
  drops:drops.map(o=>({...o,item:{...o.item}}))
 }
}

export function playback(run){
 const fixtures=run.levels.flat(),rotation=fixtures.map(o=>o.s?.rot)
 let items=new Map(),drops=new Map(),latest=null,remaining=0,lastEvent=0
 const moving=[]
 run.remoteWander=true
 function animate(p,to,keys,snap){
  if(snap)for(const key of keys)p[key]=to[key]
  else moving.push({p,to,keys})
 }
 function receive(data){
  // Reuse objects referenced by the 3D scene. Only keep those still reachable
  // in this packet, including retired drops referenced by take events.
  const nextItems=new Map(),nextDrops=new Map()
  function itemOf(item,owner){
   const key=owner+'-'+item.uid
   const value=nextItems.get(key)||items.get(key)||item
   nextItems.set(key,value)
   return value
  }
  const pool=data.drops.map(d=>{
   const key=d.owner+'-'+d.item.uid+'-'+d.born
   const item=itemOf(d.item,d.owner)
   const o=drops.get(key)||{...d,item}
   nextDrops.set(key,o)
   return o
  })
  const resolve=r=>typeof r!=='number'?r:r<0?pool[~r]:fixtures[r]
  run.drops.splice(0,run.drops.length,...pool.slice(0,data.live))
  run.done=data.done
  run.serial=data.serial
  run.queues=data.queues
  data.shelves.forEach((entry,i)=>{
   const o=fixtures[i]
   if(o.type==='cash')o.trick=entry
   if(!o.s)return
   const [slot,override]=entry
   o.s=run.plan.floors[o.floor].slots[slot]
   o.s.rot=rotation[i]
   if(override)o.s.override=override
   else delete o.s.override
  })
  const elapsed=latest?data.time-latest.time:0
  remaining=elapsed>0&&elapsed<.2&&!data.done?Math.min(.05,elapsed):0
  if(!remaining)run.time=data.time
  moving.length=0
  data.wander.forEach((crowd,floor)=>{
   if(!crowd)return
   const people=wanderers(run,floor)
   crowd.forEach(([x,z,angle,speed,reach],i)=>{
    animate(people[i],{x,z,angle,speed,reach},pose,!remaining||!latest.wander[floor])
   })
  })
  latest=data
  data.players.forEach((state,n)=>{
   const p=run.players[n]
   const snap=!remaining||p.floor!==state.floor||p.counterIndex!==state.counterIndex||
     p.finish!==state.finish||Math.hypot(state.x-p.x,state.z-p.z)>1
   animate(p,state,motion,snap)
   for(const key of fields)p[key]=state[key]
   p.choice=state.choice??null
   p.path=state.path
   p.navpath=state.navpath
   p.bag=state.bag.map(item=>itemOf(item,n))
   for(const key of ['auto','goal','local','counter','reviewed'])p[key]=resolve(state[key])
   p.adjust=state.adjust?{...state.adjust,o:resolve(state.adjust.o)}:null
   p.audit=state.audit?{...state.audit,till:resolve(state.audit.till)}:null
  })
  for(const {seq,type,p,o,item} of data.events){
   if(seq<=lastEvent)continue
   lastEvent=seq
   const event={type,p:run.players[p],o:resolve(o)}
   if(item)event.item=itemOf(item,p)
   eventIds.set(event,seq)
   run.events.push(event)
  }
  items=nextItems
  drops=nextDrops
 }
 function frame(dt){
  // Blend toward the most recent authoritative pose, then hold if packets
  // stall. Never run local movement, stock, sale or checkout logic.
  if(!remaining||dt<=0)return
  const f=dt+1e-8>=remaining?1:dt/remaining
  run.time=f===1?latest.time:run.time+(latest.time-run.time)*f
  for(const {p,to,keys} of moving){
   for(const key of keys){
    if(f===1){p[key]=to[key];continue}
    if(key==='angle')p.angle+=diffAngle(to.angle,p.angle)*f
    else if(key==='reach'&&p.reach>.5&&!to.reach)p.reach+=(1-p.reach)*f
    else p[key]+=(to[key]-p[key])*f
   }
  }
  remaining=f===1?0:remaining-dt
 }
 return {receive,frame}
}
