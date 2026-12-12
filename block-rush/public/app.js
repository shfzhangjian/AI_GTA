import {Match} from './engine.js'
import {Arena,controls,repeat,release,keyGuide,effectsNames,grid,sampleRow,clock} from './arena.js'
import {icon,avatar} from './art.js'
import {Effects,drawSprite,sound} from './effects.js'

const $=sel=>document.querySelector(sel)
const $$=sel=>[...document.querySelectorAll(sel)]
const dlg=$('#dialog'), body=$('#content')
const arena=new Arena()
const ios=window.BlockRushIOS
// The bundled document also runs in WKWebView, which has its own room transport.
const standalone=!ios && (document.documentElement.hasAttribute('data-standalone') ||
  location.protocol==='file:' || location.hostname.endsWith('.github.io'))
const defaults={
  name:'玩家'+Math.floor(1000+Math.random()*9000),avatar:0,
  muted:false,sfx:true,bgm:false,ghost:true,shake:!matchMedia('(prefers-reduced-motion: reduce)').matches,
  games:0,wins:0,best:0,lines:0,ko:0,xp:0,soloSize:25,networkSize:2,difficulty:0
}
const storageKey='rush-v1'
let prefs
try{prefs={...defaults,...JSON.parse(localStorage.getItem(storageKey))}}catch{prefs={...defaults}}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(prefs))}catch{}}
let screen='',match=null,snap=null,socket=null,room=null,pendingJoin=false
let paused=false,ready=false,finished=false,saved=false,prev=0,launch=0,frameId,hideToast,dialogPrev
let pausedAt=0,options,chosenAvatar=0,lanUrl=ios?.origin??location.origin,roomLink='',previewId=0
const sizes=[2,9,25,99], difficulties=['轻松','标准','高手']
const go=(action,text,color='gold',symbol='')=>`<button class="cta ${color}" data-do="${action}">${symbol?icon(symbol):''}${text}</button>`
const secondary=(action,text)=>`<button class="secondary" data-do="${action}">${text}</button>`
const text=(sel,txt)=>{$(sel).textContent=txt}
const select=(key,n,disabled=false)=>`<button class="choice" data-do="choose" data-key="${key}" data-value="${n}" aria-pressed="${options[key]===n}" ${disabled?'disabled':''}>${key==='size'?n+' 人':difficulties[n]}</button>`
const status=(message)=>{
  clearTimeout(hideToast)
  const el=$('#toast')
  if(dlg.open)dlg.append(el);else document.body.append(el)
  el.textContent=message
  el.hidden=false
  hideToast=setTimeout(()=>el.hidden=true,2600)
}
function modal(id,title,html,symbol,closable=true){
  cancelAnimationFrame(previewId)
  $('#toast').hidden=true
  if(!dlg.open)dialogPrev=document.activeElement
  release()
  screen=id
  dlg.dataset.id=id
  $('#dialog header').innerHTML=`<h2 id="headline">${symbol?icon(symbol):''}${title}</h2>${closable?`<button class="close" data-do="close" aria-label="关闭">${icon('close')}</button>`:''}`
  body.innerHTML=html
  if(!dlg.open)dlg.showModal()
  body.scrollTop=0
  dlg.tabIndex=-1
  dlg.focus({preventScroll:true})
}
function close(){
  cancelAnimationFrame(previewId)
  screen=''
  $('#toast').hidden=true
  if(dlg.open)dlg.close()
  if(dialogPrev?.isConnected)dialogPrev.focus({preventScroll:true})
}
function profile(){
  $('#profile').innerHTML=`<span class="avatar">${avatar(prefs.avatar)}</span><span class="info"><span class="user"></span><span class="xp">Lv.${1+Math.floor(prefs.xp/100)}<i style="--xp:${prefs.xp%100}%"></i></span></span>${icon('edit')}`
  text('#profile .user',prefs.name)
  save()
}
function audio(){
  sound.enabled=prefs.sfx&&!prefs.muted
  sound.music=prefs.bgm&&!prefs.muted
  const audible=sound.enabled||sound.music
  for(const el of $$('.volume')){
    el.innerHTML=icon(audible?'sound':'mute')
    el.title=audible?'静音':'打开声音'
    el.setAttribute('aria-label',el.title)
  }
  save()
}
function settings(){
  const rows=[['sfx','游戏音效'],['bgm','背景音乐'],['ghost','落点预览'],['shake','消行震动']]
  modal('settings','游戏设置',rows.map(([k,t])=>`<button class="toggle" data-do="toggle" data-key="${k}" role="switch" aria-checked="${prefs[k]&&!(['sfx','bgm'].includes(k)&&prefs.muted)}">${t}<i></i></button>`).join('')+go('close','完成'),'gear')
}
function edit(){
  chosenAvatar=prefs.avatar
  modal('profile','玩家资料',`<label for="username">昵称</label><input id="username" autocomplete="off" maxlength="8" placeholder="输入 1–8 个字"><label>头盔颜色</label><div class="choices avatars">${Array.from({length:6},(_,i)=>`<button aria-label="头盔 ${i+1}" aria-pressed="${i===chosenAvatar}" data-do="avatar" data-value="${i}">${avatar(i)}</button>`).join('')}</div><p class="note">Lv.${1+Math.floor(prefs.xp/100)}　经验 ${prefs.xp%100} / 100<br>完成一局获得 10 经验，每消一行再加 1 经验。</p>${go('saveProfile','保存')}`,'edit')
  $('#username').value=prefs.name
}
function stats(){
  const rows=[['参加对局',prefs.games],['冠军次数',prefs.wins],['最高得分',prefs.best],['累计消行',prefs.lines],['击倒对手',prefs.ko],['胜率',(prefs.games?Math.round(100*prefs.wins/prefs.games):0)+'%']]
  modal('stats','我的战绩',`<div class="records">${rows.map(([k,n])=>`<div>${k}<b>${n}</b></div>`).join('')}</div><p class="note center">仅记录本设备已结算的对局</p>${go('close','返回大厅')}`,'trophy')
}
function help(){
  modal('help','玩法指南',`<h3>活到最后，赢得冠军</h3>
    <p>拼满整行即可消除。一次消除 1 / 2 / 3 / 4 行，会向目标送出 1 / 2 / 4 / 6 行障碍。连续消行每两连多送一行，最多加三行。</p>
    <p>消行优先抵消来袭障碍。预警结束后，下一次落块未消行就会升起障碍。堆到无法放入新方块时出局，2 分钟后全场开始涨行。</p>
    <h3>电脑操作</h3><div class="guide">${keyGuide.map(([key,act])=>`<div><kbd>${key}</kbd>${act}</div>`).join('')}</div>
    <h3>手机操作</h3><p>用下方按钮或直接滑动棋盘。点按右旋，横滑移动，快速下划直落，上划暂存。点击暂存区可换块，每块只能换一次。</p>
    <p>点击对手小棋盘选中目标，金框标出当前目标，红框表示正瞄准你的对手。小屏可轻点右侧目标切换。联机对战无法暂停。</p>${go('close','知道了')}`,'book')
}
const demo=new Effects()
function showcase(n=1){
  const first=screen!=='fx'
  if(first){
    modal('fx','消除特效',`<div class="demo"><canvas width="600" height="340" aria-label="消行动画预览"></canvas></div><div class="showcases">${['car','jet','ninja','star'].map((k,i)=>`<button data-do="preview" data-value="${i+1}"><canvas width="148" height="76"></canvas><span>${i+1} 行</span><b>${effectsNames[i+1]}</b></button>`).join('')}</div><p class="note center">点击图标重播，实战消行自动触发</p>`,'flash')
    $$('.showcases canvas').forEach((cv,i)=>drawSprite(cv.getContext('2d'),['car','jet','ninja','star'][i],2,2,144,72))
  }
  $$('.showcases button').forEach((b,i)=>b.setAttribute('aria-pressed',i+1===n))
  cancelAnimationFrame(previewId)
  const c=$('.demo canvas').getContext('2d')
  c.setTransform(2,0,0,2,0,n%2?-400:-430)
  const start=performance.now()
  const rows=Array.from({length:n},(_,i)=>10-Math.ceil(n/2)+i)
  demo.reset()
  let triggered=-1
  const loop=!matchMedia('(prefers-reduced-motion: reduce)').matches
  function show(now){
    if(screen!=='fx')return
    grid(c)
    const age=now-start,cycle=Math.floor(age/2300)
    sampleRow(c,12,4)
    sampleRow(c,11,2)
    if(age%2300<340){
      for(const r of rows)sampleRow(c,r)
    }else{
      if(triggered!==cycle){demo.clear(rows,1,cycle===0);triggered=cycle}
      demo.draw(c,performance.now())
    }
    if(loop||age<1350)previewId=requestAnimationFrame(show)
  }
  previewId=requestAnimationFrame(show)
}
function setupChoices(online,locked=false,count=1){
  return `<label>赛场人数</label><div class="choices">${sizes.map(n=>select('size',n,locked||count>n)).join('')}</div>
    <label>${online?'对局难度':'AI 难度'}</label><div class="choices">${difficulties.map((_,n)=>select('difficulty',n,locked)).join('')}</div>`
}
function solo(){
  options={size:prefs.soloSize,difficulty:prefs.difficulty}
  modal('solo','单人挑战',setupChoices(false)+`<div class="summary"></div>`+go('startSolo','开始挑战','gold','play'),'game')
  summary()
}
function summary(){
  text('.summary',`对战 ${options.size-1} 名 AI，存活到最后即获胜。`)
}
function online(code=''){
  if(standalone){
    modal('offline','好友联机',`<p>联机需要房主开启房间服务</p>
      <p class="note">本页可直接挑战 AI。和朋友对战时，房主在电脑上启动服务并创建房间，其他玩家打开邀请链接或扫码加入。</p>
      <a class="cta gold" href="https://github.com/shfzhangjian/AI_GTA/tree/main/block-rush#好友联机" target="_blank" rel="noopener noreferrer">查看联机教程 ↗</a>
      ${location.protocol==='file:'?secondary('openHost','打开本机大厅'):secondary('solo','先玩单人挑战')}`,'users')
    return
  }
  pendingJoin=false
  options={size:prefs.networkSize,difficulty:prefs.difficulty}
  modal('online','联机对战',`<div class="auth"><span>${avatar(prefs.avatar)}</span><b></b>${secondary('editOnline','修改昵称')}</div>
    ${ios?'<div class="room-server"><label for="endpoint">房间服务器</label><input id="endpoint" aria-label="房间服务器" type="url" inputmode="url" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="服务器地址或邀请链接"></div>':''}
    <div class="room-form"><input aria-label="房间号" id="code" autocomplete="off" inputmode="numeric" maxlength="6" placeholder="6 位房间号">${go('join','加入房间','blue')}</div>
    <div class="divider">或创建新房间</div>
    ${setupChoices(true)}<p class="note">支持 2–8 位好友同场，空位由 AI 补齐。房主创建后可分享房间号或扫码邀请。</p>${go('create','创建房间','gold','users')}`,'users')
  text('.auth b',prefs.name)
  if(ios){
    const endpoint=$('#endpoint')
    endpoint.value=lanUrl
    endpoint.onchange=()=>{
      try{
        const url=serverURL(endpoint.value)
        const room=url.searchParams.get('room')
        if(/^\d{6}$/.test(room))$('#code').value=room
        endpoint.value=url.origin
      }catch{}
    }
  }
  $('#code').value=code
  $('#code').oninput=e=>{e.target.value=e.target.value.replace(/\D/g,'')}
}
let invite=null
function lobby(){
  if(!room)return
  const host=room.host===room.you
  options={size:room.size,difficulty:room.difficulty}
  roomLink=lanUrl+'/?room='+room.code
  const canStart=room.players.length>1
  modal('room','对战房间',`<div class="invite"><div><label>房间号</label><b>${room.code}</b><button class="textbtn" data-do="copy">${icon('copy')} 复制邀请链接</button></div><canvas width="200" height="200" id="qr" aria-label="加入房间二维码"></canvas></div>
    <div class="members"></div>
    ${host?setupChoices(true,false,room.players.length):`<p class="summary">${room.size} 人场 · ${difficulties[room.difficulty]}难度 · 等待房主开局</p>`}
    <p class="note center">${canStart?'已加入 '+room.players.length+' 人，AI 补位 '+(room.size-room.players.length)+' 人':'邀请好友扫码加入，至少需要两名玩家'}</p>
    <div class="row">${secondary('leave','退出房间')}${host?`<button class="cta gold" data-do="startNet" ${canStart?'':'disabled'}>开始对战</button>`:''}</div>`,'users',false)
  for(const p of room.players){
    const tag=document.createElement('div')
    const roles=[p.id===room.host?'房主':'玩家',p.id===room.you?'我':''].filter(Boolean)
    tag.innerHTML=avatar(p.avatar)+'<span></span><small></small>'
    tag.querySelector('span').textContent=p.name
    tag.querySelector('small').textContent=roles.join(' · ')
    tag.classList.toggle('leader',p.id===room.host)
    $('.members').append(tag)
  }
  makeQR($('#qr'),roomLink)
}
async function makeQR(canvas,link){
  try{
    const {default:qr}=await import('./assets/qrcode.js')
    const q=qr(0,'M')
    q.addData(link);q.make()
    const size=q.getModuleCount(),k=6
    canvas.width=canvas.height=(size+8)*k
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='white'
    ctx.fillRect(0,0,canvas.width,canvas.height)
    ctx.fillStyle='#051333'
    for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(q.isDark(y,x))ctx.fillRect((x+4)*k,(y+4)*k,k,k)
  }catch{canvas.hidden=true}
}
async function copyInvite(){
  try{await navigator.clipboard.writeText(roomLink);status('已复制邀请链接')}
  catch{
    const field=document.createElement('input')
    field.value=roomLink
    field.readOnly=true
    $('.invite').after(field)
    field.select()
    if(document.execCommand('copy')){field.remove();status('已复制邀请链接')}
    else status('长按链接即可复制')
  }
}

