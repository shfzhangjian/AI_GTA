import {race,multiplayerRace,order,tick,recover} from './physics.js'
import {tracks,trackById,trackDistance,clamp,ang,mix,mod,mapProjection,traceMap,drawMapFeatures} from './tracks.js'
import {carById,carSpec,normalizeBuild} from './garage.js'
import {garageMarkup,tracksMarkup,bindGarage,bindTracks} from './paddock.js'
import {setup} from './view.js'
import {sound} from './audio.js'
import {localWeather,weatherChoices,weatherMode,weatherLabel,weatherDescription} from './weather.js'
import {lanHost,openRoom,entryMarkup,roomMarkup,htmlText} from './lan-client.js'
const $=id=>document.getElementById(id)
const set=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value}
const options={laps:2,skill:1,solo:false,assist:true,line:true,vol:true,cam:0,car:'coast',track:'coast',weather:'track',builds:{},records:{}}
const native=window.CoastGTApp
const nativeSend=(action,details={})=>window.webkit?.messageHandlers?.coastGT?.postMessage({action,...details})
let savedNativePrefs=native?.prefs
const recordKey=(track,mode)=>mode==='track'?track.id:track.id+':'+mode
const validTime=value=>Number.isFinite(value)&&value>0
try{
 const stored=JSON.parse(native?.prefs||localStorage.getItem('coastgt-1'))??{}
 for(const key of ['solo','assist','line','vol'])if(typeof stored[key]==='boolean')options[key]=stored[key]
 if([1,2,3].includes(stored.laps))options.laps=stored.laps
 if([0,1,2].includes(stored.skill))options.skill=stored.skill
 if([0,1,2].includes(stored.cam))options.cam=stored.cam
 options.car=carById(stored.car).id;options.track=trackById(stored.track).id
 options.weather=weatherMode(stored.weather)
 for(const track of tracks)for(const [mode] of weatherChoices){
  const key=recordKey(track,mode)
  const best=stored.records?.[key]??(key==='coast'?stored.best:null)
  if(validTime(best))options.records[key]=best
 }
 if(stored.builds&&typeof stored.builds==='object')options.builds=stored.builds
}catch{}
const save=()=>{
 const prefs=JSON.stringify(options)
 try{localStorage.setItem('coastgt-1',prefs)}catch{}
 if(native&&savedNativePrefs!==prefs){nativeSend('save',{prefs});savedNativePrefs=prefs}
}
const selectedTrack=()=>trackById(options.track)
function selection(){
 const model=carById(options.car),build=normalizeBuild(model,options.builds[model.id])
 return {model,build}
}
const challenge=['休闲','标准','专家'],speeds=[.776,.917,1.065],cams=['追车视角','高位视角','引擎盖视角']
const audio=sound(),keys=new Set(),touch=new Map(),step=1/100
let session,room,invite,matchId,lastSnapshot,receivedAt,roomStatus='',lanBusy=false
const inviteCode=(new URLSearchParams(location.search).get('room')??'').toUpperCase().slice(0,5)
let game,view,viewPromise,closeGarage,state='home',page='',dtBank=0,beep=4,pre=0,clock=0,notice='',expiration=0,newBest=false,peak=0,pausedFrom='',focus,handle
const timer=s=>{
 if(!(s>=0)||s==null)return '--:--.---'
 let ms=Math.floor(s*1000),two=x=>('0'+x).slice(-2)
 return two(Math.floor(ms/60000))+':'+two(Math.floor(ms/1000)%60)+'.'+('00'+ms%1000).slice(-3)
}
function refresh(){
 $('race').setAttribute('aria-pressed',!options.solo);$('solo').setAttribute('aria-pressed',!!options.solo)
 set('intro',options.solo?'单人挑战　/　'+options.laps+' 圈　/　刷新最佳单圈':'6 辆赛车　/　'+options.laps+' 圈　/　'+challenge[options.skill]+'难度')
 const track=selectedTrack()
 set('current-car',carById(options.car).name);set('current-track',track.name)
 const title=options.weather==='track'?track.weather:weatherLabel(options.weather)
 set('track-info',trackDistance(track)+' · '+title)
 set('record',timer(options.records[recordKey(track,options.weather)]))
 $('sound').innerHTML='<svg><use href="#i-'+(options.vol?'sound':'mute')+'"/></svg>'
 $('sound').setAttribute('aria-pressed',options.vol)
 $('sound').title=options.vol?'关闭声音 (M)':'开启声音 (M)'
 save()
}
function volume(){
 options.vol=!options.vol;audio.init();audio.set(options.vol,live());refresh()
 if(live())msg(options.vol?'声音已开启':'声音已关闭')
}
$('sound').onclick=volume
$('race').onclick=()=>{options.solo=false;refresh()}
$('solo').onclick=()=>{options.solo=true;refresh()}
$('full').onclick=async()=>{
 try{
  if(document.fullscreenElement)await document.exitFullscreen()
  else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen()
  else document.documentElement.webkitRequestFullscreen()
 }catch{dialog('全屏提示','<p>当前窗口不支持全屏，请在系统浏览器中打开游戏。</p>','full')}
}
if(native||!document.fullscreenEnabled&&!document.webkitFullscreenEnabled)$('full').hidden=true
if(native?.mode==='lan'){
 $('native-offline').hidden=false
 $('native-offline').onclick=()=>{session?.close();nativeSend('offline')}
}
function dialog(title,html,id,closable=true){
 if($('modal').hidden)focus=document.activeElement
 $('modal').hidden=false;$('close').hidden=!closable
 $('modal').dataset.page=id;page=id;set('heading',title);$('content').innerHTML=html
 $('home').inert=$('hud').inert=true
 if(closable)$('close').focus()
 else $('content').querySelector('button')?.focus()
}
function hide(){
 closeGarage?.();closeGarage=null
 $('modal').hidden=true;$('home').inert=$('hud').inert=false;page=''
 if(focus&&focus.isConnected)focus.focus({preventScroll:true})
}
function close(){
 if(page==='paused')resume()
 else if(page==='finish')home()
 else if(page==='lan-room')leaveRoom()
 else if(page==='lan-pause')hide()
 else if(page==='lan-results')return
 else if(page==='help'||page==='prefs'){if(state==='paused')pauseMenu();else hide()}
 else hide()
}
$('close').onclick=close
$('modal').onclick=e=>{if(e.target===$('modal')&&!$('close').hidden)close()}
$('open-garage').onclick=()=>{
 dialog('车库与改装',garageMarkup(),'garage')
 closeGarage=bindGarage($('content'),selection,id=>{options.car=id;refresh()},(part,value)=>{
  const {model,build}=selection()
  options.builds[model.id]={...build,[part]:value};refresh()
 },()=>{delete options.builds[options.car];refresh()},close)
}
$('open-tracks').onclick=()=>{
 dialog('选择赛道',tracksMarkup(),'tracks')
 bindTracks($('content'),selectedTrack,id=>{options.track=id;refresh()},close)
}
const btn=(id,text,p=false)=>'<button class="'+(p?'primary':'action')+'" id="'+id+'">'+text+'</button>'
function prefs(){
 function row(title,key,arr){
  return '<div class="pref"><span>'+title+'</span><div>'+arr.map(([v,s])=>'<button class="choice" aria-pressed="'+(options[key]===v)+'" data-f="'+key+'" data-v="'+v+'">'+s+'</button>').join('')+'</div></div>'
 }
 const weather='<label class="pref weather-setting"><span>比赛天气</span><select id="race-weather">'+weatherChoices.map(([id,label])=>'<option value="'+id+'"'+(id===options.weather?' selected':'')+'>'+label+'</option>').join('')+'</select></label>'
 let yn=[[true,'开启'],[false,'关闭']]
 dialog('比赛设置',(state==='home'?weather+row('比赛圈数','laps',[[1,'1 圈'],[2,'2 圈'],[3,'3 圈']])+(!options.solo?row('对手难度','skill',challenge.map((x,i)=>[i,x])):''):'')+
 row('驾驶辅助','assist',yn)+row('动态路线','line',yn)+row('游戏音效','vol',yn)+
 '<p>驾驶辅助会稳定转向并在入弯前减速。路线由绿转红时，松开油门并刹车。</p>'+btn('apply','完成',true),'prefs')
 for(let el of $('content').querySelectorAll('[data-f]'))el.onclick=()=>{
  let {f,v}=el.dataset;options[f]=JSON.parse(v);refresh()
  if(f==='vol'){audio.init();audio.set(options.vol,false)}
  prefs()
 }
 if($('race-weather'))$('race-weather').onchange=e=>{options.weather=weatherMode(e.target.value);refresh()}
 $('apply').onclick=close
}
function help(){
 let rows=[['油门','W','↑'],['刹车 · 停稳后按住倒车','S','↓'],['左右转向','A','D'],['手刹','空格'],['氮气 / 电驱增压 · 同时按住油门','Shift'],['切换视角 · 按住回看','C','B'],['赛道复位','R'],['暂停 · 继续','Esc'],['声音开关','M']]
 dialog('操作指南',rows.map(([s,...ks])=>'<div class="pref"><span>'+s+'</span><div>'+ks.map(k=>'<kbd>'+k+'</kbd>').join('')+'</div></div>').join('')+'<p>自动换挡。直道加速，入弯前刹车，出弯后逐渐加速。触屏可同时按住转向和踏板，建议横屏游玩。</p>'+btn('okay','知道了',true),'help')
 $('okay').onclick=close
}
$('settings').onclick=prefs;$('help').onclick=help
const live=()=>state==='grid'||state==='run'||state==='lan-run'
$('open-lan').onclick=lanMenu
async function lanMenu(){
 if(native?.mode==='local'){nativeSend('lan');return}
 dialog('局域网竞速','<p>正在检查房主连接…</p>','lan-open')
 invite=await lanHost()
 if(page!=='lan-open')return
 if(!invite){
  dialog('局域网竞速','<p>房主在游戏项目目录运行 <kbd>npm run lan</kbd>，然后用浏览器打开终端显示的地址。其他车手从同一局域网打开这个地址。</p><a class="lan-link" href="http://localhost:8080/">打开本机房主页面</a>','lan-entry')
  return
 }
 dialog('局域网竞速',entryMarkup(selection().model,inviteCode),'lan-entry')
 $('lan-entry').onsubmit=async e=>{
  e.preventDefault()
  if(lanBusy)return
  audio.init()
  const mode=e.submitter?.value??'join',code=$('lan-code').value.toUpperCase().trim(),name=$('lan-name').value.trim()
  if(mode==='join'&&!code){set('lan-status','请输入房间码。');return}
  const {model,build}=selection()
  set('lan-status',mode==='create'?'正在创建房间…':'正在加入房间…')
  lanBusy=true
  try{
   const connection=await openRoom(mode,{code,name,model:model.id,build,track:options.track,laps:options.laps,weather:options.weather},{
    room:updateRoom,snapshot:updateSnapshot,status:roomMessage,disconnect:()=>leaveRoom('与房主的连接已断开。')
   })
   if(page!=='lan-entry'){connection.close();return}
   session=connection
   updateRoom(connection.state)
  }catch(error){if(page==='lan-entry')set('lan-status',error.message)}
  finally{lanBusy=false}
 }
}
function roomMessage(message){
 roomStatus=message
 if($('lan-status'))set('lan-status',message)
}
function roomAction(action,details){
 session?.send(action,details).catch(error=>{if(session)roomMessage(error.message)})
}
function updateRoom(next){
 if(!session)return
 room=next;roomStatus=''
 if(next.phase==='lobby'){
  if(state!=='home'){cancelAnimationFrame(handle);matchId=null;lastSnapshot=null;home()}
  showRoom()
 }else if(next.match?.id!==matchId){
  startLan(next)
 }else if(state==='lan-results'&&lastSnapshot?.results){
  showLanResults(lastSnapshot.results)
 }
}
function showRoom(){
 const prior=page==='lan-room'?document.activeElement?.id:null
 dialog('局域网房间',roomMarkup(room,session.id,invite),'lan-room')
 if($('lan-track')){
  const configure=()=>roomAction('configure',{track:$('lan-track').value,laps:Number($('lan-laps').value),weather:$('lan-weather').value})
  $('lan-track').onchange=$('lan-laps').onchange=$('lan-weather').onchange=configure
  $('lan-start').onclick=()=>roomAction('start')
 }else{
  $('lan-ready').onclick=()=>roomAction('ready',{ready:!room.players.find(p=>p.id===session.id)?.ready})
 }
 $('lan-invite').onclick=e=>e.target.select()
 $('lan-exit').onclick=()=>leaveRoom()
 if(prior&&$(prior)&&!$(prior).disabled)$(prior).focus({preventScroll:true})
}
function leaveRoom(error){
 session?.close();session=null;room=null;matchId=null;lastSnapshot=null;roomStatus=''
 cancelAnimationFrame(handle);home()
 if(error)dialog('局域网连接',`<p>${htmlText(error)}</p>`+btn('lan-okay','返回主菜单',true),'lan-error')
 if($('lan-okay'))$('lan-okay').onclick=hide
}
function lanPause(){
 release()
 dialog('联机比赛',btn('lan-resume','关闭菜单',true)+btn('lan-leave-race','退出房间'),'lan-pause')
 $('lan-resume').onclick=hide;$('lan-leave-race').onclick=()=>leaveRoom()
}
function showLanResults(results){
 const host=room.host===session.id
 dialog('联机成绩',`<ol class="lan-results">${results.map((r,i)=>`<li><span>${r.time?'P'+(i+1):'—'}</span>
 <b>${htmlText(r.name)}</b><strong>${r.time?timer(r.time):r.retired?'已退赛':'未完赛'}</strong>
 <small>${r.best?'最快 '+timer(r.best):''}</small></li>`).join('')}</ol>
 ${host?btn('lan-again','开启下一场',true):'<p>等待房主开启下一场。</p>'}${btn('lan-leave-race','退出房间')}
 <p class="lan-status" id="lan-status" role="status"></p>`,'lan-results',false)
 if(host)$('lan-again').onclick=()=>roomAction('again')
 $('lan-leave-race').onclick=()=>leaveRoom()
}
function updateSnapshot(snapshot){
 if(snapshot.id!==matchId)return
 lastSnapshot=snapshot;receivedAt=performance.now()
}
async function startLan(info){
 const id=info.match.id
 matchId=id;lastSnapshot=null;release();hide();state='lan-loading'
 $('load').hidden=false;audio.set(options.vol,false)
 try{
  await readyView()
  if(matchId!==id||!session)return
  const track=trackById(info.track),grid=info.match.grid
  const specs=grid.map(p=>carSpec(carById(p.model),p.build))
  const own=grid.find(p=>p.id===session.id)
  const seats=[own,...grid.filter(p=>p!==own)]
  game=multiplayerRace(info.laps,track,specs,info.weather)
  game.cars=seats.map(p=>game.cars[p.slot])
  const field=seats.map(p=>({model:carById(p.model),build:p.build}))
  view.prepare(track,field[0].model,field[0].build,field)
  enterGrid(track,'联机加载',true)
  state='lan-run';audio.set(options.vol,true)
  roomAction('loaded',{match:id});clock=performance.now();handle=requestAnimationFrame(networkFrame)
 }catch(error){
  console.error(error)
  if(matchId===id)leaveRoom('赛道加载失败，请使用支持 WebGL 2 的浏览器。')
 }
}
function networkFrame(now){
 if(state!=='lan-run'||!session)return
 const dt=clamp((now-clock)/1000,0,.095);clock=now
 session.input(!page&&!document.hidden?input():{turn:0},now)
 const packet=lastSnapshot
 if(packet){
  if(packet.phase==='results'){
   state='lan-results';release();audio.set(options.vol,false);showLanResults(packet.results);return
  }
  const t=packet.phase==='grid'?packet.pre:packet.time
  game.t=packet.phase==='run'?t+clamp((now-receivedAt)/1000,0,.13):0
  game.weather=packet.weather??game.weather
  const smooth=1-Math.exp(-dt*29)
  for(const c of game.cars){
   const target=packet.cars[c.id]
   const blend=Math.hypot(target.x-c.x,target.z-c.z)>10||target.ghost>1.96&&c.ghost<1.9?1:smooth
   const yaw=c.yaw+ang(target.yaw-c.yaw)*blend
   const x=mix(c.x,target.x,blend),y=mix(c.y,target.y,blend),z=mix(c.z,target.z,blend)
   Object.assign(c,target,{x,y,z,yaw,weather:game.weather})
  }
  const num=packet.phase==='loading'?-1:packet.phase==='grid'?Math.ceil(t):0
  if(beep!==num&&num>=0)audio.tone(num?510:1020,num?.25:.48,.28)
  beep=num
  set('count',num<0?'联机加载':num?String(num):t<.75?'GO':'')
 }
 const player=game.cars[0]
 audio.update(player)
 view.draw(game,dt,options.cam,keys.has('KeyB'),options.line);hud()
 handle=requestAnimationFrame(networkFrame)
}
function release(){
 keys.clear();touch.clear()
 document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))
}
function home(){
 release();audio.set(options.vol,false);state='home';hide();$('home').hidden=false;$('hud').hidden=true
 $('load').hidden=true;$('weather-fx').hidden=true;refresh()
}
function pauseMenu(){
 dialog('比赛暂停',btn('resume','继续比赛',true)+btn('again','重新开始')+'<div class="pair">'+btn('prefs','比赛设置')+btn('guide','操作指南')+'</div>'+btn('exit','返回主菜单'),'paused')
 $('resume').onclick=resume;$('again').onclick=start;$('exit').onclick=home;$('prefs').onclick=prefs;$('guide').onclick=help
}
function pause(){
 if(!live())return
 if(state==='lan-run'){lanPause();return}
 cancelAnimationFrame(handle);release();pausedFrom=state;state='paused';audio.set(options.vol,false);pauseMenu()
}
function resume(){
 if(state!=='paused')return
 hide();state=pausedFrom;audio.init();audio.set(options.vol,true);clock=performance.now();handle=requestAnimationFrame(frame)
}
function finish(){
 state='finish';audio.set(options.vol,false);release()
 let me=game.cars[0],pos=order(game).indexOf(me)+1,best=options.records[recordKey(game.track,game.weatherMode)]
 let title=game.solo?(newBest?'刷新单圈纪录':'计时完成'):pos===1?'赢得冠军':'比赛完成'
 dialog(title,'<div class="result">'+(game.solo?timer(Math.min(...me.laps)):'P'+pos+' / 6')+'</div>'+
 '<div class="pref"><span>赛道</span><b>'+game.track.name+'</b></div><div class="pref"><span>比赛天气</span><b>'+weatherLabel(game.weatherMode)+'</b></div><div class="pref"><span>全程用时</span><b>'+timer(me.done)+'</b></div><div class="pref"><span>最高时速</span><b>'+Math.round(peak*3.6)+' km/h</b></div>'+
 me.laps.map((s,i)=>'<div class="pref"><span>第 '+(i+1)+' 圈</span><b '+(s===best?'style="color:var(--gold)"':'')+'>'+timer(s)+'</b></div>').join('')+
 (newBest?'<p style="color:var(--gold)">个人最佳单圈　'+timer(best)+'</p>':'')+
 btn('replay','再跑一场',true)+btn('back','返回主菜单'),'finish',false)
 $('replay').onclick=start;$('back').onclick=home
}
function msg(t,s=1.5){notice=t;expiration=game.t+s}
function reset(){
 if(state==='lan-run'){roomAction('reset');view.reset();return}
 if(state!=='run')return
 recover(game.cars[0]);view.reset();msg('已复位 · 2 秒碰撞保护')
}
function camera(){
 if(!live())return
 options.cam=(options.cam+1)%3;save();msg(cams[options.cam],1.25)
}
$('reset').onclick=reset;$('camera').onclick=camera;$('pause').onclick=pause
async function readyView(){
 if(view)return
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
 viewPromise??=setup($('road'),matchMedia('(pointer:coarse)').matches).catch(error=>{viewPromise=null;throw error})
 view=await viewPromise
}
function enterGrid(track,count,online=false){
 view.resize();view.reset();mapRoute=makeMapRoute(track)
 set('race-track',track.name+(online?' · 联机':''))
 pre=3.15;beep=4;newBest=false;peak=0;expiration=0;dtBank=0;set('count',count);set('notice','')
 view.draw(game,0,options.cam,false,options.line);hud()
 $('home').hidden=true;$('hud').hidden=false;$('load').hidden=true
}
async function start(){
 if(state==='loading')return
 hide();release();state='loading';$('load').hidden=false;audio.init();audio.set(options.vol,false)
 try{
  await readyView()
  const track=selectedTrack(),{model,build}=selection()
  view.prepare(track,model,build)
  game=race(options.laps,options.solo,speeds[options.skill],track,carSpec(model,build),options.weather)
  enterGrid(track,'3');state='grid'
  audio.set(options.vol,true);clock=performance.now()
  if(document.hidden)pause();else handle=requestAnimationFrame(frame)
 }catch(e){
  console.error(e);home();dialog('赛道加载失败','<p>请使用支持 WebGL 2 的浏览器并开启硬件加速，重新打开游戏。</p>'+btn('retry','重新加载',true),'error')
  $('retry').onclick=()=>location.reload()
 }
}
$('start').onclick=start
window.addEventListener('resize',()=>{if(view){view.resize();if(state==='paused')view.draw(game,0,options.cam,false,options.line)}})
function background(){
 release()
 if(state==='lan-run'){session?.send('input',{}).catch(()=>{});return}
 pause()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)background()})
