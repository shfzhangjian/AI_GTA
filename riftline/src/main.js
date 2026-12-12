import {ROLES,roleId} from './roles.js'
import {MAPS} from './maps.js'
import {WEAPONS,cleanMods} from './sim.js'
import {workshopMarkup,setupWorkshop,signals} from './workshop.js'
import {thumbs,warmup,load} from './armory.js'
import {audio} from './sound.js'
import {setupScreen} from './screen.js'
import {setupLayout} from './layout.js'

const $=q=>document.querySelector(q)
const icon=k=>'<svg class="icon" aria-hidden="true"><use href="assets/icons.svg#'+k+'"/></svg>'
const esc=v=>String(v).replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';')
document.querySelectorAll('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i))
function read(k,fallback){try{return JSON.parse(localStorage.getItem('rift.'+k))??fallback}catch{return fallback}}
function store(k,v){try{localStorage.setItem('rift.'+k,JSON.stringify(v))}catch{}}
const cfg=Object.assign({name:'渡鸦',map:0,weapon:0,difficulty:1,volume:55,muted:false,sensitivity:100,touchScale:100,quality:1,fov:77,shake:true},read('config',{}))
cfg.role=roleId(window.riftRole??cfg.role)
let lastRole=cfg.role
if(!MAPS[cfg.map])cfg.map=0
if(!Number.isInteger(cfg.weapon)||!WEAPONS[cfg.weapon])cfg.weapon=0
// The native shell syncs these presets separately from per-site preferences.
const mods=cleanMods(window.riftMods??read('mods',null))
Object.defineProperty(cfg,'mods',{value:mods,enumerable:false})
function saveMods(){
  let saved=false
  try{localStorage.setItem('rift.mods',JSON.stringify(mods));saved=true}catch{}
  const bridge=window.webkit?.messageHandlers?.riftline
  if(bridge)try{bridge.postMessage({type:'mods',mods});saved=true}catch{}
  $('#lobbyMods').innerHTML=signals(mods[cfg.weapon])
  return saved
}
const mapNotes=['货柜码头 · 多线交汇','雪山站区 · 连续折返','雨夜楼顶 · 双侧回廊','拱门市街 · 开阔中路','钟楼广场 · 曲巷环路','货运站台 · 平行车道']
const number=n=>String(n).padStart(2,'0')
$('#pager').replaceChildren(...MAPS.map(()=>document.createElement('i')))
// GitHub Pages serves the game files without the LAN room server.
const onPages=location.hostname.endsWith('.github.io')
if(onPages)$('#multi').lastChild.textContent='联机说明'
const history=read('history',[])
let multi=!!window.webkit?.messageHandlers?.riftline&&location.protocol==='http:',panel='',timer,workshop=null,match=null,loading=false
const modal=$('#dialog')
function toast(message){
  clearTimeout(timer);$('#toast').textContent=message;$('#toast').hidden=false
  timer=setTimeout(()=>$('#toast').hidden=true,3100)
}
const display=setupScreen(icon,toast)
const layout=setupLayout()
const hasPad=()=>matchMedia('(pointer:coarse),(max-width:760px)').matches
const fullGun=i=>WEAPONS[i].name+' · '+WEAPONS[i].title
function refresh(){
  document.documentElement.style.setProperty('--control-scale',String(cfg.touchScale/100))
  store('config',cfg)
  if(lastRole!==cfg.role){
    lastRole=cfg.role
    window.webkit?.messageHandlers?.riftline?.postMessage({type:'role',role:cfg.role})
  }
  $('#name').textContent=cfg.name
  $('#roleName').textContent=ROLES[cfg.role].name
  $('#operatorBtn').style.setProperty('--accent',ROLES[cfg.role].color)
  $('#solo').classList.toggle('active',!multi);$('#multi').classList.toggle('active',multi)
  $('#solo').setAttribute('aria-pressed',!multi);$('#multi').setAttribute('aria-pressed',multi)
  $('#startText').textContent=multi?'创建房间':'开始作战'
  $('#join').hidden=!multi
  $('#mapIndex').textContent='作战地图　'+number(cfg.map+1)+' / '+number(MAPS.length)
  $('#mapName').textContent=MAPS[cfg.map].name
  $('#mapImage').src='assets/world/'+cfg.map+'.webp'
  document.querySelectorAll('#pager i').forEach((el,i)=>el.classList.toggle('active',i===cfg.map))
  document.querySelectorAll('[data-d]').forEach(el=>{el.classList.toggle('active',+el.dataset.d===cfg.difficulty);el.setAttribute('aria-pressed',+el.dataset.d===cfg.difficulty)})
  $('#gunName').textContent=fullGun(cfg.weapon)
  $('#lobbyMods').innerHTML=signals(mods[cfg.weapon])
  if(thumbs[cfg.weapon])$('#preview').src=thumbs[cfg.weapon]
  $('#sound').innerHTML=icon(cfg.muted||!cfg.volume?'volume-x':'volume-2')
  audio.volume(cfg.muted?0:cfg.volume)
  $('#status').textContent=onPages?'单人试玩':multi?'局域网联机':'本地模式'
}
const heading=(cn,en,close=true)=>'<div class="title"><div><small>'+en+'</small><h2>'+cn+'</h2></div>'+(close?'<button data-act="back" aria-label="关闭">'+icon('x')+'</button>':'')+'</div>'
const action=(key,label,cls='primary')=>'<button class="'+cls+'" data-act="'+key+'">'+label+'</button>'
const footer=(html)=>'<div class="actions">'+html+'</div>'
function close(){
  workshop?.dispose();workshop=null;panel='';$('#overlay').hidden=true;modal.replaceChildren()
}
function back(){
  if(panel==='end'||panel==='ranking')return
  if(panel==='waiting')return leave()
  if(panel==='pause'){resume();return}
  if(match){open('pause');return}
  close()
}
function range(key,label,min,max,step=1){
  return '<div class="line"><label for="'+key+'">'+label+'</label><input type="range" id="'+key+'" data-setting="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+cfg[key]+'"><output>'+cfg[key]+(key==='touchScale'?'%':'')+'</output></div>'
}
function select(key,label,items){
  return '<div class="line"><label for="'+key+'">'+label+'</label><select id="'+key+'" data-setting="'+key+'">'+items.map((x,i)=>'<option value="'+i+'" '+(+cfg[key]===i?'selected':'')+'>'+x+'</option>').join('')+'</select></div>'
}
let selectedRole=0
const roleTag=id=>ROLES[id]?'<em class="roleTag" style="--accent:'+ROLES[id].color+'">'+ROLES[id].name+'</em>':''
function chooseRole(index){
  selectedRole=roleId(index)
  const role=ROLES[selectedRole]
  modal.style.setProperty('--accent',role.color)
  for(const b of modal.querySelectorAll('[data-role]')){
    b.setAttribute('aria-pressed',Number(b.dataset.role)===selectedRole)
  }
  $('#roleDetail').innerHTML='<div><b>'+role.name+' · '+role.skill+'</b><small>'+icon('timer')+role.cd+' 秒冷却</small></div>'+
    '<span>'+role.detail+'</span><span class="aiTrait">敌方 AI　'+role.trait+'</span>'
  $('[data-act=useRole]').innerHTML=icon('check')+'选择'+role.name
}
function rolePanel(){
  return heading('选择角色','OPERATORS')+
    '<div id="roleList">'+ROLES.map((r,i)=>'<button data-role="'+i+'" aria-label="'+r.name+' '+r.skill+'" style="--accent:'+r.color+'">'+
      '<div class="opPortrait"><img src="assets/operators/'+i+'.webp" alt=""><small>'+r.code+'</small></div>'+
      '<div class="opLabel"><div><strong>'+r.name+'</strong><small>'+r.type+'</small></div>'+
      '<div><span>'+r.skill+'</span><b>'+icon('shield')+r.armor+'</b></div></div></button>').join('')+'</div>'+
    '<div class="opFoot"><div id="roleDetail" aria-live="polite"></div>'+action('useRole','选择角色')+'</div>'
}
function score(){
  const {state,id}=match
  const mine=state.players.find(p=>p.id===id)
  const win=state.winner===-1?'平局':state.winner===mine.team?'胜利':'失败'
  const end=panel==='end'
  let html=heading((end?win:'战况')+'　'+state.score[mine.team]+'  /  '+state.score[1-mine.team],MAPS[match.map].name+'　·　4V4　TEAM DEATHMATCH',false)
  for(const t of [mine.team,1-mine.team]){
    html+='<table><tr><th class="'+(t===mine.team?'friendly':'hostile')+'" width="52%">'+(t===mine.team?'我方':'对方')+'</th><th>击败</th><th>阵亡</th><th>K/D</th></tr>'
    for(const p of state.players.filter(p=>p.team===t).sort((a,b)=>b.kills-a.kills||a.deaths-b.deaths)){
      html+='<tr class="'+(p.id===id?'you':'')+'"><td>'+roleTag(p.role)+esc(p.name)+(p.bot?'　<small>AI</small>':p.id===id?'　<small>你</small>':'')+'</td><td>'+p.kills+'</td><td>'+p.deaths+'</td><td>'+(p.kills/Math.max(1,p.deaths)).toFixed(1)+'</td></tr>'
    }
    html+='</table>'
  }
  if(end)html+=footer(action('exit','返回大厅','ghost')+action('replay',match.code?'全房再战':'再来一局'))
  return html
}
function open(key){
  if(loading)return
  panel=key
  modal.dataset.panel=key
  modal.className=['arsenal','maps','help'].includes(key)?'wide':['ranking','end','history'].includes(key)?'score':''
  $('#overlay').hidden=false
  let body=''
  if(key==='help'){
    body=heading('操作指南','FIELD MANUAL')+'<div class="controls">'+[
      ['移动','W A S D'],['冲刺','Shift'],['角色特技','Q'],['滑铲','C'],['跳跃','Space'],['瞄准','鼠标右键'],['开火','鼠标左键'],['切换武器','1 – 7 或滚轮'],['换弹','R'],['投掷手雷','G'],['查看战况','Tab'],['对局菜单','Esc']
    ].map(([a,b])=>'<div class="row">'+a+'<kbd>'+b+'</kbd></div>').join('')+'</div><p>率先取得 30 次击败的队伍获胜。5 分钟后，得分更高的一方获胜。蓝色标识为队友。护盾先吸收伤害，5 秒未受击后每秒恢复 10 点。点角色特技键释放技能。滑铲沿移动方向发动，可用跳跃提前结束。触屏横屏时滑动右侧空白区转向。</p>'
  }else if(key==='settings'){
    body=heading('设置','SETTINGS')+range('volume','音效音量',0,100)+range('sensitivity','视角灵敏度',20,200,5)+(matchMedia('(any-pointer: coarse), (max-width: 760px)').matches?range('touchScale','触控大小',80,120,5):'')+range('fov','视野角度',60,100)+select('quality','画面精度',['性能优先','均衡','高清'])+select('shake','镜头震动',['关闭','开启'])+footer((hasPad()?action('layout','自定义按键','ghost'):'')+action('back','完成'))
  }else if(key==='name'){
    body=heading('修改代号','CALLSIGN')+'<input id="alias" aria-label="代号" value="'+esc(cfg.name)+'" type="text" maxlength="12" autocomplete="off">'+footer(action('save','保存'))
  }else if(key==='roles'){
    body=rolePanel()
  }else if(key==='maps'){
    body=heading('选择地图','BATTLEFIELDS　/　'+number(MAPS.length))+'<div class="maps">'+MAPS.map((m,i)=>
      '<button class="'+(cfg.map===i?'selected':'')+'" aria-pressed="'+(cfg.map===i)+'" aria-label="'+m.name+'" data-map="'+i+'">'+
      '<img src="assets/world/'+i+'.webp" alt=""><span class="mapNumber">'+number(i+1)+'</span>'+
      (i===cfg.map?'<span class="chosenMap">已选</span>':'')+
      '<span class="mapTitle"><b>'+m.name+'</b><small>'+mapNotes[i]+'</small></span></button>'
    ).join('')+'</div>'
  }else if(key==='history'){
    const n=history.length,w=history.filter(e=>e.win==='胜利').length
    const kd=history.reduce((v,e)=>v+e.k,0)/Math.max(1,history.reduce((v,e)=>v+e.d,0))
    body=heading('生涯战绩','COMBAT RECORD')+'<div class="summary">'+[['完成对局',n],['胜率',n?Math.round(w/n*100)+'%':'—'],['K / D',n?kd.toFixed(2):'—']].map(([k,v])=>'<div><strong>'+v+'</strong><small>'+k+'</small></div>').join('')+'</div>'
    body+=n?'<p>本机记录 · 最近 10 局</p><table><tr><th>地图</th><th>模式</th><th>赛果</th><th>击败 / 阵亡</th></tr>'+history.slice(0,10).map(e=>'<tr><td>'+esc(e.map)+'</td><td>'+(e.multi?'联机':'单人')+'</td><td>'+esc(e.win)+'</td><td>'+Number(e.k)+' / '+Number(e.d)+'</td></tr>').join('')+'</table>':'<p>本机还没有已完成的对局。完成一场团队竞技后，赛果将保存在这里。</p>'
  }else if(key==='arsenal'){
    if(thumbs.length!==WEAPONS.length){
      panel=modal.dataset.panel='loadingArmory'
      modal.innerHTML=heading('正在加载武器库','ARMORY')+'<div class="bar"></div>'
      ready.then(()=>{if(panel==='loadingArmory')open('arsenal')},()=>{
        if(panel==='loadingArmory'){close();toast('武器库加载失败，请刷新重试')}
      })
      return
    }
    body=workshopMarkup(icon)
  }else if(key==='lanGuide'){
    body=heading('局域网联机','LOCAL NETWORK')+
      '<p>这里可以直接试玩单人模式。与好友组队时，请房主在电脑上启动游戏服务，所有人连接同一 Wi-Fi。</p>'+
      '<p>房主打开本地大厅，选择「多人联机」创建房间，再把邀请链接发给好友。最多 8 人，空位由 AI 补齐。</p>'+
      footer('<a class="ghost" href="https://github.com/shfzhangjian/AI_GTA/tree/main/riftline#开始游戏" target="_blank" rel="noopener noreferrer">启动说明 ↗</a>'+action('back','返回大厅'))
  }else if(key==='join'){
    body=heading('加入房间','JOIN SQUAD')+'<p>请与房主连接同一局域网。确认房间码并选择初始武器。</p><input aria-label="房间码" id="code" type="text" maxlength="5" placeholder="房间码" autocomplete="off">'+select('role','出战角色',ROLES.map(r=>r.name+' · '+r.skill))+select('weapon','初始武器',WEAPONS.map((_,i)=>fullGun(i)))+footer(action('connect','加入房间'))
  }else if(key==='waiting'){
    const {id,code,leader,players,map,difficulty}=match.waiting
    body=heading('等待部署','SQUAD LOBBY　/　'+players.length+' OF 8',false)+
      '<div id="stage" style="background-image:linear-gradient(90deg,#061423e3,transparent),url(assets/world/'+map+'.webp)"><small>房间码</small><strong>'+code+'</strong><b>'+MAPS[map].name+'　/　'+['新兵','老兵','精英'][difficulty]+'</b></div>'+
      '<div id="invite"><input readonly aria-label="邀请链接"><button data-act="copy">'+icon('copy')+'复制邀请</button></div>'+
      '<div class="roster">'+players.map(p=>'<div><i class="t'+p.team+'"></i>'+roleTag(p.role)+'<b>'+esc(p.name)+'</b>'+(id===p.id?' <small>你</small>':'')+(leader===p.id?' <small>房主</small>':'')+'<span>'+WEAPONS[p.weapon].name+signals(p.mods)+'</span></div>').join('')+'</div>'+
      '<p>'+(leader===id?'同一局域网的好友可用邀请链接加入。':'等待房主开始作战。')+'开局后，空位由 AI 补齐。</p>'+
      footer(action('exit','离开房间','ghost')+(leader===id?action('deploy','开始作战'):''))
  }else if(key==='pause'){
    body=heading(match.code?'联机对局':'已暂停',MAPS[match.map].name+'　/　TEAM DEATHMATCH')+(match.code?'<p>房间码　<b>'+match.code+'</b>　·　对局仍在进行</p><div id="invite"><input readonly aria-label="邀请链接"><button data-act="copy">'+icon('copy')+'复制邀请</button></div>':'')+'<div class="buttons">'+action('resume','继续作战')+action('settings','设置','ghost')+action('help','操作指南','ghost')+action('exit','返回大厅','ghost')+'</div>'
  }else if(key==='end'||key==='ranking')body=score()
  modal.innerHTML=body;modal.scrollTop=0
  if(['join','waiting','pause'].includes(key)){
    modal.querySelector('.title').firstElementChild.insertAdjacentHTML('afterend','<button data-fullscreen data-label></button>')
    display.sync()
  }
  if((key==='pause'||key==='waiting')&&match.code)$('#invite input').value=inviteURL()
  if(key==='name'||(key==='join'&&!matchMedia('(pointer:coarse)').matches))modal.querySelector('input').select()
  if(key==='roles')chooseRole(cfg.role)
  if(key==='arsenal')workshop=setupWorkshop(modal,cfg,icon,saveMods)
}
let host=location.origin+'/'
if(['localhost','127.0.0.1','[::1]'].includes(location.hostname)){
  fetch('/api/lan').then(r=>r.json()).then(r=>{host=r.urls.find(u=>u.includes('192.168.'))||r.urls[0]||host}).catch(()=>{})
}
function inviteURL(){return host+'?room='+match.code}
async function copy(){
  const input=$('#invite input')
  input.select()
  try{await navigator.clipboard.writeText(input.value);toast('已复制邀请链接')}catch{toast(document.execCommand('copy')?'已复制邀请链接':'请复制已选中的邀请链接')}
}
modal.oninput=e=>{
  const key=e.target.dataset.setting
  if(!key)return
  cfg[key]=Number(e.target.value)
  if(e.target.nextElementSibling)e.target.nextElementSibling.value=cfg[key]+(key==='touchScale'?'%':'')
  if(key==='volume')cfg.muted=false
  refresh();match?.applySettings()
}
function pause(){
  if(!match?.state||match.state.ended||panel==='pause'||loading)return
  match.pause();open('pause')
}
function resume(){close();match.resume()}
function leave(err){
  close();loading=false
  match?.dispose();match=null
  $('#loading').hidden=$('#hud').hidden=$('#viewport').hidden=true
  $('#lobby').hidden=false
  if(err)toast(err)
}
function finish(s,id){
  const p=s.players.find(p=>p.id===id)
  history.unshift({win:s.winner===-1?'平局':s.winner===p.team?'胜利':'失败',k:p.kills,d:p.deaths,map:MAPS[match.map].name,multi:!!match.code})
  store('history',history)
  open('end')
}
async function start(code=''){
  if(loading)return
  if(code&& !/^[a-z0-9]{5}$/i.test(code)){toast('请输入 5 位房间码');return}
  close();loading=true;$('#toast').hidden=true;$('#loading').hidden=false
  $('#loadingTxt').textContent=code?'正在加入房间':'正在部署 · '+MAPS[cfg.map].name
  document.activeElement?.blur()
  audio.init()
  try{
    const [{Battle}]=await Promise.all([import('./battle.js'),ready,load('unit')])
    match=new Battle(cfg,{pause,finish,toast,error:leave,waiting(){
      loading=false;$('#loading').hidden=true;open('waiting')
    },ready(){
      loading=false;close();$('#loading').hidden=$('#lobby').hidden=true
      $('#viewport').hidden=$('#hud').hidden=false
      match.resume()
    },rank(active){
      if(active&&!panel)open('ranking')
      else if(!active&&panel==='ranking')close()
    }})
    match.start(multi,code)
  }catch(e){console.error(e);leave('无法加载战场，请确认浏览器已启用 WebGL 2 并刷新页面')}
}
const actions={
  layout:()=>{
    close();panel='layout'
    layout.edit(saved=>{open('settings');if(saved)toast('当前按键布局已保存')})
  },
  back,resume,copy,deploy:()=>match.deploy(),exit:()=>leave(),settings:()=>open('settings'),help:()=>open('help'),
  replay:()=>{if(match.code)match.replay();else{leave();start()}},
  connect:()=>{if(!$('#code').value.trim())return toast('请输入房间码');start($('#code').value.trim())},
  save:()=>{const n=$('#alias').value.replace(/[<>]/g,'').trim();if(!n)return toast('请输入有效代号');cfg.name=n;refresh();close()},
  useRole:()=>{cfg.role=selectedRole;refresh();close();toast('已选择 '+ROLES[cfg.role].name+' · '+ROLES[cfg.role].skill)},
  equip:()=>{cfg.weapon=workshop.index;refresh();close();toast('已装备 '+fullGun(cfg.weapon))}
}
function mapChange(delta){cfg.map=(cfg.map+delta+MAPS.length)%MAPS.length;refresh()}
document.addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(!button){if(e.target===$('#overlay')&&panel!=='pause'&&panel!=='waiting')back();return}
  if(button.hasAttribute('data-fullscreen'))return display.toggle()
  if(button.closest('#hud'))return
  const d=button.dataset
  audio.init()
  if(button.id!=='sound')audio.ui(button.id==='start')
  if(d.open)return open(d.open)
  if(d.act)return actions[d.act]()
  if(workshop)return workshop.handle(d)
  if(d.role!==undefined)return chooseRole(+d.role)
  if(d.map){cfg.map=+d.map;close()}
  if(d.d)cfg.difficulty=+d.d
  switch(button.id){
    case 'solo':multi=false;break
    case 'multi':if(onPages)return open('lanGuide');multi=true;break
    case 'home':multi=false;break
    case 'mapNext':return mapChange(1)
    case 'mapPrev':return mapChange(-1)
    case 'start':return start()
    case 'sound':cfg.muted=!cfg.muted;if(!cfg.volume){cfg.volume=55;cfg.muted=false}break
  }
  refresh()
})
window.addEventListener('keydown',e=>{
  if(loading||e.repeat||panel==='layout')return
  if(e.code==='Escape'&&panel){e.preventDefault();e.stopImmediatePropagation();return back()}
  if(e.code==='F1'){e.preventDefault();if(!match&&!panel)open('help');return}
  if(e.code==='Enter'&&e.target.tagName!=='BUTTON'){
    if(panel==='join')actions.connect()
    else if(panel==='name')actions.save()
    else if(!panel&&!match)start()
  }
  if(!match&&!panel&&['ArrowRight','ArrowLeft'].includes(e.code))mapChange(e.code==='ArrowRight'?1:-1)
})
refresh()
const ready=warmup(mods).then(refresh)
ready.catch(e=>{console.error(e);toast('模型未能载入，请启用 WebGL 2 后刷新')})
load('unit').catch(()=>{})
const invitation=new URLSearchParams(location.search).get('room')
if(!onPages&&invitation&&/^[a-z0-9]{5}$/i.test(invitation)){
  multi=true;refresh();open('join');$('#code').value=invitation
  window.history.replaceState(null,'',location.pathname)
}