function begin(isOnline){
  close()
  paused=ready=finished=saved=false
  snap=null
  prev=performance.now()
  launch=prev+3000
  arena.start(isOnline?'房间 '+room.code:'单人挑战 · '+difficulties[prefs.difficulty],isOnline)
  arena.count(3)
  cancelAnimationFrame(frameId)
  frameId=requestAnimationFrame(step)
  document.activeElement?.blur()
}
function startSolo(){
  prefs.soloSize=options.size
  prefs.difficulty=options.difficulty
  save()
  match=new Match({...options,players:[{id:'you',name:prefs.name,avatar:prefs.avatar}],seed:Math.floor(Math.random()*2**32)})
  begin(false)
  sync(match.snapshot('you'))
}
function sync(s){
  snap=s
  arena.update(s,prefs)
  if(s.me.rank>0&&!saved){
    saved=true
    const p=s.me
    prefs.games++
    prefs.wins+=p.rank===1?1:0
    prefs.best=Math.max(prefs.best,p.score)
    prefs.lines+=p.lines
    prefs.ko+=p.ko
    prefs.xp+=10+p.lines
    profile()
    sound.play(p.rank===1?'win':'lose')
    finished=true
    release()
    arena.draw(performance.now())
    results()
  }else if(finished&&s.ended&&screen!=='results')results()
}
function step(now){
  frameId=requestAnimationFrame(step)
  const dt=Math.min(120,Math.max(0,now-prev))
  prev=now
  if(paused)return
  if(finished&&(match||snap?.ended)){cancelAnimationFrame(frameId);return}
  if(match&&!finished){
    if(now<launch){
      arena.count(Math.min(3,Math.ceil((launch-now)/1000)))
    }else{
      ready=true
      match.step(dt)
      sync(match.snapshot('you'))
    }
  }
  if(ready){
    arena.count(snap?.elapsed<600?0:null)
    if(canPlay())repeat(now,sendInput)
  }
  arena.draw(now)
}
function canPlay(){return !dlg.open&&ready&&!paused&&!finished&&!!snap&&!$('#arena').hidden}
function sendInput(action){
  if(!canPlay())return
  if(match){
    if(!match.input('you',action))return
    sync(match.snapshot('you'))
  }else send({type:'input',action})
  arena.feedback(action)
}
function pause(){
  if(finished||$('#arena').hidden||dlg.open)return
  if(match){
    paused=true
    pausedAt=performance.now()
    modal('pause','已暂停',`<p class="summary">对局时间 ${clock(snap.elapsed)} · 剩余 ${snap.alive} 人</p>${go('resume','继续挑战','gold','play')}${go('startSolo','重新开始','blue') }${secondary('leave','返回大厅')}`,'pause')
  }else{
    modal('pause','退出对局？',`<p class="summary">联机比赛仍在进行。退出后本局将判负，无法中途重连。</p>${go('resume','继续对战')}${secondary('leave','退出对局')}`,'users')
  }
}
function resume(){
  close()
  if(paused&&launch>pausedAt)launch+=performance.now()-pausedAt
  prev=performance.now()
  paused=false
}
function results(){
  if(!snap)return
  const p=snap.me
  const win=p.rank===1
  const canReplay=!!match||snap.ended&&room&&room.host===room.you&&room.players.length>1
  const champion=snap.opponents.find(x=>x.rank===1)
  const labels=[['得分',p.score],['消行',p.lines],['击倒',p.ko],['经验','+'+(10+p.lines)]]
  modal('results',win?'夺得冠军！':'对局结算',`<div class="placing">第 <strong>${p.rank}</strong> 名 <span>/ ${snap.total}</span></div>
    <div class="records result">${labels.map(([a,n])=>`<div>${a}<b>${n}</b></div>`).join('')}</div>
    <p class="summary resultNote"></p>
    ${canReplay?go(match?'startSolo':'startNet','再来一局','gold','play'):''}
    ${room&&snap.ended?go('lobby','返回房间','blue'):''}
    ${secondary('leave','返回大厅')}`,win?'trophy':'star',false)
  text('.resultNote',match?'单人挑战 · '+difficulties[options.difficulty]+' · '+clock(snap.elapsed):
    !snap.ended?'你已出局，等待其他玩家结束比赛':(champion?'冠军 '+champion.name+'  ':'')+(room.host===room.you?'比赛结束':'等待房主开始下一局'))
}
function reset(){
  cancelAnimationFrame(frameId)
  release()
  match=room=snap=null
  if(socket){const ws=socket;socket=null;ws.close()}
  paused=ready=finished=pendingJoin=false
  $('#arena').hidden=true
  $('#home').hidden=false
  close()
}
function send(data){
  if(socket?.readyState===1){socket.send(JSON.stringify(data));return true}
  return false
}
function serverURL(value){
  const raw=value.trim()
  const url=new URL(/^https?:\/\//i.test(raw)?raw:'http://'+raw)
  if(!url.hostname||url.username||url.password)throw Error()
  return url
}
function connect(type){
  if(ios){
    try{
      const url=serverURL($('#endpoint').value)
      if(url.origin!==lanUrl){
        if(socket){const previous=socket;socket=null;previous.close()}
        lanUrl=url.origin
      }
    }catch{status('请输入完整的服务器地址及端口');return}
  }
  const code=$('#code').value.trim()
  if(type==='join'&&!/^\d{6}$/.test(code)){status('请输入 6 位房间号');$('#code').focus();return}
  if(pendingJoin)return
  pendingJoin=true
  const data={type,name:prefs.name,avatar:prefs.avatar,...(type==='join'?{code}:options)}
  if(type==='create'){prefs.networkSize=options.size;prefs.difficulty=options.difficulty;save()}
  if(send(data))return
  status('正在连接房间…')
  const ws=socket=ios?new ios.RoomSocket(lanUrl):new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws')
  const timeout=setTimeout(()=>{if(ws.readyState!==1)ws.close()},6500)
  ws.onopen=()=>{clearTimeout(timeout);if(socket===ws)send(data)}
  ws.onclose=()=>{
    clearTimeout(timeout)
    if(socket!==ws)return
    const hadRoom=!!room
    reset()
    online(code)
    status(hadRoom?'连接已断开，本局已退出':'无法连接房间服务，请检查网络')
  }
  ws.onmessage=e=>{
    if(socket!==ws)return
    const msg=JSON.parse(e.data)
    if(msg.type==='error'){pendingJoin=false;status(msg.message);return}
    if(msg.type==='room'){
      const old=room
      room=msg
      pendingJoin=false
      if(room.phase==='lobby'||room.phase==='finished'&&!snap){
        cancelAnimationFrame(frameId)
        $('#arena').hidden=true
        $('#home').hidden=false
        snap=null
        lobby()
      }else if(room.phase==='countdown'&&old?.phase!=='countdown'){
        begin(true)
      }else if(room.phase==='playing'&&!ready){
        ready=true
        arena.count(0)
      }else if(room.phase==='finished'){
        if(screen==='room')lobby()
        else results()
      }
    }else if(msg.type==='countdown'){
      arena.count(msg.seconds)
    }else if(msg.type==='state'){
      const s=msg.state
      if(snap&&s.opponents.length<s.total-1){
        const changes=new Map(s.opponents.map(p=>[p.id,p]))
        s.opponents=snap.opponents.map(p=>changes.get(p.id)||p)
      }
      sync(s)
    }
  }
}

function dismiss(){
  if(screen==='pause')return resume()
  if(screen==='results'||screen==='room')return
  if(screen==='profile'&&invite!==null){const code=invite;invite=null;online(code);return}
  if(screen==='online')return reset()
  close()
}
async function fullscreen(){
  try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }catch{status('当前浏览器不支持全屏')}
}
function fullscreenUI(){
  $('.fullscreen').hidden=!!ios||!document.fullscreenEnabled
  $('.fullscreen').innerHTML=icon(document.fullscreenElement?'exitFull':'full')
  $('.fullscreen').title=document.fullscreenElement?'退出全屏':'全屏'
}
function choose(b){
  const key=b.dataset.key
  const value=Number(b.dataset.value)
  if(screen==='room'){send({type:'configure',size:room.size,difficulty:room.difficulty,[key]:value});return}
  options[key]=value
  for(const el of $$('.choice'))el.setAttribute('aria-pressed',options[el.dataset.key]===+el.dataset.value)
  if(screen==='solo')summary()
}
const actions={
  openHost:()=>location.assign('http://localhost:8796/'),solo,online:()=>online(),close:dismiss,help,settings,stats,fx:()=>showcase(),preview:b=>showcase(Number(b.dataset.value)),
  volume:()=>{
    if(prefs.muted||!prefs.sfx&&!prefs.bgm){prefs.muted=false;if(!prefs.bgm&&!prefs.sfx)prefs.sfx=true}
    else prefs.muted=true
    audio()
  },
  toggle:b=>{
    const k=b.dataset.key
    if(prefs.muted&&['sfx','bgm'].includes(k)){
      prefs.sfx=prefs.bgm=prefs.muted=false
    }
    prefs[k]=!prefs[k]
    b.setAttribute('aria-checked',prefs[k])
    audio()
  },
  full:fullscreen,
  profile:()=>{invite=null;edit()},
  editOnline:()=>{invite=$('#code').value;edit()},
  avatar:b=>{
    chosenAvatar=Number(b.dataset.value)
    $$('.avatars button').forEach(el=>el.setAttribute('aria-pressed',el===b))
  },
  saveProfile:()=>{
    const name=$('#username').value.trim()
    if(!name){status('请输入昵称');return}
    prefs.name=name;prefs.avatar=chosenAvatar;profile();dismiss()
  },
  choose,startSolo,join:()=>connect('join'),create:()=>connect('create'),copy:copyInvite,
  leave:reset,resume,pause,startNet:()=>send({type:'start'}),lobby
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-do]')
  if(!btn||btn.disabled)return
  actions[btn.dataset.do]?.(btn)
  sound.play('click')
})
dlg.addEventListener('cancel',e=>{e.preventDefault();dismiss()})
dlg.addEventListener('click',e=>{
  if(e.target!==dlg)return
  const r=dlg.getBoundingClientRect()
  if(e.clientX<r.x||e.clientY<r.y||e.clientX>r.right||e.clientY>r.bottom)dismiss()
})
document.addEventListener('keydown',e=>{
  if(e.code==='Enter'&&!e.repeat&&e.target.tagName!=='BUTTON'){
    if(e.target.id==='username')actions.saveProfile()
    else if(e.target.id==='code')actions.join()
    else if(screen==='solo')startSolo()
    else if(screen==='pause')resume()
  }
})
function background(){if(match&&!finished&&!dlg.open)pause();release()}
window.addEventListener('rush-background',background)
document.addEventListener('visibilitychange',()=>{if(document.hidden)background()})
document.addEventListener('fullscreenchange',fullscreenUI)
for(const type of ['pointerdown','keydown'])window.addEventListener(type,()=>sound.unlock(),{capture:true})
for(const el of $$('[data-icon]'))el.innerHTML=icon(el.dataset.icon)
$('.glints').innerHTML=[[7,34],[46,12],[71,59],[23,79],[82,71],[5,69],[58,27],[50,90],[91,50],[33,83],[89,15],[36,8],[16,73],[62,62],[38,55]].map(([x,y],i)=>`<i style="left:${x}%;top:${y}%;--delay:-${i*.49}s"></i>`).join('')
audio()
profile()
fullscreenUI()
controls(sendInput,canPlay,pause)
const deepLink=new URL(location.href).searchParams.get('room')
if(/^\d{6}$/.test(deepLink)){
  online(deepLink)
  history.replaceState(null,'',location.pathname)
}
if(!ios&&!standalone&&['localhost','127.0.0.1','[::1]'].includes(location.hostname)){
  fetch('/lan.json').then(r=>r.ok?r.json():null).then(data=>{
    if(data?.urls?.length){lanUrl=data.urls[0];if(screen==='room')lobby()}
  }).catch(()=>{})
}
