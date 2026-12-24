import QR from 'qrcode/lib/core/qrcode.js'
import {html,btn,pic,roundBtn} from './menu.js'
import {ico} from './symbols.js'
import {inks} from './store.js'
import {goods,carts,themes,people,needed,money,tasks,checkPlan} from './sim.js'
import {jobs,staff,setupError} from './jobs.js'

const here=location.protocol==='http:'&&!globalThis.MARKET_WEB
const local=here&&['localhost','127.0.0.1'].includes(location.hostname)
const invite=/^#join=(\d{6})$/.exec(location.hash)?.[1]
const read=k=>{try{return sessionStorage.getItem(k)}catch{}}
const save=(k,v)=>{try{if(v)sessionStorage.setItem(k,v);else sessionStorage.removeItem(k)}catch{}}
const badge=(n,label)=>'<b class="roomNo" style="--slot:'+inks[n]+'">'+(label||'P'+(n+1))+'</b>'
const roomBtn=(key,label,cls='',title)=>btn('net:'+key,label,cls,title)
const icons={shopper:'ShoppingCart',stock:'Tags',cashier:'Receipt'}
function qr(url){
 const {size,data}=QR.create(url,{errorCorrectionLevel:'M'}).modules
 let d=''
 data.forEach((v,i)=>{if(v)d+='M'+(i%size)+' '+Math.floor(i/size)+'h1v1h-1z'})
 return '<svg class="matrix" viewBox="-4 -4 '+(size+8)+' '+(size+8)+'" shape-rendering="crispEdges" role="img" aria-label="扫码加入房间"><path d="'+d+'" fill="#093830"/></svg>'
}
function welcome(code,message,busy){
 if(globalThis.MARKET_WEB)return `<div class="roomWrap"><section class="door">
 <div class="flex bet">${roundBtn('net:home','ArrowLeft','返回游戏')}<b>${ico('Wifi',19)} 超市大作战</b><i></i></div>
 <div class="doorArt">${pic('gran')}${pic('mom')}${pic('student')}</div>
 <h1>电脑开房，手机扫码</h1>
 <p>网页支持同机游玩。局域网联机请在电脑上解压下载包，安装 Node.js 18 或更新版本，运行对应系统的「启动联机」。</p>
 <p>手机连上同一 Wi-Fi，扫电脑上的房间码，选好身份后点「我准备好了」。</p>
 <a class="mainBtn" href="./MarketDash-LAN.zip" download>下载联机版 · Mac / Windows</a>
 <a class="sub" href="./guide.html">看 45 秒联机实录</a>
 </section></div>`

 const file=!here
 const intro=file?'请双击「局域网联机」文件夹里的启动脚本，在电脑上开房。':code?'连接房主所在的 Wi-Fi，输入昵称即可加入。':'所有设备需连接同一个局域网。'
 return `<div class="roomWrap"><section class="door">
 <div class="flex bet">${roundBtn('net:home','ArrowLeft','首页')}<b>${ico('Wifi',19)} 超市大作战</b><i></i></div>
 <div class="doorArt">${pic('gran')}${pic('mom')}${pic('student')}</div>
 <h1>${file?'局域网联机':code?'加入房间 '+code:'局域网大厅'}</h1>
 <p>${busy?'正在连接房间…':html(message||intro)}</p>
 ${busy?'':file?'<a class="mainBtn" href="http://127.0.0.1:5417/#host" target="_blank" rel="noopener">打开已启动的联机服务</a>':`
 ${local&&!code?roomBtn('create',ico('Crown')+'创建房间','mainBtn'):''}
 ${!code?'<input id="joinCode" type="text" autocomplete="off" inputmode="numeric" placeholder="6 位房间号" aria-label="房间号" maxlength="6">':''}
 <input id="joinName" type="text" autocomplete="off" placeholder="我的昵称（选填）" maxlength="10" aria-label="昵称">
 ${roomBtn('join',ico('LogOut',19)+'加入房间',local&&!code?'sub':'mainBtn')}
 ${code?roomBtn('manual','输入其他房间号','link'):''}`}
 </section></div>`
}
function profile(me,members){
 const p=me.profile
 if(me.index<0)return `<div class="coach">${pic('clerk')}<b>店长观战</b><p>开局后点击画面下方的名字，切换跟随视角。四个席位均可留给其他玩家。</p></div>`
 const roles=Object.entries(jobs).map(([id,title])=>{
  const busy=id!=='shopper'&&members.some(m=>m.index>=0&&m.id!==me.id&&m.profile.job===id)
  const label=ico(icons[id],17)+title
  return busy?'<button disabled>'+label+'<small>已选</small></button>':roomBtn('job:'+id,label,p.job===id?'active':'')
 }).join('')
 return `<div class="roleSelect">${roles}</div>
 ${staff(p)?`<div class="staffDesc">${pic('clerk')}<div><strong>${jobs[p.job]}</strong>
 <p>${p.job==='cashier'?'在两座收银台间切换，重复扫码或多收 3 元。采购员需要核对小票，纠正后才能结账。':'走近货架，点「调整」临时改价 12 秒，也可以交换两个货架的商品。'}</p><small>所有采购员结账后，本局结束。</small></div></div>`:`
 <div class="faces">${Object.entries(people).map(([id,label])=>roomBtn('id:'+id,pic(id)+'<b>'+label+'</b>'+(id===p.id?ico('Check',19):''),id===p.id?'selected':'')).join('')}</div>
 <div class="flex bet"><b>选推车</b><small>${carts[p.cart].note}</small></div>
 <div class="carts">${Object.entries(carts).map(([id,c])=>roomBtn('cart:'+id,pic(id)+'<span><b>'+c.name+'</b><small>'+c.cap+' 件 · '+c.speed+' m/s</small></span>',id===p.cart?'selected':'')).join('')}</div>
 <div class="flex bet"><b>行进方式</b><div class="toggle">${roomBtn('nav:guide',ico('Navigation',15)+'导航',p.nav?'active':'')}${roomBtn('nav:free',ico('Footprints',15)+'自由',!p.nav?'active':'')}</div></div>`}
 `
}
function order(plan){
 const m=plan.mission
 return `<div class="workOrder"><div class="flex bet"><b>${ico('ClipboardList',17)}${tasks[m.mode]}</b><span>${m.mode==='list'?needed(m)+' 件':'预算 ¥'+money(m.budget)}</span></div>
 <div class="groceryRow">${m.mode==='open'?'自选 '+m.kinds+' 种不同商品':m.list.map(r=>'<span>'+pic(r.id)+goods[r.id].name+' ×'+r.qty+(m.mode==='limit'?' ≤¥'+money(r.max):'')+'</span>').join('')}</div></div>`
}
function seats(members,me){
 const list=members.filter(p=>p.index>=0)
 return `<div class="seatTitle"><b>${ico('UsersRound',18)} 玩家席位</b><strong>${list.length} / 4</strong></div><div class="seats">${[0,1,2,3].map(i=>{
 const s=list[i]
 if(!s)return '<div class="emptySeat"><span>＋</span> 虚位以待</div>'
 const mine=s.id===me.id
 return `<div class="seat ${mine?'mine':''}">${badge(i)}${pic(staff(s.profile)?'clerk':s.profile.id)}
 <div><b>${html(s.name)}${mine?' · 我':''}</b><small>${jobs[s.profile.job]} · ${!s.online?'已掉线':s.host?'房主':s.ready?'已准备':'选角中'}</small></div>
 ${me.host&&!s.host?roomBtn('remove:'+s.id,ico('X',15),'removeSeat','移除玩家'):s.ready&&s.online?ico('Check',17):''}</div>`
 }).join('')}</div>`
}
function lobby(room,seat,address,url){
 const {members,plan,code}=room,me=members.find(p=>p.id===seat.id),host=me.host
 const list=members.filter(p=>p.index>=0),players=list.map(p=>p.profile)
 const pending=members.filter(p=>!p.online||(!p.host&&!p.ready)).length
 const small=list.find(p=>!staff(p.profile)&&carts[p.profile.cart].cap<needed(plan.mission))
 const warning=checkPlan(plan)||setupError(players)||(small?small.name+' 需要更大的推车':'')
 const note=warning||(host?(pending?'等待 '+pending+' 位玩家准备':list.length===1&&members.length===1?'邀请好友扫码加入':'全员准备就绪'):me.ready?'已准备 · 等待房主开局':'确认任务和身份后准备')
 const nav=`<div class="roomHead"><div class="flex">${roundBtn('net:leave','LogOut',host?'解散房间':'离开房间')}<div><strong>超市大作战</strong><span>${ico('Wifi',15)} 局域网 · ${host?'房主':'玩家'}</span></div></div>
 <div class="roomCode"><small>房间号</small><b>${code}</b></div></div>`
 const detail=`<div class="shopInfo">${ico('Store',16)} ${themes[plan.theme]} · ${plan.floors.length} 层 · ${plan.queues?'顾客排队':'快速通道'}</div>`
 const qrPanel=host?`<aside class="invite"><b>${ico('QrCode',21)} 手机扫码加入</b>
 ${url?qr(url):'<p>未找到局域网地址。连接 Wi-Fi 后刷新本页。</p>'}
 <small>与房主连接同一 Wi-Fi</small>
 ${url?roomBtn('copy',ico('Copy',14)+html(new URL(url).host),'copyLink','复制邀请链接'):''}
 ${seat.addresses.length>1?roomBtn('address','切换网卡 · '+html(address.name),'link'):''}
 <div class="manager">${btn('layout',ico('Store',18)+'超市规划'+ico('ChevronRight',15))}${btn('mission',ico('ClipboardList',18)+'下达任务'+ico('ChevronRight',15))}
 ${roomBtn('theme',ico('Gift',18)+themes[plan.theme]+ico('RotateCw',15))}${roomBtn('queue',ico('UsersRound',18)+'顾客排队<span>'+(plan.queues?'开':'关')+'</span>')}</div>
 </aside>`:''
 return `<div class="roomWrap"><section class="roomCard ${host?'hosting':'visiting'}">${nav}
 <div class="roomBody">${qrPanel}<div class="roomCore">
 <div class="flex bet mySeat"><b>${me.index>=0?badge(me.index):ico('Eye',20)}${html(me.name)}</b>
 ${host?roomBtn('watch',ico(me.index>=0?'Eye':'Gamepad2',17)+(me.index>=0?'仅观战':'加入游戏'),'sub'):detail}</div>
 ${profile(me,members)}
 ${order(plan)}
 ${seats(members,me)}
 </div></div>
 <div class="roomFoot"><span class="${warning?'roomWarn':''}">${html(note)}</span>${host?roomBtn('start','开始营业'+ico('ArrowRight',20),'mainBtn'):roomBtn('ready',ico(me.ready?'Undo2':'Check',19)+(me.ready?'取消准备':'我准备好了'),me.ready?'sub':'mainBtn')}</div>
 </section></div>`
}

