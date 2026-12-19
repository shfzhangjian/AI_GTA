let run=null,raf,awake
function recovering(){
 if(!state.records.length)return false
 let next=new Date(state.records.at(-1).time)
 next.setHours(0,0,0,0);next.setDate(next.getDate()+2)
 return Date.now()<next.getTime()?next:false
}
function recovery(){
 const next=recovering()
 if(!next){closePop();render('home');return}
 modal('今天让肌肉休息','<p>下次最早在 '+(next.getMonth()+1)+' 月 '+next.getDate()+' 日，恢复好再练。如果仍疼痛，告诉家长并咨询医生。</p><p>可以看看下一关的动作，或坐着玩一局节奏挑战。</p>'+mainBtn('game','去玩音游','game')+button('guide','动作预习','动作预习','secondary'))
}
function safety(){
 modal('训练须知',`<p>请熟悉青少年训练的教练或体育老师现场指导。先检查固定单杠和防滑地面，别踩椅子、别跳起抓杠。握不稳、动作开始变形就停。</p>
 <p>先轻松活动 5–10 分钟，结束后走动和轻柔拉伸 10–15 分钟。保持呼吸，别憋气。两次力量练习之间至少休息一整天。</p>
 <p>疼痛、头晕或不适时，立即安全落地并告诉大人。有伤病或运动限制，先问医生。</p>
 <p>本游戏的组数和节奏是入门示例，教练可根据实际情况减量。3D 动作为建模示范，不能替代教练现场纠正。</p>
 <a href="https://www.mayoclinic.org/healthy-lifestyle/tween-and-teen-health/in-depth/strength-training/art-20047758" target="_blank" rel="noopener">Mayo Clinic · 青少年力量训练</a>
 <a href="https://www.healthychildren.org/English/healthy-living/sports/Pages/Strength-Training.aspx" target="_blank" rel="noopener">美国儿科学会 · 力量训练安全</a>`)
}
function guide(i){
 let a=levels[i],locked=i>state.done
 modal(a[0],`<div class="demo" data-level="${i}"><div class="model">${athlete(i)}</div><span id="caption"></span></div>
 <div class="tools"><small>拖动旋转</small><button data-do="turn">转 90°</button><button data-do="slow">慢放</button><button data-do="hold">暂停</button></div>
 <div class="row">${tag('STAGE '+pad(i+1))}${a[1]} · ${a[3]} 组 × ${a[2]} 次</div>
 <ol>${a.slice(4,7).map(s=>'<li>'+s+'</li>').join('')}</ol>
 <p class="notice">${icon('shield',20)}${locked?'预习关卡，先稳定完成前一关。':'达标目标 · '+a[7]}</p>
 ${locked?mainBtn('level-'+state.done,'查看当前关卡','back'):recovering()?mainBtn('recover','今天先休息','shield'):mainBtn('ready-'+i,'准备训练')}`)
}
function ready(i){
 if(recovering())return recovery()
 if(i>state.done)return
 sel=i
 modal('开始前，先确认',`<p>请教练或体育老师在场指导。把手机放在安全位置，开好音量，练习时听口令，不用盯屏幕。</p>
 <p>${i?'使用牢固的单杠，地面干燥防滑。不要踩椅子，也不要跳起抓杠。':'本关不用单杠，站在空旷、防滑的平地上。'}${i===5?'只在教练同意后尝试一次，不要硬拉。':''}</p>
 <p class="notice">${icon('shield',20)}觉得吃力就减量。疼痛、头晕立即停，安全落地后告诉大人。</p>
 ${modes()}<label class="row confirm"><input id="confirmed" type="checkbox" onchange="document.querySelectorAll('.start').forEach(b=>b.disabled=!this.checked)">有教练指导，场地安全，身体没有不适</label>
 <button class="primary start" data-do="warm" disabled>开始 5 分钟热身</button>
 <button class="secondary start" data-do="skip" disabled>已热身 5–10 分钟，直接练习</button>
 ${button('test','试听口令',icon('volume',17)+'试听口令','link')}`)
}
function plan(n,warm){
 let a=levels[n],list=[]
 let add=(s,title,detail,voice=title,p0=0,p1=0,round=0,rep=0)=>list.push({s,title,detail,voice,p0,p1,round,rep})
 if(warm){
  add(120,'轻松踏步','原地走，放松肩膀，自然摆臂。','先原地轻松走两分钟，自然摆臂')
  add(120,'加快脚步','轻快地走，保持可以说话的速度。','稍微加快脚步，保持呼吸顺畅')
  add(60,'放松摆臂','继续走，双臂自然前后摆动。','最后一分钟，继续走，放松摆臂')
 }
 for(let r=1;r<=a[3];r++){
  if(r>1)add(90,'组间休息','松手，走一走。还没休息好就暂停。','站稳松手，休息九十秒')
  add(10,'准备第 '+r+' 组',a[4],(n?'站到杠前，':'放松肩膀，')+'准备第'+r+'组。按自己的速度来',0,0,r)
  for(let j=1;j<=a[2];j++){
   const details=n===1?'双脚踩实，多用腿支撑，保持呼吸。':a[5]
   add(n===1?5:3,a[8],details,a[8],0,1,r,j)
   add(n===4?4:3,a[9],a[6],a[9],1,0,r,j)
   if(n>0&&j<a[2])add(8,'站稳放松','让双脚承重，松手休息，准备下一次。','站稳，松手休息',0,0,r)
  }
 }
 return list
}
async function wake(){
 if(canPhone())PullUpNative.screen(true)
 try{awake=await navigator.wakeLock.request('screen');if(!run||run.paused)awake.release()}catch{}
}
function begin(warm){
 if(!$('#confirmed')?.checked||recovering())return
 closePop();sound();quiet()
 run={list:plan(sel,warm),idx:0,started:performance.now(),paused:false,last:-1,beep:0,hadMusic:music}
 if(state.auto&&!music)playMusic()
 if(!state.auto&&music)stopMusic()
 view='training';wake()
 app.innerHTML=`<main class="work"><div class="section">${button('end','提前结束',icon('close')+'结束','link')}${tag('STAGE '+pad(sel+1)+' · '+levels[sel][0])}<button data-do="music" id="soundbtn" aria-label="播放或暂停音乐">${icon(music?'pause':'music')}</button></div>
 <div class="track"><div></div></div><div class="panel coach"><b id="round"></b><h1 id="move"></h1><div class="timer"></div>
 ${activeSensor?sensorPanel():'<div id="figure">'+athlete(sel)+'</div>'}<p id="cue"></p></div>
 <p>先站稳再碰手机 · 不适立即停止</p>
 ${mainBtn('pause','暂停训练','pause')}</main>`
 window.scrollTo(0,0);frame()
}
function frame(){
 if(!run||run.paused)return
 let now=performance.now(),t=(now-run.started)/1000,r=run,c=r.list[r.idx]
 if(t>=c.s){
  r.started=now;t=0;r.idx++;c=r.list[r.idx]
  if(!c){finish();return}
 }
 let left=Math.ceil(c.s-t)
 if(r.last!==r.idx){
  r.last=r.idx;r.beep=0
  $('#round').textContent=c.rep?'第 '+c.round+' 组 · 第 '+c.rep+' / '+levels[sel][2]+' 次':c.round?'训练准备':c.s===90?'恢复':'热身'
  $('#move').textContent=c.title;$('#cue').textContent=c.detail
  if(activeSensor)capturePhase(activeSensor,c)
  else $('#figure').innerHTML=c.rep?athlete(sel):icon(c.round?'sets':c.s===90?'time':'bolt',80)
  say(c.voice);ding()
 }
 if(c.s>=8&&left<=3&&left!==r.beep){ding();r.beep=left}
 if(c.s===8&&left===4&&r.beep===0){say('重新握稳');r.beep=4}
 if(c.round&&c.s===10&&left===5&&r.beep===0){
  say(['双臂举高，肋骨别前顶','双脚站稳，准备握杠','脚踩实，保持直臂','脚踩实，先稳住肩','脚踩实，肩膀远离耳朵','只试一次，不要硬拉'][sel])
  r.beep=5
 }
 $('.timer').textContent=pad(Math.floor(left/60))+':'+pad(left%60)
 $('.track div').style.width=100*(r.idx+t/c.s)/r.list.length+'%'
 if(!activeSensor&&c.rep){let p=c.p0+(c.p1-c.p0)*(.5-.5*Math.cos(Math.PI*Math.min(1,t/(sel===1&&c.p1===1?1.5:c.s))))
 if($('#figure canvas')||coach.attach($('#figure'),sel))coach.show(sel,p)
 else pose($('#figure svg'),sel,p)
 }
 raf=requestAnimationFrame(frame)
}
function pauseRun(){
 if(canPhone())PullUpNative.screen(false)
 if(!run||run.paused)return
 if(activeSensor){
  stopSensor()
  const card=$('.senseview');if(card)card.outerHTML='<div id="figure"></div>'
 }
 run.paused=true;run.offset=performance.now()-run.started;run.wasPlaying=music
 cancelAnimationFrame(raf);quiet();stopMusic();awake?.release()
 if(sel===5&&run.list[run.idx].rep){trainingAction('end');return}
 modal('已暂停','<p>双脚站稳，放松休息。恢复后从这次动作的起点继续。暂停会关闭体感，余下部分只跟示范练。</p>'+mainBtn('resume','继续训练')+button('end','结束本次训练','结束本次训练','secondary'))
 pop.oncancel=e=>e.preventDefault()
 pop.onclick=null
 pop.querySelector('.modalhead button').dataset.do='resume'
 pop.querySelector('.modalhead button').ariaLabel='继续训练'
}
function resumeRun(){
 let r=run
 if(!r?.paused)return
 if(sel===5&&r.list[r.idx].rep){trainingAction("end");return}
 closePop();let c=r.list[r.idx]
 if(c.rep){
  if(c.p0===1)r.idx--
  r.list.splice(r.idx,0,{s:8,title:'重新准备',detail:levels[sel][4],voice:'站稳，准备重新开始这一次',round:c.round})
 }
 r.started=performance.now()-(c.rep?0:r.offset);r.last=-1;r.paused=false
 if(r.wasPlaying)playMusic()
 wake();frame()
}
function release(){
 if(canPhone())PullUpNative.screen(false)
 stopSensor()
 cancelAnimationFrame(raf);awake?.release();quiet()
 if(!run.hadMusic)stopMusic()
 run=null;closePop()
 pop.oncancel=e=>{e.preventDefault();closePop()}
 pop.onclick=e=>{if(e.target===pop&&e.clientY<pop.getBoundingClientRect().top)closePop()}
}
const cool='轻松走一走，配合轻柔拉伸，放松 10–15 分钟。'
function finish(){
 release();ding(true);say('练习结束，站稳放松。请和教练一起确认动作')
 view='review'
 app.innerHTML=`<main class="review panel">${tag('STAGE '+pad(sel+1))}<h2>这一关，感觉如何？</h2>
 ${sensorSummary?'<p class="notice">'+sensorSummary+'</p>':''}<p>请和教练一起确认。计时结束不会自动通关。</p>
 <div class="notice">${icon('check')}${levels[sel][7]}，全部完成且没有不适。</div>
 ${mainBtn('pass',sel===5?'我完成了第一个！':'动作稳定，确认通过','check')}
 <button class="secondary" data-do="retry">还有难度，下次再练</button>
 <button class="secondary" data-do="hurt">不舒服，停止练习</button></main>`
 window.scrollTo(0,0)
}
function record(ok,hurts=false){
 if(view!=='review'||recovering())return
 let n=sel,advance=ok&&n===state.done
 if(advance)state.done++
 state.records.push({n,time:Date.now(),ok});rememberFeedback();save();sel=Math.min(5,state.done)
 if(ok)ding(true)
 render('home')
 modal(hurts?'先照顾好身体':advance?(n===5?'破零成功！':'已解锁 · '+levels[sel][0]):'本次练习已记录','<p>'+(hurts?'停止运动，告诉家长或教练。疼痛持续或不适明显请及时就医。':cool+' 至少隔一整天再练。')+'</p>'+(!hurts?tag('+'+(advance?50:20)+' XP'):'')+mainBtn('cup','查看成就','cup'))
}
function trainingAction(a,i){
 switch(a){
 case 'ready':ready(i);break
 case 'recover':recovery();break
 case 'warm':case 'skip':startSession(a==='warm');break
 case 'pause':pauseRun();break
 case 'resume':resumeRun();break
 case 'end':{
  if(!run)return
  const did=run.list.slice(0,run.idx+1).some(c=>c.rep)
  release()
  if(did){state.records.push({n:sel,time:Date.now(),ok:false});rememberFeedback();save()}
  render('home');modal('训练已结束','<p>本次不计通关。'+(did?'已记录为下次再练。':'')+cool+' 若有不适请停止运动，及时告诉大人。</p>'+mainBtn('home','返回首页','home'));break
 }
 case 'pass':case 'retry':case 'hurt':record(a==='pass',a==='hurt');break
 }
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){if(run)pauseRun();if(game)endGame(false);stopMusic();quiet()}
})

