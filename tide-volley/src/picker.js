import {reaction} from './reactions.js'
import {heroes,emblem,accents,signature,cast} from './roster.js'
import {pairing,styles,beats,schools,matchupText} from './pairs.js'
import {moves,smooth} from './motions.js'
import {outcomeNames} from './teams.js'
import {icon} from './icons.js'
const $=s=>document.querySelector(s)
const wins=a=>beats(a).map(h=>h.name).join('、')

export function createPicker(world,prefs){
 const panel=$('#roster'),canvas=$('#game')
 let ids=cast(prefs.hero,prefs.mate,prefs.rivals),slot=0,drag
 panel.innerHTML=`<div class="rTitle"><button class="disc" aria-label="返回" data-do="home">${icon('left')}</button>搭配阵容</div>
  <section class="rBoard draft">
   <div class="rSlots"></div>
   <div class="rList"></div>
   <div id="rBio"></div>
   <div class="row rControls">
    <button class="btn" data-do="trial">${icon('play')}试招</button>
    <button class="btn" data-do="versus">对决</button>
    <button class="btn" data-do="combo">合击</button>
    <button class="btn primary" data-do="confirm">${icon('check')}确认出场</button>
   </div>
  </section>
  <div class="rDuet">
   <button data-do="celebrate">${icon('play')}庆祝<span></span></button>
   <button data-do="encourage">${icon('play')}鼓励<span></span></button>
  </div>`
 function tint(k){
  const h=heroes[k],team=cast(k,prefs.mate,prefs.rivals)
  $('#app').style.cssText=accents(h)
  $('#power i').outerHTML=emblem(h)
  $('#heroTag').innerHTML=emblem(h)+'<b>'+h.name+' × '+heroes[team[1]].name+'</b><em></em>'+pairing(...team).name+icon('right')
 }
 function setSlot(n){slot=n;render()}
 function select(n){
  n=(n+heroes.length)%heroes.length
  const prior=ids.indexOf(n)
  if(prior>=0)ids[prior]=ids[slot]
  ids[slot]=n
  render()
 }
 function render(){
  world.turn(0)
  const id=ids[slot],h=heroes[id]
  const combo=pairing(ids[0],ids[1])
  // Preview the highlighted athlete on the left, with their partner on the right.
  const a=preview()
  world.kit(prefs.wardrobe[id],id,a,prefs.wardrobe)
  panel.style.cssText=accents(h)
  $('.rSlots').innerHTML=ids.map((n,k)=>`<button data-do="slot" data-slot="${k}" aria-pressed="${k===slot}" style="${accents(heroes[n])}"><small>${['我','搭档','对手 1','对手 2'][k]}</small><b>${heroes[n].name}</b></button>`).join('')
  panel.querySelectorAll('.rTile').forEach((b,i)=>{
   const k=ids.indexOf(i)
   b.setAttribute('aria-pressed',String(i===id))
   b.querySelector('small').textContent=['我','搭档','对手','对手'][k]??''
   b.dataset.slot=k
  })
  const pair=slot<2?combo:pairing(...ids.slice(2))
  const partner=heroes[a[1]]
  for(const [i,cmd] of ['celebrate','encourage'].entries()){
   const btn=$('[data-do='+cmd+']'),score=reaction(a,!!i)
   btn.querySelector('span').textContent=score.name
   btn.title=h.name+' × '+partner.name+'　'+score.label
  }
  $('#rBio').innerHTML=`<div class="ability soloRow">
   ${emblem(h)}<div><div>${moves[h.skill].label}<b>${h.name} · ${h.role}</b></div><small>克制 ${wins(h.skill)}</small></div>
  </div><div class="ability linkRow" style="--other:${partner.color};--dark:${partner.ink}">
   <div class="pairBadge">${emblem(h)}${emblem(partner)}</div><div><div>${pair.name}<b>${schools[pair.school]} · ${styles[pair.style]}</b></div>
   <small>克制 ${wins(pair.school)}</small></div>
  </div>`
 }
 function preview(){return [ids[slot],ids[slot^1],ids[slot^2],ids[slot^3]]}
 function open(){
  ids=cast(prefs.hero,prefs.mate,prefs.rivals);slot=0
  $('.rList').innerHTML=heroes.map((h,i)=>`<button aria-label="${h.name}" class="rTile" data-do="player" data-id="${i}" style="${accents(h)}">
   <img draggable="false" alt="" src="${world.portrait(i,prefs.wardrobe[i])}"><span>${h.name}<em>${h.role}</em></span><small></small></button>`).join('')
  render()
 }
 function confirm(){
  prefs.hero=ids[0];prefs.mate=ids[1];prefs.rivals=ids.slice(2)
  prefs.style=prefs.wardrobe[ids[0]];tint(ids[0])
 }
 canvas.addEventListener('pointerdown',e=>{
  if(panel.hidden||e.button>0)return
  canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,yaw:world.turn()}
 })
 canvas.addEventListener('pointermove',e=>{
  if(panel.hidden||drag?.id!==e.pointerId)return
  world.turn(drag.yaw+(e.clientX-drag.x)*Math.PI/Math.max(166,innerWidth*.31))
 })
 canvas.addEventListener('lostpointercapture',()=>drag=null)
 tint(ids[0])
 return {get id(){return ids[slot]},get slot(){return slot},open,select,confirm,tint,preview,setSlot,render}
}

