import {profiles} from './profiles.js'
// Solve foot placement at the simulation rate. During support, the court
// position is invariant. A flight phase separates footfalls in a sprint.
export function footwork(q,dt,vx,vz){
 const bio=profiles[q.id??0]
 const f=q.player?-1:1, speed=Math.hypot(vx,vz)
 const g=q.gait??={feet:[-1,1].map(n=>({x:q.x+f*n*bio.width,z:q.z+f*n*.14,lift:0,roll:0,yaw:n*.24})),step:0,left:0,next:1,heading:0}
 const ratio=Math.min(1,speed/6.4)
 const yaw=ratio*Math.atan2(f*q.hx,Math.max(.24,f*q.hz))*1.01
 g.heading+=(yaw-g.heading)*(1-Math.exp(-dt*12))
 const moving=speed>.4
 const freq=Math.min(5.35,2.75+.39*speed)*bio.cadence
 const interval=1/freq
 const nx=speed>0?vx/speed:0,nz=speed>0?vz/speed:0
 const swingTime=interval*(1+Math.max(0,ratio-.43)*.72)
 const limit=Math.min(.48,speed*(2*interval-swingTime)*.5)
 g.left-=dt
 for(let i=0;i<2;i++){
  const foot=g.feet[i],n=i*2-1
  const width=bio.width*(1-.56*ratio)
  const sideX=f*n*width*Math.cos(g.heading),sideZ=f*n*(-width*Math.sin(g.heading)+.14*(1-ratio))
  const dx=q.x+sideX-foot.x,dz=q.z+sideZ-foot.z
  const dist=Math.hypot(dx,dz)
  if(!foot.swing&&g.left<=0&&(moving?g.next===i:dist>.092)){
    foot.swing={age:0,duration:moving?swingTime:.156,x:foot.x,z:foot.z,yaw:foot.yaw,h:(.106+.29*ratio)*bio.step}
    g.left=moving?interval:.081
    g.next=1-i
  }
  if(foot.swing){
   const a=foot.swing
   a.age+=dt
   const t=Math.min(a.age/a.duration,1),s=t*t*(3-2*t)
   const lift=Math.sin(Math.PI*t)
   // Re-estimate the touchdown at every sample so abrupt stops do not overshoot.
   const front=limit+Math.min(.54,speed*Math.max(0,a.duration-a.age))-.29*bio.cadence**-1*lift*ratio
   foot.x=a.x+(q.x+sideX+nx*front-a.x)*s
   foot.z=a.z+(q.z+sideZ+nz*front-a.z)*s
   foot.lift=a.h*lift
   foot.roll=ratio*lift*(1.04-t)
   foot.yaw=a.yaw+(g.heading+n*.24-a.yaw)*s
   if(t===1){foot.swing=null;g.step++}
  }
  if(!foot.swing&&dist>.65&&moving)g.left=0
 }
}
