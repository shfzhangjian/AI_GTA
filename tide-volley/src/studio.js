import {moves, groups, diving, clamp01} from './motions.js'
import {icon} from './icons.js'

const names=Object.keys(moves)
const rates=[.25,.5,1]
const turns=[0,Math.PI/2,Math.PI,-Math.PI/2,1]
const tau=2*Math.PI
const orbit='<i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18c-4-.5-7-2.4-7-5s4.6-5 10-5 10 2.2 10 5c0 2-2 3.7-5 4.6M6 14l3 4-4 2"/><path d="M12 4v9"/></svg></i>'
const shortGroup=['全部',...groups.map(g=>g==='一传防守'?'防守':g==='网前进攻'?'进攻':g)]
const padded=i=>String(i).padStart(2,'0')
const strikes=name=>!!moves[name].offset&&name!=='hold'

// Labels sit on the same clock as the live pose. In particular the length
// of the airborne interval differs for a jump set, a block and a spike.
function landmarks(name){
 const {height,length,contact}=moves[name]
 if(diving(name))return [[.14,'蹬地'],[contact,'触球'],[.56,'滑行'],[.82,'起身']]
 if(height){
  const flight=Math.sqrt(height/4.905)/length
  return [[contact-flight,'起跳'],[contact,strikes(name)?'触球':'腾空'],[contact+flight,'落地']]
 }
 if(strikes(name))return [[.17,'准备'],[contact,'触球'],[.86,'回位']]
 return [[.12,'开始'],[.5,'中段'],[.88,'结束']]
}

