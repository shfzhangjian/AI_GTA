import {miniHero,roster} from './crew.js'
import {Rooms,roomURL} from './rooms.js'
import {tuneTrack} from './beatmap.js'
import {tracks,levels} from './rhythm.js'
import {disciplines,raceTime} from './course.js'

// The static Pages catalog has no same-origin WebSocket relay.
const pages=location.hostname.endsWith('.github.io')
const bridge=window.webkit?.messageHandlers?.beatShift
let activeSocket
if(bridge)window.beatShiftSocket=(id,kind,data)=>{
  const ws=activeSocket
  if(!ws||ws.token!==id)return
  if(kind==='message')ws.onmessage?.({data})
  else if(kind==='close')ws.close(true)
}
class DeviceSocket{
  constructor(url){
    activeSocket=this;this.readyState=0;this.token=Math.random().toString(36).slice(2)
    bridge.postMessage({action:'connectRoom',url,id:this.token}).then(()=>{
      if(this.readyState===0){this.readyState=1;this.onopen?.()}
    }).catch(()=>this.close(true))
  }
  send(data){
    if(this.readyState!==1)throw new Error('未连接')
    bridge.postMessage({action:'sendRoom',id:this.token,data}).catch(()=>this.close(true))
  }
  close(remote=false){
    if(this.readyState===3)return
    this.readyState=3
    if(activeSocket===this)activeSocket=null
    bridge.postMessage({action:'leaveRoom',id:this.token}).catch(()=>{})
    if(remote)this.onclose?.({})
  }
}
const layout=`
<div class="sheetTitle"><span class="micro">MULTIPLAYER</span><h2>多人对战</h2></div>
<div class="partySetup">
  <div class="seg"><button data-party="split">同屏双人</button><button data-party="net">联机房间</button></div>
  <div class="currentTrack"><span></span><b></b></div>
  <div class="splitSetup">
    <div class="sideGuide">
      <div><strong>1P</strong><b>左侧玩家</b><span>D　F　J　K</span>${miniHero()}</div>
      <div><strong>2P</strong><b>右侧玩家</b><span>←　↑　↓　→</span>${miniHero(1)}</div>
    </div>
    <p class="splitHint"></p>
    <button id="playSplit" class="warm wide">开始同屏对战</button>
  </div>
  <div class="netSetup" hidden>
    <div class="onlinePerson"><label>玩家名<input id="alias" placeholder="输入昵称" maxlength="12" autocomplete="off"></label>${miniHero()}</div>
    <label>联机地址</label>
    <div class="inline"><input id="endpoint" aria-label="联机地址" autocapitalize="none" autocomplete="off" spellcheck="false" placeholder="电脑 IP:5196 或 wss://…"><button id="findLAN" class="soft">搜索</button></div>
    <p class="netHint">同一 Wi-Fi 下，在 Mac 上打开「启动联机.command」，两端填同一个地址。异地联机可填部署好的 WSS 地址。</p>
    <button id="createRoom" class="warm wide">创建房间 · 2–4 人</button>
    <div class="inline enterCode"><input id="roomCode" maxlength="6" inputmode="numeric" placeholder="输入 6 位房间号" aria-label="房间号"><button id="joinRoom" class="soft">加入房间</button></div>
  </div>
</div>
<div class="lobby" hidden>
  <div class="codeLine"><span>房间号</span><b></b><button class="soft copyCode">复制</button></div>
  <p class="serverTag"></p>
  <div class="currentTrack"><span></span><b></b></div>
  <div class="seats"></div>
  <p class="lobbyHint"></p>
  <div class="sourceRow lobbyActions"></div>
  <button class="leaveRoom">离开房间</button>
</div>
<div class="infoLine" role="status"></div>`

