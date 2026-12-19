const resource=name=>new URL(name,import.meta.url).href
import {course,tracks,sorted,grid,step,time,views,colors,clamp} from './sim.mjs'
import {render3D} from './world.mjs'
import {prepare} from './assets.mjs'
import {openGarage} from './garage.mjs'
import {fleet} from './fleet.mjs'
import {kits} from './sim.mjs'
let model=Number(localStorage.getItem('vrHull'))||0,garageClose,skillUntil=0,previousKit=-1,priorCool=0
const ready=new Set(),badModels=new Set()
function preload(i){
 prepare(i).then(()=>ready.add(i)).catch(e=>{console.error(e);badModels.add(i)})
}
import {render2D} from './top.mjs'
const $=q=>document.querySelector(q),on=(id,fn)=>$('#'+id).onclick=fn
const pref=JSON.parse(localStorage.getItem('vr1')||'{}')
let {index=0,laps=3,view=0,sound=true,quality=matchMedia('(pointer:coarse)').matches?0:1,nick=''}=pref
function save(){localStorage.setItem('vr1',JSON.stringify({index,laps,view,sound,quality,nick}))}
const courses=tracks.map((_,i)=>course(i))
let r,c,id=0,paused=false,online=false,socket,latest,afterClose,toast,done=false
let keys={},lastInput='',audio,engine,gain,lastCount,lastHit=0,turbine,wind,filter
const beep=(freq=550,duration=.08)=>{
 if(!sound||!audio)return
 const tone=audio.createOscillator(),g=audio.createGain()
 tone.frequency.value=freq;tone.connect(g);g.connect(audio.destination)
 g.gain.value=.07;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration)
 tone.start();tone.stop(audio.currentTime+duration)
}
function enable(){
 if(!audio&&window.AudioContext){
  audio=new AudioContext();engine=audio.createOscillator();gain=audio.createGain()
  engine.type='triangle';engine.connect(gain);gain.connect(audio.destination);gain.gain.value=0;engine.start()
  const tone=audio.createGain();tone.gain.value=.27;tone.connect(gain)
  turbine=audio.createOscillator();turbine.type='sawtooth';turbine.connect(tone);turbine.start()
  const noise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate)
  const samples=noise.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
  wind=audio.createGain();wind.connect(gain);filter=audio.createBiquadFilter()
  filter.type='lowpass';filter.connect(wind)
  const src=audio.createBufferSource();src.buffer=noise;src.loop=true;src.connect(filter);src.start()
 }
 if(audio?.state==='suspended')audio.resume()
}
document.addEventListener('click',e=>{enable();if(e.target.closest('button'))beep(710)},true)
function notice(msg){
 clearTimeout(toast);$('#notice').hidden=false;$('#notice').textContent=msg
 toast=setTimeout(()=>$('#notice').hidden=true,2500)
}
function modal(title,html,close=hide){
 $('#overlay').hidden=false;$('#box h2').textContent=title;$('#content').innerHTML=html
 $('#dismiss').hidden=!close;afterClose=close
}
function hide(){$('#overlay').hidden=true;afterClose=null}
on('dismiss',()=>afterClose?.())
function garage(){
 garageClose=openGarage(model,index,i=>{
  model=i;localStorage.setItem('vrHull',i);menu()
  if($('#roomHull'))$('#roomHull').textContent='机库 · '+fleet[model][1]
 },()=>garageClose=null)
}
on('hangar',garage)
function menu(){
 $('#hangar img').src=resource('falcon'+model+'-1.png')
 $('#hangar span').textContent='机库 · '+fleet[model][1]
 preload(index)
 save()
 $('#audio use').setAttribute('href',sound?'#sound':'#mute')
 $('#prefView span').textContent=views[view]
 $('#routeIndex').textContent='0'+(index+1)+' / 03'
 $('#routeName strong').textContent=tracks[index]
 $('#routeName small').textContent=(courses[index].L/1000).toFixed(2)+' KM　/　'+laps+' 圈'
 const g=$('#map').getContext('2d'),pts=courses[index].frames.map(a=>a.p)
 const x=pts.map(p=>-p.z),y=pts.map(p=>p.x),l=Math.min(...x),u=Math.min(...y),w=Math.max(...x)-l,h=Math.max(...y)-u
 g.clearRect(0,0,210,130);g.beginPath()
 for(let i=0;i<x.length;i+=4)g.lineTo(12+186*(x[i]-l)/w,12+105*(y[i]-u)/h)
 g.closePath();g.strokeStyle='#fff';g.lineWidth=5;g.stroke()
 g.beginPath();g.arc(12-186*l/w,12-105*u/h,8,0,7);g.fillStyle='#ff671b';g.fill()
}
on('prev',()=>{index=(index+2)%3;menu()})
on('next',()=>{index=(index+1)%3;menu()})
on('audio',()=>{sound=!sound;menu();beep()})
on('settings',()=>{
 const options=(arr,val)=>arr.map((s,i)=>'<option value="'+i+'" '+(i===val?'selected':'')+'>'+s+'</option>').join('')
 modal('比赛设置',`<label>比赛圈数<select id="laps">${options(['1 圈','2 圈','3 圈'],laps-1)}</select></label>
 <label>默认视角<select id="view">${options(views,view)}</select></label>
 <label>3D 画质<select id="quality">${options(['流畅','高清'],quality)}</select></label>
 <p>本赛道最佳单圈　${time(localStorage.getItem('best'+index)*1||null)}</p>
 <button class="hot" id="apply">保存设置</button>`)
 on('apply',()=>{laps=Number($('#laps').value)+1;view=Number($('#view').value);quality=Number($('#quality').value);menu();hide()})
})
on('help',()=>modal('操作指南',`<p>飞行器自动前进。穿过橙色箭头可瞬间提速并补充能量，避开红色路障和两侧护栏。</p>
<p>方向键 ← → 或 A / D 转向，↑ 或 W 压满油门，↓ 或 S 刹车。按住空格消耗能量加速，松开后逐渐恢复。</p>
<p>按 C 切换视角，Esc 打开比赛菜单。手机可同时转向和加速。穿过彩色拾取点可更换机械附件，按 E 或点技能键释放，冷却 7 秒。</p>
${kits.map(k=>'<p>'+k[1]+'　'+k[3]+'</p>').join('')}
<p>局域网比赛由房主设置赛道和圈数，其他玩家使用同一 Wi-Fi 扫码加入。联机时打开菜单不会暂停比赛。</p>`))
function cycle(){
 view=(view+1)%4;menu()
 if(r){notice(views[view]);draw()}
}
on('prefView',cycle);on('cameraBtn',cycle)
function start(race,idx,slot,net){
 preload(idx);previousKit=-1;priorCool=0;skillUntil=0
 hide();r=race;c=courses[idx];id=slot;online=net;paused=false;done=false;keys={};lastInput='';latest=null;lastCount='';lastHit=0
 $('#home').hidden=true;$('#hud').hidden=false;$('#notice').hidden=true
 draw();last=performance.now();acc=0
}
const solo=()=>start(grid([nick||'玩家'],laps,[model]),index,0,false)
on('solo',solo)
function quit(){
 if(socket){const old=socket;socket=null;old.close()}
 r=null;online=false;paused=false;latest=null;keys={}
 $('#hud').hidden=true;$('#home').hidden=false;hide();menu()
 if(gain)gain.gain.value=0
}
function pause(){
 if(!r||done)return
 if(!$('#overlay').hidden){afterClose?.();return}
 paused=!online;keys={};sendInput()
 const resume=()=>{paused=false;last=performance.now();hide()}
 modal(online?'比赛进行中':'已暂停',`<p>${tracks[c.index]} · ${r.laps} 圈　${online?'联机比赛继续计时':''}</p>
 <button class="hot" id="resume">继续比赛</button>${online?'':'<button id="again">重新开始</button>'}<button id="exit">退出比赛</button>`,resume)
 on('resume',resume);on('exit',quit);if(!online)on('again',solo)
}
on('pause',pause)
function finish(){
 done=true;keys={};beep(1150,.55)
 const me=r.players[id],best=Number(localStorage.getItem('best'+c.index))||Infinity
 if(me.best<best)localStorage.setItem('best'+c.index,me.best)
 modal('完赛  ·  第 '+(sorted(r).indexOf(me)+1)+' 名',`<p>${tracks[c.index]}　最佳单圈 ${time(me.best)} ${me.best<best?'　新纪录':''}</p>
 <div id="results"></div>${online?'<p>所有玩家完赛后自动返回房间</p>':'<button class="hot" id="again">再来一场</button>'}<button id="exit">返回主菜单</button>`,null)
 on('exit',quit);if(!online)on('again',solo)
 results()
}
function results(){
 const list=$('#results')
 if(!list)return
 list.replaceChildren()
 for(const p of sorted(r)){
  const el=document.createElement('div');el.className='row'+(p.id===id?' mine':'')
  el.textContent=(list.children.length+1)+'　'+p.name+(p.ai?' · AI':'')
  const t=document.createElement('span');t.textContent=p.finish?time(p.finish):'比赛中';el.append(t);list.append(el)
 }
}
function lan(code=''){
 if(document.documentElement.hasAttribute('data-trial')){
  modal('局域网联机',`<p>网页版可以直接开始单人竞速。多人比赛需要一台电脑主持房间。</p>
   <p>下载并解压 Windows 版，双击「启动游戏.cmd」创建房间。其他玩家连上同一 Wi-Fi 后，用手机扫描房间二维码。</p>
   <a class="hot" style="padding:13px;text-align:center;text-decoration:none;font-weight:bold" href="https://github.com/shfzhangjian/AI_GTA/releases/download/vector-rush-v1.0.0/VectorRush-Windows.zip">下载 Windows 联机版</a>
   <button id="trialSolo">开始单人竞速</button>`)
  on('trialSolo',solo)
  return
 }
 modal('局域网联机',`<label>昵称<input id="nick" placeholder="飞行员" maxlength="10"></label><p>创建比赛　${tracks[index]} · ${laps} 圈 · 最多 8 人</p>
 <button id="create" class="hot">创建房间</button><div class="flex"><input id="code" inputmode="numeric" maxlength="4" placeholder="4 位房间号"><button id="join">加入房间</button></div><div id="joinVia"></div>`,quit)
 $('#nick').value=nick;$('#code').value=code
 $('#create').insertAdjacentHTML('beforebegin','<button id="roomHull">机库 · '+fleet[model][1]+'</button>')
 on('roomHull',garage)
 on('create',()=>connect('create'));on('join',()=>connect('join'))
 if(!code)qr('')
}
async function qr(code){
 const target=$('#joinVia')
 try{
 const list=await (await fetch('/lan?room='+code)).json()
 list.forEach(({qr,url})=>{
  const row=document.createElement('div');row.className='flex'
  const img=new Image();img.src=qr
  const p=document.createElement('p');p.textContent='同一 Wi-Fi 下扫码'+(code?'加入房间':'打开游戏')
  const small=document.createElement('small');small.textContent=url;p.append(document.createElement('br'),small);row.append(img,p);target.append(row)
 })
 }catch{target.textContent='未能获取局域网地址'}
}
function send(data){if(socket?.readyState===1)socket.send(JSON.stringify(data))}
function connect(type){
 const code=$('#code').value.trim()
 if(type==='join'&&!/^\d{4}$/.test(code))return notice('请输入 4 位房间号')
 nick=$('#nick').value.trim();save()
 socket?.close()
 const ws=socket=new WebSocket('ws://'+location.host)
 ws.onopen=()=>{if(ws===socket)send({type,index,laps,nick,code,model})}
 ws.onclose=()=>{if(ws===socket){quit();notice('连接已断开，请重新加入房间')}}
 ws.onmessage=e=>{
  if(ws!==socket)return
  const m=JSON.parse(e.data)
  if(m.type==='error'){notice(m.message);socket=null;ws.close()}
  if(m.type==='lobby'){
   preload(m.index)
   r=null;online=false;$('#hud').hidden=true;$('#home').hidden=false
   modal('联机房间',`<div class="rail"><strong>${m.code}</strong> ${tracks[m.index]} · ${m.laps} 圈</div><p>已加入 ${m.names.length} / 8　不足 6 人由 AI 补位</p><div id="members"></div>
   ${m.host?'<div id="joinVia"></div><button class="hot" id="start">开始比赛</button>':'<p>等待房主开始比赛…</p>'}<button id="leave">退出房间</button>`,quit)
   m.names.forEach((name,i)=>{
    const el=document.createElement('div');el.className='row';el.style.color=colors[i];el.textContent=(i+1)+'　'+name+' · '+fleet[m.models[i]][1]+(i===0?'　房主':'');$('#members').append(el)
   })
   on('leave',quit)
   if(m.host){qr(m.code);on('start',()=>send({type:'start'}))}
  }
  if(m.type==='start')start(m.race,m.index,m.id,true)
  if(m.type==='sync'&&online)latest={race:m.race,stamp:performance.now()}
 }
}
on('online',()=>lan())
const keymap={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'boost',KeyS:'brake',ArrowDown:'brake',KeyW:'gas',ArrowUp:'gas'}
function input(){return {skill:performance.now()<skillUntil,turn:Number(!!keys.right)-Number(!!keys.left),brake:!!keys.brake,boost:!!keys.boost,gas:!!keys.gas||matchMedia('(pointer:coarse)').matches}}
function activate(){
 if(!r||paused||done||r.players[id].cool||r.players[id].kit<0)return
 skillUntil=performance.now()+200;sendInput()
}
on('skill',activate)
function sendInput(){
 const data=input(),str=JSON.stringify(data)
 if(online&&str!==lastInput){send({type:'input',...data});lastInput=str}
}
for(const event of ['keydown','keyup'])window.addEventListener(event,e=>{
 if(garageClose){if(e.code==='Escape')garageClose();return}
 if(e.code==='Escape'&&event==='keydown'&&!e.repeat){if(afterClose)afterClose();else pause();return}
 if(e.code==='KeyE'&&event==='keydown'&&!e.repeat)activate()
 if(!r||done||!$('#overlay').hidden)return
 if(e.code==='KeyC'&&event==='keydown'&&!e.repeat)cycle()
 if(keymap[e.code]){e.preventDefault();keys[keymap[e.code]]=event==='keydown';sendInput()}
})
for(const btn of document.querySelectorAll('#controls [data-key]')){
 const change=on=>{keys[btn.dataset.key]=on;btn.classList.toggle('pressed',on);sendInput()}
 btn.onpointerdown=e=>{e.preventDefault();btn.setPointerCapture(e.pointerId);change(true)}
 btn.onlostpointercapture=btn.onpointercancel=btn.onpointerup=()=>change(false)
}
window.addEventListener('blur',()=>{keys={};sendInput();if(r&&!online&&!paused&&!done)pause()})
function draw(){
 const p=r.players[id]
 if(view!==3&&badModels.has(c.index)){view=3;notice('3D 文件未加载，已切换至 2D')}
 if(view!==3&&!ready.has(c.index)){$('#count').textContent='加载中';return}
 if(view!==3){
  try{render3D($('#gl'),c,r,id,view,quality)}
  catch(e){console.error(e);view=3;notice('3D 初始化失败，已切换至 2D')}
 }
 $('#gl').hidden=view===3;$('#top').hidden=view!==3;$('#cockpit').hidden=view!==1
 if(view===3)render2D($('#top'),c,r,id)
 $('#cameraBtn span').textContent=views[view]
 $('#rank').textContent=sorted(r).indexOf(p)+1;$('#total').textContent='/ '+r.players.length
 $('#lap').textContent=clamp(Math.floor(p.s/c.L)+1,1,r.laps)+' / '+r.laps
 $('#time').textContent=time(p.finish??Math.max(0,r.elapsed));$('#best').textContent=time(p.best)
 $('#speed b').textContent=Math.round(p.v*3.6);$('#speed i').style.width=p.energy+'%'
 $('#progress div').style.width=clamp(p.s/(r.laps*c.L)*100,0,100)+'%'
 const count=r.elapsed<0?String(Math.ceil(-r.elapsed)):r.elapsed<.72?'GO!':''
 if(count!==lastCount&&count)beep(count==='GO!'?980:485,.18)
 lastCount=count;$('#count').textContent=count
 if(p.hit>lastHit+.2)beep(96,.2)
 lastHit=p.hit
 const kit=kits[p.kit],btn=$('#skill')
 if(p.kit!==previousKit){beep(850,.18);previousKit=p.kit}
 if(p.cool>priorCool+1)beep(1300,.29)
 priorCool=p.cool
 btn.disabled=!kit||!!p.cool||!!p.stun
 btn.style.borderColor=kit?.[2]||'#fff4'
 btn.textContent=!kit?'等待拾取':p.stun?'受到干扰':kit[1]+(p.active?' · 生效中':p.cool?' · '+p.cool.toFixed(1)+'s':' [E]')
 $('#flash').style.boxShadow=p.stun?'inset 0 0 16vh #c451ffb0':p.hit?'inset 0 0 15vh #ff2e16a1':p.jet?'inset 0 0 14vh #00bfff85':''
 if(p.finish!=null&&!done)finish()
}
let last=performance.now(),acc=0
function tick(now){
 requestAnimationFrame(tick)
 const dt=clamp((now-last)/1000,0,.25);last=now
 if(gain){
  gain.gain.value=sound&&r&&!paused&&!done?.054:0
  if(r){
   const p=r.players[id]
   engine.frequency.setTargetAtTime(45+p.v*.78,audio.currentTime,.08)
   turbine.frequency.setTargetAtTime(98+p.v*2.3+(p.jet?146:0),audio.currentTime,.1)
   wind.gain.value=p.v/60
   filter.frequency.value=390+p.v*7+(p.jet?3100:0)
  }
 }
 if(!r||paused)return
 if(online)sendInput()
 if(online&&latest){
  const snap=latest.race,extra=clamp((now-latest.stamp)/1000,0,.095)
  r={...snap,players:snap.players.map(p=>p.finish||snap.elapsed<0?p:{...p,s:p.s+extra*p.v,x:p.x+extra*p.vx})}
 }else if(!online){
  if(view!==3&&!ready.has(c.index)&&!badModels.has(c.index))return
  acc+=dt
  while(acc>=1/60){step(r,c,[input()],1/60);acc-=1/60}
 }
 if(!done)draw()
 else if($('#results')&&now%250<dt*1000)results()
}
menu();requestAnimationFrame(tick)
const invitation=new URLSearchParams(location.search).get('room')
if(invitation&&!document.documentElement.hasAttribute('data-trial')){lan(invitation);history.replaceState({},'','/')}
