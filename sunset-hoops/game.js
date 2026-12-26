import {Dunk,inReach} from './dunk.js'
import {makeDuel} from './duel.js'
import {launchBall,stepBall,valueAt} from './physics.js'
import * as T from 'three'
import {V,mesh,buildWorld,stain,pi} from './world'
import {athlete,basketball} from './motion'
const $=id=>document.getElementById(id)
const renderer=new T.WebGLRenderer({canvas:$('court'),antialias:true,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.045,155)
function resize(){
 cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?59:50;cam.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(3600000/innerWidth/innerHeight)))
 renderer.setSize(innerWidth,innerHeight)
}
resize();addEventListener('resize',resize)
let world=buildWorld(scene),pose=athlete(scene),ball=basketball(scene),shadow=stain(scene,.48,.48)
let ac,muted=false
function audio(){
 if(!ac&&window.AudioContext)ac=new AudioContext()
 if(ac?.state==='suspended')ac.resume()
}
function tone(freq,end,dur,vol,type='sine',delay=0){
 if(!ac||muted)return
 let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay
 o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+dur)
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+dur)
 o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+dur)
}
function bounce(){tone(155,53,.185,.29);tone(420,130,.059,.068,'triangle')}
function swish(){
 if(!ac||muted)return
 let buf=ac.createBuffer(1,Math.floor(ac.sampleRate*.32),ac.sampleRate),a=buf.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=(Math.random()-.5)*Math.sin(pi*i/a.length)**3*.12
 let src=ac.createBufferSource();src.buffer=buf;src.connect(ac.destination);src.start()
}
let keys=new Set(),stick=V(),pos=V(),vel=V(),flight=V(),back=V()
let hold,shot,phase,time,left,points,hits,tries,combo,record,mode,running,paused,ended,aim,quality,swishT,made,delay,toast,sweet,turn,worth,charge,pressed,life
let best=0
try{best=+localStorage.sunsetBest||0}catch{}
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),pad=x=>String(x).padStart(2,'0')
let slam=null,relocate=null
let dunkDemo=new URLSearchParams(location.search).get('demo')==='dunk'
let game='timed',selected='cpu',level=1,lobby=true,dueling=false,lives=3,spot=0
const modes={
 cpu:['人机单挑','先得 11 分获胜，篮下按 K 扣篮。','离筐 3 米内按 K 扣篮。<br>贴身按 J 抢断，预判出手按空格盖帽。<br>按 J 突破，蓄力时按 J 假投突破。<br>长按空格至绿区松开投篮。<br>投失后跑向落点，近球者拿到篮板。'],
 local:['双人对战','两人共用键盘，先得 11 分获胜。','P1 用 WASD、空格和 J<br>P2 用方向键、回车和斜杠 /<br>离筐 3 米内，P1 按 K、P2 按 L 扣篮。<br>长按投篮，防守时点按盖帽。<br>另一键用于突破或抢断。每回合 12 秒。'],
 spots:['五点三分','五个点各投 3 球，最后一球双倍得分。','每个点前两球各 1 分，最后一球 2 分。<br>投完自动换点，满分 20 分。'],
 timed:['限时挑战','60 秒自由跑位，争取最高得分。','首次出手开始计时，篮下按 K 扣篮。<br>三分线内 2 分，线外 3 分。'],
 survival:['三命生存','投失扣一条命，每次命中后自动换点。','每球根据距离得 2 或 3 分。<br>命中后换点，绿区逐步变窄。']
}
const rivalGroup=new T.Group()
scene.add(rivalGroup)
let rival=athlete(rivalGroup,true)
const duel=makeDuel({camera:cam,poses:[pose,rival],ball,keys,stick,tone,bounce,swish,message,over:duelOver})
const fixed=()=>game==='spots'||game==='survival'
function select(which){
 selected=which
 let choices=[...$('choices').children]
 choices.forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===which))
 document.querySelector('.eyebrow').textContent='PLAY · 0'+(Object.keys(modes).indexOf(which)+1)+' / 05'
 $('prompt').textContent=modes[which][1]
 $('levels').hidden=which!=='cpu'
 Array.from($('levels').children).slice(1).forEach((b,i)=>b.setAttribute('aria-pressed',level===i))
}
function home(){
 dunkDemo=false
 $('lobby').hidden=false;lobby=true;paused=ended=running=pressed=false;keys.clear();stick.set(0,0,0)
 $('overlay').hidden=$('meter').hidden=true
 document.body.className='home'
 rivalGroup.visible=true
 duel.init(true,level);duel.tick(0,true);select(selected)
}
function play(which){
 $('lobby').hidden=true;lobby=false;game=which;dueling=game==='local'||game==='cpu'
 document.body.className=(dueling?'duel ':'')+game
 rivalGroup.visible=dueling
 $('selfTag').textContent=game==='cpu'?'你':'P1'
 $('leftName').textContent='得分';$('rightName').textContent='连中'
 $('skillKey').textContent=dueling?'J':'Shift'
 $('skillKey').style.opacity=1
 $('skillText').textContent='加速';$('actionText').textContent='按住蓄力，松开投篮'
 $('dunk').hidden=false;$('shoot').textContent='长按投篮'
 $('status').style.color=''
 $('status').textContent=modes[game][0]
 $('restart').classList.remove('primary')
 $('restart').textContent='重新开始'
 reset()
 if(dueling){duel.init(game==='cpu',level);running=true}
 update(0)
}
function duelOver(ps,win,cpu){
 ended=true;running=false
 let score=ps[0].points+' : '+ps[1].points
 $('result').textContent=score
 $('title').textContent=cpu?(win?'惜败':'你赢了！'):(win?'P2 获胜':'P1 获胜')
 $('summary').innerHTML='抢断　'+ps[0].steals+' / '+ps[1].steals+'<br>盖帽　'+ps[0].blocks+' / '+ps[1].blocks+'<br>篮板　'+ps[0].boards+' / '+ps[1].boards
 showEnd()
}
function showEnd(){
 $('meter').hidden=$('resume').hidden=true;$('overlay').hidden=false
 $('restart').textContent='再来一局';$('restart').classList.add('primary')
 tone(515,730,.35,.11)
}
function place(){
 let a=game==='spots'?(spot-2)*.652:Math.sin(hits*2.196)*1.22
 let r=game==='spots'?7.2:3.75+((hits*3.13)%5.2)
 pos.set(Math.sin(a)*r,0,Math.cos(a)*r)
}
function bestKey(){return game==='timed'?'sunsetBest':'sunsetBest_'+game}
function hud(){
 if(dueling)return
 $('score').textContent=pad(points);$('streak').textContent=pad(combo)
 $('time').textContent=game==='spots'?(spot+1)+' / 5':game==='survival'?'♥ × '+lives:left>59?'01:00':'00:'+pad(Math.ceil(left))
 $('time').classList.toggle('urgent',game==='survival'?lives===1:game==='timed'&&left<=10)
 if(game==='spots')$('status').textContent='五点三分  ·  第 '+Math.min(15,tries+(mode==='flight'||mode==='return'?0:1))+' 球 / 15'+((tries+(mode==='flight'||mode==='return'?0:1))%3===0?'  ·  双倍球':'')
 if(game==='survival')$('status').textContent='三命生存  ·  第 '+(hits+1)+' 关'
}


