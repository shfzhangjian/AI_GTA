import {decodeTrack,tuneTrack,MAX_TRACK_BYTES} from './beatmap.js'
import {tracks} from './rhythm.js'

const native=window.webkit?.messageHandlers?.beatShift
const msg=action=>native.postMessage(action)
const numTime=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')
const limit='请选用不超过 32 MB 的音频'
const ext=s=>s.replace(/\.[a-z0-9]{1,6}$/i,'').trim().replace(/[\u0000-\u001f]/g,'').slice(0,34)||'我的音乐'
const template=`
<div class="sheetTitle"><span class="micro">MUSIC LAB</span><h2>选择音乐</h2></div>
<div class="builtIns"></div>
<div class="sourceRow">
  <button class="fileOpen soft"><svg><use href="#ic-file"/></svg> 本地音乐</button>
  <input type="file" id="audioFile" accept="audio/*,.aac,.wav,.mp3,.m4a,.aif,.aiff,.flac" hidden>
  <button class="urlOpen soft"><svg><use href="#ic-globe"/></svg> 网络音乐</button>
</div>
<form class="urlForm" hidden><div class="inline"><input type="url" aria-label="音乐直链" placeholder="https://…/music.mp3" inputmode="url" autocomplete="off" autocapitalize="none" spellcheck="false" required><button class="warm">载入</button></div>
<p>粘贴可直接播放的 HTTPS 音频链接。音乐平台的歌单和分享页无法读取。</p></form>
<p class="hint">支持 MP3、M4A、WAV 等音频，4 秒至 10 分钟，最大 32 MB。音乐仅在本机处理。</p>
<div class="infoLine" role="status"></div>
<section class="tuning" hidden>
<div class="tuneTitle"><strong></strong><small></small></div>
<button class="scope" type="button" aria-label="点选音乐起点"><span class="wave"></span><b></b><i></i></button>
<div class="tuneGrid">
<label>速度 · BPM<input type="number" class="rate" min="70" max="180" step="0.01" inputmode="decimal"></label>
<label>首拍 · 秒<input class="first" type="number" min="0" step="0.001" inputmode="decimal"></label>
<button class="soft tapBpm">点按测速</button>
</div>
<div class="fine"><button data-shift="-.05">− 50 ms</button><button data-shift=".05">+ 50 ms</button><button class="resetTempo">恢复检测值</button></div>
<p class="clipInfo"></p>
<div class="sourceRow"><button class="soft audition"><i></i><span>听节拍</span></button><button class="warm applyMusic">使用这首歌</button></div>
</section>`

