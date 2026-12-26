import {smooth} from './motions.js'
import {reaction,duetSample} from './reactions.js'

const clamp=(x,a,b)=>Math.min(b,Math.max(x,a))
const wrap=d=>Math.atan2(Math.sin(d),Math.cos(d))
export function stage(ids,loss,colors,meet=0){
 const score=reaction(ids,loss)
 const steps=score.steps.map(s=>({...s,start:meet+s.start,at:meet+s.at,end:meet+s.end}))
 return {ids,team:[0,1],colors,score,steps,loss,start:0,meet,end:meet+score.length,at:steps.at(-1).at,
  x:0,z:4,ux:1,uz:0,side:1,turn:0}
}
function arrange(m,side){
 const first=side>0?0:2
 const team=[first,first+1].sort((i,j)=>side*(m.p[i].x-m.p[j].x))
 const [a,b]=team.map(i=>m.p[i])
 const x=clamp((a.x+b.x)/2,-1.75,1.75),z=side*clamp(side*(a.z+b.z)/2,2.75,5.04)
 const turn=clamp((b.z-a.z)*side*.194,-.53,.53)+(side>0?0:Math.PI)
 const ux=Math.cos(turn),uz=Math.sin(turn)
 const spots=team.map((i,k)=>{
  const sign=k?1:-1
  return {x:x+sign*.47*ux,z:z+sign*.47*uz,yaw:-sign*Math.PI/2-turn}
 })
 const span=Math.max(...spots.map((q,j)=>Math.hypot(q.x-m.p[team[j]].x,q.z-m.p[team[j]].z)))
 // Let the defender finish sliding or the attacker absorb their landing first.
 const start=Math.max(m.t+.18,...team.map(i=>m.p[i].plan?.finish??0))
 const meet=start+Math.max(.56,span/4.36+.19)
 const h=stage(team.map(i=>m.ids[i]),side!==m.won,team.map(i=>m.lineup[i].light),meet)
 return {...h,team,spots,x,z,turn,ux,uz,side,start}
}
export function teamCelebrate(m){
 const home=arrange(m,1),away=arrange(m,-1)
 return {...home,away,end:Math.max(away.end,home.end)}
}
export function approach(p,d,t,dt){
 if(d.fromX==null){
  d.fromX=p.x;d.fromZ=p.z
  d.turn=Math.atan2(d.x-p.x,d.z-p.z)
 }
 const run=smooth(.02,.94,t)
 const x=d.fromX+(d.x-d.fromX)*run,z=d.fromZ+(d.z-d.fromZ)*run
 const vx=(x-p.x)/dt,vz=(z-p.z)/dt
 p.x=x;p.z=z
 return {vx,vz,yaw:d.turn+wrap(d.yaw-d.turn)*smooth(.37,.84,t)}
}
export function socialFrame(h,t){
 const pair=duetSample(h.ids,h.loss,(t-h.meet)/h.score.length,t)
 for(const p of pair){
  const {x,z}=p
  p.x=h.x+h.ux*x-h.uz*z
  p.z=h.z+h.uz*x+h.ux*z
  p.yaw-=h.turn
 }
 return pair
}
export function posePartners(p,index,h,t){
 p.miss=0
 const spot=h.spots[index]
 const u=smooth(h.meet-.29,h.meet,t)
 if(t<h.meet){
  p.look*=1-u
  const gaze=wrap(spot.yaw-p.yaw)
  p.yaw+=gaze*u
  p.face={yaw:clamp(gaze,-.78,.78)*(1-u),pitch:h.loss&&index?-.47*u:0,
   smile:h.loss?0:.36*u,sad:h.loss&&index?u:0,concern:h.loss?u*.68:0}
  return
 }
 if(h.frameTime!==t){h.sample=socialFrame(h,t);h.frameTime=t}
 const q=h.sample[index]
 Object.assign(p,q,{yaw:p.yaw+wrap(q.yaw-p.yaw)})
}
// Slow towards contact, then ease back to normal speed. No frozen expressions.
export function reactionRate(h,t){
 let rate=1
 for(const step of h.steps){
  const d=Math.abs(t-step.at),big=step.kind==='jump',final=step.at===h.at
  const strength=h.loss?.29:final?(big?.68:.56):.33
  rate=Math.min(rate,1-strength*(1-smooth(.035,big?.28:.188,d)))
 }
 return rate
}
export function gestureEvent(h,step){
 const sound=['low','high','double'].includes(step.kind)?'five':step.kind==='hug'?null:step.kind
 return {kind:'gesture',t:step.at,move:step.kind,side:h.side,loss:h.loss,sound}
}