export function titleEffect(mode,m,reel,cinematic){
 const live=mode==='game',replay=mode==='replay'
 const now=live?m:replay?reel.frame:null
 const box=$('#finisher')
 if(!now||!cinematic||replay&&(reel.angle!==0||reel.reaction)||live&&m.celebration&&now.t>=m.celebration.start){box.hidden=true;return}
 const cue=live?m.specialCue:now.cue
 const c=now.clash,l=now.link
 const battle=c&&now.t>c.at-.385&&now.t<c.at+.559
 const pair=l&&now.t>l.start-.385&&now.t<l.at+.559
 const clock=pair?now.t<l.start+.56?l.start:l.at:cue?.at
 const t=battle?now.t-c.at:clock==null?Infinity:now.t-clock
 box.hidden=t<-.39||t>.56
 if(box.hidden)return
 const team=live?m.lineup:reel.ids.map(i=>heroes[i])
 let h=team[cue?.i],other,name,label
 if(battle){
  const att=team[c.attack],def=team[c.defense]
  const win=t>=0&&c.outcome==='break'
  h=win?att:def;other=win?def:att
  name=t<0?matchupText(c):att.name+'  VS  '+def.name
  label=t>=0?(win&&c.type==='save'?'重扣穿防':outcomeNames[c.outcome]):'必杀对决'
 }else if(pair){
  h=team[l.attacker];other=team[l.setter]
  name=other.name+' × '+h.name+'　'+(l.attacker>=2?'对手':'我方')
  label=clock===l.start?'双人托举':l.combo.name
 }else if(h&&signature(cue.action)){
  name=(cue.i>1?'对手':cue.i?'队友':'我方')+' · '+h.name+'　'+h.call
  label=moves[cue.action].label
 }else{box.hidden=true;return}
 const key=other?name+label:h.skill
 if(box.dataset.skill!==key){
  box.dataset.skill=key
  box.classList.toggle('dual',!!other)
  box.classList.toggle('opposed',!!battle)
  box.style.cssText=accents(h)+(other?';--alt:'+other.color+';--shine:'+other.light:'')
  box.querySelector('aside').innerHTML=(other?emblem(other):'')+emblem(h)+'<div><small>'+name+'</small><strong>'+label+'</strong></div>'
 }
 const enter=smooth(-.39,-.185,t),fade=1-smooth(.239,.559,t)
 const flash=t<0?0:Math.exp(-16*t)
 box.style.setProperty('--visible',enter*fade)
 box.style.setProperty('--streak',(.45*enter+.55*flash)*fade)
 box.style.setProperty('--slide',-110*(1-enter)+'%')
 box.style.setProperty('--blast',1+.187*flash)
 box.style.setProperty('--press',(t+.39)*125+'px')
}
