import {createWorld} from './world.js'
const $=id=>document.getElementById(id),home=$('home'),modal=$('modal'),game=$('game')
const paths={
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
const roster=[['阿焰','#ff8127','#175cec','强力扣杀'],['米露','#fff5ea','#f13e71','疾速跑位'],['竹丸','#fafafa','#009d80','超长球拍']]
const courts=[['晴浪湾','星能加倍','瞄准金星，落地加速并额外蓄能。'],['翠叶岛','香蕉弧线','命中绿星，球会在弹起后横向拐弯。'],['霓虹港','弹射机关','落在粉星上会极速弹射，抢在落地前拦截！']]
const diffs=['休闲','进阶','大师']
const face=i=>{let [,fur,band]=roster[i]
return `<svg viewBox="0 0 80 72" class="face"><g stroke="#112956" stroke-width="2.6" stroke-linejoin="round" fill="${fur}">
${i==1?'<ellipse cx="25" cy="22" rx="9" ry="21"/><ellipse cx="55" cy="22" rx="9" ry="21"/><path stroke="#ffafbc" stroke-width="6" d="M25 9V24M55 9V24"/>':i==2?'<circle cx="17" cy="20" r="12" fill="#112956"/><circle cx="63" cy="20" r="12" fill="#112956"/>':'<path d="M11 39L6 7Q23 8 33 26M69 39L74 7Q57 8 47 26"/><path fill="#753821" stroke="none" d="M14 31L12 15L26 26M66 31L68 15L54 26"/>'}
<ellipse cx="40" cy="42" rx="31" ry="25"/>
<path fill="${band}" d="M10 34L13 25Q40 15 67 25L70 34Q40 26 10 34Z"/>
<path fill="white" stroke="none" d="M11 45Q20 44 40 51Q60 44 69 45Q66 65 40 65Q14 65 11 45"/>
<g fill="#162444"><ellipse cx="26" cy="43" rx="${i==2?8:3}" ry="6"/><ellipse cx="54" cy="43" rx="${i==2?8:3}" ry="6"/><path d="M37 48H43L40 51Z"/><path d="M34 54Q40 60 46 54" fill="none"/></g><path stroke="white" d="M24 41H26M52 41H54"/></g></svg>`}
let save={xp:0,wins:0,played:0,best:0,cups:0,p:0,sound:true,assist:true}
try{Object.assign(save,JSON.parse(localStorage.smashIsland))}catch{}
let ac
function sound(f=510,d=.11,type='sine',vol=.085,delay=0,end=f*1.15){
 if(!save.sound||!window.AudioContext)return
 ac??=new AudioContext()
 if(ac.state=='suspended')ac.resume()
 let s=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime+delay
 s.type=type;s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(end,t+d)
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(vol,t+.008)
 v.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(v).connect(ac.destination);s.start(t);s.stop(t+d+.01)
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
$('wardrobe').innerHTML=btn('players',icon('shirt')+'切换球员','glass')
const boosts=[['闪电步','移动速度提高 15%'],['能量核','充能速度提高 40%'],['引力拍','接球范围增加 20%']]
let perks=[]
function reward(){
 panel('reward','选择一项强化',`<div class="stack"><div class="note">下一站 · ${courts[stage+1][0]}　｜　强化效果一直持续到决赛</div>${boosts.map(([title,note],i)=>perks.includes(i)?'':btn('boost'+i,title+'　<small>'+note+'</small>')).join('')}</div>`,false)
}
let view='',mode='',stage=0,setting={court:0,diff:0,goal:5},world,match=null,paused=false,notice=0,held={},clock=0
const active=b=>b?'selected':''
const startBtn=(a,t)=>btn(a,icon('play')+t,'yellow start')
const group=(label,k,list,value)=>`<div class="spread">${label}</div><div class="row">${list.map((x,i)=>btn(k+i,x,active(value===i))).join('')}</div>`
function panel(id,title,html,close=true){
 view=id;modal.hidden=false
 modal.innerHTML=`<section class="panel">${close?circle('close','close','关闭'):''}<h2>${title}</h2>${html}</section>`
}
function custom(){
 panel('custom','自由对战',`<div class="stack">${group('选择球场','court',courts.map(c=>c[0]),setting.court)}
 <div class="note"><b>${courts[setting.court][1]}　</b>${courts[setting.court][2]}</div>
 ${group('对手难度','diff',diffs,setting.diff)}${group('胜利条件','goal',['抢 3 分','抢 5 分','抢 7 分'],(setting.goal-3)/2)}</div>${startBtn('go','开始比赛')}`)
}
function tour(){
 panel('tour','海岛巡回赛',`<div class="stack"><div class="note">连续挑战三座岛屿，赢下决赛夺取海岛金杯！<br>每站抢 5 分，过关可选强化，落败可原地重试。</div>${courts.map(([n,s],i)=>`<div class="spread"><b>0${i+1}　${n}</b><small>${s}　·　${diffs[i]}</small></div>`).join('')}</div>${startBtn('tourStart','出发')}`)
}
function players(){
 panel('players','切换球员','<div class="row cards">'+roster.map(([name,,,trait],i)=>btn('pick'+i,face(i)+name+'<small>'+trait+'</small>',active(save.p===i))).join('')+'</div>'+startBtn('close','确认出场'))
}
function assist(){return btn('assist','辅助跑位　'+(save.assist?'开':'关'),active(save.assist))}
function help(){
 panel('help','玩法指南',`<div class="help"><div><b>移动与瞄准</b>　A / D 或 ← → 左右跑位。挥拍时按方向键打向边角，松开打中路。W / S 上网或退后。</div>
 <div><b>发球与回击</b>　空格 / J 平击，K 高吊。长按可自动挥拍，球靠近时点按可触发完美击球。手机用屏幕按键。</div>
 <div><b>救球与必杀</b>　Shift 冲刺，约 2 秒恢复。命中星标和完美击球加快蓄能，能量满时按 L 释放旋风球。</div>
 <div><b>抢分规则</b>　球在一侧弹两次即丢分。第 7 拍起逐步提速。按 Esc 暂停，快速开赛先得 5 分胜出。</div></div><div class="row">${assist()}${btn('close','知道了','yellow')}</div>`)
}
function stats(){
 panel('stats','我的战绩',`<div class="stack"><div class="note">Lv.${1+Math.floor(save.xp/100)}　${roster[save.p][0]}　·　${save.xp%100} / 100 XP</div>${['完成比赛','赢得比赛','最长回合','巡回赛冠军'].map((s,i)=>`<div class="spread">${s}<b>${[save.played,save.wins,save.best,save.cups][i]} ${['场','场','拍','次'][i]}</b></div>`).join('')}</div>${startBtn('close','返回')}`)
}
function pause(){
 if(!match||match.state==='end')return
 paused=true;held={}
 panel('pause','比赛暂停',`<div class="stack"><div class="note"><b>${courts[match.court][0]}　·　${diffs[match.diff]}　·　抢 ${match.goal} 分</b><br>${courts[match.court][2]}${perks.length?'<br>已强化　'+perks.map(i=>boosts[i][0]).join(' · '):''}</div>
 <div class="row">${assist()}${btn('sound',save.sound?'关闭音效':'开启音效')}${btn('help','玩法指南')}</div><div class="row">${btn('again','重新比赛')}${btn('home','返回主页')}</div></div>${startBtn('close','继续比赛')}`)
}
function close(){
 if(match&&view==='help')return pause()
 modal.hidden=true;view='';paused=false
}
function action(a){
 if(!a)return
 sound()
 if(a==='close')close()
 else if(a==='help')help()
 else if(a==='stats')stats()
 else if(a==='assist'){save.assist=!save.assist;refresh();view==='help'?help():pause()}
 else if(a==='sound'){save.sound=!save.sound;refresh();if(paused)pause();sound(700)}
 else if(a==='full'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{})}
 else if(a==='players')players()
 else if(a.startsWith('pick')){save.p=+a.slice(-1);refresh();players()}
 else if(a==='custom')custom()
 else if(/^(court|diff|goal)/.test(a)){setting[a.slice(0,-1)]=a.startsWith('goal')?3+2*(+a.slice(-1)):+a.slice(-1);custom()}
 else if(a==='tour')tour()
 else if(a==='pause')pause()
 else if(a==='home'){match=null;close();game.hidden=true;home.hidden=false;refresh()}
 else if(a==='next')reward()
 else if(a.startsWith('boost')){perks.push(+a.slice(-1));stage++;begin()}
 else if(a==='again')begin()
 else if(['quick','tourStart','go'].includes(a)){mode=a;stage=0;perks=[];begin()}
}
document.addEventListener('click',e=>action(e.target.closest('button')?.dataset.act))


const mapping={Space:'flat',KeyJ:'flat',KeyK:'lob',KeyL:'super',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyW:'up',ArrowUp:'up',KeyS:'back',ArrowDown:'back',ShiftLeft:'dash',ShiftRight:'dash'}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const touch=matchMedia('(pointer:coarse)').matches
function input(k){
 if(!match||paused||!modal.hidden)return
 const m=match,p=m.people[0]
 held[k]=true
 if(m.state==='point'||m.state==='end')return
 if(k==='dash'&&p.cool<=0&&m.state==='play'){
  p.cool=2;p.dash=.19;p.dashAge=0
  p.dir=direction()||Math.sign((m.ball.to===0?forecast(m,p,m.ball).x:0)-p.x)||1
  sound(290,.23,'triangle',.12,0,890)
 }
 if(['flat','super','lob'].includes(k)){
  if(k==='super'&&p.energy<100){notify('能量未满',.55);return}
  m.buffer=k;m.pressed=clock
  if(m.state==='serve'&&!m.server)startServe(m,k)
 }
}
function direction(){return +!!held.right- +!!held.left}
addEventListener('keydown',e=>{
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
addEventListener('blur',()=>{held={};if(match&&!view)pause()})
$('touch').innerHTML=[['left','right','dash'],['super','lob','flat']].map(arr=>'<div>'+arr.map(k=>`<button data-key="${k}" class="${k==='flat'?'yellow':''}">${({dash:'冲刺',super:'必杀',lob:'高吊',flat:'击球'})[k]||icon(k)}</button>`).join('')+'</div>').join('')
for(let el of $('touch').querySelectorAll('button')){
 el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);el.classList.add('down');input(el.dataset.key)}
 el.onlostpointercapture=()=>{el.classList.remove('down');delete held[el.dataset.key]}
}
function notify(s,time){$('notify').textContent=s;notice=time}
function begin(){
 close();held={}
 const {court,diff,goal}=mode==='tourStart'?{court:stage,diff:stage,goal:5}:mode==='quick'?{court:0,diff:0,goal:5}:setting
 const ids=[save.p,(save.p+1+court%2)%3]
 game.hidden=false
 try{world??=createWorld(game);world.setup(court,ids)}catch(err){game.hidden=true;console.error(err);panel('error','无法加载球场','请在支持 WebGL 2 的浏览器中打开，检查硬件加速是否启用。');return}
 home.hidden=true
 const m=match={court,diff,goal,people:ids.map((id,j)=>({id,player:!j,energy:0,score:0})),server:0,best:0,shake:0}
 const side=j=>`<div class="side ${j?'r':''}">${face(ids[j])}<div>${roster[ids[j]][0]}　<small style="color:#ffef72">${j?'CPU':'你'}</small><i class="bar" id="en${j}"></i></div></div>`
 $('hud').innerHTML=side(0)+`<div class="score"><b id="s0">0</b><span>${courts[court][0]}<br>抢 ${goal} 分</span><b id="s1">0</b></div><div style="display:flex;align-items:center;gap:1em">${side(1)}${circle('pause','pause','暂停')}</div>`
 $('keys').innerHTML='<kbd>WASD</kbd> 跑位　<kbd>空格 / J</kbd> 击球　<kbd>K</kbd> 高吊　<kbd>L</kbd> 必杀　<kbd>Shift</kbd> 冲刺　<kbd>Esc</kbd> 暂停'
 serve(m);jingle([392,523,659,784])
 world.render(m,clock,0)
}
function hud(m){
 m.people.forEach((p,j)=>{
  $('s'+j).textContent=p.score
  $('en'+j).style.setProperty('--amount',p.energy+'%')
  $('en'+j).style.boxShadow=p.energy>=100?'0 0 .65em #ffda00':''
 })
}
function serve(m){
 m.state='serve';m.time=0;m.rally=0;m.pressed=-10;m.buffer=null
 m.people.forEach((p,j)=>Object.assign(p,{x:0,z:j?-7.5:7.5,v:0,vz:0,dash:0,dashAge:1,cool:0,run:0,hx:0,hz:0,stride:0,stroke:null,waiting:m.server===j,longReach:!j&&perks.includes(2)}))
 let j=m.server
 m.ball={x:j?.93:-.93,z:m.people[j].z+(j?.36:-.36),y:1.39}
 notify('',0);hud(m)
 $('prompt').textContent=j?'对手发球　准备接球':(touch?'点击「击球」发球':'按空格发球　·　长按自动回击')
}
function power(p,n){p.energy=Math.min(100,p.energy+Math.round(n*(p.player&&perks.includes(1)?1.4:1)))}
function shoot(m,j,kind,perfect){
 let p=m.people[j],r=m.people[1-j],b=m.ball,diff=m.diff
 const serving=m.state==='toss',lob=kind==='lob',superShot=kind==='super'&&p.energy>=100
 if(superShot)p.energy=0
 else power(p,perfect?28:serving?8:13)
 m.state='play';m.time=0;m.rally++;m.best=Math.max(m.best,m.rally);m.buffer=null
 let dir=direction()||(serving?p.stroke.dir:0),tx
 if(j){
   const edge=superShot||m.rally>=10||Math.random()<[.52,.73,.92][diff]
   dir=edge?(Math.abs(r.x)>1.6&&Math.random()<.76?-Math.sign(r.x):Math.random()>.5?1:-1):0
   tx=dir?(superShot?4.24:3.02+Math.random()*1.46)*dir:(Math.random()*3-1.5)
 }else {
   if(!dir&&superShot)dir=r.x>0?-1:1
   tx=dir?(lob?4.12:3.55)*dir:clamp(-p.x*.28,-1.55,1.55)
 }
 let tz=(j?1:-1)*(lob?6.85:5.35)
 const rush=clamp((m.rally-6)*.045,0,.52)
 const speed=(1+rush)*(b.y>1.9&&!lob?1.08:1)*(j?[10.7,12.7,14.2][diff]:12.7)*(perfect?1.16:1)*(p.id===0?1.07:1)*(superShot?1.58:lob?.82:1)
 let duration=Math.max(.46,Math.abs(b.z-tz)/speed)
 const cross=b.z/(b.z-tz)
 const required=(1.38-b.y*(1-cross)-.185*cross)/(4*cross*(1-cross))
 const apex=Math.max(required,lob?4.4:b.y>1.9?.49:superShot?1.32:1.72)
 Object.assign(b,{sx:b.x,sy:b.y,sz:b.z,tx,tz,duration,apex,kind,super:superShot,perfect,bounced:false,to:1-j,elapsed:0})
 p.stroke.kind=kind
 p.stroke.relativeX=(b.x-p.x)*(j?1:-1)
 p.stroke.relativeZ=(b.z-p.z)*(j?1:-1)
 m.freeze=superShot?.062:perfect?.043:.026
 if(!j){
   let mistake=(Math.random()-.5)*[1.38,.93,.61][diff]
   if(m.rally>6&&Math.random()<[.23,.14,.06][diff])mistake=(Math.random()>.5?1:-1)*2.6
   const anticipated=forecast(m,r,b).x
   m.prediction=clamp(anticipated+(anticipated>1.5?-.58:.68)+mistake,-5.6,5.6)
   m.reaction=[.39,.29,.21][diff]+Math.random()*.12+(superShot?.26:0)
 }
 world.burst(b.x,b.y,b.z,superShot?'#ff408c':perfect?'#ffb521':'#90eaff',superShot?46:12)
 m.shake=superShot?1:perfect?.66:.21
 if(m.rally===7&&!superShot){notify('风暴回合 · 加速！',.67);jingle([659,784,988])}
 else if(superShot){notify(j?'对手必杀！':'旋风必杀！',.57);jingle([392,587,784,1175])}
 else if(perfect&&!j){notify('完美击球！',.43);sound(1270,.18)}
 sound(superShot?440:246,.16,'triangle',.33,0,74)
 sound(880,.064,'sine',.063,0,370)
 hud(m);$('prompt').textContent=''
}
function point(m,j){
 m.state='point';m.time=0
 m.people[j].score++;power(m.people[1-j],11);hud(m)
 notify(j?'对手得分':'漂亮得分！',1.25)
 $('prompt').textContent=m.rally+' 拍回合'
 jingle(j?[392,330,262]:[523,659,784,1047])
 if(!j)world.burst(m.people[0].x,1,7,'#ffdb08',37)
}
function result(m,j){
 m.state='end'
 let win=!j,more=win&&mode==='tourStart'&&stage<2,cup=win&&mode==='tourStart'&&stage===2
 const xp=(win?50:20)+Math.min(30,m.best)+ (cup?100:0)
 save.xp+=xp;save.best=Math.max(m.best,save.best);save.played++;if(win)save.wins++;if(cup)save.cups++
 refresh()
 panel('result',cup?'海岛总冠军！':win?'比赛胜利！':'惜败，再战一场',`<div class="stack"><div class="row cards">${face(m.people[0].id)}<h2 style="margin:0;text-align:center;white-space:nowrap">${m.people[0].score} : ${m.people[1].score}</h2>${face(m.people[1].id)}</div><div class="note">${courts[m.court][0]}　·　最长回合 ${m.best} 拍　·　+${xp} XP</div><div class="row">${btn('home','返回主页')}${btn(more?'next':cup?'tourStart':'again',more?'下一站 · '+courts[stage+1][0]:cup?'新巡回赛':win?'再来一局':'重新挑战','yellow')}</div></div>`,false)
}
function startServe(m,kind){
 const j=m.server,p=m.people[j],f=j?1:-1
 m.state='toss';m.time=0
 p.waiting=false;p.v=p.vz=p.run=p.dash=0;p.dashAge=1
 p.stroke={kind,at:clock+.58,serve:true,side:-1,x:p.x-.66*f,z:p.z+.79*f,y:2.74,dir:direction()}
 $('prompt').textContent=''
}
function doToss(m){
 const j=m.server,p=m.people[j],f=j?1:-1,a=p.stroke,b=m.ball
 const u=clamp(m.time/.58,0,1)
 b.x=p.x+f*(.93-1.59*u);b.z=p.z+f*(.36+.43*u)
 b.y=1.39+(a.y-1.39)*u+4*1.12*u*(1-u)
 if(u<1)return
 a.at=clock
 if(world.contact(p,b,clock))shoot(m,j,a.kind,false)
 else point(m,1-j)
}
function bounceVelocity(m,b){
 const pad=Math.abs(Math.abs(b.tx)-3.55)<.94&&Math.abs(b.tz)<6
 const boost=pad?[1.23,1.06,1.56][m.court]:1
 const curve=b.super?Math.sign(b.tx)*1.75*Math.PI:0
 return {pad,vx:(b.tx-b.sx+curve)/b.duration*.6*boost+(pad&&m.court===1?-Math.sign(b.tx)*11:0),
  vz:(b.tz-b.sz)/b.duration*.65*boost,vy:b.kind==='lob'?7.8:6.5}
}
// Predict the next swing plane along both pieces of the ball trajectory.
function forecast(m,p,b){
 const f=b.to?1:-1, z=p.z+.89*f, u=(z-b.sz)/(b.tz-b.sz)
 if(u<=1&&!b.bounced){
  return {z,x:b.sx+(b.tx-b.sx)*u+(b.super?-Math.sign(b.tx)*1.75*Math.sin(Math.PI*u):0),
    y:b.sy*(1-u)+.185*u+4*b.apex*u*(1-u),lead:u*b.duration-b.elapsed}
 }
 const v=b.bounced?b:bounceVelocity(m,b),dt=(z-b.tz)/v.vz
 return {z,x:b.tx+dt*v.vx,y:.185+v.vy*dt-10.8*dt*dt,lead:dt-b.elapsed+(b.bounced?0:b.duration)}
}
function tryReturn(m,b){
 const j=b.to,p=m.people[j],f=j?1:-1
 const target=forecast(m,p,b)
 let kind=clock-m.pressed<.32?m.buffer:null
 kind||=held.super&&p.energy>=100?'super':held.lob?'lob':held.flat?'flat':null
 if(j)kind='flat'
 if(target.lead>.32||target.lead<-.13)return
 if(!p.stroke||p.stroke.rally!==m.rally){
   const side=(target.x-p.x)*f>.08?1:-1
   p.stroke={...target,side,kind,at:clock+Math.max(.006,target.lead),rally:m.rally}
 }
 const a=p.stroke
 a.readyOnly=!kind
 if(target.lead>.012){
   Object.assign(a,target,{at:clock+target.lead})
   if(Math.abs(target.x-p.x)>.22)a.side=Math.sign((target.x-p.x)*f)
   return
 }
 if(target.lead>0||!kind)return
 let reach=(p.id===2?2.15:1.82)+(p.dashAge<.34?.65:0)
 if(p.longReach)reach*=1.2
 if(j)reach-=[.47,.28,.1][m.diff]+(b.super?.32:0)
 if(b.y>2.68||Math.abs(b.x-p.x)>reach||f*(b.z-p.z)<.36)return
 // Evaluate the same bones as the renderer at the contact substep.
 Object.assign(a,{at:clock,x:b.x,y:b.y,z:b.z,kind})
 if(!world.contact(p,b,clock))return
 if(j)kind=p.energy>=100?'super':Math.random()<.18?'lob':'flat'
 shoot(m,j,kind,!j&&clock-m.pressed<.17)
}
function runStep(q,dt,desiredX,desiredZ){
 const dx=q.x,dz=q.z
 const accel=q.dash>0?192:q.player?79:64
 const rate=accel*dt
 q.v+=clamp(desiredX-q.v,-rate,rate)
 q.vz+=clamp(desiredZ-q.vz,-rate,rate)
 q.x=clamp(q.x+q.v*dt,-6,6)
 if(q.player)q.z=clamp(q.z+q.vz*dt,2,8.6)
 const x=q.x-dx,z=q.z-dz,d=Math.hypot(x,z)
 const fade=1-Math.exp(-dt*21)
 const speed=d/dt
 q.run+=(clamp(speed/5.25,0,1)-q.run)*fade
 const plant=Math.floor(q.stride/Math.PI)
 q.stride+=Math.min(d*3.38,dt*22)
 if(plant!==Math.floor(q.stride/Math.PI)&&speed>2.65){
   const skid=q.dashAge<.32 || q.v*desiredX<0
   sound(skid?360:125,skid?.105:.055,'triangle',q.player?.051:.018,0,skid?825:52)
   if(skid)world.skid?.(q.x,q.z,q.hx,q.hz)
 }
 if(speed>.2){
   q.hx+=(x/d-q.hx)*fade
   q.hz+=(z/d-q.hz)*fade
 }
 q.dash-=dt;q.cool-=dt;q.dashAge+=dt
 if(q.stroke&&clock-q.stroke.at>.54)q.stroke=null
}
function move(m,dt){
 let [p,c]=m.people,b=m.ball,active=m.state==='play',inbound=active&&b.to===0
 const boost=perks.includes(0)?1.15:1
 let dir=direction(),vx=dir*boost*(p.id===1?10.8:8.7)
 const intercept=inbound?forecast(m,p,b):null
 if(save.assist&&!dir&&active){
   const offset=inbound&&intercept.x<-1.45?.82:-.88
   const x=inbound?clamp(intercept.x+offset,-5.85,5.85):0
   const pace=([5.98,5.62,5.33][m.diff]+(p.id===1?.4:0))*boost*(1-clamp((m.rally-8)*.034,0,.42))
   vx=clamp((x-p.x)*10,-pace,pace)*(inbound?1:.54)
 }
 if(inbound&&intercept.lead<.17&&Math.abs(intercept.x-p.x)<1.38&&dir&&(held.flat||held.lob||held.super))vx*=.12
 if(p.dash>0){
   vx=(p.dash>.08?15:9)*p.dir
   if(intercept&&Math.abs(intercept.x-p.x)<.9&&intercept.lead<.2)vx*=.22
 }
 const aim=active&&b.to===1?m.prediction:0
 const speed=([4.92,6.36,8.3][m.diff]+(c.id===1?.45:0))*(b.to===1?1:.76)
 const cv=m.time<m.reaction&&b.to===1?0:clamp((aim-c.x)*11,-speed,speed)
 const vz=m.state==='serve'?0:((+!!held.back)-(+!!held.up))*6
 runStep(p,dt,vx,vz)
 runStep(c,dt,cv,0)
}
function step(dt){
 let m=match,b=m.ball
 if(m.freeze>0){m.freeze-=dt;return}
 clock+=dt;m.time+=dt;m.shake=Math.max(0,m.shake-dt*3.9)
 if((notice-=dt)<=0&&$('notify').textContent)notify('',0)
 if(m.state==='point'){
  m.people.forEach(p=>runStep(p,dt,0,0))
  if(m.time>1.35){
   const j=m.people.findIndex(q=>q.score>=m.goal)
   if(j!==-1)return result(m,j)
   m.server=1-m.server;serve(m)
  }
  return
 }
 if(m.state==='toss')return doToss(m)
 move(m,dt)
 if(m.state==='serve'){
  const f=m.server?1:-1
  b.x=m.people[m.server].x+.93*f;b.z=m.people[m.server].z+.36*f;b.y=1.39
  if(m.server&&m.time>.82)startServe(m,'flat')
  else if(!m.server&&m.time>.65&&(held.flat||held.lob||held.super&&m.people[0].energy>=100))startServe(m,held.super&&m.people[0].energy>=100?'super':held.lob?'lob':'flat')
  return
 }
 b.elapsed+=dt
 const u=Math.min(b.elapsed/b.duration,1)
 if(!b.bounced){
  b.x=b.sx+(b.tx-b.sx)*u+(b.super?-Math.sign(b.tx)*1.75*Math.sin(Math.PI*u):0);b.z=b.sz+(b.tz-b.sz)*u
  b.y=b.sy*(1-u)+.185*u+4*b.apex*u*(1-u)
  if(u>=1){
   b.bounced=true;b.elapsed=0
   Object.assign(b,bounceVelocity(m,b))
   if(b.pad){
    power(m.people[1-b.to],m.court===0?26:16)
    world.burst(b.x,.26,b.z,['#fff03b','#8dff52','#ff4eca'][m.court],19)
    if(b.to===1&&!b.super)notify(['星能 +26','弧线球！','极速弹射！'][m.court],.41)
    hud(m);sound(1030,.17,'triangle')
   }
   sound(170,.1,'sine',.18,0,80)
  }
 }else{
   b.x+=b.vx*dt;b.z+=b.vz*dt
   b.y=.185+b.vy*b.elapsed-10.8*b.elapsed*b.elapsed
   if(b.y<=.185||Math.abs(b.z)>11.4)return point(m,1-b.to)
 }
 tryReturn(m,b)
 if(m.state==='play'&&b.to===0){
   let tip=(!held.flat&&!held.lob&&m.rally<=3)?(touch?'长按击球':'长按空格回击'):''
   if(!tip&&m.rally>=3&&m.rally<7)tip=touch?'按方向键打向星标':'击球时按 ← / → 瞄准星标'
   if(m.people[0].energy>=100)tip=touch?'必杀就绪！':'必杀就绪　按 L'
   if($('prompt').textContent!==tip)$('prompt').textContent=tip
 }
}
const dashBtn=document.querySelector('[data-key=dash]'),superBtn=document.querySelector('[data-key=super]')
let last=0
function frame(time){
 let dt=Math.min(.085,(time-last)/1000);last=time
 if(match&&!paused&&match.state!=='end'){
  for(let left=dt;left>0&&match.state!=='end';left-=1/120)step(Math.min(left,1/120))
  const me=match.people[0]
  dashBtn.classList.toggle('cooling',me.cool>0)
  superBtn.classList.toggle('ready',me.energy===100)
  $('keys').children[4].classList.toggle('cooling',me.cool>0)
  $('keys').children[3].classList.toggle('ready',me.energy===100)
  world.render(match,clock,dt)
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
