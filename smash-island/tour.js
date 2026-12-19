import {profiles} from './profiles.js'

export const stops=[
 {title:'烈日充能',detail:'力度达到 83% 的重击额外回复 25% 能量。',short:'重击回能',tasks:['重击达 83%','释放必杀'],limits:[2,1],tint:'#ff9a00'},
 {title:'山谷季风',detail:'每分风向反转，风会吹弯球路。轻挡和高吊额外回复 20% 能量。',short:'季风',tasks:['轻挡或高吊','逆风打出必杀'],limits:[2,1],tint:'#00b38e'},
 {title:'霓虹护盾',detail:'对手有护盾时跑得更快。满能量开场，每分回能 25%，每记必杀击碎一层。',short:'护盾',tasks:['最长回合','必杀破盾'],limits:[6,2],tint:'#9d52fa'}
]
export function route(save){
 const routes=save.routes??={}
 return routes[save.p]??={cleared:0,stars:[0,0,0],boosts:[]}
}
export function opponent(id,i){return (id+1+i)%profiles.length}
export const count=bits=>(bits&1)+((bits>>1)&1)+((bits>>2)&1)
export function mission(stage){
 return {stage,progress:[0,0],shield:stage===2?2:0,wind:0}
}
export function status(q){
 return [stops[0].short,q.wind>0?'风向 →　逆风打左':'风向 ←　逆风打右','加速护盾 '+q.shield+' / 2'][q.stage]
}
export function track(m,j,power){
 const q=m.quest,b=m.ball
 const item=stops[q.stage],before=q.progress.slice()
 let charge=0,broken=false
 if(q.stage===2)q.progress[0]=Math.max(m.rally,q.progress[0])
 if(!j){
  if(q.stage===0){
   if(!b.super&&b.effort>=.83){q.progress[0]++;charge=25}
   if(b.super)q.progress[1]++
  }else if(q.stage===1){
   if(b.kind==='soft'||b.kind==='lob'){q.progress[0]++;charge=20}
   if(b.super&&b.tx*q.wind<0)q.progress[1]++
  }else if(b.super&&q.shield>0){
   q.shield--;q.progress[1]++;broken=true
  }
  if(charge)power(m.people[0],charge)
 }
 const complete=item.limits.findIndex((n,i)=>q.progress[i]>=n&&before[i]<n)
 return {charge,broken,complete}
}
export function finish(route,q,win){
 const i=q.stage,item=stops[i]
 const earned=(win?1:0)|(q.progress[0]>=item.limits[0]?2:0)|(q.progress[1]>=item.limits[1]?4:0)
 const bonus=25*count(earned&~route.stars[i]&6)
 const advance=win&&route.cleared===i
 if(advance)route.cleared++
 route.stars[i]|=earned
 return {earned,bonus,cup:advance&&i===2,advance}
}
export function stars(bits){
 return [1,2,4].map(mask=>`<i class="${bits&mask?'lit':''}">★</i>`).join('')
}
export function checklist(i,bits,skill){
 const labels=['抢先获得 5 分',...stops[i].tasks]
 if(i===0)labels[2]='释放「'+skill+'」'
 if(i===1)labels[2]='向逆风侧释放必杀'
 if(i===2)labels[1]='连续对拉'
 return labels.map((label,k)=>`<div><i class="${bits&(1<<k)?'lit':''}">★</i>${label}${k?' × '+stops[i].limits[k-1]+(i===2&&k===1?' 拍':''):''}</div>`).join('')
}
export function chart(save,i,courts,diffs,face,icon,btn){
 const r=route(save),level=stops[i],id=opponent(save.p,i),rival=profiles[id]
 const unlocked=i<=r.cleared,total=r.stars.reduce((sum,v)=>sum+count(v),0)
 const pins=courts.map(([name],k)=>`<button data-act="island${k}" class="pin p${k} ${i===k?'chosen':''} ${k>r.cleared?'locked':''}" aria-pressed="${i===k}">
 <b>${k>r.cleared?icon('lock'):k<r.cleared?'✓':'0'+(k+1)}</b>
 <span>${name}</span><div>${stars(r.stars[k])}</div></button>`).join('')
 return `<div class="mapHeader"><div>${icon('trophy')} 海岛巡回赛</div><div class="captain">${face(save.p)}${profiles[save.p].name}　<span>★ ${total} / 9</span></div></div>
 <div class="sea"><svg viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
 <path d="M165 323Q350 489 516 225Q714 433 844 313"/>
 <path class="routeLine" d="M165 323Q350 489 516 225Q714 433 844 313"/>
 </svg>${pins}</div>
 <div class="mapFooter" style="--island:${level.tint}">
 <div class="brief"><div class="rival">${face(id)}<div><strong>${courts[i][0]}　<em>${diffs[i]}</em></strong><div>对手　${rival.name} · ${rival.skill}</div></div></div>
 <p><b>${level.title}</b>　${level.detail}</p></div>
 <div class="checklist">${checklist(i,r.stars[i],profiles[save.p].skill)}</div>
 <div class="launch">${unlocked?btn('tourStart',icon('play')+(i<r.cleared?'重挑战':'进入关卡'),'yellow'):'<div class="lockNote">'+icon('lock')+'先通过'+courts[i-1][0]+'</div>'}
 ${r.cleared===3?btn('restartTour','新巡回赛','restart'):'<small>第 '+(i+1)+' 站　/　共 3 站</small>'}</div>
 </div>`
}
export function versus(m,courts,face){
 const i=m.court,ids=m.people.map(p=>p.id)
 const fighter=id=>`<div class="fighter">${face(id)}<strong>${profiles[id].name}</strong><small>${profiles[id].skill}</small></div>`
 return `<div class="versus" style="--island:${stops[i].tint}">
 <h3>第 ${i+1} 站　${courts[i][0]}</h3>
 <div class="lineupIntro">${fighter(ids[0])}<b>VS</b>${fighter(ids[1])}</div>
 <div class="introEvent"><strong>${stops[i].title}</strong>　${stops[i].detail}</div>
 <button data-act="skipIntro">跳过  »</button></div>`
}
export function summary(q,earned,bonus){
 const item=stops[q.stage]
 return `<div class="award"><div class="awardStars">${stars(earned)}</div><div class="results">${item.tasks.map((task,i)=>`<div class="${earned&(2<<i)?'done':''}">${task}　${Math.min(item.limits[i],q.progress[i])} / ${item.limits[i]}</div>`).join('')}</div>${bonus?'<small>首次完成挑战　+'+bonus+' XP</small>':''}</div>`
}
