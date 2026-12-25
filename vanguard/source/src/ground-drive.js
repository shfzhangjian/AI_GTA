import {canStand} from './navigation.js'

const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x))
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const approach=(a,b,step)=>a+clamp(b-a,-step,step)
export const tracked=e=>e.kind==='tank'||e.kind==='beam'
export const groundVehicle=e=>tracked(e)||e.kind==='scout'||e.kind==='hauler'||e.kind==='missile'

// The sight can turn freely. The gun cannot fire until its azimuth catches up.
export function traverse(g,e,bearing,dt){
  if(g.legacyDuel||(!tracked(e)&&e.kind!=='scout')){
    e.aim=bearing
    return true
  }
  const delta=wrap(bearing-e.aim)
  const step=(e.kind==='scout'?2.04:e.kind==='beam'?1.34:.98)*dt
  e.aim=wrap(e.aim+clamp(delta,-step,step))
  e.slewing=Math.abs(delta)>step+1e-6
  return !e.slewing
}

// All orders, including analog input, are desired travel directions, never
// world-space translations. Integrate velocity along the mid-step heading.
export function drive(g,e,dx,dz,limit,dt,distance=Infinity){
  const belt=tracked(e)||e.kind==='missile',scout=e.kind==='scout',wheelbase=scout?3.05:4.45
  const brake=belt?6.9:8.3,accel=belt?4.6:scout?8:4.3
  let v=e.driveSpeed||0,delta=0,sign=1
  if(limit>0){
    delta=wrap(Math.atan2(dx,dz)-e.yaw)
    // A nearby point behind a wheeled vehicle is reached in reverse.
    // A short reversing arc also gives a trapped truck room to steer.
    if(e.backUntil>g.time||Math.abs(delta)>2.12&&(e.control||distance<(belt?6:19))){
      delta=wrap(delta+Math.PI)
      sign=-1
      limit=Math.min(limit,5.1)
    }
  }
  const bend=Math.abs(delta)
  // Leave space for this tick's trapezoidal travel plus the remaining
  // braking distance of the speed chosen for the next tick.
  const half=brake*dt*.5
  const stop=Math.max(0,Math.sqrt(Math.max(0,half*half+2*brake*distance-brake*Math.abs(v)*dt))-half)
  const turnCap=belt?limit*clamp(1-bend/1.16,0,1):Math.max(2.85,limit/(1+3*bend))
  const desired=sign*Math.min(limit,stop,turnCap)
  const dv=desired*v<0||Math.abs(desired)<Math.abs(v)?brake:accel
  const next=approach(v,desired,dt*dv)
  const ds=clamp((v+next)*dt*.5,-distance,distance)
  let turn
  if(belt){
    const rate=1.06/(1+Math.abs(v)*.093)
    turn=clamp(delta,-rate*dt,rate*dt)
  }else{
    const steering=sign*clamp(delta*1.7,-.64,.64)
    e.steer=approach(e.steer||0,steering,dt*2.3)
    const arc=ds*Math.tan(e.steer)/wheelbase
    const max=Math.min(bend,1.38*dt)
    turn=clamp(arc,-max,max)
  }
  const mid=e.yaw+turn*.5
  const x=e.x+ds*Math.sin(mid),z=e.z+ds*Math.cos(mid)
  e.droveAt=g.tick
  if(Math.abs(ds)>1e-7&&!canStand(g.nav,x,z,e.r,false)){
    if(!belt&&!e.control)e.backUntil=sign>0?g.time+1.2:0
    if(belt)e.yaw=wrap(e.yaw+turn)
    e.driveSpeed=0
    e.moving=false
    return
  }
  e.x=x;e.z=z;e.yaw=wrap(e.yaw+turn)
  e.driveSpeed=next
  e.moving=Math.abs(ds)>.0001||Math.abs(turn)>.0001
}
