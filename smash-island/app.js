import {createWorld} from './world.js';import {footwork} from './steps.js';import {setStroke,strikeProfile} from './stroke.js';import {profiles,pathX} from './profiles.js';import {showAthlete} from './showcase.js';import {controls} from './controls.js';import {stadium} from './stadium.js';import * as tourKit from './tour.js'
const $=id=>document.getElementById(id),home=$('home'),modal=$('modal'),game=$('game')
const paths={
lock:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
play:'<path fill="currentColor" d="M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z"/>',
trophy:'<path fill="#ffce21" stroke="#bf6405" d="M6 3H18V9Q18 16 12 16T6 9ZM6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 16V20M7 21H17"/>',
racket:'<g transform="rotate(42 12 12)"><ellipse cx="12" cy="8" rx="6" ry="7" fill="#bcfaff"/><path stroke-width="1" d="M9 3V13M12 1V15M15 3V13M6 6H18M6 10H18"/><path d="M8 13L12 18L16 13M12 18V23" stroke-width="2.8"/></g><circle cx="18.5" cy="17" r="4" fill="#e2ff36" stroke="#669400"/>',
next:'<path d="M5 5L12 12L5 19M13 5L20 12L13 19" stroke-width="3.8"/>',
sound:'<path fill="currentColor" d="M2 9H6L12 4V20L6 15H2Z"/><path d="M16 8Q20 12 16 16M19 4Q26 12 19 20"/>',
mute:'<path fill="currentColor" d="M2 9H6L12 4V20L6 15H2Z"/><path d="M16 9L22 15M16 15L22 9"/>',
help:'<circle cx="12" cy="12" r="10"/><path d="M9 9C9 4 18 6 14 11L12 13V14M12 17V17.2" stroke-width="2.8"/>',
full:'<path d="M3 9V4H9M15 4H21V9M3 15V20H9M15 20H21V15" stroke-width="2.8"/>',
shirt:'<path d="M8 3Q12 9 16 3L22 7L19 12L17 11V21H7V11L5 12L2 7Z" fill="#47bfff"/><path d="M8 17H16" stroke="white"/>',
close:'<path d="M6 6L18 18M6 18L18 6" stroke-width="3"/>',
pause:'<path d="M8 5V19M16 5V19" stroke-width="5"/>',
left:'<path d="M16 5L8 12L16 19" stroke-width="4"/>',right:'<path d="M8 5L16 12L8 19" stroke-width="4"/>'}
const icon=k=>'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">'+paths[k]+'</svg>'
const roster=profiles.map(p=>[p.name,p.fur,p.color,p.role])
const courts=[['晴浪湾','星能加倍','瞄准金星，落地加速并额外蓄能。'],['翠叶岛','香蕉弧线','命中绿星，球会在弹起后横向拐弯。'],['霓虹港','弹射机关','落在粉星上会极速弹射，抢在落地前拦截！']]
const diffs=['休闲','进阶','大师']
const face=i=>{let [,fur,band]=roster[i]
return `<svg viewBox="0 0 80 72" class="face"><g stroke="#112956" stroke-width="2.6" stroke-linejoin="round" fill="${fur}">
${i===3?'<path d="M21 32Q0 29 4 13Q20 11 27 22L25 6H31L34 22H46L49 6H55L53 22Q60 11 76 13Q80 29 59 32"/><g fill="#873a1d"><circle cx="28" cy="7" r="5"/><circle cx="52" cy="7" r="5"/></g>':i==1?'<ellipse cx="25" cy="22" rx="9" ry="21"/><ellipse cx="55" cy="22" rx="9" ry="21"/><path stroke="#ffafbc" stroke-width="6" d="M25 9V24M55 9V24"/>':i==2?'<circle cx="17" cy="20" r="12" fill="#112956"/><circle cx="63" cy="20" r="12" fill="#112956"/>':'<path d="M11 39L6 7Q23 8 33 26M69 39L74 7Q57 8 47 26"/><path fill="#753821" stroke="none" d="M14 31L12 15L26 26M66 31L68 15L54 26"/>'}
<ellipse cx="40" cy="42" rx="31" ry="25"/>
<path fill="${band}" d="M10 34L13 25Q40 15 67 25L70 34Q40 26 10 34Z"/>
<path fill="white" stroke="none" d="M11 45Q20 44 40 51Q60 44 69 45Q66 65 40 65Q14 65 11 45"/>
<g fill="#162444"><ellipse cx="26" cy="43" rx="${i==2?8:3}" ry="6"/><ellipse cx="54" cy="43" rx="${i==2?8:3}" ry="6"/><path d="M37 48H43L40 51Z"/><path d="M34 54Q40 60 46 54" fill="none"/></g><path stroke="white" d="M24 41H26M52 41H54"/></g></svg>`}
let save={xp:0,wins:0,played:0,best:0,cups:0,p:0,sound:true,assist:true}
try{Object.assign(save,JSON.parse(localStorage.smashIsland))}catch{}
const audio=stadium(save,window.AudioContext||window.webkitAudioContext)
const sound=audio.tone
function react(m,type,level,duration){
 const {x,z}=m.ball
 const event={type,at:clock,level,duration,x,z}
 if(m.cheer&&clock-m.cheer.at<m.cheer.duration*.68&&level<m.cheer.level)return
 m.cheer=event
 if(level>.3)audio.stands(event)
}
function swing(a,timeLeft){
 if(a.swished||timeLeft>.113||timeLeft<-.04)return
 a.swished=true
 audio.play('swish',.077+.204*a.effort,a.x*.092,.93+.19*a.effort)
}
const jingle=notes=>notes.forEach((n,i)=>sound(n,.24,'triangle',.15,i*.085))
const btn=(act,title,cls='')=>`<button data-act="${act}" class="${cls}">${title}</button>`
const circle=(a,i,t)=>`<button class="round" aria-label="${t}" title="${t}" data-act="${a}">${icon(i)}</button>`
function refresh(){
 $('profile').innerHTML=face(save.p)+`<span><b>Lv.${1+Math.floor(save.xp/100)}</b>${roster[save.p][0]}<i class="bar" style="--amount:${save.xp%100}%"></i></span>`
 $('profile').title='我的战绩'
 $('tools').innerHTML=circle('sound',save.sound?'sound':'mute','切换音效')+circle('help','help','玩法指南')+circle('full','full','切换全屏')
 try{localStorage.smashIsland=JSON.stringify(save)}catch{}
}
refresh()
$('sparkles').innerHTML=Array.from({length:25},(_,i)=>`<i style="left:${i*43%97}%;top:${i*31%95}%;animation-delay:-${i*.37}s"></i>`).join('')
$('modes').innerHTML=[['quick','play','快速开赛'],['tour','trophy','海岛巡回赛'],['custom','racket','自由对战']].map(([a,k,t],i)=>btn(a,icon(k)+t+icon('next'),'mode '+(!i?'yellow':''))).join('')
$('wardrobe').innerHTML=btn('players',icon('shirt')+'切换球员','glass')+btn('controls',icon('racket')+'体感网球','glass motionEntry')
const boosts=[['闪电步','移动速度提高 15%'],['能量核','充能速度提高 40%'],['引力拍','接球范围增加 20%']]
let perks=[],selected=0,pending=1
function reward(target=stage+1){
 pending=target
 perks=tourKit.route(save).boosts.slice(0,target-1)
 panel('reward','选择一项强化',`<div class="stack"><div class="note">下一站 · ${courts[target][0]}　｜　强化效果一直持续到决赛</div>${boosts.map(([title,note],i)=>perks.includes(i)?'':btn('boost'+i,title+'　<small>'+note+'</small>')).join('')}</div>`,false)
}
let view='',mode='',stage=0,setting={rival:-1,court:0,diff:0,goal:5},world,match=null,paused=false,notice=0,held={},clock=0
const active=b=>b?'selected':''
const startBtn=(a,t)=>btn(a,icon('play')+t,'yellow start')
const group=(label,k,list,value)=>`<div class="spread">${label}</div><div class="row">${list.map((x,i)=>btn(k+i,x,active(value===i))).join('')}</div>`
function panel(id,title,html,close=true){
 view=id;modal.hidden=false
 modal.innerHTML=`<section class="panel">${close?circle('close','close','关闭'):''}<h2>${title}</h2>${html}</section>`
}
function rivalId(court){
 return setting.rival>=0&&setting.rival!==save.p?setting.rival:(save.p+1+court)%profiles.length
}
function custom(){
 panel('custom','自由对战',`<div class="stack">${group('选择球场','court',courts.map(c=>c[0]),setting.court)}
 <div class="note"><b>${courts[setting.court][1]}　</b>${courts[setting.court][2]}</div>
 <div class="spread">对手</div><div class="row">${profiles.map((p,i)=>i===save.p?'':btn('rival'+i,p.name,active(i===rivalId(setting.court)))).join('')}</div>
 ${group('对手难度','diff',diffs,setting.diff)}${group('胜利条件','goal',['抢 3 分','抢 5 分','抢 7 分'],(setting.goal-3)/2)}</div>${startBtn('go','开始比赛')}`)
}
function tour(index=Math.min(tourKit.route(save).cleared,2)){
 selected=index
 const html=tourKit.chart(save,index,courts,diffs,face,icon,btn)
 if(view==='tour'){
  const fragment=document.createElement('template')
  fragment.innerHTML=html
  modal.querySelector('.mapFooter').replaceWith(fragment.content.querySelector('.mapFooter'))
  modal.querySelectorAll('.pin').forEach((pin,i)=>{pin.classList.toggle('chosen',i===index);pin.setAttribute('aria-pressed',String(i===index))})
  return
 }
 panel('tour','海岛巡回赛',html)
}
function launchIsland(i){
 const route=tourKit.route(save)
 if(i>route.cleared||i<0||i>2)return
 if(i>route.boosts.length)return reward(i)
 mode='tourStart';stage=i;perks=route.boosts.slice(0,i)
 begin()
}
function mapHome(){
 audio.clear();sense?.stop();match=null;game.hidden=true;home.hidden=false;held={};paused=false
 tour()
}
function leaveIntro(){
 if(match?.intro){match.intro=0;$('intro').hidden=true;match.time=0}
}
function players(){
 const p=profiles[save.p]
 const stats=[['跑速',p.pace/10.8],['接球范围',p.reach/2.19],['高点拦截',p.high/3.25],['蓄力速度',.33/p.charge]]
 panel('players','选择出场球员',`<div class="row lineup">${profiles.map((q,i)=>btn('pick'+i,face(i)+q.name,active(i===save.p))).join('')}</div>
 <div class="dossier" style="--kit:${p.color}"><div id="model"><b>0${save.p+1}</b><span>${p.animal}　/　${p.role}</span></div>
 <div class="bio"><h3>${p.name}<small>${p.move}</small></h3>
 <div class="ratings">${stats.map(([k,v])=>`<div>${k}<i style="--value:${v*100}%"></i></div>`).join('')}</div>
 <p>${p.passive}</p>
 <div class="signature"><strong>${p.skill}</strong><small>${touch?'点必杀':'按 L'}</small><div>${p.effect}</div></div></div></div>`+startBtn('close','确认出场'))
 try{showAthlete($('model'),save.p)}catch(err){$('model').innerHTML=face(save.p);console.error(err)}
}
function assist(){if(sense?.active)return btn('controls','体感设置','selected');return btn('assist','辅助跑位　'+(save.assist?'开':'关'),active(save.assist))}
function help(){
 panel('help','玩法指南',`<div class="help"><div><b>移动与瞄准</b>　A / D 或 ← → 左右跑位。开启辅助时，准备回击后按方向键可瞄准边角，松开打中路。W / S 上网或退后。</div>
 <div><b>发球与回击</b>　空格 / J 平击，K 高吊。开启辅助后，来球时点按一次即可准备回击，长按可连续挥拍。迎球点按可触发完美击球。</div>
 <div><b>击球力度</b>　U 轻挡放短，按住 I 蓄力重击。先到位再蓄力，跑动和侧身救球会削弱力量。触屏可用同名按钮。</div>
 <div><b>救球与必杀</b>　Shift 冲刺。命中星标和完美击球加快蓄能。满能量后按 L，下一拍释放「${profiles[save.p].skill}」。</div>
 <div><b>抢分规则</b>　球在一侧弹两次即丢分。第 7 拍起逐步提速。按 Esc 暂停，快速开赛先得 5 分胜出。</div></div><div class="row">${assist()}${btn('close','知道了','yellow')}</div>`)
}
function stats(){
 panel('stats','我的战绩',`<div class="stack"><div class="note">Lv.${1+Math.floor(save.xp/100)}　${roster[save.p][0]}　·　${save.xp%100} / 100 XP</div>${['完成比赛','赢得比赛','最长回合','巡回赛冠军'].map((s,i)=>`<div class="spread">${s}<b>${[save.played,save.wins,save.best,save.cups][i]} ${['场','场','拍','次'][i]}</b></div>`).join('')}</div>${startBtn('close','返回')}`)
}
function pause(message=''){
 audio.clear()
 if(!match||match.state==='end')return
 paused=true;held={}
 panel('pause','比赛暂停',`<div class="stack">${message?'<div class="note">'+message+'</div>':''}${btn('controls',sense?.active?'切换体感模式':'体感网球')}<div class="note"><b>${courts[match.court][0]}　·　${diffs[match.diff]}　·　抢 ${match.goal} 分</b><br>${courts[match.court][2]}<br><b>${profiles[save.p].skill}　</b>${profiles[save.p].effect}${perks.length?'<br>已强化　'+perks.map(i=>boosts[i][0]).join(' · '):''}</div>
 <div class="row">${sense?.active?btn('manual','关闭体感'):assist()}${btn('sound',save.sound?'关闭音效':'开启音效')}${btn('help','玩法指南')}</div><div class="row">${btn('voice',save.voice===false?'喝彩语音 · 关':'喝彩语音 · 开')}${btn('crowd',save.crowd===false?'看台音效 · 关':'看台音效 · 开')}</div><div class="row">${btn('again','重新比赛')}${btn('home','返回主页')}</div></div>${startBtn('close','继续比赛')}`)
}
function close(){
 if(view==='controls'&&!sense?.active){
   sense?.stop()
   if(match)return pause()
 }
 if(match&&view==='help')return pause()
 modal.hidden=true;view='';paused=false
}
function action(a){
 if(!a)return
 if(a!=='sound'){audio.enable();sound()}
 if(a==='close')close()
 else if(a==='help')help()
 else if(a==='stats')stats()
 else if(a==='assist'){save.assist=!save.assist;refresh();view==='help'?help():pause()}
 else if(a==='sound'){
   save.sound=!save.sound;audio.clear();refresh();if(paused)pause()
   if(save.sound){audio.enable();sound(700)}
 }
 else if(a==='voice'||a==='crowd'){
   save[a]=save[a]===false;refresh();pause()
 }
 else if(a==='full'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{})}
 else if(a==='controls')sense?.render(touch?'motion':'camera')
 else if(['usemotion','usecamera','usepair'].includes(a))sense?.render(a.slice(3))
 else if(a==='manual'){sense?.stop();pause()}
 else if(a==='players')players()
 else if(a.startsWith('pick')){save.p=+a.slice(-1);refresh();players()}
 else if(a==='custom')custom()
 else if(/^(court|diff|goal|rival)/.test(a)){setting[a.slice(0,-1)]=a.startsWith('goal')?3+2*(+a.slice(-1)):+a.slice(-1);custom()}
 else if(a==='tour')tour()
 else if(a==='pause')pause()
 else if(a==='home'){audio.clear();sense?.stop();match=null;close();game.hidden=true;home.hidden=false;refresh()}
 else if(a==='chart')mapHome()
 else if(a==='skipIntro')leaveIntro()
 else if(/^island[0-2]$/.test(a))tour(Number(a.at(-1)))
 else if(a==='tourStart')launchIsland(selected)
 else if(a==='restartTour'){
   const r=tourKit.route(save)
   view='';r.cleared=0;r.boosts=[];refresh();mapHome()
 }
 else if(a==='next')launchIsland(stage+1)
 else if(a.startsWith('boost')){
   const choice=Number(a.at(-1)),route=tourKit.route(save)
   if(route.boosts.length!==pending-1||route.boosts.includes(choice))return
   route.boosts.push(choice);refresh();launchIsland(pending)
 }
 else if(a==='again')begin()
 else if(['quick','go'].includes(a)){mode=a;stage=0;perks=[];begin()}
}
document.addEventListener('click',e=>action(e.target.closest('button')?.dataset.act))


