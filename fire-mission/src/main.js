import './style.css'
import {createElement, Map as MapIcon,ChevronDown,Timer,Volume2,VolumeX,CircleHelp,Maximize,Pause,Radio,Scan,LocateFixed,Mic,Headphones,Aperture,Drone,Binoculars,History,MapPinned,Expand,ShieldCheck,EyeOff,MoveRight,Radar,Shell,ChevronsUpDown,Layers,Crosshair,Video,X,Flag,CloudFog,Telescope} from 'lucide'
import {battles,weapons,clock,sector,clamp} from './data.js'
import {Mission} from './game.js'
import {makeWorld} from './world.js'
import * as sound from './sound.js'
const icons={Map:MapIcon,ChevronDown,Timer,Volume2,VolumeX,CircleHelp,Maximize,Pause,Radio,Scan,LocateFixed,Mic,Headphones,Aperture,Drone,Binoculars,History,MapPinned,Expand,ShieldCheck,EyeOff,MoveRight,Radar,Shell,ChevronsUpDown,Layers,Crosshair,Video,X,Flag,CloudFog,Telescope}
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const text=(s,v)=>{const e=$(s);if(e.textContent!==String(v))e.textContent=v}
const click=(sel,fn)=>$(sel).addEventListener('click',fn)
function fillIcons(){all('[data-i]').forEach(i=>i.replaceWith(createElement(icons[i.dataset.i])))}
fillIcons()
$('#waves').innerHTML=Array.from({length:13},(_,i)=>'<i style="height:'+(5+Math.abs(Math.sin(i*5.1))*16)+'px;animation-delay:-'+(i*.37)+'s"></i>').join('')
const modal=$('#modal'),scene=$('#scene'),map=$('#map'),mapBox=$('#mapBox')
const mapCtx=map.getContext('2d'),dial=$('#compass canvas').getContext('2d')
let world,g,noticeTimer,active=false,frameTime=0,lastRefresh=-200,compassValue=-1,setting=6
let keys=new Set()
function note(v,ms=3000){
  clearTimeout(noticeTimer);text('#notice',v);$('#notice').hidden=false
  noticeTimer=setTimeout(()=>$('#notice').hidden=true,ms)
}
const radioCall=()=>sound.radio(g.task.call+'呼叫。'+g.task.line)
function emit(type,v){
  if(type==='call'){radioCall();note('新呼叫 · 点击电台金色目标确认落点',4800)}
  else if(type==='note')note(v)
  else if(type==='alarm'){sound.report('alarm');sound.radio(v)}
  else if(type==='end')endScreen()
  else{
    if(type==='film'){mapBox.classList.remove('big');$('#notice').hidden=true}
    if(type==='endFilm'&&g.result)endScreen()
    return world.events(type,v)
  }
}
function buildButtons(){
  const area=$('#weapons')
  area.innerHTML=''
  weapons.forEach((w,i)=>{
    if((g.battle.id<=2&&i!==1)||(g.battle.id===3&&i===2))return
    const b=document.createElement('button')
    b.className='weapon';b.dataset.gun=i
    b.title=g.battle.id<=2?'八二迫击炮':w.model+' · '+w.caliber
    const name=g.battle.id<=2?'八二迫击炮':w.name
    b.innerHTML='<img src="'+world.pics[g.vintage?3:i]+'"><label>'+name+'<b></b></label>'
    b.onclick=()=>{
      if(!g.ammo[i])return note('该武器弹药耗尽')
      g.gun=i;g.count=i===2?6:g.objective===1?3:1;world.view(0)
    }
    area.append(b)
  })
}
function start(id,challenge=false){
  closeModal();setting=id
  active=false
  $('#loading').hidden=false
  mapBox.classList.remove('big')
  $('#notice').hidden=true
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    try{
      g=new Mission(id,emit,challenge)
      world.reset(g)
      buildButtons()
      $('#contacts').replaceChildren()
      for(const u of g.units.filter(u=>u.type!=='soldier')){
        const e=document.createElement('div')
        e.className='contact '+u.side
        e.unit=u
        $('#contacts').append(e)
      }
      $('#chapter').innerHTML=g.battle.name+'<em>'+g.battle.date.slice(0,4)+'</em>'
      $('[data-cam="1"] span').textContent=g.battle.drone?'无人侦察':'战术俯瞰'
      $('[data-cam="1"] svg').replaceWith(createElement(g.battle.drone?Drone:MapIcon))
      $('#jam').hidden=!g.battle.drone
      $('#faction').textContent=g.name
      $('#priority').textContent=g.legacy?'志愿军':'紧急'
      active=true;frameTime=performance.now()
      const info=world.render(0);refresh(info)
      $('#loading').hidden=true
      radioCall()
    }catch(e){failed(e)}
  }))
}
function failed(e){
  console.error(e)
  active=false
  $('#loading').hidden=false;text('#loading span','载入失败 · '+e.message)
}
function drawCompass(h){
  if(Math.round(h)===compassValue)return
  compassValue=Math.round(h)%360
  const c=dial;c.clearRect(0,0,900,100)
  c.textAlign='center';c.font='600 25px Bahnschrift,Consolas'
  for(let i=-42;i<=42;i++){
    const x=450+i*10,deg=(compassValue+i+360)%360
    if(deg%5)continue
    c.fillStyle=deg%45?'#e2e3dc':'#f5ba65'
    c.fillRect(x-1,40,2,deg%15?8:18)
    if(deg%15===0)c.fillText(['N','NE','E','SE','S','SW','W','NW'][deg/45]??String(deg),x,28)
  }
  text('#compass strong',String(compassValue).padStart(3,'0')+'°')
}
function drawMap(h){
  const c=mapCtx
  c.drawImage(world.chart,0,0)
  const point=(x,z)=>[(x+100)*4,(z+90)*4]
  const big=mapBox.classList.contains('big'),s=big?.58:1
  const [mx,my]=point(g.bx,g.bz)
  c.save();c.translate(mx,my);c.rotate(h*Math.PI/180)
  const cone=c.createLinearGradient(0,0,0,-270)
  cone.addColorStop(0,'#ffe3a055');cone.addColorStop(1,'#ffda9200')
  c.fillStyle=cone;c.beginPath();c.moveTo(0,0);c.lineTo(-175,-285);c.lineTo(175,-285);c.fill()
  c.restore()
  for(const u of g.units){
    if(!u.hp||u.type==='soldier'||u.objective===3&&g.evacuated)continue
    const [x,y]=point(u.x,u.z)
    c.save();c.translate(x,y);c.scale(s,s)
    c.fillStyle=u.side==='blue'?'#83d8ff':'#ff795a'
    if(u.side==='blue'){
      c.beginPath();c.moveTo(0,-15);c.lineTo(14,12);c.lineTo(-14,12);c.fill()
    }else if(u.objective!==g.objective&&(g.cam===1||g.battle.drone))c.fillRect(-7,-7,14,14)
    c.restore()
  }
  c.fillStyle='#efb04e';c.fillRect(mx-13*s,my-13*s,26*s,26*s)
  const [tx,ty]=point(g.task.x,g.task.z),[ax,ay]=point(g.aim.x,g.aim.z)
  c.save();c.translate(tx,ty);c.scale(s,s);c.rotate(Math.PI/4);c.fillStyle='#fa6548';c.fillRect(-14,-14,28,28);c.strokeStyle='#ff9175';c.lineWidth=4;c.strokeRect(-21,-21,42,42);c.restore()
  c.strokeStyle='#ffe1a3';c.lineWidth=4*s
  c.beginPath();c.arc(ax,ay,g.weapon.radius*4+g.count*1.5,0,Math.PI*2);c.stroke()
  c.fillStyle='#fff5cc';c.fillRect(ax-3,ay-3,6,6)
  c.fillStyle='#f2f3ef';c.font='bold 36px Bahnschrift';c.fillText('N',744,49)
  c.beginPath();c.moveTo(755,59);c.lineTo(770,98);c.lineTo(755,87);c.lineTo(740,98);c.fill()
}
function marker(sel,x,z,h){
  const p=world.project(x,z,h),e=$(sel)
  e.hidden=!p.visible||p.y<14||p.y>78||p.x<2||p.x>98||p.x>84&&p.y<40||p.x<22&&p.y<43
  e.style.left=p.x+'%';e.style.top=p.y+'%'
}
function refresh(info){
  drawCompass(info.heading)
  const f=g.film
  $('#recon').hidden=!!f||g.cam!==1||!g.battle.drone
  if(!$('#recon').hidden)for(const e of $('#contacts').children){
    const u=e.unit,p=world.project(u.x,u.z,2.2)
    e.hidden=!u.hp||u.objective===3&&g.evacuated||!p.visible||p.y<14||p.y>76||p.x<21||p.x>84
    e.style.left=p.x+'%';e.style.top=p.y+'%'
    e.textContent=u.side==='blue'?'▲':Math.round(u.hp/u.max*100)+'%'
  }
  $('#interface').classList.toggle('filming',!!f);$('#film').hidden=!f
  if(f){
    const state=f.t<f.shots[0].start?'准备发射':f.t<f.shots[0].end?'弹道跟踪':'毁伤观察'
    text('#film b',(f.replay?'回放':'实况')+'　/　'+state)
    text('#film .flex span',f.t>=f.shots[0].end?(f.smoke?'烟幕已展开':'摧毁车辆 '+f.hit+' · 建筑 '+f.buildings):f.t.toFixed(1)+' / '+f.duration.toFixed(1)+' s')
    text('#speed',f.speed.toFixed(1)+'×')
    text('#filmPause',f.paused?'继续':'暂停')
    text('#cut',['自动运镜','炮位镜头','落点镜头'][f.cut]);text('#skip',f.replay?'退出回放':'跳过')
    $('.timeline div').style.width=f.t/f.duration*100+'%'
    $('#alert').hidden=true
    return
  }
  drawMap(info.heading)
  const task=g.task
  text('#phase',(g.challenge?'限时 '+Math.ceil(g.deadline)+' s':'支援任务')+'　'+(Math.min(g.step+1,g.battle.order.length))+' / '+g.battle.order.length)
  $('#phase').style.color=g.deadline<=10?'#ff8a6c':''
  if($('#progress').dataset.id!==setting+'-'+g.step){
    $('#progress').innerHTML=g.battle.order.map((_,i)=>'<span class="'+(g.step>i?'done':g.step===i?'current':'')+'"></span>').join('')
    $('#progress').dataset.id=setting+'-'+g.step
  }
  text('#clock span',clock(g.time));text('#call',task.call);text('#line',task.line)
  text('#target span',sector(task.x,task.z)+'　'+task.hint)
  $('#target').classList.toggle('unlocked',!g.confirmed)
  text('.mapTitle span',sector(g.aim.x,g.aim.z))
  text('#channel',g.legacy?'九兵团':'CH 0'+((g.objective??0)+1))
  text('#marker b',task.name);text('#marker span',sector(task.x,task.z))
  marker('#marker',task.x,task.z,g.cam===1?8:4)
  marker('#reticle',g.aim.x,g.aim.z,1)
  if(Math.hypot(g.aim.x-task.x,g.aim.z-task.z)<2)$('#reticle').hidden=true
  all('.weapon').forEach(b=>{
    const i=Number(b.dataset.gun)
    b.classList.toggle('selected',g.gun===i)
    b.querySelector('b').textContent=String(g.ammo[i]).padStart(2,'0')
    b.disabled=!g.ammo[i]
  })
  all('[data-cam]').forEach(b=>b.classList.toggle('selected',Number(b.dataset.cam)===g.cam))
  $('#replay').classList.toggle('inactive',!g.last)
  if($('#ammo').dataset.smoke!==String(g.smoke)){
    $('#ammo').dataset.smoke=g.smoke
    $('#ammo svg').replaceWith(createElement(g.smoke?CloudFog:Shell))
  }
  $('#ammo').classList.toggle('selected',g.smoke)
  text('#ammo span',g.smoke?'烟幕弹':'高爆弹')
  text('#burst span',g.count===1?'单发':g.count+' 发覆盖')
  text('#position',(g.battle.id<=2?'82 mm':g.weapon.model+' · '+g.weapon.caliber)+'　/　'+sector(g.aim.x,g.aim.z))
  text('#state',g.move?'转移中 '+Math.ceil(g.move)+' s':g.hidden?'已隐蔽':!g.confirmed?'待确认目标':'射击就绪')
  text('#fire strong',g.confirmed?'开 火':'确认目标')
  $('.status').classList.toggle('unlocked',!g.confirmed)
  $('#fire').disabled=!!g.move||g.hidden
  text('#safe',g.incoming?'炮火来袭':g.drone?'敌机接近':g.hidden?'隐蔽中':g.move?'转移中':g.risk>50?'警戒':'安全')
  $('#safe').style.color=g.warn?'#ff8767':g.risk>50?'var(--gold)':'var(--green)'
  text('#hide span',g.hidden?'解除':'隐蔽')
  $('#hide').classList.toggle('active',g.hidden)
  text('#jam span',g.jam?'干扰 '+Math.ceil(g.jam):g.cool?'冷却 '+Math.ceil(g.cool):'反无人机')
  $('#jam').classList.toggle('active',!!g.jam)
  for(const [id,value] of [['hp',g.hp],['risk',Math.floor(g.risk)]]){
    text('#'+id+' span',value+'%')
    $('#'+id+' .bar div').style.width=value+'%'
  }
  $('#alert').hidden=!g.warn
  text('#alert',g.incoming?'敌方炮火来袭　'+Math.ceil(g.incoming)+' s　立即转移或隐蔽':'侦察无人机接近　'+Math.ceil(g.drone)+' s　开启干扰或隐蔽')
}
function openModal(title,body,icon='Flag'){
  sound.muteLoop(true);keys.clear();mapBox.classList.remove('big')
  modal.innerHTML='<h2><i data-i="'+icon+'"></i>'+title+'<button id="cross"><i data-i="X"></i></button></h2>'+body
  fillIcons()
  if(!modal.open)modal.showModal()
  $('#cross').onclick=()=>g.result?campaign():closeModal()
}
function closeModal(){
  if(modal.open)modal.close()
  sound.muteLoop(false)
}
function campaign(){
  const html=battles.map(b=>'<button class="row '+(b.id===g.battle.id?'active':'')+'" data-level="'+b.id+'"><small>'+b.date+'</small><b>'+b.name+'</b><span>'+(b.id===2?'中国人民志愿军':b.title)+({1:'　✓',2:'　★'}[localStorage.getItem('fmDone'+b.id)]||'')+'</span></button>').join('')
  openModal('选择战役',html+'<p>关卡取材于历史战役。部队呼号、支援任务与地图为游戏创作。选择战役可查看简报。</p>','Map')
  if(g.result)$('#cross').onclick=endScreen
  all('[data-level]').forEach(b=>b.onclick=()=>brief(Number(b.dataset.level)))
}
function brief(id){
  const b=battles[id]
  openModal(b.name,'<p>'+b.date+'　 / 　'+b.place+'　 / 　'+b.order.length+' 项支援任务</p><p>'+b.intro+'</p><p>'+(id<=2?'老式迫击炮 · 地面观察哨':id===3?'榴弹炮 · 迫击炮 · 地面观察哨':'榴弹炮 · 迫击炮 · 火箭炮 · '+(b.drone?'无人机':'地面观察哨'))+'</p><label class="challenge"><input type="checkbox" id="challenge">限时挑战　每次呼叫限时 36 秒，弹药减少，暴露加快</label><div class="flex"><button id="back" class="action secondary">返回战役</button><button id="begin" class="action">进入战场</button></div>')
  click('#back',campaign);click('#begin',()=>start(id,$('#challenge').checked))
}
function pause(){
  openModal('战场暂停','<p>'+g.battle.name+'　/　'+g.name+'</p><div class="flex"><button class="action secondary" id="new">重新开始</button><button class="action secondary" id="choose">选择战役</button><button class="action" id="resume">继续游戏</button></div>','Pause')
  click('#resume',closeModal);click('#new',()=>start(setting,g.challenge));click('#choose',campaign)
}
function help(){
  openModal('操作指南','<p>首次呼叫已预选目标和弹种。后续呼叫请确认目标，按需更换弹种和发射模式。完成全部呼叫即可过关。</p><p>拖动场景旋转镜头，滚轮缩放。按 1 / 2 / 3 切换视角。点击战术地图或俯瞰画面可修改落点，点击电台金色目标可重新锁定。M 展开地图。</p><p>点击武器、弹种和发射模式切换配置。空格确认或开火。高爆弹打击装甲，烟幕弹掩护撤离。R 回放上次齐射，可减速观察毁伤。</p><p>敌方侦察时可隐蔽或开启干扰。收到炮击警报后及时转移。隐蔽会减轻损伤，需解除后才能开火。转移用时 5 秒。</p><p>按住 V 录入本地通话，松开结束，耳机键回听。仅保留最近一次，关闭页面即清除。扬声器键重听中文呼叫，需系统支持中文语音。</p><button class="action" id="ok">返回战场</button>','CircleHelp')
  click('#ok',closeModal)
}
function endScreen(){
  const {success,reason}=g.result
  openModal(success?'支援任务完成':reason,'<p>'+g.battle.name+'　 / 　'+g.name+'</p><p>完成呼叫　'+g.step+' / '+g.battle.order.length+'　　 发射弹药　'+g.spent+' 发</p><p>摧毁车辆　'+g.kills+'　　 阵地耐久　'+g.hp+'%</p><div class="flex"><button class="action secondary" id="again">重新开始</button>'+(g.last?'<button class="action secondary" id="last">最后一击回放</button>':'')+'<button class="action" id="choose">选择战役</button></div>')
  click('#choose',campaign);click('#again',()=>start(setting,g.challenge))
  if(g.last)click('#last',()=>{closeModal();g.replay()})
}
function mic(){
  sound.beginMic((msg,recording)=>{
    $('#mic').classList.toggle('active',recording)
    note(msg,recording?12000:2400)
  })
}
function bind(){
  const beginAudio=()=>{sound.unlock().catch(console.error)}
  window.addEventListener('pointerdown',beginAudio)
  window.addEventListener('keydown',beginAudio)
  window.addEventListener('pointerdown',e=>{
    if(!e.target.closest('#volumePanel,#audio'))$('#volumePanel').hidden=true
    if(e.target.closest('button'))sound.report('ui')
  })
  click('#campaign',campaign);click('#pause',pause);click('#help',help)
  click('#repeat',radioCall)
  click('#target',()=>{g.lock();world.view(1);note('已锁定 · '+g.task.name)})
  click('#recording',async()=>{if(!await sound.listen())note('按住 V 录制一条本地通话')})
  $('#mic').onpointerdown=e=>{e.preventDefault();$('#mic').setPointerCapture(e.pointerId);mic()}
  $('#mic').onpointerup=$('#mic').onpointercancel=sound.endMic
  click('#expand',()=>mapBox.classList.toggle('big'))
  click('#map',e=>{
    const rect=map.getBoundingClientRect()
    g.setAim((e.clientX-rect.left)/rect.width*200-100,(e.clientY-rect.top)/rect.height*180-90)
    mapBox.classList.remove('big')
    world.view(1);note('已调整落点 · '+sector(g.aim.x,g.aim.z),1200)
  })
  click('#full',async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{note('当前窗口不支持全屏')}})
  click('#audio',()=>$('#volumePanel').hidden=!$('#volumePanel').hidden)
  const volume=()=>{
    const n=Number($('#vol').value)
    sound.setVolume(n/100);text('#volumePanel span',n+'%')
    $('#audio svg').replaceWith(createElement(n?Volume2:VolumeX))
  }
  $('#vol').value=Math.round(sound.level()*100);$('#vol').oninput=volume;volume()
  for(const id of ['hide','move','jam'])click('#'+id,()=>g.defend(id))
  all('[data-cam]').forEach(b=>b.onclick=()=>world.view(Number(b.dataset.cam)))
  click('#replay',()=>g.replay())
  click('#fire',()=>g.confirmed?g.shoot():$('#target').click())
  click('#ammo',()=>g.smoke=!g.smoke)
  click('#burst',()=>g.count=({1:3,3:6,6:1})[g.count])
  click('#skip',()=>g.filmStep(0,true))
  click('#filmPause',()=>g.film.paused=!g.film.paused)
  click('#speed',()=>{const f=g.film;f.speed=f.speed===1?.5:f.speed===.5?2:1})
  click('#cut',()=>g.film.cut=(g.film.cut+1)%3)
  modal.oncancel=e=>{e.preventDefault();if(g.result)endScreen();else closeModal()}
  window.onblur=()=>{keys.clear();sound.endMic()}
  window.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='KeyV')sound.endMic()})
  window.addEventListener('keydown',e=>{
    if(modal.open||!active)return
    if(e.code==='Space'||e.code==='Escape')e.preventDefault()
    if(e.repeat||keys.has(e.code))return
    keys.add(e.code)
    if(g.film){
      if(e.code==='Escape')g.filmStep(0,true)
      else if(e.code==='Space')g.film.paused=!g.film.paused
      return
    }
    if(/^Digit[123]$/.test(e.code))world.view(Number(e.key)-1)
    if(e.code==='Escape'){
      if(mapBox.classList.contains('big'))mapBox.classList.remove('big')
      else pause()
    }
    if(e.code==='KeyV')mic()
    if(e.code==='KeyH')help()
    if(e.code==='KeyM')mapBox.classList.toggle('big')
    if(e.code==='KeyR')g.replay()
    if(e.code==='Space')$('#fire').click()
  })
  let down
  scene.onpointerdown=e=>{
    if(g.film)return
    if(mapBox.classList.contains('big')){mapBox.classList.remove('big');return}
    down={x:e.clientX,y:e.clientY,drag:0}
    scene.setPointerCapture(e.pointerId)
  }
  scene.onpointermove=e=>{
    if(!down)return
    const dx=e.clientX-down.x,dy=e.clientY-down.y
    down.drag+=Math.abs(dx)+Math.abs(dy)
    world.drag(dx,dy);down.x=e.clientX;down.y=e.clientY
  }
  scene.onpointerup=e=>{
    if(down?.drag<5){
      const hit=world.groundHit(e.clientX,e.clientY)
      if(hit)g.setAim(hit.x,hit.z)
    }
    down=null
  }
  scene.onpointercancel=()=>down=null
  scene.onwheel=e=>{if(!g.film)world.zoomBy(e.deltaY)}
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&active&&!modal.open&&!g.result)pause()})
}
function frame(now){
  const dt=clamp((now-frameTime)/1000,0,.12)
  frameTime=now
  if(active&&!modal.open){
    g.tick(dt)
    const info=world.render(dt)
    if(now-lastRefresh>55){refresh(info);lastRefresh=now}
  }
  requestAnimationFrame(frame)
}
async function boot(){
  if(import.meta.env.MODE==='production' && location.hostname==='127.0.0.1')setInterval(()=>fetch('./pulse',{cache:'no-store'}).catch(()=>{}),30000)
  world=await makeWorld(scene)
  bind()
  if(import.meta.env.DEV)window.inspectGame=()=>({g,world})
  start(location.hash==='#chosin'?2:6);requestAnimationFrame(frame)
}
boot().catch(failed)
