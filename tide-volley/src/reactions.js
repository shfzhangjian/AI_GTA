import {pairing} from './pairs.js'
import {smooth,clamp01} from './motions.js'
import {blockingPose} from './gestures.js'

// Every row is one partnership. Each player has all seven finishes, once each.
// Name, opening, finish, reset after dropping a point.
const signatures={
 '02':['潮起双拍','low','high',2],    '13':['日月合拍','fist','high',1],
 '46':['花火上扬','pat','high',0],    '57':['破冰摘星','hug','high',3],
 '01':['暖流相拥','high','hug',3],    '23':['揽风入月','double','hug',0],
 '45':['雪后初雷','fist','hug',2],    '67':['落樱满怀','low','hug',1],
 '03':['跃上海月','fist','jump',1],   '12':['比翼腾空','low','jump',0],
 '47':['星火升空','high','jump',2],   '56':['飞雪并肩','double','jump',3],
 '04':['浪尖雷鸣','low','double',1],  '15':['冰火交响','fist','double',3],
 '26':['花开两翼','pat','double',2],  '37':['双星捧月','high','double',0],
 '05':['碎冰回响','low','fist',0],    '14':['雷火对拳','high','fist',2],
 '27':['风沙暗号','pat','fist',3],    '36':['月下之约','double','fist',1],
 '06':['花落浪底','high','low',3],    '17':['落日流金','double','low',0],
 '24':['风驰掠地','fist','low',1],    '35':['月映冰湖','pat','low',2],
 '07':['金沙小憩','high','pat',1],    '16':['绯红余温','double','pat',2],
 '25':['雪落肩头','low','pat',0],     '34':['月下并肩','fist','pat',3]
}
const resets=[['有我在','pat'],['下一球','pat','fist'],['再来一次','pat','low'],['没关系','hug']]
export const gestureNames={high:'击掌',double:'双手击掌',hug:'拥抱',jump:'腾空撞肩',fist:'碰拳',low:'低位击掌',pat:'拍肩'}
const durations={high:.94,double:1.03,hug:1.43,jump:1.24,fist:.93,low:.94,pat:1.18}
const scores=new Map()
export function reaction(ids,loss=false){
 const pair=pairing(ids[0],ids[1])
 const key=pair.pair+(loss?'L':'W')
 if(scores.has(key))return scores.get(key)
 const [title,a,b,reset]=signatures[pair.pair]
 const [name,...order]=loss?resets[reset]:[title,a,b]
 let clock=loss?.44:.34
 const steps=order.map((kind,i)=>{
  const start=clock,variant=(pair.id+i*2)%4
  const duration=durations[kind]*(loss?(order.length===1?1.19:.94):i?1:.9)
  clock+=duration
  return {kind,variant,start,at:start+duration*.55,end:clock}
 })
 const entry={name,steps,loss,length:clock+(loss?.51:.44),label:order.map(k=>gestureNames[k]).join(' · ')}
 scores.set(key,entry)
 return entry
}
const pulse=(a,w,t)=>smooth(a-w,a,t)*(1-smooth(a,a+w,t))
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x))
function expression(p,q,score,t,id){
 const {kind,player:k}=p.gesture,f=p.phase
 const rise=smooth(.14,.47,f)*(1-smooth(.65,.92,f))
 const hit=pulse(.56,.24,f),wait=score.loss?smooth(.15,.85,t):1
 const soft=kind==='hug'?rise:0,jumping=kind==='jump'?rise:0
 // Partners first find each other, glance at the target, then reconnect.
 const head=wrap(Math.atan2(q.x-p.x,q.z-p.z)-p.yaw)
 const lift=kind==='high'||kind==='double'?.19:kind==='low'?-.48:kind==='fist'?-.32:0
 const up=Math.atan2(q.y-p.y,.9)
 const delay=k*.128+(id%4)*.019
 let pitch=up+lift*rise*.86,tilt=.04*Math.sin(4*t+id)
 let smile,open,concern=0,sad=0,squint
 let blink=Math.max(soft*.99,jumping*hit,pulse(score.length-.27+delay,.083,t))
 if(score.loss){
  const lookUp=smooth(.48+delay,1.17+delay,t)
  const reply=smooth(.8+delay,1.68+delay,t)
  const nod=pulse(score.length-(k?.63:.39),.215,t)
  sad=(1-lookUp)*(k?.98:.35)
  concern=(1-reply)*(k?.68:.96)
  pitch-=(k?.47:.105)*(1-lookUp)+.185*nod
  tilt+=.107*(k?-1:1)*(1-reply)
  smile=(k?.45:.61)*reply+.17*lookUp*(1-reply)
  open=.28*pulse(k?score.length-.66:.62,.27,t)
  squint=.19*nod+.16*reply
  blink=Math.max(blink,.9*pulse(.43+delay,.115,t),.58*nod)
 }else{
  const laugh=smooth(delay,.55+delay,t)
  smile=.36+laugh*(.5+.14*rise)
  open=(.19+.51*hit+.15*Math.sin(8*t+id))*laugh*(1-.89*soft)
  squint=smile*(.23+.32*hit)
  pitch+=.075*hit+.097*pulse(score.length-.32+delay,.21,t)
  blink=Math.max(blink,.87*pulse(.16+delay,.078,t))
 }
 return {yaw:Math.max(-.93,Math.min(.93,head))*(1-soft*.77)*(1-jumping*.89)*(.6+.4*wait)+.38*soft,
  pitch,tilt:tilt-.28*soft,smile,open,sad,concern,squint,blink}
}
// Rigs, interactive preview and Blender share the same local coordinate system.
export function duetSample(ids,loss,phase,time){
 const score=reaction(ids,loss),t=score.length*clamp01(phase)
 const step=score.steps.find(s=>s.end>=t)||score.steps.at(-1)
 const f=clamp01((t-step.start)/(step.end-step.start))
 const both=ids.slice(0,2).map((id,player)=>{
  const gesture={kind:step.kind,variant:step.variant,player,loss}
  return {...blockingPose(gesture,f),gesture,action:'five',phase:f,festival:step.kind==='double',
   look:0,step:0,speed:0,time:time??t,miss:0}
 })
 for(let i=0;i<2;i++)both[i].face=expression(both[i],both[1-i],score,t,ids[i])
 return both
}
