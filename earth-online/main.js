import {mapSite,originLabel,photoOf} from './imagery.js';
import {Globe} from './globe.js';
import {Battle} from './battle.js';
import {Room} from './room.js';
import {decorate,icon} from './icons.js';
import {models,mountLandmark} from './landmark-preview.js';
import {HOME,layers,labels,shanghai,catalog,countryIndex,countries,cities,landmarks,airports,airLinks,
  airportIndex,featuredFlights,seaLinks,ports,satellites,moon,angles,makeLocation,countryAt,
  MOON_DISTANCE,EARTH_RADIUS,MOON_RADIUS} from './data.js';

const $=id=>document.getElementById(id);
const fmt=new Intl.NumberFormat('zh-CN');
const formatter=new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
const safe=value=>String(value??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
const unit=value=>fmt.format(Math.round(value))+' km';
const today=Date.now();
const missionList=[
  ['urban','城市足迹','记录任意城市或地标','city'],
  ['aviation','空中走廊','记录一个民用机场或模拟航班','plane'],
  ['ocean','通向大洋','记录港口、海洋或模拟船舶','ship'],
  ['sat','仰望轨道','记录一颗民用卫星','orbit'],
  ['lunar','跨越地月距离','记录地月系统的比例尺','moon']
];
const missionByKind={city:'urban',landmark:'urban',airport:'aviation',flight:'aviation',port:'ocean',ocean:'ocean',vessel:'ocean',satellite:'sat',moon:'lunar'};
const missionTargets={urban:shanghai,aviation:airportIndex.get('PVG'),ocean:ports[0],sat:satellites[0],lunar:moon};
let completed=new Set();
try{
  const stored=JSON.parse(localStorage.getItem('earth-online-observations')||'[]');
  if(Array.isArray(stored))completed=new Set(stored.filter(id=>missionList.some(m=>m[0]===id)));
}catch{}
let active=shanghai;
let view='earth', toastTimer, waiting=null, lastClock=0, disposePreview=null;
let speed=1,paused=false,seconds=0,autoLighting=false;
let flightReplay=null;
const flags=Object.fromEntries(layers.map(([id,,,,on])=>[id,on]));
const room=new Room(handleRoom);
decorate();

const globe=new Globe({select,pick,view:setView});
const battle=new Battle({globe,error:toast,leaveRoom,sendRoom:message=>room.send(message),help:showHelp});
function button(text,symbol,callback,style='secondary'){
  const el=document.createElement('button');
  el.className=style;el.innerHTML=`${symbol?icon(symbol,15):''}<span>${safe(text)}</span>`;
  el.onclick=callback;return el;
}
function toast(text){
  $('toast').textContent=text;$('toast').hidden=false;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3300);
}
function dialog(kicker,title,body){
  disposePreview?.();
  disposePreview=null;
  $('modal-kicker').textContent=kicker;$('modal-title').textContent=title;
  $('modal-body').replaceChildren();
  if(typeof body==='string')$('modal-body').innerHTML=body;
  else if(body)$('modal-body').append(body);
  if(!$('modal').open)$('modal').showModal();
  return $('modal-body');
}
function closeDialog(){if($('modal').open)$('modal').close();}
$('close-modal').onclick=closeDialog;
$('modal').addEventListener('close',()=>{
  disposePreview?.();
  disposePreview=null;
});
$('modal').addEventListener('click',e=>{if(e.target===$('modal')){const r=$('modal').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog();}});
function updateNav(){
  $('nav-earth').classList.toggle('current',view==='earth');
  $('nav-moon').classList.toggle('current',view!=='earth');
  $('nav-earth').setAttribute('aria-current',view==='earth'?'page':'false');
  $('nav-moon').setAttribute('aria-current',view!=='earth'?'page':'false');
  $('page-heading').textContent=view==='earth'?'全球观测台':'地月观测台';
  $('view-mode').textContent={earth:'EARTH OBSERVATION',system:'EARTH–MOON SYSTEM',lunar:'LUNAR OBSERVATION'}[view];
}
function setView(mode){
  view=mode;globe.setView(mode);
  if(mode!=='earth'){active=moon;globe.setCurrent(moon);}
  updateNav();renderRecord();
}
function setLayer(id,val,announce=false){
  flags[id]=val;
  $(`layer-${id}`)?.setAttribute('aria-pressed',String(val));
  if(id==='defense'){if(val&&announce)showDefense(active);return;}
  if(id==='sunlight'){autoLighting=val;return;}
  if(view==='earth'||['roads','borders','cities'].includes(id))globe.setLayer(id,val);
  else globe.flags[id]=val;
}
function showLayers(){
  for(const [key,label,symbol,color,on] of layers){
    const b=document.createElement('button');
    b.id='layer-'+key;b.className='layer';b.style.setProperty('--layer',color);
    b.setAttribute('aria-pressed',String(on));b.innerHTML=icon(symbol)+`<span>${label}</span><i class="switch" aria-hidden="true"></i>`;
    b.onclick=()=>setLayer(key,!flags[key],true);
    $('layer-list').append(b);
  }
}
function locationFor(item){
  if(Number.isFinite(item.lat)&&Number.isFinite(item.lon))return item;
  return item.a||shanghai;
}
function siteFor(item){
  const target=locationFor(item);
  const water=item.kind==='ocean'||item.kind==='vessel'||(item.kind==='location'&&!item.country);
  return {lat:target.lat,lon:target.lon,name:item.name,water,naval:water||item.kind==='port'};
}
function select(item,{focus=true,camera=null}={}){
  if(item.kind==='moon'){setView(view==='lunar'?'lunar':'system');return;}
  if(view!=='earth'){view='earth';globe.setView('earth');}
  active=item;
  const kind=item.kind;
  if(kind==='satellite'){
    setLayer('orbit',true);
    const p=item.position;
    if(focus&&p){
      const lat=Math.asin(p.y/p.length())*180/Math.PI,lon=Math.atan2(-p.z,p.x)*180/Math.PI;
      globe.focus(lat,lon,p.length()>3?7.45:3.23);
    }
  }
  if(kind==='airport'||kind==='flight')setLayer('air',true);
  if(kind==='port'||kind==='vessel')setLayer('marine',true);
  if(kind==='city'||kind==='landmark')setLayer('cities',true);
  if(kind==='country')setLayer('borders',true);
  if(focus&&Number.isFinite(item.lat)&&Number.isFinite(item.lon)){
    const zoom=camera??({city:2.18,airport:1.42,port:1.64,landmark:1.40,country:2.56,ocean:2.7,location:globe.settings.distance}[kind]||2.46);
    globe.focus(item.lat,item.lon,zoom);
  }
  if(kind==='airport')globe.setAirportRoutes(airLinks.filter(link=>link.a===item||link.b===item).slice(0,19),item);
  globe.setCurrent(item);updateNav();renderRecord();
}
function pick(lat,lon,focus=false){select(makeLocation(lat,lon),{focus,camera:focus?Math.min(3.25,globe.settings.distance):null});}
function goHome(){
  flightReplay=null;globe.setAirportRoutes([]);globe.focus(HOME.lat,HOME.lon,HOME.distance);
  select(shanghai,{focus:false});
}
function regionOf(item) {
  return item.region||countryIndex.get(item.country)?.name||item.iso||'';
}
function routeText(route) {return `${route.a.name} → ${route.b.name}`;}
function dataFor(item){
  const co=Number.isFinite(item.lat)?angles(item.lat,item.lon):null;
  const coords=co?[['纬度',co[0]],['经度',co[1]]]:[];
  switch(item.kind){
    case 'city': return {caption:regionOf(item),rows:coords,desc:item.description||'从轨道俯瞰城市。开启主要道路图层查看周边干线。'};
    case 'landmark':return {caption:regionOf(item),rows:coords,desc:'在地球仪上查看地标的位置和所在城市。'};
    case 'airport':{
      const ops=airLinks.filter(link=>link.a===item||link.b===item);
      return {caption:item.icao,rows:[...coords,['机场代码',item.code],['历史航线',fmt.format(ops.length)+' 条']],desc:'选择航班，观看从机场起飞、巡航与进场的模拟。'};
    }
    case 'country':return {caption:item.region,rows:[...coords,['档案代码',item.code]],desc:'边界采用 Natural Earth 的全球比例尺数据。'};
    case 'flight':{
      const phase=item.progress??0;
      const stage=phase<.04?'地面等待':phase<.17?'起飞 / 爬升':phase>.95?'抵达停机':phase>.84?'下降 / 进场':'巡航';
      return {caption:item.en,rows:[['航程',unit(item.distance)],['阶段',stage]],desc:routeText(item)+'。基于历史民航网络的游戏模拟，总览中的航线高度经过放大。'};
    }
    case 'vessel':return {caption:item.code,rows:[['出港',item.a.name],['进港',item.b.name],['航程',unit(item.distance)]],desc:'沿公开航运网络计算航线，船型与位置为游戏模拟。'};
    case 'port':return {caption:item.en,rows:[...coords,['航线',seaLinks.filter(route=>route.a===item||route.b===item).length+' 条']],desc:'可跟踪经过港口的集装箱船、散货船和其他模拟船舶。'};
    case 'satellite':return {caption:item.en,rows:[['轨道周期',item.period.toFixed(1)+' min'],['数据历元',item.epoch.toISOString().slice(0,10)],['目录编号',item.id]],desc:'以归档轨道根数通过 SGP4 推算，沿数据历元回放。'};
    case 'ocean':return {caption:item.en,rows:coords,desc:'开启海运图层，选择通过该海域的船舶和航线。'};
    case 'moon': return {caption:'1 : 1 真实比例尺',rows:[['地球半径',unit(EARTH_RADIUS)],['月球半径',MOON_RADIUS.toLocaleString('en-US')+' km'],['平均中心距离',unit(MOON_DISTANCE)],['半径比','1 : 0.2727']],desc:'总览中的半径和天体间平均距离使用同一比例尺。'};
    default:return {caption:regionOf(item)||'开放海域',rows:coords,desc:'在选定坐标开始一局即时战略对战。'};
  }
}
const shanghaiSource='https://commons.wikimedia.org/wiki/File:Pudong_skyline_at_dusk.jpg';
function renderRecord(){
  const item=active,[type,symbol]=labels[item.kind]||labels.location;
  const {rows,desc}=dataFor(item);
  const card=$('record');
  $('record-id').textContent=item.code||item.country||({ocean:'OCEAN',landmark:'LANDMARK',city:'CITY'}[item.kind]||'GEO');
  const photo=item.photo?`<figure class="record-photo"><img src="${item.photo}" alt="黄浦江对岸的浦东夜景" width="740" height="440"><figcaption>${safe(item.caption)}</figcaption><a href="${shanghaiSource}" target="_blank" rel="noreferrer" aria-label="查看摄影来源" title="BLloydT，CC BY-SA 4.0">${icon('arrow-up-right')}</a></figure>`:
    ['moon','satellite','airport','port','ocean','country','landmark'].includes(item.kind)?
    `<div class="record-photo" aria-hidden="true"><div class="record-glyph">${icon(symbol)}</div></div>`:'';
  card.innerHTML=`<span class="record-type">${icon(symbol)}${type}</span><h3 class="record-title">${safe(item.name)}</h3>
    <p class="record-subtitle">${safe(item.en===item.name?dataFor(item).caption:item.en||dataFor(item).caption)}</p>${photo}
    <div class="record-more">${rows.map(([key,val])=>`<div class="record-data"><span>${safe(key)}</span><span>${safe(val)}</span></div>`).join('')}</div>
    <p class="record-desc">${safe(desc)}</p><div class="record-actions"></div>`;
  const actions=card.querySelector('.record-actions');
  const mission=missionByKind[item.kind];
  const log=()=>logObservation(mission);
  if(item.kind==='moon'){
    actions.append(button(view==='lunar'?'返回地月比例视图':'近距离查看月面','moon',()=>setView(view==='lunar'?'system':'lunar'),'primary'));
    actions.append(button(completed.has(mission)?'已记录':'记录观测',completed.has(mission)?'check':'scan',log));
  }else{
    const modes=document.createElement('div');modes.className='battle-entries';
    modes.append(button('进入战场','target',()=>showEntry(item),'primary'),button('舰队海战','ship',()=>showEntry(item,true)));
    actions.append(modes);
    const pair=document.createElement('div');pair.className='pair';
    if(mission)pair.append(button(completed.has(mission)?'已记录':'记录观测',completed.has(mission)?'check':'scan',log));
    if(item.kind==='airport')pair.append(button('起降序列','plane',()=>showAirport(item)));
    else if(item.kind==='port')pair.append(button('船舶列表','ship',()=>showPort(item)));
    else if(item.kind==='country')pair.append(button('防务档案','shield',()=>showDefense(item)));
    else if(item===shanghai)pair.append(button('附近目标','pin',showNearby));
    else if(item.kind==='flight')pair.append(button('从起飞播放','plane',()=>replay(item)));
    else if(item.kind==='landmark'&&models.has(item.id))pair.append(button('查看模型','cube',()=>showLandmark(item)));
    else if(item.kind==='location')pair.append(button('查找附近','search',showNearby));
    if(pair.childNodes.length)actions.append(pair);
  }
}
function showLandmark(item){
  const body=dialog('LANDMARK / 3D',item.name);
  const viewport=document.createElement('div');
  viewport.className='landmark-view';
  const hint=document.createElement('p');
  hint.textContent='拖动旋转简化建筑模型。';
  body.append(viewport,hint);
  try{disposePreview=mountLandmark(viewport,item.id);}
  catch{viewport.hidden=true;hint.textContent='此浏览器当前无法渲染 3D 模型。';}
}
function logObservation(mission){
  if(!mission)return;
  if(completed.has(mission)){toast('这个观测已记录');return;}
  completed.add(mission);
  try{localStorage.setItem('earth-online-observations',JSON.stringify([...completed]));}catch{}
  updateProgress();renderRecord();toast(completed.size===missionList.length?'全球观测任务完成':'已写入探索日志');
}
function updateProgress(){
  $('journal-progress').textContent=`${completed.size} / ${missionList.length} 个目标已记录`;
  $('journal-bar').style.width=`${100*completed.size/missionList.length}%`;
}
function showMissions(){
  const body=dialog('FIELD JOURNAL','探索任务');
  const p=document.createElement('p');p.textContent='找到目标后，在目标档案中记录观测。';body.append(p);
  const list=document.createElement('div');list.className='result-list';
  for(const [id,name,desc,symbol] of missionList){
    const b=button(name,completed.has(id)?'check':symbol,()=>{closeDialog();select(missionTargets[id]);},'result');
    const label=document.createElement('small');label.textContent=completed.has(id)?'已完成':desc;b.append(label);list.append(b);
  }
  body.append(list);
}
function resultList(items,callback){
  const list=document.createElement('div');list.className='result-list';
  for(const item of items){
    const [type,symbol]=labels[item.kind]||labels.location;
    const row=button(item.name,symbol,()=>callback(item),'result');
    const tag=document.createElement('small');tag.textContent=item.code?type+' · '+item.code:type;row.append(tag);list.append(row);
  }
  if(!items.length)list.textContent='没有找到匹配的地点。';
  return list;
}
function showSearch(){
  const body=dialog('GLOBAL INDEX','搜寻地点');
  const search=document.createElement('input');search.type='search';search.className='search-field';
  search.placeholder='城市、地标、机场代码，或 31.23, 121.47';search.ariaLabel='搜索地点或经纬度';
  const results=document.createElement('div');body.append(search,results);
  const defaultItems=[shanghai,...landmarks.slice(0,3),airportIndex.get('PVG'),airportIndex.get('HND'),ports[0],satellites[0],moon].filter(Boolean);
  function list(){
    const raw=search.value.trim();
    const q=raw.toLowerCase();
    let found=defaultItems;
    if(q){
      const point=q.match(/^\s*([+-]?\d+(?:\.\d+)?)\s*[,， ]\s*([+-]?\d+(?:\.\d+)?)\s*$/);
      if(point&&Math.abs(+point[1])<=90&&Math.abs(+point[2])<=180)found=[makeLocation(+point[1],+point[2])];
      else{
        const rows=catalog.filter(item=>[item.name,item.en,item.code,item.icao,item.id,item.city,labels[item.kind]?.[0]].some(x=>x&&String(x).toLowerCase().includes(q)));
        rows.sort((a,b)=>Number([b.name,b.en,b.code,b.icao].some(x=>x&&String(x).toLowerCase()===q))-Number([a.name,a.en,a.code,a.icao].some(x=>x&&String(x).toLowerCase()===q)));
        found=rows.slice(0,20);
      }
    }
    results.replaceChildren(resultList(found,item=>{
      closeDialog();select(item,{focus:true,camera:item.kind==='location'?2.10:null});
    }));
  }
  search.addEventListener('input',list);search.addEventListener('keydown',e=>{if(e.key==='Enter')results.querySelector('button')?.click();});
  list();search.focus();
}
function showNearby(){
  const {lat,lon}=locationFor(active);
  const distance=o=>Math.hypot(o.lat-lat,((((o.lon-lon)+540)%360)-180)*Math.cos(lat*Math.PI/180));
  const list=[...landmarks,...airports,...ports,...cities.slice(0,126)].filter(o=>o!==active).sort((a,b)=>distance(a)-distance(b)).slice(0,10);
  dialog('LOCAL INDEX','附近目标',resultList(list,item=>{closeDialog();select(item);}));
}
function showAirport(airport){
  const body=dialog(airport.code+' / '+airport.icao,'起飞与进场');
  const p=document.createElement('p');p.textContent='选择一条历史商业航线，按机场位置播放起降。';
  body.append(p);
  const choices=airLinks.filter(link=>link.a===airport||link.b===airport).map(link=>({
    ...link,kind:'flight',id:link.a.code+'-'+link.b.code,name:(link.a===airport?'起飞 · ':'进场 · ')+link.a.code+' → '+link.b.code,
  }));
  const search=document.createElement('input');
  search.type='search';search.className='search-field';search.placeholder='筛选机场代码、城市或起降方向';search.ariaLabel='筛选机场历史航线';
  const results=document.createElement('div');
  function update(){
    const q=search.value.trim().toLowerCase();
    const found=choices.filter(link=>[link.name,link.a.city,link.b.city,link.a.name,link.b.name].join(' ').toLowerCase().includes(q));
    results.replaceChildren(resultList(found,item=>{
      closeDialog();
      replay(item,airport===item.b);
    }));
  }
  search.oninput=update;
  body.append(search,results);update();
}
function replay(route,arrival=false){
  const target=arrival?route.b:route.a;
  const flight=globe.prepareFlight(route,target);
  if(!flight)return;
  globe.focus(target.lat,target.lon,1.055);
  setLayer('air',true);
  select(flight,{focus:false});
  flightReplay={flight,start:seconds,duration:arrival?1900:2600,phase:arrival?.835:.036};
  speed=10;paused=false;updateControls();toast(arrival?'已定位到模拟进场航班':'开始播放模拟起飞');
}
function showPort(port){
  dialog('MARITIME NETWORK','港口航线',resultList(seaLinks.filter(route=>route.a===port||route.b===port).map(route=>route),
    route=>{closeDialog();select(route,{focus:false});}));
}
function showDefense(item){
  const target=locationFor(item);
  const country=item.kind==='country'?item:countryIndex.get(item.country)||countryAt(target.lat,target.lon);
  const body=dialog('FICTIONAL ARCHIVE',country?country.name+' · 防务档案':'虚构防务档案');
  body.innerHTML='<p>本档案属于游戏世界。战场设施包括指挥中心、能量站、装配站与补给中继。</p>';
  for(const [name,detail,symbol] of [
    ['侦察步兵','适合穿越粗糙地形及占领中继。','users'],['履带装甲','适合提供火力支援与防守。','shield'],['巡航飞行器','能越过水面和障碍，适合侦察。','plane']
  ]){
    const row=document.createElement('div');row.className='result';row.innerHTML=icon(symbol)+`<span>${name}</span><small>${detail}</small>`;body.append(row);
  }
}
function scenePreview(holder,site){
  holder.replaceChildren();
  const photo=photoOf(site);
  if(photo){
    const copy=document.createElement('canvas');
    copy.width=photo.width;copy.height=photo.height;
    copy.getContext('2d').drawImage(photo,0,0);
    holder.append(copy);
  }
  const label=document.createElement('div'),head=document.createElement('strong'),details=document.createElement('span');
  head.textContent=originLabel(site);
  details.textContent=(photo?.width===72?'房主共享的压缩地貌图。':'')+(site.shifted?'取景为相邻区域。':'')+'按影像估算地貌，基地和通道经过游戏化调整。';
  label.append(head,details);
  if(site.source?.startsWith('s2')){
    const credit=document.createElement('small');credit.textContent=$('terrain-credit').textContent;
    label.append(credit);
  }
  holder.append(label);
}
function showTerrain(){
  const body=dialog('REGIONAL TERRAIN','地貌参考 · '+battle.site.name);
  const holder=document.createElement('div');holder.className='region-preview large';body.append(holder);
  scenePreview(holder,battle.site);
  const status=document.createElement('p');
  status.textContent=battle.field.adjusted?'所选区域的水陆条件不适合当前模式，已调整水位，生成虚构场景。':'地图根据区域色彩、水陆分布和地势生成。道路、建筑、基地和中继均为游戏场景。';
  body.append(status);
  const credits=document.createElement('p');
  credits.innerHTML='影像来自 <a href="https://cloudless.eox.at" target="_blank" rel="noreferrer">EOxCloudless</a> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016 &amp; 2017) · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>。高程来自 <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noreferrer">Mapzen / Tilezen</a>。全球概览使用 NASA Blue Marble 与 Natural Earth。';
  body.append(credits);
  const details=document.createElement('details');
  const summary=document.createElement('summary');summary.textContent='高程资料署名';
  const sources=document.createElement('p');
  sources.textContent='ArcticDEM derived from DigitalGlobe imagery with NSF awards 1043681, 1559691 and 1542736. Australia © Commonwealth of Australia (Geoscience Australia), 2017. Austria © offene Daten Österreichs, Digitales Geländemodell (DGM) Österreich. Canada includes data under the Open Government Licence – Canada. EU-DEM uses EU-funded Copernicus data and information. ETOPO1 by NOAA. Mexico © INEGI, Continental relief 2016. New Zealand © Crown copyright 2011, Land Information New Zealand and the New Zealand Government. All rights reserved. Norway © Kartverket. United Kingdom © Environment Agency copyright and/or database right 2015. All rights reserved. 3DEP, GMTED2010 and SRTM courtesy of the U.S. Geological Survey.';
  details.append(summary,sources);body.append(details);
}
$('scene-source').onclick=showTerrain;
async function openScene(site,pilot=false,demo='',global=false){
  if(waiting)leaveRoom();
  if(!site.layout)toast('正在生成区域地貌…');
  const result=await mapSite(site);
  if(battle.open)return;
  closeDialog();$('toast').hidden=true;battle.begin(result,null,global);
  if(global)return;
  if(pilot&&battle.open)battle.pilotStart();
  if(battle.open&&demo==='lift')battle.powerBar.use('lift','P2');
  if(battle.open&&demo==='base')battle.watchBase();
}
function showEntry(item,naval) {
  $('toast').hidden=true;
  const site=siteFor(item);
  site.naval=naval??site.naval;
  const body=dialog('BATTLEFIELD ENTRY','进入战场');
  const switcher=document.createElement('div');switcher.className='scenario-switch';
  const desc=document.createElement('p');
  const preview=document.createElement('div');preview.className='region-preview';
  function choose(sea){
    site.naval=sea;
    preview.textContent='正在载入卫星影像与高程…';
    mapSite({...site}).then(result=>{if(site.naval===sea)scenePreview(preview,result);});
    Array.from(switcher.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(Boolean(i)===sea)));
    desc.textContent=site.name+' · '+(sea?'生成区域海战场景。指挥航母、驱逐舰、巡逻艇和舰载机，夺取三处海上中继。':'生成虚构陆地战场。指挥步兵小队、履带装甲和飞行器。')+'控制两处中继开始计分，先到 100 分或摧毁对方指挥部即可获胜。';
  }
  switcher.append(button('陆地战场','flag',()=>choose(false)),button('舰队海战','ship',()=>choose(true)));
  body.append(switcher,preview,desc);choose(site.naval);
  const row=document.createElement('div');row.className='modal-row';
  row.append(button('开始 AI 对战','target',()=>openScene(site),'primary'),
             button('第一视角开局','scan',()=>openScene(site,true)),
             button(staticDemo?'联机说明':'多人房间','users',()=>showRooms(site)));
  body.append(row);
}
const staticDemo=location.protocol==='file:'||location.hostname.endsWith('.github.io');
if(staticDemo){
  $('session-label').textContent='单机试玩';
  $('open-rooms').title='双人联机说明';
  $('open-rooms').setAttribute('aria-label','双人联机说明');
}
function showRooms(site=siteFor(active),suggested=''){
  const body=dialog('MULTIPLAYER','多人对战');
  const instructions=document.createElement('p');
  if(staticDemo){
    instructions.textContent='这里可以单人探索地球，或与 AI 对战。双人房间需要一位玩家启动游戏服务器，再将房间链接分享给另一位玩家。';
    const guide=document.createElement('a');
    guide.href='https://github.com/shfzhangjian/AI_GTA/blob/main/earth-online/README.md#双人联机';
    guide.target='_blank';guide.rel='noopener noreferrer';guide.textContent='查看双人联机步骤 ↗';
    const row=document.createElement('div');row.className='modal-row';
    row.append(button(site.naval?'开始 AI 海战':'开始 AI 陆战','target',()=>openScene(site),'primary'),
      button('全球战略','orbit',()=>openScene(site,false,'',true)));
    body.append(instructions,guide,row);
    return;
  }
  instructions.textContent='双方连接同一游戏服务器。创建房间后，把五位房间码发给队友。';
  instructions.textContent=(site.naval?'舰队海战':'陆地战场')+' · '+instructions.textContent;
  body.append(instructions);
  const row=document.createElement('div');row.className='modal-row';
  if(waiting){
    const code=document.createElement('p');code.innerHTML='等待队友 · 房间码 <strong>'+safe(waiting.code)+'</strong> · 1 / 2';
    body.append(code);
    row.append(button('复制邀请链接','link',async()=>{
      const url=new URL(waiting.lanHost?location.protocol+'//'+waiting.lanHost+'/':location.href);
      url.searchParams.set('room',waiting.code);
      try{await navigator.clipboard.writeText(url.href);toast('邀请链接已复制');}
      catch{const copy=document.createElement('input');copy.className='search-field';copy.readOnly=true;copy.value=url.href;body.append(copy);copy.select();}
    }),button('退出房间','x',()=>{leaveRoom();showRooms(site);}));
  }else{
    row.append(button('以「'+site.name+'」创建','users',async()=>{
      const prepared=await mapSite(site);
      if(row.isConnected&&$('modal').open)room.connect({kind:'create',site:prepared});
    },'primary'));
    const join=document.createElement('form');join.className='modal-row';
    const input=document.createElement('input');input.type='text';input.className='search-field';input.maxLength=5;input.placeholder='输入房间码';input.ariaLabel='房间码';input.value=suggested;
    const submit=button('加入房间','arrow-right',()=>{});submit.type='submit';
    join.onsubmit=e=>{e.preventDefault();const code=input.value.trim().toUpperCase();if(code.length===5)room.connect({kind:'join',code});else toast('请输入五位房间码');};
    join.append(input,submit);body.append(row,join);return;
  }
  body.append(row);
}
function leaveRoom(){
  waiting=null;room.leave();$('session-label').textContent='本地探索';
}
function handleRoom(message){
  if(message.kind==='waiting'){
    waiting=message;$('session-label').textContent='等待队友';showRooms(message.site);
  }
  if(message.kind==='start'){
    waiting=null;$('session-label').textContent='联机对战';closeDialog();battle.begin(message.site,message);
  }
  if(message.kind==='state')battle.apply(message.state);
  if(message.kind==='rejected')battle.note('当前无法执行该命令');
  if(message.kind==='error')toast(message.message);
  if(message.kind==='closed'||message.kind==='disconnected'){
    const wasRemote=battle.open&&battle.remote;
    waiting=null;$('session-label').textContent='本地探索';
    if(wasRemote){battle.end(false);toast(message.kind==='closed'?'对方已离开，房间关闭。':message.message);}
    else if(message.kind==='disconnected')toast(message.message);
  }
}
function showHelp(){
  dialog('OPERATIONS GUIDE','操作与数据来源',`
    <p><strong>地球仪</strong>　拖动旋转，滚轮缩放，点击地面选择任意坐标。按 / 搜索，按方向键旋转地球。图层随比例尺逐步显示。</p>
    <p><strong>战场</strong>　点击或框选部队，右键移动或攻击。「推进」让队伍遇敌停下交战。「撤回」让队员返回基地恢复状态。按 Ctrl + 1–4 编队，按数字键选队。WASD 平移，Q / E 旋转，滚轮缩放，空格定位，P 暂停单机。点击小地图或顶部据点可定位，右键小地图可派遣。选中装配站可生产单位。在指挥中心或中继附近建造。让地面单位在中继内停留四秒即可占领。灌木地带提供掩护，步兵受压制时行动减慢。控制至少两座中继可累积胜利点数，领先到 100 分或摧毁对方指挥中心可获胜。</p>
    <p><strong>舰队海战</strong>　选中地点后点「舰队海战」。数字 1 至 4 默认选择驱逐舰、航母、舰载机和巡逻艇。用造船厂生产舰船，选中航母生产舰载机。舰船可夺取海上中继。按 F 进入舰桥。</p>
    <p><strong>基地与跟拍</strong>　建造栏可手动放置前哨基地或海上基地。按 B 查看选中建筑，或跟拍正在建设的基地。按 Y 选择空投，再按 1 / 2 / 3 投送到 A / B / C 中继附近。基地落地施工，建成后能生产并扩展建造区域。按 T 跟拍最近的投送，拖动环视，滚轮缩放，C 换角度，Esc 返回。</p>
    <p><strong>全球战略</strong>　从地球总览点击「全球战略」开始 AI 对战。陆战、海战和联机对局中，M 在地球与当前战场之间切换，双方共享同一局的时间与胜负。点击上方 A / B / C 可直接回到对应据点。</p>
    <p><strong>地球视角</strong>　Z 使用洲际光弹，扣除对方轨道核心 100 点能量。核心降至 0 即落败。选择任意虚构轨道中继，再按 X 使用星弧导弹夺取该站，每站每秒额外获得 2 物资。数字键 1–3 可选站，V 使用相位拦截。T 或点击倒计时切换跟拍。游戏技能只作用于轨道节点。</p>
    <p><strong>第一视角</strong>　选中步兵、装甲或飞行器后按 F。WASD 移动，鼠标调整方向，右键聚焦，左键或空格攻击。步兵按住 Shift 冲刺，C 切换蹲伏。飞行器按 Q / E 升降。多人编组时按 G，让所选队友跟随或停下。按 F 返回战略视角，结束跟随。</p>
    <p><strong>公开资料</strong>　<a href="https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-map/" target="_blank" rel="noreferrer">NASA Blue Marble</a>、<a href="https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/" target="_blank" rel="noreferrer">Black Marble</a>、<a href="https://svs.gsfc.nasa.gov/4720/" target="_blank" rel="noreferrer">LRO 月面影像</a>、<a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">Natural Earth</a>、<a href="https://openflights.org/data" target="_blank" rel="noreferrer">OpenFlights</a>、<a href="https://ourairports.com/data/" target="_blank" rel="noreferrer">OurAirports</a>、<a href="https://github.com/eurostat/searoute" target="_blank" rel="noreferrer">SeaRoute</a>、<a href="https://celestrak.org/NORAD/elements/" target="_blank" rel="noreferrer">CelesTrak</a>。上海摄影为 BLloydT，<a href="${shanghaiSource}" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>，已裁切。云层为 <a href="https://github.com/matteason/live-cloud-maps" target="_blank" rel="noreferrer">Live Cloud Maps</a> 快照。</p>
    <p>交通标记为模拟对象，民用卫星以归档轨道回放，战场地形与军事装备为虚构内容。</p>
  `);
}
function updateControls(){
  $('pause-clock').innerHTML=icon(paused?'play':'pause');
  $('pause-clock').setAttribute('aria-pressed',String(paused));
  for(const b of document.querySelectorAll('button.speed')){
    const selected=+b.dataset.speed===speed;b.classList.toggle('current',selected);b.setAttribute('aria-pressed',String(selected));
  }
  $('system-value').textContent=paused?'模拟已暂停':'模拟运行中';
}
function onClock(now){
  if(now-lastClock<230)return;
  lastClock=now;
  const date=new Date(today+seconds*1000);
  $('clock-value').textContent=formatter.format(date);
  $('clock-date').textContent=date.toISOString().slice(0,10).replaceAll('-','.');
  if(active.kind==='flight'){
    const row=$('record').querySelector('.record-data:last-child span:last-child');
    if(row)row.textContent=dataFor(active).rows.at(-1)[1];
  }
}
let last=performance.now();
function animate(now){
  requestAnimationFrame(animate);
  const delta=Math.min(.13,Math.max(0,(now-last)/1000));
  last=now;
  if(!paused)seconds+=delta*speed;
  if(battle.open){battle.update(delta,now);return;}
  if(flightReplay){
    const age=seconds-flightReplay.start;
    if(age>flightReplay.duration)flightReplay=null;
  }
  globe.replay=flightReplay;
  globe.render(delta,seconds,new Date(today+seconds*1000),autoLighting);
  onClock(now);
}
$('brand').onclick=$('nav-earth').onclick=$('home-view').onclick=goHome;
$('nav-global').onclick=()=>openScene(siteFor(view==='earth'?active:shanghai),false,'',true);
$('nav-moon').onclick=()=>setView('system');
$('nav-missions').onclick=$('journal-open').onclick=showMissions;
$('open-search').onclick=showSearch;
$('open-help').onclick=showHelp;
$('open-rooms').onclick=()=>showRooms();
$('zoom-in').onclick=()=>globe.zoom(.73);
$('zoom-out').onclick=()=>globe.zoom(1.37);
$('north').onclick=()=>{if(view!=='earth')goHome();else globe.focus(0,globe.goal.lon,globe.goal.distance);};
$('expand').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else toast('当前浏览器未提供全屏控制');}
  catch{toast('当前浏览器未提供全屏控制');}
};
$('pause-clock').onclick=()=>{paused=!paused;updateControls();};
$('reset-clock').onclick=()=>{seconds=0;speed=1;paused=false;flightReplay=null;lastClock=0;updateControls();};
for(const button of document.querySelectorAll('button.speed'))button.onclick=()=>{speed=+button.dataset.speed;paused=false;updateControls();};
document.addEventListener('keydown',e=>{
  if($('modal').open||battle.open||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
  if(e.key==='/'){e.preventDefault();showSearch();}
  if(e.code==='KeyM'){e.preventDefault();$('nav-global').click();}
});
showLayers();updateNav();updateControls();updateProgress();renderRecord();
$('system-data').textContent=`${countries.length} 国家与地区 · ${fmt.format(airports.length)} 机场`;
const invitation=new URL(location.href).searchParams.get('room');
if(invitation)showRooms(siteFor(shanghai),invitation.slice(0,5));
else {
  const start=new URL(location.href).searchParams.get('mode');
  const global=start==='global',sea=start==='naval'||start==='bridge'||global&&new URL(location.href).searchParams.get('field')==='naval';
  if(global||start==='battle'||start==='pilot'||sea){
    const place=new URL(location.href).searchParams.get('city');
    const city=cities.find(c=>c.name===place||c.en===place)||shanghai;
    openScene({...siteFor(city),naval:sea},start==='pilot'||start==='bridge',new URL(location.href).searchParams.get('demo'),global);
  }
}
requestAnimationFrame(animate);