// The seat token lives only in this tab. It is never included in a QR or broadcast.
export function createLan(ui,actions){
 let socket,seat,room,match,active=false,joining=false,timer,seq=0,watch=0,card=invite,error='',addr=0,missing=[],lastInput,lastSent=0
 const status=document.createElement('div')
 status.className='netStatus';document.body.append(status)
 const changeHash=hash=>{if(here)history.replaceState(null,'',location.pathname+hash)}
 function tokenKey(code){return 'market-room-'+code}
 function address(){return seat?.addresses?.[addr]}
 function url(){return address()?'http://'+address().ip+':'+location.port+'/#join='+seat.code:''}
 function render(){
  const scroll=ui.querySelector('.roomBody')?.scrollTop||0
  ui.innerHTML=room?lobby(room,seat,address(),url()):welcome(card,error,joining)
  if(scroll)ui.querySelector('.roomBody').scrollTop=scroll
 }
 function showStatus(){
  status.innerHTML=!active?'':joining&&seat?ico('Wifi',18)+' 连接中断，正在重连…'+roomBtn('exit','退出','link'):
   match&&!match.data.done&&missing.length?ico('Wifi',18)+' 已暂停 · 等待 '+html(missing.join('、'))+' 重连'+(seat.host?roomBtn('back','返回房间','link'):''):''
 }
 function leave(message='',home=false){
  clearTimeout(timer)
  if(seat)save(tokenKey(seat.code),null)
  const old=socket;socket=null;old?.close()
  active=!home;room=match=seat=null;joining=false;missing=[];addr=0;card=null;error=message
  changeHash(home?'':'#lan');showStatus();actions.exit(home)
  if(home&&message)actions.notice(message)
 }
 function send(t,extra={}){
  if(!socket||socket.readyState!==1||joining&&seat&&t!=='resume')return false
  socket.send(JSON.stringify({t,...extra,seq:++seq}))
  return true
 }
 function connect(request){
  clearTimeout(timer);socket?.close()
  const ws=socket=new WebSocket('ws://'+location.host+'/room')
  seq=0;joining=true;showStatus()
  if(!seat)render()
  const timeout=setTimeout(()=>{if(joining&&socket===ws)ws.close()},6500)
  ws.onopen=()=>{if(ws===socket)send(request.t,request)}
  ws.onclose=()=>{
   clearTimeout(timeout)
   if(socket!==ws||!active)return
   joining=true;showStatus()
   if(!seat){
    if(request.t==='resume'&&request.token){
     error='连接中断，正在重试…'
     status.innerHTML=ico('Wifi',18)+error+roomBtn('exit','退出','link')
     timer=setTimeout(()=>connect(request),1100);return
    }
    joining=false;error='连接失败，请检查房主电脑和 Wi-Fi';render();return
   }
   timer=setTimeout(()=>connect({t:'resume',code:seat.code,token:seat.token}),900)
  }
  ws.onmessage=e=>{
   if(socket!==ws)return
   const m=JSON.parse(e.data)
   switch(m.t){
    case 'seat':
     clearTimeout(timeout);seat=m;joining=false;error=''
     save(tokenKey(m.code),m.token)
     changeHash('#join='+m.code);showStatus()
     break
    case 'error':
     if(seat&&!joining)return actions.notice(m.message)
     if(request.t==='resume')save(tokenKey(request.code),null)
     return leave(m.message)
    case 'closed':return leave(m.message)
    case 'lobby':{
     const prior=room
     room=m;match=null;missing=[];showStatus()
     if(prior&&prior.rev!==room.rev&&!seat.host&&prior.members.some(p=>p.id===seat.id&&p.ready))actions.notice('房主已更新房间，请核对后重新准备')
     actions.lobby(m.plan,seat.host)
     break
    }
    case 'play':
     match=m;watch=0;missing=[];lastInput=null;showStatus()
     mount()
     break
    case 'snap':if(match){match.data=m.data;actions.receive(m.data)}break
    case 'status':
     missing=m.missing;showStatus()
     if(missing.length)actions.blur()
     break
   }
  }
 }
 function input(value){
  if(!match||missing.length||joining)return
  const now=performance.now()
  if(lastInput&&value.x===lastInput.x&&value.z===lastInput.z&&value.dash===lastInput.dash){
   if(!value.x&&!value.z||now-lastSent<175)return
  }
  if(lastInput&&now-lastSent<30&&(value.x||value.z)&&(lastInput.x||lastInput.z)&&value.dash===lastInput.dash)return
  if(send('move',{round:match.round,input:value})){lastInput=value;lastSent=now}
 }
 function mount(){
  const {setup,plan,index,host,round,data}=match
  actions.start(plan,setup,{index:index<0?watch:index,watch:index<0,code:seat.code,host,data,input,
   command:(action,arg)=>send('act',{round,action,arg}),point:target=>send('walk',{round,target})})
 }
 function publish(plan){
  if(!seat?.host||match)return
  if(!send('plan',{plan}))actions.notice('连接中断，重连后请再次保存')
 }
 function open(){
  active=true
  if(!here){render();return}
  if(card&&read(tokenKey(card)))return connect({t:'resume',code:card,token:read(tokenKey(card))})
  if(location.hash==='#host'&&local)return event('create')
  changeHash(card?'#join='+card:'#lan');render()
 }
 function event(key,arg){
  if(key==='home')return leave('',true)
  if(key==='exit')return leave()
  if(joining)return
  if(key==='create'&&local&&!seat)return connect({t:'create',plan:{...actions.plan(),queues:actions.plan().queues??true}})
  if(key==='manual'){card=null;changeHash('#lan');error='';return render()}
  if(key==='join'&&!seat){
   const code=card||ui.querySelector('#joinCode')?.value.trim()
   if(!/^\d{6}$/.test(code))return actions.notice('请输入 6 位房间号')
   return connect({t:'join',code,name:ui.querySelector('#joinName').value})
  }
  if(!seat)return
  if(key==='leave'){
   if(seat.host&&room.members.length>1&&!confirm('解散房间并让所有玩家退出？'))return
   send('leave');return leave('',seat.host)
  }
  if(key==='wait')return actions.notice('请等待房主返回大厅')
  if(key==='back'&&seat.host&&match){
   if(match.data.done||confirm('结束本局，所有玩家一起返回房间？'))send('back')
   return
  }
  if(key==='next'&&match?.index<0&&match.setup.length>1){watch=(watch+1)%match.setup.length;return actions.follow(watch)}
  if(!room||match)return
  const me=room.members.find(m=>m.id===seat.id)
  if(['job','id','cart','nav'].includes(key))return send('profile',{key,value:key==='nav'?arg==='guide':arg})
  if(key==='ready')return send('ready',{ready:!me.ready,rev:room.rev})
  if(!seat.host)return
  if(key==='start'||key==='watch')return send(key)
  if(key==='remove'&&confirm('移除该玩家的席位？'))return send('remove',{id:Number(arg)})
  if(key==='theme'){
   const opts=Object.keys(themes)
   return publish({...room.plan,theme:opts[(opts.indexOf(room.plan.theme)+1)%opts.length]})
  }
  if(key==='queue')return publish({...room.plan,queues:!room.plan.queues})
  if(key==='address'){addr=(addr+1)%seat.addresses.length;return render()}
  if(key==='copy'){
   const link=url(),fallback=()=>prompt('复制邀请链接',link)
   if(!navigator.clipboard)return fallback()
   navigator.clipboard.writeText(link).then(()=>actions.notice('已复制邀请链接'),fallback)
  }
 }
 return {open,event,publish,render,get theme(){return match?.plan.theme||room?.plan.theme},
  get linked(){return !!seat},get direct(){return here&&(!!invite||['#lan','#host'].includes(location.hash)||!local)}}
}
