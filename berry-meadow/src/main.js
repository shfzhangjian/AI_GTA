import {createIslands,islandButton} from './islands.js'
import {watching,displayIsland} from './store.js'
import {startFishing,fishList,fishIcon} from './fishing.js'
import {bridgeSpots} from './bridgetools.mjs'
import {createWorld} from './world.js'
import {plots,pets,river,width,maps,theme,free,bridge,applyLandscape} from './layout.mjs'
import {icon} from './icons.js'
import {S,save,count,level,stage,readyTask,seeds,decor,friends,tasks,currentOrder,valueOrder,persistent,switchMap,gardenKeys,loadGarden} from './store.js'
import {sfx,soundInit} from './audio.js'
import {makeQuiz} from './questions.js'
import {startArcade} from './arcade.js'
const $=s=>document.querySelector(s)
const hud=$('#hud'),layer=$('#layer'),effects=$('#effects'),game=$('#game')
const glyphs={
 gear:'<path d="m10 2-.6 2a8 8 0 0 0-2.8 1.6l-2-.5-2 3.6L4 10.2a9 9 0 0 0 0 3.6l-1.4 1.5 2 3.6 2-.5A8 8 0 0 0 9.4 20l.6 2h4l.6-2a8 8 0 0 0 2.8-1.6l2 .5 2-3.6-1.4-1.5a9 9 0 0 0 0-3.6l1.4-1.5-2-3.6-2 .5A8 8 0 0 0 14.6 4L14 2Z" fill="currentColor"/><circle cx="12" cy="12" r="4.2" stroke="none" fill="#fff8e1"/>',
 music:'<path fill="currentColor" d="m9 6 11-3v3L9 9z"/><path d="M9 6v11m11-14v11"/><ellipse cx="6.1" cy="17.8" rx="3.1" ry="2.5" fill="currentColor"/><ellipse cx="17" cy="14.8" rx="3.1" ry="2.5" fill="currentColor"/>',
 minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14M12 5v14"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',check:'<path d="m4 12 5 5 11-11"/>',
 home:'<path d="m3 11 9-8 9 8m-2-1v10h-5v-6h-4v6H5V10"/>',
 rotate:'<path d="M20 10a8 8 0 1 0-.5 6M20 4v6h-6"/>',
 left:'<path d="m14 5-7 7 7 7"/>',pencil:'<path d="m4 15 12-12 5 5L9 20l-6 1zM14 5l5 5"/>'
}
const glyph=k=>'<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">'+glyphs[k]+'</svg>'
const art=k=>'<i class="art">'+icon(k)+'</i>'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(a,l,c='',extra='')=>'<button type="button" data-a="'+a+'" class="'+c+'" '+extra+'>'+l+'</button>'
const circle=(a,g,t,c='')=>btn(a,glyph(g),'round '+c,'aria-label="'+t+'" title="'+t+'"')
const money=(n,k='coin')=>'<span class="price">'+art(k)+n+'</span>'
const pic=k=>'<img src="'+world.thumb(k)+'" class="pic" alt="" draggable="false">'
const imgLabel=(k,name)=>'<span class="sticker">'+art(k)+'</span><span class="caption">'+name+'</span>'
const roofs=[['original','草莓红',''],['#f69baa','樱花粉',''],['#18bc92','薄荷绿','完成一场比赛'],['#7873e2','蓝莓紫','数学达标'],['#f99810','杏子橙','英语达标']]
const roofOpen=i=>i<2||(i===2?!!(S.records.run||S.records.kart):S.unlocks[i===3?'math':'english'])
const meals={bunny:'carrot',chick:'daisy',duck:'strawberry',sheep:'cabbage'}
const tools={hand:'照料',seed:'播种',water:'浇水',basket:'收获',build:'布置'}
let mode='hand',seed='strawberry',modal='',held=null,seedTile=-1,notifier,snap,lastLevel=level(),quiz=null,disposer=null,memory=null
let network,world,markers=[],variant=free
function startWorld(){
try{world=createWorld($('#world'),{tap,hover,tick,align,guest:watching,holding:()=>!!held||!!brush,building:()=>mode==='build',blocked:()=>mode==='build'||!!modal||!game.hidden||network?.blocking()})}
catch(e){
 layer.innerHTML='<div class="shade"><section class="panel"><h2>暂时无法打开 3D 农场</h2><p>请在支持 WebGL 2 的浏览器中打开，并启用硬件加速。</p></section></div>'
 throw e
}
}
const isBuild=()=>mode==='build'
const cropPic=k=>pic(k)+'<b>'+seeds[k][0]+'</b>'
function mapIcon(){
 return '<svg class="map-icon" viewBox="0 0 52 48"><path d="M4 14l13-6 17 5 13-5 3 30-14 6-18-6-15 6z" fill="#ffdb7c" stroke="#9d6133" stroke-width="3" stroke-linejoin="round"/><path d="M5 17l11-5 1 23-12 5zM35 16l10-5 3 25-12 5z" fill="#8fd974"/><path d="M4 30q10-9 17-3t19 0l7-4" fill="none" stroke="#6dcde2" stroke-width="6"/><path d="M26 31Q14 19 14 13a12 12 0 0 1 24 0q0 7-12 18Z" fill="#ff6b84" stroke="#913f38" stroke-width="2.6"/><circle cx="26" cy="13" r="5" fill="white"/></svg>'
}
function hudInit(){
 hud.innerHTML=`
 <div id="top">
  ${btn('profile','<span class="portrait">'+art('avatar')+'<em id="level"></em></span><span class="profile-info"><strong id="name"></strong><span class="progress"><span id="xp"></span>'+art('star')+'<b id="xptext"></b></span></span>','profile')}
  ${btn('maps',mapIcon()+'<b>'+theme.name+'</b><span>地图</span>'+glyph('left'),'map-switch','aria-label="选择地图" title="切换地图或空地自建"')}
  <div id="wallet">
   ${btn('bag',art('coin')+'<strong id="coins"></strong><i>'+glyph('plus')+'</i>','currency','aria-label="金币与背包"')}
   ${btn('study',art('gem')+'<strong id="gems"></strong><i>'+glyph('plus')+'</i>','currency gems','aria-label="学习赢取宝石"')}
   ${circle('music','music','背景音乐')}${circle('settings','gear','游戏设置')}
  </div>
 </div>
 <nav class="side left">${btn('tasks',imgLabel('task','任务')+'<i id="alert" class="alert"></i>')}${btn('bag',imgLabel('bag','背包'))}${btn('book',fishButton())}</nav>
 <nav class="side right">${btn('arcade',imgLabel('arcade','游乐园'))}${btn('study',imgLabel('study','学习屋'))}${btn('online',islandButton())}</nav>
 <div id="marks"></div>
 <div id="zoom">${circle('zin','plus','放大')}${circle('center','home','回到农场中心')}${circle('zout','minus','缩小')}</div>
 <div id="bottom"></div>
 <div id="walkui">
  <div id="pad" role="group" title="拖动摇杆，或按 WASD / 方向键走动" aria-label="移动摇杆">
    <span></span><span></span><span></span><span></span><i><svg viewBox="0 0 40 40"><path fill="#fff7df" d="M20 33c-7-5-15-9-15-17a8 8 0 0 1 15-4 8 8 0 0 1 15 4c0 8-8 12-15 17Z"/></svg></i>
  </div>
  ${btn('near','<kbd>E</kbd><b>照料</b>','pill','id="nearby" hidden')}
 </div>`
 wallet();toolbar();network?.paint()
}
function wallet(){
 $('#name').textContent=S.name
 $('#level').textContent='Lv.'+level()
 $('#xp').style.width=S.xp%100+'%'
 $('#xptext').textContent=(S.xp%100)+' / 100'
 $('#coins').textContent=S.coins.toLocaleString('en-US')
 $('#gems').textContent=S.gems.toLocaleString('en-US')
 $('#alert').hidden=!tasks.some((_,i)=>readyTask(i))
 $('[data-a="music"]').classList.toggle('muted',!S.music)
 $('[data-a="music"]').setAttribute('aria-pressed',String(S.music))
}
function toolbar(){
 hud.classList.toggle('guest-mode',watching())
 if(watching()){
  hud.classList.remove('building')
  $('#bottom').innerHTML='<nav class="controls">'+btn('homeIsland',glyph('home')+' 回岛','secondary')+btn('online','小伙伴','primary')+btn('talk','聊天','secondary')+'</nav>'
  return
 }
 hud.classList.toggle('building',isBuild())
 if(isBuild())return buildbar()
 $('#bottom').innerHTML='<div id="quick"></div><nav class="toolbar">'+Object.entries(tools).map(([k,n])=>btn('tool:'+k,art(k)+'<b>'+n+'</b>','tool '+(k===mode?'active':''),'aria-pressed="'+(k===mode)+'"')).join('')+'</nav>'
 quick()
}
function quick(){
 if(!$('#quick'))return
 const wet=S.fields.filter(f=>f&&!f.wet&&stage(f)!==2).length,ripe=S.fields.filter(f=>f&&stage(f)===2).length,empty=S.fields.filter(f=>!f).length
 const label=mode==='basket'?['一键收获',ripe]:mode==='water'?['一键浇水',wet]:mode==='seed'?['种满'+seeds[seed][0],empty]:null
 const sig=JSON.stringify(label)
 if($('#quick').dataset.sig===sig)return
 $('#quick').dataset.sig=sig
 $('#quick').innerHTML=label&&label[1]?btn('all',label[0]+' × '+label[1],'pill'):label?'<span class="pill">'+({basket:'还没有成熟的作物',water:'还没有需要浇水的作物',seed:'菜地都种满啦'})[mode]+'</span>':''
}
function toast(text,ms=2250){
 $('#toast')?.remove();const el=document.createElement('div');el.id='toast';el.innerHTML=text;effects.append(el)
 clearTimeout(notifier);notifier=setTimeout(()=>el.remove(),ms)
}
function pop(x,y,text,spark=true){
 const el=document.createElement('div');el.className='pop';el.style.left=Math.min(innerWidth-56,Math.max(56,x))+'px';el.style.top=Math.max(115,y)+'px';el.innerHTML=text
 effects.append(el);setTimeout(()=>el.remove(),1300)
 if(spark)for(let i=0;i<8;i++){
  let c=document.createElement('i');c.className='particle'
  let a=Math.PI*i/4;c.style.cssText='left:'+x+'px;top:'+y+'px;background:'+['#fff0a0','#fff','#ff87a6','#fabc23'][i%4]
  effects.append(c)
  c.animate([{transform:'translate(0,0) scale(.15)'},{transform:'translate('+Math.cos(a)*57+'px,'+(Math.sin(a)*48-34)+'px) rotate(160deg)',opacity:0}],{duration:822,easing:'ease-out'}).onfinish=()=>c.remove()
 }
}
function award(coins=0,gems=0,xp=0){
 S.coins+=coins;S.gems+=gems;S.xp+=xp
 if(level()>lastLevel){
  S.gems+=(level()-lastLevel)*3
  lastLevel=level()
  setTimeout(()=>{toast(art('star')+' 升到 Lv.'+level()+' 啦！ '+money(3,'gem'),3200);sfx('win')},600)
 }
 save();wallet();tick()
}
function tick(){
 if(!world)return
 world.crops(S.fields,stage,held?.tile??-1)
 if(!$('#marks'))return
 quick()
 const specs=[]
 if(!isBuild()&&!modal&&!watching()){

  S.fields.forEach((f,i)=>{
   let [x,z]=plots[i]
   if(!f)specs.push(['add',x,.381,z,'',i])
   else if(stage(f)!==2)specs.push(['clock',x,1.138,z,Math.ceil((f.ready-Date.now())/1000)+'s',i])
   else if([0,4,7].includes(i))specs.push(['spark',x+.092,.981,z-.143,'',i])
  })
  if(!S.counts.pet&&!pets[0][5])specs.push(['love',pets[0][1],2.23,pets[0][2],'',0])
 }
 const sig=specs.map(s=>s[0]+s[5]).join(',')
 if(snap!==sig){
  $('#marks').innerHTML=specs.map(([k])=>'<span class="mark '+k+'">'+(k==='love'?art('heart'):k==='add'?glyph('plus'):k==='spark'?'<i></i><i></i>':'')+'</span>').join('')
  snap=sig
 }
 markers=specs;align()
}
function align(){
 markers.forEach(([k,x,y,z,s],i)=>{
  if(k==='love')[x,z]=world.positions[0]
  let el=$('#marks').children[i],p=world.project(x,y,z)
  el.style.left=p[0]+'px';el.style.top=p[1]+'px'
  if(k==='clock'&&el.textContent!==s)el.textContent=s
 })
}
function open(id,title,content,k='',wide=''){
 world.player.stop()
 $('#feed')?.remove()

 modal=id
 document.querySelectorAll('.pop,.particle').forEach(el=>el.remove())
 layer.innerHTML='<div class="shade"><section class="panel '+wide+'" role="dialog" aria-modal="true" aria-label="'+esc(title)+'"><div class="panelhead">'+(k?art(k):'')+'<h2>'+title+'</h2>'+circle('close','close','关闭','close')+'</div><div class="inside">'+content+'</div></section></div>'
 tick()
}
function close(){
 modal='';layer.innerHTML='';quiz=null;memory=null;tick()
}
function setMode(k){
 world.player.stop()
 $('#feed')?.remove()
 if(held||brush)cancelHold()
 if(!isBuild()||k!=='build'){history=[];shelfX=0}
 if(isBuild()&&k!=='build')world.returnToFarm()
 mode=k;toolbar();tick()
}
function chooseSeed(index=-1){
 seedTile=index
 open('seeds',index>=0?'种点什么呢？':'挑选种子','<div class="note">每块地收获 1 份作物，浇水能缩短一半等待时间</div><div class="grid">'+Object.entries(seeds).map(([k,[n,t,c,p,lock]])=>{
  const locked=lock&&!S.unlocks[lock]
  return btn(locked?'study':'choose:'+k,cropPic(k)+'<small>'+t+' 秒 · 可卖 '+p+' 金币</small><span class="tag">'+(locked?'数学解锁':c?money(c):'免费')+'</span>','item '+(locked?'locked':''),!locked&&S.coins<c?'disabled':'')
 }).join('')+'</div>','seed')
}
function farm(i,action=mode,all=false){
 let f=S.fields[i],result='',sound='tap',gain=0,exp=0
 const [x,z]=plots[i],xy=world.project(x,.95,z)
 if(action==='hand')action=!f?'pick':stage(f)===2?'basket':'water'
 if(action==='pick'){chooseSeed(i);return}
 if(action==='seed'){
  if(f)return all?false:toast('这里已经种了'+seeds[f.kind][0]+'，请选一块空地')
  const [n,t,c]=seeds[seed]
  if(S.coins<c)return all?false:toast('金币不够啦，胡萝卜种子免费哦')
  const now=Date.now();S.fields[i]={kind:seed,planted:now,ready:now+t*1000,wet:false}
  gain=-c;exp=2;result=art('seed')+n;count('plant')
 }else if(action==='water'){
  if(!f||f.wet||stage(f)===2)return all?false:toast(!f?'先播下种子吧':stage(f)===2?'作物已经成熟，可以收获啦':'刚浇过水，再等 '+Math.ceil((f.ready-Date.now())/1000)+' 秒')
  f.wet=true;f.ready=Date.now()+(f.ready-Date.now())*.5;exp=2;sound='water';result=art('water')+'时间减半';count('water')
 }else if(action==='basket'){
  if(!f||stage(f)!==2)return all?false:toast(!f?'这里还没有种作物':'还有 '+Math.ceil((f.ready-Date.now())/1000)+' 秒成熟')
  S.bag[f.kind]=(S.bag[f.kind]||0)+1;S.fields[i]=null;count('harvest')
  exp=6;result=seeds[f.kind][0]+' +1';sound='coin'
 }else return false
 if(!all){pop(...xy,result);sfx(sound);award(gain,0,exp)}
 else{S.coins+=gain;S.xp+=exp}
 return true
}
function allFarm(){
 let n=0
 S.fields.forEach((_,i)=>{if(farm(i,mode,true))n++})
 if(n){award();sfx('win');toast(art(mode)+' 已'+tools[mode]+' '+n+' 块菜地')}
 else toast('金币不够啦，胡萝卜种子免费哦')
}
let feedTimer
function feedMenu(i){
 clearTimeout(feedTimer);$('#feed')?.remove()
 const k=pets[i][0],food=meals[k],n=S.fed[i]||0
 let el=document.createElement('div')
 el.id='feed'
 el.innerHTML='<div class="petinfo"><b>'+friends[k]+'</b><span>'+[0,1,2].map(j=>'<i class="'+(j<n?'liked':'')+'">'+icon('heart')+'</i>').join('')+'</span></div>'+(n<3?btn('feed:'+i,pic(food)+'喂'+seeds[food][0]+' ('+(S.bag[food]||0)+')','secondary'):'<b>亲密度满啦</b>')+circle('hidefeed','close','关闭')
 $('#bottom').prepend(el)
 feedTimer=setTimeout(()=>el.remove(),6500)
}
function feed(i){
 const k=pets[i][0],food=meals[k],n=S.fed[i]||0
 if(n>=3)return
 if(!S.bag[food])return toast('先收获一份'+seeds[food][0]+'吧')
 S.bag[food]--;S.fed[i]=n+1
 world.petStyle(i,n+1);world.jump(i);award(18,n===2?3:0,6)
 sfx(n===2?'win':'pet')
 toast(n===2?friends[k]+'长大啦！'+money(3,'gem'):art('heart')+'亲密度 +1 '+money(18))
 feedMenu(i)
}
function tap(h){
 if(modal||!game.hidden||network?.blocking())return
 if(watching()){
  if(h.type==='pet'){world.jump(h.index);sfx('pet');return}
  if(h.type==='plot'){toast('这是好友的菜地，可以欣赏，不能采摘');return}
  return world.player.go(h.x,h.z)
 }
 soundInit()
 $('#feed')?.remove()
 if(isBuild())return buildTap(h)
 const i=h.index
 if(h.type==='water')return fish()
 if(h.type==='scenery'){
  const k=S.scenery[i]?.[0]
  if(k==='cottage')return settings('profile')
  if(k==='mill'||k==='beacon')return showArcade()
 }
 if(h.type==='plot')return farm(i)
 if(h.type==='pet'){
  const [k]=pets[i],reward=!S.pats[i]||Date.now()-S.pats[i]>60000
  if(!S.pats[i])count('pet')
  if(reward){S.pats[i]=Date.now();award(6,0,2)}
  world.jump(i);sfx('pet');feedMenu(i)
  pop(h.clientX,h.clientY-21,art('heart')+(reward?money(6):friends[k]))
 }else if(h.type==='decor'){
  let k=S.furniture[i][0]
  if(k==='mail')return bag()
  if(k==='cottage')return settings('profile')
  if(k==='beacon'||k==='mill')return showArcade()
  if(k==='well'){setMode('water');toast('打好水啦，点菜地浇水吧');return}
  setMode('build');pick('index',i)
 }else if(h.type==='cottage')settings('profile')
 else if(h.type==='mill'||h.type==='beacon')showArcade()
 else world.player.go(h.x,h.z)
}
function bag(){
 const [k,n,title]=currentOrder(),have=S.bag[k]||0
 const goods=Object.keys(seeds).filter(x=>S.bag[x])
 open('bag','我的背包','<div class="row order">'+pic(k)+'<div class="stretch"><b>农场订单 · '+title+'</b><small>'+seeds[k][0]+' '+Math.min(n,have)+' / '+n+'　奖励 '+valueOrder()+' 金币</small></div>'+btn('order','交付','primary',have<n?'disabled':'')+'</div><h3>我的收成</h3>'+(goods.length?'<div class="grid">'+goods.map(k=>btn('sell:'+k,pic(k)+'<b>'+seeds[k][0]+' × '+S.bag[k]+'</b><span class="tag">卖出 '+money(seeds[k][3])+'</span>','item')).join('')+'</div><div class="actions">'+btn('sellall','全部卖出 '+money(goods.reduce((n,k)=>n+S.bag[k]*seeds[k][3],0)),'primary')+'</div>':'<p class="empty">背包还是空的，去收获成熟的作物吧！</p><div class="actions">'+btn('tool:basket','去收获','primary')+'</div>')+'<p class="note">收起的装饰可以在「布置」中免费放回</p>','bag')
}
function showTasks(){
 const data=tasks.map(([k,label,n,c,g],i)=>({label,n,c,g,i,v:S.counts[k]||0,done:S.claimed.includes(i),ready:readyTask(i)}))
 data.sort((a,b)=>Number(b.ready)-Number(a.ready)||Number(a.done)-Number(b.done))
 open('tasks','农场任务',data.map(({label,n,c,g,i,v,done,ready})=>'<div class="row task '+(done?'dim':'')+'"><div class="stretch"><b>'+label+'</b><small>'+Math.min(n,v)+' / '+n+'　'+money(c)+money(g,'gem')+'</small></div>'+btn('claim:'+i,done?'已领取':ready?'领取':'进行中','primary',ready?'':'disabled')+'</div>').join(''),'task')
}
function settings(type='settings'){
 const prof=type==='profile'
 open(type,prof?'我的小农场':'游戏设置',`
  <div class="row"><label for="farmname">农场名</label><input class="stretch" id="farmname" maxlength="8" value="${esc(S.name)}" />${btn('rename','保存','primary')}</div>
  ${prof?'<div class="row summary"><b>Lv.'+level()+'</b> 累计收获 '+(S.counts.harvest||0)+' 次　答对 '+(S.counts.quiz||0)+' 题</div><div class="note">每获得 100 经验升一级，奖励 3 颗宝石</div>':'<div class="row"><b class="stretch">背景音乐</b>'+btn('music',S.music?'开启':'关闭',S.music?'primary':'secondary')+'</div><div class="row"><b class="stretch">游戏音效</b>'+btn('sound',S.sound?'开启':'关闭',S.sound?'primary':'secondary')+'</div>'}
  ${prof?'<h3>屋顶换色</h3><div class="paints">'+roofs.map(([color,label,hint],i)=>btn('roof:'+i,'<i style="background:'+(i===0?'#fa4562':color)+'">'+(S.roof===color?glyph('check'):'')+'</i>'+label,'paint'+(roofOpen(i)?'':' gated'),'title="'+(hint||label)+'"')).join('')+'</div><p class="note">参加竞速解锁薄荷绿，数学和英语达标解锁蓝莓紫和杏子橙</p>':''}
  <h3>农场小贴士</h3>
  <p>按方向键或 WASD 移动，按住 Shift 快跑，按 E 照料附近的作物或动物。也能拖动左下摇杆，或点地面走过去。</p>
  <p>点上方的地图切换场景。「空地自建」有独立存档，可以从零摆放房子、菜地和家具。</p>
  <p>选「照料」后，点空地播种、点幼苗浇水、点成熟作物收获。去背包卖出收成，或点信箱交订单。</p>
  <p>点「布置」可挪动树木、建筑、菜地和小动物。找不到某件物品时，打开「场景清单」就能定位。用双指或滚轮缩放，点小房子按钮回到中心。</p>
  <p>点水面或在岸边按 E 开始钓鱼。抛竿后等浮漂下沉，出现「收竿」就点按钮或按空格。三张地图各有 3 种鱼。</p>
  <p>去游乐园比赛赚金币，到学习屋答题解锁蓝莓和玫瑰拱门。点小动物喂食，喂满 3 次就能看着它长大！</p>
  <p class="note">${persistent?'进度自动保存在当前浏览器中':'浏览器阻止了本地存档，关闭页面后进度将丢失'}</p>`,prof?'avatar':'')
}
// 农场布置
let brush='',trailStart=null,history=[],shelfX=0
const soft=k=>k==='grass'||k.startsWith('flower')
const tree=k=>['apple','cherry','lime','palm','fir'].includes(k)
function catalog(){
 const items=theme===maps.beach?['palm','parasol','shells']:theme===maps.snow?['fir','snowman','candy','snowbush']:['apple','cherry']
 const keys=[...Object.keys(S.storage).filter(k=>S.storage[k]),...(theme===maps.meadow&&!free?[]:items),'pot','choco','bench','lamp','well','apple','cherry','arch','mail','lime','bush1','bush2','fence','bush0','flower0','flower1','flower2','flower3','grass']
 return [...new Set(keys)].filter(k=>decor[k]&&(decor[k][1]||S.storage[k])).map(k=>[k,decor[k]])
}
function buildbar(){
 const root=$('#bottom')
 if(held){
  const {k,existing}=held
  root.innerHTML='<div class="hint" id="hint"></div><div class="controls">'+btn('cancel','取消','secondary')+btn('find',k==='bridge'?'找桥位':k==='duck'?'找水面':'找空位','secondary')+(existing?btn('store','收起','secondary'):'')+(!['soil','bridge'].includes(k)?btn('rotate',glyph('rotate')+'旋转','secondary'):'')+btn('place',glyph('check')+'放置','primary')+'</div>'
  return
 }
 if(brush){
  const msg=brush==='path'?trailStart?'再点一个位置铺路，继续点可延长':'点一下小路的起点':brush==='erase'?'点小路擦除这一段':'调整水岸，受影响的物件会先收起'
  root.innerHTML='<div class="hint">'+msg+'</div><div class="controls">'+(brush==='shore'?btn('shift:-1','向左移','secondary')+btn('shift:1','向右移','secondary'):btn('brush:path','铺小路',brush==='path'?'primary':'secondary')+btn('brush:erase','擦除',brush==='erase'?'primary':'secondary'))+btn('undo','撤销','secondary',history.length?'':'disabled')+btn('cancel','完成','primary')+'</div>'
  return
 }
 const edit=btn('list:0','场景清单','pill')+btn('brush:path','修小路','pill')+btn('brush:shore','移水岸','pill')+btn('undo','撤销','pill',history.length?'':'disabled')
 const petsBack=pets.map(([k,,,,,hidden],i)=>hidden?btn('petback:'+i,pic(k)+'<b>'+decor[k][0]+'</b><small>请回来</small>','product'):'').join('')
 root.innerHTML='<div id="edittools">'+edit+'</div><div class="hint">'+(free&&!plots.length?'先放小屋和菜地，再挑喜欢的装饰':'点树木、花草、动物或建筑，单独挪位置')+'</div><div class="catalog"><div class="shelf">'+petsBack+catalog().map(([k,[n,p,,gate]])=>{
  let locked=gate==='english'&&!S.unlocks.english&&!S.storage[k]
  return btn(locked?'study':'buy:'+k,pic(k)+'<b>'+n+'</b><small>'+(locked?'英语解锁':S.storage[k]?'已拥有 × '+S.storage[k]:money(p,gate==='gem'?'gem':'coin'))+'</small>','product'+(locked?' locked':''))
 }).join('')+'</div>'+btn('finishbuild',glyph('check')+'完成','primary')+'</div>'
 const shelf=$('.shelf')
 shelf.scrollLeft=shelfX
 shelf.onscroll=()=>{shelfX=shelf.scrollLeft}
 shelf.onwheel=e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX))shelf.scrollLeft+=e.deltaY}
}
function rememberEdit(){
 const before=Object.fromEntries(gardenKeys.map(k=>[k,k==='layout'?plots:S[k]]))
 history.push(JSON.stringify(before))
 if(history.length>24)history.shift()
}
function undoEdit(){
 if(!history.length)return
 Object.assign(S,JSON.parse(history.pop()))
 loadGarden();world.reloadGround();trailStart=null;shelfX=0
 save();cancelHold(true);toast('已撤销上一步')
}
const categories=['树木','建筑','花草','装饰','动物','菜地']
function sceneRows(){
 const rows=[]
 function add(source,index,[k,x,z]){
  const group=tree(k)?0:['mill','cottage','beacon','bridge'].includes(k)?1:soft(k)||k.includes('bush')?2:source==='pet'?4:source==='tile'?5:3
  rows.push({source,index,k,x,z,group})
 }
 S.scenery.forEach((p,i)=>add('scenery',i,p))
 S.furniture.forEach((p,i)=>add('index',i,p))
 pets.forEach((p,i)=>{if(!p[5])add('pet',i,p)})
 plots.forEach((p,i)=>add('tile',i,['soil',...p]))
 if(bridge)add('crossing',0,['bridge',...bridge])
 return rows
}
function sceneList(group,page=0){
 const all=sceneRows(),items=all.filter(v=>v.group===group).sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z))
 const n=Math.max(1,Math.ceil(items.length/12)),nav=(i)=>'list:'+group+':'+i
 let tabs=categories.map((c,i)=>btn('list:'+i,c,i===group?'primary':'secondary')).join('')
 let cards=items.slice(page*12,page*12+12).map(({k,source,index,x,z},j)=>btn('pick:'+source+':'+index,pic(k)+'<b>'+decor[k][0]+' '+(page*12+j+1)+'</b><small>横 '+x.toFixed(1)+'　纵 '+z.toFixed(1)+'</small>','item')).join('')
 open('list','场景清单','<div class="scene-tabs">'+tabs+'</div><p class="note">共 '+items.length+' 件，按距离排列，点选可定位。</p><div class="grid scenery-grid">'+cards+'</div><div class="actions">'+btn(nav(page-1),'上一页','secondary',page?'':'disabled')+'<b>'+(page+1)+' / '+n+'</b>'+btn(nav(page+1),'下一页','secondary',page+1<n?'':'disabled')+'</div><div class="actions">'+btn('tidy:'+group,'收起本类','secondary',items.length?'':'disabled')+btn('tidy:6','全部收起','secondary')+'</div>','build','wide')
}
function pick(source,i,locate=false){
 const obj=source==='index'?S.furniture[i]:source==='scenery'?S.scenery[i]:source==='pet'?pets[i]:source==='crossing'?['bridge',...bridge]:['soil',...plots[i],0,1]
 if(locate)world.focusOn(obj[1],obj[2])
 hold(obj[0],{[source]:source==='crossing'?true:i},obj)
}
function hold(k,ref={},now=null){
 const stored=!now?S.stock[k]?.at(-1):null
 const scale=now?.[4]??stored?.scale??(ref.pet>=0?pets[ref.pet][4]:1)
 held={k,index:-1,tile:-1,scenery:-1,pet:-1,crossing:false,scale,angle:now?.[3]??stored?.angle??0,pos:now?.slice(1,3),original:now,existing:!!now,pinned:false,cursor:0,sites:[],...ref}
 const blocks=held.blocks=[]
 function block([other,x,z,a,s=1]){
  if(soft(other)&&!soft(k))return
  let r=(tree(other)?.68:decor[other][2])*s
  if(soft(k)&&tree(other))r=.26*s
  blocks.push([x,z,r,other])
 }
 S.furniture.forEach((o,i)=>{if(i!==held.index)block(o)})
 S.scenery.forEach((o,i)=>{if(i!==held.scenery)block(o)})
 pets.forEach((o,i)=>{if(i!==held.pet&&!o[5])block(o)})
 if(k==='bridge'){
  held.sites=bridgeSpots(S.scenery,S.furniture,pets)
 }else{
  for(let z=-8.625;z<=9.125;z+=.375)for(let x=-11.25;x<=11.25;x+=.375){
   if(!valid(x,z)||held.sites.some(([u,v])=>(x-u)**2+(z-v)**2<.87))continue
   held.sites.push([x,z])
  }
 }
 const order=([x,z])=>Math.hypot(x,z)+(now&&Math.hypot(x-now[1],z-now[2])<1.1?20:0)
 held.sites.sort((a,b)=>order(a)-order(b))
 world.sites(held.sites)
 world.decorate(S.furniture,held);buildbar()
 $('#hint').textContent=decor[k][0]+' · '+(k==='bridge'?'点击河面，自动对齐两岸':k==='duck'?'请选择水面':'点选位置，白圈是推荐空地')
 if(now)see(...held.pos)
 tick()
}
function valid(x,z){
 const {k,tile,scale,original,blocks}=held
 if(original&&x===original[1]&&z===original[2])return true
 if(k==='bridge')return held.sites.some(([u,v])=>u===x&&v===z)
 const r=(tree(k)?.68:decor[k][2])*scale,water=Math.abs(x-river(z))-width(z)
 const edge=soft(k)||tree(k)||k.includes('bush')||k==='fence'
 if(held.pet>=0&&(Math.abs(x)>11.35||z< -8.85||z>9.35))return false
 if(Math.abs(x)>(edge?18:11.5)||z< (edge?-18:-9)||z>(edge?20:9.5))return false
 if(k==='duck'?water>-.42:water<r+.078)return false
 if(bridge){
  const [bx,bz,a,s]=bridge,c=Math.cos(a),sn=Math.sin(a)
  if(Math.abs((x-bx)*c-(z-bz)*sn)<2.064*s+r&&Math.abs((x-bx)*sn+(z-bz)*c)<.97*s+r)return false
 }
 if(plots.some(([u,v],i)=>i!==tile&&Math.abs(u-x)<r+.794&&Math.abs(v-z)<r+.794))return false
 for(let j=0;j<blocks.length;j++){
  const [u,v,d,other]=blocks[j],dx=Math.abs(x-u),dz=Math.abs(z-v)
  if(k==='cottage'||other==='cottage'){
   if(dx<d+r-.04&&dz<d+r-.23)return false
  }else if(dx*dx+dz*dz<(r+d-.036)**2)return false
 }
 return true
}
function targetPos(h){
 let x=Math.round(h.x*8)/8,z=Math.round(h.z*8)/8
 if(held.k==='bridge'&&held.sites.length)return held.sites.reduce((p,v)=>Math.abs(v[1]-z)<Math.abs(p[1]-z)?v:p)
 if(held.tile>=0&&h.type==='plot'&&h.index!==held.tile)return plots[h.index]
 const radius=valid(x,z)?.185:.538
 return held.sites.find(([u,v])=>Math.hypot(h.x-u,h.z-v)<radius)||[x,z]
}
function swapAt(x,z){
 return held.tile<0?-1:plots.findIndex(([u,v],i)=>i!==held.tile&&u===x&&v===z)
}
function see(x,z,angle=held.angle,scale=held.scale){
 const swap=swapAt(x,z)>=0,ok=swap||valid(x,z)
 world.preview([held.k,x,z,angle,scale],ok,decor[held.k][2]*scale)
 $('#hint').textContent=decor[held.k][0]+' · '+(swap?'放置后交换两块菜地':!ok?held.k==='duck'?'请放在开阔的水面上':'这里放不下，换个位置吧':held.k==='bridge'?'点河面选择能过河的桥位':held.pinned?'可以放置，也可以再选位置':'点选位置，再确认放置')
}
function hover(h){
 if(!held||held.pinned||modal)return
 see(...targetPos(h))
}
function buildTap(h){
 if(brush)return paintLand(h)
 if(!held){
  const source={decor:'index',plot:'tile',pet:'pet',scenery:'scenery',crossing:'crossing'}[h.type]
  if(source)pick(source,h.index)
  else toast('点一下要移动的物件，也可以打开场景清单')
 }else{
  held.pos=targetPos(h);held.pinned=true;see(...held.pos)
 }
}
function cancelHold(keepBrush=false){
 if(!keepBrush){brush='';trailStart=null}
 held=null;world.sites([]);world.preview(null);world.decorate(S.furniture);tick()
 if(isBuild())buildbar()
}
function place(){
 if(!held?.pos)return toast('先在画面上点选位置')
 const {k,index,tile,angle,scale,pet,scenery,existing}=held
 const [x,z,a=angle,s=scale]=held.pos,pos=[x,z],obj=[k,x,z,a,s],swap=swapAt(x,z)
 if(swap<0&&!valid(x,z))return toast('这里放不下，请再选一处')
 const buying=!existing&&pet<0&&!S.storage[k]
 if(buying){
  let [,cost,,gate]=decor[k],walletKey=gate==='gem'?'gems':'coins'
  if(!cost||S[walletKey]<cost)return toast('余额不够啦')
  S[walletKey]-=cost;count('build');S.xp+=5
  history=[]
 }else rememberEdit()
 const stored=!existing&&pet<0&&S.storage[k]?S.stock[k]?.pop():null
 if(!existing&&pet<0&&!buying)S.storage[k]--
 if(swap>=0)plots[swap]=plots[tile]
 if(tile>=0)plots[tile]=pos
 else if(index>=0)S.furniture[index]=obj
 else if(scenery>=0)S.scenery[scenery]=obj
 else if(pet>=0)pets[pet]=obj
 else if(k==='bridge'){S.crossing=obj.slice(1);applyLandscape(S)}
 else if(k==='soil'){plots.push(pos);S.fields.push(stored?.field||null)}
 else if(stored?.scenery)S.scenery.push(obj)
 else S.furniture.push(obj)
 cancelHold();award();sfx('win');pop(...world.project(x,1,z),art('heart')+'布置好啦')
}
function stash({k,index=-1,tile=-1,pet=-1,scenery=-1}){
 if(pet>=0){pets[pet][5]=true;return}
 const info={}
 if(tile>=0){plots.splice(tile,1);info.field=S.fields.splice(tile,1)[0]}
 else if(k==='bridge'){S.crossing=null;applyLandscape(S)}
 else{
  const row=scenery>=0?S.scenery.splice(scenery,1)[0]:S.furniture.splice(index,1)[0]
  info.angle=row[3];info.scale=row[4]||1;info.scenery=scenery>=0
 }
 ;(S.stock[k]??=[]).push(info)
 S.storage[k]=(S.storage[k]||0)+1
}
function putAway(rows){
 // Within each array remove large indices first so the rest of the selection stays valid.
 rows.sort((a,b)=>b.index-a.index).forEach(({k,source,index})=>stash({k,[source]:index}))
 shelfX=0
}
function tidy(group){
 close();rememberEdit()
 putAway(sceneRows().filter(r=>group===6||r.group===group))
 if(group===6){S.trails=[];applyLandscape(S);world.reloadGround()}
 save();cancelHold();toast('已收起，可从布置栏放回或撤销')
}
function paintLand(h){
 if(brush==='shore')return
 const pt=[h.x,h.z].map(v=>Math.max(-15,Math.min(15,Math.round(v*4)/4)))
 if(brush==='path'){
  if(trailStart){
   if(Math.hypot(trailStart[0]-pt[0],trailStart[1]-pt[1])<.38)return
   rememberEdit();S.trails.push([trailStart,pt]);world.reloadGround();save()
  }
  trailStart=pt;world.sites([pt]);buildbar()
 }else{
  let d=.84,at
  S.trails.forEach((p,i)=>p.slice(1).forEach(([u,v],j)=>{
   const [x,z]=p[j],dx=u-x,dz=v-z
   const t=Math.max(0,Math.min(1,((h.x-x)*dx+(h.z-z)*dz)/(dx*dx+dz*dz||1)))
   const gap=Math.hypot(h.x-x-t*dx,h.z-z-t*dz)
   if(gap<d){d=gap;at=[i,j]}
  }))
  if(!at)return toast('点在要擦除的小路上')
  const [i,j]=at,p=S.trails[i]
  rememberEdit();S.trails.splice(i,1,...[p.slice(0,j+1),p.slice(j+1)].filter(l=>l.length>1))
  world.reloadGround();save();buildbar()
 }
}
function shiftWater(sign,confirmed){
 const dx=sign*.5
 if(Math.abs(S.streamOffset+dx)>2)return toast('已经到达这侧的边界')
 const affected=sceneRows().filter(({k,x,z})=>{
  if(k==='duck')return Math.abs(x+dx)>11.35
  if(k==='bridge')return Math.abs(x+dx)+(2.019*bridge[3]+.4)*Math.abs(Math.cos(bridge[2]))>11.48
  const margin=Math.min(2,decor[k][2]*(friends[k]?1.05:.89))
  const dry=Math.abs(x-river(z))-width(z),next=Math.abs(x-river(z)-dx)-width(z)
  if(next<margin&&next<dry)return true
  if(!bridge)return false
  const [u,v,a,s]=bridge
  return Math.abs((x-u-dx)*Math.cos(a)-(z-v)*Math.sin(a))<2.18*s+margin&&Math.abs((x-u-dx)*Math.sin(a)+(z-v)*Math.cos(a))<.99*s+margin
 })
 if(affected.length&&!confirmed)return open('shore','移动水岸','<p class="note">木桥和小鸭会随水面移动。沿岸或边界有 '+affected.length+' 件物品需要收起，之后可以免费放回。</p><div class="actions">'+btn('close','取消','secondary')+btn('shiftok:'+sign,'收起并移动','primary')+'</div>')
 if(modal)close()
 rememberEdit();putAway(affected)
 S.streamOffset+=dx
 if(bridge)bridge[0]+=dx
 for(const p of pets)if(p[0]==='duck')p[1]+=dx
 applyLandscape(S);world.reloadGround();save();cancelHold(true)
}
// 钓鱼和三地共用的图鉴
function fishButton(){
 return '<span class="sticker"><i class="art fish-icon">'+fishIcon(fishList[0].id)+'</i></span><span class="caption">钓鱼</span>'
}
function fishBook(){
 const map=S.current.split('-')[0],known=fishList.filter(f=>S.fish[f.id]).length
 const sections=[map,...Object.keys(maps).filter(id=>id!==map)].map(id=>{
  const list=fishList.filter(f=>f.map===id)
  return '<h3>'+maps[id].name+(map===id?'<small>当前钓点</small>':'')+'</h3><div class="grid">'+list.map(f=>{
   const n=S.fish[f.id]||0
   return '<div class="item species '+(n?'':'unknown')+'">'+fishIcon(f.id)+'<b>'+f.name+'</b><small>'+(n?'已钓到 '+n+' 条':money(f.coins)+' · '+f.xp+' 经验')+'</small></div>'
  }).join('')+'</div>'
 }).join('')
 open('book','鱼鱼图鉴　'+known+' / '+fishList.length,'<div class="fishbook"><div class="actions">'+btn('fish','去钓鱼','primary')+btn('maps','换个钓点','secondary')+'</div>'+sections+'<p class="note">每张地图有 3 种鱼。点水面或在岸边按 E 也能抛竿。</p></div>','','wide')
}
function fish(){
 close();$('#feed')?.remove();world.pause(true);game.hidden=false;hud.hidden=true
 disposer=startFishing(game,S.current.split('-')[0],{
  onExit(){disposer?.();disposer=null;game.hidden=true;hud.hidden=false;world.pause(false);fishBook()},
  onCatch(id){
   const f=fishList.find(o=>o.id===id)
   if(!f)return
   count('catch')
   if(!S.fish[id])count('species')
   S.fish[id]=(S.fish[id]||0)+1
   award(f.coins,0,f.xp)
  },sfx
 })
}
// 学习屋
const subjects={math:['数学','蓝莓种子','blueberry'],english:['英语','玫瑰拱门','arch']}
function study(){
 quiz=null
 open('study','学习屋','<div class="actions grades">'+[4,5,6].map(g=>btn('grade:'+g,'四五六'[g-4]+'年级',g===S.grade?'primary':'secondary')).join('')+'</div><p class="note">每轮 5 题，答对 3 题得宝石，首次达标解锁新奖励</p><div class="subjects">'+Object.entries(subjects).map(([k,[label,reward,key]])=>
 btn('quiz:'+k,'<strong>'+label+'挑战</strong>'+pic(key)+'<b>'+(S.unlocks[k]?'已解锁':'解锁')+reward+'</b><small>本年级最佳 '+(S.stats[S.grade+k]||0)+' / 5</small><span class="primary">开始答题</span>','item subject '+k)).join('')+'</div>','study')
}
function question(){
 const {list,i,subject,score,choice}=quiz
 const q=list[i],answered=choice!==null
 open('question',subjects[subject][0]+'挑战',`
 <div class="row"><b>第 ${i+1} / 5 题</b><span class="stretch"></span>${money(score,'star')}</div>
 <div class="question">${esc(q.question)}</div>
 ${q.options.map((s,j)=>btn('answer:'+j,'<span>'+'ABC'[j]+'</span>'+esc(s),'option '+(answered?j===q.answer?'correct':choice===j?'wrong':'':''),answered?'disabled':'')).join('')}
 ${answered?'<div class="explain"><b>'+(q.answer===choice?'答对啦！':'正确答案是 '+'ABC'[q.answer]+'。')+'</b>'+esc(q.explanation)+'</div><div class="actions">'+btn('next',i===4?'领取奖励':'下一题','primary')+'</div>':''}`,'study')
}
function answer(j){
 if(!quiz||quiz.choice!==null)return
 quiz.choice=j
 if(j===quiz.list[quiz.i].answer){quiz.score++;sfx('coin');count('quiz');save();wallet()}
 else sfx('bad')
 question()
}
function next(){
 if(!quiz||quiz.choice===null)return
 if(++quiz.i<5){quiz.choice=null;question();return}
 const {subject,score}=quiz,pass=score>=3,fresh=pass&&!S.unlocks[subject]
 let key=S.grade+subject
 S.stats[key]=Math.max(score,S.stats[key]||0)
 if(pass)S.unlocks[subject]=true
 if(fresh&&subject==='english'){S.storage.arch=(S.storage.arch||0)+1;history=[]}
 const coins=score*10,gems=pass?score===5?5:3:0
 award(coins,gems,score*5);sfx('win')
 const [,reward,id]=subjects[subject]
 open('result',pass?'闯关成功！':'练习完成',`<div class="result"><strong>答对 ${score} / 5 题</strong>
  <div class="rewards">${money(coins)}${money(gems,'gem')}${money((score*5)+' 经验','star')}</div>
  ${fresh?pic(id)+'<p>已解锁'+reward+'！'+(id==='arch'?'送你一座，去布置吧。':'去播种试试吧。')+'</p>':pass?'<p>这轮学得真棒！</p>':'<p>再试一次，答对 3 题就能获得解锁奖励。</p>'}
  <div class="actions">${btn('study','学习屋','secondary')}${fresh?btn('tool:'+(id==='arch'?'build':'seed'),'去使用','primary'):btn('quiz:'+subject,'再来一轮','primary')}</div></div>`,'star')
 quiz=null
}
// 游乐园
import runPic from '../assets/run.webp'
import kartPic from '../assets/kart.webp'
const games={run:['软糖障碍赛','左右换道，跳过障碍收集星星',runPic],kart:['甜心卡丁车','弯道转向，蓄力加速冲线',kartPic],memory:['水果翻翻乐','翻开卡片，找出 6 对好朋友']}
function showArcade(){
 open('arcade','莓莓游乐园',Object.entries(games).map(([k,[name,hint,image]])=>
  btn('play:'+k,'<div class="cover '+k+'">'+(image?'<img src="'+image+'" alt="">':pic('strawberry')+pic('blueberry'))+'</div><div class="stretch"><strong>'+name+'</strong><small>'+hint+'</small>'+(S.records[k]?'<small class="best">最佳 '+(k==='memory'?S.records[k]+' 步':'第 '+S.records[k]+' 名')+'</small>':'')+'</div><span class="go">'+glyph('left')+'</span>','gamecard')).join(''),'arcade','wide')
}
function play(k){
 close()
 if(k==='memory')return flipStart()
 world.pause(true);game.hidden=false;hud.hidden=true
 const cleanup=()=>{disposer?.();disposer=null;world.pause(false);game.hidden=true;hud.hidden=false}
 disposer=startArcade(game,k,{onExit(){cleanup();showArcade()},onFinish(result){cleanup();prize(k,result)},sfx})
}
function prize(k,{rank,total,time,score}){
 const mem=k==='memory'
 let coins=mem?40+Math.max(0,21-score)*3:Math.round(44+score+12*(5-rank))
 let gems=mem?score<=13?3:1:rank<=2?3:1
 S.records[k]=Math.min(S.records[k]||99999,mem?score:rank)
 count('race');award(coins,gems,15)
 open('prize',mem?'全部配对成功！':'顺利冲线！','<div class="result"><strong>'+(mem?'用了 '+score+' 步':'第 '+rank+' 名 / 共 '+total+' 人')+'</strong><p>'+games[k][0]+'　'+time+' 秒'+(mem?'':'　收集 '+score+' 颗星')+'</p><div class="rewards">'+money(coins)+money(gems,'gem')+money('15 经验','star')+'</div><div class="actions">'+btn('arcade','游乐园','secondary')+btn('play:'+k,'再玩一次','primary')+'</div></div>','star')
}
function flipStart(){
 const a=Object.keys(seeds),deck=[...a,...a]
 for(let i=11;i>0;i--){let j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
 memory={deck,pair:[],found:[],turns:0,t:Date.now()}
 open('memory','水果翻翻乐','<div class="note" id="flips">翻开两张相同的卡片配对</div><div class="match">'+deck.map((k,i)=>btn('flip:'+i,'<span>?</span>'+pic(k),'card','aria-label="翻开第 '+(i+1)+' 张卡"')).join('')+'</div>','arcade')
}
function flip(i){
 let m=memory
 if(!m||m.found.includes(i)||m.pair.includes(i)||m.pair.length===2)return
 const el=j=>$('.match').children[j]
 m.pair.push(i);el(i).classList.add('up')
 if(m.pair.length<2)return
 m.turns++;let [a,b]=m.pair
 if(m.deck[a]===m.deck[b]){
  m.found.push(a,b);m.pair=[]
  el(a).classList.add('found');el(b).classList.add('found');sfx('coin')
  if(m.found.length===12)setTimeout(()=>{
   if(memory!==m)return
   memory=null;sfx('win');prize('memory',{score:m.turns,time:Math.ceil((Date.now()-m.t)/1000)})
  },450)
 }else setTimeout(()=>{
  if(memory!==m)return
  el(a).classList.remove('up');el(b).classList.remove('up');m.pair=[]
 },730)
 $('#flips').textContent='用了 '+m.turns+' 步　已配对 '+m.found.length/2+' / 6'
}
function command(cmd){
 const [key,k]=cmd.split(':'),i=Number(k)
 if(network?.blocking())return
 if(watching()&&!['online','homeIsland','talk','zin','zout','center','close'].includes(key))return
 if(network?.queued()&&!['online','homeIsland','talk','zin','zout','center','close'].includes(key)){network.show('games');return}
 soundInit()
 if(!['answer','music','sound','flip'].includes(key))sfx()
 switch(key){
 case 'online':network.show();break
 case 'homeIsland':network.back();break
 case 'talk':network.show('talk');break
 case 'close':close();break
 case 'near':world.player.act();break
 case 'maps':variant=free;atlas();break
 case 'variant':variant=!!i;atlas();break
 case 'visit':visit(k);break
 case 'tasks':showTasks();break
 case 'claim':{
  if(!readyTask(i))break
  const [,,,c,g]=tasks[i];S.claimed.push(i);award(c,g);showTasks();sfx('win');toast('领取成功 '+money(c)+money(g,'gem'));break
 }
 case 'bag':bag();break
 case 'order':{
  const [kind,n]=currentOrder(),value=valueOrder()
  if((S.bag[kind]||0)<n)break
  S.bag[kind]-=n;S.orders++;count('order');award(value,1,10);bag();sfx('win');toast('订单完成 '+money(value)+money(1,'gem'));break
 }
 case 'sell':case 'sellall':{
  let amount=0
  for(let id of Object.keys(S.bag)){
   if(k&&k!==id||S.bag[id]<=0)continue
   const n=k?1:S.bag[id]
   amount+=n*seeds[id][3];S.bag[id]-=n
  }
  award(amount);bag();toast('卖出成功 '+money(amount));sfx('coin');break
 }
 case 'tool':
  close()
  if(k==='seed')chooseSeed()
  else setMode(k)
  break
 case 'choose':{
  seed=k;close()
  if(seedTile>=0){farm(seedTile,'seed');seedTile=-1}
  else setMode('seed')
  break
 }
 case 'all':allFarm();break
 case 'profile':case 'settings':settings(key);break
 case 'roof':
  if(!roofOpen(i))return toast(roofs[i][2]+'后可解锁'+roofs[i][1])
  S.roof=roofs[i][0];world.paint(S.roof);save();close();toast('换上了'+roofs[i][1]+'屋顶！');break
 case 'feed':feed(i);break
 case 'hidefeed':$('#feed')?.remove();break
 case 'rename':{
  const n=$('#farmname').value.trim()
  if(!n)return toast('取个喜欢的名字吧')
  S.name=n;save();wallet();toast('已保存农场名');break
 }
 case 'sound':case 'music':
  S[key]=!S[key];save();wallet();sfx()
  if(modal==='settings')settings()
  else toast(S.music?'已开启背景音乐':'已关闭背景音乐')
  break
 case 'zin':world.zoomBy(1.157);break
 case 'zout':world.zoomBy(1/1.157);break
 case 'center':world.reset();break
 case 'finishbuild':setMode('hand');toast('布置已保存');break
 case 'list':sceneList(i,Number(cmd.split(':')[2]||0));break
 case 'pick':close();pick(k,Number(cmd.split(':')[2]),true);break
 case 'tidy':
  open('confirm','收起'+(i===6?'全部物件':categories[i]),'<p class="note">'+(i===6?'小路会清除，所有物件和动物会收进布置栏。':'本类物件会全部收进布置栏。')+'菜地保留作物进度，动物保留亲密度。可以免费放回。</p><div class="actions">'+btn('close','取消','secondary')+btn('tidyok:'+i,'确认收起','primary')+'</div>');break
 case 'tidyok':tidy(i);break
 case 'undo':undoEdit();break
 case 'brush':brush=k;trailStart=null;world.sites([]);buildbar();break
 case 'shift':case 'shiftok':shiftWater(i,key==='shiftok');break
 case 'petback':if(pets[i][5])hold(pets[i][0],{pet:i});break
 case 'buy':{
  const [,p,,gate]=decor[k]
  if(!S.storage[k]&&S[gate==='gem'?'gems':'coins']<p)return toast(gate==='gem'?'去学习屋赚宝石吧':'金币不够啦，去背包卖点收成吧')
  hold(k);break
 }
 case 'store':
  if(held?.existing){
   rememberEdit();stash(held);shelfX=0;save();cancelHold();toast('已收起，可从布置栏免费放回')
  }
  break
 case 'find':
  if(!held.sites.length)return toast('没有合适的位置，先收起一些物件吧')
  held.pos=held.sites[held.cursor++%held.sites.length]
  held.pinned=true;world.focusOn(...held.pos);see(...held.pos);break
 case 'rotate':if(held&&!['bridge','soil'].includes(held.k)){held.angle+=Math.PI/4;held.pinned=true;if(held.pos)see(...held.pos)}break
 case 'cancel':cancelHold();break
 case 'place':place();break
 case 'book':fishBook();break
 case 'fish':fish();break
 case 'study':study();break
 case 'grade':S.grade=i;save();study();break
 case 'quiz':quiz={subject:k,list:makeQuiz(S.grade,k),score:0,i:0,choice:null};question();break
 case 'answer':answer(i);break
 case 'next':next();break
 case 'arcade':showArcade();break
 case 'play':play(k);break
 case 'flip':flip(i);break
 }
}
document.addEventListener('click',e=>{
 if(!game.hidden)return
 const target=e.target.closest('[data-a]')
 if(target&&!target.disabled)command(target.dataset.a)
 else if(e.target.classList.contains('shade'))close()
})
document.addEventListener('keydown',e=>{
 if(network?.blocking()||!game.hidden||e.target.matches('input')&&e.key!=='Escape')return
 if(!modal&&e.code==='KeyM'){command('maps');return}
 if(e.key==='Escape'){if(modal)close();else if(watching())network.back();else if(held||brush)cancelHold();else setMode('hand')}
 else if(!modal&&e.key==='r'&&held)command('rotate')
 else if(!modal&&e.key==='Enter'&&held&&!e.target.matches('button'))place()
})
function boot(){
 startWorld()
 world.paint(S.roof)
 pets.forEach((_,i)=>world.petStyle(i,S.fed[i]||0))
 world.decorate(S.furniture);hudInit();world.player.mount();tick()
}
function atlas(){
 const preview=__MAP_PREVIEWS__
 open('maps','选择地图','<div class="actions grades">'+btn('variant:0','主题农场',variant?'secondary':'primary')+btn('variant:1','空地自建',variant?'primary':'secondary')+'</div><p class="note">'+(variant?'每张空地独立保存。小屋、12 块菜地和装饰都可以自由摆放。':'切换地图时自动保存，金币、背包和学习进度共用。')+'</p><div class="mapgrid">'+Object.entries(maps).map(([id,m])=>{
  const key=id+(variant?'-free':''),same=key===S.current
  return btn('visit:'+key,'<div class="mapimage"><img src="'+(preview[key]||preview[id]||'')+'" alt=""/></div><div><b>'+m.name+'</b><small>'+m.about+'</small></div><em>'+(same?'当前位置':S.homesteads[key]?'继续':variant?'开始布置':'前往')+'</em>','destination '+(same?'here':''))
 }).join('')+'</div>','','atlas')
}
function visit(key){
 close()
 if(key===S.current)return
 history=[];brush='';held=null;trailStart=null;shelfX=0
 world.dispose()
 effects.innerHTML='';markers=[];snap=undefined
 const fresh=!S.homesteads[key]
 switchMap(key);mode=fresh&&free?'build':'hand';seedTile=-1
 boot()
 toast((fresh&&free?'来布置你的':'欢迎来到')+theme.name)
}
function changeIsland(scene,stay,landing=null){
 const position=stay?world.player.pose():landing
 if(modal)close()
 if(isBuild())setMode('hand')
 history=[];brush='';held=null;trailStart=null;shelfX=0
 world.dispose();markers=[];snap=undefined;mode='hand'
 displayIsland(scene,position)
 boot()
}
boot()
network=createIslands({getWorld:()=>world,hud,game,toast,sfx,pic,wallet,tick,changeIsland,
 isBusy:()=>!!modal||!game.hidden||isBuild(),prepare(){if(modal)close();if(isBuild())setMode('hand');$('#feed')?.remove();world.player.stop()}})
network.init()
if(!persistent)toast('浏览器不允许保存进度，当前可临时游玩',5500)
