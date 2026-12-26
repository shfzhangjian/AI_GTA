(()=>{
'use strict'
const {Battle,Renderer,Formation,ships,maps,clamp,world,road,craft,rect}=Raid
const $=id=>document.getElementById(id),show=(id,on=true)=>$(id).hidden=!on
const icons={
 plane:'M7 0h2v2h1v4l6 4v2l-6-2v3l2 2v1H4v-1l2-2v-3l-6 2v-2l6-4V2h1z',
 team:'M3 2h4v1h1v4H7v1H3V7H2V3h1zM1 10h2V9h4v1h2v1h1v4H0v-4h1zM10 3h4v1h1v3h-1v1h-4zM10 9h4v1h2v5h-5v-5h-1z',
 book:'M0 2h6v1h4V2h6v12h-6v1H6v-1H0zM2 4v8h4v1h1V5H6V4zM9 5v8h1v-1h4V4h-4v1z',
 full:'M1 1h6v2H3v4H1zM9 1h6v6h-2V3H9zM1 9h2v4h4v2H1zM13 9h2v6H9v-2h4z',
 sound:'M0 5h3V4h1V3h2V2h2v12H6v-1H4v-1H3v-1H0zM10 5h1v1h1v4h-1v1h-1zM12 2h1v1h1v2h1v6h-1v2h-1v1h-1v-2h1V4h-1z',
 mute:'M0 5h3l5-4v14l-5-4H0zM10 5h2v2h2V5h2v2h-2v2h2v2h-2V9h-2v2h-2V9h2V7h-2z',
 pause:'M3 2h4v12H3zM10 2h4v12h-4z'
}
const svg=k=>'<svg class="icon" viewBox="0 0 16 16"><path fill-rule="evenodd" d="'+icons[k]+'"/></svg>'
for(let e of document.querySelectorAll('[data-icon]'))e.innerHTML=svg(e.dataset.icon)
function title(){
 const c=$('logo').getContext('2d'),src=Raid.surface(56,19),z=src.getContext('2d')
 z.font='12px Pixel';z.textBaseline='middle'
 ;[...'空袭先锋'].forEach((a,i)=>z.fillText(a,i*13+2,9))
 const d=z.getImageData(0,0,56,19).data,pts=[]
 for(let y=0;y<19;y++)for(let x=0;x<56;x++)if(d[(x+y*56)*4+3]>100)pts.push([x,y])
 const top=Math.min(...pts.map(p=>p[1])),base=Math.max(...pts.map(p=>p[1]))
 c.clearRect(0,0,224,76)
 for(let [n,off,col] of [[5,7,'#06172e'],[5,0,'#06172e'],[2,6,'#133955'],[1,4,'#427199'],[0,0,'']]){
  for(let [x,y] of pts){
   let warm=x>=28,f=(y-top)/(base-top)
   let color=warm?(f<.2?'#fff493':f<.55?'#ffda44':f<.86?'#ffad21':'#ff8022'):(f<.55?'#fffde9':f<.86?'#e5f3f6':'#b7dded')
   rect(c,col||color,4*x-n,9+(y-top)*4+off-n,5+n*2,5+n*2)
  }
 }
}
document.fonts.load('12px Pixel').then(title)
const get=(k,d)=>{try{return localStorage.getItem('raid.'+k)??d}catch{return d}}
const save=(k,v)=>{try{localStorage.setItem('raid.'+k,v)}catch{}}
const safe=v=>String(v).replace(/[^\p{L}\p{N}_-]/gu,'').slice(0,8)
let audioCtx,sounds={},muted=get('mute','0')==='1'
function unlock(){
 if(muted||!window.AudioContext)return
 if(audioCtx){audioCtx.resume().catch(()=>{});return}
 audioCtx=new AudioContext()
 for(let k of ['gun','launch','blast','heavy']){
  fetch('media/'+k+'.wav').then(r=>r.arrayBuffer()).then(buf=>audioCtx.decodeAudioData(buf)).then(s=>sounds[k]=s).catch(()=>{})
 }
}
function play(k,n,d){
 if(muted||!audioCtx||d>540)return
 let name=k==='gun'?'gun':k==='fly'?'launch':n>=1.6?'heavy':'blast',buf=sounds[name]
 if(!buf)return
 let s=audioCtx.createBufferSource(),g=audioCtx.createGain()
 s.buffer=buf;s.playbackRate.value=(k==='hit'?1.7:1)*(.9+Math.random()*.23)
 g.gain.value=(k==='gun'?.12:.32)*Math.max(.09,1-d/475)
 s.connect(g);g.connect(audioCtx.destination);s.start()
}
document.addEventListener('pointerdown',unlock,{once:true})
$('sound').innerHTML=svg(muted?'mute':'sound')
$('sound').onclick=()=>{muted=!muted;save('mute',+muted);$('sound').innerHTML=svg(muted?'mute':'sound');unlock()}
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('请使用浏览器的全屏模式')}}
let ship=clamp(+get('ship',0)||0,0,2),map=0,me=1,screen='home',address=[],pilot=safe(get('name','')),paused=false
let sim=null,state=null,prevState=null,incoming=null,lastSnap=0,frame=0,seq=0,stale={}
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
const view=new Renderer($('field'),$('map'),play)
const net=new Formation(change,packet,(msg,soft)=>{
 if(!soft){home();toast(msg)}else toast(msg)
})
let timer
function toast(msg){clearTimeout(timer);$('toast').textContent=msg;show('toast');timer=setTimeout(()=>show('toast',false),3100)}
function menu(on){for(let i of ['home','version','utility'])show(i,on)}
function dialog(key,name,sub,html,back,small=false){
 screen=key;menu(false);show('overlay')
 let d=$('dialog');d.className=small?'small':''
 d.innerHTML='<header><h2>'+name+'<small>'+sub+'</small></h2>'+(back?'<button id="close">返回</button>':'')+'</header>'+html
 d.scrollTop=0
 if(back)$('close').onclick=back
}
function reset(){
 state=prevState=incoming=sim=null;paused=false;show('flight',false);clearKeys()
}
function home(){
 net.disconnect();reset();screen='home';show('overlay',false);menu(true);show('sky')
}
function manual(back=home){
 dialog('manual','飞行手册','FLIGHT MANUAL',
 '<h3>掩护绿色车队穿过三处检查点</h3><p>击毁黄色方框标出的雷达，车队才会继续前进。最后摧毁敌方指挥车并护送车队过线。车队被毁则任务失败。飞机被击落后 5 秒自动归队。</p>'+
 '<div class="manual">'+[['W A S D / 方向键','飞行移动'],['鼠标左键','瞄准射击'],['空格','自动索敌射击'],['右键 / E','专属副武器'],['Shift','加速闪避'],['Q','呼叫空袭'],['F','原地维修场'],['R / 中键','标记目标'],['Esc','菜单 / 暂停'],['M','开关音效']].map(([a,b])=>'<div><kbd>'+a+'</kbd>'+b+'</div>').join('')+'</div>'+
 '<p><span class="gold">战术提示　</span>固定翼和喷气机松开方向后仍会巡航。火力可独立瞄准。空袭与维修共享冷却，击毁敌人可缩短等待。炸油罐能引爆周围设施，机炮可击穿掩体。拾取绿色补给箱可修复机体。前两处检查点各可按 1 / 2 / 3 强化一次。</p>'+
 '<p><span class="gold">触屏　</span>横屏使用左侧摇杆移动，右侧开火自动瞄准，点战场指定目标。多人菜单不会暂停战斗。</p>',back)
}
function cards(){
 return '<div class="cards">'+ships.map((s,i)=>'<button data-ship="'+i+'" class="'+(ship===i?'chosen':'')+'"><canvas width="84" height="65"></canvas><strong>'+s.name+' · '+s.id+'</strong><small>'+s.type+'</small><span class="tag">'+s.ability+'</span></button>').join('')+'</div><p><span class="gold">'+ships[ship].ability+'　</span>'+ships[ship].note+'。耐久 '+ships[ship].hp+'　航速 '+ships[ship].speed+'</p>'
}
function levels(){
 return '<div class="levels">'+maps.map((m,i)=>'<button data-map="'+i+'" class="'+(map===i?'chosen':'')+'"><canvas width="58" height="42"></canvas><span>'+m.name+'<br><small>'+m.desc+'</small></span></button>').join('')+'</div>'
}
function hangar(){
 const r=net.room,host=!r||r.me===r.owner
 let team=r?'<div class="row"><span class="gold">'+maps[map].name+'　'+r.people.length+' / 4</span><p class="address">'+address.join('　')+'</p></div><div class="crew">'+[0,1,2,3].map(i=>{
  let u=r.people.find(a=>a.slot===i)
  return u?'<div style="color:'+Raid.palette[u.slot]+'"><span>'+u.name+(u.id===me?' (我)':'')+'</span><span>'+ships[u.ship].name+(u.id===r.owner?' · 房主':'')+'</span></div>':'<div class="empty">等待僚机加入…</div>'
 }).join('')+'</div>':''
 dialog('hangar',r?'小队 '+r.code:'选择座机',r?'CO-OP':'HANGAR',
 cards()+(host?levels():'')+team+
 '<footer><p>'+(host?'掩护车队 · 摧毁雷达 · 击败指挥车':'房主出击后全员同步起飞')+'</p>'+(host?'<button id="start" class="primary">开始出击 ▶</button>':'')+'</footer>',r?()=>{net.leave();lan()}:home)
 document.querySelectorAll('[data-ship]').forEach((btn,i)=>{
  let c=btn.firstChild.getContext('2d');c.imageSmoothingEnabled=false;c.translate(42,33);c.rotate(.75);c.drawImage(craft(i,ships[i].color),-40,-40,80,80)
  btn.onclick=()=>{ship=i;save('ship',i);if(r)net.post({type:'pick',ship});else hangar()}
 })
 document.querySelectorAll('[data-map]').forEach((btn,i)=>{
  let c=btn.firstChild.getContext('2d'),m=maps[i]
  for(let y=0;y<42;y++)for(let x=0;x<58;x++){
   let u=x*47,v=y*42,l=Raid.level(u,v,m)
   rect(c,Math.abs(v-road(u,m))<38?'#fff5c1':l<0?m.water[l<-100?0:2]:m.soil[l<50?0:(x*y)%3+2],x,y,1,1)
  }
  btn.onclick=()=>{map=i;if(r)net.post({type:'pick',map});else hangar()}
 })
 if(host)$('start').onclick=()=>{unlock();if(r)net.post({type:'start'});else begin()}
}
function lan(){
 if(location.protocol==='https:'){
  dialog('lan','局域网联机','','<p>网页支持单人试玩。联机时由一名玩家下载 Windows 版，解压并双击「开始游戏.cmd」。其他玩家在同一网络打开房主显示的网址即可。</p><br><a style="color:#ffcf56" href="../SkyRaid-Windows.zip" download>下载 Windows 联机版 ↓</a>',home,true);return
 }
 if(location.protocol==='file:'){
  dialog('lan','局域网联机','','<p>请双击游戏目录的「开始游戏.cmd」，在自动打开的浏览器页面创建房间。队友只需输入主机显示的局域网网址。</p>',home,true);return
 }
 dialog('lan','局域网联机','LOCAL CO-OP',
 '<div class="lanbox"><div class="row"><label>呼号　<input id="name" maxlength="8" placeholder="飞行员" value="'+pilot+'"></label><button class="primary" id="create" disabled>创建小队</button></div>'+
 '<div><p>让队友在同一局域网打开以下地址，选择本页的小队加入。</p><p id="ip" class="address"></p></div>'+
 '<div class="row"><h3>可加入的小队</h3><button id="refresh">刷新</button></div><div id="rooms"><p>连接房间服务…</p></div>'+
 '<div class="row"><input id="code" inputmode="numeric" placeholder="房间号" maxlength="4"><button id="join">加入小队</button></div></div>',home,true)
 $('name').oninput=e=>{pilot=safe(e.target.value);save('name',pilot)}
 $('create').onclick=()=>join()
 $('join').onclick=()=>{if(/^\d{4}$/.test($('code').value))join($('code').value);else toast('请输入四位房间号')}
 $('refresh').onclick=()=>net.connect()
 net.connect()
 fetch('/lan').then(r=>r.json()).then(d=>{
  address=d.ips.map(ip=>'http://'+ip+':'+d.port)
  if(!['localhost','127.0.0.1'].includes(location.hostname))address=[location.origin]
  if($('ip'))$('ip').textContent=address.join('　')||'未检测到可用局域网地址'
 }).catch(()=>toast('未获取到局域网地址'))
}
function join(code){net.post({type:code?'join':'create',code,ship,map,name:pilot})}
setInterval(()=>{if(screen==='lan'&&net.ws)net.post({type:'list'})},2400)
function change(r,prev){
 if(r.type==='list'){
  if(screen!=='lan'||!$('create'))return
  $('create').disabled=false
  $('rooms').innerHTML=r.rooms.map(a=>'<div class="roomline"><span>'+a.code+'　'+a.name+' · '+maps[a.map].name+'</span><button data-room="'+a.code+'" '+(a.n===4?'disabled':'')+'>加入 '+a.n+'/4</button></div>').join('')||'<p>还没有小队，创建房间邀请队友。</p>'
  document.querySelectorAll('[data-room]').forEach(e=>e.onclick=()=>join(e.dataset.room))
  return
 }
 me=r.me;map=r.map;ship=r.people.find(p=>p.id===me).ship
 if(!r.running){reset();hangar();return}
 if(!prev?.running)begin()
 else if(sim){
  sim.players=sim.players.filter(p=>r.people.some(u=>u.id===p.id));sim.say('僚机离队')
 }
}
function begin(){
 const r=net.room
 reset();screen='flight';menu(false);show('overlay',false);show('flight');show('touch',touch)
 $('flight').classList.toggle('touch',touch)
 me=r?r.me:1
 stale={};frame=0;seq=0;lastSnap=0
 if(!r||me===r.owner)sim=state=new Battle(map,r?.people||[{id:me,ship,name:pilot||'飞行员',slot:0}])
 view.resize();view.init(map,sim?.land)
 show('upgrade',false);show('controlHelp',!touch);$('notice').textContent='';$('dead').textContent=sim?'':'等待编队同步…'
 $('skills').innerHTML=[['E',ships[ship].ability],['SHIFT','闪避'],['Q','空袭'],['F','维修']].map(([k,v])=>'<div class="panel"><kbd>'+k+'</kbd>'+v+' <small></small></div>').join('')
 accum=0;lastTime=performance.now();lastTx=0
}
function pause(){
 if(!state||state.end)return
 if(screen==='pause'){resume();return}
 if(screen!=='flight')return
 clearKeys();paused=!net.room
 dialog('pause',paused?'暂停飞行':'编队飞行中','', '<div class="stack"><button class="primary" id="resume">继续飞行</button><button id="guide">飞行手册</button><button id="audio">'+(muted?'开启音效':'关闭音效')+'</button><button id="quit">'+(net.room?'退出小队':'返回主菜单')+'</button></div>',null,true)
 $('resume').onclick=resume;$('quit').onclick=home
 $('guide').onclick=()=>manual(()=>{screen='flight';pause()})
 $('audio').onclick=()=>{$('sound').click();$('audio').textContent=muted?'开启音效':'关闭音效'}
}
function resume(){paused=false;screen='flight';show('overlay',false)}
function result(){
 const win=state.end==='win',r=net.room,host=!r||r.owner===me
 dialog('end',win?'任务完成':'车队失守',win?'VICTORY':'MISSION FAILED',
 '<h3 class="gold">'+maps[map].name+'　'+state.score+' 分</h3><p>击毁 '+state.kills+'　用时 '+Math.floor(state.t)+' 秒　护送 '+state.stage+' / 3</p><div class="stack">'+state.players.map(p=>'<div class="roomline"><span>'+safe(p.name)+' · '+ships[p.ship].name+'</span><span>'+p.kills+' 击毁</span></div>').join('')+
 (host?'<button class="primary" id="again">'+(r?'回到机库':win?'下一战区':'再次出击')+'</button>':'<p>等待房主返回机库</p>')+'<button id="quit">返回主菜单</button></div>',null,true)
 $('quit').onclick=home
 if(host)$('again').onclick=()=>{if(r)net.post({type:'lobby'});else if(win){map=(map+1)%3;reset();hangar()}else begin()}
}
$('solo').onclick=hangar;$('multi').onclick=lan;$('how').onclick=()=>manual();$('pause').onclick=pause
window.addEventListener('resize',()=>{
 view.resize()
 if(state&&view.base)view.draw(state,me,0,aim)
})
for(let e of $('upgrade').querySelectorAll('button'))e.onclick=()=>{presses.mod=+e.dataset.mod}
let keys={},stick={x:0,y:0},aim={x:.65,y:.5,manual:false},actions={},presses={}
function clearKeys(){keys={};actions={};presses={};stick={x:0,y:0};aim.manual=false;$('pad').firstChild.style.transform=''}
const bound={KeyE:'alt',ShiftLeft:'dash',ShiftRight:'dash',KeyQ:'strike',KeyF:'heal',KeyR:'ping'}
function key(e,down){
 if(e.target.matches('input')&&e.code!=='Escape')return
 if(down&&!e.repeat){
  if(e.code==='Escape'){
   if($('close')&&!$('overlay').hidden)$('close').click()
   else pause()
  }
  if(e.code==='KeyM')$('sound').click()
 }
 if(screen!=='flight')return
 if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()
 keys[e.code]=down
 if(down&&!e.repeat&&/^Digit[123]$/.test(e.code))presses.mod=+e.code.at(-1)
 if(down&&bound[e.code]&&!e.repeat)presses[bound[e.code]]=true
}
onkeydown=e=>key(e,true);onkeyup=e=>key(e,false)
window.addEventListener('blur',()=>{clearKeys();if(!net.room&&screen==='flight')pause()})
window.addEventListener('contextmenu',e=>{if(screen==='flight')e.preventDefault()})
function point(e){aim.x=e.clientX/innerWidth;aim.y=e.clientY/innerHeight;aim.manual=true}
$('field').onpointermove=e=>{if(e.pointerType!=='touch'&&screen==='flight')point(e)}
const buttons=['fire','ping','alt']
$('field').onpointerdown=e=>{
 if(screen!=='flight')return
 point(e);if(e.pointerType==='touch'){presses.ping=true;return}
 let k=buttons[e.button]
 if(k)actions[k]=presses[k]=true
}
window.addEventListener('pointerup',e=>{if(e.pointerType!=='touch')actions[buttons[e.button]]=false})
for(let b of document.querySelectorAll('[data-action]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);actions[b.dataset.action]=presses[b.dataset.action]=true}
 b.onlostpointercapture=()=>actions[b.dataset.action]=false
}
let pad=$('pad')
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
pad.onpointermove=e=>{
 if(!pad.hasPointerCapture(e.pointerId))return
 let r=pad.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(.4*r.width),y=(e.clientY-r.top-r.height/2)/(.4*r.height)
 let l=Math.max(1,Math.hypot(x,y));stick={x:x/l,y:y/l};pad.firstChild.style.transform='translate('+stick.x*71+'%,'+stick.y*71+'%)'
}
pad.onlostpointercapture=()=>{stick={x:0,y:0};pad.firstChild.style.transform=''}
function controls(){
 let p=state?.players.find(a=>a.id===me)
 if(!p||screen!=='flight')return {}
 const key=(a,b)=>+(!!(keys[a]||keys[b]))
 let v={mod:presses.mod||0,x:stick.x+key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'),y:stick.y+key('KeyS','ArrowDown')-key('KeyW','ArrowUp'),manual:aim.manual&&!keys.Space&&!(touch&&actions.fire),
  ax:view.cx+aim.x*view.w-p.x,ay:view.cy+aim.y*view.h-p.y,fire:!!(keys.Space||actions.fire||presses.fire)}
 for(let [k,a] of Object.entries(bound))v[a]=!!(v[a]||keys[k]||actions[a]||presses[a])
 presses={}
 return v
}
function packet(id,msg){
 if(!net.room?.running||!msg||msg.round!==net.room.round)return
 if(sim){
  if(!sim.players.some(p=>p.id===id)||!Number.isSafeInteger(msg.seq)||stale[id]?.seq>=msg.seq||!msg.input)return
  const input=msg.input,v={mod:Number.isInteger(input.mod)?input.mod:0}
  for(let k of ['x','y','ax','ay'])v[k]=clamp(Number(input[k])||0,-1200,1200)
  for(let k of ['fire','alt','manual','dash','heal','strike','ping'])v[k]=!!input[k]
  sim.inputs[id]=v;stale[id]={seq:msg.seq,time:performance.now()}
 }else if(id===net.room.owner&&msg.state&&msg.frame>frame){
  frame=msg.frame;prevState=incoming;incoming=msg.state;lastSnap=performance.now()
  view.receive(incoming);state=incoming
 }
}
function mix(a,b,t){
 if(!a||t>=1)return b
 function blend(l,r){
  if(!l||Math.abs(l.x-r.x)>100)return r
  return {...r,x:l.x+(r.x-l.x)*t,y:l.y+(r.y-l.y)*t,a:l.a+Raid.delta(l.a,r.a)*t}
 }
 const out={...b,truck:blend(a.truck,b.truck)}
 for(let k of ['players','enemies','shots']){
  let prev=new Map(a[k].map(o=>[o.id,o]));out[k]=b[k].map(e=>blend(prev.get(e.id),e))
 }
 return out
}
function updateHud(s){
 const p=s.players.find(a=>a.id===me)
 if(!p)return
 const value=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v}
 show('controlHelp',!touch&&s.t<7&&s.kills<2)
 show('upgrade',p.up.reduce((a,b)=>a+b,0)<Math.min(2,s.stage)&&!p.dead)
 value('callsign',ships[p.ship].name+' '+ships[p.ship].id)
 value('life',Math.ceil(p.hp)+' / '+p.max)
 $('health').style.width=100*p.hp/p.max+'%'
 $('armor').style.width=100*s.truck.hp/s.truck.max+'%'
 $('armor').style.background=s.truck.hp<s.truck.max*.35?'#ff604c':''
 value('objective','车队耐久 '+Math.ceil(100*s.truck.hp/s.truck.max)+'%')
 value('distance',s.stage+' / 3')
 value('score',String(s.score).padStart(6,'0')+' 分'+(s.comboT>0&&s.combo>1?'　连击 ×'+s.combo:''))
 value('route',s.stage===3?s.boss==='down'?'护送车队至终点':'摧毁重型指挥车':view.land.build[s.stage].hp?'摧毁雷达 0'+(s.stage+1)+' · 掩护车队':'雷达清除 · 护送车队')
 value('notice',s.t<s.until?s.flash:'')
 value('dead',p.dead?'重新起飞　'+Math.ceil(p.dead):!sim&&performance.now()-lastSnap>2000?'等待房主同步…':'')
 ;[p.alt,p.boost,p.sup,p.sup].forEach((v,i)=>{
  let e=$('skills').children[i],txt=v>0?Math.ceil(v)+'s':'就绪'
  if(e.lastChild.textContent!==txt){e.lastChild.textContent=txt;e.classList.toggle('cool',v>0)}
 })
}
let accum=0,lastTime=performance.now(),lastDraw=lastTime,lastTx=0
function logic(now){
 const elapsed=Math.max(0,(now-lastTime)/1000);lastTime=now
 if(paused)return
 if(sim&&!sim.end){
  accum+=Math.min(net.room?.running ? .4 : .12,elapsed)
  if(accum>=1/60)sim.inputs[me]=controls()
  for(let id in stale)if(now-stale[id].time>450)sim.inputs[id]={}
  while(accum>=1/60){sim.tick(1/60);accum-=1/60}
 }else if(incoming)state=mix(prevState,incoming,(now-lastSnap)/50)
 if(net.room?.running&&now-lastTx>=(sim?48:30)){
  lastTx=now
  if(sim){
   if(sim.end&&now-(sim.endTime??=now)>1300)return
   const snap=sim.snapshot()
   const data=JSON.parse(JSON.stringify({state:snap,frame:++frame,round:net.room.round},(k,v)=>typeof v==='number'?Math.round(v*1000)/1000:v))
   for(let p of sim.players)if(p.id!==me)net.send(p.id,data)
  }else if(state&&!state.end)net.send(net.room.owner,{input:controls(),seq:++seq,round:net.room.round})
 }
}
function loop(now){
 requestAnimationFrame(loop)
 const dt=clamp((now-lastDraw)/1000,0,.08);lastDraw=now
 if(!sim&&!incoming)return
 logic(performance.now())
 if(!state||paused||screen==='end')return
 view.draw(state,me,dt,aim);updateHud(state)
 if(state.end)result()
}
requestAnimationFrame(loop)
setInterval(()=>{if(document.hidden&&net.room?.running)logic(performance.now())},30)
})()
