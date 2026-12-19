import {RemoteMatch} from '../online/protocol.js'
import QR from 'qrcode/lib/core/qrcode.js'
import {HEROES as H,IDS} from './data.js'
import {icon} from './icons.js'
const $=s=>document.querySelector(s)
const escape=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const safeCode=s=>s.trim().toUpperCase().replace(/[^A-Z2-9]/g,'').slice(0,7)
const team=['苍星军','赤曜军']
const card=(name,text)=>'<button data-net="'+name+'" class="thin">'+text+'</button>'
const remember=(k,v)=>{try{if(v==null)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch{}}
const action=(id,label,disabled=false)=>'<button class="gold" data-net="'+id+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const title=(name)=>'<h2>'+name+'</h2>'
function qr(canvas,url){
 let {modules}=QR.create(url,{errorCorrectionLevel:'M'}),size=modules.size
 let c=canvas.getContext('2d')
 canvas.width=canvas.height=(size+8)*6;c.fillStyle='#fff';c.fillRect(0,0,canvas.width,canvas.height)
 c.fillStyle='#061527'
 for(let i=0;i<size;i++)for(let j=0;j<size;j++)if(modules.get(j,i))c.fillRect((i+4)*6,(j+4)*6,6,6)
}
export class Party{
 constructor(api){
   this.api=api;this.hosted=document.documentElement.dataset.lan==='true';this.active=null
   this.panel=$('#party');this.content=$('#party article')
   this.panel.addEventListener('click',e=>{let b=e.target.closest('[data-net]');if(b&&!b.disabled)this.handle(b.dataset.net)})
   this.panel.addEventListener('keydown',e=>{
     if(e.key==='Enter'&&e.target.tagName==='INPUT'&&!e.isComposing)this.handle($('#roomCode')?.value?'join':'create')
     if(e.key==='Escape'&&!this.room)this.leave()
   })
   this.panel.addEventListener('input',e=>{
    if(e.target.id==='roomCode')e.target.value=safeCode(e.target.value)
   })
   this.deadline=0
   this.latency=null
   if(this.hosted){
    document.body.classList.add('hosted')
    let code=safeCode(location.hash.slice(1))
    let token=remember('starId:'+code)
    if(code.length===7){
     this.open(code)
     if(token)this.connect({op:'resume',code,token})
    }
   }
   this.timer=setInterval(()=>{
    if(this.ws?.readyState===1)this.send({op:'ping',at:Date.now()})
   },2000)
 }
 get showing(){return !this.panel.hidden}
 get me(){return this.room?.players.find(p=>p.id===this.room.me)}
 get owner(){return this.room?.owner===this.room?.me}
 open(code=''){
  this.panel.hidden=false
  let body=this.hosted?
   '<p class="netIntro">同一局域网内可与朋友组队或对战</p><label>玩家昵称<input placeholder="输入你的名字" id="pilot" maxlength="9" autocomplete="off" value="'+escape(remember('pilot')||'')+'"></label>'+
   '<label>房间码<input id="roomCode" maxlength="7" value="'+escape(code)+'" autocomplete="off" placeholder="创建房间时留空"></label>'+
   '<div class="netButtons">'+card('create','创建房间')+action('join','加入房间')+'</div><p class="netStatus"></p>'
   :(location.protocol==='file:'?'':'<p><a href="./Starfall-II.zip" download>下载单机与局域网版 ↓</a></p>')+
    '<p>房主需要 Node.js 22。解压后在 Mac 上双击 <b>启动局域网.command</b>，或在解压目录运行 <b>node lan.cjs</b>，从终端显示的网址创建房间。</p><p>朋友连上同一局域网后，扫码或用浏览器打开房主发来的邀请链接即可加入。</p><p>只想自己练习时，直接选择单人对战。</p>'+action('leave','返回选将')
  this.content.className='arrival'
  this.content.innerHTML='<button aria-label="返回" class="close" data-net="leave">'+icon('close')+'</button>'+title('局域网组队')+body
 }
 notice(msg){
  let line=$('.netStatus')
  if(this.showing&&line)line.textContent=msg
  else this.api.hint(msg)
 }
 send(packet){if(this.ws?.readyState===1)this.ws.send(JSON.stringify(packet))}
 connect(packet){
  if(this.ws){let old=this.ws;this.ws=null;old.close()}
  clearTimeout(this.retry);this.pending=packet;this.notice(packet.op==='resume'?'正在恢复连接…':'正在连接…')
  const ws=this.ws=new WebSocket('ws://'+location.host+'/play')
  ws.onopen=()=>{if(ws===this.ws)this.send(packet)}
  ws.onmessage=e=>{if(ws===this.ws)this.onPacket(JSON.parse(e.data))}
  ws.onclose=e=>{
   if(ws!==this.ws)return
   this.ws=null
   if(e.code===4009){this.leave();this.api.hint('此位置已在另一个窗口连接');return}
   if(this.ticket){
    if(!this.deadline)this.deadline=Date.now()+85000
    if(Date.now()<this.deadline){
     this.notice('连接断开，正在重连…')
     $('#signal').textContent='重连中'
     this.retry=setTimeout(()=>this.connect({...this.ticket,op:'resume'}),1200)
     return
    }
    this.leave();this.api.hint('重连超时，请重新加入');return
   }
   this.pending=null
   this.notice('无法连接，请检查房主是否仍在运行服务')
  }
 }
 onPacket(d){
  if(d.op==='error'){
    if(this.pending?.op==='resume'){
     this.leave();this.open()
    }
    this.pending=null;this.notice(d.msg);return
  }
  if(d.op==='pong'){
    this.latency=Math.max(0,Date.now()-d.at)
    this.renderSignal()
    return
  }
  if(d.op==='ticket'){
    this.ticket=d;this.pending=null;this.deadline=0;remember('starId:'+d.code,d.token)
    history.replaceState(null,'','#'+d.code);return
  }
  if(d.op==='room'){
    this.room=d
    if(d.phase==='lobby'){
      if(this.active){this.api.home();this.active=null}
      this.draw()
    }else if(d.phase==='end'&&this.active)this.api.finish(this.owner)
    return
  }
  if(d.op!=='state'||!this.room||!this.me)return
  const first=!this.active
  if(first)this.active=new RemoteMatch(this.room.bridge,this.me.slot,p=>this.send(p))
  const m=this.active,oldWinner=m.winner,prev=m.me?.bag.join('/'),gold=Math.floor(m.me?.gold)
  const events=m.apply(d)
  if(first){
   this.panel.hidden=true
   this.api.start(m,this.room.bridge)
   $('#signal').hidden=false
   this.renderSignal()
  }
  for(let e of events)this.api.notify(e)
  if(m.winner!=null&&oldWinner==null&&!events.some(e=>e.type==='over'))this.api.notify({type:'over',winner:m.winner})
  const changed=prev!==m.me.bag.join('/')
  if(changed||gold!==Math.floor(m.me.gold))this.api.refreshShop(changed)
 }
 renderSignal(){
  if(!this.active)return
  $('#signal').textContent=team[this.active.me.team]+'  ·  '+(this.latency==null?'LAN':this.latency+' ms')
 }
 draw(){
  this.panel.hidden=false
  let r=this.room,me=this.me
  let invite=location.origin+'/#'+r.code
  let column=side=>{
   let group=r.players.filter(p=>p.team===side)
   return '<section class="side s'+side+'"><header>'+icon(side?'sun':'ice')+team[side]+'<small>'+group.length+' / 5</small></header>'+
   Array.from({length:5},(_,i)=>{
    let p=group[i]
    if(!p)return '<div class="vacant">'+icon('shield')+'电脑补位</div>'
    return '<div class="member '+(p.id===r.me?'mySeat':'')+'">'+this.api.pic(p.hero)+'<strong>'+escape(p.name)+(p.id===r.me?' <em>我</em>':'')+'</strong><span>'+H[p.hero].name+'</span><small>'+(!p.connected?'断线':p.id===r.owner?'房主':p.ready?'已准备':'待准备')+'</small></div>'
   }).join('')+'</section>'
  }
  let ready=r.players.filter(p=>p.connected)
  let canStart=ready.length>=2&&ready.every(p=>p.id===r.owner||p.ready)
  let choices=IDS.map(k=>{
    let taken=r.players.some(p=>p.id!==r.me&&p.team===me.team&&p.hero===k)
    return '<button data-net="pick-'+k+'" '+(taken?'disabled':'')+' class="'+(me.hero===k?'picked':'')+'" style="--hue:'+H[k].color+'">'+this.api.pic(k)+'<b>'+H[k].name+'</b></button>'
  }).join('')
  this.content.className='lobby'
  this.content.innerHTML='<div class="roomHead">'+card('leave','退出房间')+title('组队大厅')+'<b>房间码　<span>'+r.code+'</span></b></div>'+
  '<div class="teamsNet">'+column(0)+'<aside><canvas id="qr"></canvas><small>同一局域网扫码加入</small><input class="invite" readonly value="'+escape(invite)+'">'+card('copy','复制邀请链接')+'</aside>'+column(1)+'</div>'+
  '<div class="teamFoot"><div class="netMap">'+card('switchmap',r.bridge?'霜月天桥　·　单路':'云海峡谷　·　三路')+'<small>'+(this.owner?'点击切换地图':'房主选择地图')+'</small></div><div class="netPicks">'+choices+'</div><div>'+card('side','切换阵营')+'</div></div>'+
  '<footer><p class="netStatus">'+(canStart?'全员就绪，等待房主开战':ready.length<2?'等候好友加入，至少需要两位真人':'更换英雄或阵营后，请重新准备')+'</p>'+
  (this.owner?action('begin','开始对战',!canStart):action('ready',me.ready?'取消准备':'准备'))+'</footer>'
  qr($('#qr'),invite)
  if(!this.owner)$('[data-net=switchmap]').disabled=true
 }
 handle(k){
  if(k==='leave'){this.leave();return}
  if(k==='create'||k==='join'){
    if(this.pending)return
    let name=$('#pilot').value.trim(),code=safeCode($('#roomCode').value)
    if(!name){this.notice('请输入昵称');$('#pilot').focus();return}
    if(k==='join'&&code.length!==7){this.notice('请输入七位房间码');return}
    remember('pilot',name)
    this.connect({op:k,code,name,hero:this.api.hero(),bridge:this.api.bridge()})
    return
  }
  if(k==='copy'){
   let i=$('.invite');i.focus();i.select();i.setSelectionRange(0,i.value.length)
   let success=false
   try{success=document.execCommand('copy')}catch{}
   this.notice(success?'邀请链接已复制':'请复制已选中的邀请链接');return
  }
  if(k.startsWith('pick-'))this.send({op:'hero',hero:k.slice(5)})
  else if(k==='ready')this.send({op:k,value:!this.me.ready})
  else if(k==='switchmap')this.send({op:'map',bridge:!this.room.bridge})
  else if(['side','begin','reset'].includes(k))this.send({op:k})
 }
 leave(){
  clearTimeout(this.retry)
  if(this.ws){let old=this.ws;this.send({op:'leave'});this.ws=null;old.close()}
  if(this.ticket)remember('starId:'+this.ticket.code,'')
  if(this.hosted)history.replaceState(null,'',location.pathname)
  if(this.active)this.api.home()
  this.ticket=this.active=this.room=this.pending=null
  this.panel.hidden=true;$('#signal').hidden=true
 }
}
