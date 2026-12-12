(() => {
'use strict'
const $=id=>document.getElementById(id), $$=q=>[...document.querySelectorAll(q)]
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h)), pad=n=>String(n).padStart(2,'0')
const fmt=s=>pad(Math.floor(s/60))+':'+pad(Math.floor(s%60+.00001))
const escape=s=>String(s).replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';')
const paths={
  guitar:'M11.7 11.1 19 3.8l1.3-1.6 1.6 1.6L20 5l-7 7.5m-3-2.7c-1.6-.7-3-.7-4 .3-1.3 1.3-.3 2.2-2.4 3.2-4.7 2.2 2.8 11.8 6.7 7.4 1.8-2 2-1.2 3.4-2.4 1.2-1.2 1.4-2.4.7-4M6 15l2.8 2.8M9 13.4l.9.9M16.8 3.5l1.4 1.4m1.2 1.3 1.1 1.1',
  library:'M3 4v16M7.5 4v16M12 4v16m4-15 5 14',
  chart:'M4 20v-7m5 7V5m5 15V9m5 11V3',
  upload:'M12 15V3m-5 5 5-5 5 5M3 14v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 0 1 6 0c0 2-3 2.1-3 4m0 3.5v.2',
  settings:'M9 3.6 9.6 2h4.8l.6 1.6 2.3 1.3 1.7-.3 2.4 4.2-1.2 1.5v3.4l1.2 1.5-2.4 4.2-1.7-.3-2.3 1.3-.6 1.6H9.6L9 20.4l-2.3-1.3-1.7.3-2.4-4.2 1.2-1.5v-3.4L2.6 8.8 5 4.6l1.7.3zM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
  down:'m5 9 7 7 7-7', tempo:'M10 17V3l7 4v3l-7-4m0 11c0 3-1.7 4-4 4s-3-1-3-2.5S5 16 7 16z',
  playalong:'M3 10v4m4-8v12m5-15v18m5-15v12m4-8v4',
  headphones:'M3 15v-3a9 9 0 0 1 18 0v3M3 15a2 2 0 0 1 2-2h2v8H5a2 2 0 0 1-2-2zM21 15a2 2 0 0 0-2-2h-2v8h2a2 2 0 0 0 2-2z',
  music:'M9 18V5l11-2v13M9 9l11-2M9 18a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0M20 16a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0',
  target:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0M12 11.5v1',
  flame:'M12 2c1.4 6-8 7-8 13a8 8 0 0 0 16 0c0-3.3-1.2-6-3.5-7.6.1 2-.7 3.3-1.7 3.9.7-4.5-.8-7.6-2.8-9.3Zm0 11c.1 2-3.3 3-3.3 5.4a3.3 3.3 0 1 0 6.6 0c0-2.4-1.4-3.7-3.3-5.4Z',
  book:'M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1zm0 0v14',
  wave:'M2 12h4l3-8 5 16 3-8h5',
  speed:'M3 18a10 10 0 1 1 18 0zM12 15l5-6',
  keyboard:'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M6 9h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M6 12h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M8 15h8',
  loop:'M3 11V9a4 4 0 0 1 4-4h13l-3-3m3 3-3 3m4 5v2a4 4 0 0 1-4 4H4l3-3m-3 3 3 3',
  prev:'M5 5h2v14H5zm13 .7L9.2 12l8.8 6.3Q19 19 19 18V6Q19 5 18 5.7Z',
  next:'M19 5h-2v14h2zM6 5.7l8.8 6.3L6 18.3Q5 19 5 18V6Q5 5 6 5.7Z',
  play:'M6 4.6q0-2 2-1l13 7.6q1.3.8 0 1.6L8 20.4q-2 1-2-1Z',
  pause:'M5 4h5v16H5zM14 4h5v16h-5z',
  metronome:'M14.7 8.2 13 3H9L3 21h16l-2.1-6.6M6 17h10M11 17 21 6M16.5 8.2l2.3 2.1',
  volume:'M11 4 5.8 9H2v6h3.8l5.2 5zM15 8.5a5 5 0 0 1 0 7m3-10.5a9.5 9.5 0 0 1 0 14',
  mute:'M11 4 5.8 9H2v6h3.8l5.2 5zM16 9l6 6m0-6-6 6',
  mix:'M5 3v8m0 4v6m7-18v3m0 4v11m7-18v11m0 4v3M3 11h4v4H3zm7-5h4v4h-4zm7 8h4v4h-4z',
  full:'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5',
  exit:'M3 8h5V3m13 5h-5V3M3 16h5v5m13-5h-5v5',
  close:'m6 6 12 12M18 6 6 18',check:'m4 12 5 5L20 6',
  mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 10v2a7 7 0 0 0 14 0v-2M12 19v3M9 22h6'
}
function icon(id){
  const fill=['prev','next','play','pause'].includes(id)
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(fill?1:1.85)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[id]+'"/></svg>'
}
$$('i[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i))
const levels=['','入门','进阶','挑战'],tones={clean:'清亮原声',crunch:'经典过载',drive:'高增益失真'}
const modes={learn:'跟弹练习',demo:'示范演奏',free:'自由弹奏'}
const hints={learn:'音符到达橙线时，按对应字母键或点亮起的品位',demo:'听主旋律，看指板上的橙色指示',free:'点击指板或划过琴弦，按住数字键可指定品位'}
const keys='ASDJKL', strings=[64,59,55,50,45,40]
const pitch=n=>strings[n.s]+n.f
const midiName=m=>['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][m%12]+(Math.floor(m/12)-1)
const duration=song=>song.duration??song.bars*240/song.bpm
const level=i=>'<ins><b></b><b></b><b></b></ins>'+levels[i]
const art=song=>{const i=song.id==='local'?5:guitarSongs.indexOf(song);return (i%3*50)+'% '+(i>2?100:0)+'%'}
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('riff.'+k))??d}catch{return d}}
const save=(k,v)=>{try{localStorage.setItem('riff.'+k,JSON.stringify(v))}catch{}}
const view=new GuitarView(), modal=$('dialog'),pop=$('popover')
const prefs={count:true,wait:false,guide:true,...read('prefs',{})}
const mix={master:.84,backing:.80,guide:.72,player:.91,click:.65,...read('mix',{})}
let history=read('sessions',[]),ctx,rack,loopTimer,toastTimer,feedTimer,mic,micOn=false
let media=null,localSong,localSource,blob,aborter,sessionID=0,timing
let startBeat=0,startTime=0,backIndex=0,leadIndex=0,tickBeat=0,preRoll=0,shownNote,wrapped=false
let previousVolume=.84,held=[],lastNote='',lastBar=-1,lastTime='',popSource
const a={beat:0,mode:'learn',playing:false,speed:1,loop:null,click:false,marks:new Map(),waiting:false}
const sec=()=>60/a.song.bpm/a.speed
const rangeEnd=()=>a.loop?.[1]??a.total
const local=()=>a.song.id==='local'
const visual=()=>{view.dirty=true}
const feedback=(text,good=false)=>{
  clearTimeout(feedTimer);$('feedback').classList.toggle('good',good)
  $('feedback').textContent=text;feedTimer=setTimeout(()=>$('feedback').textContent='',780)
}
function toast(msg){
  clearTimeout(toastTimer);$('toast').textContent=msg;$('toast').hidden=false
  toastTimer=setTimeout(()=>$('toast').hidden=true,2600)
}
function audio(){
  if(!ctx){
    ctx=new AudioContext({latencyHint:'interactive'})
    rack=new GuitarSound(ctx);rack.setTone(a.tone);applyMix()
    a.meter=new Uint8Array(rack.analyser.frequencyBinCount)
  }
  if(ctx.state==='suspended')ctx.resume()
}
function applyMix(){
  const guideOff=a.mode==='free'||(a.mode==='learn'&&(!prefs.guide||prefs.wait||micOn||local()))
  rack?.setMix({...mix,guide:guideOff?0:mix.guide})
  $('volume').value=mix.master*100
  $('volume').style.setProperty('--pct',mix.master*100+'%')
  $('mute').innerHTML=icon(mix.master?'volume':'mute')
  $('mute').title=mix.master?'静音':'取消静音'
  save('mix',mix)
}
function playIcon(){
  const label=a.playing?'暂停':'播放'
  $('play').innerHTML=icon(a.playing?'pause':'play')
  $('play').setAttribute('aria-label',label)
  $('play').title=label+' (空格)'
}
function setTone(t){
  a.tone=t;rack?.setTone(t);$('tone-name').textContent=tones[t]
}
function updateStats(){
  const all=a.hits+a.misses+a.wrong
  a.score=all?Math.round(a.hits*100/all):null
  $('accuracy').textContent=a.score==null?'--':a.score+'%'
  $('combo').textContent=a.combo
}
function resetStats(){
  a.marks.clear();a.hits=a.wrong=a.misses=a.combo=a.best=0
  a.elapsed=0;a.picks=0;a.saved=false;updateStats();feedback('')
}
function sessionRow(done=false){
  if(a.saved||a.mode==='demo'||!Number.isFinite(a.elapsed)||(a.elapsed<2&&!a.picks&&!done))return
  return {song:a.song.title,id:a.song.id,mode:a.mode,time:Date.now(),duration:Math.round(a.elapsed),
    done,score:a.score,combo:a.best,picks:a.picks,wait:prefs.wait,rate:a.speed}
}
function storeSession(done=false){
  const row=sessionRow(done)
  if(!row)return
  history.unshift(row);history=history.slice(0,100);save('sessions',history);a.saved=true
}
function indexAt(events,beat){
  let l=0,r=events.length
  while(l<r){const m=(l+r)>>1;if(events[m].beat<beat-.00001)l=m+1;else r=m}
  return l
}
function refreshTarget(){
  const notes=a.song.notes
  if(a.mode==='learn'){
    while(a.cursor<notes.length&&a.marks.has(notes[a.cursor]))a.cursor++
    a.target=notes[a.cursor]
  }else if(a.mode==='demo'){
    let i=indexAt(notes,a.beat+.0001)
    a.target=(i&&a.beat<notes[i-1].beat+notes[i-1].d)?notes[i-1]:notes[i]
  }else a.target=null
  if(a.target&&a.target.beat>=rangeEnd())a.target=null
  visual()
}
function drawInfo(){
  const n=a.target
  const text=n?'<kbd>'+keys[n.s]+'</kbd> '+(n.s+1)+' 弦 · '+(n.f?n.f+' 品':'空弦')+' <b>'+midiName(pitch(n))+'</b>':
    a.mode==='free'?(lastNote||'点击指板或划过琴弦'):''
  if(lastNoteInfo!==text){$('fret-info').innerHTML=text;lastNoteInfo=text}
  const b=clamp(Math.floor(a.beat/4),0,a.song.bars-1)
  if(b!==lastBar){
    lastBar=b
    $('section').textContent=a.song.sections.filter(s=>s.bar<=b).at(-1)?.name??''
    $('bar').innerHTML='第 <b>'+(b+1)+'</b> / '+a.song.bars+' 小节'
  }
  const time=fmt(a.beat*60/a.song.bpm)
  if(lastTime!==time){
    lastTime=time;$('position').textContent=time
    $('waveform').setAttribute('aria-valuenow',Math.floor(a.beat*60/a.song.bpm))
  }
}
let lastNoteInfo=''
function loadSong(song){
  if(a.song){pause();storeSession()}
  resetStats()
  a.song=song;a.total=song.duration?song.duration*song.bpm/60:song.bars*4
  a.loop=null;lastBar=-1;lastTime='';lastNote=''
  $('loop').classList.remove('on')
  $('title').textContent=song.title
  $('difficulty').className='level l'+song.level
  $('difficulty').innerHTML=level(song.level)
  $('genre').textContent=local()?'估算练习谱':song.genre
  $('tempo').textContent=song.bpm
  $('key').textContent=song.key.replace(' minor','m').replace(' major','')
  $('cover').style.backgroundPosition=art(song)
  $('duration').textContent=fmt(duration(song))
  $('waveform').setAttribute('aria-valuemax',duration(song))
  setTone(song.tone);applyMix();seek(0,false)
}
function setMode(mode){
  if(a.mode===mode)return
  pause();storeSession();resetStats()
  a.mode=mode;lastNote=''
  if(mode==='demo')stopMic()
  $$('[data-mode]').forEach(b=>{b.classList.toggle('sel',b.dataset.mode===mode);b.setAttribute('aria-pressed',b.dataset.mode===mode)})
  $('metrics').hidden=mode!=='learn'
  applyMix();seek(a.loop?.[0]??0,false);toast(hints[mode])
}

