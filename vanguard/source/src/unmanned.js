import {windowArc} from './urban.js'
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const isThreat=(u,e)=>u&&u.hp>0&&u.team!==e.team&&!u.down&&!u.submerged
export function robotSnapshot(e){
 return e.spottedUntil||e.mark?{spot:e.spottedUntil||0,mark:e.mark||null}:{}
}
export function robotStep(g,e,dt,api){
 const def=api.DEFS[e.kind],drone=e.kind==='drone',jam=e.kind==='jammer'
 e.cooldown=Math.max(0,e.cooldown-dt)
 e.moving=false
 if(drone&&e.jammed>g.time){
   e.mark=e.focus=null
   e.speed=e.vx=e.vz=e.vy=0
   return
 }
 const forced=g.byId.get(e.target)
 const targetable=u=>isThreat(u,e)&&(!u.garrison||windowArc(u,e,g))&&(jam?u.kind==='drone':drone||(!u.air&&u.kind!=='submarine'))
 if(e.order==='attack'&&!targetable(forced))api.idle(e)
 let best=null,d=def.range
 for(const u of g.entities){
   if(!targetable(u))continue
   const r=dist(e,u)
   if(r<=def.range&&drone)u.spottedUntil=g.time+5
   if(r<=d){best=u;d=r}
 }
 if(e.order==='attack'&&dist(e,forced)<=def.range)best=forced
 e.focus=best?.id||null
 if(drone)e.mark=e.focus
 if(best){
   e.aim=Math.atan2(best.x-e.x,best.z-e.z)
   if(!drone&&!e.cooldown)api.shoot(g,e,best)
 }
 if(jam)return
 if(e.order==='attack'&&best!==forced&&(!e.route||!e.retry||e.retry<g.time)){
   e.tx=forced.x;e.tz=forced.z;e.route=null;e.retry=g.time+1
 }
 const go=e.order==='attack'?best!==forced:e.order==='move'||e.order==='attackMove'&&(!best||drone)
 if(drone){
   e.vy=Math.min(7,(def.altitude-e.y)*2);e.y+=e.vy*dt
   const x=e.tx-e.x,z=e.tz-e.z,r=Math.hypot(x,z)
   if(go&&r<.5)api.idle(e)
   e.speed=go&&r>.5?Math.min(api.speed(g,e),r/dt):0
   e.vx=x/(r||1)*e.speed;e.vz=z/(r||1)*e.speed
   e.x+=dt*e.vx;e.z+=dt*e.vz;e.moving=!!e.speed
   e.yaw=e.speed?Math.atan2(x,z):best?e.aim:e.yaw
 }else if(go)api.advance(g,e,dt)
 if(!best)e.aim=e.yaw
}
