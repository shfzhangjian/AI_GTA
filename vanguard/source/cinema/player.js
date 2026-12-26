'use strict'
const $=id=>document.getElementById(id)
const v=document.querySelector('video'), cover=$('cover'), stage=$('screen'), list=$('list')
const parts=[[0,'零时'],[299,'第十五秒'],[533,'借一条跑道'],[824,'六点十分'],[1172,'半公里'],[1518,'回程']]
const films={
 feature:{label:'正片',duration:2058,teaser:'四场演习准时结束。第一声空袭警报，响在四个圈之外。',entries:parts},
 trailer:{label:'预告片',duration:180,teaser:'一纸渡轮征用令，比演习结束的保证早了七分钟。',entries:[[0,'征兆'],[26,'零时空袭'],[50,'海燕四号'],[73,'征用令'],[102,'半公里'],[130,'外海齐射'],[157,'空舱']]}
}
const online='https://shfzhangjian.github.io/AI_GTA/vanguard/cinema/'
const base=location.protocol==='file:'?online:new URL('.',location.href).href
const native=!!v.canPlayType('application/vnd.apple.mpegurl')
const two=n=>String(n).padStart(2,'0')
const clock=s=>two(Math.floor(s/60))+':'+two(Math.floor(s%60))
const prefix='vanguard:cinema:v1:'
function read(key){try{return localStorage.getItem(prefix+key)}catch{return null}}
function save(key,val){try{localStorage.setItem(prefix+key,String(val))}catch{}}
let id,film,entries,selected=-1,details=false,offset=0,seq=0,hls,request,ccTrack
let busyTimer,noticeTimer,previous=-1,firstFrame=false,waitingForSeek=false
let caption=read('cc')==='true'
const quality=$('quality')
quality.value=['480','720'].includes(read('quality'))?read('quality'):'auto'
function bounded(t){return Number.isFinite(+t)?Math.min(film.duration-.5,Math.max(+t,0)):0}
function notice(s){
 clearTimeout(noticeTimer)
 $('notice').textContent=s
 noticeTimer=setTimeout(()=>$('notice').textContent='',4800)
}
function busy(on){
 clearTimeout(busyTimer)
 if(!on){$('buffer').hidden=true;return}
 busyTimer=setTimeout(()=>{if($('failure').hidden&&cover.hidden)$('buffer').hidden=false},380)
}
function remember(force=false){
 if(!firstFrame||waitingForSeek||v.seeking||!isFinite(v.currentTime))return
 offset=bounded(v.currentTime)
 if(!force&&Math.floor(offset)===previous)return
 previous=Math.floor(offset)
 save(id,offset>film.duration-1?0:previous)
}
function mark(t){
 const n=entries.findLastIndex(row=>row[0]<=t+.01)
 const part=film.entries.findLastIndex(row=>row[0]<=t+.01)
 if(n<0||n===selected&&list.dataset.part===String(part))return
 selected=n
 list.dataset.part=part
 $('name').textContent=entries[n][1]
 $('eyebrow').textContent=id==='feature'?'第'+('一二三四五六'[Math.max(0,part)])+'章　/　'+clock(entries[n][0]):'预告片　/　'+clock(entries[n][0])
 $('count').textContent=two(n+1)+' / '+two(entries.length)
 for(const [j,button] of Array.from(list.children).entries()){
  if(n===j)button.setAttribute('aria-current','true')
  else button.removeAttribute('aria-current')
 }
 const b=list.children[n]
 if(b.offsetTop<list.scrollTop||b.offsetTop+b.offsetHeight>list.scrollTop+list.clientHeight)
  list.scrollTop=b.offsetTop-list.clientHeight*.3
}
function fill(){
 const detailed=id==='feature'&&details
 entries=detailed?sceneList:film.entries
 selected=-1
 $('parts').setAttribute('aria-pressed',!details)
 $('scenes').setAttribute('aria-pressed',details)
 list.replaceChildren()
 entries.forEach(([t,title],n)=>{
  const button=document.createElement('button')
  const thumb=id==='feature'&&!detailed
  button.innerHTML=thumb?'<img width="234" height="120" src="stills/'+(n+1)+'.webp" alt=""><span><b>'+title+'</b><time>'+clock(t)+'</time></span>':'<time>'+clock(t)+'</time><span>'+title+'</span>'
  button.ariaLabel=title+' '+clock(t)
  button.onclick=()=>{playFrom(t);if(matchMedia('(max-width:990px)').matches&&stage.getBoundingClientRect().top<0)stage.scrollIntoView({block:'start'})}
  list.append(button)
 })
 list.scrollTop=0
 mark(offset)
}
function label(){
 $('label').textContent=offset>=1?'从 '+clock(offset)+' 播放':'播放'+film.label
}
function stop(){
 seq++
 firstFrame=false
 waitingForSeek=false
 v.pause()
 hls?.destroy();hls=null
 if(v.hasAttribute('src')){v.removeAttribute('src');v.load()}
 v.controls=false
 busy(false)
}
function choose(key,at=null){
 if(id){remember(true);stop()}
 id=key;film=films[key]
 previous=-1
 const trailer=key==='trailer'
 offset=bounded(at??read(key))
 cover.hidden=false
 cover.classList.toggle('preview',trailer)
 $('failure').hidden=true
 $('intro').textContent=film.teaser
 $('stamp').textContent=trailer?'电影预告　·　三分钟':'三〇二六年　五月'
 $('railTitle').textContent=trailer?'预告选段':'选看章节'
 $('choices').hidden=trailer
 $('notice').textContent=''
 document.title='东陆洋纪事 · '+film.label+' ｜ 钢铁前线'
 for(const k of Object.keys(films))$(k).setAttribute('aria-pressed',key===k)
 ccTrack?.remove()
 ccTrack=null
 syncCaptions()
 label();fill()
 quality.options[0].textContent='自动'
}
function syncCaptions(){
 $('cc').setAttribute('aria-pressed',caption)
 if(!cover.hidden||!firstFrame)return
 if(caption&&!ccTrack){
  const t=document.createElement('track')
  t.kind='captions';t.srclang='zh';t.label='音效提示';t.src=base+id+'.vtt'
  t.onerror=()=>notice('音效提示加载失败，影片内的旁白字幕仍然可见。')
  v.append(t);ccTrack=t
 }
 if(ccTrack)ccTrack.track.mode=caption?'showing':'disabled'
}
function engine(){
 if(window.Hls)return Promise.resolve(window.Hls)
 return request??=new Promise((resolve,reject)=>{
  const s=document.createElement('script')
  s.src='hls.light.min.js'
  s.onload=()=>resolve(window.Hls)
  s.onerror=()=>{request=null;reject(Error('播放器加载失败，请检查网络后重试。'))}
  document.head.append(s)
 })
}
function fail(message){
 const t=offset
 stop();offset=t
 $('reason').textContent=message
 $('failure').hidden=false
 $('low').hidden=quality.value==='480'
}
function begin(ticket){
 v.play().catch(e=>{
  if(ticket!==seq||e.name==='AbortError')return
  if(e.name==='NotAllowedError'){busy(false);return}
  if(native||!hls)fail('影片暂时无法播放，请检查连接或切换画质。')
 })
}
function load(t,run=true){
 stop()
 const ticket=seq
 offset=bounded(t)
 mark(offset)
 cover.hidden=true
 $('failure').hidden=true
 v.controls=true
 busy(true)
 const root=base+'streams/'+id+'/'
 const source=root+(quality.value==='auto'?'master.m3u8':quality.value+'/index.m3u8')
 if(native){
  v.src=source
  if(offset>0)v.currentTime=offset
  if(run)begin(ticket)
  return
 }
 engine().then(H=>{
  if(ticket!==seq)return
  if(!H?.isSupported()){fail('浏览器不支持 HLS 视频。请使用新版 Safari、Chrome 或 Edge。');return}
  const h=hls=new H({
   startPosition:offset,startLevel:quality.value==='720'?1:0,
   maxBufferLength:16,maxMaxBufferLength:24,backBufferLength:12,
   maxBufferSize:4800000,enableWorker:true,capLevelToPlayerSize:true,
   abrEwmaDefaultEstimate:900000
  })
  let recoveries=0
  h.on(H.Events.ERROR,(_,data)=>{
   if(!data.fatal||ticket!==seq)return
   if(data.type===H.ErrorTypes.MEDIA_ERROR&&recoveries++<1){h.recoverMediaError();return}
   fail(data.type===H.ErrorTypes.NETWORK_ERROR?'影片加载中断，可以从当前进度重试。':'播放中断，请重试或切换画质。')
  })
  h.on(H.Events.LEVEL_SWITCHED,(_,data)=>{
   if(ticket!==seq)return
   const height=h.levels[data.level]?.height
   quality.options[0].textContent=height?'自动 · '+height+'p':'自动'
  })
  h.on(H.Events.MANIFEST_PARSED,()=>{
   if(ticket!==seq)return
   if(quality.value!=='auto')h.loadLevel=h.levels.findIndex(l=>l.height===Number(quality.value))
  })
  h.loadSource(root+'master.m3u8')
  h.attachMedia(v)
  if(run)begin(ticket)
 }).catch(e=>{if(ticket===seq)fail(e.message)})
}
function playFrom(t){
 t=bounded(t)
 if(!cover.hidden&&firstFrame&&$('failure').hidden&&v.readyState>=1){
  waitingForSeek=true;offset=t;mark(t)
  busy(true)
  v.currentTime=t
  begin(seq)
 }else load(t)
}
v.addEventListener('loadedmetadata',()=>{
 if(native&&offset>0&&Math.abs(v.currentTime-offset)>.6)v.currentTime=offset
})
v.addEventListener('loadeddata',()=>{
 if(!cover.hidden||!$('failure').hidden)return
 firstFrame=true;syncCaptions();busy(false)
})
v.addEventListener('timeupdate',()=>{
 if(!firstFrame||waitingForSeek||v.seeking)return
 remember();mark(offset)
})
v.addEventListener('seeking',()=>busy(true))
v.addEventListener('seeked',()=>{waitingForSeek=false;busy(false);remember(true);mark(offset)})
v.addEventListener('waiting',()=>{if(firstFrame&&!v.paused)busy(true)})
v.addEventListener('playing',()=>busy(false))
v.addEventListener('canplay',()=>busy(false))
v.addEventListener('pause',()=>remember(true))
v.addEventListener('error',()=>{if(native&&v.error&&v.hasAttribute('src'))fail('影片无法加载，请检查网络或切换画质。')})
v.addEventListener('ended',()=>{save(id,0);choose(id,0);save(id,0);$('label').textContent='重新播放'})
document.addEventListener('visibilitychange',()=>{if(document.hidden)remember(true)})
window.addEventListener('pagehide',()=>{remember(true);v.pause()})
quality.onchange=()=>{
 save('quality',quality.value)
 if(!cover.hidden)return
 if(!firstFrame||!hls){load(offset,!firstFrame||!v.paused);return}
 hls.nextLevel=quality.value==='auto'?-1:hls.levels.findIndex(l=>l.height===Number(quality.value))
}
$('retry').onclick=()=>load(offset)
$('low').onclick=()=>{quality.value='480';quality.onchange()}
$('reset').onclick=()=>playFrom(0)
$('cc').onclick=()=>{caption=!caption;save('cc',caption);syncCaptions();notice(caption?'已开启战场音效字幕。':'已关闭音效字幕。')}
cover.onclick=()=>playFrom(offset)
for(const key of ['parts','scenes'])$(key).onclick=()=>{details=key==='scenes';fill()}
for(const key of Object.keys(films))$(key).onclick=()=>{
 if(id===key)return
 const loc=new URL(location.href)
 if(key==='feature')loc.searchParams.delete('film')
 else loc.searchParams.set('film',key)
 loc.hash=''
 history.replaceState(null,'',loc)
 choose(key)
}
$('share').onclick=async()=>{
 const url=new URL(location.protocol==='file:'?online:location.href)
 url.search=id==='feature'?'':'?film=trailer'
 url.hash='t='+Math.floor(offset)
 try{await navigator.clipboard.writeText(url.href);notice('已复制 '+clock(offset)+' 的播放链接。')}
 catch{notice(url.href)}
}
const back=$('home')
if(document.referrer){
 const link=new URL(document.referrer),game=new URL('../',location.href)
 if(link.origin===game.origin&&[game.pathname,game.pathname+'index.html'].includes(link.pathname)){
  back.href=link.href
  if(history.length>1)back.onclick=e=>{if(!e.ctrlKey&&!e.metaKey){e.preventDefault();history.back()}}
 }
}
function wideFallback(){stage.classList.add('cinema-mode')}
$('close-full').onclick=()=>{
 stage.classList.remove('cinema-mode')
 if(document.fullscreenElement)document.exitFullscreen()
 else if(document.webkitFullscreenElement)document.webkitExitFullscreen()
}
$('full').onclick=async()=>{
 if(!cover.hidden)playFrom(offset)
 try{
  if(stage.requestFullscreen)await stage.requestFullscreen()
  else if(stage.webkitRequestFullscreen)stage.webkitRequestFullscreen()
  else if(v.webkitEnterFullscreen&&v.readyState>=1)v.webkitEnterFullscreen()
  else wideFallback()
 }catch{wideFallback()}
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&stage.classList.contains('cinema-mode'))$('close-full').click()
 if(e.target.closest('button,select,a,video')||e.metaKey||e.ctrlKey||e.altKey)return
 if(e.code==='Space'){e.preventDefault();if(!cover.hidden)playFrom(offset);else if(v.paused)begin(seq);else v.pause()}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();playFrom(offset+(e.key==='ArrowRight'?10:-10))}
 if(e.key==='f'||e.key==='F')$('full').click()
})
function fromURL(){
 const loc=new URL(location.href)
 const tag=new URLSearchParams(loc.hash.slice(1))
 const key=loc.searchParams.get('film')==='trailer'?'trailer':'feature'
 const chapter=Number(tag.get('chapter'))
 const t=tag.get('t')??films[key].entries[chapter-1]?.[0]??null
 if(key==='feature'&&t!==null)details=sceneList.some(([s])=>s===Number(t))&&!parts.some(([s])=>s===Number(t))
 choose(key,t)
}
window.addEventListener('hashchange',fromURL)
fromURL()
if(!native)engine().catch(()=>{})