// Audio time drives the score. Schedule just ahead of the playhead and stop the
// lookahead before an unanswered note in step-by-step practice.
function clock(){
  if(!a.playing||a.waiting)return a.beat
  if(local()&&a.mediaStarted)return media.ended?a.total:media.currentTime*a.song.bpm/60
  return startBeat+(ctx.currentTime-startTime)/sec()
}
function waitingMode(){return a.mode==='learn'&&prefs.wait}
function resetSchedule(beat){
  backIndex=indexAt(a.song.backing,beat)
  leadIndex=indexAt(a.song.notes,beat)
  const phase=local()?a.song.notes[0].beat%1:0
  tickBeat=Math.ceil(beat-phase-.0001)+phase
}
function schedule(){
  if(!a.playing||a.waiting)return
  const now=ctx.currentTime,step=sec(),limit=rangeEnd()
  const pos=clock()-(wrapped?limit-a.loop[0]:0)
  const horizon=Math.min(pos+.115/step,limit,waitingMode()&&a.target?a.target.beat:Infinity)
  const when=b=>now+(b-pos)*step
  const score=a.song
  if(local()&&!a.mediaStarted&&now>=startTime&&horizon>startBeat){
    media.playbackRate=a.speed
    a.mediaStarted=true
    const id=sessionID
    media.play().catch(()=>{if(id===sessionID){pause();toast('音频无法播放，请重新导入')}})
  }
  while(backIndex<score.backing.length&&score.backing[backIndex].beat<horizon){
    const e=score.backing[backIndex++],t=when(e.beat)
    if(t<now-.09)continue
    if(e.kind==='guitar')rack.play(e.midi,t,e.d*step,e.v,'backing')
    else if(e.kind==='bass')rack.bass(e.midi,t,e.d*step,e.v)
    else rack.drum(e.kind,t,e.v)
  }
  while(leadIndex<score.notes.length&&score.notes[leadIndex].beat<horizon){
    const n=score.notes[leadIndex++],t=when(n.beat)
    if(a.mode!=='free'&&!waitingMode()&&t>=now-.09)rack.play(pitch(n),t,n.d*step,n.v,'guide',n.s)
  }
  while(tickBeat<horizon){
    if(a.click&&when(tickBeat)>=now-.06)rack.click(when(tickBeat),Math.floor(tickBeat)%4===0)
    tickBeat++
  }
  // Schedule the next downbeat before the end of this pass. The animation
  // frame that moves the playhead must never determine the audio loop length.
  if(a.loop&&!local()&&!waitingMode()&&!wrapped&&horizon>=limit){
    wrapped=true
    resetSchedule(a.loop[0])
    schedule()
  }
}
function begin(count=false,resumingStep=false){
  audio();sessionID++
  startBeat=a.beat
  const step=sec()
  preRoll=count&&prefs.count&&a.mode==='learn'&&!prefs.wait?2:0
  startTime=ctx.currentTime+(resumingStep?.008:.048)+step*preRoll
  for(let i=0;i<preRoll;i++)rack.click(startTime-step*(preRoll-i),i===0)
  wrapped=false;resetSchedule(startBeat)
  if(local()){
    media.currentTime=startBeat*60/a.song.bpm
    media.playbackRate=a.speed
  }
  a.playing=true;a.waiting=false;a.mediaStarted=false
  shownNote=leadIndex-1;timing=performance.now()
  playIcon();clearInterval(loopTimer);loopTimer=setInterval(schedule,24)
  schedule();visual()
}
function pause(){
  if(a.playing)a.beat=clamp(clock(),startBeat,rangeEnd())
  sessionID++;a.playing=false;a.waiting=false;a.mediaStarted=false;wrapped=false
  clearInterval(loopTimer);media?.pause();rack?.stop();preRoll=0
  $('count').hidden=true;playIcon();visual()
}
function seek(beat,reset=true){
  const go=a.playing
  pause()
  if(a.loop&&(beat<a.loop[0]||beat>=a.loop[1])){a.loop=null;$('loop').classList.remove('on')}
  a.beat=clamp(beat,0,a.total)
  if(reset){storeSession();resetStats()}else a.marks.clear()
  a.cursor=indexAt(a.song.notes,a.beat)
  refreshTarget()
  if(go&&a.beat<a.total)begin()
}
function togglePlay(){
  if(a.playing)return pause()
  if(a.beat>=rangeEnd()-.001||a.saved)seek(a.loop?.[0]??0)
  begin(a.beat===(a.loop?.[0]??0))
}
function skip(dir){
  const next=(Math.floor(a.beat/4)+dir)*4
  seek(clamp(next,a.loop?.[0]??0,Math.max(0,(Math.ceil(rangeEnd()/4)-1)*4)))
}
function miss(n){
  a.marks.set(n,'miss');a.misses++;a.combo=0;updateStats();feedback('错过')
}
function advance(now){
  const raw=clock()
  a.elapsed+=clamp((now-timing)/1000,0,.25);timing=now
  a.beat=clamp(raw,startBeat,rangeEnd())
  const counting=preRoll>0&&raw<startBeat
  $('count').hidden=!counting
  if(counting){$('count').textContent=clamp(Math.ceil(startBeat-raw),1,2);return}
  if(a.waiting)return
  const notes=a.song.notes
  if(waitingMode()&&a.target&&raw>=a.target.beat){
    a.waiting=true;a.beat=a.target.beat
    media?.pause();rack.stop();visual();return
  }
  if(a.mode==='learn'){
    while(a.target&&(raw-a.target.beat)*sec()>(micOn?.23:.175)){
      miss(a.target);refreshTarget()
    }
  }else refreshTarget()
  while(shownNote+1<notes.length&&notes[shownNote+1].beat<=a.beat+.0001){
    const n=notes[++shownNote]
    if((a.mode==='demo'||(a.mode==='learn'&&prefs.guide&&!prefs.wait&&!micOn&&!local()&&!a.marks.has(n)))&&n.beat<rangeEnd())view.strike(n.s,n.f)
  }
  if(raw>=rangeEnd()){
    if(a.mode==='learn')while(a.target){miss(a.target);refreshTarget()}
    if(a.loop){
      const to=a.loop[0]
      if(local()||waitingMode()){
        pause();seek(to,false);begin(false,true)
      }else{
        startTime+=(rangeEnd()-startBeat)*sec()
        startBeat=to
        if(!wrapped)resetSchedule(to)
        wrapped=false
        a.beat=Math.max(to,clock());a.marks.clear()
        a.cursor=indexAt(a.song.notes,to);shownNote=a.cursor-1
        refreshTarget();schedule()
      }
    }else{
      pause();a.beat=a.total;storeSession(true)
      if(a.mode==='learn')result()
      else toast('播放完毕')
    }
  }
}
function frame(now){
  if(a.playing)advance(now)
  if(view.dirty||(a.playing&&!a.waiting)){
    if(rack){
      rack.analyser.getByteFrequencyData(a.meter)
      if(!a.playing||a.waiting)a.meter.fill(0)
    }
    drawInfo();view.draw(a,now)
  }
  requestAnimationFrame(frame)
}
function pluck(s,f,midi,stamp){
  if(a.mode==='demo'&&a.playing)return
  audio()
  const n=a.target,raw=clock()
  const delta=n?(raw-n.beat)*sec()-(stamp?Math.min(.13,Math.max(ctx.currentTime-stamp,0)):0):Infinity
  const match=n&&(midi!=null?midi===pitch(n):s===n.s&&(f==null||n.f===f))
  if(midi!=null){
    const pos=strings.findIndex(p=>midi>=p&&midi<=p+12)
    if(!match&&pos<0)return
    s=match?n.s:pos;f=match?n.f:midi-strings[s]
  }
  const fret=f??(n&&n.s===s?n.f:0)
  const playing=a.mode==='learn'&&a.playing&&n&&(raw>=startBeat||delta>-.16)
  const inTime=waitingMode()?a.waiting||Math.abs(delta)<.18:Math.abs(delta)<=(stamp?.23:.175)
  const hit=playing&&match&&inTime
  if(midi==null)rack.play(strings[s]+fret,ctx.currentTime,hit?Math.max(.23,n.d*sec()):1.35,1,'player',s)
  if(!a.saved&&(a.playing||a.mode==='free'))a.picks++
  view.strike(s,fret,hit)
  lastNote=(s+1)+' 弦 · '+(fret?fret+' 品':'空弦')+' <b>'+midiName(strings[s]+fret)+'</b>'
  if(!playing)return
  if(hit){
    a.marks.set(n,'hit');a.hits++;a.combo++;a.best=Math.max(a.combo,a.best)
    feedback(waitingMode()?'弹对了':Math.abs(delta)<.075?'完美':delta<0?'稍早':'稍晚',true)
    refreshTarget()
    if(a.waiting)begin(false,true)
  }else{
    a.combo=0;a.wrong++
    feedback(!inTime&&delta<0?'太早了':match?'太晚了':midi!=null?'音高不符':s!==n.s?'换到 '+(n.s+1)+' 弦':'第 '+n.f+' 品')
  }
  updateStats()
}
function onKey(e){
  if(e.key==='Escape'&&!pop.hidden){hidePop();return}
  if(e.ctrlKey||e.altKey||e.metaKey||modal.open||e.isComposing)return
  const code=e.code
  if(e.target.closest('input:not([type=range]),select')&&code!=='Space')return
  if(e.target.matches('input[type=range]')&&code.startsWith('Arrow'))return
  if(!pop.hidden&&code==='Space'&&pop.contains(e.target))return
  const s=keys.indexOf(code.slice(3))
  if(['Space','ArrowLeft','ArrowRight','KeyM','KeyF','KeyR'].includes(code)||code.startsWith('Digit')||code==='Minus'||code==='Equal'||(code.startsWith('Key')&&s>=0))e.preventDefault()
  if(e.repeat)return
  if(code==='Space'){hidePop();togglePlay()}
  if(code==='KeyM')$('click').click()
  if(code==='KeyR')seek(a.loop?.[0]??0)
  if(code==='KeyF')$('full').click()
  if(code==='ArrowLeft'||code==='ArrowRight')skip(code==='ArrowLeft'?-1:1)
  if(code.startsWith('Digit')||['Minus','Equal'].includes(code)){
    held.push({code,f:code==='Minus'?11:code==='Equal'?12:code==='Digit0'?10:Number(code.at(-1))})
  }
  if(code.startsWith('Key')&&s>=0)pluck(s,held.at(-1)?.f)
}
document.addEventListener('keydown',onKey)
document.addEventListener('keyup',e=>held=held.filter(v=>v.code!==e.code))
window.addEventListener('blur',()=>held=[])
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();stopMic()}})
window.addEventListener('pagehide',()=>{pause();stopMic();storeSession()})
function point(e){
  const r=e.currentTarget.getBoundingClientRect()
  return [e.clientX-r.left,e.clientY-r.top]
}
const pointers=new Map()
function finger(e){
  const [x,y]=point(e),b=view.neck
  if(!b||y<b.y0-3||y>b.y1+3)return null
  const s=clamp(Math.round((y-b.top)/b.row),0,5)
  const f=x<b.cap||x>b.right?undefined:clamp(b.edges.findIndex(v=>x<=v),0,12)
  return {s,f}
}
$('board').onpointerdown=e=>{
  const p=finger(e);if(!p)return
  $('board').setPointerCapture(e.pointerId);pointers.set(e.pointerId,p)
  pluck(p.s,p.f)
}
$('board').onpointermove=e=>{
  const p=finger(e),last=pointers.get(e.pointerId)
  view.hover=p?.f!=null&&e.pointerType==='mouse'?p:null
  visual()
  if(last&&p&&(p.s!==last.s||p.f!==last.f)){
    const sign=Math.sign(p.s-last.s)
    if(sign)for(let i=last.s+sign;i!==p.s;i+=sign)pluck(i,p.f)
    pluck(p.s,p.f);pointers.set(e.pointerId,p)
  }
}
$('board').onlostpointercapture=e=>pointers.delete(e.pointerId)
$('board').onpointerleave=()=>{view.hover=null;visual()}
$('staff').onpointerdown=e=>{
  const [x,y]=point(e),tab=view.tab
  const t=tab.targets.find(t=>Math.abs(t.x-x)<tab.nw*.58&&Math.abs(t.y-y)<=tab.row*.52)
  if(t){
    if(!a.playing)seek(t.n.beat)
    pluck(t.n.s,t.n.f)
  }else if(x<tab.left)pluck(clamp(Math.round((y-tab.top)/tab.row),0,5))
  else if(!a.playing)seek(Math.max(0,Math.round((tab.pos+(x-tab.head)/tab.dx)*2)/2))
}
let scrub=false,resume=false
const wave=$('waveform')
function scrubTo(e){
  const fraction=clamp(point(e)[0]/wave.clientWidth,0,1)
  seek(fraction*a.total)
}
wave.onpointerdown=e=>{resume=a.playing;pause();scrub=true;wave.setPointerCapture(e.pointerId);scrubTo(e)}
wave.onpointermove=e=>{view.waveHover=point(e)[0];if(scrub)scrubTo(e);visual()}
wave.onpointerleave=()=>{view.waveHover=-1;visual()}
wave.onlostpointercapture=()=>{if(scrub&&resume&&a.beat<a.total)begin();scrub=false}
$('play').onclick=togglePlay
$('prev').onclick=()=>skip(-1)
$('next').onclick=()=>skip(1)
$('volume').oninput=e=>{mix.master=Number(e.target.value)/100;applyMix()}
$('mute').onclick=()=>{if(mix.master){previousVolume=mix.master;mix.master=0}else mix.master=previousVolume;applyMix()}
$('click').onclick=()=>{
  a.click=!a.click;$('click').classList.toggle('on',a.click);$('click').setAttribute('aria-pressed',a.click)
  if(a.click&&!a.playing){audio();rack.click(ctx.currentTime,true)}
  toast('节拍器已'+(a.click?'开启':'关闭'))
}
$('full').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{toast('此浏览器不支持全屏显示')}
}
document.onfullscreenchange=()=>{$('full').innerHTML=icon(document.fullscreenElement?'exit':'full');$('full').title=document.fullscreenElement?'退出全屏':'全屏'}
$$('[data-mode]').forEach(el=>el.onclick=()=>setMode(el.dataset.mode))


