import {characterPicker} from './crew.js'
import {Battle} from './battle.js'
import {partyPanel} from './party.js'
import {musicLibrary} from './library.js'
import {disciplines,isRoad,Cypher,Chase,raceTime} from './course.js'
import {controls,guide} from './controls.js'
import {relayFrame,raceFrame} from './hud.js'
import {exportJam} from './export.js'
import {Stage} from './stage.js'
import {lanes,padMarkup} from './pads.js'
import {tracks,levels,Round,durationBeats} from './rhythm.js'
import {SoundEngine} from './audio.js'

const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const text=(sel,v)=>{const e=$(sel);if(e.textContent!==String(v))e.textContent=v}
const clock=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(Math.floor(n%60)).padStart(2,'0')
const six=n=>String(n).padStart(6,'0')
const icon=(id,name)=>$(id+' use').setAttribute('href','#ic-'+name)
const nativeGame=window.webkit?.messageHandlers?.beatShift
if(nativeGame){
  document.documentElement.classList.add('ios-game')
  SoundEngine.requestPlayback()
}
function pulse(action='hit'){
  if(nativeGame)nativeGame.postMessage({action}).catch(()=>{})
}
const audio=new SoundEngine()
const storage={
  read(key,fallback){try{return JSON.parse(localStorage.getItem('beatshift.'+key))??fallback}catch{return fallback}},
  write(key,value){try{localStorage.setItem('beatshift.'+key,JSON.stringify(value))}catch{}}
}
const overlay=$('#overlay')
let stage,ready=false,mode='home',popup='',preview=false,busy=false
let kind='classic',chase=null,battle=null
let track=0,level=1,round,origin=0,pausedAt=0,resumeAt=0,count=-1
let action=null, muted=storage.read('muted',false), messageTimer
let loop,recording=true,lastBeat=-1,suppress=-1
const period=()=>60/tracks[track].bpm, duration=()=>durationBeats*period()
const bestKey=()=>'best.'+(kind==='classic'?'':kind+'.')+(track===3?[tracks[3].id,tracks[3].bpm,tracks[3].offset].join('-'):track)+'.'+level
function htmlTitle(){
  const el=document.createElement('span')
  el.textContent=tracks[track].title
  return el.innerHTML
}
const lastRecord=()=>storage.read(bestKey(),0)
const loopKey=()=>(kind==='street'?'loop.street.':'loop.')+track
const pads=$('#pads')
pads.innerHTML=lanes.map(padMarkup).join('')
const buttons=all('.pad'),lastFlash=[]
const grid=$('#loopGrid')
const cells=Array.from({length:8},(_,i)=>{
  const button=document.createElement('button');grid.appendChild(button)
  button.onclick=()=>{if(mode==='jam'&&recording){loop[i]=-1;saveLoop()}}
  return button
})
const ticks=Array.from({length:10},()=>{
  const tick=document.createElement('i');$('#beats').appendChild(tick);return tick
})
function notice(label){
  text('#message',label);clearTimeout(messageTimer)
  messageTimer=setTimeout(()=>text('#message',''),2350)
}
function showVolume(){
  audio.setVolume(muted?0:.82);icon('#volume',muted?'mute':'volume')
  const title=muted?'开启声音':'静音'
  $('#volume').title=title+' (M)';$('#volume').setAttribute('aria-label',title)
}
async function enableSound(){
  // Do not await a native call before creating/resuming the AudioContext.
  const activation=nativeGame&&!muted
    ? nativeGame.postMessage({action:'playback'}).catch(e=>{console.warn(e);return 'failed'})
    : null
  const [,status]=await Promise.all([audio.unlock(),activation])
  return status
}
function audioHint(status){
  if(muted)notice('游戏已静音，点右上角扬声器开启')
  else if(status==='zero')notice('媒体音量为零，请按手机音量加键')
  else if(status==='no-output')notice('未检测到音频输出，请检查耳机或扬声器')
  else if(status==='failed')notice('系统音频暂不可用，请稍后再试')
  else if(status==='external'&&preview)notice('声音正输出到耳机或外接设备')
}
$('#volume').onclick=async()=>{
  muted=!muted;storage.write('muted',muted);showVolume()
  if(muted){notice('游戏已静音');return}
  try{
    const status=await enableSound()
    if(!muted&&mode==='home'&&!preview)audio.hit(2,.55)
    audioHint(status)
  }catch(e){console.error(e);notice('音频未启动，请再次点击试听')}
}
showVolume()
$('#fullscreen').onclick=async()=>{
  try{
    if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
    else await (document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen).call(document.documentElement)
  }catch{notice('当前浏览器不支持全屏')}
}
function syncFull(){
  const full=!!(document.fullscreenElement||document.webkitFullscreenElement)
  icon('#fullscreen',full?'small':'full')
  $('#fullscreen').title=full?'退出全屏':'全屏'
  $('#fullscreen').setAttribute('aria-label',$('#fullscreen').title)
}
document.addEventListener('fullscreenchange',syncFull)
document.addEventListener('webkitfullscreenchange',syncFull)
if(!document.documentElement.requestFullscreen&&!document.documentElement.webkitRequestFullscreen)$('#fullscreen').style.display='none'

