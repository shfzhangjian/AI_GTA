import {Timer} from 'three'
import {clamp,initialFlight,step,toggleGear,nextTarget,startReturn,reinforce} from './flight.js'
import {makeHUD,duration} from './hud.js'
import {makeWorld} from './world.js'
import {makeAudio} from './audio.js'

const $=q=>document.querySelector(q)
const storage={
  get(key,fallback){try{return JSON.parse(localStorage.getItem('wildcat-'+key))??fallback}catch{return fallback}},
  set(key,v){try{localStorage.setItem('wildcat-'+key,JSON.stringify(v))}catch{}}
}
const ui={
  page:'loading',view:0,hud:true,rear:false,zoom:false,touch:matchMedia('(pointer: coarse)').matches,
  motion:storage.get('motion',!matchMedia('(prefers-reduced-motion: reduce)').matches),
  volume:storage.get('volume',.78),quality:storage.get('quality',1),
  assist:storage.get('assist',true),best:storage.get('best',0)
}
let s=initialFlight(ui.assist),world,hud,t=0,carry=0,dirty=true,closeDialog=null,openPage=''
const audio=makeAudio()
let mouseX=0,mouseY=0,drag=null,mouseFire=false
const down=new Set()
function setPage(page){
  ui.page=page;document.body.dataset.page=page;dirty=true
}
function clearControls(){
  down.clear();mouseX=mouseY=0;mouseFire=false;drag=null;ui.zoom=ui.rear=false
  $('#stick span').style.transform='';document.querySelectorAll('#touch .active').forEach(b=>b.classList.remove('active'))
}
function dismiss(){
  $('#modal').hidden=true;closeDialog=null;openPage=''
  document.activeElement?.blur()
}
function setMode(assisted){
  ui.assist=assisted;storage.set('assist',assisted)
  for(const [id,on] of [['#assist',assisted],['#manual',!assisted]]){
    $(id).classList.toggle('on',on)
    $(id).setAttribute('aria-pressed',on)
  }
}
function setVolume(vol){
  ui.volume=clamp(vol)
  audio.volume(ui.volume)
  storage.set('volume',ui.volume)
  $('#soundButton use').setAttribute('href',ui.volume>0?'#sound':'#mute')
  $('#soundButton').title=(ui.volume?'静音':'开启声音')+' (M)'
  if($('#volume'))$('#volume').value=ui.volume
}
function newFlight(menu=false){
  clearControls();dismiss();world.reset();s=initialFlight(ui.assist);carry=0;ui.hud=true;ui.view=0
  setPage(menu?'menu':'play')
  if(!menu)audio.unlock()
  $('#record').innerHTML=ui.best?'最佳成绩  <b>'+ui.best+'</b>':''
}
function resume(){
  clearControls();dismiss();setPage('play')
}
function dialog(name,eyebrow,title,html,buttons,back){
  dismiss();openPage=name;closeDialog=back
  $('#modal').hidden=false
  $('#closeButton').hidden=!back
  $('.eyebrow').textContent=eyebrow;$('#headline').textContent=title
  $('#contents').innerHTML=html;$('#buttons').replaceChildren()
  for(const [text,fn,cl] of buttons){
    const btn=document.createElement('button');btn.className=cl||'secondary'
    btn.textContent=text;btn.onclick=fn;$('#buttons').append(btn)
  }
  $('section').scrollTop=0
}
function pause(){
  if(!['play','pause'].includes(ui.page))return
  clearControls();setPage('pause')
  dialog('pause','FLIGHT  /  '+duration(s.time),'飞行暂停',
    '<div class="row">飞行模式 <b>'+(ui.assist?'辅助':'手动')+'</b></div><div class="row">拦截进度 <b>'+s.kill+' / '+s.wave*3+'</b></div>',
    [['继续飞行',resume,'go'],['重新出击',()=>newFlight()],['操控指南',guide],['设置',settings],['返回主菜单',()=>newFlight(true),'link']],resume)
}
function guide(){
  const back=ui.page==='pause'?pause:dismiss
  const lines=[
    ['油门增加 / 减小','W S'],['抬头 / 俯冲','↑ ↓'],['左倾 / 右倾','A D'],['方向微调','Q E'],
    ['跟随目标 / 辅助返舰','长按F'],['切换目标','Tab'],['开火','空格'],['起落架','G'],
    ['切换视角 / 放大','C 长按V'],['隐藏仪表 / 暂停','H Esc']
  ]
  dialog('guide','FLIGHT MANUAL','操控指南',lines.map(([action,keys])=>'<div class="row">'+action+'<span>'+keys.split(' ').map(k=>'<kbd>'+k+'</kbd>').join(' ')+'</span></div>').join('')+
    '<p>'+(ui.assist?'辅助模式下，按住 W 推满油门即可离舰。松开方向键，机翼会逐渐回正。':'手动模式下，按住 W 加速，看到抬头提示时轻按 ↑，离舰后按 G 收轮。倾侧后需反向操作回正。')+'</p><p>'+(ui.touch?'触屏用左侧摇杆控制方向，右侧按键跟随、开火。':'鼠标右键拖动控制方向，左键开火，滚轮调油门。长按 B 向后看。')+' 目标进入有效范围后，准星下会提示开火。连续射击会过热。</p>',
    [['知道了',back,'go']],back)
}
function settings(){
  const back=ui.page==='pause'?pause:dismiss
  dialog('settings','PREFERENCES','设置',
    '<label class="row choose">音量<input type="range" id="volume" min="0" max="1" step=".01" value="'+ui.volume+'"></label>'+
    '<div class="row choose">画面精度<button id="quality"></button></div>'+
    '<div class="row choose">镜头震动与受击闪光<button id="motion"></button></div>'+
    '<p>偏好与最佳成绩保存在本机浏览器中。</p>',
    [['完成',back,'go']],back)
  $('#volume').oninput=e=>setVolume(+e.target.value)
  function label(){
    $('#quality').textContent=ui.quality===1?'高清':ui.quality>.7?'均衡':'流畅'
    $('#motion').textContent=ui.motion?'开启':'关闭'
  }
  $('#quality').onclick=()=>{
    ui.quality=ui.quality===1?.8:ui.quality===.8?.6:1;storage.set('quality',ui.quality);resize();label()
  }
  $('#motion').onclick=()=>{ui.motion=!ui.motion;storage.set('motion',ui.motion);label()}
  label()
}
function results(){
  setPage('results');clearControls()
  const win=s.phase==='clear',landed=s.phase==='landed',victory=win||landed
  const text=win?'本批来袭敌机已清除。继续迎战会保留机体损伤。返舰时可穿过蓝色引导圈，也可长按 F 辅助接舰。':landed?'野猫已安全停稳，返舰奖励 +1000。':s.fail
  const btns=[['重新出击',()=>newFlight(),win?'secondary':'go'],['返回主菜单',()=>newFlight(true),'link']]
  if(win)btns.unshift(['挑战返舰',()=>{startReturn(s);resume()},'go'],['继续迎战',()=>{reinforce(s);resume()}])
  if(s.score>ui.best){ui.best=s.score;storage.set('best',ui.best)}
  dialog('results',victory?'MISSION COMPLETE':'FLIGHT REPORT',win?'拦截成功':landed?'安全返舰':'飞行结束',
    '<div class="row">击落 <strong>'+s.kill+' / '+s.wave*3+'</strong></div><div class="row">飞行用时 <strong>'+duration(s.time)+'</strong></div>'+
    '<div class="row">任务得分 <strong>'+s.score+'</strong></div><p>'+text+'</p>',btns,null)
}
function press(code){
  if(code==='Escape'){
    if(closeDialog)closeDialog()
    else if(ui.page==='play')pause()
    return
  }
  if(code==='KeyM'){setVolume(ui.volume?0:.78);return}
  if(openPage){
    if(code==='Enter')$('#buttons button')?.click()
    if(code==='KeyR'&&['pause','results'].includes(openPage))newFlight()
    return
  }
  if(ui.page==='menu'){
    if(code==='Enter'||code==='Space')newFlight()
    return
  }
  if(ui.page!=='play')return
  if(code==='KeyG')toggleGear(s)
  if(code==='Tab')nextTarget(s)
  if(code==='KeyC')ui.view=(ui.view+1)%3
  if(code==='KeyH')ui.hud=!ui.hud
  if(code==='KeyP')pause()
}
function inputs(){
  const held=(...keys)=>keys.some(k=>down.has(k))
  ui.rear=held('KeyB')&&ui.view!==1;ui.zoom=held('KeyV')
  return {roll:clamp(mouseX+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),-1,1),
    pitch:clamp(mouseY+held('ArrowUp')-held('ArrowDown'),-1,1),
    throttle:held('KeyW')-held('KeyS'),rudder:held('KeyE')-held('KeyQ'),
    fire:mouseFire||held('Space'),follow:held('KeyF')}
}
function bind(){
  $('#fly').onclick=()=>newFlight();$('#guide').onclick=guide
  $('#assist').onclick=()=>setMode(true);$('#manual').onclick=()=>setMode(false)
  $('#closeButton').onclick=()=>closeDialog?.()
  $('#modal').onclick=e=>{if(e.target===$('#modal'))closeDialog?.()}
  $('#options').onclick=settings;$('#pauseButton').onclick=pause
  $('#soundButton').onclick=()=>setVolume(ui.volume?0:.78)
  $('#full').onclick=async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
    catch{$('#full').title='当前窗口不支持全屏，请按 F11'}
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(b){audio.unlock();audio.click();b.blur()}
  },true)
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return
    if(e.target.tagName==='INPUT'&&e.code!=='Escape')return
    if(['Space','Tab','Enter','ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Escape'].includes(e.code)){
      if(e.code==='Tab'&&ui.page!=='play')return
      if(['Space','Enter'].includes(e.code)&&e.target.tagName==='BUTTON')return
      e.preventDefault()
    }
    if(e.repeat)return
    audio.unlock()
    down.add(e.code);press(e.code)
  })
  window.addEventListener('keyup',e=>down.delete(e.code))
  const blur=()=>{clearControls();if(ui.page==='play')pause()}
  window.addEventListener('blur',blur);document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()})
  window.addEventListener('resize',resize)
  const screen=$('#world')
  screen.oncontextmenu=e=>e.preventDefault()
  screen.onpointerdown=e=>{
    if(ui.page!=='play'||e.pointerType==='touch')return
    if(!e.button)mouseFire=true
    if(e.button===2)drag={id:e.pointerId,x:e.clientX,y:e.clientY,size:100}
    screen.setPointerCapture(e.pointerId)
  }
  screen.onwheel=e=>{if(ui.page==='play')s.throttle=clamp(s.throttle-Math.sign(e.deltaY)*.08)}
  screen.addEventListener('webglcontextlost',()=>{blur();dirty=true})
  screen.addEventListener('webglcontextrestored',resize)
  $('#stick').onpointerdown=e=>{
    const rect=e.currentTarget.getBoundingClientRect()
    drag={id:e.pointerId,x:rect.x+rect.width/2,y:rect.y+rect.height/2,size:42}
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  window.addEventListener('pointermove',e=>{
    if(drag&&e.pointerId===drag.id){
      mouseX=clamp((e.clientX-drag.x)/drag.size,-1,1)
      mouseY=clamp((drag.y-e.clientY)/drag.size,-1,1)
      $('#stick span').style.transform='translate('+mouseX*38+'px,'+(-mouseY)*38+'px)'
    }
    if(e.pointerType==='mouse'&&e.buttons===1&&ui.page==='play')mouseFire=true
  })
  const release=e=>{
    if(e.pointerType==='mouse')mouseFire=false
    if(drag&&drag.id===e.pointerId){drag=null;mouseX=mouseY=0;$('#stick span').style.transform=''}
  }
  for(const evt of ['pointerup','pointercancel'])window.addEventListener(evt,release)
  for(const b of document.querySelectorAll('[data-code]')){
    const code=b.dataset.code
    b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('active');down.add(code);press(code)}
    b.onlostpointercapture=()=>{b.classList.remove('active');down.delete(code)}
  }
}
function resize(){world.resize(ui.quality);hud.resize();dirty=true}
function fixed(dt){
  if(ui.page!=='play')return
  const i=inputs()
  carry+=dt
  while(carry>=1/120){
    step(s,i,1/120,world.pacific.islands);carry-=1/120
    for(const event of s.events){world.handle(event,s);audio.handle(event,s)}
    s.events.length=0
    if(s.end>(s.phase==='clear'?2:1.65)){results();break}
  }
}
function render(dt){
  if(ui.page==='menu'||ui.page==='play'||dirty){
    world.update(s,dt,t,ui)
    hud.draw(s,ui,world.camera);dirty=false
  }
  audio.update(s,ui,dt)
}
function init(){
  world=makeWorld($('#world'));hud=makeHUD($('#hud'))
  bind();setMode(ui.assist);setVolume(ui.volume)
  newFlight(true);resize();render(0)
  const timer=new Timer();timer.connect(document)
  let frozen=false
  if(__QA__){
    window.qa={world,ui,get state(){return s},freeze(){frozen=true},run(seconds){
      for(let k=0;k<Math.round(seconds*60);k++){fixed(1/60);t+=1/60}
      dirty=true;render(.025)
    }}
  }
  world.renderer.setAnimationLoop(()=>{
    timer.update()
    if(frozen)return
    const dt=clamp(timer.getDelta(),0,.09)
    if(ui.page==='play'||ui.page==='menu')t+=dt
    fixed(dt);render(dt)
  })
}
requestAnimationFrame(()=>{
  try{init()}catch(err){
    setPage('loading')
    $('#loader p').textContent='无法启动 3D 场景。请使用启用硬件加速的新版 Edge 或 Chrome。 '+err.message
    console.error(err)
  }
})