// Menus are anchored to their control, and the score stays visible below them.
function hidePop(){
  pop.hidden=true;pop.replaceChildren()
  if(popSource)popSource.setAttribute('aria-expanded','false')
  popSource=null
}
function panel(id,html){
  const button=$(id)
  if(popSource===button){hidePop();return false}
  hidePop()
  popSource=button;button.setAttribute('aria-expanded','true')
  pop.innerHTML=html;pop.hidden=false
  const r=button.getBoundingClientRect()
  pop.style.left=clamp(r.left+r.width/2-pop.offsetWidth/2,12,innerWidth-pop.offsetWidth-12)+'px'
  pop.style.top=clamp(r.top>pop.offsetHeight+24?r.top-pop.offsetHeight-10:r.bottom+10,8,innerHeight-pop.offsetHeight-10)+'px'
  pop.querySelector('button,input,select')?.focus({preventScroll:true})
  return true
}
document.addEventListener('pointerdown',e=>{if(!pop.hidden&&!pop.contains(e.target)&&!popSource.contains(e.target))hidePop()})
window.addEventListener('resize',hidePop)
function menu(id,items,current,select,note=''){
  if(!panel(id,items.map(([val,name])=>'<button class="option '+(val===current?'chosen':'')+'" data-value="'+val+'">'+name+(val===current?icon('check'):'')+'</button>').join('')+(note?'<p class="small">'+note+'</p>':'')))return
  $$('#popover .option').forEach(btn=>btn.onclick=()=>{const val=btn.dataset.value;hidePop();select(val)})
}
$('speed').onclick=()=>menu('speed',[.5,.65,.75,.85,1,1.15,1.25,1.5].map(v=>[v,v===1?'1.0× 原速':v+'×']),a.speed,val=>{
  const go=a.playing
  pause();a.speed=+val;$('rate').textContent=(a.speed===1?'1.0':val)+'×';if(go)begin()
})
$('tone').onclick=()=>menu('tone',Object.entries(tones),a.tone,t=>{
  setTone(t)
  if(!a.playing){audio();rack.play(52,ctx.currentTime,.62,.8);view.strike(3,2)}
})
$('loop').onclick=()=>{
  const first=a.loop?a.loop[0]/4+1:Math.floor(Math.min(a.total-.001,a.beat)/4)+1
  const last=a.loop?Math.ceil(a.loop[1]/4):Math.min(first+3,a.song.bars)
  const field=(id,v)=>'<input id="'+id+'" type="number" min="1" max="'+a.song.bars+'" value="'+v+'">'
  if(!panel('loop','<h3>循环练习</h3><label class="pair">起始小节 '+field('from',first)+'</label><label class="pair">结束小节 '+field('to',last)+'</label><div class="actions"><button id="loop-off">'+(a.loop?'关闭循环':'全曲循环')+'</button><button class="primary" id="loop-on">应用</button></div>'))return
  function setLoop(loop){
    hidePop()
    const restart=wrapped&&a.playing
    if(restart)pause()
    a.loop=loop
    $('loop').classList.toggle('on',!!loop)
    if(loop){seek(loop[0]);toast('循环第 '+(loop[0]/4+1)+' 至 '+Math.ceil(loop[1]/4)+' 小节')}
    else{toast('已关闭循环');visual()}
    if(restart)begin()
  }
  $('loop-off').onclick=()=>setLoop(a.loop?null:[0,a.total])
  $('loop-on').onclick=()=>{
    const from=+$('from').value,to=+$('to').value
    if(!Number.isInteger(from)||!Number.isInteger(to)||from<1||from>to||to>a.song.bars){toast('请输入 1 至 '+a.song.bars+' 之间的起止小节');return}
    setLoop([(from-1)*4,Math.min(to*4,a.total)])
  }
}
$('mix').onclick=()=>{
  const labels={backing:'伴奏',guide:'示范吉他',player:'我的吉他',click:'节拍器'}
  if(!panel('mix','<h3>混音器</h3>'+Object.entries(labels).map(([k,l])=>'<label class="pair mix">'+l+'<input type="range" min="0" max="100" data-mix="'+k+'" style="--pct:'+mix[k]*100+'%" value="'+mix[k]*100+'"></label>').join('')+'<p class="small">跟弹时可在练习设置里关闭示范吉他。</p>'))return
  $$('#popover input').forEach(el=>el.oninput=()=>{mix[el.dataset.mix]=el.value/100;el.style.setProperty('--pct',el.value+'%');applyMix()})
}
function showModal(title,html,cls=''){
  hidePop();pause();held=[]
  $('dialog-title').textContent=title
  $('content').innerHTML=html;modal.className=cls
  if(!modal.open)modal.showModal()
  $('content').scrollTop=0
}
function closeModal(){
  aborter?.abort();aborter=null;modal.close()
}
$('close').onclick=closeModal
modal.addEventListener('cancel',e=>{e.preventDefault();closeModal()})
modal.addEventListener('click',e=>{
  const r=modal.getBoundingClientRect()
  if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))closeModal()
})
$('studio').onclick=()=>{hidePop();toast(hints[a.mode])}
$('prefs').onclick=()=>{
  const line=(key,name,desc)=>'<label class="pair setting"><span><b>'+name+'</b><small>'+desc+'</small></span><input role="switch" type="checkbox" data-pref="'+key+'" '+(prefs[key]?'checked':'')+'></label>'
  showModal('练习设置',line('wait','等我弹对','伴奏在每个音停下，弹对后继续。')+
    line('count','开始前预备两拍','从头跟弹时听两声预备拍。')+
    line('guide','跟弹时播放示范吉他','仅适用于内置曲目的常规键盘跟弹。')+
    '<p class="small">等待练习、真琴输入和本地音乐跟弹会自动静音示范吉他。切到示范演奏可试听旋律。</p><div class="actions"><button class="primary" id="pref-done">完成</button></div>')
  $$('#content [data-pref]').forEach(el=>el.onchange=()=>{
    prefs[el.dataset.pref]=el.checked;save('prefs',prefs);applyMix();refreshTarget()
  })
  $('pref-done').onclick=()=>{closeModal();if(a.mode==='learn'&&prefs.wait)toast('伴奏会等你弹对后继续')}
}
function library(){
  const catalog=localSong?[...guitarSongs,localSong]:guitarSongs
  showModal('曲库',catalog.map((s,i)=>'<button class="track '+(s===a.song?'selected':'')+'" data-track="'+i+'">'+
    '<span class="art" style="background-position:'+art(s)+'"></span><span class="track-name"><b>'+escape(s.title)+'</b><small>'+escape(s.subtitle)+' · '+escape(s.genre)+'</small></span>'+
    '<span class="level l'+s.level+'">'+level(s.level)+'</span><span class="track-bpm">'+s.bpm+' BPM</span><span>'+fmt(duration(s))+'</span></button>').join('')+
    '<button id="add-local">'+icon('upload')+' 导入本地音乐</button>','library')
  $$('[data-track]').forEach(btn=>btn.onclick=()=>{closeModal();loadSong(catalog[btn.dataset.track])})
  $('add-local').onclick=importModal
}
for(const id of ['library','cover','select-song'])$(id).onclick=library
$('history').onclick=()=>{
  const current=sessionRow()
  const rows=current?[current,...history]:history
  showModal('练习记录',rows.length?'<p class="small">最近 '+rows.length+' 次练习 · 本机保存</p>'+rows.map(r=>{
    const d=new Date(r.time)
    return '<div class="record"><div class="track-name"><b>'+escape(r.song)+'</b><small>'+pad(d.getMonth()+1)+'/'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes())+' · '+(r.wait&&r.mode==='learn'?'等待练习':modes[r.mode])+' · '+r.rate+'×</small></div><span>'+(r.mode==='free'?r.picks+' 次拨弦':(r.score??0)+'% · '+r.combo+' 连击')+'</span><span>'+fmt(r.duration)+'</span></div>'
  }).join(''):'<div class="empty">'+icon('chart')+'<h3>还没有练习记录</h3><p>跟弹一段旋律后，这里会显示准确率和最高连击。</p></div>','library')
}
function result(){
  showModal('练习完成','<div class="finish"><span class="art" style="background-position:'+art(a.song)+'"></span><h3>'+escape(a.song.title)+'</h3><p>'+fmt(a.elapsed)+' · '+a.speed+'×</p></div>'+
    '<div class="summary"><span><b>'+(a.score??0)+'%</b>准确率</span><span><b>'+a.best+'</b>最高连击</span><span><b>'+a.hits+'</b>命中音符</span></div>'+
    '<p class="small">错过 '+a.misses+' 个音，误弹 '+a.wrong+' 次。准确率按命中次数占命中、错过与误弹总数的比例计算。</p>'+
    '<div class="actions"><button id="more">换首歌</button><button class="primary" id="again">再练一次</button></div>')
  $('again').onclick=()=>{closeModal();seek(0);togglePlay()}
  $('more').onclick=library
}
$('guide').onclick=()=>{
  showModal('操作指南',
    '<div class="instruction"><h3>1　先听，再跟弹</h3><p>从曲库选歌。选「示范演奏」听主旋律，切回「跟弹练习」后按 <kbd>空格</kbd> 开始或暂停。音符到达橙线时，按左侧亮起的字母键，或点击指板上的亮点。</p>'+
    '<h3>2　看懂六线谱</h3><p>从上到下是一弦到六弦，由高到低。数字是品位，0 表示空弦。上方是和弦名，音符右侧的横线提示延音。</p>'+
    '<div class="keytable">'+[...keys].map((k,i)=>'<div><kbd>'+k+'</kbd><b>'+(i+1)+' 弦</b>'+midiName(strings[i])+'</div>').join('')+'</div>'+
    '<h3>3　练习指法</h3><p>键盘跟弹会自动选择目标品位。也可以直接按指板，或在琴弦上滑动扫弦。自由弹奏时，字母键默认弹空弦。按住 <kbd>1</kbd> 至 <kbd>9</kbd>、<kbd>0</kbd>、<kbd>-</kbd>、<kbd>=</kbd> 可指定第 1 至 12 品。</p>'+
    '<h3>4　反复练习难点</h3><p>在右上角设置中开启「等我弹对」，或用下方的倍速和循环按钮慢练。按 <kbd>←</kbd> <kbd>→</kbd> 切小节，<kbd>R</kbd> 回到开头，<kbd>M</kbd> 切换节拍器，<kbd>F</kbd> 切换全屏。</p>'+
    '<p>点击「键盘输入」可切换真琴单音识别，建议戴耳机。若使用本地音乐，自动生成的简化谱仅供跟弹参考。</p></div>','guide')
}
$('full-sheet').onclick=()=>{
  const song=a.song, current=Math.floor(a.beat/4)
  let html='<p class="small">'+escape(song.title)+' · '+song.bpm+' BPM · 4/4　点击小节跳转练习</p><div class="bars">'
  const tuning='eBGDAE'
  for(let b=0;b<song.bars;b++){
    const section=song.sections.find(s=>s.bar===b)
    if(section)html+='<h3>'+escape(section.name)+'</h3>'
    const notes=song.notes.slice(indexAt(song.notes,b*4),indexAt(song.notes,(b+1)*4))
    html+='<button data-bar="'+b+'" class="measure '+(b===current?'selected':'')+'"><span class="mark">'+(b+1)+'　<b>'+escape(song.chords[b]?.name??'')+'</b></span>'
    for(let s=0;s<6;s++){
      html+='<span class="string"><small>'+tuning[s]+'</small>'+notes.filter(n=>n.s===s).map(n=>'<b style="left:'+((n.beat-b*4)*23+3)+'%">'+n.f+'</b>').join('')+'</span>'
    }
    html+='</button>'
  }
  showModal('完整曲谱',html+'</div>','full-sheet')
  $$('[data-bar]').forEach(el=>el.onclick=()=>{closeModal();seek(Number(el.dataset.bar)*4)})
  $('content').querySelector('.selected')?.scrollIntoView({block:'nearest'})
}