export function partyPanel({crew,selection,enableSound,choose,openSongs,launch,stop,receive,abort,storage}){
  const dialog=document.querySelector('#partyDialog'),$=q=>dialog.querySelector(q)
  $('section').innerHTML=layout
  const rooms=new Rooms({WebSocket:bridge?DeviceSocket:globalThis.WebSocket,onEvent:event})
  const input=$('#endpoint'),name=$('#alias')
  if(pages)input.placeholder='wss://你的服务器/room'
  const msg=(s,bad=true)=>{$('.infoLine').textContent=s;$('.infoLine').classList.toggle('bad',bad)}
  const title=(el,cfg)=>{
    el.querySelector('span').textContent=disciplines[cfg.kind]+' · '+levels[cfg.level]
    el.querySelector('b').textContent=cfg.custom?.title||tracks[cfg.track]?.title
  }
  let pending=false,started=false
  function selectionConfig(){
    const config=selection()
    if(config.track===3){
      const {id,bpm,offset,grid,title}=tracks[3]
      config.custom={id,bpm,offset,grid,title}
    }
    return config
  }
  function setup(tab){
    $('.partySetup').hidden=false;$('.lobby').hidden=true
    $('.sheetTitle h2').textContent='多人对战'
    $('.sheetX').hidden=false
    dialog.querySelectorAll('[data-party]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.party===tab)))
    const net=tab==='net',cfg=selectionConfig()
    $('.netSetup').hidden=!net;$('.splitSetup').hidden=net
    crew.paint();title($('.partySetup .currentTrack'),cfg)
    $('.splitHint').textContent=({classic:'看同一条音轨，按相同颜色的动作键，分别判定得分。',street:'一起看示范，然后各自重复四拍动作。',skate:'两条赛道各自换道与翻板，跟拍加速，先冲线者胜。',run:'在各自赛道翻越、滑铲、收集音晶，比拼总分。'})[cfg.kind]+' 触屏可同时点击左右两组按键，横屏更宽。'
    $('#createRoom').textContent=cfg.custom?'用自选音乐开房':'创建房间 · 2–4 人'
    const hint=pages?'此试玩页需要独立的 WSS 联机地址。局域网对战请在 Mac 上运行「启动联机.command」，用终端里显示的网址打开游戏。':'在 Mac 上运行「启动联机.command」，同一 Wi-Fi 下填相同的服务地址。异地联机可填已部署的 WSS 地址。'
    $('.netHint').textContent=hint+(cfg.custom?' 每位玩家需选择同一份音频，音乐不会上传。':'')
    msg('')
  }
  function pendingState(value){
    pending=value
    for(const el of dialog.querySelectorAll('.partySetup button,.partySetup input'))el.disabled=value
  }
  function leave(){
    if(started)abort()
    started=false;rooms.leave();pendingState(false);dialog.close()
  }
  function addButton(label,handler,primary,disabled=false){
    const btn=document.createElement('button')
    btn.textContent=label;btn.className=primary?'warm':'soft';btn.onclick=handler;btn.disabled=disabled
    $('.lobbyActions').appendChild(btn)
    return btn
  }
  function lobby(){
    const r=rooms.room
    if(!r)return
    const cfg=r.config,custom=cfg.custom,me=r.players.find(p=>p.id===rooms.id)
    const host=rooms.id===r.host,match=!custom||tracks[3]?.id===custom.id,over=r.phase==='results'
    const waiting=r.phase==='playing'
    if(waiting&&!me.done)return
    if(!dialog.open)dialog.showModal()
    $('.sheetX').hidden=true
    $('.sheetTitle h2').textContent=over?'本局排名':waiting?'等待其他玩家':'联机房间'
    $('.partySetup').hidden=true;$('.lobby').hidden=false
    $('.codeLine b').textContent=r.code
    $('.serverTag').textContent='服务地址  '+input.value
    title($('.lobby .currentTrack'),cfg)
    let people=[...r.players]
    const race=cfg.kind==='skate'
    if(over)people.sort((a,b)=>(a.result.score-b.result.score)*(race?1:-1))
    $('.seats').replaceChildren(...people.map((p,i)=>{
      const row=document.createElement('div')
      row.innerHTML='<em></em><b></b><small></small><span></span>'
      row.querySelector('em').textContent=over?'#'+(i+1):'P'+(i+1)
      row.querySelector('b').textContent=p.name
      row.querySelector('small').textContent=[roster[p.hero].name,p.id===r.host?'房主':'',p.id===rooms.id?'我':''].filter(Boolean).join(' · ')
      row.querySelector('span').textContent=p.done?(race?raceTime(p.result.score):p.result.score+' 分'):waiting?'比赛中':p.ready?'已准备':'未准备'
      row.classList.toggle('ok',p.done||p.ready)
      return row
    }))
    $('.lobbyActions').replaceChildren()
    const all=r.players.length>1&&r.players.every(p=>p.ready)
    let hint=r.players.length<2?'把服务地址和房间号告诉朋友，最多四人同时比赛。':all?'全员已准备，等待房主开始。':'所有人准备后由房主开始。'
    if(over){
      hint=(race?'用时最短获胜。':'得分最高获胜。')+(host?'':'等待房主发起下一局。')
      if(host)addButton('再来一局',()=>rooms.rematch(),true)
    }else if(waiting)hint='成绩已提交，全部完成后显示排名。'
    else if(!match){
      hint='需选择和房主相同的音频文件。歌曲不会上传。'
      addButton('选择同一首音乐',openSongs,true)
    }else{
      if(custom)hint='音频已匹配 · '+custom.bpm+' BPM。'+hint
      addButton(me.ready?'取消准备':'准备',async e=>{
        if(me.ready){rooms.ready(false);return}
        const btn=e.currentTarget
        btn.disabled=true;msg('')
        try{
          await enableSound()
          if(rooms.room?.phase==='lobby'&&!document.hidden)rooms.ready()
        }catch{msg('请点按准备重新启动音频')}
        finally{btn.disabled=false}
      },!me.ready)
      if(host)addButton('开始比赛',()=>rooms.start(),true,!all)
    }
    $('.lobbyHint').textContent=hint
  }
  function event(e){
    if(e.type==='room'){
      if(e.room.phase==='lobby'){started=false;msg('')}
      lobby()
    }else if(e.type==='start'){
      if(e.room.config.track===3&&tracks[3]?.id!==e.room.config.custom.id){leave();return}
      const {kind,track,level,custom}=e.room.config
      if(custom)tracks[3]={...tuneTrack(tracks[3],custom.bpm,custom.offset),grid:custom.grid}
      choose(kind,track,level)
      started=true
      dialog.close()
      launch('net',rooms,e.at)
    }else if(e.type==='state'||e.type==='finish'){if(e.id!==rooms.id)receive(e.id,e.data)}
    else if(e.type==='error')msg(e.message)
    else if(e.type==='close'){
      if(started)abort()
      started=false;pendingState(false)
      setup('net')
      if(!dialog.open)dialog.showModal()
      msg(e.message)
    }
  }
  async function connect(create){
    if(pending)return
    if(!input.value.trim())return msg(pages?'请填写独立的 WSS 联机地址，或返回选择同屏双人':'请填写联机地址，或搜索同一网络中的 Mac')
    const url=input.value.trim()
    try{
      const endpoint=new URL(roomURL(url))
      if(pages&&(endpoint.protocol!=='wss:'||endpoint.hostname===location.hostname))
        return msg('请填写独立的 WSS 服务地址。局域网请打开 Mac 提供的网址。')
      name.value=name.value.trim()||'玩家'+Math.floor(Math.random()*900+100)
      pendingState(true);msg('正在连接房间…',false)
      if(create)await rooms.create(url,name.value,selectionConfig(),crew.ids[0])
      else await rooms.join(url,name.value,$('#roomCode').value,crew.ids[0])
      storage.write('server',url);storage.write('alias',name.value)
    }catch(e){if(dialog.open)msg(e.message)}
    finally{pendingState(false)}
  }
  dialog.querySelectorAll('[data-party]').forEach(btn=>btn.onclick=()=>{
    setup(btn.dataset.party)
    if(bridge&&btn.dataset.party==='net'&&!input.value)$('#findLAN').click()
  })
  $('#findLAN').hidden=!bridge
  $('#findLAN').onclick=async()=>{
    const previous=input.value
    msg('正在搜索局域网联机服务…',false)
    const btn=$('#findLAN');btn.disabled=true
    try{
      const result=await bridge.postMessage({action:'findRoom'})
      if(dialog.open&&!rooms.room&&input.value===previous){input.value=result;msg('已找到联机服务',false)}
    }catch{if(!rooms.room)msg('未找到服务，请在 Mac 上启动联机，允许本地网络访问或手填地址。')}
    finally{btn.disabled=false}
  }
  $('.copyCode').onclick=async()=>{
    try{
      if(bridge)await bridge.postMessage({action:'copyCode',code:rooms.room.code})
      else if(navigator.clipboard)await navigator.clipboard.writeText(rooms.room.code)
      else {
        const t=document.createElement('textarea');t.value=rooms.room.code;$('.lobby').append(t);t.select()
        const ok=document.execCommand('copy');t.remove();if(!ok)throw new Error()
      }
      msg('房间号已复制',false)
    }catch{msg('请直接输入六位房间号')}
  }
  $('#playSplit').onclick=async e=>{
    const btn=e.currentTarget;btn.disabled=true
    try{
      await enableSound()
      if(!document.hidden&&dialog.open){dialog.close();launch('split',null,0)}
    }catch{msg('无法开始，请再次点按')}
    finally{btn.disabled=false}
  }
  $('#createRoom').onclick=()=>connect(true)
  $('#joinRoom').onclick=()=>connect(false)
  $('.sheetX').onclick=$('.leaveRoom').onclick=leave
  dialog.oncancel=e=>{e.preventDefault();leave()}
  document.querySelector('#musicDialog').addEventListener('close',()=>{if(rooms.room?.phase==='lobby')lobby()})
  return {
    open(){
      stop();setup('split')
      const viaPage=/^https?:$/.test(location.protocol)
      input.value=pages?storage.read('server',''):viaPage?location.origin:storage.read('server',bridge?'':'127.0.0.1:5196')
      name.value=storage.read('alias','玩家'+Math.floor(100+Math.random()*900))
      $('#roomCode').value=''
      dialog.showModal()
    },
    leave,
    unready(){if(rooms.room?.phase==='lobby'&&rooms.room.players.find(p=>p.id===rooms.id)?.ready)rooms.ready(false)}
  }
}