function reset(){
 slam=null;document.body.classList.remove('readyDunk','tracking');keys.clear();stick.set(0,0,0);$('thumb').style.transform=''
 hold=phase=time=points=hits=tries=combo=record=delay=toast=turn=life=0
 shot=swishT=-1;left=60;mode='dribble';running=paused=ended=pressed=false
 lives=3;spot=0;relocate=null;best=0;try{best=+localStorage.getItem(bestKey())||0}catch{}
 pos.set(0,0,dunkDemo?2.6:7.36);if(fixed())place();vel.set(0,0,0);ball.rotation.set(.32,.19,.42)
 $('overlay').hidden=$('meter').hidden=true;$('feedback').style.opacity=0;hud()
}
function message(msg,extra=''){
 $('feedback').innerHTML=msg+(extra?'<b>'+extra+'</b>':'')
 toast=1.04;$('feedback').style.opacity=1
}
function pause(){
 if(ended)return
 paused=!paused;keys.clear();stick.set(0,0,0);$('thumb').style.transform=''
 $('overlay').hidden=!paused
 if(!paused)return
 if(dueling)duel.cancel()
 if(pressed){pressed=false;hold=0;$('meter').hidden=true}
 $('title').textContent='比赛暂停';$('result').textContent='';$('resume').hidden=false
 $('summary').innerHTML=modes[game][2]+(dueling?'':'<br>指针进入绿区时松开投篮。')
}
function finish(){
 ended=true;running=false
 best=Math.max(best,points);try{localStorage.setItem(bestKey(),best)}catch{}
 $('title').textContent=game==='spots'?'三分赛结束':game==='survival'?'挑战结束':'时间到'
 $('result').textContent=game==='spots'?points+' / 20':pad(points)
 $('summary').innerHTML='命中 '+hits+' / '+tries+' 球　 ·　 命中率 '+Math.round(100*hits/Math.max(1,tries))+'%<br>最多连中 '+record+' 球　 ·　 最高分 '+best
 showEnd()
}
function tryDunk(i){
 if(lobby||paused||ended||fixed())return
 audio()
 if(dueling){if(i===0||game==='local')duel.dunk(i);return}
 if(i||mode!=='dribble'||pressed||slam||!left)return
 if(!inReach(pos)){message('靠近篮筐至 3 米内');return}
 running=true;slam=new Dunk(pos,tone)
 mode='dunk';worth=2;tries++;made=false;life=0;delay=0
 document.body.classList.add('tracking')
}
function start(){
 audio()
 if(paused||ended||pressed||slam||mode!=='dribble'||shot>=0||!left)return
 running=pressed=true;hold=0;charge=0
 sweet=.72+.107*Math.sin(tries*2.38)
 aim=clamp(.145-(pos.length()-2)*.012,.052,.14)
 if(game==="survival")aim=Math.max(.031,aim*Math.pow(.925,hits))
 $('meter').hidden=false;let target=$('meter').children[1]
 target.style.bottom=(sweet-aim)*100+'%';target.style.height=aim*200+'%'
}
function release(){
 if(!pressed||paused)return
 pressed=false;$('meter').hidden=true
 quality=charge-sweet;shot=hold<.24?-1:0;mode=hold<.24?'prepare':'jump'
 worth=game==='spots'?(tries%3===2?2:1):valueAt(pos)
 tone(470,730,.126,.056,'triangle')
}
function fire(){
 document.body.classList.add('tracking');mode='flight';made=false;life=0;tries++
 let err=Math.sign(quality)*Math.max(0,Math.abs(quality)-aim)
 launchBall(flight,pos,ball.position,err)
 if(Math.abs(quality)<=aim)message('完美出手')
 else message(quality<0?'出手偏早':'出手偏晚')
}
function simulate(dt){
 life+=dt
 let p=ball.position
 if(stepBall(p,flight,dt,made,tone)){
 made=true;hits++;combo++;points+=worth;record=Math.max(record,combo);hud();swishT=0

 swish();tone(660,660,.21,.115);tone(990,990,.34,.095,'sine',.1)
 message(slam?'单手暴扣':Math.abs(quality)<=aim?'空心命中':'命中','+'+worth)
 }
 if(p.y<.122||life>3.85){
 if(!made){combo=0;if(game==='survival')lives--;message(game==='survival'?'失去一条命':'未命中');hud()}
 p.y=Math.max(.122,p.y);bounce();document.body.classList.remove('tracking');mode='return';delay=0;back.copy(p)
 if((game==='spots'&&tries===15)||!lives){finish();return}
 if((game==='spots'&&tries%3===0)||(game==='survival'&&made)){
 let from=pos.clone()
 if(game==='spots')spot=Math.floor(tries/3)
 place()
 relocate={r:from.length(),a:Math.atan2(from.x,from.z),endR:pos.length(),endA:Math.atan2(pos.x,pos.z)}
 pos.copy(from)
 }
 }
}
function update(dt){
 time+=dt
 if(toast>0){toast-=dt;if(toast<=0)$('feedback').style.opacity=0}
 if(lobby||dueling){
 let flick=duel.tick(dt,lobby)
 shadow.position.set(ball.position.x,.013,ball.position.z)
 shadow.material.opacity=.82/(1+ball.position.y*1.35)
 world(cam,flick,duel.isDunk())
 return
 }
 if(running&&game==='timed'&&left>0){
 left=Math.max(0,left-dt);hud()
 if(!left&&pressed){pressed=false;hold=0;$('meter').hidden=true}
 }
 if(!left&&(mode==='return'||mode==='dribble')){finish();return}
 let dir=V((+keys.has('KeyD'))-(+keys.has('KeyA')),0,(+keys.has('KeyS'))-(+keys.has('KeyW'))).add(stick)
 if(dir.length()>1)dir.normalize()
dir.applyAxisAngle(V(0,1,0),Math.atan2(pos.x,pos.z)*.81)
 let canMove=!slam&&!fixed()&&!pressed&&shot<0&&mode!=='prepare'
 let target=dir.multiplyScalar(canMove?(keys.has('ShiftLeft')||keys.has('ShiftRight')||stick.length()>.94?4.98:3.15):0)
 vel.lerp(target,1-Math.exp(-dt*(canMove?13:23)))
 pos.addScaledVector(vel,dt);pos.x=clamp(pos.x,-7.04,7.04);pos.z=clamp(pos.z,.62,11.15)
 if(pos.length()<1.83)pos.setLength(1.83)
 if(slam){
 if(mode==='return'){
 const f=clamp((delay+dt)/.47)
 pos.copy(slam.landing).lerp(slam.reset,f*f*(3-2*f))
 vel.copy(slam.reset).sub(slam.landing).multiplyScalar(6*f*(1-f)/.47)
 }else slam.advance(dt,pos)
 }
 const dunkReady=game==='timed'&&mode==='dribble'&&!pressed&&inReach(pos)
 document.body.classList.toggle('readyDunk',dunkReady)
 if(dunkDemo&&!running){
  const touch=matchMedia('(pointer: coarse), (max-width: 700px)').matches
  const tip=dunkReady?(touch?'点右侧「扣篮」开始':'按 K 扣篮开始'):'靠近篮筐至 3 米内'
  if($('status').textContent!==tip)$('status').textContent=tip
 }else if(dunkDemo&&$('status').textContent!==modes.timed[0])$('status').textContent=modes.timed[0]
 if(relocate&&mode==='return'){
 let u=clamp((delay+dt)/.47);u=u*u*(3-2*u)
 let a=T.MathUtils.lerp(relocate.a,relocate.endA,u),r=T.MathUtils.lerp(relocate.r,relocate.endR,u)
 pos.set(Math.sin(a)*r,0,Math.cos(a)*r)
 }
 let yaw=slam?.yaw??Math.atan2(pos.x,pos.z)
 if(pressed){
 hold+=dt
 let u=hold%2
 charge=u<1?u:2-u
 let m=$('meter');m.classList.toggle('ready',Math.abs(charge-sweet)<=aim);m.children[0].style.height=100*charge+'%';m.children[2].style.bottom=100*charge+'%'
 }
 if(mode==='prepare'){hold+=dt;if(hold>=.24){mode='jump';shot=0}}
 if(shot>=0){shot+=dt;if(shot>=1)shot=-1}
 if(!pressed&&mode==='dribble'){
 phase+=dt*(1.36+vel.length()*.147)
 if(phase>=1){phase%=1;bounce()}
 }else if(pressed||mode==='prepare')phase=T.MathUtils.lerp(phase,.5,1-Math.exp(-dt*6))
 let pass=mode==='return'?clamp(delay/.47):mode==='dribble'?clamp((delay-.47)/.22+1):0
 if(mode==='dribble'&&delay>0)delay=Math.max(0,delay-dt)
 let hand=pose(dt,pos,yaw,vel,time,phase,hold,shot,pass,mode==="flight"||mode==="return",null,mode==='return'?null:slam)
 if(mode==='dunk'){
 ball.position.copy(hand)
 if(slam.ready){slam.release(flight);mode='flight'}
 }else if(mode==='dribble'||mode==='prepare'||mode==='jump'){
 ball.position.copy(hand);ball.rotation.x-=dt*(2+vel.length())
 if(shot>=.34){fire();hold=0}
 }else if(mode==='flight'){
 ball.rotation.x+=dt*8
 let n=Math.ceil(dt*220);for(let i=0;i<n&&mode==='flight';i++)simulate(dt/n)
 if(slam&&mode==='return'){
 slam.landing=pos.clone()
 slam.reset=V(Math.sin(yaw),0,Math.cos(yaw)).multiplyScalar(1.92)
 slam.focus=0
 }
 }else{
 delay+=dt
 let t=clamp(delay/.47)
 ball.position.copy(back).lerp(hand,t);ball.position.y+=3*t*(1-t)
 ball.rotation.x-=dt*9
 if(t===1){mode='dribble';phase=.49;delay=.47;relocate=null;slam=null;hud()}
 }
 shadow.position.set(ball.position.x,.013,ball.position.z)
 shadow.material.opacity=.82/(1+ball.position.y*1.35)
 let zoom=clamp((6-pos.length())/4),camYaw=yaw*.81
 let offset=V(cam.aspect<1?.25:1.32,0,5.16+zoom*.84).applyAxisAngle(V(0,1,0),camYaw)
 let eye=pos.clone().add(offset);eye.y=2.38+zoom*.03
 let high=mode==='flight'?clamp((ball.position.y-3.2)/1.3):0
 turn=T.MathUtils.lerp(turn,high,1-Math.exp(-dt*7))
 let center=pos.clone().multiplyScalar(.51)
 let view=slam||!time||dt===0?eye:cam.position
 center.y=view.y-Math.hypot(center.x-view.x,center.z-view.z)*((cam.aspect<1?.104:.15)-zoom*.05-turn*.124)
 slam?.frame(eye,center,cam.aspect<1)
 if(!time||dt===0)cam.position.copy(eye)
 else cam.position.lerp(eye,1-Math.exp(-dt*(fixed()?36:slam?16:10)))
 cam.lookAt(center);cam.updateMatrixWorld()
 if(pressed){
 let p=pos.clone().add(V(.91,1.26,0).applyQuaternion(cam.quaternion)).project(cam);p.x=clamp(p.x,-.87,.87)
 $('meter').style.left=(1+p.x)*50+'%';$('meter').style.top=(1-p.y)*50+'%'
 }
 if(swishT>=0)swishT+=dt
 world(cam,swishT<0?0:Math.sin(swishT*20)*Math.exp(-swishT*4),!!slam)
}
function sound(){
 audio();muted=!muted;$('sound').classList.toggle('mute',muted);$('sound').setAttribute('aria-label',muted?'开启声音':'关闭声音');tone(760,790,.13,.07)}