export function createStudio({exit,clear,impact}){
 const root=document.getElementById('studio'),canvas=document.getElementById('game')
 const find=s=>root.querySelector(s)
 const S={action:'spike',angle:1,phase:0,speed:.5,playing:true,open,key,tick}
 const button=(op,label,inner,cls='')=>'<button class="'+cls+'" data-st="'+op+'" aria-label="'+label+'" title="'+label+'">'+inner+'</button>'
 root.innerHTML=`
  <div class="st-head">
    ${button('back','返回主菜单',icon('left'),'disc')}
    <h2>动作馆</h2>
    <button class="st-choose" aria-controls="st-browser" aria-expanded="false" data-st="drawer">${icon('book')}动作馆${icon('right')}</button>
  </div>
  <button class="st-shade" data-st="dismiss" aria-label="收起动作列表"></button>
  <nav id="st-browser" aria-label="动作目录">
    <div class="st-tabs">${shortGroup.map((g,i)=>'<button data-st="category" data-index="'+(i-1)+'" aria-label="'+(groups[i-1]||'全部动作')+'">'+g+'</button>').join('')}</div>
    <div class="st-section"><span></span><small></small></div>
    <div class="st-list"></div>
  </nav>
  <div class="st-view">${button('view','切换机位（C）',orbit+'机位')}<span>左右拖动旋转</span></div>
  <div class="st-dock">
    <div class="st-caption">
      <strong aria-live="polite"></strong>
      <span class="st-tip"></span>
      <span class="st-time"><b></b> / <em></em> s</span>
    </div>
    <div class="st-player">
      <div class="st-transport">
        ${button('prev','上一个动作（↑）',icon('left'))}
        ${button('play','暂停（空格）',icon('pause'),'st-play')}
        ${button('next','下一个动作（↓）',icon('right'))}
      </div>
      <div class="st-line">
        <div class="st-marks"></div>
        <div class="st-rail"><div class="st-track"></div><div class="st-ticks"></div>
          <input type="range" min="0" max="10000" step="1" aria-label="动作进度" title="拖动查看动作，按左右键逐帧查看">
        </div>
      </div>
      <div class="st-rate" role="group" aria-label="播放速度">
       ${rates.map(n=>'<button data-st="rate" data-rate="'+n+'" aria-label="'+n+' 倍速">'+n+'×</button>').join('')}
      </div>
    </div>
  </div>`
 let category,marks=[],drag=null,events=null
 const list=find('.st-list'),timeline=find('.st-line'),scrub=find('input'),timer=find('.st-time b'),toggle=find('.st-play')
 const speedButtons=[...root.querySelectorAll('[data-rate]')]
 const tabButtons=[...root.querySelectorAll('[data-index]')]
 const compact=matchMedia('(max-width:759px), (max-height:519px), (orientation:portrait)')
 function drawer(on){
  root.classList.toggle('st-open',on)
  find('.st-choose').setAttribute('aria-expanded',String(on))
 }
 function setCategory(n){
  category=n
  const available=names.filter(a=>n===-1||moves[a].group===n)
  tabButtons.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.index===n)))
  find('.st-section span').textContent=groups[n]||'全部动作'
  find('.st-section small').textContent=available.length+' 个动作'
  list.innerHTML=available.map((a,i)=>'<button data-st="select" data-action="'+a+'"><b>'+padded(i+1)+'</b>'+moves[a].label+icon('ball')+'</button>').join('')
  list.scrollTop=0
  markChoice()
 }
 function markChoice(){
  for(const b of list.children){
   const on=b.dataset.action===S.action
   b.setAttribute('aria-pressed',String(on))
   if(on&&list.clientHeight){
    if(b.offsetTop<list.scrollTop)list.scrollTop=b.offsetTop
    if(b.offsetTop+b.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=b.offsetTop+b.offsetHeight-list.clientHeight
   }
  }
 }
 function setPlaying(playing){
  S.playing=playing
  const label=(playing?'暂停':'播放')+'（空格）'
  toggle.innerHTML=icon(playing?'pause':'play')
  toggle.setAttribute('aria-label',label)
  toggle.title=label
 }
 function setSpeed(n){
  S.speed=n
  for(const b of speedButtons)b.setAttribute('aria-pressed',String(+b.dataset.rate===n))
 }
 function select(name){
  const m=moves[name]
  clear()
  S.action=name;S.phase=0
  drawer(false)
  if(category!==-1&&category!==m.group)setCategory(m.group)
  else markChoice()
  find('.st-caption strong').textContent=m.label
  find('.st-tip').textContent=m.tip
  find('.st-time em').textContent=m.length.toFixed(2)
  marks=landmarks(name)
  find('.st-marks').innerHTML=marks.map(([t,label])=>'<button data-st="seek" data-phase="'+t+'" style="left:'+t*100+'%" class="'+(label==='触球'?'st-hit':'')+'" title="定格'+label+'">'+label+'</button>').join('')
  find('.st-ticks').innerHTML=marks.map(([t,label])=>'<i style="left:'+t*100+'%" class="'+(label==='触球'?'st-hit':'')+'"></i>').join('')
  setPlaying(true);sync()
 }
 function advance(step){
  const i=names.indexOf(S.action)
  select(names[(i+step+names.length)%names.length])
 }
 function changeView(){
  const near=turns.findIndex(a=>Math.cos(S.angle-a)>.999)
  S.angle=turns[(near+1)%turns.length]
 }
 function seek(phase,hit=false){
  clear()
  S.phase=clamp01(phase)
  if(S.playing)setPlaying(false)
  if(hit&&strikes(S.action))impact(S.action)
  sync()
 }
 function sync(){
  const sec=(moves[S.action].length*S.phase).toFixed(2)
  if(timer.textContent!==sec){
   timer.textContent=sec
   scrub.setAttribute('aria-valuetext',sec+' 秒')
  }
  const value=Math.round(S.phase*10000)
  if(scrub.valueAsNumber!==value)scrub.valueAsNumber=value
  timeline.style.setProperty('--played',value/100+'%')
 }
 root.addEventListener('click',event=>{
  const button=event.target.closest('button[data-st]')
  if(!button||root.hidden)return
  const d=button.dataset
  switch(d.st){
   case 'back':exit();break
   case 'drawer':drawer(!root.classList.contains('st-open'));markChoice();break
   case 'dismiss':drawer(false);break
   case 'category':setCategory(+d.index);break
   case 'select':select(d.action);break
   case 'rate':setSpeed(+d.rate);break
   case 'prev':advance(-1);break
   case 'next':advance(1);break
   case 'play':setPlaying(!S.playing);break
   case 'view':changeView();break
   case 'seek':seek(+d.phase,button.classList.contains('st-hit'));break
  }
 })
 scrub.addEventListener('input',()=>seek(scrub.valueAsNumber/10000))
 function key(code){
  if(root.hidden)return false
  switch(code){
   case 'Space':case 'Enter':setPlaying(!S.playing);break
   case 'ArrowUp':advance(-1);break
   case 'ArrowDown':advance(1);break
   case 'ArrowLeft':case 'ArrowRight':seek(S.phase+(code==='ArrowLeft'?-1:1)/(60*moves[S.action].length));break
   case 'Home':seek(0);break
   case 'End':seek(1);break
   case 'KeyC':changeView();break
   case 'KeyT':seek(moves[S.action].contact,true);break
   case 'BracketLeft':case 'BracketRight':setSpeed(rates[Math.min(rates.length-1,Math.max(0,rates.indexOf(S.speed)+(code==='BracketLeft'?-1:1)))]);break
   default:return false
  }
  return true
 }
 function bindCanvas(){
  if(root.hidden){
   events?.abort();events=null
   if(drag&&canvas.hasPointerCapture(drag.id))canvas.releasePointerCapture(drag.id)
   drag=null
   return
  }
  if(events)return
  events=new AbortController()
  const {signal}=events
  canvas.addEventListener('pointerdown',e=>{
   if(root.hidden||drag||e.button>0)return
   canvas.setPointerCapture(e.pointerId)
   drag={id:e.pointerId,x:e.clientX,angle:S.angle}
  },{signal})
  canvas.addEventListener('pointermove',e=>{
   if(root.hidden||e.pointerId!==drag?.id)return
   S.angle=(drag.angle-(e.clientX-drag.x)*tau/Math.max(315,canvas.clientWidth*.68))%tau
  },{signal})
  canvas.addEventListener('lostpointercapture',e=>{if(e.pointerId===drag?.id)drag=null},{signal})
 }
 new MutationObserver(bindCanvas).observe(root,{attributes:true,attributeFilter:['hidden']})
 compact.addEventListener('change',()=>{drawer(false);markChoice()})
 function open(){
  category=null
  S.angle=1
  setSpeed(.5)
  select('spike')
  bindCanvas()
 }
 function tick(dt){
  if(root.hidden||!S.playing||root.classList.contains('st-open'))return
  const m=moves[S.action],before=S.phase,next=before+dt*S.speed/m.length
  if(next>=1)clear()
  S.phase=next%1
  if(strikes(S.action)&&((before<m.contact&&next>=m.contact)||(next>=1&&S.phase>=m.contact)))impact(S.action)
  sync()
 }
 return S
}
