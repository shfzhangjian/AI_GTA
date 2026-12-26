import {games,colors,css} from './shared.js'
import {createRemotes} from './remotes.js'
import {collected} from './stars.js'
import {$,toast} from './interface.js'

const safe=s=>String(s).replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]))
const nameOf=m=>'<span class="lan-person" style="--p:'+css(colors[m.id])+'"><b>P'+(m.id+1)+'</b> '+safe(m.name)+'</span>'
const total=(v,g)=>v==null?'退出':g<4?v.toFixed(2)+' 秒':v+' 分'
const active=r=>r&&r.phase!=='done'
const sorted=r=>r.results.slice().sort((a,b)=>a.score==null?1:b.score==null?-1:r.game<4?a.score-b.score:b.score-a.score)
const left=r=>r.ready.filter(i=>!r.results.some(x=>x.id===i))
export function createLAN(app,menus,scene,land){
 const remote=createRemotes(scene,land)
 let sock=null,joined=false,id=0,code='',room=null,urls=[],offset=0,epoch=0,lag=0
 let timer=null,check=null,lastSend=0,lastPing=0,best=1e5,lastRace='',selected=0,skipInvite='',queue=0
 const chip=$('roomChip'),notice=$('raceNotice')
 const lan={get online(){return joined},get id(){return id},get peers(){return remote.peers},
   get room(){return room},get code(){return code},get race(){return room?.race},
   get racing(){return !!app.players[0]?.run?.key&&!app.players[0].done},
   now:()=> (performance.now()+offset-epoch)/1000,
   fromStamp:ms=>(ms-epoch)/1000,
   open:lobby,form,invite,leave,update,labels(){if(joined)remote.placeLabels(app.players[0].camera)},after,finish,drop,flake:index=>send({type:'flake',index})}
 function send(payload){
   if(sock?.readyState!==1)return false
   sock.send(JSON.stringify(payload));return true
 }
 const urlFor=base=>base+'?room='+code
 function warn(msg){
   if($('lanError'))$('lanError').textContent=msg
   else toast(msg)
 }
 const nameStore=()=>{try{return localStorage.getItem('frostlight-name')||''}catch{return ''}}
 function localHelp(){
   menus.open('局域网联机','<div class="lan-intro"><h3>在其中一台电脑上开服</h3>'+(window.PARK_DATA?.online?'<p><a class="tab" href="./Frostlight.zip" download>下载 Windows 联机包 ↓</a></p><p>房主需安装 Node.js 20 或更高版本，解压后启动。其他玩家只需浏览器。</p>':'')+'<p>双击游玩目录里的「局域网启动.cmd」，在新开的浏览器页面创建房间。保留服务窗口，另外三台电脑只需打开房主分享的网址。</p><a class="tab" href="http://127.0.0.1:38727/?lan=1">已开服，进入本机大厅</a></div><div class="lan-intro"><h3>加入朋友的乐园</h3><p>也可以在下方输入房主的局域网 IPv4 地址，或粘贴完整邀请链接。</p><form class="row left" id="hostForm"><input class="lan-input" required id="hostIP" placeholder="192.168.1.23" autocomplete="off"><button class="primary">打开大厅</button></form><div id="lanError"></div></div>')
   $('hostForm').onsubmit=e=>{
     e.preventDefault()
     try{
       const raw=$('hostIP').value.trim(),u=new URL(raw.startsWith('http://')?raw:'http://'+raw)
       if(u.protocol!=='http:'||!/^(127\.0\.0\.1|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+)$/.test(u.hostname))throw 0
       const link=new URL('http://'+u.hostname+':'+(u.port||'38727')+'/')
       const rn=u.searchParams.get('room')
       if(/^\d{6}$/.test(rn))link.searchParams.set('room',rn);else link.searchParams.set('lan',1)
       location.href=link.href
     }catch{warn('请输入局域网 IPv4 地址，或房主复制的邀请链接。')}
   }
 }
 async function form(msg=''){
   if(joined)return lobby()
   if(window.PARK_DATA?.online || location.protocol!=='http:')return localHelp()
   menus.open('局域网联机','<p id="checking">正在连接乐园服务…</p>')
   const checkEl=$('checking')
   try{
     const response=await fetch('/lan-info',{cache:'no-store',signal:AbortSignal.timeout(3500)})
     const info=await response.json()
     if(!Array.isArray(info.urls))throw 0
     urls=info.urls.filter(u=>/^http:\/\/[.\d]+:\d+\/$/.test(u))
   }catch{if(checkEl.isConnected)localHelp();return}
   if(!checkEl.isConnected)return
   const q=new URLSearchParams(location.search).get('room')
   const pre=/^\d{6}$/.test(q)?q:code
   menus.open('局域网联机','<div class="lan-entry"><div class="lan-name"><label for="nick">你的昵称</label><input id="nick" class="lan-input" maxlength="12" autocomplete="off" placeholder="给自己取个名字" value="'+safe(nameStore())+'"></div><div class="lan-cols"><div class="lan-intro"><div class="lan-label">01　/　HOST</div><h3>创建房间</h3><p>开一间四人房，把邀请链接或房间号告诉同一局域网的朋友。</p><button class="primary" id="lanCreate">创建房间　→</button></div><form class="lan-intro" id="lanJoinForm"><div class="lan-label">02　/　JOIN</div><h3>加入房间</h3><input class="lan-input" id="roomCode" required maxlength="6" placeholder="六位房间号" inputmode="numeric" value="'+safe(pre||'')+'"><button class="ghost" id="lanJoin">加入房间　→</button></form></div><p>每台电脑操作一位玩家。每人使用 WASD 移动，按 E 互动，按 L 打开房间。</p><div id="lanError"></div></div>')
   $('lanError').textContent=msg
   $('lanCreate').onclick=()=>connect('create')
   $('lanJoinForm').onsubmit=e=>{e.preventDefault();connect('join')}
   $('nick').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$(pre?'lanJoin':'lanCreate').click()}}
   $('nick').focus()
 }
 function connect(type){
   const name=$('nick').value.trim()||'雪客'+(100+Math.floor(Math.random()*900)),key=$('roomCode').value.trim()
   if(type==='join'&&!/^\d{6}$/.test(key)){warn('请输入六位数字房间号');return}
   try{localStorage.setItem('frostlight-name',name)}catch{}
   leave(false)
   const own=sock=new WebSocket('ws://'+location.host+'/socket')
   $('lanCreate').disabled=$('lanJoin').disabled=true
   warn('正在进入房间…')
   timer=setTimeout(()=>{if(sock===own&&!joined)own.close()},6500)
   own.onopen=()=>{if(sock===own)send({type,name,code:key})}
   own.onmessage=e=>{
     if(sock!==own)return
     let m;try{m=JSON.parse(e.data)}catch{return}
     if(m.type==='welcome'){
       clearTimeout(timer)
       if(!$('nick')){leave(false);return}
       id=m.id;code=m.code;joined=true;epoch=m.epoch??Math.floor(m.now/86400000)*86400000
       offset=m.now-performance.now();best=1e5;lag=0;lastRace='';skipInvite='';lastPing=0;lastSend=0;queue=0
       menus.close();app.play(1);send({type:'ping',at:performance.now()})
       return
     }
     if(m.type==='error'){
       if(!joined){leave(false);if($('lanCreate'))$('lanCreate').disabled=$('lanJoin').disabled=false}
       warn(m.message);return
     }
     if(!joined)return
     if(m.type==='room')applyRoom(m)
     if(m.type==='state'&&m.id!==id)remote.push(m.id,m.state)
     if(m.type==='pong'){
       const t=performance.now();lag=t-m.at
       if(lag<best+4){offset=m.now-(m.at+t)*.5;best=Math.min(best,lag)}
       if(lag>best+10)best+=.5
     }
   }
   own.onclose=()=>{
     if(sock!==own)return
     const was=joined
     leave(false)
     if(was){menus.close();app.home();form('连接已中断。请检查房主服务，重新加入房间。')}
     else if($('lanCreate')){$('lanCreate').disabled=$('lanJoin').disabled=false;warn('连接失败，请确认房主服务仍在运行。')}
   }
 }
 function leave(reset=true){
   clearTimeout(timer);clearTimeout(check);const old=sock;sock=null;old?.close()
   joined=false;room=null;remote.clear();chip.hidden=true;notice.hidden=true;notice.innerHTML=''
   if(reset)code=''
 }
 function applyRoom(m){
   const previous=room,old=previous?.race,r=m.race
   room=m
   remote.sync(m.members,id)
   if(!previous)collected.clear()
   for(const i of m.flakes)collected.add(i)
   if(previous){
     const add=m.members.find(x=>!previous.members.some(a=>a.id===x.id))
     const gone=previous.members.find(x=>!m.members.some(a=>a.id===x.id))
     if(add)toast(add.name+' 加入了乐园')
     if(gone)toast(gone.name+' 离开了乐园')
   }
   chip.hidden=false
   chip.innerHTML='<i></i> 房间 <strong>'+code+'</strong>　'+m.members.length+'/4 <kbd>L</kbd>'
   if(r?.phase==='running'&&left(r).includes(id)&&r.key!==lastRace){
     lastRace=r.key;menus.close();$('toast').hidden=true
     app.enter(app.players[0],games[r.game],r)
   }else if(!r&&active(old)){
     if(app.players[0]?.run?.key===old.key&&!app.players[0].done)app.warp(app.players[0],games[old.game])
     toast('这场比赛已取消')
   }else if(!previous)lobby()
   if($('lanRoster'))renderRoom()
   if(r?.phase==='done'&&old?.phase!=='done')queue=performance.now()+14000
   banner()
 }
 function invite(game){
   selected=game
   if(active(room?.race)){lobby();return}
   send({type:'invite',game})
   if(!$('lanRoster'))lobby()
 }
 function finish(key,score){send({type:'finish',key,score:Math.round(score*100)/100})}
 function drop(key){if(joined&&room?.race?.key===key&&left(room.race).includes(id))send({type:'withdraw',key})}
 function action(a){
   const r=room?.race
   if(a==='open')return lobby()
   if(a==='invite')return invite(+$('pickEvent').value)
   if(a==='skip'){skipInvite=r?.key;banner();return}
   if(!r)return
   if(a==='withdraw'&&r.phase==='running'&&app.players[0].run?.key===r.key){
     app.warp(app.players[0],games[r.game]);menus.close();return
   }
   if(a==='ready')skipInvite=''
   send({type:a,key:r.key})
 }
 const btn=(a,name,primary=false)=>'<button type="button" data-net="'+a+'" class="'+(primary?'primary':'tab')+'">'+name+'</button>'
 function renderActions(r,full=false){
   const amLead=r.leader===id,amIn=r.ready.includes(id)
   let actions=''
   if(r.phase==='invite'){
     if(amLead&&r.ready.length>1)actions+=btn('start','开始比赛',true)
     if(!amIn)actions+=btn('ready','报名参赛',true)
     if(amIn&&!amLead)actions+=btn('withdraw','取消报名')
     if(!amIn&&!full)actions+=btn('skip','稍后')
   }else if(left(r).includes(id)&&full)actions+=btn('withdraw','退出比赛')
   if(full&&(amLead||room.host===id))actions+=btn('cancel',r.phase==='invite'?'撤销邀请':'取消比赛')
   return actions
 }
 function results(r){
   return '<div class="lan-ranks">'+sorted(r).map((a,i)=>'<div class="row"><span>'+ (a.score==null?'—':1+sorted(r).findIndex(x=>x.score===a.score))+'　'+nameOf(a)+'</span><b>'+total(a.score,r.game)+'</b></div>').join('')+'</div>'
 }
 function banner(){
   clearTimeout(check)
   const r=room?.race
   notice.hidden=true
   if(!r)return
   let body=''
   if(r.phase==='invite'){
     if(skipInvite===r.key&&!r.ready.includes(id))return
     const lead=room.members.find(m=>m.id===r.leader)
     body='<strong>'+games[r.game].name+'　·　'+r.ready.length+' 人报名</strong><small>'+ (r.leader===id?'你发起的比赛':safe(lead?.name||'队友')+' 邀请你比赛')+'</small><div class="row left">'+renderActions(r)+btn('open','房间')+'</div>'
   }else if(r.phase==='running'){
     body='<strong>'+games[r.game].name+'　·　'+r.results.length+'/'+r.ready.length+' 完赛</strong>'+results(r)
   }else{
     if(performance.now()>queue)return
     body='<strong>本场排名　·　'+games[r.game].name+'</strong>'+results(r)
     check=setTimeout(()=>{notice.hidden=true},Math.max(0,queue-performance.now()))
   }
   notice.innerHTML=body;notice.hidden=false
 }
 function lobby(){
   if(!room)return
   if($('lanRoster'))return
   const links=urls.length?urls:[location.origin+'/']
   const addresses=links.map(base=>'<div class="lan-link"><input readonly class="lan-input" aria-label="邀请链接" value="'+safe(urlFor(base))+'"><button class="tab" data-copy>复制邀请</button></div>').join('')
   menus.open('我的房间','<div id="lanRoster"></div><div class="lan-cols room-cols"><div id="lanDetails"></div><div class="lan-intro"><div class="lan-label">同一局域网　/　最多四台电脑</div><h3>邀请朋友</h3>'+addresses+'<p>'+(urls.length?'朋友打开链接，填昵称后点击「加入房间」。也可打开同一网址，手动输入房间号。':'未检测到局域网地址。连接路由器后重启房主服务。')+'</p></div></div><div id="lanError"></div><div class="row menu"><button class="tab" id="leaveRoom">离开房间</button><button class="primary" id="backPark">继续游园　→</button></div>')
   $('backPark').onclick=menus.close
   $('leaveRoom').onclick=()=>{menus.close();app.home()}
   for(const el of document.querySelectorAll('[data-copy]'))el.onclick=async()=>{
     const input=el.previousElementSibling
     input.select()
     try{await navigator.clipboard.writeText(input.value);el.textContent='已复制'}catch{el.textContent=document.execCommand('copy')?'已复制':'按 Ctrl+C'}
   }
   renderRoom()
 }
 function renderRoom(){
   const r=room.race
   const header='<div class="row"><div class="lan-code"><small>房间号</small> '+code+'</div><small>'+room.members.length+' / 4 在线　·　'+Math.round(lag)+' ms</small></div>'
   $('lanRoster').innerHTML=header+'<div class="seats">'+[0,1,2,3].map(i=>{
     const m=room.members.find(x=>x.id===i)
     return m?'<section>'+nameOf(m)+'<small>'+(id===i?'我　':'')+(i===room.host?'房主　':'')+(active(r)&&r.ready.includes(i)?(r.phase==='invite'?'已报名':left(r).includes(i)?'参赛中':'已结束'):'游园')+'</small></section>':'<section class="empty-seat">等待加入</section>'
   }).join('')+'</div>'
   let body='<div class="lan-intro"><div class="lan-label">多人比赛　/　'+(r?.phase==='running'?'比赛进行中':r?.phase==='invite'?'等待出发':'邀请同伴')+'</div>'
   if(!active(r)){
     body+='<select class="lan-select" id="pickEvent" aria-label="选择比赛">'+games.map(g=>'<option value="'+g.id+'" '+(g.id===selected?'selected':'')+'>'+g.name+([4,5].includes(g.id)?' · 星光抓拍':'')+'</option>').join('')+'</select><p id="lanGameTip"></p>'+btn('invite','邀请比赛',true)
     if(r)body+='<h3>上场成绩 · '+games[r.game].name+'</h3>'+results(r)
   }else{
     body+='<h3>'+games[r.game].name+'　'+r.ready.length+' 人</h3><p>'+(r.phase==='invite'?'至少两人报名，由发起人开始。参赛者会自动抵达起点。':'比赛计时持续进行。')+'</p><p>'+eventTip(r.game)+'</p>'+results(r)+'<div class="row left">'+renderActions(r,true)+'</div>'
   }
   $('lanDetails').innerHTML=body+'</div>'
   if($('pickEvent')){
     const select=()=>{selected=+$('pickEvent').value;$('lanGameTip').textContent=eventTip(selected)}
     $('pickEvent').onchange=select;select()
   }
 }
 function eventTip(i){return i===4||i===5?'星光抓拍 · 金星进入取景框时按动作键。越接近中心得分越高。':games[i].desc}
 function update(dt,t){
   if(!joined)return
   const p=app.players[0]
   remote.update(dt,t)
   p.peers=remote.peers
 }
 function after(){
   if(!joined)return
   const now=performance.now()
   if(now-lastSend>=48&&sock.bufferedAmount<12000){lastSend=now;send({type:'state',state:remote.sample(app.players[0])})}
   if(now-lastPing>=2000){lastPing=now;send({type:'ping',at:now})}
 }
 $('lan').onclick=()=>form()
 chip.onclick=()=>{if($('lanRoster'))menus.close();else lobby()}
 document.addEventListener('click',e=>{const a=e.target.closest('[data-net]');if(a&&joined)action(a.dataset.net)})
 window.addEventListener('pagehide',()=>{if(joined)leave()})
 if(location.protocol==='http:'&&/[?&](?:room=\d{6}|lan=1)/.test(location.search))form()
 return lan
}
