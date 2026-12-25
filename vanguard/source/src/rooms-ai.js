import {plan,lane,run,west,east,flight,blocked,gaps,walk} from './rooms.js'

// Local visibility graph. Edges are tested against the very same wall
// pieces as player movement, including new gaps in the partitions.
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function clear(a,holes,f,start,end){
  const n=Math.ceil(distance(start,end)/.28)
  for(let i=1;i<n;i++){
    const x=start.x+(end.x-start.x)*i/n,z=start.z+(end.z-start.z)*i/n
    if(x>west-.32&&x<east+.32&&Math.abs(z)<flight+.36)return false
    if(blocked(a,holes,f,x,z,.345))return false
  }
  return true
}
function route(a,holes,f,start,end){
  const nodes=[end]
  for(const sign of [-1,1]){
    const z=sign*4.3
    for(const x of [-3.1,-1,1.3,lane(0),4.04,lane(1),6.55])nodes.push({x,z})
    nodes.push({x:4.04,z:sign*6.43})
  }
  nodes.push({x:-3.1,z:0},{x:-1,z:0},{x:6.55,z:0})
  const pool=[start]
  start.distance=0
  while(pool.length){
    pool.sort((a,b)=>b.distance-a.distance)
    const p=pool.pop()
    if(p===end){
      const path=[]
      for(let v=p;v!==start;v=v.previous)path.unshift({x:v.x,z:v.z})
      return path
    }
    p.visited=true
    for(const v of nodes){
      if(v.visited)continue
      const d=p.distance+distance(p,v)
      if(d>=(v.distance??Infinity)||!clear(a,holes,f,p,v))continue
      if(v.distance==null)pool.push(v)
      v.distance=d;v.previous=p
    }
  }
  return []
}
function steer(g,u,b,p,speed){
  const dx=b.x+p.x-u.x,dz=b.z+p.z-u.z
  const d=Math.hypot(dx,dz)
  if(d<.04)return true
  const t=Math.min(1,speed/d)
  u.yaw=u.aim=Math.atan2(dx,dz)
  u.walkRoom=walk(g,u,b,dx*t,dz*t)
  if(!u.walkRoom)u.pathRoom=null
  return u.walkRoom&&t===1
}
export function sweep(g,u,b,dt,api,visible){
  if(g.time<u.waitRoom)return
  const a=plan(b),f=u.floor,here={x:u.x-b.x,z:u.z-b.z}
  const speed=dt*api.speed(g,u)*.86
  let target=null,best=Infinity
  for(const v of g.entities){
    if(v.garrison!==u.garrison||u.team===v.team||v.down||v.hp<=0)continue
    const d=Math.abs(v.floor-f)*30+distance(u,v)
    if(d<best){target=v;best=d}
  }
  if(target&&visible(u,target,g)&&!u.stairs&&!u.climbing){
    // Leave acquisition and fire rate to the normal weapon simulation.
    u.aim=u.yaw=Math.atan2(target.x-u.x,target.z-u.z)
    if(u.focus!==target.id)u.scan=0
    // Fan out at the top of the stairs, leaving the doorway and the
    // squad's line of fire free for the next soldier through.
    for(const v of g.entities){
      if(v.id===u.id||v.garrison!==u.garrison||v.team!==u.team||v.hp<=0||v.floor!==f)continue
      const d=distance(u,v)
      if(d>=1.04)continue
      const dx=d>.01?(u.x-v.x)/d:u.id<v.id?1:-1
      const dz=d>.01?(u.z-v.z)/d:0
      const push=Math.min(speed,.53*(1.04-d))
      u.walkRoom=walk(g,u,b,dx*push,dz*push)
      if(u.walkRoom)break
    }
    return
  }
  const offset=u.seat%2?.34:-.34
  if(u.climbing||u.stairs){
    const i=u.climbing?.lane??f,s=u.climbing?.sign??run(i)
    const p={x:lane(i)+offset,z:s*(4.58-.39*Math.floor(u.seat/2))}
    if(steer(g,u,b,p,speed*.8)){u.climbing=null;u.pathRoom=null;u.scan=0}
    return
  }
  // On a flight the target still carries the lower floor number. Route to
  // its landing first: the flat visibility graph cannot enter a stair run.
  const up=!target||target.floor>=f
  const i=up?f:f-1
  const sign=run(i)*(up?1:-1)
  let goal,mode
  if(target?.floor===f&&!target.stairs){
    goal={x:target.x-b.x,z:target.z-b.z}
    mode='target'
  }else if(u.roof&&up){
    const offset=[0,-3,3,-6,6,1.7][u.seat]
    goal={x:offset,z:a.D-.92};mode='roof'
  }else if(!target&&f!==u.cleared){
    // Cross the hall and clear a side room before taking the next flight.
    goal={x:-3.13,z:(u.seat%2?1:-1)*4.3}
    mode='sweep'
  }else{
    goal={x:lane(i)+offset,z:-sign*4.14};mode='stair'
  }
  if(!u.pathRoom||u.pathRoom.mode!==mode||u.pathRoom.floor!==f||
    distance(u.pathRoom.goal,goal)>.6||g.time>u.pathRoom.expires){
    const path=route(a,gaps(g,b),f,here,goal)
    u.pathRoom={mode,goal,path,floor:f,expires:g.time+3}
  }
  const path=u.pathRoom.path
  if(path.length&&steer(g,u,b,path[0],speed))path.shift()
  if(path.length||distance(here,goal)>.25)return
  u.pathRoom=null
  if(mode==='sweep')u.cleared=f
  else if(mode==='stair')u.climbing={lane:i,sign}
  else if(mode==='roof'){
    u.sweeping=false;u.wall=1;u.yaw=u.aim=0
    if(u.autoPost)u.holdUntil=Math.min(u.holdUntil,g.time+12)
  }
}