function control(i,down){
 if(lobby||paused||ended)return
 if(down)audio()
 if(dueling){if(i===0||game==='local')duel.shoot(i,down)}
 else if(!i){if(down)start();else release()}
}
function ability(i){
 if(!lobby&&!paused&&!ended&&dueling&&(!i||game==='local'))duel.skill(i)
}
function launch(){audio();play(selected)}
$('sound').onclick=sound;$('pause').onclick=$('resume').onclick=pause
$('restart').onclick=()=>play(game)
$('modeButton').onclick=home
$('modeButton').title='返回玩法选择'
$('backHome').onclick=home
$('play').onclick=launch
Array.from($('choices').children).forEach(b=>b.onclick=()=>select(b.dataset.mode))
Array.from($('levels').children).slice(1).forEach((b,i)=>b.onclick=()=>{level=i;select(selected)})
addEventListener('keydown',e=>{
 if(['Space','Enter','Slash','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()
 if(e.repeat)return
 if(e.code==='KeyM')sound()
 if(lobby){
 let names=Object.keys(modes),index=names.indexOf(selected)
 if(e.code==='ArrowUp'||e.code==='ArrowDown')select(names[(index+(e.code==='ArrowUp'?4:1))%5])
 if(/^Digit[1-5]$/.test(e.code))select(names[+e.code.slice(-1)-1])
 if(e.code==='Enter'||e.code==='Space')launch()
 return
 }
 if(ended){if(e.code==='Space'||e.code==='Enter')play(game);if(e.code==='Escape')home();return}
 if(e.code==='Escape'||e.code==='KeyP'){pause();return}
 if(paused)return
 keys.add(e.code)
 if(e.code==='Space'||e.code==='Enter')control(+(e.code==='Enter'),true)
 if(e.code==='KeyK'||e.code==='KeyL')tryDunk(+(e.code==='KeyL'))
 if(e.code==='KeyJ'||e.code==='Slash')ability(+(e.code==='Slash'))
})
addEventListener('keyup',e=>{
 if(keys.delete(e.code)&&(e.code==='Space'||e.code==='Enter'))control(+(e.code==='Enter'),false)
})
function lost(){keys.clear();if(!lobby&&running&&!paused&&!ended)pause()}
addEventListener('blur',lost);document.addEventListener('visibilitychange',()=>{if(document.hidden)lost()})
$('dunk').onpointerdown=()=>tryDunk(0)
$('skill').onpointerdown=()=>ability(0)
for(let b of [$('shoot'),$('court')]){
 b.onpointerdown=e=>{if(e.button===0){b.setPointerCapture(e.pointerId);control(0,true)}}
 b.onpointerup=b.onpointercancel=()=>control(0,false)
}


let joystick=$('stick')
function drag(e){
 if(!joystick.hasPointerCapture(e.pointerId))return
 let r=joystick.getBoundingClientRect()
 stick.set((e.clientX-r.left-r.width/2)/38,0,(e.clientY-r.top-r.height/2)/38).clampLength(0,1)
 $('thumb').style.transform='translate('+stick.x*30+'px,'+stick.z*30+'px)'
}
joystick.onpointerdown=e=>{joystick.setPointerCapture(e.pointerId);drag(e)}
joystick.onpointermove=drag
joystick.onlostpointercapture=()=>{stick.set(0,0,0);$('thumb').style.transform=''}
if(dunkDemo){
 selected='timed'
 play(selected)
}else{
 home()
 update(0)
}
let last=performance.now()
function frame(now){
 let dt=clamp((now-last)/1000,0,.12);last=now
 if(!paused&&!ended){let n=Math.ceil(dt*60);for(let i=0;i<n&&!ended;i++)update(dt/n)}
 renderer.render(scene,cam);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
