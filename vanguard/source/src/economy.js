// Stock and loads remain interruptible and destructible until the server records delivery.
import {canStand} from './navigation.js'
export const LOAD=210, SILO=840, RESERVE=18000, YIELD=18
const ready=e=>e&&e.hp>0&&e.progress>=1
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const funds=(p,qty)=>Math.round(qty*(p.race===0?1.15:1)*(1+.25*p.tech.economy))
function station(g,e){
 const loading=!e.load
 if(!loading)return g.structures.find(t=>t.kind==='hq'&&t.team===e.team&&ready(t))
 let best=null,score=-Infinity
 for(const m of g.structures){
   if(m.kind!=='mine'||m.team!==e.team||!ready(m)||(!m.reserve&&m.stock<1))continue
   const pending=g.entities.filter(t=>t.hp>0&&t.delivery===m.id&&!t.load).length
   const n=(m.stock||0)-pending*LOAD-dist(m,e)*.24
   if(n>score){score=n;best=m}
 }
 return best
}
function approach(g,truck,dest,api){
 const a=Math.atan2(truck.x-dest.x,truck.z-dest.z)
 const span=dest.r+truck.r+1.8
 for(let i=0;i<36;i++){
   const ang=a+Math.ceil(i/2)*.19*(i%2?-1:1)
   const x=dest.x+span*Math.sin(ang),z=dest.z+span*Math.cos(ang)
   if(!canStand(g.nav,x,z,truck.r+.25,false))continue
   if(i<29&&g.entities.some(t=>t!==truck&&t.kind==='hauler'&&Math.hypot((t.tx??t.x)-x,(t.tz??t.z)-z)<truck.r+t.r+1))continue
   api.assign(truck,'haul',x,z)
   return true
 }
 return false
}
export function economyStep(g,e,dt,api){
 const p=g.players[e.team]
 if(e.kind==='mine'){
   e.stock??=0;e.reserve??=RESERVE
   const mined=Math.max(0,Math.min(YIELD*dt,e.reserve,SILO-e.stock))
   e.stock+=mined;e.reserve-=mined
   return
 }
 if(e.kind!=='hauler')return
 e.load??=0
 if(e.order!=='haul'&&e.order!=='idle'){
    e.delivery=null;e.serviceTime=0;e.status='调动'
    if(e.order==='move'||e.order==='attackMove')api.advance(g,e,dt)
    else api.idle(e)
    return
 }
 let dest=g.byId.get(e.delivery)
 if(!ready(dest)){
    if(g.time<(e.tryAt||0))return
    e.serviceTime=0;dest=station(g,e)
    api.idle(e)
    e.delivery=dest?.id??null
    if(!dest){e.status=e.load?'等待卸货':'等待矿站';e.tryAt=g.time+1;return}
 }
 if(dist(dest,e)>dest.r+e.r+3.8){
   e.status=e.load?'回程':'前往矿站'
   if(e.order!=='haul'||!e.route?.length&&e.retryAt<=g.time){
     if(g.time<(e.nextTry||0))return
     e.retryAt=g.time+1
     if(!approach(g,e,dest,api)){e.delivery=null;e.nextTry=g.time+1;return}
   }
   api.advance(g,e,dt)
   e.aim=e.yaw
   return
 }
 if(e.order!=='idle')api.idle(e)
 e.moving=false
 if(!e.load&&dest.stock<LOAD&&dest.reserve>.01){
   e.status='等候装矿'
   if(g.tick%40===0&&station(g,e)!==dest)e.delivery=null
   return
 }
 e.status=e.load?'卸货':'装矿'
 e.serviceTime+=dt
 if(e.serviceTime<2.4)return
 if(e.load){
   const amount=funds(p,e.load)
   p.credits=Math.min(99999,p.credits+amount)
   p.delivered=(p.delivered||0)+amount
   p.trips=(p.trips||0)+1
   p.lastDelivery=g.time
   api.emit(g,e,'delivery',{amount,station:dest.id})
   e.load=0
 }else{
   e.load=Math.min(LOAD,Math.floor(dest.stock))
   dest.stock-=e.load
 }
 e.serviceTime=0;e.delivery=null
}
export function freightSnapshot(e){
 if(e.kind==='mine')return {stock:Math.floor(e.stock||0),reserve:Math.ceil(e.reserve??RESERVE)}
 if(e.kind==='hauler')return {load:e.load||0,delivery:e.delivery||null,status:e.status||'待命',transfer:Math.min(1,(e.serviceTime||0)/2.4)}
 return {}
}