window.addEventListener('blur',background)
const mapped={ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD',ShiftRight:'ShiftLeft'}
document.addEventListener('keydown',e=>{
 let k=mapped[e.code]||e.code
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(k==='Tab'&&page){
  let bs=[...$('modal').querySelectorAll('button,input,select,a[href]')].filter(x=>!x.disabled&&x.getClientRects().length),j=bs.indexOf(document.activeElement)
  e.preventDefault();bs[mod(j+(e.shiftKey?-1:1),bs.length)].focus();return
 }
 if(e.code==='Escape'||k==='KeyP'&&!e.target.matches('input,select')){
  e.preventDefault();if(e.repeat)return
  if(page)close();else pause();return
 }
 if(page)return
 if(k==='KeyM'){if(!e.repeat)volume();return}
 if(state==='home'&&k==='Enter'&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();start();return}
 if(!live())return
 if(['KeyW','KeyA','KeyS','KeyD','Space','KeyB','KeyC','KeyR','ShiftLeft'].includes(k))e.preventDefault()
 keys.add(k)
 if(!e.repeat&&k==='KeyC')camera()
 if(!e.repeat&&k==='KeyR')reset()
})
document.addEventListener('keyup',e=>keys.delete(mapped[e.code]||e.code))
for(let b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touch.set(e.pointerId,b.dataset.key);b.classList.add('held')}
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{touch.delete(e.pointerId);if(![...touch.values()].includes(b.dataset.key))b.classList.remove('held')}
 b.oncontextmenu=e=>e.preventDefault()
}
function input(){
 const held=k=>keys.has(k)||[...touch.values()].includes(k)
 return {turn:+held('KeyD')-held('KeyA'),up:held('KeyW'),down:held('KeyS'),hand:held('Space'),boost:held('ShiftLeft'),assist:options.assist}
}
const map=$('mini').getContext('2d')
let mapRoute
function makeMapRoute(track){
 const width=map.canvas.width,height=map.canvas.height
 const background=document.createElement('canvas');background.width=width;background.height=height
 const ctx=background.getContext('2d'),projection=mapProjection(track,width,height,24)
 traceMap(ctx,track,projection)
 ctx.lineJoin='round';ctx.strokeStyle='#080e16ad';ctx.lineWidth=17;ctx.stroke()
 ctx.lineWidth=8;ctx.strokeStyle='#ffffffcf';ctx.stroke()
 drawMapFeatures(ctx,track,projection)
 for(const sector of [1,2]){
  const marker=track.strip(sector*track.L/3)
  ctx.save();ctx.translate(projection.x(marker.x),projection.z(marker.z));ctx.rotate(marker.yaw)
  ctx.fillStyle='#6cdfff';ctx.fillRect(-9,-2,18,4);ctx.restore()
 }
 const start=track.road[0]
 ctx.translate(projection.x(start.x),projection.z(start.z));ctx.rotate(start.yaw)
 ctx.fillStyle='#fff';ctx.fillRect(-14,-3,28,6)
 return {background,projection}
}
function minimap(){
 const ctx=map,{background,projection:{x:mx,z:my}}=mapRoute
 ctx.clearRect(0,0,background.width,background.height);ctx.drawImage(background,0,0)
 for(let i=game.cars.length-1;i>=0;i--){
  let c=game.cars[i];if(c.retired)continue
  ctx.save();ctx.translate(mx(c.x),my(c.z));ctx.rotate(c.yaw)
  ctx.beginPath()
  if(!i){ctx.moveTo(0,-21);ctx.lineTo(15,13);ctx.lineTo(0,7);ctx.lineTo(-15,13);ctx.closePath()}
  else ctx.arc(0,0,9,0,6.284)
  ctx.lineWidth=4;ctx.strokeStyle='#0d1016';ctx.stroke();ctx.fillStyle=i?'#fe5b3c':'#ffdf17';ctx.fill();ctx.restore()
 }
}
function hud(){
 let c=game.cars[0],kph=Math.round(Math.abs(c.v)*3.6),rank=order(game).indexOf(c)+1
 let pos=game.solo?'TT':rank+'<small> / '+game.cars.length+'</small>'
 if($('position').innerHTML!==pos)$('position').innerHTML=pos
 set('lap','第 '+Math.min(game.laps,c.laps.length+1)+' / '+game.laps+' 圈')
 set('clock',timer(c.begin===null?0:game.t-c.begin))
 const shelter=game.track.shelter(c.s),weather=localWeather(game.weather,shelter)
 set('weather-state',weatherDescription(weather,game.track)+(shelter>.5?' · 隧道内':'')+(weather.wet>.24?' · 湿地 '+Math.round(weather.wet*100)+'%':''))
 $('weather-state').classList.toggle('wet',weather.wet>.24)
 const electric=c.spec.electric
 set('speed',String(kph));set('gear',c.gear<0?'R':electric?'D':String(c.gear))
 const boostName=electric?'电驱增压':'氮气'
 if($('boost-name').textContent!==boostName){
  set('boost-name',boostName);set('nitro-touch',electric?'增压':'氮气')
  $('nitro-touch').setAttribute('aria-label',boostName+'加速')
  $('nitro-meter').setAttribute('aria-label',boostName+'余量')
 }
 $('rpm').style.width=clamp(c.rpm/81,0,100)+'%';$('rpm').style.background=c.rpm>7200?'#ff4524':'var(--gold)'
 const fuel=Math.round(c.nitro*100),nitro=$('nitro-meter')
 nitro.style.setProperty('--charge',fuel+'%');nitro.setAttribute('aria-valuenow',fuel)
 nitro.classList.toggle('boosting',c.boost>0)
 const split=c.lastSplit
 $('split').hidden=!split||game.t-split.at>3.6
 if(split){
  const delta=split.delta===null?'':(split.delta<0?' −':' +')+Math.abs(split.delta).toFixed(3)
  set('split','S'+split.sector+' · '+split.time.toFixed(3)+delta)
  $('split').dataset.gain=String(split.delta!==null&&split.delta<0)
 }
 let hint=state==='lan-run'?(roomStatus||(c.done?'已完赛 · 等待其他车手':'')):game.t<expiration?notice:''
 if(state==='run'){
  if(Math.abs(ang(c.yaw-game.track.strip(c.s).yaw))>1.67)hint='逆向行驶 · 请复位'
  else if(c.gear===-1)hint='倒车'
  else if(!hint&&c.v<.4&&game.t>2)hint=matchMedia('(pointer:coarse)').matches?'按住油门起步':'按住 W 或 ↑ 起步'
  else if(!hint&&Math.abs(c.d)>6.5)hint='驶回赛道'
 }
 set('notice',hint);minimap()
}
function frame(t){
 if(state!=='grid'&&state!=='run')return
 let dt=clamp((t-clock)/1000,0,.095);clock=t
 const c=game.cars[0]
 if(state==='grid'){
  pre-=dt
  let num=clamp(Math.ceil(pre),0,3)
  if(beep!==num){beep=num;audio.tone(num?510:1020,num?.25:.48,.28);set('count',num?String(num):'GO')}
  c.rpm=c.spec.electric?0:keys.has('KeyW')?3760+350*Math.sin(t*.041):1020
  if(pre<=0)state='run'
 }else{
  let u=input();dtBank+=dt
  while(dtBank>=step&&!c.done){
   let n=c.laps.length
   tick(game,u,step);dtBank-=step
   peak=Math.max(c.v,peak)
   if(c.laps.length>n){
    let l=c.laps[n],key=recordKey(game.track,game.weatherMode),previous=options.records[key],best=!previous||l<previous
    if(best){options.records[key]=l;newBest=true;save()}
    msg((best?'最佳单圈　':'上一圈　')+timer(l),3.2)
   }
  }
  if(game.t>.75)set('count','')
 }
 audio.update(c);view.draw(game,dt,options.cam,keys.has('KeyB'),options.line);hud()
 if(c.done){finish();return}
 handle=requestAnimationFrame(frame)
}
refresh()
if(inviteCode)lanMenu()
