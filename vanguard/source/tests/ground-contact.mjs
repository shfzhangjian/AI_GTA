import assert from 'node:assert/strict'
import {command,createGame,DEFS,step} from '../src/sim.js'
import {makeNav,canStand} from '../src/navigation.js'
import {groundSize,rememberGround,separateGround} from '../src/ground-contact.js'

const ground=()=>({map:{obstacles:[]},entities:[],structures:[],tick:0,time:0})
function site(obstacles=[],city){
  const g=ground()
  g.map={obstacles,city}
  g.nav=makeNav(g.map)
  function add(kind,x=0,z=0,yaw=0,team=0){
    const u={kind,id:g.entities.length+1,x,z,y:0,yaw,aim:yaw,r:DEFS[kind].r,team,hp:100}
    g.entities.push(u)
    return u
  }
  return {g,add}
}
const solve=g=>separateGround(g,DEFS)
const size=u=>groundSize(u,DEFS[u.kind])
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)

// Independently project all four corners of both hulls onto the four axes.
// A nonnegative gap on any axis proves that the occupied areas are disjoint.
function hullGap(a,b){
  const corners=u=>{
    const {length,width}=size(u),c=Math.cos(u.yaw),s=Math.sin(u.yaw)
    const points=[]
    for(const i of [-width/2,width/2])for(const j of [-length/2,length/2]){
      points.push([u.x+c*i+s*j,u.z-s*i+c*j])
    }
    return points
  }
  const A=corners(a),B=corners(b)
  let gap=-Infinity
  for(const angle of [a.yaw,b.yaw,a.yaw+Math.PI/2,b.yaw+Math.PI/2]){
    const dot=([x,z])=>Math.sin(angle)*x+Math.cos(angle)*z
    const left=A.map(dot),right=B.map(dot)
    gap=Math.max(gap,Math.min(...right)-Math.max(...left),Math.min(...left)-Math.max(...right))
  }
  return gap
}
function footGap(body,foot){
  const {length,width}=size(body),dx=foot.x-body.x,dz=foot.z-body.z
  const c=Math.cos(body.yaw),s=Math.sin(body.yaw)
  return Math.hypot(Math.max(0,Math.abs(c*dx-s*dz)-width/2),
    Math.max(0,Math.abs(s*dx+c*dz)-length/2))-foot.r
}
for(const kind of ['scout','tank','beam','hauler','missile']){
  for(const team of [0,1]){
    const {g,add}=site(),a=add(kind,1,.4,.87),b=add(kind,.5,.53,-.51,team)
    assert.ok(hullGap(a,b)<0)
    solve(g)
    assert.ok(hullGap(a,b)>=0,kind+' cannot stack at rest')
    const before=[a.x,a.z,b.x,b.z]
    solve(g)
    assert.deepEqual([a.x,a.z,b.x,b.z],before,'a settled pair must not jitter')
  }
}
{
  const {g,add}=site(),a=add('tank'),b=add('scout',4.8)
  a.aim=Math.PI/2
  solve(g)
  assert.ok(b.x-a.x>=4.95+size(b).width/2,'barrel clears a neighbouring scout')
}
for(const team of [0,1]){
  const {g,add}=site(),a=add('tank',0,-10),b=add('beam',0,10,Math.PI,team)
  for(let i=0;i<65;i++){
    g.tick++;rememberGround(g)
    a.z+=.6;b.z-=.6
    a.moving=b.moving=true
    solve(g)
    assert.ok(hullGap(a,b)>=0,'head-on vehicles must not cross through one another')
  }
  assert.ok(a.z>b.z+8,'tracks slide to opposite sides and clear the lane')
}
{
  const {g,add}=site(),a=add('scout',-1.59),foot=add('infantry',0,0,0,1)
  rememberGround(g)
  a.x+=1.91
  solve(g)
  assert.ok(a.x<foot.x&&footGap(a,foot)>0,'a swept chassis cannot swap sides with a soldier')
}
{
  const {g,add}=site(),a=add('tank'),u=add('infantry',0,3.5)
  u.stance='prone'
  solve(g)
  assert.ok(u.z-a.z>2.92+.9,'a prone soldier has an extended footprint')
  u.down=12
  const before=[u.x,u.z]
  a.z+=.65
  solve(g)
  assert.deepEqual([u.x,u.z],before,'do not displace a casualty under the stretcher')
  assert.ok(u.z-a.z>2.92+.9)
}
{
  const block={bid:1,x:0,z:0,r:13.42,w:22,d:22}
  const {g,add}=site([block],{buildings:[block]})
  const u=add('tank',11.9,11.9)
  assert.ok(canStand(g.nav,u.x,u.z,u.r),'navigation disc misses this corner')
  solve(g)
  assert.ok(u.x>=11+size(u).width/2||u.z>=11+size(u).length/2)
  assert.ok(canStand(g.nav,u.x,u.z,u.r))
}
{
  const {g,add}=site([{x:0,z:-5,r:4.5}])
  const u=add('infantry'),tank=add('tank',0,3)
  solve(g)
  assert.ok(footGap(tank,u)>0&&canStand(g.nav,u.x,u.z,u.r),'blocked share is transferred to the vehicle')
}
{
  const {g,add}=site()
  const stack=Array.from({length:15},(_,i)=>add(i%2?'tank':'beam',0,0,i*.41,i%2))
  solve(g)
  for(const a of stack)for(const b of stack)if(a.id<b.id)assert.ok(hullGap(a,b)>=0)
}
{
  const {g,add}=site()
  const a=add('infantry'),b=add('infantry',0,0,0,1)
  g.legacyDuel=true
  rememberGround(g);solve(g)
  assert.equal(dist(a,b),0,'legacy recordings retain their original separation')
  delete g.legacyDuel
  a.garrison=b.garrison=1
  b.y=4.2
  solve(g)
  assert.equal(dist(a,b),0,'vertically separated floors are independent')
}
{
  const g=createGame({mapId:5,edits:[{kind:'clear'}],ai:false})
  const ally=k=>g.entities.find(u=>u.team===0&&u.kind===k)
  const a=Object.assign(ally('tank'),{x:0,z:-11,yaw:0,aim:0})
  const u=Object.assign(ally('infantry'),{x:0,z:0})
  for(let i=0;i<90;i++){
    if(i%5===0)assert.equal(command(g,0,{type:'control',id:a.id,yaw:0,dx:0,dz:1}),'')
    step(g)
    assert.ok(footGap(a,u)>=0,'direct control cannot drive through a friendly rifleman')
  }
  assert.ok(a.z>u.z,'the rifleman yields to the passing tank')
}
console.log('Ground contacts passed: hulls, barrel, prone soldiers, traffic, walls, dense spawns, direct control and replay isolation.')
