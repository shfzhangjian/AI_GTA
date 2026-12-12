import {Sound} from './sound.js'
import {Physics} from './physics.js'
import {Effects} from './fx.js'
import layouts from './layout.json'
const $=s=>document.querySelector(s)
const all=s=>Array.from(document.querySelectorAll(s))
const names=all('.realm').map(b=>b.querySelector('span').textContent)
const fx=new Effects($('#effects'),$('#dust')),sound=new Sound()
const modal=$('#modal'),launch=$('#launch')
const get=(key,def=0)=>{try{return Number(localStorage.getItem('astral.v1.'+key))||def}catch{return def}}
const set=(key,v)=>{try{localStorage.setItem('astral.v1.'+key,v)}catch{}}
const pad=n=>String(n).padStart(6,'0')
const put=(sel,str)=>{const el=$(sel);if(el.textContent!==str)el.textContent=str}
function setIcon(el,name){const use=el.querySelector('use');if(use.getAttribute('href')!=='#'+name)use.setAttribute('href','#'+name)}
let clock=0,prev=0,ready=false,game,charging=false,power=0,notice=0,paused='',status=''
const controls=new Map()
const pressed=action=>[...controls.values()].includes(action)
const slots=[]
const img=url=>{const e=new Image;e.src=url;return e}
for(let i=0;i<3;i++){
 const file='url('+art['world'+i]+')'
 $('#s'+i).style.backgroundImage=file
 const btn=all('.realm')[i]
 btn.style.setProperty('--pic',file);btn.title=names[i]+' ('+(i+1)+')'
 btn.onclick=()=>change(i)
 slots.push({i,art:img(art['table'+i]),sprite:img(art['sprite'+i]),best:get('best.'+i)})
}
function fresh(g){
 Object.assign(g,{p:new Physics(layouts[g.i],hit),score:0,lives:3,combo:0,peak:0,boost:0,drain:0,cool:0,streak:0,previous:g.best,novas:0})
}
function say(str,sec=1.2){put('#message',str);$('#message').classList.add('show');notice=sec}
function silence(){notice=0;$('#message').classList.remove('show')}
function change(i,first=false){
 if(!first&&(!ready||paused||i===game.i))return
 release();silence()
 game=slots[i]
 if(!game.p)fresh(game)
 all('.sky').forEach((el,n)=>el.classList.toggle('on',i===n))
 all('.realm').forEach((el,n)=>el.setAttribute('aria-pressed',String(n===i)))
 const table=$('#table');table.src=game.art.src;table.alt=names[i]+'弹珠台'
 fx.setScene(i,game.sprite,layouts[i])
 sound.setScene(i)
 if(!first){
  sound.play('scene')
  fx.blast(328,663,1.74,0)
  if(game.p.active){say(names[i]+' · 继续游戏');game.resume=.75}
  if(game.lives===0&&game.drain<=0)show('over')
 }
 repaint()
}
function award(amount){
 game.score+=amount
 if(game.score>game.best){game.best=game.score;set('best.'+game.i,game.best)}
}
function hit(type,{x,y,power:force,index}){
 const g=game
 if(type==='wall'){
  sound.play('wall',force)
  if(force>.27)fx.blast(x,y,.16+.17*force,1)
  return
 }
 if(type==='drain'){
  g.lives--;g.drain=1.16;g.combo=g.streak=0
  sound.play('drain');fx.blast(328,1002,1,1)
  if(g.lives>0)say('还剩 '+g.lives+' 颗弹珠',1)
  return
 }
 if(type==='save'){sound.play('bonus');fx.blast(x,y,1.2,0);fx.label(328,y-30,'护盾救球','#b6faff',27);return}
 const gem=type==='gem',bumper=type==='bumper'
 let target=type==='sling'?{x,y}:layouts[g.i][type+'s'][index]
 let {x:u,y:v}=target
 if(bumper||gem){
  g.combo++;g.streak=2.3;g.peak=Math.max(g.peak,g.combo)
 }
 const value=({bumper:100,gem:250,peg:50,sling:30})[type]*Math.max(1,Math.min(5,g.combo))*(g.boost>0?2:1)
 award(value)
 fx.label(u,v-(target.r||0),'+'+value,gem?'#fff2b9':'#fff8da',bumper?34:27)
 fx.blast(u,v-8,bumper?1.13:gem?.85:.54,gem?2:bumper?(index===0?1:0):1)
 sound.play(type==='peg'?'bumper':type,bumper?g.combo:force)
 if(gem&&g.p.collected.every(Boolean)){
  g.novas++;g.boost=10;award(3000);sound.play('blast')
  fx.blast(328,663,2.58,2)
  for(const [i,o] of layouts[g.i].bumpers.entries())fx.blast(o.x,o.y,1.3,i%2,.14+i*.085)
  say('星核爆发  +3000',1.55)
 }else if((gem||bumper)&&g.combo%5===0){
  award(500);sound.play('blast');fx.blast(u,v,1.91,2,.04)
  fx.blast(328,663,1.58,0,.17);say(g.combo+' 连击  +500')
 }
}
function repaint(){
 const {lives,best,score,combo,boost,streak,p,drain,cool}=game
 put('#score',pad(score));put('#best',pad(best))
 put('#streak',boost>0?'双倍得分 · '+Math.ceil(boost)+'s':streak>0&&combo>1?combo+' 连击':'')
 all('#balls i').forEach((el,i)=>el.classList.toggle('spent',i>=lives))
 $('#balls').setAttribute('aria-label','剩余 '+lives+' 颗弹珠')
 let current=drain>0?'drain':p.active?'active':charging?'charge':'ready'
 if(current!==status){
  status=current
  launch.classList.toggle('active',p.active)
  setIcon(launch,p.active?'star':'up')
  put('#launch kbd',p.active?'Z':'空格')
  put('#launch strong',({active:'轻推球台',ready:'蓄力发射',drain:'准备中',charge:'松开发射'})[current])
  put('#tip',p.active?'收集五颗晶石，触发爆炸':charging?'蓄力越久，发射越快':'按住蓄力，松开发射')
 }
 if(p.active)put('#tip',boost>0?'星核爆发 · 双倍得分':'晶石  '+p.collected.filter(Boolean).length+' / 5  ·  集齐引爆星核')
 launch.style.setProperty('--charge',charging?power:cool>0?1-cool/.85:0)
}
function release(){
 controls.clear();all('.pressed').forEach(e=>e.classList.remove('pressed'))
 if(charging)sound.charge(false)
 charging=false;power=0
}
function nudge(){
 if(game.p.nudge()){sound.play('nudge');fx.shake=fx.reduced?0:13;game.cool=.85}
}
function down(id,key){
 if(!ready||paused||game.drain>0||controls.has(id))return
 const held=pressed(key)
 controls.set(id,key)
 if(held)return
 const btn=$('[data-action="'+key+'"]')
 if(btn)btn.classList.add('pressed')
 if(key==='left'||key==='right')sound.play('flip')
 else if(game.p.active)nudge()
 else if(key==='action'){charging=true;power=0;sound.charge(true)}
}
function up(id,cancel=false){
 const key=controls.get(id);controls.delete(id)
 if(!key||pressed(key))return
 const btn=$('[data-action="'+key+'"]')
 if(btn)btn.classList.remove('pressed')
 if(key==='action'&&charging){
  charging=false;sound.charge(false)
  if(!cancel&&!paused&&game.p.launch(power)){
   sound.play('launch',.65+.35*power);fx.blast(660,914,.54+.29*power,0)
  }
  power=0
 }
}
function replay(){
 release();silence();fx.clear();fresh(game);game.resume=0;hide()
 sound.play('scene');repaint()
}
function show(mode){
 if(!ready||paused)return
 release();paused=mode
 const g=game
 if(mode==='over')sound.play('over')
 if(mode!=='over')sound.pause(true)
 $('#reset').hidden=mode==='over';$('#close').hidden=mode==='over'
 put('#heading',mode==='help'?'玩法说明':mode==='pause'?'游戏暂停':g.score>g.previous?'刷新最高分':'本局结束')
 put('#proceed',mode==='over'?'再玩一局':mode==='pause'?'继续游戏':'知道了')
 $('#description').innerHTML=mode==='help'?
  '<p><b>发射</b>　按住空格或发射键蓄力，松开发射。每颗球前 4.5 秒有一次护盾救球。</p>'+
  '<p><b>击球</b>　用 ← →、A D 或点击台面左右两侧操纵挡板。按 Z 或点击轻推键改变球路。</p>'+
  '<p><b>爆炸</b>　撞击星核或拾取晶石可连击，最高五倍。每五连击奖励 500 分。集齐五颗晶石引爆星核，奖励 3000 分并获得 10 秒双倍得分。</p>'+
  '<p><b>切换</b>　按 1、2、3 选择球台，各局进度单独保留。P 暂停，M 静音。</p>':
  names[g.i]+'<strong>'+pad(g.score)+'</strong>最高连击 '+g.peak+'　 · 　星核爆发 '+g.novas+' 次'
 modal.showModal();$('#proceed').focus({preventScroll:true})
}
function hide(){
 paused='';modal.close();sound.pause(false);prev=performance.now()
 if(document.activeElement instanceof HTMLButtonElement)document.activeElement.blur()
}
function togglePause(){
 if(paused==='over')return
 if(paused)hide();else show('pause')
}
function audio(silent){
 sound.mute(silent);set('mute',+silent)
 setIcon($('#audio'),silent?'mute':'sound')
 $('#audio').setAttribute('aria-label',silent?'开启声音':'静音')
 $('#audio').setAttribute('aria-pressed',String(silent))
 if(!silent)sound.play('click')
}
async function fullscreen(){
 try{
  if(document.fullscreenElement)await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
 }catch{say('当前窗口不支持全屏')}
}
document.addEventListener('fullscreenchange',()=>{
 const el=$('#full');setIcon(el,document.fullscreenElement?'shrink':'wide')
 el.setAttribute('aria-label',document.fullscreenElement?'退出全屏':'全屏')
})
if(!document.fullscreenEnabled)$('#full').hidden=true
$('#audio').onclick=()=>audio(!sound.muted)
$('#full').onclick=fullscreen;$('#stop').onclick=togglePause;$('#how').onclick=()=>show('help')
$('#reset').onclick=replay;$('#proceed').onclick=()=>paused==='over'?replay():hide()
$('#close').onclick=hide;modal.oncancel=e=>{e.preventDefault();if(paused!=='over')hide()}
const keys={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'action',ArrowDown:'action',KeyZ:'nudge'}
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||!ready)return
 sound.unlock()
 const key=e.code
 if(paused){
  if(key==='KeyP'&&!e.repeat)togglePause()
  if(key==='KeyR'&&!e.repeat)replay()
  return
 }
 if(keys[key]||/^Digit[123]$/.test(key)||['KeyF','KeyP','KeyM','Escape'].includes(key))e.preventDefault()
 if(e.repeat)return
 if(keys[key])down(key,keys[key])
 if(key==='KeyF')fullscreen()
 if(key==='KeyP'||key==='Escape')togglePause()
 if(key==='KeyM')audio(!sound.muted)
 if(/^Digit[123]$/.test(key))change(Number(key.at(-1))-1)
})
addEventListener('keyup',e=>up(e.code))
addEventListener('pointerdown',()=>sound.unlock(),{capture:true})
for(const el of [...all('[data-action]'),$('#effects')]){
 el.addEventListener('pointerdown',e=>{
  if(e.button!==0||!ready||paused)return
  e.preventDefault();el.setPointerCapture(e.pointerId)
  const r=el.getBoundingClientRect(),u=(e.clientX-r.left)/r.width
  down(e.pointerId,el.dataset.action||(u>.813&&!game.p.active?'action':u<.466?'left':'right'))
 })
 el.addEventListener('pointerup',e=>up(e.pointerId))
 el.addEventListener('lostpointercapture',e=>up(e.pointerId,true))
 el.addEventListener('pointercancel',e=>up(e.pointerId,true))
 el.addEventListener('contextmenu',e=>e.preventDefault())
 if(el.dataset.action)el.addEventListener('click',e=>{
  if(e.detail===0){down('Enter',el.dataset.action);setTimeout(()=>up('Enter'),90)}
 })
}
addEventListener('blur',()=>{
 release()
 if(ready&&game.p.active&&!paused)show('pause')
})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){release();if(ready&&game.p.active&&!paused)show('pause');sound.pause(true)}
 else {prev=performance.now();sound.pause(!!paused)}
})
function size(){document.documentElement.style.setProperty('--h',innerHeight+'px');fx.resize()}
addEventListener('resize',size)
function update(dt){
 clock+=dt
 const g=game
 if(notice>0&&(notice-=dt)<=0)silence()
 if(g.resume>0){g.resume-=dt;return}
 if(charging)power=Math.min(1,power+dt/.98)
 if(g.cool>0)g.cool-=dt
 if(g.streak>0&&(g.streak-=dt)<=0)g.combo=0
 if(g.boost>0&&(g.boost-=dt)<=0){g.p.refill();fx.blast(328,663,.7,0)}
 if(g.drain>0){
  g.drain-=dt
  if(g.drain<=0){
   if(g.lives<1){show('over');return}
   const gems=g.p.collected.slice();g.p.reset();g.p.collected=gems
   release();g.cool=0
  }
 }else g.p.step(dt,pressed('left'),pressed('right'))
}
function frame(now){
 let dt=Math.min(.067,Math.max(0,(now-prev)/1000));prev=now
 if(!paused){
  for(let remain=dt;remain>1e-6&&!paused;remain-=1/30)update(Math.min(remain,1/30))
  fx.paint(game,clock,dt,power);repaint()
 }
 requestAnimationFrame(frame)
}
size()
sound.mute(!!get('mute'))
audio(sound.muted)
const entry=new URLSearchParams(location.search).get('scene')
change(Math.max(0,['sky','sea','lava'].indexOf(entry)),true)
Promise.all(slots.flatMap(g=>[g.sprite.decode(),g.art.decode()])).then(()=>{
 ready=true;prev=performance.now();requestAnimationFrame(frame)
}).catch(()=>say('球台载入失败，请重新打开游戏',60))