const mapping={Space:'flat',KeyJ:'flat',KeyU:'soft',KeyI:'heavy',KeyK:'lob',KeyL:'super',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyW:'up',ArrowUp:'up',KeyS:'back',ArrowDown:'back',ShiftLeft:'dash',ShiftRight:'dash'}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const touch=matchMedia('(pointer:coarse)').matches
function input(k){
 if(!match||paused||!modal.hidden)return
 if(match.intro){leaveIntro();return}
 const m=match,p=m.people[0]
 if(k==='super'&&p.energy<100){notify('能量未满',.55);return}
 held[k]=true
 if(m.state==='point'||m.state==='end')return
 if(k==='dash'&&p.cool<=0&&m.state==='play'){
  p.cool=profiles[p.id].cool;p.dash=.19;p.dashAge=0
  p.dir=direction()||Math.sign((m.ball.to===0?forecast(m,p,m.ball).x:0)-p.x)||1
  sound(290,.23,'triangle',.12,0,890)
 }
 if(['flat','super','lob','soft','heavy'].includes(k)){
  if(m.gesture&&m.state==='play')m.gesture=null
  if(k==='super'){
   p.armed=true
   if(m.state==='toss'&&!m.server)p.stroke.kind='super'
   hud(m)
  }
  m.buffer=p.armed?'super':k;m.pressed=clock
  if(k!=='heavy')m.charge=0
  if(m.state==='serve'&&!m.server)startServe(m,k)
 }
}
function direction(){return +!!held.right- +!!held.left}
addEventListener('pointerdown',()=>audio.enable(),{passive:true})
addEventListener('keydown',e=>{
 audio.enable()
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
 if(e.code==='Escape'){
  if(view&&!['result','reward'].includes(view))action('close')
  else if(match&&!view)pause()
  return
 }
 if(e.code==='Space'&&!view&&!match){e.preventDefault();action('quick');return}
 if(mapping[e.code]&&match&&!view){e.preventDefault();input(mapping[e.code])}
})
addEventListener('keyup',e=>delete held[mapping[e.code]])
addEventListener('blur',()=>{held={};if(match&&!view)pause();else audio.clear()})
$('touch').innerHTML=[['left','right','dash'],['super','lob','flat','soft','heavy']].map(arr=>'<div>'+arr.map(k=>`<button data-key="${k}" class="${k==='flat'?'yellow':''}">${({soft:'轻挡',heavy:'重击',dash:'冲刺',super:'必杀',lob:'高吊',flat:'击球'})[k]||icon(k)}</button>`).join('')+'</div>').join('')
for(let el of $('touch').querySelectorAll('button')){
 el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);el.classList.add('down');input(el.dataset.key)}
 el.onlostpointercapture=()=>{el.classList.remove('down');delete held[el.dataset.key]}
}
let sense=null
function gesture(shot){
 const m=match
 if(!m||paused||view||m.intro)return
 const p=m.people[0],serving=m.state==='serve'&&!m.server
 if(!serving&&(m.state!=='play'||m.ball.to!==0||m.gesture))return
 if(shot.kind==='super'&&p.energy<100){notify('能量未满',.44);return}
 const kind=p.energy===100&&(shot.power>=.88||p.armed)?'super':shot.kind
 m.gesture={...shot,kind};m.buffer=kind;m.pressed=clock
 if(serving)startServe(m,kind)
 else $('prompt').textContent='已挥拍'
}
if(typeof location!=='undefined'){
 sense=controls({panel,btn,game,onShot:gesture,
  lost:msg=>{if(match&&!view)pause(msg)},
  resume:go=>{
   if(!go)return !!match
   if(match)close()
   else action('quick')
  }})
 if(sense.initial)sense.render(sense.initial)
}
function notify(s,time){$('notify').textContent=s;notice=time}
function begin(){
 audio.clear();audio.enable();close();held={}
 const {court,diff,goal}=mode==='tourStart'?{court:stage,diff:stage,goal:5}:mode==='quick'?{court:0,diff:0,goal:5}:setting
 const ids=[save.p,mode==='go'?rivalId(court):tourKit.opponent(save.p,court)]
 game.hidden=false
 try{world??=createWorld(game);world.setup(court,ids)}catch(err){game.hidden=true;console.error(err);panel('error','无法加载球场','请在支持 WebGL 2 的浏览器中打开，检查硬件加速是否启用。');return}
 home.hidden=true
 const m=match={court,diff,goal,people:ids.map((id,j)=>({id,player:!j,energy:35,score:0})),server:0,best:0,shake:0}
 m.quest=mode==='tourStart'?tourKit.mission(stage):null
 if(m.quest?.shield)m.people[0].energy=100
 $('mission').hidden=!m.quest
 m.intro=m.quest?2.45:0
 $('intro').style.opacity=1
 $('intro').hidden=!m.intro
 $('intro').innerHTML=m.quest?tourKit.versus(m,courts,face):''
 const side=j=>`<div class="side ${j?'r':''}">${face(ids[j])}<div>${roster[ids[j]][0]}　<small style="color:#ffef72">${j?'CPU':'你'}</small><i class="bar" id="en${j}"></i>${j?'':'<small id="skill"></small>'}</div></div>`
 $('hud').innerHTML=side(0)+`<div class="score"><b id="s0">0</b><span>${courts[court][0]}<br>抢 ${goal} 分</span><b id="s1">0</b></div><div style="display:flex;align-items:center;gap:1em">${side(1)}${circle('pause','pause','暂停')}</div>`
 $('keys').innerHTML='<kbd>WASD</kbd> 跑位　<kbd>空格 / J</kbd> 平击　<kbd>U</kbd> 轻挡　<kbd>I</kbd> 蓄力　<kbd>K</kbd> 高吊　<kbd>L</kbd> 必杀　<kbd>Shift</kbd> 冲刺　<kbd>Esc</kbd> 暂停'
 serve(m);jingle([392,523,659,784]);react(m,'welcome',.48,1.04)
 world.render(m,clock,0)
}
function objectives(m){
 const q=m.quest
 if(!q)return
 const info=tourKit.stops[q.stage]
 $('mission').innerHTML=`<strong>${tourKit.status(q)}</strong>`+info.tasks.map((text,i)=>{
   const n=info.limits[i],v=Math.min(q.progress[i],n)
   return `<div class="${v===n?'done':''}"><span>${v===n?'★':'☆'} ${text}</span><b>${v}/${n}</b></div>`
 }).join('')+(q.flash?`<em>${q.flash}</em>`:'')
}
function hud(m){
 objectives(m)
 m.people.forEach((p,j)=>{
  if(!j)$('skill').textContent=profiles[p.id].skill+(p.armed?' · 已就绪':p.energy===100?' · '+(sense?.active?'重挥':touch?'按必杀':'按 L'): ' · '+p.energy+'%')
  $('s'+j).textContent=p.score
  $('en'+j).style.setProperty('--amount',p.energy+'%')
  $('en'+j).style.boxShadow=p.energy>=100?'0 0 .65em #ffda00':''
 })
}
function serve(m){
 m.cheer=null;m.state='serve';m.gesture=null;m.time=0;m.rally=0;m.pressed=-10;m.buffer=null;m.charge=0;m.readout=null;$('strength').hidden=false
 if(m.quest?.stage===1)m.quest.wind=(m.people[0].score+m.people[1].score)%2?-1:1
 m.people.forEach((p,j)=>Object.assign(p,{x:0,z:j?-7.5:7.5,v:0,vz:0,dash:0,dashAge:1,gait:null,armed:false,fetch:false,splitAt:-10,cool:0,run:0,hx:0,hz:0,stride:0,stroke:null,waiting:m.server===j,longReach:!j&&perks.includes(2)}))
 let j=m.server
 m.ball={x:j?.93:-.93,z:m.people[j].z+(j?.36:-.36),y:1.39}
 notify('',0);hud(m)
 $('prompt').textContent=j?'对手发球　准备接球':sense?.active?'挥拍发球 · 自动跑位':(touch?'点击「击球」发球':'按空格发球　·　长按自动回击')
}
function power(p,n){p.energy=Math.min(100,p.energy+Math.round(n*(p.player&&perks.includes(1)?1.4:1)))}
function shoot(m,j,kind,perfect){
 let p=m.people[j],r=m.people[1-j],b=m.ball,diff=m.diff
 const serving=m.state==='toss'
 const stroke=p.stroke
 const {lob,soft,full,special:superShot,factor,depth}=strikeProfile(stroke)
 if(!j)m.readout={label:stroke.label,amount:stroke.effort,until:clock+1.08}
 m.charge=0
 const bio=profiles[p.id],skill=bio.shot
 if(superShot){p.energy=0;p.armed=false}
 else power(p,perfect?30:serving?15:18)
 m.state='play';m.time=0;m.rally++;m.best=Math.max(m.best,m.rally);m.buffer=null
 let dir=m.gesture?.dir||direction()||(serving?p.stroke.dir:0),tx
 m.gesture=null
 if(j){
   const edge=superShot||m.rally>=10||Math.random()<[.52,.73,.92][diff]
   dir=edge?(Math.abs(r.x)>1.6&&Math.random()<.76?-Math.sign(r.x):Math.random()>.5?1:-1):0
   tx=dir?(superShot?4.24:3.02+Math.random()*1.46)*dir:(Math.random()*3-1.5)
 }else {
   if(!dir&&superShot)dir=r.x>0?-1:1
   tx=dir?(lob?4.12:3.55)*dir:clamp(-p.x*.28,-1.55,1.55)
 }
 let tz=(j?1:-1)*depth
 const rush=clamp((m.rally-6)*.045,0,.52)
 const speed=(1+rush)*(b.y>1.9&&!lob?1.08:1)*(j?[10.7,12.7,14.2][diff]:12.7)*(perfect&&!soft?1.085:1)*bio.power*factor
 let duration=Math.max(.46,Math.abs(b.z-tz)/speed)
 const cross=b.z/(b.z-tz)
 const required=(1.38-b.y*(1-cross)-.185*cross)/(4*cross*(1-cross))
 const apex=Math.max(required,superShot?skill.loft:lob?4.4:b.y>1.9?.49:soft?1.08:full?1.22:1.72)
 Object.assign(b,{sx:b.x,sy:b.y,sz:b.z,tx,tz,duration,apex,wind:(m.quest?.wind||0)*(lob?1.18:.65),kind,effort:stroke.effort,super:superShot,skillId:superShot?p.id:-1,spin:superShot?skill.spin:0,perfect,bounced:false,to:1-j,elapsed:0})
 if(m.quest){
   const q=m.quest,{charge,broken,complete}=tourKit.track(m,j,power)
   if(broken){
    world.burst(r.x,1.44,r.z,'#ff6bf2',32)
    jingle([1047,1568,2093])
   }
   if(broken||charge||complete>=0){
    q.flash=broken?(q.shield?'护盾破裂！':'护盾清除！'):complete>=0?'挑战完成 ★':'能量 +'+charge+'%'
    q.until=clock+.82
    if(complete>=0&&!broken)jingle([1047,1319,1568])
    if(charge)world.burst(p.x,.23,p.z,q.stage?'#82ffb2':'#ffcc25',16)
   }
 }
 p.stroke.kind=kind
 r.splitAt=clock-.043
 p.stroke.relativeX=(p.stroke.x-p.x)*(j?1:-1)
 p.stroke.relativeZ=(p.stroke.z-p.z)*(j?1:-1)
 m.freeze=superShot?.021:full?.014:perfect?.009:0
 if(!j){
   let mistake=(Math.random()-.5)*[1.38,.93,.61][diff]
   if(m.rally>6&&Math.random()<[.23,.14,.06][diff])mistake=(Math.random()>.5?1:-1)*2.6
   m.netTarget=depth<4.6?-(depth+1.7):-7.5
   const anticipated=forecast(m,{z:m.netTarget},b).x
   m.prediction=clamp(anticipated+(anticipated>0?-.97:1.08)+mistake,-5.6,5.6)
   m.reaction=[.39,.29,.21][diff]+Math.random()*.12+(superShot?.26:0)
 }
 world.burst(b.x,b.y,b.z,superShot?bio.accent:full?'#ff7a26':perfect?'#ffb521':'#90eaff',superShot?46:full?24:soft?5:12)
 m.shake=superShot?1:full?.58:perfect?.49:soft?.04:.19
 if(m.rally===7&&!superShot){notify('风暴回合 · 加速！',.67);jingle([659,784,988])}
 else if(superShot){notify(bio.name+' · '+bio.skill,.69);jingle(bio.notes);world.ripple?.(b,false)}
 else if(perfect&&!j){notify('完美击球！',.43)}
 audio.hit(m,j,stroke,b)
 if(superShot)react(m,'super',.98,1)
 else if(m.rally===7)react(m,'rally',.82,1.02)
 else if(perfect||stroke.save)react(m,stroke.save?'rescue':'nice',.69,.82)
 else if(full&&!serving)react(m,'power',.38,.6)
 else react(m,'hit',.115+.019*Math.min(m.rally,6),.42)
 hud(m);$('prompt').textContent=''
}
function point(m,j){
 m.state='point';m.time=0
 m.people[j].score++;power(m.people[1-j],11)
 if(m.quest?.stage===2)power(m.people[0],25)
 hud(m)
 const final=m.people[j].score>=m.goal
 if(final&&!j&&m.quest){
   m.finale=true
   for(const side of [-1,1])world.burst(side*5.1,2.45,3,tourKit.stops[m.court].tint,48)
 }
 audio.point(m,j,final)
 react(m,final?'final':'point',final?1.27:j?.72:1.05,final?1.32:1.11)
 notify(j?'对手得分':m.rally===1&&m.server===j?'发球得分！':'漂亮得分！',1.25)
 $('prompt').textContent=m.rally+' 拍回合'
 jingle(j?[392,330,262]:[523,659,784,1047])
 if(!j)world.burst(m.people[0].x,1,7,'#ffdb08',37)
}
function result(m,j){
 m.state='end'
 const win=!j
 const award=m.quest?tourKit.finish(tourKit.route(save),m.quest,win):null
 const more=win&&m.quest&&stage<2,cup=award?.cup
 const xp=(win?50:20)+Math.min(30,m.best)+(cup?100:0)+(award?.bonus||0)
 save.xp+=xp;save.best=Math.max(m.best,save.best);save.played++;if(win)save.wins++;if(cup)save.cups++
 refresh()
 if(award){
   const top=cup?'海岛总冠军！':win?courts[stage][0]+' · 通关！':'再挑战一次！'
   const next=more?'next':cup?'restartTour':'again'
   const text=more?'前往 '+courts[stage+1][0]:cup?'新巡回赛':'再战本关'
   if(win)jingle(cup?[523,659,784,1047,1319,1568]:[659,784,1047])
   panel('result',top,`<div class="stack"><div class="medalScore">${face(save.p)} <strong>${m.people[0].score} ∶ ${m.people[1].score}</strong> ${face(m.people[1].id)}</div>
    ${tourKit.summary(m.quest,award.earned,award.bonus)}
    <div class="note">最长回合 ${m.best} 拍　·　共 +${xp} XP</div>
    <div class="row">${btn('home','主页')}${btn('chart','海岛地图')}${btn(next,text,'yellow')}</div></div>`,false)
   return
 }
 panel('result',win?'比赛胜利！':'惜败，再战一场',`<div class="stack"><div class="row cards">${face(m.people[0].id)}<h2 style="margin:0;text-align:center;white-space:nowrap">${m.people[0].score} : ${m.people[1].score}</h2>${face(m.people[1].id)}</div><div class="note">${courts[m.court][0]}　·　最长回合 ${m.best} 拍　·　+${xp} XP</div><div class="row">${btn('home','返回主页')}${btn('again',win?'再来一局':'重新挑战','yellow')}</div></div>`,false)
}
function startServe(m,kind){
 const j=m.server,p=m.people[j],f=j?1:-1
 m.state='toss';m.time=0
 p.waiting=false;p.v=p.vz=p.run=p.dash=0;p.dashAge=1
 p.stroke={kind,at:clock+.58,serve:true,side:-1,x:p.x-.77*f,z:p.z+.79*f,y:profiles[p.id].serve,dir:direction()}
 p.stroke.swingPower=m.gesture?.power
 setStroke(p,p.stroke,kind,0)
 $('prompt').textContent=''
}
function doToss(m){
 const j=m.server,p=m.people[j],f=j?1:-1,a=p.stroke,b=m.ball
 const lift=clamp(m.time/.155,0,1)
 setStroke(p,a,a.kind,m.charge)
 swing(a,a.at-clock)
 const u=clamp((m.time-.155)/.425,0,1)
 b.x=p.x+f*(.93-.18*lift-1.52*u);b.z=p.z+f*(.36+.18*lift+.25*u)
 b.y=1.39+.74*lift*lift+(a.y-2.13)*u+4*.91*u*(1-u)
 if(u<1)return
 a.at=clock
 if(world.contact(p,b,clock))shoot(m,j,a.kind,false)
 else point(m,1-j)
}
function bounceVelocity(m,b){
 const pad=Math.abs(Math.abs(b.tx)-3.55)<.94&&Math.abs(b.tz)<6
 const skill=b.super?profiles[b.skillId].shot:null
 const boost=(skill?.rebound??1)*(pad?[1.23,1.06,1.56][m.court]:1)
 const curve=(b.spin||0)*Math.sign(b.tx)*Math.PI-4*(b.wind||0)
 return {pad,vx:(b.tx-b.sx+curve)/b.duration*.6*boost+(pad&&m.court===1?-Math.sign(b.tx)*11:0),
  vz:(b.tz-b.sz)/b.duration*.65*boost,vy:skill?skill.up:b.kind==='lob'?7.8:b.kind==='soft'?5.35:6.5}
}
// Predict the next swing plane along both pieces of the ball trajectory.
function forecast(m,p,b){
 const f=b.to?1:-1, z=p.z+.89*f, u=(z-b.sz)/(b.tz-b.sz)
 if(u<=1&&!b.bounced){
  return {z,x:pathX(b,u),
    y:b.sy*(1-u)+.185*u+4*b.apex*u*(1-u),lead:u*b.duration-b.elapsed}
 }
 const v=b.bounced?b:bounceVelocity(m,b),dt=(z-b.tz)/v.vz
 return {z,x:b.tx+dt*v.vx,y:.185+v.vy*dt-10.8*dt*dt,lead:dt-b.elapsed+(b.bounced?0:b.duration)}
}
function command(p){
 return (p.armed||held.super)&&p.energy>=100?'super':held.soft?'soft':held.heavy?'heavy':held.lob?'lob':held.flat?'flat':null
}
function assisted(){return save.assist||sense?.active}
function returnCommand(m,p){
 // A tap belongs to the incoming shot. shoot() and serve() clear the queue.
 const queued=m.buffer&&(assisted()||clock-m.pressed<.32)
 return m.gesture?.kind||(queued?m.buffer:command(p))
}
function tryReturn(m,b){
 const j=b.to,p=m.people[j],f=j?1:-1
 const target=forecast(m,p,b)
 let kind=j?null:returnCommand(m,p)
 if(target.lead>.445||target.lead<-.13)return
 if(!p.stroke||p.stroke.rally!==m.rally){
   const side=(target.x-p.x)*f>-.48?1:-1
   p.stroke={...target,side,kind,at:clock+Math.max(.006,target.lead),rally:m.rally,volley:Math.abs(p.z)<5.6}
   if(j)p.stroke.choice=p.energy>=100?'super':Math.random()<.18?'lob':m.diff&&m.rally%4===0?'heavy':'flat'
 }
 const a=p.stroke
 if(j)kind=a.choice
 const perfect=!j&&clock-m.pressed<.17
 const charge=j?clamp((.445-target.lead)/profiles[p.id].charge,0,1):m.charge
 // Constrain the *motion* to the athlete's reach, never veto a string contact.
 const reach=profiles[p.id].reach*(p.longReach?1.2:1)
 const extent=j?reach-[.47,.28,.1][m.diff]-(b.super?.32:0)-.36:reach+(p.dashAge<.38?.58:.13)
 const limitX=x=>p.x+clamp(x-p.x,-extent,extent)
 a.swingPower=j?undefined:m.gesture?.power
 a.readyOnly=!kind
 if(target.lead>.012){
   Object.assign(a,target,{at:clock+target.lead,x:limitX(target.x)})
   if(target.lead>.305)a.side=(target.x-p.x)*f>-.48?1:-1
   setStroke(p,a,kind||'flat',charge,perfect)
   if(kind)swing(a,target.lead)
   return
 }
 if(target.lead>0||!kind||target.lead<-.05)return
 if(b.y>profiles[p.id].high||f*(b.z-p.z)<.36)return
 // Evaluate the same bones as the renderer at the contact substep.
 if(!a.attempted){
   Object.assign(a,{at:clock,x:limitX(b.x),y:b.y,z:b.z,kind})
   setStroke(p,a,kind,charge,perfect)
   a.attempted=true
 }
 if(!world.contact(p,b,clock))return
 shoot(m,j,a.kind,perfect)
}
function runStep(q,dt,desiredX,desiredZ){
 const dx=q.x,dz=q.z
 const accel=q.dash>0?192:profiles[q.id].agility*(q.player?1:.81)
 const rate=accel*dt
 q.v+=clamp(desiredX-q.v,-rate,rate)
 q.vz+=clamp(desiredZ-q.vz,-rate,rate)
 q.x=clamp(q.x+q.v*dt,-6,6)
 q.z=q.player?clamp(q.z+q.vz*dt,2,8.6):clamp(q.z+q.vz*dt,-7.5,-3.6)
 const x=q.x-dx,z=q.z-dz,d=Math.hypot(x,z)
 const fade=1-Math.exp(-dt*21)
 const speed=d/dt
 q.run+=(clamp(speed/5.25,0,1)-q.run)*fade
 const plant=Math.floor(q.stride/Math.PI)
 q.stride+=Math.min(d*3.38,dt*22)*profiles[q.id].cadence
 if(plant!==Math.floor(q.stride/Math.PI)&&speed>2.65){
   const skid=q.dashAge<.32 || q.v*desiredX<0
   audio.play(skid?'skid':'shoe',(skid?.19:.108)*(q.player?1:.59),q.x*.086,plant%2?1.1:.93)
   if(skid)world.skid?.(q.x,q.z,q.hx,q.hz)
 }
 if(speed>.2){
   q.hx+=(x/d-q.hx)*fade
   q.hz+=(z/d-q.hz)*fade
 }
 footwork(q,dt,x/dt,z/dt)
 q.dash-=dt;q.cool-=dt;q.dashAge+=dt
 if(q.stroke&&clock-q.stroke.at>.624)q.stroke=null
}
function move(m,dt){
 let [p,c]=m.people,b=m.ball,active=m.state==='play',inbound=active&&b.to===0
 const boost=perks.includes(0)?1.15:1
 let dir=direction(),vx=dir*boost*profiles[p.id].pace
 const intercept=inbound?forecast(m,p,b):null
 const tracking=active&&assisted()&&(!dir||inbound&&(returnCommand(m,p)||intercept.lead<.32))
 if(tracking){
   // Aim independently of the feet. Select the inside stance and plan for
   // the bounce, including side spin and court boosts.
   const offset=inbound&&intercept.x<-.38?(p.id===2?1.23:1.12):-1.32
   const x=inbound?clamp(intercept.x+offset,-5.85,5.85):0
   const bio=profiles[p.id],limit=bio.pace*boost
   const base=(5.98+bio.assist)*boost
   const gap=x-p.x
   const need=inbound?Math.abs(gap)/Math.max(.06,intercept.lead-.18):0
   const pace=inbound?Math.min(limit,Math.max(base,need)):limit*.72
   vx=clamp(gap*12,-pace,pace)
 }else if(inbound&&intercept.lead<.17&&Math.abs(intercept.x-p.x)<1.38&&dir&&command(p))vx*=.12
 if(p.dash>0){
   vx=(p.dash>.08?15:9)*p.dir
   if(intercept&&Math.abs(intercept.x-p.x)<.9&&intercept.lead<.2)vx*=.22
 }
 const follow=p.stroke&&clock-p.stroke.at>=0&&clock-p.stroke.at<.21
 if(follow&&!dir)vx*=.09
 if(inbound&&held.heavy&&p.dash<=0&&intercept.lead<.41&&(!tracking||Math.abs(intercept.x-p.x)<1.5))vx*=1-.31*m.charge
 const aim=active&&b.to===1?m.prediction:0
 const speed=([4.92,6.36,8.3][m.diff]+profiles[c.id].assist)*(b.to===1?1:.76)*(m.quest?.shield?1.14:1)
 const cv=(c.stroke&&clock-c.stroke.at>=0&&clock-c.stroke.at<.19)||m.time<m.reaction&&b.to===1?0:clamp((aim-c.x)*11,-speed,speed)
 let vz=m.state==='serve'?0:((+!!held.back)-(+!!held.up))*6
 if(held.up||held.back)p.fetch=false
 else if((save.assist||touch||sense?.active)&&active){
   if(inbound&&(b.skillId===2||b.kind==='soft')&&p.z>5.8)p.fetch=true
   if(p.fetch){
     const goal=inbound&&(b.skillId===2||b.kind==='soft')?b.tz+1.7:7.5
     vz=clamp((goal-p.z)*11,-6,6)
     if(goal===7.5&&p.z>7.47)p.fetch=false
   }
 }
 runStep(p,dt,vx,vz)
 const cz=active&&b.to===1?m.time<m.reaction?c.z:m.netTarget??-7.5:-7.5
 runStep(c,dt,cv,clamp((cz-c.z)*12,-5.7,5.7))
}
function step(dt){
 let m=match,b=m.ball
 if(m.intro>0){
   if(m.intro<=dt)leaveIntro()
   else m.intro-=dt
   return
 }
 if(m.quest?.flash&&clock>=m.quest.until){m.quest.flash='';objectives(m)}
 if(m.freeze>0){m.freeze-=dt;return}
 clock+=dt;m.time+=dt;m.shake=Math.max(0,m.shake-dt*3.9)
 if((notice-=dt)<=0&&$('notify').textContent)notify('',0)
 if(m.state==='point'){
  m.people.forEach(p=>runStep(p,dt,0,0))
  if(m.time>(m.finale?1.68:1.35)){
   const j=m.people.findIndex(q=>q.score>=m.goal)
   if(j!==-1)return result(m,j)
   m.server=1-m.server;serve(m)
  }
  return
 }
 if((m.state==='toss'&&!m.server&&m.people[0].stroke.kind==='heavy')||(m.state==='play'&&b.to===0)){
  if(held.heavy&&!m.people[0].armed)m.charge=Math.min(1,m.charge+dt/profiles[m.people[0].id].charge)
  else if(m.buffer!=='heavy'||clock-m.pressed>.32)m.charge=0
 }
 if(m.state==='toss')return doToss(m)
 move(m,dt)
 if(m.state==='serve'){
  const f=m.server?1:-1
  b.x=m.people[m.server].x+.93*f;b.z=m.people[m.server].z+.36*f;b.y=1.39
  if(m.server&&m.time>.82)startServe(m,'flat')
  else if(!m.server&&m.time>.65&&command(m.people[0]))startServe(m,command(m.people[0]))
  return
 }
 b.elapsed+=dt
 const u=Math.min(b.elapsed/b.duration,1)
 if(!b.bounced){
  b.x=pathX(b,u);b.z=b.sz+(b.tz-b.sz)*u
  b.y=b.sy*(1-u)+.185*u+4*b.apex*u*(1-u)
  if(u>=1){
   b.bounced=true;b.elapsed=0
   Object.assign(b,bounceVelocity(m,b))
   audio.bounce(b,m.court)
   if(b.super)world.ripple?.(b,true)
   if(b.pad){
    power(m.people[1-b.to],m.court===0?26:16)
    world.burst(b.x,.26,b.z,['#fff03b','#8dff52','#ff4eca'][m.court],19)
    if(b.to===1&&!b.super)notify(['星能 +26','弧线球！','极速弹射！'][m.court],.41)
    hud(m);react(m,'star',.48,.67)
   }

  }
 }else{
   b.x+=b.vx*dt;b.z+=b.vz*dt
   b.y=.185+b.vy*b.elapsed-10.8*b.elapsed*b.elapsed
   if(b.y<=.185)audio.bounce(b,m.court,true)
   if(b.y<=.185||Math.abs(b.z)>11.4)return point(m,1-b.to)
 }
 tryReturn(m,b)
 if(m.state==='play'&&b.to===0){
   let tip=(m.buffer&&assisted()&&!command(m.people[0]))?'已准备回击':(!command(m.people[0])&&m.rally<=3)?(touch?'长按击球':'长按空格回击'):''
   if(!tip&&m.rally>=3&&m.rally<7)tip=touch?'按方向键打向星标':'击球时按 ← / → 瞄准星标'
   if(m.people[0].energy>=100)tip=profiles[m.people[0].id].skill+(m.people[0].armed?' · 下一拍释放':touch?' · 点必杀':' · 按 L')
   if(sense?.active)tip=m.gesture?'已挥拍':m.people[0].energy===100?'大力挥拍 · 释放必杀':'现在挥拍！'
   if($('prompt').textContent!==tip)$('prompt').textContent=tip
 }
}
const dashBtn=document.querySelector('[data-key=dash]'),superBtn=document.querySelector('[data-key=super]')
function drawStrength(m){
 const meter=$('strength'),p=m.people[0],read=m.readout
 const returning=m.state==='play'&&m.ball.to===0,toss=m.state==='toss'&&!m.server
 const kind=toss?p.stroke.kind:returning?returnCommand(m,p):null
 let label='击球力度',amount=0
 if(kind==='heavy'&&!m.gesture){
   amount=m.charge
   label=amount>=1?'蓄力完成':'蓄力中'
 }else if(kind){
   const stroke=p.stroke
   const prepared=stroke&&(toss||stroke.rally===m.rally)&&!stroke.readyOnly
   amount=prepared?stroke.effort:setStroke(p,{x:p.x,y:1,side:-1,serve:toss,swingPower:m.gesture?.power},kind,0).effort
   label={flat:'平击准备',soft:'轻挡准备',heavy:'重击准备',lob:'高吊准备',super:'必杀准备'}[kind]
 }else if(read&&clock<read.until){
   label=read.label;amount=read.amount
 }
 const pct=clamp(Math.round(100*amount),0,100)
 if(m.meterText===label&&m.meterValue===pct)return
 m.meterValue=pct;m.meterText=label
 meter.querySelector('span').textContent=label
 meter.querySelector('b').textContent=pct+'%'
 meter.setAttribute('aria-valuenow',pct)
 meter.style.setProperty('--strength',pct+'%')
 meter.classList.toggle('max',pct>=83)
}
let last=0
function frame(time){
 if(match)sense?.update(match,paused,time)
 let dt=Math.min(.085,(time-last)/1000);last=time
 if(match&&!paused&&match.state!=='end'){
  if(sense?.active&&match.state==='play'&&match.ball.to===0)dt*=.79
  for(let left=dt;left>0&&match.state!=='end';left-=1/120)step(Math.min(left,1/120))
  const me=match.people[0]
  if(match.intro)$('intro').style.opacity=Math.min(1,match.intro/.44)
  drawStrength(match)
  dashBtn.classList.toggle('cooling',me.cool>0)
  superBtn.classList.toggle('ready',me.energy===100)
  $('keys').children[6].classList.toggle('cooling',me.cool>0)
  $('keys').children[5].classList.toggle('ready',me.energy===100)
  world.render(match,clock,dt)
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
