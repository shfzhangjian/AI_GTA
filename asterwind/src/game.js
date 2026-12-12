import * as T from 'three'
import {sceneKit,mobile} from './light.js'
import {makeValley} from './valley.js'
import {makeHero} from './hero.js'
import {makeMeadows} from './meadows.js'
import {height,clamp,mix,dist,isles,bells,gate,islandAt,blocks} from './land.js'
import {initial,nearby,target,checkpoint,guarded} from './player.js'
import {startBattles,toggleLock,tick,revive,total} from './combat.js'
import {makeBattleView} from './battle-view.js'
import {drawMap} from './map.js'
import {makeSound} from './sound.js'

const $=s=>document.getElementById(s), field=$('field')
const {cos,sin,exp,PI,atan2,hypot,abs,max,min}=Math
let renderer
try{renderer=new T.WebGLRenderer({canvas:field,antialias:!mobile,powerPreference:'high-performance',alpha:false})}
catch(e){$('load').innerHTML='无法启动 3D 画面<small>请用已开启硬件加速的 Chrome 或 Safari 浏览器打开</small>';throw e}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(53,1,.045,1000)
let kit=sceneKit(scene,renderer),hero=makeHero(kit.material),valley=makeValley(scene,kit.material),pasture=makeMeadows(scene,kit.material)
scene.add(hero.root)
let sound=makeSound(),muted=false
let p=initial(),paused=false,touch=mobile
let yaw=.022,pitch=.175,zoom=6.55,focus=false,camHeight=p.y,shoulder=1.85,camPitch=pitch,arm=zoom,duelAngle=0
let now=0,last=0,acc=0,played=0,debugFrames=0
let attack=false,dodge=false,burst=false,mouseAttack=false
let keys=new Set(),pendingJump=false,pendingAct=false,joy={x:0,y:0},drag=null,stick=null
let tipTimer=0,statsKey='',lastMap=0,lastPlace='风起原',confirming=false,started=false
startBattles(p)
const saveId='asterwind:windbell:v1'
const save=()=>{try{localStorage.setItem(saveId,JSON.stringify({bells:p.bells,motes:p.motes,safe:p.safe,won:p.won,cleared:p.enemies.map(e=>!e.hp)}))}catch{}}
function load(){
 try{
   let d=JSON.parse(localStorage.getItem(saveId))
   if(!d||d.bells?.length!==3||d.motes?.length!==8||!Array.isArray(d.safe)||!d.safe.every(Number.isFinite)||d.safe.length!==2||height(...d.safe)<-8)return
   Object.assign(p,{bells:d.bells,motes:d.motes,safe:d.safe,won:d.won})
   // Existing v1 saves already completed the guards at any activated bell.
   startBattles(p,Array.isArray(d.cleared)?d.cleared:p.enemies.map(e=>e.guard===3?d.won:!!d.bells[e.guard]))
   checkpoint(p,()=>{});camHeight=p.y;focus=true;started=d.bells.some(Boolean)||d.motes.some(Boolean)
 }catch{}
}
load()
const battle=makeBattleView(scene,kit.material,p)
function resize(){
 let w=innerWidth,h=innerHeight
 renderer.setPixelRatio(min(devicePixelRatio,mobile?1.38:1.65,Math.sqrt(2570000/(w*h))))
 renderer.setSize(w,h,false)
 cam.aspect=w/h;cam.fov=w/h<.85?67:52;cam.updateProjectionMatrix()
 if(paused){renderer.render(scene,cam);drawMap($('chart'),p,yaw,true)}
}
window.addEventListener('resize',resize);resize()
const heart='<svg class="heart" viewBox="0 0 28 26"><path fill="#ff5151" stroke="#ffe4a5" stroke-width="1.3" d="M14 24.5C7.4 18.6 1.6 13 1.6 7.8 1.6 1.6 8.7-1.3 14 4.3 19.3-1.3 26.4 1.6 26.4 7.8 26.4 13 20.6 18.6 14 24.5Z"/><path d="M4 7Q5 2 10 4L8 6Z" fill="#ffb499"/></svg>'
const diamond='<svg width="17" height="25" viewBox="0 0 18 27"><path fill="#51e4d3" stroke="#e8ffcc" d="M9 1 17 12 9 26 1 12Z"/><path fill="#c2fff0" d="M9 2 9 14 2 12Z"/><path fill="#108880" d="m9 14 7-2-7 13Z"/></svg>'
function count(a){return a.filter(Boolean).length}
function display(){
 const n=count(p.bells),m=count(p.motes),k=[n,m,p.hearts,p.won,p.fight.engaged,p.fight.target,p.enemies.filter(e=>!e.hp).length].join('/')
 if(k===statsKey)return
 statsKey=k
 $('life').innerHTML=heart.repeat(p.hearts)+heart.replace('heart','heart lost').repeat(3-p.hearts)+'<div id="gemcount">'+diamond+' '+m+'<small style="font-size:12px;opacity:.85">/ 8</small></div>'
 if(p.fight.engaged){
    let e=p.enemies[p.fight.target]
    $('mission').textContent=e?.kind==='warden'?'长桥决战':'驱散风灵'
    $('detail').innerHTML=(touch?'将被击中时闪避':'按住 J 连击 · K 闪避')
    return
 }
 if(p.won&&p.enemies.some(e=>e.hp&&e.guard>=0)){
   $('mission').textContent='再战守卫'
   $('detail').textContent='主岛守卫　'+p.enemies.filter(e=>e.guard>=0&&!e.hp).length+' / 5'
   return
 }
 $('mission').textContent=p.won?(m===8?'全境探索完成':'寻回风晶'):'风之回响'
 $('detail').innerHTML=p.won?(m===8?'圣殿已苏醒':'散落的风晶　<i>'+m+' / 8</i>'):n<3?'敲响岛上风铃　<i>'+n+' / 3</i>':'前往天晷圣殿'
}
function message(a,b='',life=2.65){
 $('toast').innerHTML=a+(b?'<small>'+b+'</small>':'');tipTimer=life;$('toast').style.opacity='1'
}
function aim(){
 const left=p.enemies.filter(e=>e.hp&&e.guard>=0)

 let goal=target(p)
 if(goal===gate&&p.s>73&&guarded(p,3))return p.enemies.find(e=>e.guard===3)
 if(goal!==gate){
   let i=bells.indexOf(goal)
   const e=left.find(e=>e.guard===i)
   if(e&&islandAt(p.x,p.s)===i&&p.grounded)return e
 }

 if(goal===gate&&p.s<74)return {x:24.5,s:78}
 return goal
}
function emit(type,a){
 sound.play(type)
 battle.signal(type,a)
 if(type==='defeat'){
   if(a.guard>=0&&a.guard<3&&p.bells[a.guard]&&!guarded(p,a.guard))p.safe=[bells[a.guard].x,bells[a.guard].s]
   save()
   if(a.guard===3){sound.play('bossClear');message('风暴已平息','沿木桥登上圣殿 · 生命已恢复');pitch=.16;focus=true}
   else if(a.guard>=0&&!guarded(p,a.guard)){
     message(a.name+'已消散',p.bells[a.guard]?'风场已经恢复':'靠近风铃'+(touch?'，点互动':'按 E 敲响'),2.05)
     focus=true
   }else message(a.name+'已消散','回复一颗心',1.35)
 }else if(type==='rage')message('风暴之主 · 狂怒','留意连续灵弹和扩大的震击范围',1.9)
 else if(type==='fallen')message('旅人力竭','正在返回安全点',1.45)
 else if(type==='perfect'){$('toast').style.opacity='0';tipTimer=0}
 if(type==='bell'){
    save();message(a,(touch?'点跳跃':'按空格')+'乘风升空，朝金色标记滑翔',3.8)
    focus=true
 }else if(type==='launch'){
    pitch=.384;focus=p.wind&&(!p.won||p.enemies.some(e=>e.guard>=0&&e.hp))&&bells.some(b=>dist(p.x,p.s,b.x,b.s)<2.2)
    message('乘风滑翔',touch?'推动摇杆前进 · 点收翼降落':'按 W 前进 · 再按空格收翼降落',2.55)
 }else if(type==='hint'||type==='water'||type==='mote'){
   message(a);if(type==='mote')save()
 }else if(type==='win'){
    save();setPanel(true,true)
 }else if(type==='reset'){
    p.fallen=false;revive(p);camHeight=p.y;focus=true;pitch=.19;message(a)
 }else if(type==='land'&&a>=0){
    if($('toast').textContent.startsWith('乘风滑翔')){$('toast').style.opacity='0';tipTimer=0}
    if(a===3&&!p.won&&count(p.bells)===3){
       pitch=.22;focus=true
       if(!guarded(p,3))message('长桥渡','沿木桥前行，登上观星塔')
    }
    else if(pitch>.31&&pitch<.45)pitch=.226
 }
}
function setTouch(){
 document.body.classList.toggle('touch',touch)
 $('binding').innerHTML=(touch?[
   ['攻击 / 风压','按住连击 / 范围爆发'],['闪避','在击中前闪避可反击'],['左侧摇杆','移动'],['滑动画面','转动视角'],['跳跃 / 空中再点','展开或收起滑翔翼'],['互动','敲响风铃'],['长按冲刺','快跑']
 ]:[
   ['J / 鼠标左键','攻击 · 按住连续出招'],['K / 鼠标右键','闪避 · 即将被击中时可反击'],['L','范围风压 · 冷却 4.6 秒'],['W A S D / 方向键','移动'],['拖动鼠标 / 滚轮','转动视角 / 缩放'],['空格 / 空中再按','跳跃 / 切换滑翔翼'],['Shift / E','冲刺 / 互动'],['Q / R','锁定或导航 / 回安全点'],['M / Esc','地图 / 暂停']
 ]).map(([a,b])=>'<div><span>'+a+'</span><em>'+b+'</em></div>').join('')
}
setTouch()
function release(){
 attack=dodge=burst=mouseAttack=false;keys.clear();joy.x=joy.y=0;drag=stick=null;pendingJump=pendingAct=false;$('knob').style.transform=''
}
function setPanel(show,won=false){
 paused=show;release();confirming=false;$('retry').textContent='再战守卫';$('reset').textContent='重新出发'
 $('panel').hidden=!show;$('hud').hidden=show
 if(show){
   $('title').textContent=won?'圣殿已苏醒':'风栖之屿'
   $('desc').innerHTML=won?'三座风铃再度和鸣。你已找回 <b>'+count(p.motes)+' / 8</b> 枚风晶，可继续探索。':'击败守卫，敲响三座<b>风铃</b>。在风场中起跳，滑翔到下一座岛，再战长桥首领。<br>守卫已击败 <b>'+p.enemies.filter(e=>!e.hp).length+' / '+total+'</b> · 击败风灵或拾取风晶可回血。'
   drawMap($('chart'),p,yaw,true)
 }else{field.focus({preventScroll:true});last=performance.now()}
 sound.pause(show&&!won)
}
for(let id of ['pause','quest','minimap','resume'])$(id).onclick=()=>setPanel(!paused)
$('return').onclick=()=>{setPanel(false);if(!p.home){checkpoint(p,emit);save()}}
$('retry').onclick=()=>{
   if(confirming!=='retry'){confirming='retry';$('retry').textContent='保留风铃并再战';$('reset').textContent='重新出发';return}
   setPanel(false);startBattles(p);checkpoint(p,emit,true);save()
   message('守卫已重返群岛','保留已收集的风晶和风铃进度')
}
$('reset').onclick=()=>{
   if(confirming!=='reset'){confirming='reset';$('retry').textContent='再战守卫';$('reset').textContent='确认重置进度';return}
   p=initial();startBattles(p);camHeight=p.y;yaw=.022;camPitch=pitch=.175;zoom=arm=6.55;duelAngle=0;shoulder=1.85;focus=false;tipTimer=0;played=0;started=false
   $('toast').style.opacity='0';save();setPanel(false)
}
$('sound').onclick=()=>{muted=!muted;sound.mute(muted);$('sound').classList.toggle('off',muted);$('sound').setAttribute('aria-pressed',String(!muted))}
function bootSound(){sound.start()}
document.addEventListener('pointerdown',e=>{bootSound();if(e.pointerType==='touch'&&!touch){touch=true;setTouch()}},true)
window.addEventListener('keydown',e=>{
 bootSound()
 if(e.metaKey||e.altKey||e.ctrlKey)return
 if(['Space','ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()
 if(e.repeat)return
 if(['Escape','KeyM','KeyP'].includes(e.code)){setPanel(!paused);return}
 if(paused){if(e.code==='Enter')setPanel(false);return}
 keys.add(e.code);started=true
 if(e.code==='Space')pendingJump=true
 if(e.code==='KeyE')pendingAct=true
 if(e.code==='KeyQ'){if(!toggleLock(p,emit))focus=true;pitch=.21}
 if(e.code==='KeyJ')attack=true
 if(e.code==='KeyK')dodge=true
 if(e.code==='KeyL')burst=true
 if(e.code==='KeyR'&&!p.home)checkpoint(p,emit)
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',release)
document.addEventListener('visibilitychange',()=>{release();if(document.hidden&&started&&!paused)setPanel(true)})
field.oncontextmenu=e=>e.preventDefault()
field.onpointerdown=e=>{
 field.setPointerCapture(e.pointerId)
 if(e.pointerType==='mouse'&&e.button===2){dodge=true;started=true;return}
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,mouse:e.pointerType==='mouse'&&e.button===0,startedAt:performance.now(),moved:false}
 field.style.cursor='grabbing'
}
field.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.id)return
 if(!drag.moved&&hypot(e.clientX-drag.ox,e.clientY-drag.oy)<5)return
 drag.moved=true;mouseAttack=false
 if(p.fight.engaged){p.fight.lock=-1;p.fight.manual=true}
 yaw+=(e.clientX-drag.x)*.0053;pitch=clamp(pitch+(e.clientY-drag.y)*.0045,-.29,1.09)
 focus=false;drag.x=e.clientX;drag.y=e.clientY
}
field.onpointerup=e=>{
 if(drag?.id===e.pointerId&&drag.mouse&&!drag.moved&&!mouseAttack){attack=true;started=true}
 mouseAttack=false
}
field.onlostpointercapture=()=>{mouseAttack=false;drag=null;field.style.cursor=''}
field.onwheel=e=>{zoom=clamp(zoom+e.deltaY*.006,3.1,9.3);e.preventDefault()}
function stickUpdate(e){
 if(stick!==e.pointerId)return
 let b=$('stick').getBoundingClientRect(),x=(e.clientX-b.left-b.width/2)/(.34*b.width),y=(b.top+b.height/2-e.clientY)/(.34*b.height)
 let m=max(1,hypot(x,y));joy.x=x/m;joy.y=y/m
 $('knob').style.transform='translate('+joy.x*37+'px,'+(-joy.y*37)+'px)'
}
$('stick').onpointerdown=e=>{stick=e.pointerId;started=true;$('stick').setPointerCapture(stick);stickUpdate(e)}
$('stick').onpointermove=stickUpdate
$('stick').onlostpointercapture=()=>{joy.x=joy.y=0;stick=null;$('knob').style.transform=''}
for(let [id,code] of [['jump','Space'],['fast','ShiftLeft'],['attack','KeyJ'],['dash','KeyK'],['magic','KeyL']]){
 let b=$(id);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(code);started=true;if(id==='jump')pendingJump=true
   if(id==='attack')attack=true
   if(id==='dash')dodge=true
   if(id==='magic')burst=true
 }
 b.onlostpointercapture=()=>keys.delete(code)
}
$('use').onclick=$('prompt').onclick=()=>{pendingAct=true}
const down=(a,b)=>Number(keys.has(a)||keys.has(b))
function logic(dt){
 const f=p.fight
 if(drag?.mouse&&!drag.moved&&!mouseAttack&&performance.now()-drag.startedAt>140){
   mouseAttack=attack=started=true
 }
 if(f.lock>=0&&!p.glide){
   let e=p.enemies[f.lock],a=atan2(e.x-p.x,e.s-p.s)-yaw
   yaw+=clamp(atan2(sin(a),cos(a))*(1-exp(-dt*6.3)),-dt*4.8,dt*4.8)
   focus=false
 }else if(focus){
   let b=aim(),a=atan2(b.x-p.x,b.s-p.s)-yaw
   a=atan2(sin(a),cos(a))
   yaw+=a*(1-exp(-dt*9))
   if(abs(a)<.004)focus=false
 }
 let u=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+joy.x
 let v=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')+joy.y
 tick(p,{attack,dodge,burst,chain:keys.has('KeyJ')||mouseAttack,x:sin(yaw)*v+cos(yaw)*u,s:cos(yaw)*v-sin(yaw)*u,fast:down('ShiftLeft','ShiftRight'),jump:pendingJump,hold:keys.has('Space'),action:pendingAct},dt,emit)
 attack=dodge=burst=pendingJump=pendingAct=false
}
const direction=new T.Vector3()
function camera(dt){
 let f=1-exp(-dt*6)
 camHeight=max(p.y-(p.grounded?.24:.5),mix(camHeight,p.y,1-exp(-dt*(p.grounded?14:10))))
 // Rotate the view around a duel so the two silhouettes stay apart.
 // Movement still approaches the locked opponent when holding forward.
 const rival=p.glide?null:p.enemies[p.fight.lock]
 const gap=rival?dist(p.x,p.s,rival.x,rival.s):0
 const side=rival?min(1.1,2.55/max(1,gap))*clamp(cam.aspect*1.45,.58,1):0
 duelAngle=mix(duelAngle,side,f)
 const bias=rival?clamp(.49*gap*sin(side),.67,1.42):p.s>88?.04:p.glide?.89:started?.55:1.85
 shoulder=mix(shoulder,bias,f)
 camPitch=mix(camPitch,rival?clamp(pitch+.208,.32,.54):pitch+(p.glide?.133:0),f)
 let a=sin(yaw-duelAngle),b=cos(yaw-duelAngle),r=cos(camPitch)
 let width=shoulder*clamp(cam.aspect,.36,1)
 let x=p.x+b*width,s=p.s-a*width,h=camHeight+1.29+(p.glide?.12:0)
 let goal=zoom+(p.glide?1.64:rival?(rival.kind==='warden'?1.1:.16):0)
 for(let d=.56;d<goal;d+=.166){
   let ux=x-d*a*r,vs=s-d*b*r,uy=h+d*sin(camPitch)
   if(height(ux,vs)+.28>uy||uy<-8.83||blocks.some(([cx,cs,r0,h0])=>abs(ux-cx)<r0+.29&&hypot(ux-cx,vs-cs)<r0+.25&&uy<height(cx,cs)+h0)){
      goal=max(.77,d-.26);break
   }
 }
 arm=min(goal,mix(arm,goal,1-exp(-6*dt)))
 cam.position.set(x-arm*a*r,h+arm*sin(camPitch),-s+arm*b*r)
 cam.lookAt(x,h,-s);cam.updateMatrixWorld()
}
function updateUI(dt){
 display()
 if(now>lastMap+.076){lastMap=now;drawMap($('map'),p,yaw)}
 let i=islandAt(p.x,p.s)
 if(i>=0)lastPlace=isles[i][5]
 $('maplabel').textContent=p.glide?'乘风滑翔':lastPlace
 let action=nearby(p)
 if(p.fight.engaged&&(action.startsWith('先击败')||action==='乘风跃起'))action=''
 $('prompt').hidden=!action
 if(action&&$('prompt').dataset.act!==action){
   $('prompt').innerHTML=(touch?'':'<kbd>'+(action==='乘风跃起'?'␣':'E')+'</kbd>')+action
   $('prompt').dataset.act=action
 }
 if(touch){$('jump').textContent=p.grounded?'跳跃':p.glide?'收翼':'滑翔';$('use').hidden=!action}
 $('energy').style.left='calc(50% - '+Math.min(innerWidth*.285,(shoulder/arm+.105)*innerHeight)+'px)'
 $('energy').style.opacity=p.energy<.995||p.glide?'1':'0'
 $('energy').style.background='conic-gradient('+(p.energy>.22?'#82f293':'#ff8654')+' '+(p.energy*360)+'deg,#142d31c4 0)'
 $('shade').style.background=p.fallen?'#182434':'#bff4ff'
 $('shade').style.opacity=String(clamp(p.home*1.8)*.72)
 if(tipTimer>0){tipTimer-=dt;if(tipTimer<=0)$('toast').style.opacity='0'}
 if(started)played+=dt
 $('help').style.opacity=played>12?'0':'1'
 $('hud').classList.toggle('noHelp',played>12.7)
 let b=aim(),d=dist(p.x,p.s,b.x,b.s),way=$('way')
 way.hidden=(p.won&&!p.enemies.some(e=>e.guard>=0&&e.hp))||p.fight.engaged||d<2.3||b.kind&&d<11
 if(way.hidden)return
 const dx=b.x-p.x,ds=b.s-p.s,front=dx*sin(yaw)+ds*cos(yaw)
 let u=direction.set(b.x,height(b.x,b.s)+(b===gate?3.5:2.39),-b.s).project(cam)
 let left=clamp((u.x*.5+.5)*innerWidth,42,innerWidth-42)
 let top=clamp((.5-u.y*.5)*innerHeight-25,60,innerHeight-113)
 const covered=p.glide&&top>innerHeight*.21&&top<innerHeight*.63&&Math.abs(left-innerWidth*.5)<innerHeight*.195
 way.classList.toggle('lift',covered)
 if(covered)top=innerHeight*.72
 if(front<-2||u.z>1||u.z<0){
   left=dx*cos(yaw)-ds*sin(yaw)>0?innerWidth-38:38;top=innerHeight*.46
 }
 way.style.transform='translate('+left+'px,'+top+'px) translate(-50%,-50%)'
 way.querySelector('span').textContent=Math.round(d)+' m'
}
function draw(dt){
 hero.root.position.set(p.x,p.y,-p.s);hero.root.rotation.y=-p.yaw
 hero.update(dt,p);camera(dt);kit.update(now,hero.root.position,cam,arm)
 valley(now,p);pasture(now,hero.root.position);sound.update(dt,p)
 battle.recoil(cam,now,dt)
 battle.update(dt,p,now,cam,touch)
 renderer.render(scene,cam);updateUI(dt)
}
let stop=false
function frame(t){
 requestAnimationFrame(frame)
 if(stop||paused||document.hidden){last=t;return}
 const dt=last?clamp((t-last)/1000,.001,.093):.016
 now+=dt;last=t
 acc+=dt
 while(acc>=1/90&&!paused){logic(1/90);acc-=1/90}
 if(!paused)draw(dt)
 if(!debugFrames++)$('load').hidden=true
}
if(__TEST__){
 window.qa={get p(){return p},get yaw(){return yaw},get paused(){return paused},get frames(){return debugFrames},stop(v){stop=v},step(n){for(let i=0;i<n&&!paused;i++){logic(1/90);now+=1/90}draw(.05)},draw:()=>draw(.01),metrics:()=>renderer.info.render}
}
requestAnimationFrame(frame)