function choose(index,diff){
  track=(index+tracks.length)%tracks.length; level=diff
  audio.select(track)
  document.body.classList.toggle('imported',track===3)
  $('#trackName').title=tracks[track].title
  text('#trackIndex','0'+(track+1)+' / 0'+tracks.length)
  text('#trackName',tracks[track].title.toUpperCase())
  text('#bpm',tracks[track].bpm);text('#length',clock(Math.round(duration())))
  text('#bestCaption',kind==='skate'?'最佳用时':'最佳成绩')
  text('#best',kind==='skate'?(lastRecord()?raceTime(lastRecord()):'--:--.--'):six(lastRecord()))
  all('.levels button').forEach((b,i)=>b.setAttribute('aria-pressed',i===level?'true':'false'))
}
function selectKind(next){
  if(mode!=='home'||popup||!Object.hasOwn(disciplines,next))return
  kind=next;action=null
  document.body.dataset.kind=kind
  all('#disciplines button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.kind===kind)))
  buttons.forEach((b,i)=>{
    const l=controls[kind][i]
    b.querySelector('span').textContent=l.name
    b.querySelector('svg').innerHTML=l.shape
    b.setAttribute('aria-label',l.key+' '+l.name)
    b.classList.remove('suggest','active')
  })
  text('#jamButton',kind==='street'?'街舞编排':'自由演奏')
  text('#jamCaption',kind==='street'?'街舞编排':'自由演奏')
  text('#startLabel',({classic:'开始游戏',run:'开始跑酷',skate:'开始竞速',street:'开始跟跳'})[kind])
  stage.select(kind);choose(track,level)
}
all('#disciplines button').forEach(b=>b.onclick=()=>{if(ready)selectKind(b.dataset.kind)})
function changeTrack(direction){
  choose(track+direction,level)
  if(preview)listen(true)
}
$('#prev').onclick=()=>changeTrack(-1)
$('#next').onclick=()=>changeTrack(1)
all('.levels button').forEach((b,i)=>b.onclick=()=>choose(track,i))
function listen(on){
  preview=on
  audio.stop()
  if(on){
    // Jump directly to the first full groove for the preview.
    audio.start(track,audio.now+.045,track===3?0:period()*16)
    origin=audio.epoch
  }
  $('#listen').classList.toggle('on',on)
  icon('#listen',on?'pause':'play')
  $('#listen').title=on?'停止试听':'试听'
  $('#listen').setAttribute('aria-label',$('#listen').title)
}
async function withSound(task){
  if(!ready||busy)return
  busy=true
  try{
    const status=await enableSound()
    if(document.hidden)return
    task()
    audioHint(status)
  }catch(e){console.error(e);notice('音频启动失败，请重试')}
  finally{busy=false}
}
$('#listen').onclick=()=>{
  if(preview){listen(false);return}
  withSound(()=>listen(true))
}
choose(track,level)

function callout(label,color='#fff3bb',countdown=false){
  const el=$('#callout')
  el.textContent=label;el.style.color=color;el.className=countdown?'count':''
  void el.offsetWidth;el.classList.add('pop')
}
function report(grade){
  if(grade==='perfect')pulse()
  const labels={perfect:['PERFECT','#fff1a0'],good:['GOOD','#78edff'],miss:['MISS','#ff6a86']}
  if(grade)callout(...labels[grade])
  if(grade&&grade!=='miss'&&kind==='classic'){
    $('#target').animate([{background:'#fff3b3c7',boxShadow:'0 0 23px #ffb463'},{background:'#ff862410',boxShadow:'0 0 16px #ff782c60'}],{duration:203})
  }
  text('#combo',round.combo);text('#score',six(round.score));text('#acc',round.accuracy)
}
function flashPad(lane){
  const el=buttons[lane]
  el.classList.add('active');clearTimeout(lastFlash[lane])
  lastFlash[lane]=setTimeout(()=>el.classList.remove('active'),171)
}
function flash(lane,age=0,span){
  const now=performance.now()/1000
  const next=mode==='play'?round.notes[round.cursor]:null
  const gap=next?next.time-(audio.now-origin):Infinity
  const duration=span??(kind==='street'?period()*(lane>=2?1.85:1):isRoad(kind)?.8:gap>.13&&gap<period()*.76?Math.max(.24,gap+.03):undefined)
  action={lane,start:now-age,duration};stage.burst(lane,lanes[lane].color,now-age)
  flashPad(lane)
}
function tap(lane,player=0){
  if(!ready||popup||busy)return
  if(document.activeElement?.tagName==='BUTTON')document.activeElement.blur()
  const t=audio.now-origin
  if(mode==='play'){
    if(resumeAt>audio.now)return
    if(battle){battle.tap(lane,player,t);return}
    if(chase){
      if(t<0)return
      chase.advance(t)
      const accepted=chase.input(lane)
      flashPad(lane)
      if(accepted)audio.hit(lane,lane===2&&chase.race?.84:.6)
      return
    }
    if(kind==='street'&&(t<0||(t/period())%8<4-round.limit/period()))return
    const grade=round.tap(lane,t)
    if(kind==='street'&&!grade){flashPad(lane);return}
    report(grade)
    audio.hit(lane,grade==='perfect'?1.14:grade==='good'?.88:.45)
  }else{
    if(mode==='jam'&&recording){
      const at=Math.max(0,Math.round(t/period())),index=at%8
      loop[index]=loop[index]===lane?-1:lane
      suppress=at;saveLoop()
    }
    if(!audio.ctx||audio.ctx.state!=='running')withSound(()=>audio.hit(lane))
    else audio.hit(lane)
  }
  const slot=Math.max(0,Math.round(t/period()))%8
  const short=kind==='street'&&mode==='jam'&&recording&&loop[(slot+1)%8]>=0
  flash(lane,0,short?period():undefined)
}
buttons.forEach((b,i)=>{
  b.addEventListener('pointerdown',e=>{if(e.button===0){e.preventDefault();tap(i)}})
  b.onclick=e=>{if(!e.detail)tap(i)}
  b.oncontextmenu=e=>e.preventDefault()
})
function switchMode(next){
  battle?.dispose();battle=null
  closeModal()
  document.activeElement?.blur()
  listen(false);mode=next;document.body.dataset.mode=mode
  document.body.classList.toggle('racing',mode==='play'&&isRoad(kind))
  buttons.forEach(b=>b.classList.remove('suggest','active'))
  chase=null;round=null
  action=null;resumeAt=0;count=-1;$('#callout').className='';text('#callout','')
  $('#notes').replaceChildren()
  text('#message','')
}
const openSongs=musicLibrary({audio,enableSound,audioHint,select:i=>choose(i,level),stop:()=>listen(false)})
$('#musicButton').onclick=()=>{if(ready)openSongs(track)}
const crew=characterPicker(storage,(id,slot)=>{
  if(slot===0){
    stage.setHeroes([id]);stage.select(kind);action=null
    if(!document.querySelector('dialog[open]'))flash(1)
  }
})
const party=partyPanel({crew,
  selection:()=>({kind,level,track}),enableSound,storage,
  choose:(k,i,l)=>{selectKind(k);choose(i,l)},
  openSongs:()=>openSongs(track),stop:()=>listen(false),
  launch:start,receive:(id,s)=>battle?.receive(id,s),abort:()=>{if(mode==='play')home()}
})
$('#multiButton').onclick=()=>{if(ready)party.open()}
const splitStart=()=>start('split')
function start(partyMode='',rooms=null,at=0){
  switchMode('play')
  const others=rooms?rooms.room.players.filter(p=>p.id!==rooms.id).map(p=>p.hero):partyMode==='split'?[crew.ids[1]]:[]
  stage.setHeroes([crew.ids[0],...others])
  if(partyMode){
    battle=new Battle({kind,track,level,rooms,tap,hit:(lane,strength)=>audio.hit(lane,strength)})
  }
  if(isRoad(kind)){
    chase=battle?battle.locals[0]:new Chase(kind,track,level)
    stage.roadScene.setCourse(chase)
  }else round=kind==='street'?new Cypher(track,level):new Round(track,level)
  text('#levelText',levels[level]);text('#speedText',tracks[track].bpm)
  text('#songTop',tracks[track].title.toUpperCase())
  if(!chase)report(null)
  origin=audio.now+(rooms?(at-rooms.now())/1000:.075)+4*period()
  audio.start(track,origin)
  if(!chase)drawRoad(audio.now-origin)
}
$('#start').onclick=()=>withSound(start)
function home(){
  switchMode('home')
  selectKind(kind)
}
function drawRoad(t){
  const beat=t/period()
  if(kind==='street'){
    relayFrame(round,beat,battle?.split)
    const cue=round.demoAt(beat)
    if(cue&&beat-cue.beat<.6){
      if(battle)battle.demo(cue.lane,cue.beat*period())
      else flash(cue.lane,(beat-cue.beat)*period())
      audio.hit(cue.lane,1.04)
    }
  }else{
  const pace=innerWidth<=innerHeight? (level===2?24:20):18.5
  const position=b=>15+(b-beat)*pace
  ticks.forEach((el,i)=>{
    const n=Math.floor(beat)-2+i
    el.classList.toggle('downbeat',n%4===0)
    el.style.left=position(n)+'%'
  })
  for(let i=Math.max(0,round.cursor-12);i<round.notes.length;i++){
    const note=round.notes[i],pos=position(note.beat)
    if(pos>107)break
    if(note.judged||pos < -6){if(note.el){note.el.remove();note.el=null}continue}
    if(!note.el){
      const el=note.el=document.createElement('span')
      el.className='note';el.style.setProperty('--tone',lanes[note.lane].color)
      el.textContent=lanes[note.lane].key
      if(battle?.split)el.dataset.alt=['←','↑','↓','→'][note.lane]
      $('#notes').appendChild(el)
    }
    note.el.style.left=pos+'%'
  }
  }
  $('#progress b').style.transform='scaleX('+Math.max(0,Math.min(1,t/duration()))+')'
  text('#timeLeft',clock(Math.round(Math.max(0,duration()-Math.max(t,0)))))
}
function playFrame(t){
  const waiting=resumeAt-audio.now
  if(waiting>0){
    const n=Math.ceil(waiting/period())
    if(n!==count){callout(n,'white',true);count=n}
    return
  }
  if(t<0){
    const n=Math.ceil(-t/period())
    if(n!==count&&n<=4){callout(n,'white',true);count=n}
  }
  if(battle){
    if(t < -4*period()&&count!==-2){callout('READY', '#86f7ff');count=-2}
    if(!battle.road)drawRoad(t)
    const current=battle
    const done=current.update(t)
    if(done&&current===battle){
      if(current.rooms){home()}
      else{
        audio.stop()
        modal('result',current.results,[['再来一局',()=>withSound(splitStart),'primary'],['返回选曲',home]])
      }
    }
    return
  }
  if(chase){
    chase.advance(t)
    for(const event of chase.events){
      switch(event.type){
        case 'crash': pulse('crash');callout('OOPS!','#ff688c');audio.hit(0,.64);break
        case 'pad': pulse();callout('BOOST!','#ffdc63');audio.hit(3,.83);break
        case 'clear': pulse();callout(event.move==='slide'?'SLIDE!':chase.race?'KICKFLIP!':'NICE!','#8bf8ff');audio.hit(3,.87);break
        case 'gem': audio.hit(2,.47);break
        case 'offbeat': callout('跟着鼓点','#ff96b7');break
      }
    }
    chase.events.length=0
    raceFrame(chase,t/period(),buttons)
    if(chase.finished)finishCourse()
    return
  }
  if(round.expire(t))report('miss')
  drawRoad(t)
  if(t>=duration())finish()
}
function saveLoop(){
  storage.write(loopKey(),loop)
  cells.forEach((el,i)=>{
    const lane=lanes[loop[i]]
    el.textContent=lane?lane.key:i+1
    if(lane)el.style.setProperty('--tone',lane.color)
    else el.style.removeProperty('--tone')
    el.setAttribute('aria-label','第'+(i+1)+'拍'+(lane?' '+lane.name+'，点击清除':' 空'))
  })
}
function recordMode(enabled){
  recording=enabled
  text('#record span',enabled?'只听回放':'继续录制')
  icon('#record',enabled?'play':'loop')
  text('#recTitle',enabled?'循环录制中':'循环回放中')
  $('#recTitle').classList.toggle('playback',!enabled)
  text('#recHint',enabled?'按键录入，再按同键取消':'即兴弹奏，不覆盖录音')
  cells.forEach(c=>c.disabled=!enabled)
}
function playLoop(){
  origin=audio.now+.085
  lastBeat=-1;suppress=-1
  audio.jam(track,origin,n=>n===suppress?-1:loop[n%8])
}
function jam(){
  switchMode('jam')
  loop=storage.read(loopKey(),Array(8).fill(-1))
  text('#jamTitle',tracks[track].title.toUpperCase())
  text('#jamMeta',tracks[track].bpm+' BPM')
  recordMode(true);saveLoop();playLoop()
}
$('#jam').onclick=()=>withSound(jam)
$('#jamExit').onclick=home
$('#export').onclick=async()=>{
  const button=$('#export')
  button.disabled=true
  try{
    const shared=await exportJam(stage.model,track,loop.slice(),kind,crew.ids[0])
    if(shared!==false)notice('导出包包含 GLB 动画和 WAV 配乐')
  }catch(e){console.error(e);notice('未能导出，请重试')}
  finally{button.disabled=false}
}
$('#clear').onclick=()=>{loop.fill(-1);saveLoop();recordMode(true)}
$('#record').onclick=()=>recordMode(!recording)
function jamFrame(t){
  const beat=t/period(),n=Math.floor(beat),i=n%8
  if(n<0||n===lastBeat)return
  lastBeat=n
  text('#bar','0'+(i+1)+' / 08')
  cells.forEach((el,k)=>el.classList.toggle('live',i===k))
  if(loop[i]>=0&&suppress!==n)flash(loop[i],t-n*period(),kind==='street'&&loop[(i+1)%8]>=0?period():undefined)
}

function modal(kind,content,actions){
  popup=kind
  $('#modalBody').innerHTML=content
  $('#close').style.display=kind==='result'?'none':''
  for(const [label,fn,style] of actions){
    const b=document.createElement('button');b.textContent=label;b.className=style||'secondary'
    b.onclick=fn;$('#modalBody').appendChild(b)
  }
  overlay.showModal()
  $('#modalBody button').focus({preventScroll:true})
}
function closeModal(){
  popup='';overlay.close()
}
function pause(){
  if(mode==='home'||popup)return
  if(battle?.rooms){
    modal('quit','<h3 id="modalTitle">离开比赛？</h3><p>联机计时仍在继续。'+(battle.rooms.id===battle.rooms.room?.host?'房主退出后房间将关闭。':'离开后无法重新加入本局。')+'</p>',[
      ['继续比赛',closeModal,'primary'],['离开房间',()=>party.leave()]
    ])
    return
  }
  pausedAt=resumeAt>audio.now?pausedAt:audio.now-origin
  audio.stop()
  modal('pause','<h3 id="modalTitle">已暂停</h3><p>'+htmlTitle()+'　·　'+(mode==='jam'?(kind==='street'?'街舞编排':'自由演奏'):disciplines[kind]+' · '+levels[level])+'</p>',[
    [mode==='jam'?'继续演奏':'继续游戏',()=>withSound(resume),'primary'],
    ...(mode==='play'?[['重新开始',()=>withSound(battle?.split?splitStart:start)]]:[]),
    ['返回选曲',home]
  ])
}
function resume(){
  closeModal()
  count=-1;action=null
  if(mode==='jam')playLoop()
  else if(pausedAt<=0)battle?.split?splitStart():start()
  else{
    resumeAt=audio.now+2*period()
    audio.start(track,resumeAt,pausedAt)
    origin=audio.epoch
  }
}
function finishCourse(){
  audio.stop()
  const c=chase
  const record=c.race?(!lastRecord()||c.result<lastRecord()):c.result>lastRecord()
  if(record)storage.write(bestKey(),c.result)
  const data=c.race?[['赛程','480 m'],['踩点加速',c.pumps],['加速带',c.collected],['成功翻板',c.clears],['碰撞',c.crashes]]:
    [['收集音晶',c.collected],['成功翻越和滑铲',c.clears],['最高连击',c.best],['碰撞',c.crashes]]
  const heading=c.race?['冲线夺冠','第二名','第三名'][c.place-1]:'跑酷完成'
  modal('result',`<h3 id="modalTitle">${heading}</h3><p>${htmlTitle()}　·　${levels[level]}${record?'　·　新纪录':''}</p>
    <div class="result">${c.race?raceTime(c.result):six(c.result)}<small>${c.race?'TIME':'PTS'}</small></div>`+
    data.map(([name,value])=>`<div class="stat">${name}<b>${value}</b></div>`).join(''),[
    ['再来一次',()=>withSound(start),'primary'],['返回选曲',home]
  ])
}
function finish(){
  audio.stop()
  const score=round.score,record=score>lastRecord()
  if(record)storage.write(bestKey(),score)
  const grade=score>=950000?'S':score>=850000?'A':score>=700000?'B':score>=500000?'C':'D'
  const data=[['准确率',round.accuracy],['最高连击',round.best],['Perfect',round.stats.perfect],['Good',round.stats.good],['Miss',round.stats.miss]]
  modal('result',`<h3 id="modalTitle">${record?'刷新最佳成绩':'演出结束'}</h3><p>${htmlTitle()}　·　${levels[level]}</p><div class="result">${six(score)} <small>RANK ${grade}</small></div>`+
    data.map(([label,value])=>`<div class="stat">${label}<b>${value}</b></div>`).join(''),[
    ['再来一次',()=>withSound(start),'primary'],['返回选曲',home]
  ])
}
$('#pause').onclick=pause
$('#how').onclick=$('#help').onclick=()=>{
  const tips={
    classic:'踢步敲出底鼓，挥臂带出拍手声，跃起奏响上行琶音，旋转扫出和弦。选曲时也可以试按。',
    run:'按提示提前起跳或滑铲，让角色经过障碍时处于腾空或低姿态。失误会打断连击，仍可继续到达终点。',
    skate:'下方两侧灯条往中间聚拢，粉色 J 亮起时点按。动力会逐渐消耗，持续跟拍可以保持高速。翻板成功也能积累动力。',
    street:'先看示范时留意下方亮起的动作。出现「轮到你」时，跟随高亮拍格按键。每首歌有 16 轮。「街舞编排」可以自由录制八拍，并导出到 Blender。'
  }
  modal('help',`<h3 id="modalTitle">${disciplines[kind]}</h3>
  <section><h4>操作方式</h4><p>${guide[kind]}</p>
  <h4>${isRoad(kind)?'赛道提示':'动作与节奏'}</h4><p>${tips[kind]}</p>
  ${isRoad(kind)?'<p>也可用方向键，或在赛道上向左、上、下、右滑动，分别对应 D、F、J、K。</p>':''}
  ${kind==='classic'?'<h4>自由演奏</h4><p>每个动作会录入最近的一拍。点拍格可删除，切换「只听回放」可即兴演奏。「导出」保存八拍 GLB 动画和 WAV 配乐。</p>':''}
  <p><kbd>空格</kbd> 开始或暂停　<kbd>←</kbd> <kbd>→</kbd> 切歌　<kbd>M</kbd> 静音<br>选曲时按 <kbd>1</kbd> 至 <kbd>4</kbd> 切换玩法，也可以点击彩色按键试动作。</p></section>`,[['知道了',closeModal,'primary']])
}
function dismiss(){
  if(popup==='pause')withSound(resume)
  else if(popup==='result')home()
  else closeModal()
}
$('#close').onclick=dismiss
overlay.oncancel=e=>{e.preventDefault();dismiss()}
overlay.onclick=e=>{if(e.target===overlay&&popup==='help')closeModal()}
addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.isComposing||!ready)return
  if(document.querySelector('dialog.panel[open]'))return
  if(popup){
    if(e.code==='Space'&&popup==='pause'){e.preventDefault();if(!e.repeat)withSound(resume)}
    return
  }
  if(e.repeat){if(e.code==='Space')e.preventDefault();return}
  if(mode==='home'&&/^Digit[1-4]$/.test(e.code)){selectKind(Object.keys(disciplines)[Number(e.code.slice(-1))-1]);return}
  const direction=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].indexOf(e.code)
  if(battle?.split&&direction>=0){e.preventDefault();tap(direction,1);return}
  if(chase&&direction>=0){e.preventDefault();tap(direction);return}
  const lane=lanes.findIndex(l=>e.code==='Key'+l.key)
  if(lane>=0){e.preventDefault();tap(lane)}
  else if(e.code==='Space'){
    e.preventDefault()
    if(mode==='home')withSound(start);else pause()
  }
  else if(e.code==='KeyM')$('#volume').click()
  else if(e.code==='Escape'&&mode!=='home'){e.preventDefault();pause()}
  else if(mode==='home'&&['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();changeTrack(e.code==='ArrowRight'?1:-1)}
})
const touches=new Map()
addEventListener('pointerdown',e=>{
  if(chase&&!popup&&!e.target.closest('button,dialog,header'))touches.set(e.pointerId,{x:e.clientX,y:e.clientY,side:battle?.split&&e.clientX>innerWidth*.5?1:0})
})
addEventListener('pointermove',e=>{
  const touch=touches.get(e.pointerId)
  if(!chase||!touch)return
  const dx=e.clientX-touch.x,dy=e.clientY-touch.y
  if(Math.max(Math.abs(dx),Math.abs(dy))>26){
    tap(Math.abs(dx)>Math.abs(dy)?dx<0?0:3:dy<0?1:2,touch.side)
    touches.delete(e.pointerId)
  }
})
for(const type of ['pointerup','pointercancel'])addEventListener(type,e=>touches.delete(e.pointerId))
function backgroundPause(){
  touches.clear()
  party.unready()
  if(battle?.rooms){party.leave();notice('离开前台，已退出联机比赛');return}
  if(mode==='home')listen(false)
  else pause()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)backgroundPause()})
