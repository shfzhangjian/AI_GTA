import {profiles} from './profiles.js'
// Shared preparation and contact model. The same effort drives animation,
// shot speed, depth, follow-through and recovery for both athletes.
const sat=x=>Math.max(0,Math.min(1,x))
export function setStroke(p,a,kind,charge,perfect=false){
 const id=p.id??0
 const high=!a.serve&&a.y>2.08
 const reach=Math.abs(a.x-p.x)
 const stretch=sat((reach-1.4)/.68)
 const knee=sat((.77-a.y)/.44)
 const sprint=sat((p.run-.42)/.58)
 const unstable=a.serve?0:Math.max(stretch,.77*knee,(id===1?.45:.71)*sprint,p.dashAge<.24?(id===1?.56:.83):0)
 const special=kind==='super'
 const heavy=kind==='heavy'
 const soft=kind==='soft'
 const lob=kind==='lob'
 const intent=special?1.12:lob?.44:a.swingPower!=null?.13+.93*sat(a.swingPower):soft?.16:heavy?.53+.47*sat(charge):.55
 const strength=high&&!soft&&!lob?Math.max(.82,intent):intent
 const effort= Math.min(1.14,(strength+(perfect&&!soft?.08:0))*(1-unstable*(special?.14:.36)))
 const save=!a.serve&&!high&&unstable>.64
 const label=special?profiles[id].skill:save?'跨步救球':lob?'高吊球':soft?(a.serve?'轻发球':'轻挡短球'):high?'高压扣杀':a.volley?'网前截击':effort>.83?(a.serve?'强力发球':'蓄力重击'):a.serve?'平击发球':a.side===1?'反手抽击':'正手抽击'
 Object.assign(a,{kind,effort,unstable,save,label,id})
 return a
}
export function strikeProfile(a){
 const soft=a.kind==='soft',lob=a.kind==='lob',special=a.kind==='super'
 const full=a.effort>.83&&!special&&!lob
 const shot=profiles[a.id??0].shot
 const factor=special?shot.speed*(1-.14*a.unstable):lob?.82*(1-.14*a.unstable):
   soft?.665*(1-.1*a.unstable):1+(a.effort-.55)*.72
 const depth=special?shot.depth:lob?6.85:soft?(a.serve?4.45:3.78):full&&!a.serve?5.92:5.35
 return {factor,depth,full,soft,lob,special}
}