// Imported audio stays in this tab. A media element preserves its original
// pitch at slower playback rates; its clock becomes the transport reference.
function importModal(){
  showModal('导入音乐','<label class="drop" id="drop">'+icon('upload')+'<b id="file-name">点击选择或拖入音乐文件</b><small>MP3、WAV、M4A、OGG 等浏览器可播放的格式</small><input id="file" type="file" accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac,.aac"></label>'+
    '<label class="pair">速度（BPM）<input id="bpm" type="number" min="30" max="300" step="any" placeholder="自动识别"></label>'+
    '<p class="small">在本机分析，按 4/4 拍生成简化的单音练习谱。复杂和弦、人声或变速可能影响结果。关闭页面后需重新导入。</p>'+
    '<progress id="progress" hidden max="1"></progress><p id="import-status" role="status"></p>'+
    '<div class="actions"><button id="cancel">取消</button><button id="analyse" class="primary" disabled>生成练习谱</button></div>')
  let file,busy=false
  function select(f){
    if(!f||busy)return
    file=f;$('file-name').textContent=f.name;$('analyse').disabled=false;$('import-status').textContent=''
  }
  $('file').onchange=e=>select(e.target.files[0])
  $('drop').ondragover=e=>e.preventDefault()
  $('drop').ondrop=e=>{e.preventDefault();select(e.dataTransfer.files[0])}
  $('cancel').onclick=closeModal
  $('analyse').onclick=async()=>{
    if(!file||busy)return
    const bpm=Number($('bpm').value)
    if(bpm&&(bpm<30||bpm>300)){$('import-status').textContent='请输入 30 至 300 之间的速度';return}
    busy=true;$('analyse').disabled=true;$('bpm').disabled=true;$('file').disabled=true
    $('progress').hidden=false;$('progress').value=0;$('import-status').textContent='正在读取音乐…'
    audio()
    aborter=new AbortController()
    const signal=aborter.signal
    let url
    try{
      const raw=await file.arrayBuffer()
      if(signal.aborted)return
      const decoded=await ctx.decodeAudioData(raw)
      if(signal.aborted)return
      const song=await analyseGuitarTrack(decoded,file.name.replace(/\.[^.]+$/,''),{bpm,signal,onProgress:value=>{
        $('progress').value=value;$('import-status').textContent='正在分析节奏和音高　'+Math.round(value*100)+'%'
      }})
      if(signal.aborted)return
      url=URL.createObjectURL(file)
      const source=new Audio()
      source.preload='auto';source.preservesPitch=true
      await new Promise((resolve,reject)=>{
        source.onloadedmetadata=resolve
        source.onerror=()=>reject(new Error('无法播放这个文件，请尝试 MP3 或 WAV 格式'))
        source.src=url
      })
      if(signal.aborted){URL.revokeObjectURL(url);return}
      const node=ctx.createMediaElementSource(source)
      node.connect(rack.backingInput)
      localSource?.disconnect();if(blob)URL.revokeObjectURL(blob)
      media=source;blob=url;localSong=song;localSource=node
      closeModal();loadSong(song);toast('已生成 '+song.notes.length+' 个练习音符 · '+song.bpm+' BPM')
    }catch(err){
      if(url&&blob!==url)URL.revokeObjectURL(url)
      if(signal.aborted)return
      $('import-status').textContent=err.name==='EncodingError'?'无法读取音频，请换一个可播放的文件。':err.message
      busy=false;$('progress').hidden=true;$('analyse').disabled=false;$('file').disabled=false;$('bpm').disabled=false
    }
  }
}
$('upload').onclick=importModal
function stopMic(){
  mic?.stop();mic=null;micOn=false
  $('input').classList.remove('on')
  $('input').querySelector('i').innerHTML=icon('keyboard')
  $('input-name').textContent='键盘输入'
  applyMix()
}
function startMic(){
  showModal('真琴输入','<div class="instruction"><p>使用麦克风或默认音频接口识别吉他单音。请佩戴耳机，避免伴奏被误判。标准调弦，音域 E2 至 E5。</p><p>声音仅在本机实时分析，不保存录音。切回键盘、切到示范演奏或离开页面时会停止收音。</p></div>'+
    '<p id="mic-status" role="status"></p><div class="actions"><button id="cancel">取消</button><button id="start-mic" class="primary">启用麦克风</button></div>')
  $('cancel').onclick=closeModal
  $('start-mic').onclick=async()=>{
    audio()
    $('start-mic').disabled=true;$('mic-status').textContent='等待麦克风授权…'
    const pending=mic=new GuitarMic(ctx,{
      onNote:(m,confidence,t)=>{if(micOn)pluck(0,0,m,t)},
      onMeter:(v,m)=>{if(micOn)$('input-name').textContent=m==null?'真琴输入':'真琴 · '+midiName(Math.round(m))},
      onEnd:()=>{stopMic();toast('麦克风已断开，已切回键盘输入')}
    })
    try{
      if(!await pending.start()||!modal.open||mic!==pending){pending.stop();return}
      micOn=true
      if(a.mode==='demo')setMode('learn')
      $('input').classList.add('on');$('input').querySelector('i').innerHTML=icon('mic')
      $('input-name').textContent='真琴输入'
      applyMix();closeModal();toast('真琴单音识别已开启')
    }catch(e){
      if(mic!==pending||!modal.open)return
      $('start-mic').disabled=false
      $('mic-status').textContent=e.name==='NotAllowedError'?'未获得麦克风权限，请检查浏览器设置。':e.name==='NotFoundError'?'未检测到麦克风或音频接口。':e.message
    }
  }
}
modal.onclose=()=>{if(mic&&!micOn)stopMic()}
$('input').onclick=()=>menu('input',[['keys','键盘输入'],['mic','真琴输入']],micOn?'mic':'keys',v=>{
  if(v==='keys')stopMic()
  else if(!micOn)startMic()
},micOn?'正在收音，选择键盘输入可关闭麦克风。':'真琴输入使用麦克风识别单个音高。')
loadSong(guitarSongs[0])
requestAnimationFrame(frame)
})()
