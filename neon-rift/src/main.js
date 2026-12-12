import {soundtrack} from './audio.js'
import {createGame} from './game.js'
import {timecode} from './hud.js'

const $=q=>document.querySelector(q)
const canvas=$('#scene'),panel=$('#panel'),overlay=$('#overlay')
const config={volume:65,music:45,sensitivity:100,quality:1,shake:true,muted:false,best:0}
try{Object.assign(config,JSON.parse(localStorage.getItem('neon.rift.settings.v1')||'{}'))}catch{}
function save(){
  try{localStorage.setItem('neon.rift.settings.v1',JSON.stringify(config))}catch{}
}
const sound=soundtrack(config)
let mode='title',dialog='',game=null,last=0,drag=null,stick=null,locked=false,waitLock=0,fireId=null
let previousAction='start',raf=0,lastStats=null
const keys=new Set(),pressed=new Set()
const input={
  axis:{x:0,y:0},fire:false,tap:false,aim:false,touch:matchMedia('(pointer: coarse)').matches,
  down:key=>keys.has(key),
  once(name){const v=pressed.has(name);pressed.delete(name);return v}
}
function clear(){
  keys.clear();pressed.clear()
  input.fire=input.tap=input.aim=false
  input.axis.x=input.axis.y=0
  stick=drag=fireId=null
  $('#stick i').style.transform=''
  document.querySelectorAll('.active').forEach(el=>el.classList.remove('active'))
}
function icon(name){return '<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>'}
function updateButtons(){
  const full=document.fullscreenElement||document.webkitFullscreenElement
  for(const [key,name,tip] of [
    ['sound',config.muted?'mute':'audio',config.muted?'开启声音':'静音'],
    ['full',full?'shrink':'expand',full?'退出全屏':'全屏']
  ]){
    const el=$('#'+key)
    el.innerHTML=icon(name);el.title=tip;el.setAttribute('aria-label',tip)
  }
  $('#full').hidden=!(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen)
}
updateButtons()
document.addEventListener('fullscreenchange',updateButtons)
document.addEventListener('webkitfullscreenchange',updateButtons)
function status(value){
  if(raf) cancelAnimationFrame(raf)
  mode=value
  $('#title').hidden=value!=='title'&&value!=='loading'
  $('#utility').hidden=value!=='title'||!!dialog
  $('#playUi').hidden=value!=='playing'
  $('#load').hidden=value!=='loading'
  $('#game').classList.toggle('touch',input.touch)
  canvas.style.visibility=$('#hud').style.visibility=value==='title'?'hidden':''
  if(value!=='playing'&&value!=='loading'){
    clear();if(document.pointerLockElement)document.exitPointerLock()
  }
}
function hideDialog(){
  dialog='';overlay.hidden=true
  $('#title').inert=false;$('#utility').hidden=mode!=='title'
  panel.innerHTML=''
}
function item(act,label,symbol,primary=false){
  return '<button class="action'+(primary?' primary':'')+'" data-act="'+act+'">'+icon(symbol)+'<span>'+label+'</span></button>'
}
function row(label,value){return '<div class="row">'+label+'<b>'+value+'</b></div>'}
function heading(cn,en){return '<h2 id="panelTitle">'+cn+'<small>'+en+'</small></h2>'}
function slider(label,key,lo,hi){
  return '<div class="row"><label for="'+key+'">'+label+'</label><input type="range" min="'+lo+'" max="'+hi+'" id="'+key+'" value="'+config[key]+'"><output>'+config[key]+'%</output></div>'
}
function choice(label,key,labels){
  return '<div class="row">'+label+'<span>'+labels.map((txt,i)=>'<button data-level="'+i+'" data-opt="'+key+'" class="'+(+config[key]===i?'on':'')+'" aria-pressed="'+(+config[key]===i)+'">'+txt+'</button>').join('')+'</span></div>'
}
function display(page){
  if(!dialog)previousAction=document.activeElement?.dataset.act||'start'
  dialog=page
  $('#title').inert=true;$('#utility').hidden=true
  let html=''
  if(page==='pause'){
    html=heading('行动暂停','PAUSED')+
      item('resume','继续游戏','play',true)+item('guide','操作指南','pad')+item('settings','系统设置','gear')+
      item('restart','重新开始','retry')+item('home','返回主菜单','home')
  }else if(page==='settings'){
    html=heading('系统设置','SYSTEM SETTINGS')+
      slider('主音量','volume',0,100)+slider('背景音乐','music',0,100)+slider('视角灵敏度','sensitivity',20,200)+
      choice('画面质量','quality',['流畅','自动','精细'])+choice('镜头震动','shake',['关闭','开启'])+
      item('back','完成','play',true)
  }else if(page==='guide'){
    const rules=input.touch?[
      ['移动 / 转向','左摇杆','右侧滑动'],['射击并转向','按住射击滑动'],['二段跳 / 下坠重击','跳跃 × 2','再按一次'],['撞破掩体 / 闪避','冲刺'],['减速敌人 · 无限弹药','超频']
    ]:[
      ['移动','W','A','S','D'],['转动视角','移动鼠标'],['射击 / 精确瞄准','鼠标左键','鼠标右键'],
      ['二段跳 / 下坠重击','空格 × 2','再按一次'],['冲刺 / 撞破掩体','Shift'],['换弹','R'],['超频 · 减速敌人并获得无限弹药','Q'],['暂停 / 继续','Esc']
    ]
    html=heading('操作指南','FIELD MANUAL')+rules.map(([name,...k])=>'<div class="row">'+name+'<span>'+k.map(t=>'<kbd>'+t+'</kbd>').join('')+'</span></div>').join('')+
      '<p>清除六台守卫，解除破城者的核心锁定。击中<b>发光独眼</b>可造成额外伤害并加快超频充能。二段跳后再次按跳跃，可重击地面，摧毁身边的机兵和掩体。躲开红色落点，跳过震荡波。脱离攻击后，护盾会自动恢复。</p>'+item('back','返回','play',true)
  }else if(page==='result'){
    const s=lastStats,win=s.over==='win'
    html=heading(win?'行动完成':'机体离线',win?'SECTOR 07  //  CLEAR':'SIGNAL LOST')+
      row('行动得分',s.score)+row('最高得分',config.best)+row('作战时间',timecode(s.elapsed))+
      row('摧毁敌机',s.kills)+row('击碎掩体',s.breaks)+row('命中率',Math.round(s.hits/Math.max(1,s.shots)*100)+'%')+
      item('restart','再来一次','retry',true)+item('home','返回主菜单','home')
  }else if(page==='error'){
    html=heading('战区连接中断','RENDERER OFFLINE')+'<p>无法初始化 3D 画面。请使用支持 WebGL 2 的浏览器并开启硬件加速。</p>'+item('home','返回主菜单','home',true)
  }
  if(page==='settings'||page==='guide')html+='<button class="square close" aria-label="关闭" data-act="back">'+icon('close')+'</button>'
  panel.innerHTML=html;overlay.hidden=false
  panel.scrollTop=0
  panel.querySelector('button.action')?.focus({preventScroll:true})
}
function back(){
  if(dialog==='pause'){start(true);return}
  if(dialog==='result'||dialog==='error'){home();return}
  if(mode==='paused'){display('pause');return}
  hideDialog()
  document.querySelector('[data-act="'+previousAction+'"]')?.focus({preventScroll:true})
}
function home(){
  hideDialog();status('title');sound.setMusic(false)
  requestAnimationFrame(menuFrame)
}
function pointer(){
  if(input.touch||!canvas.requestPointerLock||document.pointerLockElement||performance.now()<waitLock)return
  try{canvas.requestPointerLock()?.catch(()=>{locked=false})}catch{}
}
function start(resume=false){
  clear();hideDialog()
  if(resume){
    status('playing');pointer();sound.setMusic(true,game.state.stage===2)
    last=performance.now();raf=requestAnimationFrame(loop);return
  }
  status('loading');pointer()
  sound.fx('launch')
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    try{
      if(!game)game=createGame(canvas,$('#hud'),input,config,sound,result)
      game.reset();status('playing')
      last=performance.now();raf=requestAnimationFrame(loop)
    }catch(e){console.error(e);status('title');display('error')}
  }))
}
function pause(){
  if(mode!=='playing')return
  status('paused');sound.setMusic(false);display('pause')
}
function result(s){
  lastStats=s;config.best=Math.max(config.best,s.score);save()
  status('result');display('result')
}
function loop(t){
  if(mode!=='playing')return
  const dt=Math.max(.0001,(t-last)*.001);last=t
  game.frame(dt)
  if(input.touch){
    const a=game.state.player
    const b=$('[data-touch=power]')
    b.classList.toggle('ready',a.power>=100)
    const label=a.boost?'超频中':a.power>=100?'超频':'超频 '+Math.floor(a.power)+'%'
    if(b.textContent!==label)b.textContent=label
  }
  if(mode==='playing')raf=requestAnimationFrame(loop)
}
function action(act){
  sound.init()
  if(act!=='sound')sound.fx('menu')
  switch(act){
    case 'start':case 'restart': start();break
    case 'pause':pause();break
    case 'resume':start(true);break
    case 'guide':case 'settings':display(act);break
    case 'home':home();break
    case 'back':back();break
    case 'full':{
      const el=document.documentElement
      const request=document.fullscreenElement||document.webkitFullscreenElement?
        (document.exitFullscreen||document.webkitExitFullscreen).bind(document):
        (el.requestFullscreen||el.webkitRequestFullscreen).bind(el)
      try{request()?.catch(()=>{})}catch{}
      break
    }
    case 'sound':config.muted=!config.muted;sound.volume();sound.fx('menu');save();updateButtons();break
  }
}
document.addEventListener('click',event=>{
  const btn=event.target.closest('button')
  if(btn?.dataset.act)action(btn.dataset.act)
  else if(btn?.dataset.opt){
    const key=btn.dataset.opt
    config[key]=key==='shake'?!!+btn.dataset.level:+btn.dataset.level
    for(const el of btn.parentElement.children){el.classList.toggle('on',el===btn);el.setAttribute('aria-pressed',el===btn)}
    sound.fx('menu');save()
    if(key==='quality'&&game){game.configure();if(mode==='paused')game.draw()}
  }else if(event.target===overlay&&(dialog==='guide'||dialog==='settings'))back()
})
document.addEventListener('pointerover',e=>{
  if(e.target.closest('button')&&!e.target.closest('button')?.contains(e.relatedTarget))sound.fx('hover')
})
panel.addEventListener('input',e=>{
  if(!e.target.matches('input'))return
  const val=Number(e.target.value)
  config[e.target.id]=val
  e.target.nextElementSibling.textContent=val+'%'
  if(e.target.id==='volume'&&val>0) config.muted=false
  updateButtons();sound.volume();save()
})
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return
  if(mode==='loading')return
  if(dialog||mode==='title'){
    if(e.code==='Escape'&&dialog&&!e.repeat){e.preventDefault();back();return}
    if(e.target.matches('input')&&e.code!=='Tab')return
    if(['ArrowDown','ArrowUp','Tab'].includes(e.code)){
      const list=[...(dialog?panel:$('#title')).querySelectorAll('button,input')]
      if(!dialog)list.push(...$('#utility').querySelectorAll('button:not([hidden])'))
      const idx=list.indexOf(document.activeElement),n=list.length
      list[(idx<0?0:(idx+n+((e.code==='ArrowUp'||e.shiftKey)?-1:1))%n)].focus()
      e.preventDefault();sound.fx('hover')
    }
    if(!dialog&&e.code==='Enter'&&!e.repeat&&!e.target.closest('button')){e.preventDefault();action('start')}
    return
  }
  if(mode!=='playing')return
  e.preventDefault()
  if(e.repeat)return
  if(e.code==='Escape'||e.code==='KeyP'){pause();return}
  keys.add(e.code)
  const name={Space:'jump',ShiftLeft:'dash',ShiftRight:'dash',KeyR:'reload',KeyQ:'power'}[e.code]
  if(name)pressed.add(name)
  if(e.code==='KeyF'){input.fire=true;input.tap=true}
})
window.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='KeyF')input.fire=false})
document.addEventListener('pointerlockchange',()=>{
  const was=locked
  locked=document.pointerLockElement===canvas
  if(was&&!locked&&mode==='playing'){waitLock=performance.now()+900;pause()}
  if(locked&&mode!=='playing'&&mode!=='loading')document.exitPointerLock()
})
document.addEventListener('mousemove',e=>{
  if(mode==='playing'&&locked)game.look(e.movementX,e.movementY)
})
canvas.addEventListener('contextmenu',e=>e.preventDefault())
canvas.addEventListener('pointerdown',e=>{
  if(mode!=='playing')return
  if(e.pointerType==='touch'){
    e.preventDefault()
    if(!input.touch){input.touch=true;$('#game').classList.add('touch')}
    if(drag===null)drag={id:e.pointerId,x:e.clientX,y:e.clientY}
    canvas.setPointerCapture(e.pointerId)
  }else{
    if(!locked){pointer();drag={id:e.pointerId,x:e.clientX,y:e.clientY}}
  }
})
// Pointer events cover a whole chord. Mouse events also report the second button.
canvas.addEventListener('mousedown',e=>{
  if(mode!=='playing'||e.sourceCapabilities?.firesTouchEvents)return
  if(e.button===0){input.fire=true;input.tap=true}
  if(e.button===2)input.aim=true
})
window.addEventListener('mouseup',e=>{
  if(e.button===0&&fireId===null)input.fire=false
  if(e.button===2)input.aim=false
})
function updateStick(e){
  const box=$('#stick').getBoundingClientRect(),r=box.width*.4
  let x=(e.clientX-box.left-box.width/2)/r,y=(e.clientY-box.top-box.height/2)/r
  const d=Math.max(1,Math.hypot(x,y));x/=d;y/=d
  input.axis.x=x;input.axis.y=-y
  $('#stick i').style.transform='translate('+x*r+'px,'+y*r+'px)'
}
$('#mobile').addEventListener('pointerdown',e=>{
  if(mode!=='playing')return
  const el=e.target.closest('button,#stick')
  if(!el)return
  el.setPointerCapture(e.pointerId);e.preventDefault()
  if(el.id==='stick'){stick=e.pointerId;updateStick(e);return}
  el.classList.add('active')
  if(el.dataset.touch==='shoot'){
    fireId=e.pointerId;input.fire=true;input.tap=true
    if(!drag)drag={id:e.pointerId,x:e.clientX,y:e.clientY}
  }else pressed.add(el.dataset.touch)
})
window.addEventListener('pointermove',e=>{
  if(mode!=='playing'||locked)return
  if(stick===e.pointerId)updateStick(e)
  if(drag?.id===e.pointerId){
    const scale=e.pointerType==='touch'?Math.min(2.9,1500/innerWidth):1
    game.look((e.clientX-drag.x)*scale,(e.clientY-drag.y)*scale)
    drag.x=e.clientX;drag.y=e.clientY
  }else if(e.pointerType==='mouse'&&!input.touch&&!document.pointerLockElement&&e.target===canvas){
    game.look(e.movementX,e.movementY)
  }
})
function releaseInput(e){
  if(e.pointerType==='mouse'){
    if(e.button===0)input.fire=false
    if(e.button===2)input.aim=false
  }
  if(e.pointerId===drag?.id)drag=null
  if(e.pointerId===stick){stick=null;input.axis.x=input.axis.y=0;$('#stick i').style.transform=''}
  if(e.pointerId===fireId){fireId=null;input.fire=false}
  e.target.closest?.('button')?.classList.remove('active')
}
window.addEventListener('pointerup',releaseInput)
window.addEventListener('pointercancel',releaseInput)
window.addEventListener('blur',()=>{pause();clear()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause()})
window.addEventListener('resize',()=>{
  if(game&&mode!=='title'){game.resize();if(mode!=='playing')game.draw()}
  setupWeather()
})
const weather=$('#weather'),ctx=weather.getContext('2d'),particles=[]
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let lastMenu=0
function setupWeather(){
  weather.width=innerWidth;weather.height=innerHeight
  particles.length=0
  for(let i=0;i<164;i++)particles.push([Math.random(),Math.random(),Math.random(),i<32])
}
function menuFrame(t){
  if(mode!=='title')return
  const w=weather.width,h=weather.height,dt=Math.min(.055,(t-lastMenu)*.001)
  if(dt>.025){
    lastMenu=t;ctx.clearRect(0,0,w,h)
    for(const pt of particles){
      const [x,y,s,hot]=pt
      const px=x*w,py=y*h,step=dt*(.28+s)
      if(hot){
        pt[0]=(1+x-step*.036)%1;pt[1]=(y+1-step*.063)%1
        ctx.strokeStyle='rgba(255,104,36,'+s*(.39+.3*Math.sin(x*60+t*.003))+')'
        ctx.lineWidth=Math.max(.7,s*2)
      }else{
        pt[0]=(1+x-step*.058)%1;pt[1]=(y+step*.72)%1
        ctx.strokeStyle='rgba(170,222,255,'+(.04+.11*s)+')';ctx.lineWidth=.8
      }
      ctx.beginPath();ctx.moveTo(px,py)
      ctx.lineTo(px+(hot?-5*s:-1.4),py+(hot?-2:21*s));ctx.stroke()
    }
  }
  if(!reduced)requestAnimationFrame(menuFrame)
}
setupWeather();status('title');requestAnimationFrame(menuFrame)
