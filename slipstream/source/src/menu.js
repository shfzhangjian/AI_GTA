import {asset} from './paths.js'
import { createElement, Mountain, Snowflake, CloudSun, Sun, Wind, Flag, FlagTriangleRight, Timer, Trophy, Route, Play, Settings2, Settings, UsersRound, Gamepad2, Gauge, CircleGauge, Wrench, Keyboard, Drone, ChevronRight, ChevronLeft, ChevronsRight, Check, X, SlidersHorizontal, CircleHelp, Volume2, VolumeX, CloudFog, Crosshair, Pause, RotateCcw, Camera, BatteryCharging, MapPin, MoveUp, MoveDown, TriangleAlert, Copy, QrCode, Maximize, Minimize, ArrowUpRight, Plus, Diamond, CircleArrowUp, CircleArrowDown, HeartPulse, Box, Home, House, RefreshCw, Rotate3d, ArrowLeft, UserRound, ArrowRight, Cog, Pencil, Sparkles, Radio, Smartphone, DoorOpen, LoaderCircle, Signal, Move3d, MousePointer2, Eye, CircleDot } from 'lucide'
import {maps,modes,parts,colors,stats} from './flight.js'
const icons={Mountain,Snowflake,CloudSun,Sun,Wind,Flag,FlagTriangleRight,Timer,Trophy,Route,Play,Settings2,Settings,UsersRound,Gamepad2,Gauge,CircleGauge,Wrench,Keyboard,Drone,ChevronRight,ChevronLeft,ChevronsRight,Check,X,SlidersHorizontal,CircleHelp,Volume2,VolumeX,CloudFog,Crosshair,Pause,RotateCcw,Camera,BatteryCharging,MapPin,MoveUp,MoveDown,TriangleAlert,Copy,QrCode,Maximize,Minimize,ArrowUpRight,Plus,Diamond,CircleArrowUp,CircleArrowDown,HeartPulse,Box,Home,House,RefreshCw,Rotate3d,ArrowLeft,UserRound,ArrowRight,Cog,Pencil,Sparkles,Radio,Smartphone,DoorOpen,LoaderCircle,Signal,Move3d,MousePointer2,Eye,CircleDot}
export function icon(key,size=20){
  const el=createElement(icons[key])
  el.setAttribute('width',size);el.setAttribute('height',size)
  el.setAttribute('stroke-width',1.85)
  return el.outerHTML
}
export const $=s=>document.querySelector(s)
export const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const pad=n=>String(n).padStart(2,'0')
export const clock=n=>pad(Math.floor(n/60000))+':'+pad(Math.floor(n/1000)%60)+'.'+pad(Math.floor(n/10)%100)
export const btn=(id,label,key,cl='ghost')=>`<button data-act="${id}" class="${cl}">${key?icon(key):''}${label}</button>`
export const tool=(id,title,key)=>`<button class="tool" title="${title}" aria-label="${title}" data-act="${id}">${icon(key,21)}</button>`
const avatar=`<svg width="40" height="40" viewBox="0 0 44 44" aria-hidden="true">
<circle cx="22" cy="22" r="21" fill="#fc6a26"/>
<path d="M8 31l2-13C13 4 33 4 35 20l-1 8-5 9-10 2-4-6z" fill="#202832"/>
<path fill="#e8e9de" d="M10 18C11 8 29 3 34 18L23 15l-6 2-2 5-4 2zM15 29l1-6 6 4 12-2-2 5-5 6-7 1-3-5z"/>
<path d="M19 17l15 2 1 4-10 2-6-2z" fill="#fe8541"/><path d="M23 17h6l-5 7-4-1z" fill="#fff" opacity=".62"/>
<path d="M23 30l8-2-2 4-5 2z" fill="#141d27"/><circle cx="13" cy="24" r="3" fill="#202832"/>
</svg>`
function nav({page,settings,name,level}){
  const links=[['home','飞行大厅','House'],['shop','改装机库','Wrench'],['online','多人联机','UsersRound']]
  return `<header><button class="brand" data-act="home" aria-label="逐风 FPV 首页"><img src="${asset('icon.svg')}" alt=""><i>SLIPSTREAM</i><small>FPV</small></button>
  <nav>${links.map(([key,label,image])=>btn(key,label,image,page===key?'on':'')).join('')}</nav>
  <div class="actions">${tool('sound',settings.volume?'关闭声音':'开启声音',settings.volume?'Volume2':'VolumeX')}${tool('settings','飞行设置','Settings')}
  <button class="profile" data-act="profile">${avatar}<span>${safe(name)}<small>LV. ${pad(level)}</small></span></button></div></header>`
}
const modeIcons={free:'Drone',race:'Flag',rescue:'HeartPulse'}
function tabs(mode){
  return `<div class="tabs">${Object.entries(modes).map(([key,name])=>`<button class="${key===mode?'active':''}" data-act="mode" data-id="${key}" aria-pressed="${mode===key}">${icon(modeIcons[key],19)}${name}</button>`).join('')}</div>`
}
export function lobby(state){
  const {scene,mode,records}=state,map=maps[scene]
  const rescue=mode==='rescue',free=mode==='free'
  const record=records[scene+mode]
  const cards=Object.entries(maps).map(([id,item],i)=>`<button class="scenecard ${scene===id?'chosen':''}" data-act="map" data-id="${id}" aria-pressed="${scene===id}">
    <img src="${asset('assets/'+id+'.jpg')}" alt=""><span class="index">0${i+1}</span>
    <strong>${item.name}</strong>${scene===id?`<b>${icon('Check',15)}</b>`:''}</button>`).join('')
  return nav(state)+`<section class="hero">
    <div class="eyebrow"><i></i>${map.en}</div>
    <h1>${map.name}</h1>
    <div class="meta"><span>${icon(({ridge:'Sun',zone:'CloudFog',coast:'CloudSun'})[scene])}${map.weather}</span><span>${icon('Wind')}${map.wind} m/s</span><span>${icon(rescue?'MapPin':'Route')}${rescue?'5 个补给点':free?'自由探索':map.path.length+' 道赛门'}</span></div>
    ${tabs(mode)}
    <p class="brief">${rescue?'避开障碍，在绿色补给圈内减速悬停。':free?'自由飞行，熟悉操控与地形，不限时。':'按顺序穿越所有赛门，挑战最快纪录。'}</p>
  </section>
  <button class="craft-tag" data-act="shop"><i></i><span>SL-01 <em>/</em> ${['BALANCED','SPORT','ECO'][state.spec.motor]}</span> ${icon('Settings2',16)}</button>
  <section class="deck">
    <div class="scenes"><h3><b></b>飞行场景</h3>
    <div class="cards">${cards}</div></div>
    <div class="launch">
      <div class="best">${icon(free?'Timer':'Trophy',17)}${free?'累计飞行':'个人最佳'}<strong>${free?clock(state.played):record?clock(record):'--:--.--'}</strong></div>
      <button class="primary start" data-act="start"><span>开始飞行</span><svg viewBox="0 0 42 24" width="38" height="24" fill="currentColor"><path d="M1 1h7l8 11-8 11H1l8-11z" opacity=".3"/><path d="M13 1h7l8 11-8 11h-7l8-11z" opacity=".65"/><path d="M25 1h7l8 11-8 11h-7l8-11z"/></svg></button>
    </div>
  </section>
  <footer>${btn('guide','操作指南','Keyboard','plain')}${btn('mobile','手机扫码','QrCode','plain')}<div></div>${btn('screen','全屏','Maximize','plain')}</footer>`
}
export function shop(state){
  const spec=state.spec,s=stats(spec)
  const rows=parts.map(part=>`<div class="part"><label>${part.name}</label><div class="switch">
  ${part.options.map((label,i)=>`<button data-act="part" data-key="${part.key}" data-id="${i}" class="${spec[part.key]===i?'sel':''}">${label}</button>`).join('')}</div></div>`)
  return nav(state)+`<div class="rotate" id="rotate"></div><div class="rotate-tip">${icon('Rotate3d',20)} 拖动旋转机身</div>
    <section class="workshop"><div class="eyebrow"><i></i>WORKSHOP</div>
    <h2>SL-01 <small>竞速四旋翼</small></h2>
    <div class="stats">${[['极速',Math.round(s.speed*3.6)+' km/h',s.speed/36],['操控响应',Math.round(s.response*20)+'%',s.response/5],['续航',s.endurance+' s',s.endurance/345]].map(([l,value,f])=>`<label>${l}<i><b style="width:${f*100}%"></b></i><span>${value}</span></label>`).join('')}</div>
    ${rows.join('')}
    <div class="part"><label>机身涂装</label><div class="paints">${colors.map((c,i)=>`<button style="--tone:${c}" data-act="paint" data-id="${c}" aria-label="${['熔岩橙','荧光黄','冰蓝','珍珠白','绯红','紫罗兰'][i]}" class="${c===spec.color?'sel':''}"></button>`).join('')}</div></div>
    <div class="row">${btn('stock','恢复原厂','RotateCcw')}${btn('home','完成改装','Check','primary')}</div></section>`
}
export function heading(title,key,close='close'){
  return `<div class="heading">${icon(key,24)}<h2>${title}</h2>${close?tool(close,'关闭','X'):''}</div>`
}
export function online(state,code){
  return heading('多人联机','UsersRound')+`<p>同一服务器内，2–6 位飞手可同步飞行。</p>
  <label>飞手昵称<input id="nickname" maxlength="12" value="${safe(state.name)}" placeholder="输入昵称"></label>
  <div class="summary">${icon('MapPin')} ${maps[state.scene].name}　/　${modes[state.mode]} </div>
  ${btn('create','创建房间','Plus','primary wide')}
  <div class="or">或加入已有房间</div>
  <div class="row"> <input id="code" autocapitalize="characters" autocomplete="off" maxlength="6" placeholder="6 位房间码" value="${safe(code)}">${btn('join','加入','ArrowRight')}</div>`
}
export function list(room,id){
  return `<ol class="roster">${room.players.map((p,i)=>`<li><b>${pad(i+1)}</b><i style="background:${p.color}"></i> <strong>${safe(p.name)}${id===p.id?'（我）':''}</strong>
    <small>${room.phase==='lobby'?p.id===room.host?'房主':'就绪':p.time!=null?clock(p.time):'飞行中'}</small></li>`).join('')}</ol>`
}
export function roomPage(room,id){
  const host=id===room.host
  return heading('联机房间','UsersRound','leave')+`<div class="roomcode"><small>房间码</small><b>${room.code}</b>${tool('copy','复制房间码','Copy')}${tool('invite','扫码加入','QrCode')}</div>
  <p>${maps[room.scene].name}　·　${modes[room.mode]}　·　${room.players.length} / 6 人</p>
  ${list(room,id)}
  <div class="row">${btn('leave','离开房间','DoorOpen')}${host?btn('launch','同步起飞','Play','primary'):'<label>等待房主开始</label>'}</div>`
}
export function settingsMenu(s){
  const toggle=(key,label)=>`<label class="field">${label}<input type="checkbox" data-set="${key}" ${s[key]?'checked':''}></label>`
  const options=(key,label,opts)=>`<label class="field">${label}<select data-set="${key}">${Object.entries(opts).map(([val,title])=>`<option value="${val}" ${s[key]===val?'selected':''}>${title}</option>`).join('')}</select></label>`
  return heading('飞行设置','Settings')+toggle('volume','游戏音效')+toggle('assist','航线辅助')+
    '<p class="note">竞速和救援时，朝目标前进可微调航向和高度。</p>'+
    toggle('touch','始终显示双摇杆')+options('camera','起飞视角',{chase:'第三人称',fpv:'第一人称 FPV'})+options('quality','图像质量',{auto:'自动',high:'精细',low:'流畅'})+
    `<label class="field">转向灵敏度<input data-set="sensitivity" type="range" min="45" max="140" value="${s.sensitivity}"><span>${s.sensitivity}%</span></label>${btn('defaults','恢复默认','RotateCcw','ghost wide')}`
}
export function guide(){
  return heading('操作指南','Gamepad2')+`<div class="keys">
  ${[['W / S','前进 / 后退'],['A / D','左转 / 右转'],['Q / E','左右平移'],['空格 / C','上升 / 下降'],['Shift','短时加速'],['F','切换视角'],['R','复位到上个点'],['Esc','暂停 / 菜单']].map(([key,text])=>`<div><kbd>${key}</kbd>${text}</div>`).join('')}
  </div>
  <p>手机横屏操作更方便。左摇杆控制升降和转向，右摇杆控制前后和左右平移。松开后自动减速悬停。</p>
  <p>标准手柄的双摇杆与手机相同。按 A 或右扳机加速，Y 切换视角，X 复位，菜单键暂停。</p>
  <p>竞速穿过橙色赛门。救援时在绿色补给圈内降至 14 km/h 以下并保持 1.25 秒。电量耗尽会自动换电并复位。</p>
  ${btn('close','知道了','Check','primary wide')}`
}
