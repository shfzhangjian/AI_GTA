import {arena} from './arena.js'
import {Fight} from './fight.js'
import {Motion} from './motion.js'
import {watchVideo} from './flow.js'
import {detector,skeleton} from './vision.js'

const $=id=>document.getElementById(id)
const motion=new Motion()
let scene
const video=document.querySelector('video'),preview=$('preview')
const digits=n=>String(n).padStart(6,'0')
const settings={
  read(key){try{return localStorage.getItem('iron-punch.'+key)}catch{}},
  write(key,v){try{localStorage.setItem('iron-punch.'+key,String(v))}catch{}}
}
motion.light=settings.read('light')==='true'
let flow=null,readyAt=-Infinity,announcedUntil=0,lastStrike='',practiceCounts=[0,0]
const sideName=dir=>dir===-1?'左拳':'右拳'
function toggleSensitivity(){
  motion.light=!motion.light
  settings.write('light',motion.light)
  motion.clearMoves()
  updateSensitivity()
}
function updateSensitivity(){
  for(const btn of document.querySelectorAll('[data-sensitivity]')){
    btn.textContent=motion.light?'灵敏度 · 高':'灵敏度 · 标准'
    btn.setAttribute('aria-pressed',String(motion.light))
    btn.onclick=toggleSensitivity
  }
}
let best=Number(settings.read('best'))||0
let audio,enabled=settings.read('audio')!=='false'
function speaker(){
  $('audio').setAttribute('aria-pressed',String(enabled))
  $('audio').querySelector('use').setAttribute('href',enabled?'#speaker':'#mute')
}
speaker()
function sound(freq,len=.09,type='square',to=freq,delay=0){
  if(!enabled)return
  try{
    audio??=new (window.AudioContext||window.webkitAudioContext)()
    if(audio.state==='suspended')audio.resume()
    const o=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime+delay
    o.type=type;o.frequency.setValueAtTime(freq,start);o.frequency.exponentialRampToValueAtTime(to,start+len)
    gain.gain.setValueAtTime(type==='sine'?.27:.054,start);gain.gain.exponentialRampToValueAtTime(.001,start+len)
    o.connect(gain);gain.connect(audio.destination);o.start(start);o.stop(start+len)
  }catch{}
}
$('audio').onclick=()=>{enabled=!enabled;settings.write('audio',enabled);speaker();sound(760)}
let phase='home',camera=false,stream,model,token=0,game=null,guard=false,previous=0,count=0,go=0
let guardedAt=-Infinity,lastSeen=0,steady=0,tracking=false,frameTime=-1,inferAt=0,pose,feedbackTime=0
function dialog(title,html,actions){
  $('title').textContent=title;$('copy').innerHTML=html
  $('actions').replaceChildren()
  actions.forEach(([text,action],i)=>{
    const btn=document.createElement('button')
    btn.textContent=text;btn.onclick=action
    if(!i)btn.className='primary'
    $('actions').append(btn)
  })
  $('overlay').hidden=false
  $('play').inert=$('home').inert=true
  $('panel').scrollTop=0
  $('actions').firstChild?.focus({preventScroll:true})
}
function closeDialog(){
  $('overlay').hidden=true
  $('play').inert=$('home').inert=false
}
function stopCamera(){
  token++
  preview.hidden=true
  document.body.append(preview)
  stream?.getTracks().forEach(t=>t.stop())
  stream=null;video.srcObject=null
  flow=null;pose=null;guardedAt=readyAt=-Infinity;announcedUntil=0;tracking=false;motion.reset()
}
function home(){
  stopCamera();closeDialog();phase='home';game=null;camera=false
  $('home').hidden=false;$('play').hidden=true;$('best').textContent=digits(best)
}
$('how').onclick=()=>{
  sound(520)
  dialog('玩法说明','<p><b>60 秒对决</b>　打空对手的血条即可获胜。时间到时，剩余血量比例高的一方赢。</p><p><b>出拳</b>　双拳举到脸旁，交替向前轻打，打完收回。连续命中可以加分。</p><p><b>格挡</b>　红光亮起时双手护脸。挡住后马上出拳，反击伤害更高。</p><p><b>手动试玩</b>　点左右拳，按住中间格挡。键盘用 A、D 和空格键，P 暂停。</p><div class="note">请固定好手机，留出挥拳空间，不要击打屏幕。</div>',[['知道了',home]])
}
function failure(message){
  stopCamera();phase='error'
  dialog('体感暂不可用','<p>'+message+'</p>',[['再试一次',prepare],['手动试玩',manual],['返回首页',home]])
}
function prepare(){
  stopCamera();phase='prepare';game=null;$('play').hidden=true;$('home').hidden=false;sound(480)
  dialog('准备上场','<p><b>01</b>　正对摄像头，留出挥拳空间。让头、肩、手肘和双手都入镜。</p><p><b>02</b>　双拳举到脸旁一秒自动开局。左右交替向前轻打并收回，看到红光时双拳靠拢护脸。</p><div class="note">摄像头仅用于本机动作识别，画面不会上传或保存。</div>',[['开启摄像头',()=>openCamera(false)],['先试拳 · 不计时',()=>openCamera(true)],['返回首页',home]])
}
$('cameraStart').onclick=prepare
async function openCamera(practice){
  if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia){
    failure('请用 Safari 或 Chrome 打开 HTTPS 游戏地址。电脑本机也可使用 localhost。');return
  }
  const id=++token
  phase='loading';camera=true;sound(720)
  practiceCounts=[0,0]
  const guide=practice?
    '<div id="totals"><span>左拳 <b id="testLeft">0</b></span><span>右拳 <b id="testRight">0</b></span></div><div class="note">双拳举稳半秒，再向前轻打并收回。按 S 切换灵敏度。</div>':
    '<div class="note">双拳举到脸旁一秒，自动开始倒计时</div>'
  dialog(practice?'体感试拳':'准备上场','<div id="slot"></div><div id="status" role="status">请允许使用前置摄像头</div>'+guide+'<button class="sensitivity" data-sensitivity></button>',practice?[['进入比赛',()=>{
    phase='align';steady=0;readyAt=-Infinity;motion.clearMoves()
    $('title').textContent='准备上场'
    $('totals').hidden=true
    $('copy').querySelector('.note').textContent='双拳举到脸旁一秒，自动开始倒计时'
    $('actions').firstChild.remove()
  }],['返回首页',home]]:[['取消',home]])
  if(practice)$('actions').firstChild.disabled=true
  updateSensitivity()
  try{
    const obtained=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480},frameRate:{ideal:30}},audio:false})
    if(id!==token){obtained.getTracks().forEach(t=>t.stop());return}
    stream=obtained
    stream.getVideoTracks()[0].onended=()=>{if(token===id)failure('摄像头连接已中断，请重新开启。')}
    $('slot').append(preview);preview.hidden=false
    preview.querySelector('canvas').width=1
    video.srcObject=stream
    $('status').textContent='正在加载动作识别模型…'
    await video.play()
    if(id!==token)return
    model=await detector()
    if(id!==token)return
    flow=watchVideo(video);motion.reset()
    phase=practice?'practice':'align';steady=0;frameTime=-1;inferAt=0
    $('status').textContent='请面对镜头'
  }catch(e){
    if(id!==token)return
    console.warn(e)
    failure(e.name==='NotAllowedError'?'摄像头权限未开启。请在浏览器网站设置中允许使用摄像头，再重试。':
    e.name==='NotFoundError'?'没有找到可用摄像头。请使用带前置摄像头的手机或连接摄像头。':
    e.name==='NotReadableError'?'摄像头可能被其他应用占用。关闭其他拍摄应用后再试。':
    '摄像头或姿态模型未能启动。请用新版 Safari 或 Chrome 打开完整游戏，刷新后再试。')
  }
}
function track(now){
  if(!stream||!['align','practice','count','fight'].includes(phase))return
  if(video.readyState>=2&&video.currentTime!==frameTime&&now-inferAt>=30){
    inferAt=now;frameTime=video.currentTime
    const ratio=video.videoWidth/video.videoHeight
    let points,world
    try{const result=model.detectForVideo(video,now);points=result.landmarks[0];world=result.worldLandmarks[0]}
    catch(e){console.warn(e);failure('动作识别中断，请重新开启摄像头。');return}
    pose=motion.sample(points,ratio,now,world,flow)
    if(pose.ready)readyAt=now
    if(pose.punch&&(phase==='practice'||phase==='fight')){
      lastStrike=sideName(pose.punch)
      announcedUntil=now+490
    }
    skeleton(preview.querySelector('canvas'),points,ratio,pose.guard)
    if(pose.seen)lastSeen=now
    if(pose.guard)guardedAt=now
    else if(pose.punch)guardedAt=-Infinity
    if(phase==='practice'){
      if(pose.seen)$('actions').firstChild.disabled=false
      if(pose.punch){
        const i=pose.punch<0?0:1
        label(i?'testRight':'testLeft',String(++practiceCounts[i]))
        sound(i?605:425,.12,'triangle')
      }
      const status=!pose.seen?pose.reason:
        !pose.ready?pose.reason:
        !pose.calibrated?'抱架校准中 · 保持半秒':
        pose.guard?'抱架已校准 · 格挡中':'抱架已校准 · 左右交替出拳'
      label('status',now<announcedUntil?lastStrike+' ✓':status)
      return
    }
    if(phase==='align'){
      if(now-readyAt<175){
        if(!steady)steady=now
        $('status').textContent=pose.calibrated?'抱架已校准 · 保持护脸':'已就绪 · 保持护脸'
        if(now-steady>=900)start(true)
      }else{steady=0;$('status').textContent=pose.reason}
      return
    }
    guard=now-guardedAt<165
    if(!tracking&&pose.seen){
      if(!steady)steady=now
      if(now-steady>550){tracking=true;steady=0;motion.reset();countdown(2)}
    }else if(!pose.seen)steady=0
    if(tracking&&phase==='fight'&&pose.punch){
      const before=game.hits
      game.jab(pose.punch)
      lastStrike+=game.hits>before?' · 命中':' · 被打断'
    }
  }
  if(phase!=='align'&&phase!=='practice'&&now-lastSeen>650){
    tracking=false;guard=false;steady=0
  }
}
function event(type,side,label){
  if(type==='warn'){sound(294,.18,'sawtooth',175);return}
  if(type==='end'){
    stopCamera();phase='end'
    const win=game.result==='win'
    ;(win?[523,659,784,1047]:[370,294,220]).forEach((n,i)=>sound(n,.24,'square',n,.13*i))
    return
  }
  if(type==='hit'){sound(188,.16,'sine',39);sound(440,.05,'sawtooth',52)}
  if(type==='hurt')sound(129,.27,'sawtooth',28)
  if(type==='block')sound(900,.19,'triangle',220)
  scene.burst(side,type)
  $('feedback').style.color=type==='hurt'?'#ff6875':type==='block'?'#83ffff':'#ffe944'
  $('feedback').textContent=label;feedbackTime=.52
  $('feedback').animate([{transform:'translate(-50%,0) scale(.8)'},{transform:'translate(-50%,-70%) scale(1.2)',offset:.3},{transform:'translate(-50%,-130%)',opacity:0}],{duration:520})
}
function results(){
  phase='result'
  const {score,player,enemy,result,hits,blocks,maxCombo}=game
  const record=score>best
  if(record){best=score;settings.write('best',best)}
  dialog(result==='draw'?'势均力敌':result==='win'?(enemy?'点数获胜':'K.O. 你赢了！'):(player?'惜败':'被击倒了'),
    '<div>'+(record?'刷新最高分':'本局得分')+'</div><div class="big">'+digits(score)+'</div><div>命中 '+hits+'　格挡 '+blocks+'　最高连击 '+maxCombo+'</div>',
    [['再战一局',camera?prepare:manual],['返回首页',home]])
}
function countdown(n){
  count=n;phase='count';guard=false;go=0;feedbackTime=0;sound(440)
}
function start(useCamera){
  camera=useCamera;game=new Fight(event)
  closeDialog()
  if(camera){document.body.append(preview);tracking=true;motion.clearMoves();updateSensitivity()}
  $('cameraAction').hidden=!camera
  $('home').hidden=true;$('play').hidden=false;$('controls').hidden=camera
  $('feedback').textContent=''
  countdown(camera?3:2)
}
function manual(){stopCamera();start(false)}
$('manualStart').onclick=manual
function pause(){
  if(!['count','fight'].includes(phase))return
  phase='pause';guard=false;game.block=false;steady=0
  if(stream)stream.getVideoTracks()[0].enabled=false
  dialog('比赛暂停','<div>剩余 '+Math.ceil(game.time)+' 秒　得分 '+digits(game.score)+'</div>',[
    ['继续比赛',()=>{if(stream)stream.getVideoTracks()[0].enabled=true;motion.reset();closeDialog();countdown(2)}],
    ['重新开始',camera?prepare:manual],['返回首页',home]])
}
$('pauseBtn').onclick=pause
function act(key,held){
  if(!held&&key==='guard')guard=false
  if(camera||phase!=='fight'||!held)return
  if(key==='guard')guard=true
  else game.jab(key==='left'?-1:1)
}
for(const name of ['left','right','guard']){
  const el=$(name)
  el.onpointerdown=e=>{
    if(e.button!==0)return
    el.setPointerCapture(e.pointerId);act(name,true)
  }
  el.onlostpointercapture=()=>act(name,false)
  el.onclick=e=>{if(e.detail===0)act(name,true)}
}
const keys={KeyA:'left',KeyD:'right',Space:'guard',ArrowLeft:'left',ArrowRight:'right'}
window.addEventListener('keydown',e=>{
  if(e.code==='KeyS'&&!e.repeat&&camera&&['practice','align','count','fight'].includes(phase)){toggleSensitivity();return}
  if(e.code==='Escape'||e.code==='KeyP'){
    if(e.repeat)return
    if(phase==='pause')$('actions').firstChild.click()
    else if(!game)home()
    else pause()
    return
  }
  if(keys[e.code]&&['fight','count'].includes(phase)){
    e.preventDefault()
    if(!e.repeat)act(keys[e.code],true)
  }
})
window.addEventListener('keyup',e=>{if(keys[e.code])act(keys[e.code],false)})
window.addEventListener('blur',()=>{guard=false})
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    if(['align','practice','loading'].includes(phase))home()
    else pause()
  }
})
window.addEventListener('pagehide',()=>{if(stream)home()})
function label(id,value){
  if($(id).textContent!==value)$(id).textContent=value
}
function hud(){
  label('score',digits(game.score));label('clock',String(Math.ceil(game.time)).padStart(2,'0'))
  $('clock').style.color=game.time<=10?'#ff5353':''
  $('playerHp').style.transform='scaleX('+game.player/100+')'
  $('enemyHp').style.transform='scaleX('+game.enemy/150+')'
  $('guard').classList.toggle('pressed',game.block)
  if(camera){
    const recent=phase==='fight'&&performance.now()<announcedUntil
    label('readout',recent?lastStrike:game.block?'格挡中':!tracking?'重新定位':pose?.ready?'抱架':'等待出拳')
    $('readout').classList.toggle('active',recent)
  }
  label('combo',game.combo>1?game.combo+' HIT':'')
  if(feedbackTime<=0)label('feedback','')
  let msg='',cls=''
  if(phase==='end'){msg=game.time<=0?'时间到':'K.O.';cls='count'}
  else if(camera&&!tracking)msg=pose?.reason&&!pose.seen?pose.reason:'请回到镜头前'
  else if(phase==='count'||go>0){msg=phase==='count'?String(Math.ceil(count)):'开战！';cls='count'}
  else if(camera&&performance.now()<announcedUntil&&!game.warn){msg=lastStrike}
  else if(game.block){msg='格挡中';cls='safe'}
  else if(game.warn){msg='小心！快格挡';cls='danger'}
  else if(game.counter>0)msg='反击机会！'
  label('signal',msg);$('signal').className=cls
}
function frame(now){
  requestAnimationFrame(frame)
  const dt=Math.min(.12,(now-previous)/1000)
  previous=now
  track(now)
  if(game){
    if(phase==='end'){
      game.tick(dt,false)
      if(game.endTime>1.12)results()
    }else if(!camera||tracking){
      if(phase==='count'){
        const old=Math.ceil(count)
        count-=dt
        if(count<=0){phase='fight';go=.54;motion.clearMoves();announcedUntil=0;sound(880,.27)}
        else if(Math.ceil(count)!==old)sound(440)
      }else if(phase==='fight'){
        go-=dt;game.tick(dt,guard)
      }
    }
    feedbackTime-=dt
    hud()
  }
  scene.render(now/1000,game,!game,phase==='pause'||(camera&&!tracking&&phase!=='end'&&phase!=='result'))
}
async function boot(){
  try{
    scene=arena($('stage'))
    await scene.load()
    scene.render(performance.now()/1000,null,true,false)
    $('wait').hidden=true
    home()
    requestAnimationFrame(frame)
  }catch(e){
    console.error(e)
    $('wait').textContent='3D 拳台未能加载，请使用支持 WebGL 2 的浏览器并开启硬件加速。'
  }
}
boot()
