import {route,move,dist,clamp,diffAngle} from './sim.js'

const places=[[-5.5,-2.65],[5.5,2.6],[0,-8.25],[-8.5,8.38],[8.5,-8.4]]
export function wanderers(run,index){
 run.wander??=[]
 return run.wander[index]??=places.map(([x,z],i)=>({
  x,z,i,pace:.71+(i%3)*.18,angle:.48+i,wait:i*.31,path:[],speed:0,reach:0
 }))
}

// The LAN host steps all occupied floors. Offline the renderer steps each
// visible floor separately. A network viewer only animates the received poses.
export function stepWander(run,dt,index){
 if(run.remoteWander)return
 if(index==null){
  const floors=new Set(run.players.filter(p=>!p.absent).map(p=>p.floor))
  for(const floor of floors)stepWander(run,dt,floor)
  return
 }
 const crowd=wanderers(run,index)
 if(!dt)return
 const obs=run.levels[index],active=run.players.filter(p=>!p.absent&&p.floor===index)
 const people=[...active,...crowd]
 for(const n of crowd){
  let speed=0
  if((n.wait-=dt)<=0&&!n.path.length){
   const choices=obs.filter(o=>o.s&&dist(n,o)>3)
   const o=choices[Math.floor(Math.random()*choices.length)]
   if(o)n.path=route(obs,n,o)
   if(!n.path.length)n.wait=1
  }
  const a=n.path[0]
  if(a){
   const ang=Math.atan2(a.x-n.x,a.z-n.z)
   n.angle+=clamp(diffAngle(ang,n.angle),-dt*3.5,dt*3.5)
   speed=n.pace
   if(active.some(p=>dist(n,p)<1.31)){
    n.path=[];n.wait=.22
   }else{
    const x=n.x,z=n.z
    move(obs,n,Math.sin(ang)*speed*dt,Math.cos(ang)*speed*dt,.44)
    if(dist(n,{x,z})<.0001)n.path=[]
    if(dist(n,a)<.09){n.path.shift();if(!n.path.length)n.wait=1.84}
   }
  }
  for(const person of people){
   if(person===n)continue
   const d=dist(n,person),space=person.bag?1.25:.82
   if(d<space&&d>.001){
    const step=clamp(space-d,0,dt*2.5)/d
    move(obs,n,(n.x-person.x)*step,(n.z-person.z)*step,.45)
    speed=.8
   }
  }
  if(n.wait>=1.4)n.grab=true
  if(n.wait<=0)n.grab=false
  n.speed=speed
  n.reach=n.grab&&n.wait>0&&n.wait<1.4?1-n.wait/1.4:0
 }
}
