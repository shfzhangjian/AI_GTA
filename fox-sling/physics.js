import Matter from 'matter-js'
import {anchor} from './island.js'
const {Bodies, Body, Engine, Composite, Events}=Matter
export const levels=['巴黎 · 埃菲尔铁塔','旧金山 · 金门大桥','罗马 · 斗兽场','吉萨 · 大金字塔','京都 · 八坂塔']
export const centers=[6.72,7,7.24,7.41,7]
export const heights=[7.72,5.48,5.3,5.35,8.15]
export const P=50, G=11.5, power=6.3, step=1/120
export const launchPoint=(x,y)=>({x:anchor.x-x,y:anchor.y-y})
export function predict(x,y,t){
 let a=launchPoint(x,y)
 return {x:a.x+x*power*t,y:a.y+y*power*t-G*t*(t+step)/2}
}
function castle(level,add){
 const item=(k,x,y,w,h)=>add(k,x,y+h/2,w,h)
 const imp=(x,y)=>item('imp',x,y,1.06,.93)
 const tnt=(x,y)=>item('tnt',x,y,1.13,1.13)
 function tier(x,y,w,h,material='wood',middle=false,roof='wood'){
  for(let dir of middle?[-1,0,1]:[-1,1])item(material,x+dir*(w/2-.44),y,.48,h)
  item(roof,x,y+h,w,.46)
  return y+h+.46
 }
 if(level===0){
  let y=tier(6.72,0,5.75,1.8,'wood',true)
  imp(5.5,0);tnt(7.93,0)
  imp(6.72,y);y=tier(6.72,y,3.47,1.65,'ice')
  imp(6.72,y)
 }else if(level===1){
  for(const x of [4.7,9.3]){
   const y=tier(x,0,2.46,1.56,'wood')
   imp(x,0);imp(x,y)
   tier(x,y,2.46,2.62,'ice')
  }
  tnt(7,0)
  for(const x of [6.18,7.82])item('ice',x,0,.32,1.56)
  item('wood',7,1.56,2.12,.46)
 }else if(level===2){
  let y=tier(5,0,2.8,1.88),z=tier(9.48,0,2.8,1.88,'ice')
  imp(5,0);imp(9.48,0);tnt(7.24,0)
  item('ice',7.24,y,5.65,.45);imp(7.24,2.79)
  imp(7.24,tier(7.24,2.79,3.89,1.37))
 }else if(level===3){
  let y=tier(7.41,0,7.1,1.38,'stone',true)
  imp(5.8,0);imp(9.02,0)
  tnt(7.41,y)
  y=tier(7.41,y,4.38,1.34,'wood')
  imp(7.41,y)
 }else{
  let y=tier(7,0,6.9,1.42,'wood',true,'stone')
  tnt(5.5,0);imp(8.5,0)
  imp(5.91,y);tnt(8.09,y)
  y=tier(7,y,5.22,1.45,'ice',true)
  imp(4.98,y);imp(9.02,y);imp(7,tier(7,y,2.76,1.25))
 }
}
export function round(level,onAdd,onPop,onHit){
 const engine=Engine.create({positionIterations:10,velocityIterations:8})
 engine.gravity.y=-1;engine.gravity.scale=P*G/1e6
 const state={pieces:new Set(),ammo:[3,4,4,4,5][level],targets:0,score:0,age:0,shot:null,result:'',shots:0}
 function add(k,x,y,w,h){
  const opts={friction:.66,frictionStatic:1.1,restitution:k==='fox'?.27:.045,frictionAir:0,density:({wood:.0011,ice:.00092,stone:.0019,fox:.0048,imp:.00085})[k]||.001}
  let b=k==='fox'?Bodies.circle(x*P,y*P,.49*P,opts,32):Bodies.rectangle(x*P,y*P,w*P,h*P,{...opts,chamfer:{radius:k==='imp'?17:2}})
  b.kind=k;b.hp=({imp:2.37,ice:3.05,wood:5.35,stone:10,tnt:2.28})[k]||Infinity
  b.w=w;b.h=h
  if(k==='imp')state.targets++
  state.pieces.add(b);Composite.add(engine.world,b)
  onAdd(b,x,y,w,h)
  return b
 }
 for(let [start,end] of [[-14.4,-4.85],[2.85,14.2]]){
  let ground=Bodies.rectangle((start+end)*P/2,-P*2,(end-start)*P,P*4,{isStatic:true,friction:1})
  ground.kind='ground';Composite.add(engine.world,ground)
 }
 castle(level,add)
 state.obstructed=p=>{
  for(let body of state.pieces){
   const {min,max}=body.bounds
   if(p.x*P>min.x-P*.38&&p.x*P<max.x+P*.38&&p.y*P>min.y-P*.38&&p.y*P<max.y+P*.38)return body
  }
  return false
 }
 function remove(b,explode=false){
  if(!state.pieces.delete(b))return
  Composite.remove(engine.world,b)
  let k=b.kind,score=({imp:1000,tnt:500,stone:300,wood:150,ice:100})[k]||0
  if(k==='imp')state.targets--
  state.score+=score
  onPop(b,score,explode)
  if(explode){
   for(let piece of state.pieces){
    let dx=(piece.position.x-b.position.x)/P,dy=(piece.position.y-b.position.y)/P,d=Math.hypot(dx,dy)
    if(d>4.5)continue
    let strength=13*(1-d/4.5)
    piece.hp-=strength*.93
    Body.setVelocity(piece,{x:piece.velocity.x+strength*dx/(d+.01),y:piece.velocity.y+strength*(.71+dy/(d+.01))})
   }
  }
 }
 Events.on(engine,'collisionStart',e=>{
  if(!state.shots)return
  for(let pair of e.pairs){
   let a=pair.bodyA,b=pair.bodyB,n=pair.collision.normal
   let v=Math.abs((a.velocity.x-b.velocity.x)*n.x+(a.velocity.y-b.velocity.y)*n.y)*60/P
   if(v<1.38)continue
   if(v>2.2)onHit(a,b,v)
   if(a===state.shot||b===state.shot)state.hit=true
   for(let [piece,other] of [[a,b],[b,a]])if(piece.kind!=='ground'){
    piece.hp-=v*(other.kind==='fox'?1.18:other.kind==='imp'?.44:other.kind==='ground'?.86:.81)
   }
  }
 })
 state.fire=(x,y)=>{
  if(state.shot||state.result||!state.ammo)return
  let p=launchPoint(x,y)
  state.shot=add('fox',p.x,p.y,.98,.98)
  Body.setVelocity(state.shot,{x:x*power*P/60,y:y*power*P/60})
  Body.setAngularVelocity(state.shot,-.065)
  state.ammo--;state.shots++;state.elapsed=0;state.hit=false
 }
 // A shot from the front travels in depth until it reaches the selected
 // surface. Side-on colliders must not intercept it along that projection.
 state.fireFront=(plan,charge)=>{
  if(state.shot||state.result||!state.ammo||!plan?.hit||!state.pieces.has(plan.hit))return false
  const b=add('fox',anchor.x,anchor.y,.98,.98)
  Composite.remove(engine.world,b)
  b.plan=plan
  const distance=Math.hypot(plan.spot.x-anchor.x,plan.spot.z)
  plan.duration=Math.round(distance/(9.8+4.2*charge)/step)*step
  plan.charge=charge
  state.shot=b;state.ammo--;state.shots++;state.elapsed=0;state.hit=false
  return true
 }
 function advanceFront(b){
  const p=b.plan,target=p.hit
  if(state.hit)return
  const u=Math.min(1,state.elapsed/p.duration)
  const c=Math.cos(target.angle),s=Math.sin(target.angle)
  const x=target.position.x/P+c*p.local.x-s*p.local.y
  const y=target.position.y/P+s*p.local.x+c*p.local.y
  p.spot.z=x-centers[level];p.spot.y=y
  const lift=G*p.duration*p.duration*u*(1-u)/2
  Body.setPosition(b,{x:P*(anchor.x+(x-anchor.x)*u),y:P*(anchor.y+(y-anchor.y)*u+lift)},true)
  if(u<1-1e-8)return
  const speed=6.4+7.6*p.charge
  onHit(b,target,speed)
  state.hit=true
  // Transfer momentum through the struck support, including off-centre torque.
  const dx=(x-centers[level])*.095
  const impulse=speed/Math.max(1,target.mass)
  Body.setVelocity(target,{x:target.velocity.x+dx*impulse,y:target.velocity.y-.48*impulse})
  Body.setAngularVelocity(target,target.angularVelocity+Math.max(-.14,Math.min(.14,-.018*impulse*(p.local.x+.5*dx*p.local.y))))
  target.hp-=speed
 }
 state.tick=()=>{
  if(state.result)return
  state.age+=step
  Engine.update(engine,step*1000)
  if(!state.shot)return
  state.elapsed+=step
  if(state.shot.plan?.front)advanceFront(state.shot)
  let moving=false
  for(let b of state.pieces){
   let out=b.position.y< -2.9*P||Math.abs(b.position.x)>16*P
   if(b!==state.shot&&(out||b.hp<=0))remove(b,!out&&b.kind==='tnt')
   else if(b!==state.shot&&b.speed>.32)moving=true
  }
  let shot=state.shot
  if(!state.targets)state.clearedAt??=state.elapsed
  const cleared=!state.targets&&state.elapsed-state.clearedAt>.59
  if(cleared||!state.pieces.has(shot)||shot.plan?.front&&state.hit||shot.position.y< -2.9*P||Math.abs(shot.position.x)>15*P||state.elapsed>5||state.hit&&state.elapsed>1.15&&shot.speed<.54){
   remove(shot)
   if(shot.plan?.front&&state.elapsed<shot.plan.duration+.38)return
   if(!cleared&&moving&&state.elapsed<5.7)return
   state.shot=null
   if(!state.targets){state.result='win';state.score+=state.ammo*500}
   else if(!state.ammo)state.result='loss'
  }
 }
 return state
}
