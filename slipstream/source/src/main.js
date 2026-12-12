import {asset,staticSite,homeURL,downloadURL} from './paths.js'
import './style.css'
import {Display} from './renderer.js'
import {gamepad} from './controller.js'
import {Sound} from './audio.js'
import {base,defaults,Flight,maps,modes,clamp} from './flight.js'
import {Network} from './network.js'
import {$,btn,clock,heading,lobby,shop,settingsMenu,online,roomPage,list,guide,icon,safe} from './menu.js'
import {key,controls,release,mount,refresh,feedback} from './hud.js'

const menu=$('#menu'),modal=$('#dialog'),hud=$('#hud')
const saveKey='slipstream/1'
let saved={}
try{saved=JSON.parse(localStorage.getItem(saveKey))||{}}catch{}
const state={name:'飞手'+Math.floor(100+Math.random()*900),played:0,flights:0,records:{},scene:'ridge',mode:'race',...saved,
  spec:{...base,...saved.spec},settings:{...defaults,...saved.settings},page:'home',
  get level(){return 1+Math.floor(this.played/180000)}}
const sound=new Sound()
sound.mute(!state.settings.volume)
let display,f,paused=false,starting=false,shift=0,currentRoomStart=0,modalType='',noticeTimer=0,drag,record,over=false,finishTime=0
const net=new Network({onRoom:roomChanged,onError:notice,onClose(){
  home();notice('联机已中断，已返回大厅')
}})
function save(){
  const {page,level,...data}=state
  try{localStorage.setItem(saveKey,JSON.stringify(data))}catch{}
}
function notice(msg){
  if(modal.open){
    if(!$('#err'))modal.insertAdjacentHTML('beforeend','<div id="err" role="status"></div>')
    $('#err').textContent=msg
    return
  }
  const el=$('#notice');el.textContent=msg;el.classList.add('visible')
  clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.classList.remove('visible'),2100)
}
function render(){
  document.body.dataset.page=state.page
  $('#backdrop').style.backgroundImage='url('+asset('assets/'+state.scene+'.jpg')+')'
  if(state.page==='fly')return
  const scroll=$('.workshop')?.scrollTop||0
  menu.innerHTML=state.page==='shop'?shop(state):lobby(state)
  if($('.workshop'))$('.workshop').scrollTop=scroll
  display?.paint(state.spec)
  save()
}
function show(type,html){
  modalType=type
  modal.innerHTML=html
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
}
function hide(){
  modal.close();modalType=''
}
function close(){
  if(net.room&&modalType==='invite'){hide();return roomChanged(net.room)}
  if(modalType==='result'||modalType==='room')return
  if(modalType==='pause')return resume()
  if(modalType==='online')net.leave()
  hide()
}
modal.oncancel=e=>{e.preventDefault();close()}
modal.addEventListener('click',e=>{
  if(e.target!==modal)return
  const b=modal.getBoundingClientRect()
  if(e.clientX<b.left||e.clientY<b.top||e.clientX>b.right||e.clientY>b.bottom)close()
})
function endFlight(){
  if(f&&!over)state.played+=Math.round(f.elapsed*1000)
  display?.stop();sound.stop();release()
  f=null;over=paused=starting=false;currentRoomStart=0
  delete document.body.dataset.loading
  menu.hidden=false;hud.hidden=true
}
function home(){
  hide();endFlight();net.leave()
  state.page='home';render()
}
function roomChanged(room){
  state.mode=room.mode;state.scene=room.scene
  if(room.phase==='lobby'){
    if(f||starting)endFlight()
    state.page='home';render()
    if(modalType!=='invite')show('room',roomPage(room,net.id))
    if($('[data-act=launch]'))$('[data-act=launch]').disabled=room.players.length<2
  }else if(currentRoomStart!==room.startAt){
    currentRoomStart=room.startAt
    begin(room.startAt)
  }else if(over)result()
}
function showPause(){
  if(!f||over||starting)return
  paused=true;release();sound.stop()
  show('pause',heading(net.room?'联机菜单':'飞行暂停','Pause','resume')+
    `<p>${maps[f.scene].name}　·　${modes[f.mode]}　·　${clock(f.elapsed*1000)}</p>
    <p>${net.room?'联机时计时继续，其他飞手仍在飞行。':'穿过橙色赛门，或在绿色补给圈内减速悬停。'}</p>
    ${btn('resume','继续飞行','Play','primary wide')}
    <div class="row">${net.room?(net.id===net.room.host?btn('lobby','全员回房间','UsersRound'):''):btn('retry','重新开始','RotateCcw')}${btn('quit',net.room?'退出房间':'返回大厅','House')}</div>`)
}
function resume(){hide();paused=false;release();sound.unlock()}
function elapsed(){
  return net.room?net.now()-currentRoomStart:f.elapsed*1000
}
function event(type){
  if(type==='finish')return finish()
  sound.fx(type)
  const msg={pass:f.mode==='rescue'?'补给完成':'通过　'+f.passed,crash:'发生碰撞，已复位',boundary:'到达场景边界，已复位',swap:'电量耗尽，已换电',boost:'加速'}
  if(msg[type])feedback(msg[type])
}
function finish(){
  if(over)return
  over=true;release();finishTime=Math.max(0,Math.round(elapsed()))
  state.played+=Math.round(f.elapsed*1000);state.flights++
  const id=f.scene+f.mode
  record=!state.records[id]||finishTime<state.records[id]
  if(record)state.records[id]=finishTime
  if(net.room)net.finish(f.pose())
  save();sound.stop();sound.fx('finish');result()
}
function result(){
  const room=net.room
  const done=room?.phase==='finished'
  const host=room?.host===net.id
  show('result',heading(f.mode==='rescue'?'补给任务完成':'竞速完成','Trophy',null)+
    `<div class="result">${maps[f.scene].name}　·　${record?'个人新纪录':modes[f.mode]}
    <strong>${clock(finishTime)}</strong><span>${f.passed} 个目标　/　${Math.round(f.distance)} 米　/　碰撞 ${f.hits} 次</span></div>`+
    (room?list(room,net.id)+(done?'':'<p>等待其他飞手完成</p>'):'')+
    `<div class="row">${btn('quit',room?'退出房间':'返回大厅','House')}${!room?btn('retry','再飞一次','RotateCcw','primary'):host?btn('lobby','全员回房间','UsersRound','primary'):'等待房主'}</div>`)
}
async function begin(startAt){
  if(starting)return
  starting=true
  hide();release()
  if(!display){starting=false;notice('当前浏览器无法使用 WebGL 2，请开启图形加速');return}
  try{
    document.body.dataset.loading='yes'
    await display.ready
    await display.terrain
    if(!starting)return
    if(f&&!over)state.played+=Math.round(f.elapsed*1000)
    paused=over=false
    const world=display.start(state.scene,state.mode)
    const seat=net.room?.players.find(p=>p.id===net.id)?.seat||0
    f=new Flight({...state,world,seat,notify:event})
    state.page='fly';render()
    menu.hidden=true;mount(f)
    display.fly(f,0,[],null)
    delete document.body.dataset.loading
    shift=startAt?0:state.mode==='free'?0:2.65
    save()
  }catch(e){console.error(e);home();notice('场景载入失败，请刷新重试')}
  starting=false
}
function padAction(action){
  if(starting)return
  if(modal.open){
    if(modalType==='pause'&&['confirm','menu','back'].includes(action))resume()
    else if(modalType==='result'&&action==='back')home()
    else if(modalType==='result'&&action==='confirm'&&!net.room)begin()
    else if(action==='back')close()
  }else if(f){
    if(action==='menu'||action==='back')showPause()
    else if(action==='reset'||action==='switch')actions[action]()
  }else if(state.page==='home'&&(action==='menu'||action==='confirm'))begin()
  else if(state.page==='shop'&&action==='back')home()
}
function tick(dt){
  const pad=gamepad(padAction)
  if(!f){
    if(!document.hidden)display?.hangar(dt,state.page==='shop')
    return
  }
  if(over||starting||paused&&!net.room)return
  const remaining=net.room?currentRoomStart-net.now():(shift-f.elapsed)*1000
  if(shift>0)shift=Math.max(0,shift-dt)
  if(remaining<=0&&!paused){
    const input=controls()
    if(pad)for(const k of Object.keys(input))input[k] ||= pad[k]
    for(let left=dt;left>0;left-=1/90)f.tick(Math.min(1/90,left),input)
    if(!over)sound.fly(.34+f.speed/65+Math.max(input.lift,0)*.25,clamp(f.speed/38))
  }
  if(net.room&&!over)net.update(f.pose())
  display.fly(f,dt,net.room?.players||[],net.id)
  refresh(f,display,remaining,elapsed(),net,sound)
}
let last=performance.now()
function frame(now){
  requestAnimationFrame(frame)
  const diff=now-last
  if(diff<(f?0:1000/42))return
  last=now;tick(clamp(diff/1000,0,.12))
}
async function qr(invite){
  const code=invite?net.room.code:''
  show(invite?'invite':'mobile',heading(invite?'邀请飞手':'手机扫码','QrCode')+
    `<p>${staticSite?'用手机浏览器扫码打开网页版，横屏即可使用双摇杆飞行。':'手机和电脑连接同一 Wi-Fi，使用手机浏览器扫码'+(invite?'加入房间 '+code:'打开游戏')+'。请保持本机服务运行。'}</p><div id="qr">正在获取连接地址…</div>`)
  const el=$('#qr')
  try{
    const {urls}=staticSite?{urls:[homeURL.href]}:await fetch('/lan.json').then(r=>r.json()).catch(()=>({urls:[location.origin]}))
    const QR=(await import('qrcode')).default
    if(!urls?.length){el.textContent='暂无局域网地址，请检查 Wi-Fi 连接。';return}
    el.innerHTML=urls.length>1?`<select id="netChoice" aria-label="网卡地址" class="wide">${urls.map(u=>`<option>${safe(u)}</option>`).join('')}</select>`:''
    const target=document.createElement('div');el.append(target)
    const draw=async u=>{
      const address=staticSite?u:u+(code?'/?room='+code:'/')
      target.innerHTML=`<img class="qrimg" src="${await QR.toDataURL(address,{width:320,margin:2})}" alt="手机扫码"><span class="addr">${safe(address)}</span>`
    }
    if($('#netChoice'))$('#netChoice').onchange=e=>draw(e.target.value)
    await draw(urls[0])
  }catch{el.textContent='无法生成二维码，请在手机浏览器中打开当前服务器地址。'}
}
const settings=()=>show('settings',settingsMenu(state.settings))
const actions={
 home,settings,shop(){if(!display)return notice('当前设备无法显示 3D 模型');state.page='shop';display.yaw=0;display.tilt=0;render()},
 map({id}){if(state.scene===id)return;state.scene=id;if(id==='zone'&&state.mode!=='free')state.mode='rescue';else if(state.mode==='rescue')state.mode='race';render()},
 mode({id}){state.mode=id;if(id==='rescue')state.scene='zone';render()},
 part({key,id}){state.spec[key]=+id;render()},
 paint({id}){state.spec.color=id;render()},
 stock(){Object.assign(state.spec,base);render()},
 sound(){sound.mute(!(state.settings.volume=!state.settings.volume));render()},
 guide(){show('guide',guide())},
 screen:async()=>{
   try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen()
    else if(document.documentElement.webkitRequestFullscreen)document.documentElement.webkitRequestFullscreen()
    else notice('此浏览器请使用“添加到主屏幕”进入全屏')
   }catch{notice('当前浏览器不支持全屏')}
 },
 defaults(){Object.assign(state.settings,defaults);settings();sound.mute(false);display?.resize();render()},
 start:()=>begin(),retry:()=>begin(),mobile:()=>qr(false),invite:()=>qr(true),
 online(){
   if(!staticSite)return show('online',online(state,''))
   show('lanInfo',heading('好友联机','UsersRound')+
    `<p>当前是单人试玩版。2–6 人同飞时，只需房主在电脑上开启本地服务。</p>
    <ol class="steps"><li>准备 Node.js 22 或更高版本，下载并解压联机包。</li>
    <li>Mac 双击「启动逐风.command」。其他系统在解压目录运行 <code>node server.mjs --production</code>，打开 <code>http://localhost:5188/</code>。</li>
    <li>选好场景，创建房间。同一 Wi-Fi 下的好友用手机扫描房间二维码加入。</li></ol>
    <a href="${downloadURL}" class="primary wide package" download>下载联机包</a>
    <a href="https://github.com/shfzhangjian/AI_GTA/tree/main/slipstream#局域网联机" class="package wide" target="_blank" rel="noopener noreferrer">查看联机指南 ↗</a>`)
 },
 profile:()=>show('profile',heading('飞手档案','UserRound')+
    `<label>飞手昵称<input id="nickname" maxlength="12" value="${safe(state.name)}"></label>
     <div class="summary">LV. ${state.level}　·　完成 ${state.flights} 场　·　累计 ${clock(state.played)}</div>
     ${btn('rename','保存昵称','Check','primary wide')}`),
 rename(){if(setName()){hide();render()}},
 create:()=>connect(true),join:()=>connect(false),leave:home,quit:home,close,resume,
 copy:async()=>{try{await navigator.clipboard.writeText(net.room.code);notice('房间码已复制')}catch{notice('房间码为 '+net.room.code)}},
 launch:()=>net.start(),lobby:()=>net.lobby(),
 pause:showPause,
 reset(){if(f&&!paused&&!over){f.spawn();feedback('已复位')}},
 switch(){state.settings.camera=state.settings.camera==='fpv'?'chase':'fpv';save();feedback(state.settings.camera==='fpv'?'第一人称 FPV':'第三人称')}
}
function setName(){
  const name=$('#nickname').value.trim()
  if(!name||/[<>\p{Cc}\p{Cf}]/u.test(name)){notice('请输入有效的飞手昵称');return false}
  state.name=name;save();return true
}
async function connect(create){
  if(!setName())return
  const info={name:state.name,color:state.spec.color,scene:state.scene,mode:state.mode}
  const code=$('#code').value.trim()
  if(!create&&code.length!==6)return notice('请输入 6 位房间码')
  const buttons=modal.querySelectorAll('.row button,.primary')
  if(buttons[0]?.disabled)return
  buttons.forEach(b=>b.disabled=true)
  try{
    if(!display)throw new Error('当前浏览器不支持 WebGL 2')
    await display.ready
    await display.terrain
    if(modalType!=='online')return
    if(create)await net.create(info)
    else await net.join(code,info)
  }catch(err){if(modalType==='online')notice(err.message)}
  finally{buttons.forEach(b=>b.disabled=false)}
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button[data-act]')
  if(!button||button.disabled||starting)return
  const action=button.dataset.act
  sound.unlock();sound.fx('click')
  actions[action]?.(button.dataset)
})
modal.addEventListener('input',e=>{
  const input=e.target,k=input.dataset.set
  if(!k)return
  state.settings[k]=input.type==='checkbox'?input.checked:input.type==='range'?+input.value:input.value
  if(k==='sensitivity')input.nextElementSibling.textContent=input.value+'%'
  sound.mute(!state.settings.volume);display?.resize();render()
})
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||starting)return
  if(modal.open){
    if(e.key==='Enter'&&e.target.tagName==='INPUT'){
      if(modalType==='online')actions.join()
      if(modalType==='profile')actions.rename()
    }
    return
  }
  if(!f){
    if(e.key==='Escape'&&state.page==='shop')home()
    else if(e.key==='Enter'&&e.target===document.body&&state.page==='home'){sound.unlock();begin()}
    return
  }
  if(e.repeat||over)return
  if(e.code==='Escape'||e.code==='KeyP'){
    e.preventDefault();showPause()
  }else if(e.code==='KeyF')actions.switch()
  else if(e.code==='KeyR')actions.reset()
  else{if(e.code==='Space')e.preventDefault();key(e.code,true)}
})
document.addEventListener('keyup',e=>key(e.code,false))
window.addEventListener('blur',()=>{release();if(f&&!net.room&&!paused&&!over)showPause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden){release();sound.stop();if(f&&!net.room&&!paused&&!over)showPause()}})
document.addEventListener('pointerdown',e=>{
  if(e.target.id!=='rotate')return
  e.target.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,a:display.yaw,b:display.tilt}
})
document.addEventListener('pointermove',e=>{
  if(!drag)return
  display.yaw=drag.a+(e.clientX-drag.x)*.012
  display.tilt=clamp(drag.b+(e.clientY-drag.y)*.009,-1.28,1.28)
})
document.addEventListener('lostpointercapture',()=>drag=null)
document.addEventListener('fullscreenchange',()=>{const el=$('[data-act=screen]');if(el)el.innerHTML=icon(document.fullscreenElement?'Minimize':'Maximize')+(document.fullscreenElement?'退出全屏':'全屏')})
try{
  display=new Display($('#surface'),state.spec,state.settings)
  display.ready.catch(e=>{console.error(e);notice('未能加载无人机模型，请刷新后重试')})
}catch(e){console.error(e);notice('请使用支持 WebGL 2 的浏览器并开启图形加速')}
const query=new URLSearchParams(location.search)
const pickedScene=query.get('scene'),pickedMode=query.get('mode')
if(pickedScene && Object.hasOwn(maps,pickedScene)) state.scene=pickedScene
if(pickedMode && Object.hasOwn(modes,pickedMode)) state.mode=pickedMode
if(pickedMode==='rescue')state.scene='zone'
render()
const roomCode=!staticSite&&query.get('room')
if(roomCode){
  show('online',online(state,roomCode.slice(0,6)))
  history.replaceState(null,'',location.pathname)
}
requestAnimationFrame(frame)