async function browserBytes(url,signal){
  let response
  try{response=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'})}
  catch{throw new Error('无法读取音频，请检查网络和链接。若网站不允许跨域读取，可改选本地文件。')}
  if(!response.ok||response.headers.get('content-type')?.includes('text/html'))throw new Error('无法载入，请使用公开音频直链。')
  if(Number(response.headers.get('content-length'))>MAX_TRACK_BYTES)throw new Error(limit)
  if(!response.body)return response.arrayBuffer()
  const reader=response.body.getReader(),chunks=[]
  let bytes=0
  for(;;){
    const {done,value}=await reader.read()
    if(done)break
    bytes+=value.byteLength
    if(bytes>MAX_TRACK_BYTES){reader.cancel();throw new Error(limit)}
    chunks.push(value)
  }
  return new Blob(chunks).arrayBuffer()
}
async function nativeBytes(url,signal){
  const id=Math.random().toString(36).slice(2)
  const abort=()=>msg({action:'discardMusic',id}).catch(()=>{})
  signal.addEventListener('abort',abort,{once:true})
  try{
    const meta=await msg({action:'getMusic',url,id})
    if(!meta)return null
    if(meta.error)throw new Error(meta.error)
    if(!meta.size||meta.size>MAX_TRACK_BYTES)throw new Error(limit)
    const data=new Uint8Array(meta.size)
    for(let offset=0;offset<meta.size;){
      if(signal.aborted)throw new Error('已取消')
      const raw=atob(await msg({action:'musicChunk',id,offset:String(offset)}))
      if(!raw.length)throw new Error('读取文件时出错')
      for(let i=0;i<raw.length;i++)data[offset++]=raw.charCodeAt(i)
    }
    return {bytes:data.buffer,title:ext(meta.name||'我的音乐')}
  }finally{signal.removeEventListener('abort',abort);abort()}
}

export function musicLibrary({enableSound,audio,audioHint,select,stop}){
  const box=document.querySelector('#musicDialog')
  box.querySelector('section').innerHTML=template
  const $=q=>box.querySelector(q)
  let live,working,ctrl,generation=0,playing=false,cancelAt,source,bus,beatStart=0,raf,taps=[]
  function halt(){
    if(!playing)return
    playing=false
    cancelAnimationFrame(raf);clearTimeout(cancelAt)
    try{source?.stop()}catch{}
    bus?.disconnect()
    $('.audition span').textContent='听节拍';$('.audition').classList.remove('lit')
    $('.scope > i').hidden=true
  }
  const info=(s,error=false)=>{$('.infoLine').textContent=s;$('.infoLine').classList.toggle('bad',error)}
  function update(){
    halt()
    const min=Math.max(70,Math.ceil(240/live.duration))
    const bpm=Math.max(min,Math.min(180,+$('.rate').value||live.bpm))
    working=tuneTrack(live,bpm,+$('.first').value||0)
    $('.rate').value=working.bpm;$('.first').value=working.offset
    $('.first').max=Math.max(0,live.duration-240/working.bpm)
    $('.scope b').style.left=100*working.offset/live.duration+'%'
    $('.clipInfo').textContent=(working.confidence<.3?'节拍不明显，可手动调整。':'')+(working.loopBeats<128?'选段共 '+working.loopBeats+' 拍，将循环至 128 拍。':'从首拍起使用 128 拍，约 '+Math.round(128*60/working.bpm)+' 秒。')
  }
  function mount(song){
    live=song;taps=[]
    $('.tuning').hidden=!song
    $('.hint').hidden=!!song
    if(!song)return
    $('.tuneTitle strong').textContent=song.title
    $('.tuneTitle small').textContent=numTime(song.duration)
    $('.rate').value=song.bpm;$('.first').value=song.offset
    $('.wave').replaceChildren(...Array.from(song.wave,n=>{
      const elem=document.createElement('i');elem.style.height=Math.max(4,n*100)+'%';return elem
    }))
    $('.scope > i').hidden=true
    update()
  }
  function stopLoading(){
    generation++
    ctrl?.abort();ctrl=null
    box.classList.remove('busySong')
    for(const btn of box.querySelectorAll('.sourceRow button,.urlForm button'))btn.disabled=false
  }
  async function load(url='',file=null){
    halt();stopLoading()
    const request=generation
    ctrl=new AbortController()
    const signal=ctrl.signal
    const timer=setTimeout(()=>{if(request===generation&&url){stopLoading();info('载入超时，请换一个链接',true)}},60000)
    box.classList.add('busySong')
    for(const btn of box.querySelectorAll('.sourceRow button,.urlForm button'))btn.disabled=true
    try{
      info(url?'正在载入网络音乐…':'正在读取音频…')
      let bytes,title
      if(file){
        if(file.size>MAX_TRACK_BYTES)throw new Error(limit)
        bytes=await file.arrayBuffer();title=ext(file.name)
      }else if(native){
        const res=await nativeBytes(url,signal)
        if(!res){if(request===generation)info('');return}
        ;({bytes,title}=res)
      }else{
        bytes=await browserBytes(url,signal)
        let name=new URL(url).pathname.split('/').pop()
        try{name=decodeURIComponent(name)}catch{}
        title=ext(name)
      }
      if(request!==generation)return
      info('正在检测鼓点和速度…')
      await new Promise(r=>setTimeout(r,20))
      const song=await decodeTrack(bytes,title)
      if(request!==generation)return
      mount(song)
      info('')
      $('.urlForm').hidden=true
      $('.urlForm input').value=''
      $('.applyMusic').scrollIntoView({block:'nearest'})
    }catch(e){if(request===generation)info(e.message||'音频无法解码，请换一首歌',true)}
    finally{clearTimeout(timer);if(request===generation)stopLoading()}
  }
  $('.fileOpen').onclick=()=>{halt();if(native)load();else $('#audioFile').click()}
  $('#audioFile').onchange=e=>{const file=e.target.files[0];e.target.value='';if(file)load('',file)}
  $('.urlOpen').onclick=()=>{halt();$('.urlForm').hidden=!$('.urlForm').hidden;if(!$('.urlForm').hidden)$('.urlForm input').focus()}
  $('.urlForm').onsubmit=e=>{
    e.preventDefault()
    let url
    try{url=new URL($('.urlForm input').value.trim())}catch{return info('请输入完整的音频链接',true)}
    const dev=!native&&url.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(url.hostname)
    if((url.protocol!=='https:'&&!dev)||url.username||url.password)return info('请使用不含登录信息的 HTTPS 音频直链',true)
    load(url.href)
  }
  $('.scope').onclick=e=>{
    const r=$('.scope').getBoundingClientRect()
    $('.first').value=Math.max(0,(e.clientX-r.left)/r.width)*live.duration
    update()
  }
  $('.first').onchange=$('.rate').onchange=update
  box.querySelectorAll('[data-shift]').forEach(b=>b.onclick=()=>{$('.first').value=+$('.first').value+Number(b.dataset.shift);update()})
  $('.resetTempo').onclick=()=>{$('.rate').value=live.detectedBpm;$('.first').value=live.detectedOffset;update();taps=[]}
  $('.tapBpm').onclick=()=>{
    const n=performance.now()
    if(n-taps.at(-1)>1200)taps=[]
    if(n-taps.at(-1)<180)return
    taps.push(n);if(taps.length>9)taps.shift()
    if(taps.length>=3){$('.rate').value=(60000*(taps.length-1)/(n-taps[0])).toFixed(1);update();info('已按 '+taps.length+' 次，速度已更新')}
    else info('跟着鼓点连续点按，至少 3 次')
  }
  $('.audition').onclick=async()=>{
    if(playing){halt();return}
    update();const expected=working
    try{
      const status=await enableSound()
      if(!box.open||expected!==working||playing)return
      if(!audio.volume||status==='zero')return info(!audio.volume?'游戏已静音，请回到首页开启声音':'请调高手机媒体音量',true)
      audioHint(status)
      const ctx=audio.ctx
      bus=ctx.createGain();bus.gain.value=.7;bus.connect(audio.output)
      source=ctx.createBufferSource();source.buffer=working.buffer;source.connect(bus)
      const step=60/working.bpm,span=Math.min(16,working.loopBeats)*step
      beatStart=ctx.currentTime+.06
      source.start(beatStart,working.offset,span)
      for(let n=0;n<Math.min(16,working.loopBeats);n++){
        const osc=ctx.createOscillator(),g=ctx.createGain(),t=beatStart+n*step
        osc.frequency.value=n%4?895:1330
        g.gain.setValueAtTime(.32,t);g.gain.exponentialRampToValueAtTime(.0001,t+.06)
        osc.connect(g);g.connect(bus);osc.start(t);osc.stop(t+.065)
      }
      playing=true;$('.audition span').textContent='停止试听'
      const line=$('.scope > i');line.hidden=false
      const tick=()=>{
        const t=Math.max(0,ctx.currentTime-beatStart)
        $('.audition').classList.toggle('lit',t%step<.13)
        line.style.left=(working.offset+t)/working.duration*100+'%'
        if(playing)raf=requestAnimationFrame(tick)
      }
      info('听提示音是否对齐鼓点，偏早或偏晚可微调首拍。')
      tick();cancelAt=setTimeout(halt,span*1000+110)
    }catch{info('播放失败，请重新点按',true)}
  }
  function done(i,song){
    halt();stopLoading()
    if(song)tracks[3]=song
    select(i);box.close()
  }
  $('.applyMusic').onclick=()=>{update();done(3,working)}
  box.querySelector('.sheetX').onclick=()=>box.close()
  box.onclose=()=>{halt();stopLoading();live=null;working=null;$('.urlForm input').value=''}
  window.addEventListener('beatshift-pause',halt)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()})
  return current=>{
    stop();info('');mount(tracks[3]);$('.urlForm').hidden=true
    $('.builtIns').replaceChildren(...tracks.slice(0,3).map((song,i)=>{
      const b=document.createElement('button')
      b.innerHTML='<b>'+song.title+'</b><small>'+song.bpm+' BPM</small>'
      b.classList.toggle('active',i===current);b.onclick=()=>done(i);return b
    }))
    box.showModal();box.querySelector('.sheet').scrollTop=0
  }
}
