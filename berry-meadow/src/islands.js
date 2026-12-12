import QR from 'qrcode'
import {S,seeds,save,watching,onSaved,snapshot,persistent} from './store.js'
import {maps} from './layout.mjs'
import {icon} from './icons.js'
import {createSwapUI} from './swap-ui.js'
import {startPartyGame} from './party-games.js'
import css from './islands.css'
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const action=(k,label,cls='secondary',disabled=false)=>'<button class="'+cls+'" type="button" data-n="'+k+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const art=k=>'<i class="art">'+icon(k)+'</i>'
const rand=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),u=>u.toString(16).padStart(2,'0')).join('')
const read=k=>{try{return localStorage.getItem('berry.island.'+k)}catch{return ''}}
const write=(k,v)=>{try{localStorage.setItem('berry.island.'+k,v)}catch{}}
const games={fruit:'水果接接乐',pairs:'好友翻翻乐'}
const value=(b,k)=>k==='coins'?b.coins:b.bag[k]||0
const goods=['coins',...Object.keys(seeds)]
const count=(k,n)=>{if(k==='coins')S.coins+=n;else S.bag[k]=(S.bag[k]||0)+n}
// The shared Pages origin serves static files. Room links point to a host's server.
const staticDemo=location.hostname.endsWith('.github.io')||location.pathname.startsWith('/AI_GTA/berry-meadow/')
const launchCode=location.hash.match(/^#room=([A-Z2-9]{8})$/)?.[1]||''
const charm='<svg viewBox="0 0 90 86" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g stroke="#894034" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"><path fill="#49cfea" d="M5 58Q22 47 45 53T85 58V69Q83 80 62 78T40 80Q20 83 7 73Z"/><ellipse cx="45" cy="58" rx="39" ry="14" fill="#ffda81"/><path d="M39 57Q45 41 34 26L42 21Q59 35 52 57Z" fill="#ce8558"/><path d="M37 25Q15 3 5 30Q18 26 29 30Q14 33 15 48Q25 41 37 34Q50 43 56 47Q56 32 46 29Q58 24 70 33Q69 11 50 17Q51 5 30 5Q39 11 37 25Z" fill="#83da66"/><circle cx="35" cy="30" r="6" fill="#ff9c56"/><circle cx="46" cy="29" r="6" fill="#ee7753"/><path d="M71 36C53 27 57 10 68 15Q71 16 72 19Q81 10 85 19Q90 27 71 36Z" fill="#ff7294"/><path d="M18 69Q26 74 34 70M54 72Q66 75 72 69" fill="none" stroke="white"/><g fill="#62382b" stroke="none"><ellipse cx="25" cy="56" rx="3" ry="4"/><ellipse cx="63" cy="56" rx="3" ry="4"/></g><path d="M39 60Q44 66 49 60" fill="none"/></g></svg>'
export const islandButton=()=>'<span class="sticker"><i class="art">'+charm+'</i></span><span class="caption">联机</span><i class="alert net-unread" hidden></i>'
export function createIslands({getWorld,hud,game,toast,sfx,pic,wallet,tick,changeIsland,isBusy,prepare}){
 const root=document.createElement('div'),panel=document.createElement('div'),notices=document.createElement('div')
 root.id='islands';root.innerHTML='<style>'+css+'</style>';root.append(panel,notices);document.body.append(root)
 const $=s=>root.querySelector(s)
 let ws=null,me='',room='',host='',at='',url='',players=[],inventory=null,queue=null,match=null,peers=[]
 let pane='',error='',chat=[],unread=0,invite=null,inviteTime,muted=new Set(),muteAll=read('quiet')==='1'
 let trade=null,party=null,results=[],joining=false,sent='',dirty=true,nextScene=0,lastPose='',sendAt=0,waitTimer,tradeRequest=false
 let name=read('name')||['桃桃','柚子','莓莓','雪团','小杏','糯米','奶糖','棉花'][Math.floor(Math.random()*8)]+(10+Math.floor(Math.random()*90))
 let inputCode=launchCode||read('code')||''
 let token=read('key')
 if(!staticDemo&&!token){token=rand(32);write('key',token)}
 const queued=()=>!!me&&!!queue?.ids.includes(me)
 const blocked=()=>!!(pane||trade||party||joining||tradeRequest)
 const who=id=>players.find(p=>p.id===id)
 const link=()=>url+'/#room='+room
 const short=x=>x.slice(0,4)+' '+x.slice(4)
 function send(data){
  if(ws?.readyState!==1)return false
  ws.send(JSON.stringify(data));return true
 }
 function init(){
  onSaved(()=>{dirty=true})
  if(launchCode)setTimeout(()=>show('join'),100)
  paint()
 }
 function paint(){
  const badge=hud.querySelector('.net-unread')
  if(badge)badge.hidden=!unread&&!invite&&!queue
  let b=hud.querySelector('#netBar')
  if(!me){b?.remove();return}
  if(!b){b=document.createElement('div');b.id='netBar';hud.append(b)}
  b.innerHTML=action('tab:friends','<i class="online-dot"></i>'+esc(at===me?'我的岛':(who(at)?.name||'好友')+'的岛')+' · '+players.length+' 人','pill')+action('tab:talk','聊天'+(unread?' '+unread:''),'pill')+(queue?action('tab:games',games[queue.kind]+' '+queue.ids.length,'pill'):'')
  b.onclick=handle
 }
 function close(){
  if(joining){disconnect();return}
  pane='';panel.replaceChildren();paint()
 }
 function show(tab='friends'){
  if(party||trade||joining)return
  prepare();error=''
  pane=me?tab:'join'
  if(pane==='talk')unread=0
  render();paint()
 }
 function warn(msg){
  if(pane){error=msg;const n=$('.is-error');if(n){n.hidden=false;n.textContent=msg}}
  else toast(esc(msg),3000)
 }
 function joinForm(){
  if(staticDemo)return '<div class="join-art">'+charm+'<div><strong>邀请好友来串门</strong><small>每人一座岛 · 2–6 人联机</small></div></div>'+
   '<div class="is-demo"><p>这里是单人试玩版。和朋友一起玩时，只需一位房主启动联机服务。</p>'+
   '<p><b>我是房主</b><br>下载并解压联机包，按说明启动房间，邀请好友来交换作物、聊天或组队比赛。</p>'+
   '<p><b>我来做客</b><br>直接打开房主发来的邀请链接，或扫描对方的房间二维码。</p>'+
   '<div class="actions"><a class="primary" href="https://shfzhangjian.github.io/AI_GTA/berry-meadow/release/berry-meadow-party.zip" download>下载联机包</a>'+
   '<a class="secondary" href="https://github.com/shfzhangjian/AI_GTA/tree/main/berry-meadow#好友联机" target="_blank" rel="noopener">开房说明</a></div>'+
   '<div class="actions">'+action('close','继续单人试玩','is-text')+'</div></div>'
  return '<div class="join-art">'+charm+'<div><strong>和好友一起住进群岛</strong><small>每人一座岛 · 每间最多 6 人</small></div></div>'+
   '<label>我的昵称<input id="isName" value="'+esc(name)+'" placeholder="给自己取个小名" maxlength="8" autocomplete="off"></label>'+
   '<label>房间码<input id="isCode" value="'+esc(inputCode)+'" placeholder="创建新房间时不用填" maxlength="10" autocomplete="off" autocapitalize="characters"></label>'+
   '<div class="actions">'+action('create','创建房间','secondary',joining)+action('enter',joining?'连接中…':'加入房间','primary',joining)+'</div>'+
   '<p class="note">只邀请认识的小伙伴。房间内可看到昵称、当前农场和聊天内容，请勿填写真名或联系方式。</p>'+
   (location.protocol==='file:'?'<p class="is-tip">本机开房前，先双击工程里的「启动联机.command」。同一 Wi-Fi 的朋友可扫码加入。</p>':'')
 }
 function avatar(p){
  return '<span class="is-avatar" style="--tint:'+p.color+'">'+art('avatar')+'</span>'
 }
 function friends(){
  const dest=at===me?'':action('home','回自己的岛','primary')
  return '<div class="roomrow"><div><small>好友房间码</small><b id="isRoom">'+short(room)+'</b></div>'+action('tab:invite','邀请好友','primary')+'</div>'+
   '<div class="is-roster">'+players.map(p=>{
    const self=p.id===me
    const tag=host===p.id?'房主':self?'我':''
    return '<div class="is-person">'+avatar(p)+'<div class="stretch"><b>'+esc(p.name)+(tag?'<i>'+tag+'</i>':'')+'</b><small>'+esc(p.island)+' · '+maps[p.map.split('-')[0]].name+'</small><small>'+(p.busy?'正在活动':p.at===at?'与我同岛':p.at===p.id?'在家': '在'+esc(who(p.at)?.name)+'的岛')+'</small></div><div class="is-actions">'+
     (self?dest||'<span class="tag">我的岛</span>':(p.id!==at?action('go:'+p.id,'串门','primary',queued()):action('home','回家'))+action('ask:'+p.id,'交换','secondary',p.busy||queued())+action('person:'+p.id,'•••','is-more'))+'</div></div>'
   }).join('')+'</div>'+(players.length===1?'<div class="is-tip">把邀请链接或二维码发给朋友。好友加入后，点「串门」就能在同一座岛上碰面。</div>':'')+
   '<div class="is-foot">'+action('tab:leave','离开房间','is-text')+'<small>每个人只能布置自己的岛</small></div>'
 }
 function inviteForm(){
  return '<div class="is-share"><h3>房间码　'+short(room)+'</h3><canvas id="isQR"></canvas><p>用手机扫一扫，自动填写房间码</p><input readonly value="'+esc(link())+'" id="isLink"><div class="actions">'+action('copy','复制邀请链接','primary')+action('tab:friends','返回')+'</div><p class="note">'+(url.startsWith('http://')?'同一局域网的好友可以直接打开。跨网络请使用「外网联机」入口生成的地址。':'只把链接分享给认识的朋友。')+'</p></div>'
 }
 function messages(){
  const list=chat.filter(m=>m.from===me||!muteAll&&!muted.has(m.from))
  return list.map(m=>'<div class="is-message '+(m.from===me?'self':'')+'"><small>'+esc(m.name)+'</small><span>'+esc(m.text)+'</span></div>').join('')||'<p class="note">发一句问候，和岛上的小伙伴打招呼吧。</p>'
 }
 const phrases=['来我的岛玩吧！','一起玩游戏吗？','想换草莓！','谢谢你呀！','🌷','🥰']
 function talk(){
  return '<div class="is-foot"><small>房间聊天 · 不发联系方式</small>'+action('silence',muteAll?'已静音 · 开启':'全部静音','is-text')+'</div><div id="isChat">'+messages()+'</div><div class="is-phrases">'+phrases.map((s,i)=>action('quick:'+i,s,'tag')).join('')+'</div><form class="is-type" id="isForm"><input id="isSay" maxlength="60" autocomplete="off" placeholder="跟大家说点什么…" aria-label="聊天内容">'+action('chat','发送','primary')+'</form>'
 }
 function play(){
  const joined=queued()
  const cards=Object.entries(games).map(([k,title])=>{
   const fruit=k==='fruit',ours=queue?.kind===k
   return '<div class="is-game '+k+'"><div>'+pic(fruit?'strawberry':'blueberry')+pic(fruit?'pumpkin':'daisy')+'</div><div class="stretch"><b>'+title+'</b><small>'+(fruit?'一起接水果，收集星星':'同一副卡牌，抢先配对')+'</small></div>'+action('queue:'+k,ours?(joined?'已加入':'加入'):'组队',ours?'primary':'secondary',!!match||!!queue&&(!ours||joined))+'</div>'
  }).join('')
  return cards+(queue?'<div class="is-team"><strong>'+games[queue.kind]+' · '+queue.ids.length+' 人</strong><p>'+queue.ids.map(i=>esc(who(i)?.name)).join('、')+'</p>'+(joined?'<div class="actions">'+action('unqueue','退出组队')+(queue.ids[0]===me?action('start','开始游戏','primary',queue.ids.length<2):'<span>等队长开始…</span>')+'</div>':'<span>好友正在等你加入</span>')+'</div>':'<p class="note">'+(match?'伙伴们正在比赛，结束后可再次组队。':'2–6 人都能参加。组队后由队长开始，得分即可获得联机金币。')+'</p>')+
   (results.length?'<h3>上一场成绩</h3>'+results.map((v,i)=>'<div class="is-score"><b>'+(i+1)+'　'+esc(v.name)+'</b><span>'+v.score+' 分</span><span class="price">'+art('coin')+' +'+v.prize+'</span></div>').join(''):'')
 }
 function stock(){
  return '<p class="note">把自己的收成存入联机背包，就能跟好友交换。取回后可在农场使用。</p><div class="is-store"><small>物品</small><small>农场</small><small>联机</small><small>转移</small>'+
   goods.map(k=>{
    const a=value(S,k),b=value(inventory,k),q=k==='coins'?10:1
    return '<div class="is-goods">'+(k==='coins'?art('coin'):pic(k))+'<b>'+(k==='coins'?'金币':seeds[k][0])+'</b></div><span>'+a+'</span><span>'+b+'</span><div class="is-actions">'+action('put:'+k,'存'+Math.min(a||q,q),'secondary',!!S.parcel||!a||queued())+action('take:'+k,'取'+Math.min(b||q,q),'secondary',!!S.parcel||!b||queued())+'</div>'
   }).join('')+'</div><p class="note">第一次来群岛会收到 60 金币和几份作物。联机物品与此浏览器在这台服务器上的身份绑定。</p>'
 }
 let selected=''
 function person(){
  const p=who(selected)
  return !p?'<p>好友已离开</p>':'<div class="is-share">'+avatar(p)+'<h3>'+esc(p.name)+'</h3><div class="actions">'+action('mute:'+p.id,muted.has(p.id)?'取消静音':'屏蔽发言')+(host===me?action('remove:'+p.id,'移出房间'):'')+'</div><div class="actions">'+action('tab:friends','返回','primary')+'</div></div>'
 }
 function render(){
  if(!pane)return
  const tabs={friends:'群岛',talk:'聊天'+(unread?' '+unread:''),games:'一起玩',stock:'联机背包'}
  const pages={join:joinForm,friends,talk,games:play,stock,invite:inviteForm,person,
   leave:()=>'<p class="note">你的农场和联机背包都会保留。下次可以用原房间码回来。</p><div class="actions">'+action('tab:friends','留在这里')+action('exit','确认离开','primary')+'</div>',
   remove:()=>'<p class="note">移出「'+esc(who(selected)?.name)+'」后，这个身份将不能再加入此房间。</p><div class="actions">'+action('tab:friends','取消')+action('kick:'+selected,'确认移出','primary')+'</div>'}
  const body=pages[pane]?.()||''
  const draft=$('#isSay')?.value,focus=document.activeElement?.id
  const bar=me&&Object.hasOwn(tabs,pane)?'<nav class="is-tabs">'+Object.entries(tabs).map(([key,title])=>action('tab:'+key,title,pane===key?'active':'')).join('')+'</nav>':''
  panel.innerHTML='<div class="is-shade"><section class="panel wide is-panel" role="dialog" aria-modal="true" aria-label="莓莓群岛"><div class="panelhead">'+charm+'<h2>莓莓群岛</h2>'+action('close','×','round close')+'</div>'+bar+'<div class="is-error" '+(error?'':'hidden')+'>'+esc(error)+'</div><div class="inside">'+body+'</div></section></div>'
  if(pane==='invite')QR.toCanvas($('#isQR'),link(),{margin:2,width:205,color:{dark:'#603947',light:'#fffef9'}}).catch(()=>{})
  if(pane==='talk'){
   const input=$('#isSay');input.value=draft||''
   if(focus==='isSay')input.focus()
   $('#isForm').onsubmit=e=>{e.preventDefault();say(input.value)}
   $('#isChat').scrollTop=$('#isChat').scrollHeight
  }
 }
 function say(raw){
  const text=raw.trim()
  if(!text)return
  if(send({type:'chat',text})&&$('#isSay'))$('#isSay').value=''
 }
 function notice(){
  notices.innerHTML=invite&&!party&&!trade?'<div class="is-notice"><b>'+esc(invite.name)+' 想和你交换</b>'+action('decline','婉拒')+action('accept','同意','primary')+'</div>':''
  paint()
 }
 function reply(accept){
  clearTimeout(inviteTime)
  if(invite){if(accept){prepare();close();tradeRequest=true}send({type:'answer',to:invite.from,accept})}
  invite=null;notice()
 }
 function parcel(k,put){
  if(S.parcel||queued())return
  const size=Math.min(k==='coins'?10:1,value(put?S:inventory,k))
  if(!(size>0))return
  const delta=put?size:-size
  S.parcel={nonce:rand(16),kind:k,delta,owner:me}
  if(put)count(k,-size)
  save();wallet();render();send({type:'parcel',...S.parcel})
 }
 function posted(m,ok){
  const t=S.parcel
  if(!t||t.nonce!==m.nonce||t.owner!==me)return
  if(ok)inventory=m.inventory
  if(ok&&t.delta<0||!ok&&t.delta>0)count(t.kind,Math.abs(t.delta))
  delete S.parcel;save();wallet();render()
  if(ok)sfx('coin')
 }
 function start(create){
  if(joining||staticDemo)return
  name=$('#isName').value.trim()
  inputCode=$('#isCode').value.replace(/\s/g,'').toUpperCase()
  if(!name)return warn('先起个昵称吧')
  if(!create&&!/^[A-Z2-9]{8}$/.test(inputCode))return warn('请填写好友给你的 8 位房间码')
  if(!persistent||read('key')!==token)return warn('请允许此浏览器保存游戏进度后再联机')
  write('name',name);joining=true;error='';render()
  const endpoint=location.protocol==='file:'?'ws://127.0.0.1:8787':location.origin.replace(/^http/,'ws')
  const socket=new WebSocket(endpoint+'/islands')
  ws=socket
  waitTimer=setTimeout(()=>{if(ws===socket&&joining){disconnect();show();warn('连接超时，请检查联机服务')}},10500)
  socket.onopen=()=>{
   if(socket!==ws)return
   sent=JSON.stringify(snapshot());dirty=false
   send({type:'join',token,name,code:create?'':inputCode,home:JSON.parse(sent)})
  }
  socket.onmessage=e=>{if(socket===ws)receive(JSON.parse(e.data))}
  socket.onclose=()=>{
   if(socket!==ws)return
   const before=joining,msg=error
   disconnect()
   if(before){show();warn(msg||'暂时连不上，请先启动联机服务，再用联机地址打开。')}
   else toast('连接中断，已回自己岛上。点「联机」可重新加入。',4200)
  }
 }
 function endParty(){
  if(!party)return
  party.dispose();party=null;game.hidden=true;hud.hidden=false;getWorld().pause(false)
 }
 function disconnect(){
  const socket=ws;ws=null;socket?.close()
  clearTimeout(waitTimer);clearTimeout(inviteTime)
  trade?.dispose();trade=null;tradeRequest=false;endParty()
  invite=null;queue=null;match=null;me=at=room=host='';joining=false;players=[];peers=[];muted.clear();unread=0;chat=[];results=[];lastPose=''
  if(watching())changeIsland(null,false)
  getWorld().visitors.sync([]);close();notice()
 }
 function back(){send({type:'visit',to:me});close()}
 function receive(m){
  switch(m.type){
   case 'welcome':
    clearTimeout(waitTimer);me=at=m.id;joining=false;room=inputCode=m.code;inventory=m.inventory
    url=location.protocol==='file:'||['127.0.0.1','localhost'].includes(location.hostname)?m.url:location.origin
    write('code',room);lastPose='';show('friends');sfx('win')
    if(S.parcel?.owner===me)send({type:'parcel',...S.parcel})
    break
   case 'lobby':{
    const newly=m.queue&&!queue&&!m.queue.ids.includes(me)
    ;({players,host,queue,match}=m)
    if(newly&&game.hidden&&!pane)toast('好友邀请你一起玩「'+games[queue.kind]+'」，点联机加入')
    paint()
    if(pane&&pane!=='talk')render()
    break
   }
   case 'address':url=m.url;if(pane==='invite')render();break
   case 'people':
    peers=m.visitors;getWorld().visitors.sync(peers);break
   case 'island':{
    const stay=at===m.owner&&watching()
    at=m.owner;lastPose='';peers=[]
    if(!stay)close()
    if(stay&&m.scene.current===S.current&&['layout','scenery','furniture','residents','trails','crossing','streamOffset'].every(k=>JSON.stringify(S[k])===JSON.stringify(m.scene[k]))){
     S.fields=m.scene.fields;S.name=m.scene.name;S.roof=m.scene.roof;S.fed=m.scene.fed
     S.residents.forEach((_,i)=>getWorld().petStyle(i,S.fed[i]||0));getWorld().paint(S.roof);wallet();tick()
    }else{
     if(m.scene||watching())changeIsland(m.scene,stay&&m.scene?.current===S.current,m.landing)
     getWorld().visitors.sync([])
     if(party)getWorld().pause(true)
    }
    if(!stay)toast(m.scene?'来到 '+esc(who(at)?.name)+' 的岛啦！':'欢迎回到自己的岛')
    paint();break
   }
   case 'chat':{
    if(m.from!==me&&(muteAll||muted.has(m.from)))break
    chat.push(m);if(chat.length>60)chat.shift()
    if(pane==='talk'){
     const feed=$('#isChat');feed.innerHTML=messages();feed.scrollTop=feed.scrollHeight
    }else if(m.from!==me){
     unread=Math.min(unread+1,99);paint()
     if(!pane&&game.hidden&&!trade&&!peers.some(p=>p.id===m.from))toast(esc(m.name)+'　'+esc(m.text.slice(0,22)))
    }
    if(m.from!==me)getWorld().visitors.say(m.from,m.text)
    break
   }
   case 'invited':
    if(trade||invite||isBusy()||muted.has(m.from)||S.parcel){send({type:'answer',to:m.from,accept:false});break}
    invite=m;notice();sfx('pet');inviteTime=setTimeout(()=>{invite=null;notice()},29500);break
   case 'trade':
    tradeRequest=false
    if(!trade){
     if(!game.hidden||S.parcel||isBusy()){send({type:'cancelTrade',id:m.trade.id});break}
     invite=null;notice();prepare();close();trade=createSwapUI({me,pic,send})
    }
    trade.update(m.trade);break
   case 'tradeEnd':
    tradeRequest=false;trade?.dispose();trade=null;inventory=m.inventory;toast(esc(m.msg));if(m.success)sfx('win');break
   case 'posted':posted(m,true);break
   case 'round':
    close();prepare();getWorld().pause(true);game.hidden=false;hud.hidden=true
    party=startPartyGame(game,{me,players:m.players,send:data=>send({type:'input',data}),leave:()=>send({type:'leaveGame'}),sfx})
    party.update(m.state);break
   case 'frame':party?.update(m.state);break
   case 'roundEnd':
    endParty();if(m.inventory)inventory=m.inventory
    if(m.results){results=m.results;sfx('win')}
    show('games');if(m.msg)warn(m.msg);break
   case 'removed':disconnect();toast(esc(m.msg));break
   case 'note':toast(esc(m.msg));break
   case 'error':
    tradeRequest=false
    if(m.action==='parcel')posted(m,false)
    warn(m.msg);break
  }
 }
 function handle(e){
  const b=e.target.closest('[data-n]')
  if(e.target.classList.contains('is-shade')){close();return}
  if(!b||b.disabled)return
  e.stopPropagation();sfx()
  const [a,k]=b.dataset.n.split(':')
  if($('.is-error'))$('.is-error').hidden=true
  error=''
  switch(a){
   case 'close':close();break
   case 'create':case 'enter':start(a==='create');break
   case 'tab':show(k);break
   case 'home':back();break
   case 'go':send({type:'visit',to:k});break
   case 'ask':if(S.parcel)return warn('物品正在转移，请稍后再试');send({type:'invite',to:k});break
   case 'accept':case 'decline':reply(a==='accept');break
   case 'person':selected=k;show('person');break
   case 'mute':if(muted.has(k))muted.delete(k);else muted.add(k);show('friends');break
   case 'remove':selected=k;show('remove');break
   case 'kick':send({type:'kick',to:k});show('friends');break
   case 'chat':say($('#isSay').value);break
   case 'quick':say(phrases[+k]);break
   case 'silence':muteAll=!muteAll;write('quiet',muteAll?'1':'0');render();break
   case 'put':case 'take':parcel(k,a==='put');break
   case 'queue':send({type:'queue',kind:k});break
   case 'unqueue':send({type:'leaveGame'});break
   case 'start':send({type:'start'});break
   case 'exit':disconnect();toast('已离开好友房间');break
   case 'copy':{
    const input=$('#isLink');input.select()
    const fallback=()=>{let ok=false;try{ok=document.execCommand('copy')}catch{};toast(ok?'邀请链接已复制':'已选中链接，请复制分享')}
    if(navigator.clipboard?.writeText)navigator.clipboard.writeText(input.value).then(()=>toast('邀请链接已复制'),fallback)
    else fallback()
    break
   }
  }
 }
 root.addEventListener('click',handle)
 document.addEventListener('keydown',e=>{
  if(!pane||e.isComposing)return
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close()}
  else if(e.key==='Enter'&&pane==='join'&&!joining&&e.target.matches('input')){e.preventDefault();start(!$('#isCode').value.trim())}
 },true)
 setInterval(()=>{
  if(!me||!ws||ws.readyState!==1)return
  const now=performance.now()
  if(!watching()&&dirty&&now>=nextScene){
   const home=JSON.stringify(snapshot())
   if(sent!==home&&send({type:'scene',home:JSON.parse(home)}))sent=home
   dirty=false;nextScene=now+650
  }
  const pose=getWorld().player.pose().map(n=>Math.round(n*1000)/1000)
  const key=pose.join(',')
  if(lastPose!==key||now-sendAt>2400){
   send({type:'move',x:pose[0],z:pose[1],a:pose[2]});lastPose=key;sendAt=now
  }
 },86)
 return {init,paint,show,back,blocking:blocked,queued}
}
