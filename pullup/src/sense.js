// Optional on-device feedback. Only summary numbers are retained on this device.
let detector=null,activeSensor=null,opening=false,sensorSummary='',prepareToken=0
const lim=(x,a=0,b=1)=>Math.max(a,Math.min(x,b))
const modeNames=['手动','相机 AR','口袋']
const canPhone=()=>!!window.PullUpNative
function modes(){
 return '<div class="modes">'+modeNames.map((m,i)=>button('sense-'+i,m,m,(state.mode||0)===i?'chosen':'')).join('')+'</div><div id="how">'+sensorHint()+'</div>'
}
function sensorHint(){
 const hint=[
 '跟随示范和口令，自行确认动作。无需摄像头。',
 '正对手机，固定机位，双手到髋部完整入镜。画面只在本机分析，不录像。按肘部屈伸、左右一致性和躯干偏移估分，无法确认下巴过杠。识别不清不计分。',
 '第 4–6 关可用。开练前把手机放进贴身、有拉链的口袋，保持亮屏。准备倒计时时静止 3 秒。只估算起落节奏，不测高度和姿势。走动、下蹲可能误计。'
 ][state.mode||0]
 return '<p class="hint">'+hint+'</p>'+(state.mode&&!isSecureContext?'<div class="notice">此 HTTP 页面无法申请设备权限，请使用安卓安装包或受信任的 HTTPS 页面。</div><a href="./PullUp.apk" download>下载安卓安装包</a>':'')
}
function sensorMenu(){
 modal('体感训练',modes()+'<p>进入训练后才会启用设备。得分仅供参考，不参与排名或自动解锁。请在教练指导下训练，识别失败也不用补做。</p>'+mainBtn('close','保存选择','check'))
}
function modeSet(i){
 if(opening||![0,1,2].includes(i))return
 state.mode=i;save(false)
 document.querySelectorAll('.modes button').forEach((b,k)=>b.classList.toggle('chosen',i===k))
 $('#how').innerHTML=sensorHint()
}
function feedback(success){
 if(!ac||!state.fx)return
 ;(success?[659,988]:[440,523]).forEach((f,i)=>tone(ac.currentTime+i*.108,f,.235,.155,'sine',null,master))
}
function summary(s){
 return !s?'':s.kind===1?(s.values.length?'姿势参考 '+Math.round(s.values.reduce((x,y)=>x+y,0)/s.values.length)+' 分 · 有效采样 '+s.values.length+' 次':'未捕捉到清晰动作'):'检测到 '+s.count+' 次起落 · 仅作节奏参考'
}
function stopSensor(){
 prepareToken++
 let s=activeSensor
 if(!s)return
 activeSensor=null
 sensorSummary=summary(s)
 s.stream?.getTracks().forEach(t=>t.stop())
 if(s.video)s.video.srcObject=null
 window.removeEventListener('devicemotion',motion)
 if(canPhone()&&s.kind===2)PullUpNative.watch(false)
 cancelAnimationFrame(s.frame)
}
function mkSensor(kind){
 return {kind,empty:true,values:[],count:0,line:[],message:'准备识别',lastFrame:0,valid:0,buffer:[],tick:-1}
}
async function startSession(warm){
 if(opening||!$('#confirmed')?.checked||recovering())return
 sound()
 sensorSummary=''
 let kind=state.mode||0
 if(!kind){begin(warm);return}
 if(kind===2&&sel<3){$('#how').innerHTML='<p class="notice">本关身体起伏较小。请选择相机 AR 或手动模式，口袋计次从第 4 关开始。</p>';$('#how').scrollIntoView({block:'center'});return}
 opening=true
 const token=++prepareToken,s=mkSensor(kind)
 const status=msg=>{if(token===prepareToken&&$('#how')){$('#how').innerHTML='<p class="notice">'+msg+'</p>';$('#how').scrollIntoView({block:'nearest'})}}
 try{
  if(!isSecureContext)throw Error('此链接不支持相机或运动权限。请在安卓安装包内训练，或切回手动模式。')
  status('正在准备设备，请允许所选权限…')
  if(kind===1){
   if(!navigator.mediaDevices?.getUserMedia)throw Error('此设备不支持相机。')
   s.stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:640},height:{ideal:480}}})
   if(token!==prepareToken||!pop.open)return
   s.video=document.createElement('video');s.video.muted=true;s.video.playsInline=true;s.video.srcObject=s.stream
   await s.video.play()
   if(!detector){
    status('正在加载本地姿势模型…')
    const vision=await import('./ar/vision.js')
    const files=await vision.FilesetResolver.forVisionTasks(new URL('./ar/wasm',location.href).href)
    detector=await vision.PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:new URL('./ar/pose.task',location.href).href,delegate:'CPU'},runningMode:'IMAGE',numPoses:1,minPoseDetectionConfidence:.55,minTrackingConfidence:.55})
   }
  }else if(canPhone()){
   if(!PullUpNative.watch(true))throw Error('手机没有可用加速度计，请选手动模式。')
  }else{
   if(!window.DeviceMotionEvent)throw Error('设备不支持运动传感器。')
   if(typeof DeviceMotionEvent.requestPermission==='function'&&await DeviceMotionEvent.requestPermission()!=='granted')throw Error('未授权运动传感器。')
   window.addEventListener('devicemotion',motion)
  }
  if(token!==prepareToken||!pop.open||document.hidden||!$('#confirmed')?.checked)return
  activeSensor=s
  begin(warm)
  if(!run)stopSensor()
  else if(kind===1){s.stream.getVideoTracks()[0].onended=()=>{if(activeSensor===s)pauseRun()};cameraLoop()}
 }catch(e){
  console.warn(e)
  status(e.name==='NotAllowedError'?'未获权限，请在系统设置中允许，或切换手动。':e.name==='Error'&&e.message.length<40?e.message:'设备或模型未就绪，请检查权限、光线和安装包，或选择手动。')
 }finally{
  if(activeSensor!==s){
   s.stream?.getTracks().forEach(t=>t.stop())
   if(kind===2){window.removeEventListener('devicemotion',motion);if(canPhone())PullUpNative.watch(false)}
  }
  opening=false
 }
}
function sensorPanel(){
 let s=activeSensor
 if(!s)return ''
 return `<div class="senseview ${s.kind===2?'pocket':''}">
 <div class="live"><canvas width="640" height="480" id="overlay"></canvas><b>${s.kind===1?'AR · 姿势参考':'口袋 · 节奏估算'}</b><strong id="scoreNow">—</strong></div>
 <div id="helpNow">正在准备</div></div>`
}
function paintStatus(s){
 if(!$('#helpNow'))return
 $('#scoreNow').textContent=s.kind===2?s.count+' 次':s.score==null?'—':s.score+' 分'
 $('#helpNow').textContent=s.message
}
function resetRep(s,key){
 s.key=key;s.phase=0;s.buffer=[];s.valid=0;s.base=null;s.lastMotion=0;s.peaks=[];s.peak=0;s.until=0;s.filt=0;s.score=null
}
function capturePhase(s,c){
 const key=c.rep?c.round+'-'+c.rep:''
 if(key!==s.key)resetRep(s,key)
 s.go=!!c.rep
 s.cue=c
 if(s.kind===2&&!s.go){s.message=s.g?'已校准 · 等待动作':'请放稳手机，保持静止';paintStatus(s)}
}
function jointAngle(a,b,c){
 const ax=a.x-b.x,ay=a.y-b.y,bx=c.x-b.x,by=c.y-b.y
 return Math.acos(lim((ax*bx+ay*by)/(Math.hypot(ax,ay)*Math.hypot(bx,by)||1),-1,1))*180/Math.PI
}
function assess(s,l,t){
 const ids=[11,12,13,14,15,16,23,24]
 if(s.go&&s.phase===3){s.message='已记录本次 · 放松呼吸';return !!l}
 if(!l||!ids.every(i=>l[i]&&l[i].visibility>=.55&&l[i].x>.015&&l[i].x<.985&&l[i].y>.012&&l[i].y<.988)){
  s.message='请让双手、双肩和髋部入镜'
  if(t-s.valid>650&&s.phase!==3) {s.score=null;s.buffer=[];s.phase=0;s.base=null}
  return false
 }
 const [a,b,c,d,e,f,g,h]=ids.map(i=>({x:l[i].x*s.aspect,y:l[i].y}))
 const torso=((g.y+h.y)-(a.y+b.y))/2
 if(torso<.105||Math.abs(a.x-b.x)<.28*torso){s.message='请正对手机，稍微靠近镜头';if(t-s.valid>650){s.score=null;s.phase=0;s.base=null;s.buffer=[]}return false}
 s.valid=t
 const left=jointAngle(a,c,e),right=jointAngle(b,d,f),avg=(left+right)/2
 const level=Math.abs(a.y-b.y)/torso,lean=Math.abs(a.x+b.x-g.x-h.x)/2/torso
 const rise=(a.y+b.y-e.y-f.y)/2/torso
 const quality=100-30*lim(Math.abs(left-right)/40)-25*lim(level/.24)-25*lim(lean/.32)
 if(!s.go){s.message='已识别 · 听口令，按自己的节奏练';return true}
 if(s.phase===3){s.message='本次已采样 · 放松呼吸';return true}
 if(!s.phase){
  if(avg<143||rise<.48){s.message='等待双臂举高伸直';return true}
  s.phase=1;s.base=rise;s.began=t
 }
 const hold=sel===1||sel===2
 const target=sel===0?125:sel===3?135:108
 const match=hold?lim((avg-120)/45):s.phase===1?lim((170-avg)/(170-target)):lim((avg-target)/(155-target))
 s.score=Math.round(lim(quality-20*(1-match),0,100))
 s.buffer.push(s.score)
 s.message=level>.17?'注意两肩高度':Math.abs(left-right)>25?'留意双侧手肘':lean>.2?'尽量保持躯干居中':hold?'保持直臂 · 自然呼吸':s.phase===1?'观察屈肘过程':'慢慢回到起点'
 if(!hold&&s.phase===1&&avg<target&&s.base-rise>(sel===0?.12:.16)&&t-s.began>350){s.phase=2;s.top=t}
 if((hold&&t-s.began>1550&&avg>145&&rise>.45)||(!hold&&s.phase===2&&avg>143&&rise>s.base-.25&&t-s.top>350)){
  if(s.buffer.length>=5){
   s.score=Math.round(s.buffer.reduce((x,y)=>x+y,0)/s.buffer.length)
   s.values.push(s.score);s.phase=3;s.recorded=true;feedback(s.score>=75)
  }
 }
 return true
}
function overlay(s,image,marks,t){
 const canvas=$('#overlay');if(!canvas)return
 let w=image.videoWidth||image.width,h=image.videoHeight||image.height
 if(w===0||h===0)return
 s.aspect=w/h
 canvas.width=640;canvas.height=Math.round(640/s.aspect)
 const ctx=canvas.getContext('2d'),H=canvas.height
 ctx.save();ctx.translate(640,0);ctx.scale(-1,1);ctx.drawImage(image,0,0,640,H)
 const ok=assess(s,marks,t)
 if(ok){
  ctx.lineWidth=5;ctx.lineCap='round';ctx.strokeStyle='#cbff29';ctx.shadowBlur=5;ctx.shadowColor='#051b53'
  for(let [i,j] of [[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24]]){
   let a=marks[i],b=marks[j];ctx.beginPath();ctx.moveTo(a.x*640,a.y*H);ctx.lineTo(b.x*640,b.y*H);ctx.stroke()
  }
  for(let i of [11,12,13,14,15,16,23,24]){
   ctx.beginPath();ctx.arc(marks[i].x*640,marks[i].y*H,8,0,Math.PI*2);ctx.fillStyle='white';ctx.fill();ctx.strokeStyle='#1453ff';ctx.lineWidth=4;ctx.stroke()
  }
 }
 ctx.restore();paintStatus(s)
}
function cameraLoop(t=performance.now()){
 const s=activeSensor
 if(!s||s.kind!==1||!run||run.paused)return
 if(t-s.lastFrame>=85&&s.video.readyState>=2){
  s.lastFrame=t
  try{const m=detector.detect(s.video);overlay(s,s.video,m.landmarks[0],t)}
  catch{pauseRun();return}
 }
 s.frame=requestAnimationFrame(cameraLoop)
}
function motion(e){
 let a=e.accelerationIncludingGravity
 if(a&&[a.x,a.y,a.z].every(Number.isFinite))phoneGravity(a.x,a.y,a.z)
}
function phoneGravity(x,y,z){
 const s=activeSensor
 if(!s||s.kind!==2||!run||run.paused)return
 motionSample(s,Math.hypot(x,y,z),performance.now())
}
function motionSample(s,g,t){
 if(!Number.isFinite(g))return
 let gap=t-(s.lastEvent||t)
 s.lastEvent=t
 if(gap>450){s.peaks=[];s.cal=[];s.g=null}
 if(!s.go||!s.g){
  s.cal=s.cal||[];s.cal.push([t,g]);s.cal=s.cal.filter(a=>t-a[0]<2400)
  let v=s.cal.map(k=>k[1]),avg=v.reduce((a,b)=>a+b)/v.length
  if(v.length>=12&&t-s.cal[0][0]>1450&&avg>8.8&&avg<10.8&&Math.max(...v)-Math.min(...v)<.43)s.g=avg
  s.message=s.g?'已校准 · 等待动作':'请放稳手机，保持静止'
 }
 s.filt=(s.filt||0)+lim(gap/140,.045,1)*(g-(s.g||9.81)-(s.filt||0))
 let a=s.filt
 s.line.push(a);if(s.line.length>144)s.line.shift()
 if(s.go&&s.g){
  s.message=s.phase===3?'已检测到一次起落':s.peaks.length?'正在检测起落节奏':'等待身体上移'
  if(Math.abs(g-s.g)>3.8||gap>300){s.peaks=[];s.until=t+650;s.message='动作干扰 · 已忽略'}
  if(t>s.until&&s.phase!==3){
   if(s.peaks.length&&t-s.peaks[0]>6800)s.peaks=[]
   const sign=s.peaks.length===1?-1:1
   if(sign*a>.16){
    if(!s.peak)s.peak=t
    if(t-s.peak>=70&&(!s.peaks.length||t-s.peaks.at(-1)>420)){
     s.peaks.push(t);s.peak=0
     if(s.peaks.length===3){
      if(t-s.peaks[0]>=1550){s.count++;s.phase=3;feedback(true)}
      s.peaks=[]
     }
    }
   }else s.peak=0
  }
 }
 let c=$('#overlay')
 if(c){
  c.height=340
  const ctx=c.getContext('2d')
  ctx.strokeStyle='#ffffff28';ctx.lineWidth=2
  for(let j=0;j<6;j++){ctx.beginPath();ctx.moveTo(0,50+j*55);ctx.lineTo(640,50+j*55);ctx.stroke()}
  ctx.strokeStyle='#caff29';ctx.lineWidth=6;ctx.beginPath()
  s.line.forEach((a,i)=>ctx.lineTo(640-(s.line.length-i)*4.45,192-110*lim(a,-1,1)))
  ctx.stroke()
 }
 paintStatus(s)
}

function localFeedback(t){return String(state.feedback?.[t]||'').replace(/[<>&]/g,'')}
function rememberFeedback(){
 if(sensorSummary){state.feedback||={};state.feedback[state.records.at(-1).time]=sensorSummary}
}
let replyId=0
function nativeSync(_,options){
 return new Promise((resolve,reject)=>{
  const id=++replyId
  window.nativeReply=(n,text)=>{
   if(id!==n)return
   try{const obj=JSON.parse(text);resolve({ok:true,json:()=>obj})}catch{reject(Error('offline'))}
  }
  options.signal.addEventListener('abort',()=>reject(Error('timeout')),{once:true})
  PullUpNative.sync(id,options.body)
 })
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&opening&&!canPhone())prepareToken++})
