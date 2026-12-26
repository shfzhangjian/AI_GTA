import './style.css'
import {publicBase} from './assets.js'
import * as L from 'lucide'
import iso from 'i18n-iso-countries'
import {createGlobe} from './globe'
import {startBattle} from './battle'
import {TYPES,defaultUnits,equipment,isSea,isAir,forces,faction} from './catalog'
import {loadAtlas,getField,sector} from './terrain'
import {playTheme,unlock,loadSettings,setVolume,enableAudio,stopEffects} from './audio'
import {showModel} from './viewer'
import {builds,techs,prices,start,date,total,town,owned,cost,summary,objectives,log,tick,difficulty,leader,policies} from './sim'
import {createDialogs} from './dialogs'

const $=s=>document.getElementById(s)
const icons={Coins:L.Coins,Boxes:L.Boxes,FlaskConical:L.FlaskConical,Shield:L.Shield,Earth:L.Earth,
 Building2:L.Building2,Orbit:L.Orbit,Swords:L.Swords,Handshake:L.Handshake,Satellite:L.Satellite,
 Settings:L.Settings,Pause:L.Pause,Play:L.Play,CalendarDays:L.CalendarDays,ChevronRight:L.ChevronRight,
 ChevronDown:L.ChevronDown,ArrowRight:L.ArrowRight,ChevronLeft:L.ChevronLeft,ChevronsRight:L.ChevronsRight,
 LocateFixed:L.LocateFixed,Search:L.Search,Plus:L.Plus,Minus:L.Minus,SlidersHorizontal:L.SlidersHorizontal,
 Landmark:L.Landmark,Flag:L.Flag,MousePointer2:L.MousePointer2,ScanLine:L.ScanLine,BookOpen:L.BookOpen,
 Save:L.Save,Volume2:L.Volume2,VolumeX:L.VolumeX,NotebookText:L.NotebookText,Radio:L.Radio,RadioTower:L.RadioTower,
 Expand:L.Expand,Globe2:L.Globe2,MapPin:L.MapPin,Star:L.Star,ShieldCheck:L.ShieldCheck,Users:L.Users,
 CircleHelp:L.CircleHelp,Compass:L.Compass,Crosshair:L.Crosshair,Factory:L.Factory,Radar:L.Radar,
 X:L.X,Check:L.Check,ChartNoAxesCombined:L.ChartNoAxesCombined,Layers:L.Layers,LockKeyhole:L.LockKeyhole,
 List:L.List,Target:L.Target,Trophy:L.Trophy,ExternalLink:L.ExternalLink,ArrowLeft:L.ArrowLeft,
 Rocket:L.Rocket,ArrowLeftRight:L.ArrowLeftRight,Info:L.Info,Map:L.Map,Castle:L.Castle,Undo2:L.Undo2,
 Cpu:L.Cpu,ShieldHalf:L.ShieldHalf,Banknote:L.Banknote,SquareStack:L.SquareStack,Crown:L.Crown}
