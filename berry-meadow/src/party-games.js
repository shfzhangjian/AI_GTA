import css from './party-games.css'
import {icon} from './icons.js'

const tones=['#ee6589','#23bfa1','#9675ee','#de9442','#4eafe8','#f19ee9']
const flavors=['草莓','蜜桃','葡萄','青苹果','橘子','星星']
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
function fruitArt(type){
 if(type===5)return icon('star')
 const colors=[['#ff92a2','#ee345d'],['#ffd8aa','#ff7889'],['#c5abff','#8559d8'],['#cdf16e','#74c44e'],['#ffe87d','#ff9636']]
 const [top,base]=colors[type]
 const berry='<path d="M11 39C15 17 37 16 50 25C65 14 89 21 89 43C89 59 68 92 49 93C31 90 7 57 11 39Z"/>'+[[24,43],[38,35],[52,36],[66,35],[77,42],[28,59],[46,54],[58,58],[69,58],[40,73],[57,76]].map(([x,y])=>'<ellipse cx="'+x+'" cy="'+y+'" rx="2.6" ry="4" fill="#ffe690" stroke="none"/>').join('')
 const shape=[
  berry,
  '<path d="M50 29C30 8 3 26 10 54Q14 82 50 92Q91 78 91 43C91 22 69 11 50 29Z"/><path d="M49 29Q60 40 54 62" stroke="#ee6e74" fill="none"/>',
  [[35,38],[61,37],[23,54],[47,53],[73,52],[39,69],[61,69],[51,83]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="13.5"/><circle stroke="none" cx="'+(x-4)+'" cy="'+(y-5)+'" r="4" fill="#fff" fill-opacity=".76"/>').join(''),
  '<path d="M51 27C17 9 1 42 15 72Q26 99 51 88Q79 99 88 69C101 37 80 11 51 27Z"/>',
  '<ellipse cx="50" cy="56" rx="40" ry="36"/><path d="M24 69h1M32 76h1M67 40h1M74 45h1" stroke="#e37d32"/>'
 ][type]
 const leaves=type===0?'<path d="M49 23Q38 3 19 13L33 24L16 32Q36 38 46 28Q45 41 50 43L60 29Q70 36 86 29L67 22L76 13Q60 8 49 23Z" fill="#97d64d" stroke="#518046"/>':'<path d="M51 29Q57 14 61 9" fill="none" stroke="#91583e" stroke-width="6"/><path d="M53 22Q38 29 27 8Q45 4 53 22Z" fill="#9edc4d" stroke="#51914a"/>'
 return '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="partyTint'+type+'" x2=".35" y2="1"><stop stop-color="'+top+'"/><stop offset="1" stop-color="'+base+'"/></linearGradient></defs><g fill="url(#partyTint'+type+')" stroke="#7e3a47" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">'+shape+leaves+(type===2?'':'<path d="M22 47Q22 39 29 36" stroke="white" opacity=".72" fill="none" stroke-width="6"/><g fill="#632d39" stroke="none"><ellipse cx="39" cy="55" rx="3" ry="4.5"/><ellipse cx="63" cy="55" rx="3" ry="4.5"/></g><path d="M46 61Q51 67 56 61" fill="none" stroke-width="3"/>')+'</g></svg>'
}
const basket=`<svg viewBox="0 0 150 102" aria-hidden="true"><g stroke="#8f4e32" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
 <path d="M10 33L23 81Q26 92 41 92H111Q127 92 130 78L141 33Z" fill="#f0a653"/>
 <path d="M27 46L36 78M52 46L56 80M75 46V80M99 46L95 80M122 46L113 78M27 64H124" stroke="#d98437" stroke-width="6"/>
 <path d="M38 85H110" stroke="#ffc76e"/>
 <rect x="4" y="16" width="142" height="29" rx="12" fill="#ff95a1"/>
 <path d="M13 33H139" stroke="#ed507a" stroke-width="7"/>
 <path d="M17 22H125" stroke="#ffd2c6"/>
 <path d="M72 27Q31 4 48 42Q56 50 72 35M78 27Q119 4 102 42Q94 50 78 35Z" fill="#ffed8a"/>
 <circle cx="75" cy="31" r="10" fill="#ffcb4c"/>
 <path d="M54 59V64M96 59V64M68 65Q75 73 82 65" stroke="#793435" fill="none"/>
 <path d="M40 69H46M104 69H110" stroke="#f97573" stroke-width="7"/>
 </g></svg>`
function orchard(){
 const dots=Array.from({length:18},(_,i)=>{
  const x=(i*197)%1000,y=574+(i*23)%27
  return '<g transform="translate('+x+' '+y+')"><g class="pg-round"><circle cx="5" r="5"/><circle cy="5" r="5"/><circle cx="-5" r="5"/><circle cy="-5" r="5"/><circle r="3.8" fill="#ffbd32"/></g></g>'
 }).join('')
 const tree=(x,y,k)=>'<g transform="translate('+x+' '+y+') scale('+k+')"><g class="pg-round"><path d="M-11 0L-6 -98L9 -104L14 0" fill="#b86f51"/><g fill="#76be62"><circle r="60" cy="-122"/><circle cx="-41" cy="-95" r="44"/><circle cx="39" cy="-92" r="49"/></g><g fill="#aadc5a"><circle cy="-142" r="52"/><circle cx="-41" cy="-112" r="40"/><circle cx="38" cy="-107" r="46"/></g><path d="M-23 -168Q-7 -180 14 -175" stroke="#e6f985" stroke-width="8" fill="none" stroke-linecap="round"/><g fill="#ff6f80"><circle cx="-37" cy="-111" r="13"/><circle cx="5" cy="-144" r="12"/><circle cx="45" cy="-97" r="13"/><circle cx="-4" cy="-76" r="12"/></g></g></g>'
 return `<svg class="pg-land" viewBox="0 0 1000 620" preserveAspectRatio="none" aria-hidden="true">
 <g fill="#fffef4"><path d="M0 150H205Q241 149 231 127Q221 112 197 115Q190 66 142 90Q101 23 54 93Q26 82 0 96Z"/><path d="M705 223H999V149Q965 131 933 160Q891 105 850 162Q808 143 783 190Q717 171 705 223Z"/></g>
 <g transform="translate(797 102)"><circle class="pg-round" r="49" fill="#fff9b8"/></g>
 <path d="M0 326Q181 217 423 401Q577 280 691 362Q827 210 1000 327V620H0Z" fill="#a7def0"/>
 <path d="M0 354Q193 311 478 453Q792 263 1000 387V620H0Z" fill="#b7df75"/>
 <path d="M0 423Q207 350 495 489Q781 338 1000 399V620H0Z" fill="#83cc71"/>
 ${tree(96,473,1.06)}${tree(922,465,1.21)}${tree(785,479,.71)}
 <path d="M0 479H1000" stroke="#fff7dc" stroke-width="14"/>
 <g fill="#fff9e8">${Array.from({length:21},(_,i)=>'<path d="M'+(i*50-8)+' 529v-79l8 -8 8 8v79Z"/>').join('')}</g>
 <path d="M0 500Q464 471 1000 510V620H0Z" fill="#cff085"/>
 <path d="M0 552Q497 523 1000 559V620H0Z" fill="#ace16c"/>
 <g fill="#fff8e1">${dots}</g></svg>`
}
const arrow='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg>'
export function startPartyGame(host,{me,players,send,leave,sfx=()=>{}}){
 const controller=new AbortController()
 const on=(el,name,fn)=>el.addEventListener(name,fn,{signal:controller.signal})
 const byId=new Map(players.map((p,i)=>[p.id,{...p,color:/^#[\da-f]{6}$/i.test(p.color)?p.color:tones[i%tones.length]}]))
 const $=sel=>host.querySelector(sel)
 const rows=new Map(),drops=new Map(),pressed=new Set()
 let state,fruit,frame,arrived=0,last=performance.now(),shownX=.5,clock,points,arena,center,bowl,deck,help,remaining,dot,round=0,seconds=null,lastSent=-Infinity,steering=null,pending=null,dead=false
 const names=players.slice().sort((a,b)=>Number(b.id===me)-Number(a.id===me))
 const makeFruit=t=>fruitArt(t).replaceAll('partyTint'+t,'partyTint'+t+'-'+(++fruitSerial))
 let fruitSerial=0
 function init(mode){
  fruit=mode==='fruit'
  host.innerHTML=`<style>${css}</style><section class="pg-match ${fruit?'pg-fruit':'pg-pairs'}">
   <div class="pg-nav"><button class="pg-back" type="button">${arrow}离开</button>
    <div class="pg-title">${fruit?'水果接接乐':'好友翻翻乐'}</div>
    <div class="pg-tick"><i></i><span></span></div></div>
   <div class="pg-bar"><i></i></div>
   <div class="pg-scores"></div>
   <div class="pg-arena">
    ${orchard()}<div class="pg-awning"></div>
    ${fruit?'<div class="pg-lane"><div class="pg-bowl">'+basket+'</div></div>':'<div class="pg-deck"></div>'}
    <div class="pg-center"></div>
   </div>
   <div class="pg-help">${fruit?'<button class="pg-left" aria-label="向左">'+arrow+'</button><span>左右拖动或按方向键<small>水果 +1　星星 +3</small></span><button class="pg-right" aria-label="向右">'+arrow+'</button>':'<span>点两张相同的牌得 2 分<small>大家共用一副牌，看看谁能先配对！</small></span>'}</div>
  </section>`
  clock=$('.pg-tick span');points=$('.pg-scores');arena=$('.pg-arena');center=$('.pg-center');help=$('.pg-help');remaining=$('.pg-bar i');dot=$('.pg-tick')
  const resize=new ResizeObserver(([{contentRect:{width,height}}])=>{
   arena.style.setProperty('--wide',clamp(1000*height/(620*(width||1)),.42,2.3))
  })
  resize.observe(arena)
  controller.signal.addEventListener('abort',()=>resize.disconnect())
  points.style.setProperty('--num',Math.min(3,names.length))
  for(let player of names){
   const row=document.createElement('div')
   row.className='pg-score'+(player.id===me?' pg-me':'')
   row.style.setProperty('--player',byId.get(player.id).color)
   row.innerHTML='<i></i><span></span><b>0</b>'+(fruit?'<em></em>':'')
   row.querySelector('span').textContent=player.id===me?'我':player.name
   rows.set(player.id,row);points.append(row)
  }
  on($('.pg-back'),'click',()=>leave())
  on(window,'keydown',e=>{if(e.code==='Escape'&&!e.repeat){e.preventDefault();leave()}})
  if(fruit)initBowl()
  else{
   deck=$('.pg-deck')
   for(let i=0;i<12;i++){
    const card=document.createElement('button')
    card.className='pg-card';card.dataset.card=i
    card.innerHTML='<span class="pg-backface">'+icon('heart')+'</span><span class="pg-face"></span><em></em>'
    card.setAttribute('aria-label','翻开第 '+(i+1)+' 张')
    on(card,'click',()=>{
     if(state.time<0||state.done||state.cleared||state.owners[i]!==null||state.open[me]?.includes(i))return
     send({card:i});sfx('tap')
    })
    deck.append(card)
   }
  }
  frame=requestAnimationFrame(draw)
 }
 function steer(v){
  if(state.done)return
  const x=Math.round(clamp(v,.1,.9)*1000)/1000
  pending=x!==steering?x:null
 }
 function initBowl(){
  bowl=$('.pg-bowl')
  const lane=$('.pg-lane')
  let drag=null
  const track=e=>{
   const b=lane.getBoundingClientRect()
   steer((e.clientX-b.left)/b.width)
  }
  on(arena,'pointerdown',e=>{
   if(drag!==null)return
   drag=e.pointerId;arena.setPointerCapture(drag);track(e)
  })
  on(arena,'pointermove',e=>{if(e.pointerId===drag)track(e)})
  on(arena,'lostpointercapture',()=>drag=null)
  function control(el,key){
   on(el,'pointerdown',e=>{el.setPointerCapture(e.pointerId);pressed.add(key)})
   on(el,'lostpointercapture',()=>pressed.delete(key))
  }
  control($('.pg-left'),'ArrowLeft');control($('.pg-right'),'ArrowRight')
  on(window,'keydown',e=>{
   if(['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();pressed.add(e.code)}
  })
  on(window,'keyup',e=>pressed.delete(e.code))
  on(window,'blur',()=>{pressed.clear();pending=null})
 }
 function updateDeck(s){
  const changed=round!==s.round
  if(changed){round=s.round;help.querySelector('small').textContent='第 '+round+' / 2 轮 · 大家一起翻，配对的人得分'}
  for(let i=0;i<12;i++){
   const card=deck.children[i],face=card.children[1],badge=card.lastChild
   const owner=s.owners[i],matched=owner!==null,idx=s.cards[i]
   const actor=matched?owner:(s.open[me]?.includes(i)?me:players.find(p=>s.open[p.id]?.includes(i))?.id)
   if(card.dataset.face!==String(idx)){
    card.dataset.face=idx
    if(idx>=0)face.innerHTML=makeFruit(idx)
    card.setAttribute('aria-label','第 '+(i+1)+' 张'+(idx>=0?' '+flavors[idx]:'')+(matched?' 已配对':''))
   }
   const active=idx>=0&&actor!=null
   const who=byId.get(actor)
   card.classList.toggle('pg-up',idx>=0)
   card.classList.toggle('pg-found',matched)
   card.classList.toggle('pg-mine',actor===me&&!matched)
   card.style.setProperty('--player',who?.color||tones[0])
   badge.hidden=!active
   const label=(matched?'✓ ':'')+(actor===me?'我':who?.name||'')
   if(badge.textContent!==label)badge.textContent=label
   card.setAttribute('aria-disabled',String(matched))
  }
 }
 function updateDrops(s){
  for(const [id,node] of drops)if(!s.drops.some(d=>d[0]===id)){node.remove();drops.delete(id)}
  for(const [id,x,,,k] of s.drops)if(!drops.has(id)){
   const f=document.createElement('div')
   f.className='pg-drop'+(k===5?' pg-bonus':'')
   f.innerHTML=makeFruit(k);f.style.left=(100*x)+'%'
   bowl.parentNode.insertBefore(f,bowl);drops.set(id,f)
  }
 }
 function update(s){
  if(dead||!s||s.time<state?.time)return
  if(!state)init(s.kind)
  const increase=(s.scores[me]||0)-(state?.scores[me]||0)
  if(increase>0&&state){
   sfx(increase===3?'win':'coin')
   const fx=document.createElement('b')
   fx.className='pg-plus';fx.textContent='+'+increase
   if(fruit)bowl.append(fx);else arena.append(fx)
   fx.onanimationend=()=>fx.remove()
  }
  state=s;arrived=performance.now()
  for(const [id,row] of rows){
   if(s.left?.includes(id)){
    row.style.opacity='.63'
    row.children[2].textContent='离开'
    continue
   }
   const score=String(s.scores[id]||0)
   if(row.children[2].textContent!==score)row.children[2].textContent=score
   if(fruit)row.lastChild.style.left=100*(s.baskets[id]??.5)+'%'
  }
  if(fruit)updateDrops(s)
  else updateDeck(s)
  const num=Math.max(0,Math.ceil(-s.time/1000))
  if(num!==seconds){seconds=num;sfx(num?'tap':'jump')}
  const message=s.done?'完成啦！':num?String(num):s.cleared?'全部配对啦！':s.time<620?'开始！':''
  if(center.textContent!==message)center.textContent=message
  center.hidden=!message
 }
 function draw(now){
  if(dead)return
  const dt=clamp(now-last,0,70);last=now
  const t=state.time+clamp(now-arrived,0,140)
  const left=clamp(state.duration-Math.max(0,t),0,state.duration)
  const value=Math.ceil(left/1000)+' 秒'
  if(clock.textContent!==value)clock.textContent=value
  dot.classList.toggle('pg-hurry',left<6000)
  remaining.style.transform='scaleX('+(left/state.duration)+')'
  if(fruit){
   const dir=Number(pressed.has('ArrowRight')||pressed.has('KeyD'))-Number(pressed.has('ArrowLeft')||pressed.has('KeyA'))
   if(dir)steer((pending??steering??shownX)+dir*dt*.00108)
   if(pending!==null&&state.time>=0&&now-lastSent>=67){
    steering=pending;lastSent=now;pending=null
    send({x:steering})
   }
   const target=state.baskets[me]??.5
   const goal=steering!=null&&now-lastSent<175?steering:target
   shownX+=clamp(goal-shownX,-.00122*dt,.00122*dt)
   bowl.style.left=100*shownX+'%'
   for(const [id,,birth,hit] of state.drops){
    const f=drops.get(id)
    if(!f)continue
    const q=clamp((t-birth)/(hit-birth),0,1)
    f.style.top=(q*(.66+.34*q)*89)+'%'
    f.style.rotate=(Math.sin(q*6+id)*15)+'deg'
   }
  }
  frame=requestAnimationFrame(draw)
 }
 function dispose(){
  if(dead)return
  dead=true;controller.abort();cancelAnimationFrame(frame);drops.clear();rows.clear();host.replaceChildren()
 }
 return {update,dispose}
}