if(nativeGame){
  addEventListener('beatshift-pause',backgroundPause)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)SoundEngine.requestPlayback()})
}

function frame(){
  if(!popup||popup==='help'||popup==='quit'){
    const now=performance.now()*.001,t=audio.now-origin
    if(mode==='play')playFrame(t)
    if(mode==='jam')jamFrame(t)
    if(preview&&t>=duration())listen(false)
    const beat=mode==='home'&&!preview?now/period():((resumeAt>audio.now?pausedAt:t)/period())
    const age=action?now-action.start:Infinity
    if(age>(action?.duration||.75))action=null
    if(battle)battle.draw(stage,now,beat,resumeAt>audio.now?pausedAt:t)
    else if(chase)stage.roadScene.render(resumeAt>audio.now?pausedAt:t,beat)
    else
    stage.draw(now,beat,action?{lane:action.lane,age,duration:action.duration}:null,period())
  }
  requestAnimationFrame(frame)
}
async function init(){
  try{
    stage=new Stage($('#stage'),$('#halo'))
    await stage.ready
    crew.init(stage)
    stage.setHeroes([crew.ids[0]])
    addEventListener('resize',()=>stage.resize())
    selectKind(Object.hasOwn(disciplines,location.hash.slice(1))?location.hash.slice(1):'classic')
    ready=true
    frame()
    $('#loading').classList.add('done')
  }catch(e){
    ready=false;console.error(e)
    $('#loading').innerHTML='<span>舞台加载失败。请使用启用了 WebGL 2 的浏览器打开完整版。</span>'
    const retry=document.createElement('button')
    retry.className='primary';retry.textContent='重新加载';retry.onclick=()=>location.reload()
    $('#loading').appendChild(retry)
  }
}
init()