function icon(key,size=18){
 const i=key.replace(/(^|-)(.)/g,(_,h,c)=>c.toUpperCase())
 const svg=L.createElement(icons[i]||L.Circle)
 for(const [k,v] of Object.entries({width:size,height:size,'stroke-width':1.7,'aria-hidden':'true'}))svg.setAttribute(k,v)
 return svg.outerHTML
}
const nf=n=>Math.round(n).toLocaleString('en-US')
const flag=o=>`<img class="flag" alt="${o.name}国旗" src="${publicBase}flags/${iso.alpha3ToAlpha2(o.id).toLowerCase()}.svg">`
const action=(a,l,i='',c='',title='')=>`<button class="${c}" data-act="${a}" ${title?'title="'+title+'" aria-label="'+title+'"':''}>${i?icon(i):''}${l}</button>`
const round=(a,i,title)=>action(a,'',i,'square',title)
const key='meridian-v1'
let world,state,c,index=0,mode='world',speed=0,globe,noticeTimer,unmount,dialogs,open='',combat=false
let sound=true,ctx,pausedBeforeModal=0,launching=false
function blip(high=false){
 if(!sound||!window.AudioContext)return
 unlock()
 try{
  ctx??=new AudioContext()
  const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime
  o.type='sine';o.frequency.setValueAtTime(high?840:570,t);o.frequency.exponentialRampToValueAtTime(high?1120:420,t+.065)
  g.gain.setValueAtTime(.033,t);g.gain.exponentialRampToValueAtTime(.00001,t+.125)
  o.connect(g).connect(ctx.destination);o.start();o.stop(t+.13)
 }catch{}
}
const byId=id=>world.countries.find(o=>o.id===id)
const home=()=>byId(state.id)
const current=()=>c.cities[index]
const mine=()=>owned(state,c.id,index)
const typeOf=o=>o.id===state.id?'本国':state.treaties.includes(o.id)?'贸易伙伴':'中立'
function save(){
 try{localStorage.setItem(key,JSON.stringify(state));return true}
 catch{notify('浏览器未允许本地存档，请检查存储设置');return false}
}
function notify(text){
 clearTimeout(noticeTimer)
 $('notice').textContent=text;$('notice').classList.add('show')
 noticeTimer=setTimeout(()=>$('notice').classList.remove('show'),2700)
}
function setSpeed(s){
 speed=s
 renderHead()
}
function renderHead(){
 const r=summary(state)
 const resource=(i,label,value,inc,cls)=>`<div class="resource ${cls}" title="${label} ${inc?'每月增加 '+inc:'由编制和科技决定'}">
  ${icon(i,25)}<div><span>${label}</span><strong>${nf(value)}</strong></div>${inc?'<small>+'+nf(inc)+'</small>':''}</div>`
 $('head').innerHTML=`<button class="brand" data-act="home" title="返回本国"><img src="${publicBase}sigil.svg" alt=""><span>经纬纪元<small>M E R I D I A N</small></span></button>
 <div class="resources">${resource('coins','资金',state.funds,r.cash,'money')}${resource('boxes','物资',state.metal,r.goods,'goods')}${resource('flask-conical','科研',state.research,r.science,'science')}${resource('shield-half','军力',r.strength,0,'military')}</div>
 <div class="clock"><div class="date">${icon('calendar-days',17)}${date(state)}</div><div class="timekeys">
 ${action('play','',speed?'pause':'play','play',speed?'暂停':'开始时间')}
 ${action('speed',(speed||1)+'×','','rate','切换时间倍速')}
 ${action('step','','chevrons-right','step','推进一个月')}</div></div>
 ${round('settings','settings','设置与存档')}`
}
const rail=[['world','earth','世界'],['city','building-2','城市'],['tech','flask-conical','科技'],['arms','shield-half','军备'],['dip','handshake','外交'],['war','swords','作战']]
function renderNav(){
 $('rail').innerHTML=rail.map(([a,i,l])=>`<button data-act="${a}" class="${(open||mode)===a||(!open&&mode==='orbit'&&a==='world')?'active':''}">${icon(i,26)}${l}</button>`).join('')
}
function renderFrame(){
 const city=mode==='city',orb=mode==='orbit'
 $('game').dataset.view=mode
 renderNav()
 const complete=objectives(state).filter(([,n,d])=>n>=d).length
 $('context').innerHTML=city?action('world','返回地球','arrow-left','back'):`<button data-act="missions" class="goal">
 <span>${icon('target',19)} 战略目标 <b>${complete} / 3</b>${icon('chevron-right',15)}</span>
 <strong>${state.victory?'星海时代':orb?'天穹工程':'经纬计划'}</strong>
 <i>${[1,2,3].map(i=>'<u class="'+(complete>=i?'done':'')+'"></u>').join('')}</i></button>`
 $('maptools').innerHTML=`<div class="zoom">${round('zoomin','plus','放大')+round('zoomout','minus','缩小')+round('center','locate-fixed','重新定位')}</div>
 ${city?'':`<div class="viewmode">${action('world','地球视角','earth',orb?'':'selected')}${action('orbit','卫星视角','satellite',orb?'selected':'')}</div>`}`
 $('bar').innerHTML=`<button class="news" data-act="logs">${icon('radio',18)}<b>战略动态</b><span>${state.history[0]?.[1]||'欢迎进入经纬纪元'}</span>${icon('chevron-right',16)}</button>
 <span class="coordinates">${icon('crosshair',14)}<span id="coords">${city?current().name+' · 城市视图':''}</span></span>
 <div>${action('help','操作指南','book-open')+round('sound',sound?'volume-2':'volume-x',sound?'关闭声音':'开启声音')+round('fullscreen','expand','全屏')}</div>`
}
function portrait(o){
 const [n,name]=leader(o,world.countries.indexOf(o))
 return `<div class="hero"><div class="art" style="background-position:${(n%3)*50}% ${Math.floor(n/3)*50}%"></div>
 <div class="heroInfo"><div class="eyebrow"><i></i>${o.region}　/　${typeOf(o)}</div>
 <button class="national ${o.name.length>5?'long':''}" data-act="countries">${flag(o)}<strong>${o.name}</strong></button>
 <button class="leaderName" data-act="policy:${o.id}" title="施政专长与方针"><small>领导人</small>${name}${icon('chevron-right',14)}</button>
 </div></div>`
}
function renderSide(){
 const s=state,city=current(),id=c.id,r=summary(s)
 const cap=(label,en,button)=>`<div class="cap"><span>${label}<small>${en}</small></span>${button||''}</div>`
 const title=(label,btn)=>`<div class="minor"><b>${label}</b>${btn||''}</div>`
 const big=(a,l,i='arrow-right')=>`<button class="gold large" data-act="${a}"><span>${l}</span>${icon(i,19)}</button>`
 let html=''
 if(mode==='world'){
  const list=c.cities.map((_,i)=>i).slice(0,innerHeight<740?4:5)
  if(!list.includes(index))list[list.length-1]=index
  html=cap('国家概览','NATION',action('countries','选择国家','search','link'))+portrait(c)
  +`<div class="dataRow"><div><small>首都 / 主城</small><strong>${c.cities[0].name}</strong></div><div><small>管辖城市</small><strong>${c.cities.length}</strong></div><div><small>发展等级</small><strong>${c===home()?r.dev:4+Math.floor(c.cities.length*.55+s.month/5)}</strong></div></div>
  ${title('重点城市',action('cities','全部 '+c.cities.length+' '+icon('chevron-right',14),'','link'))}
  <div class="cityList">${list.map(i=>`<button class="town ${i===index?'sel':''}" data-act="loc:${id}:${i}">
   ${icon(i?'building-2':'landmark',19)}<b>${c.cities[i].name}</b>
   <small>${!i?'主城':owned(s,id,i)?(s.id!==id?'已接管':total(town(s,id,i))?'建设中':'可开发'):s.treaties.includes(id)?'贸易':'中立'}</small>
   ${icon('chevron-right',15)}</button>`).join('')}</div>
   <div class="bottom">${c!==home()?action('new:'+id,'以'+c.name+'开局','flag','outline'):''}
   ${big(mine()?'city':'war',mine()?'进入城市':'部署行动',mine()?'arrow-right':'swords')}</div>`
 }else if(mode==='city'){
  const lv=town(s,id,index)
  html=cap('城市建设','CITY',round('cities','list','选择城市'))+`<div class="townHead">${flag(c)}<b>${city.name}</b><small>发展等级　${total(lv)}</small></div>`
  +title('发展项目',`<small>最高 4 级</small>`)+`<div class="develop">${builds.map(([l,i,desc],j)=>{
    const level=lv[j], [money,metal]=cost(level)
    return `<div class="project"><div>${icon(i,22)}<b>${l}</b><em>Lv. ${level}</em></div>
    <p>${desc}</p><div class="prices">${level<4?`${icon('coins',15)}${nf(money)}　${icon('boxes',15)}${nf(metal)} ${action('build:'+j,level?'升级':'建造','','miniGold')}`:'已满级'}</div></div>`
  }).join('')}</div><div class="bottom">${big('step','推进一个月','chevrons-right')}</div>`
 }else{
  html=cap('轨道指挥','ORBIT',round('world','x','返回地球'))+`<div class="orbitInfo">${icon('satellite',54)}<strong>天穹 · ${s.deployed?'星座':'一号'}</strong><small>信号在线　/　${s.deployed?'3':'1'} 颗卫星</small></div>
  ${title('地表观测',flag(c))}<div class="scanArea"><strong>${city.name}</strong><p>${c.name}　${city.lat.toFixed(2)}° / ${city.lon.toFixed(2)}°</p>
  ${s.scanned===s.month?'本月扫描已完成':action('scan','执行扫描　+'+(s.tech.includes(4)?120:60)+' 科研','scan-line','outline')}</div>
  ${title('航天技术',action('tech','科研中心 '+icon('chevron-right',14),'','link'))}
  <div class="scanArea">${[4,5].map(k=>`<p>${icon(s.tech.includes(k)?'check':'lock-keyhole',16)}　${techs[k][0]}</p>`).join('')}
  <p>${s.deployed?'已部署，每月科研 +100':'部署费用　3,000 资金 · 900 物资'}</p></div>
  <div class="bottom">${s.deployed?big('world','返回地球'):s.tech.includes(5)?big('deploy','部署低轨星座','rocket'):big('tech','研发航天技术','flask-conical')}</div>`
 }
 $('dossier').innerHTML=html
}
function render(){renderHead();renderFrame();renderSide()}
function setMode(next){
 mode=next
 globe.mode(mode,state.deployed,town(state,c.id,index)).catch(e=>{console.error(e);notify('场景载入失败，请刷新后重试')})
 render()
}
function select(id,i=0,overview=false,city=false){
 c=byId(id);index=i
 globe.focus(c,i,overview)
 setMode(city&&mine()?'city':mode==='orbit'?'orbit':'world')
}
function changed(msg){
 log(state,msg);save();render()
 if(msg)notify(msg)
 if(!state.victory&&objectives(state).every(([,n,d])=>n>=d)){
   state.victory=true;log(state,'经纬计划完成，开启星海时代！');save();show('missions')
 }
}
function spend(m,g){
 if(m>state.funds||g>state.metal){notify('资源不足，推进月份可获取更多收入');return false}
 state.funds-=m;state.metal-=g;return true
}
function show(page,arg){
 if(!open){pausedBeforeModal=speed;setSpeed(0)}
 unmount?.();unmount=null
 open=page;renderNav()
 const el=$('modal')
 el.innerHTML=dialogs(page,arg)
 if(page==='arms')unmount=showModel($('model'),$('model').dataset.model)
 for(const input of el.querySelectorAll('[data-volume]')){
   input.oninput=()=>{setVolume(input.dataset.volume,+input.value/100);input.nextElementSibling.textContent=input.value+'%'}
 }
 if($('filter')){
  $('filter').oninput=e=>{
   const query=e.target.value.toLowerCase().trim()
   const items=[...el.querySelectorAll('[data-filter]')]
   items.forEach(o=>{
    o.hidden=!o.dataset.filter.toLowerCase().includes(query)
    if(page!=='countries'||o.hidden)return
    const country=byId(o.dataset.act.split(':')[1])
    const cityIndex=country.name.includes(query)||country.id.toLowerCase().includes(query)?0:Math.max(0,country.cities.findIndex(city=>city.name.toLowerCase().includes(query)))
    o.dataset.act='look:'+country.id+':'+cityIndex
    o.querySelector('small').textContent=country.cities[cityIndex].name
   })
   $('empty').hidden=items.some(o=>!o.hidden)
  }
  if(innerWidth>760)$('filter').focus()
 }
}
function close(){
 if(!open)return
 unmount?.();unmount=null
 open='';$('modal').replaceChildren();setSpeed(pausedBeforeModal);renderNav()
}
function nextMonth(){
 tick(state);save();renderHead()
 if(state.month%6===0||state.month%4===0)renderFrame()
 if(mode==='orbit')renderSide()
}
// A shared demo link runs a standard exercise without overwriting the campaign.
async function fight(practice,sea=false,quick=false){
 if(combat||launching||(!practice&&(mine()||state.treaties.includes(c.id))))return
 const id=c.id,slot=index
 const loc=sector(id,slot)
 const naval=loc.ocean||(sea&&loc.coastal)
 const source=practice?forces:state.units
 const eligible=TYPES.filter(t=>isAir(t)||isSea(t)===naval)
 const units=Object.fromEntries(eligible.map(t=>[t,source[t]]))
 if(!total(units)){notify('当前没有适用于此地形的单位，请先补充编制');return}
 if(!practice&&(state.funds<650||state.metal<200)){notify('行动需要 650 资金、200 物资');return}
 launching=true
 try{
  const field=await getField(c,slot,naval)
  if(open!=='war'||c.id!==id||slot!==index)return
  if(!practice)spend(650,200)
  close();setSpeed(0);combat=true;globe.hide(true)
  $('game').hidden=true
  playTheme('war')
  const player=faction(quick?id:state.id)
  const rival=(id===state.id||faction(id)===player&&practice)?({CHN:'USA',USA:'RUS',RUS:'CHN'})[player]:faction(id)
  startBattle($('combat'),{city:current().name+(practice?'演习':''),field,player,rival,units,bonus:quick?1:summary(state).bonus,enemyPower:practice?.84:difficulty(state,c,index),onFinish:({won,survivors})=>{
    if(!practice){
     Object.assign(state.units,survivors)
     if(won){state.wins++;state.claims.push(c.id+'-'+index);state.towns[c.id+'-'+index]=[1,1,0,0]}
    }
    stopEffects();playTheme('strategy')
    combat=false;$('game').hidden=false;globe.hide(false)
    if(quick){
     select(state.id,0,true)
     notify('演习已结束，已返回你的战略地图。')
     return
    }
    changed(practice?'联合演习结束，编制保持不变。':won?'行动成功，已接管'+current().name+'。':'行动结束，剩余 '+total(state.units)+' 个单位。')
  }})
 }catch(e){
  if(combat&&!practice){state.funds+=650;state.metal+=200}
  console.error(e);combat=false;$('game').hidden=false;globe.hide(false);playTheme('strategy')
  $('combat').replaceChildren();notify('战场载入失败，请检查地形与模型资源')
 }finally{launching=false}
}
function act(name){
 const [a,arg,third]=name.split(':')
 const s=state,k=Number(arg)
 switch(a){
  case 'close':close();break
  case 'play':setSpeed(speed?0:1);break
  case 'speed':setSpeed(speed===1?2:speed===2?4:1);break
  case 'step':nextMonth();notify(date(s)+'　月度收益已入账');break
  case 'save':if(save())notify('已保存到本机浏览器');break
  case 'sound':sound=!sound;enableAudio(sound);if(sound)unlock();localStorage.setItem('meridian-sound',String(sound));renderFrame();if(open)show(open);break
  case 'fullscreen':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())?.catch(()=>notify('当前浏览器不支持全屏'));break
  case 'world':case 'orbit':setMode(a);break
  case 'adopt':{
    if(s.changedAt===s.month){notify('本月方针已调整，下个月可再次调整');return}
    if((s.policy||0)===k)return
    s.policy=k;s.changedAt=s.month;close()
    changed('本月起推行'+policies[k][0]+'方针。');break
  }
  case 'city':if(!mine()){select(s.id,0,true)}setMode('city');break
  case 'home':close();mode='world';select(s.id,0,true);break
  case 'zoomin':case 'zoomout':globe.scroll(a==='zoomin'?1.26:.795);break
  case 'center':globe.reset();break
  case 'loc':{
   const city=mode==='city'
   close();select(arg,+third,false,city);break
  }
  case 'look':close();mode='world';select(arg,+third||0,!+third);break
  case 'fresh':
   close();state=start(arg);elapsed=0;setSpeed(0)
   log(state,byId(arg).name+'开启了经纬计划。');mode='world';select(arg,0,true);save();break
  case 'build':{
    if(!mine())return
    const levels=town(s,c.id,index)
    if(levels[k]>=4||!spend(...cost(levels[k])))return
    levels[k]++;s.towns[c.id+'-'+index]=levels
    globe.mode('city',s.deployed,levels)
    changed(current().name+' · '+builds[k][0]+' 已升至 '+levels[k]+' 级');break
  }
  case 'learn':{
    const [label,,,pts,pre]=techs[k]
    if(s.tech.includes(k))return
    if(pre>=0&&!s.tech.includes(pre)){notify('先研发'+techs[pre][0]);return}
    if(s.research<pts){notify('科研点不足，推进月份或使用卫星扫描');return}
    s.tech.push(k);s.research-=pts
    changed('完成研究 · '+label);show('tech');break
  }
  case 'buy':
    if(s.units[arg]>=8||total(s.units)>=24){notify('每型上限 8，总编制上限 24');return}
    if(!spend(...prices[arg]))return
    s.units[arg]++;changed(equipment(s.id,arg).name+' 已加入编制');show('arms',arg);break
  case 'scan':
    if(s.scanned===s.month)return
    s.scanned=s.month;s.research+=s.tech.includes(4)?120:60
    changed('完成本月地表扫描，已获取科研点。');break
  case 'deploy':
    if(!s.deployed&&s.tech.includes(5)&&spend(3000,900)){
      s.deployed=true;globe.mode(mode,true);changed('低轨星座部署成功，科研月产出 +100。')
    }break
  case 'treaty':
    if(arg!==s.id&&!s.treaties.includes(arg)&&spend(1600,0)){
      const before=summary(s).cash
      s.treaties.push(arg);changed('已与'+byId(arg).name+'签署贸易协定，每月资金 +'+(summary(s).cash-before)+'。');if(open==='dip')show('dip')
    }break
  case 'combat':fight(false,arg==='sea');break
  case 'practice':fight(true,arg==='sea');break
  case 'toOrbit':close();setMode('orbit');break
  default:show(a,arg)
 }
}
$('game').addEventListener('click',e=>{
 const btn=e.target.closest('[data-act]')
 if(btn){blip(btn.classList.contains('gold'));act(btn.dataset.act)}
 else if(e.target===$('modal'))close()
})
document.addEventListener('keydown',e=>{
 if(combat||e.repeat)return
 if(e.key==='Escape'){if(open)close();else if(mode!=='world')setMode('world');else show('settings')}
 if(e.target.matches('input,button')||open)return
 if(e.code==='Space'){e.preventDefault();act('play')}
 if(e.key==='.')act('step')
})
let elapsed=0,t0=performance.now()
setInterval(()=>{
 const t=performance.now(),dt=t-t0;t0=t
 if(!speed||combat||document.hidden||open)return
 elapsed+=Math.min(500,dt)*speed
 if(elapsed>=12000){elapsed-=12000;nextMonth()}
},160)
const demos=new Map([
 ['chongqing',['CHN','重庆',false]],
 ['bay',['USA','旧金山',true]],
 ['moscow',['RUS','莫斯科',false]]
])
async function boot(){
 await loadAtlas()
 world=await (await fetch(publicBase+'geo/world.json')).json()
 try{
  const saved=JSON.parse(localStorage.getItem(key))
  if(saved&&byId(saved.id))state=saved
  sound=localStorage.getItem('meridian-sound')!=='false'
  loadSettings();enableAudio(sound)
 }catch{}
 if(!state){state=start();log(state,'经纬计划已启动，建设城市或参加联合演习。')}
 state.units=defaultUnits(state.units)
 c=home()
 dialogs=createDialogs({icon,nf,flag,action,round,portrait,byId,world,get:()=>({s:state,c,index,sound})})
 render()
 globe=await createGlobe($('stage'),$('pins'),world,(id,i)=>select(id,i))
 select(state.id,0,true)
 const demo=demos.get(new URLSearchParams(location.search).get('demo'))
 if(demo){
  const [id,city,sea]=demo
  const i=byId(id).cities.findIndex(place=>place.name===city)
  if(i!==-1){
   select(id,i)
   show('war',sea?'sea':undefined)
   await fight(true,sea,true)
   const activate=()=>{
    if(sound)unlock()
    document.removeEventListener('pointerdown',activate,true)
    window.removeEventListener('keydown',activate,true)
   }
   document.addEventListener('pointerdown',activate,true)
   window.addEventListener('keydown',activate,true)
  }
 }
 $('boot').remove()
}
boot().catch(e=>{
 console.error(e);$('boot').querySelector('small').textContent='载入失败，请使用支持 WebGL 2 的浏览器并通过本地启动器打开。'
})
