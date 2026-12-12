import {lines,settings,stageWip,cellCapacity,pilotReservation,groupCaps,modes,routes,queued,hpCost,projectStage,
researchWork,researchRuns,researchFee,sampleCost,siliconWip,wip} from './lines.js'
import {floorStatus,nextBatch} from './cleanroom.js'
import {
  Wallet, ChartNoAxesCombined, Layers3, Award, CalendarDays, Settings, Bell, Pause, Play, StepForward,
  Target, ChevronRight, ChevronDown, ChevronLeft, ChevronsRight, Landmark, ShoppingCart, ClipboardList,
  Factory, FlaskConical, LayoutGrid, Boxes, Warehouse, Pickaxe, Construction, Plus, Minus, X, ArrowUpRight,
  LocateFixed, RotateCw, Maximize, MapPin, Clock3, CircleHelp, Save, RotateCcw, Check, TrendingUp, TrendingDown,
  PackageCheck, Truck, ChartCandlestick, ListChecks, ListOrdered, PanelsTopLeft, ArrowRight, Package, Banknote,
  Radio, Coins, Hammer, Wrench, PlayCircle, Store, BadgeCheck, Cpu, TriangleAlert, Gauge, Flag, History,
  ArrowUpToLine, SlidersHorizontal, CircleDollarSign, Trophy, Focus, CalendarClock, Microchip, Download, Upload,
  Activity, ChartColumn, HardHat, Landmark as Bank, ReceiptText, BookOpen, Tag, Eye, EyeOff, ScanLine, CircleCheck,
  Microscope, Cog, Waypoints, Building2, Unplug, ShoppingBag, ChartSpline, Lightbulb, BarChart3, Map as MapIcon
} from 'lucide'
import {
  works,types,goods,research,plans,shifts,goals,quality,capacity,total,phase,projectCost,projectPoints,
  estimate,forecast,rawPrice,reward,stockValue,assets,change,overhead,repairCost,salvage
} from './engine.js'
const icons={Wallet,ChartNoAxesCombined,Layers3,Award,CalendarDays,Settings,Bell,Pause,Play,StepForward,Target,ChevronRight,ChevronDown,ChevronLeft,ChevronsRight,Landmark,ShoppingCart,ClipboardList,Factory,FlaskConical,LayoutGrid,Boxes,Warehouse,Pickaxe,Construction,Plus,Minus,X,ArrowUpRight,LocateFixed,RotateCw,Maximize,MapPin,Clock3,CircleHelp,Save,RotateCcw,Check,TrendingUp,TrendingDown,PackageCheck,Truck,ChartCandlestick,ListChecks,ListOrdered,PanelsTopLeft,ArrowRight,Package,Banknote,Radio,Coins,Hammer,Wrench,PlayCircle,Store,BadgeCheck,Cpu,TriangleAlert,Gauge,Flag,History,ArrowUpToLine,SlidersHorizontal,CircleDollarSign,Trophy,Focus,CalendarClock,Microchip,Download,Upload,Activity,ChartColumn,HardHat,Bank,ReceiptText,BookOpen,Tag,Eye,EyeOff,ScanLine,CircleCheck,Microscope,Cog,Waypoints,Building2,Unplug,ShoppingBag,ChartSpline,Lightbulb,BarChart3,MapIcon}
export function ic(name,size=20){
  const children=icons[name]
  return '<svg class="ico" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+children.map(([tag,attr])=>'<'+tag+' '+Object.entries(attr).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>'
}
export const n=(x,d=0)=>x.toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:d})
export const money=(x,d=0)=>'¥'+n(x,d)+' 万'
const signed=(x,d=2)=>(x>0?'+':'')+n(x,d)
export const date=(day,short=false)=>{
  const d=new Date(Date.UTC(2032,0,day))
  return (short?'':d.getUTCFullYear()+'.')+[d.getUTCMonth()+1,d.getUTCDate()].map(v=>('0'+v).slice(-2)).join('.')
}
const btn=(id,label,cls='',more='')=>'<button data-a="'+id+'" class="'+cls+'" '+more+'>'+label+'</button>'
const ib=(id,icon,title,size=20,cls='')=>btn(id,ic(icon,size),'icoBtn '+cls,'title="'+title+'" aria-label="'+title+'"')
const pct=(x,t)=>Math.round(100*x/t)
const prog=(v,color='var(--aqua)')=>'<div class="track"><div style="width:'+Math.min(v,100)+'%;background:'+color+'"></div></div>'
const badge=(txt,cls='')=>'<span class="badge '+cls+'">'+txt+'</span>'
const hint=(msg,icon='Lightbulb')=>'<div class="hint">'+ic(icon,17)+'<span>'+msg+'</span></div>'
const row=(l,r,cls='')=>'<div class="row '+cls+'"><span>'+l+'</span><span>'+r+'</span></div>'
const section=(label,extra='')=>'<h3>'+label+'<span>'+extra+'</span></h3>'
const stats=arr=>'<div class="stats">'+arr.map(([k,v,cls=''])=>'<div><small>'+k+'</small><strong class="'+cls+'">'+v+'</strong></div>').join('')+'</div>'
const empty=txt=>'<div class="empty">'+ic('PackageCheck',32)+txt+'</div>'
const tint=v=>v>=0?'up':'down'
const arrow=ic('ChevronRight',16)
const planInfo=['按常规成本和产能生产。','晶圆工时减少 22%，订单加工成本增加 24%。','良率提高 7 个百分点，晶圆工时增加 12%，订单加工成本增加 10%。']
const stages={design:'设计',silicon:'制片',fab:'晶圆制造',pack:'封装测试',storage:'出货',research:'研发'}
const nameOf=(s,i)=>works[s.lots[i].type].name
const logo=`<svg class="mark" width="44" height="44" viewBox="0 0 48 48" fill="none"><path d="M23.8 2 45 13.5 24 25 3 13.5Z" fill="#43e7dc"/><path d="M24 8.4 33.3 13.5 24 18.6 14.7 13.5Z" fill="#113345"/><path d="M3 19.3 24 31l21-11.7v6.4L24 37 3 25.7Z" fill="#1ac4e9"/><path d="M3 31 24 42.5 45 31v5.7L24 48 3 36.7Z" fill="#389af7"/></svg>`
function spark(history,id,big=false){
  const a=history.slice(big?-60:-24),max=Math.max(...a),min=Math.min(...a),w=big?420:80,h=big?106:27
  const pts=a.map((v,i)=>[i*w/Math.max(1,a.length-1),h-2-(h-5)*(v-min)/(max-min||1)])
  const line=pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="g${id}" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".3"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><polygon fill="url(#g${id})" points="0,${h} ${line} ${w},${h}"/><polyline points="${line}" fill="none" stroke="currentColor" vector-effect="non-scaling-stroke" stroke-width="${big?2.2:1.6}" stroke-linejoin="round"/></svg>`
}
const menu=[['home','LayoutGrid','总览'],['orders','ClipboardList','订单'],['production','Factory','生产'],['line','Waypoints','工段'],['purchase','ShoppingCart','采购'],['stocks','ChartCandlestick','股市'],['research','FlaskConical','研发'],['finance','ChartColumn','财务']]
export const top=(s,v)=>{
  const speed=v.page?'paused':v.speed
  const metric=(ico,label,val,cls,link)=>btn(link,ic(ico,22)+'<span><small>'+label+'</small><b>'+val+'</b></span>','metric '+cls)
  return '<header><div class="brand">'+logo+'<span>芯片大亨<small>SILICON TYCOON</small></span></div><div class="metrics">'+
    metric('Wallet','可用资金','¥ '+n(s.cash)+' <em>万</em>','cash','finance')+
    metric('Layers3','硅片库存',s.wafer+' <em>批</em>','wafer','purchase')+
    metric('TrendingUp','企业净资产',(assets(s)/10000).toFixed(2)+' <em>亿</em>','asset','finance')+
    metric('Award','企业声望',s.rep+'<em> / 100</em>','medal','goals')+
    '</div><div class="time"><div class="date">'+ic('CalendarDays',19)+'<div>'+date(s.day)+'<small>第 '+s.day+' 天</small></div></div><div class="speeds">'+
    ib('speed:0','Pause','暂停 · 空格',16,!speed||v.page?'on':'')+[1,2,4].map(x=>btn('speed:'+x,x+'×',speed===x?'on':'')).join('')+
    '</div></div><div class="tail">'+ib('news','Bell','经营动态',21,v.unread?'unread':'')+ib('settings','Settings','游戏设置',21)+'</div></header>'
}
function agenda(s){
  const g=goals[s.goal]
  return btn('goals',ic('Trophy',18)+'<span>'+(g?g[0]:'已达成所有目标')+'</span>'+(g?'<b>'+(reward(s)?'领取奖励':Math.min(g[4](s),g[2])+' / '+n(g[2]))+'</b>':'')+arrow,'agenda glass'+(reward(s)?' ripe':''))
}
function side(s,v){
  return '<nav class="glass">'+menu.map(([id,icon,title])=>btn(id,ic(icon,23)+'<span>'+title+'</span>'+(id==='orders'&&s.market.length?'<sup>'+s.market.length+'</sup>':id==='production'&&s.lots.some(l=>l&&l.hp<25)?'<sup>!</sup>':''),v.page===id||!v.page&&id==='home'?'current':'')).join('')+'</nav>'
}
function stockRow(c,i,prefix='mini'){
  const delta=change(c)
  return btn('stocks:'+i,'<span>'+c.name+'</span>'+spark(c.history,prefix+i)+'<b>'+n(c.price,2)+'</b><strong>'+signed(delta)+'%</strong>','quote '+tint(delta))
}
const chip=g=>'<i style="--c:'+goods[g][5]+'" class="chip">'+ic('Cpu',23)+'</i>'
function cards(s){
  const order=o=>{
    const p=pct(o.ship,o.qty),left=o.due-s.day
    return btn('detail:'+o.id,'<div class="ohead">'+chip(o.g)+'<div><b>'+goods[o.g][0]+'</b><small>'+o.client+' · '+goods[o.g][1]+'</small></div><strong style="color:'+goods[o.g][5]+'">'+p+'%</strong></div>'+
      prog(p,goods[o.g][5])+row('已交付 '+o.ship+' / '+o.qty+' 万颗',o.paused?'暂停':left<0?'延期 '+(-left)+' 天':left===0?'今日到期':'剩 '+left+' 天','osub'+(left<=4?' warn':'')),'miniorder')
  }
  return '<aside><section class="glass"><div class="panelhead">'+ic('ListOrdered',20)+'在产订单<b>'+s.orders.length+'</b>'+ib('queue','ChevronRight','查看生产队列',18)+'</div><div class="tasks">'+
    (s.orders.slice(0,2).map(order).join('')||'<p>产线空闲，可接取新订单</p>')+'</div>'+
    btn('orders','前往订单市场'+ic('ArrowRight',16),'marketBtn')+'</section><section class="glass quotes"><div class="panelhead">'+ic('ChartNoAxesCombined',20)+'股市行情'+ib('stocks','ChevronRight','打开证券市场',18)+'</div>'+s.stocks.slice(0,3).map((c,i)=>stockRow(c,i)).join('')+'</section></aside>'
}
function dock(s,v,images){
  return '<div class="dock glass">'+btn('sites',ic('Hammer',25)+'<span>建设</span>','tool')+types.map(t=>btn('place:'+t,'<img src="'+images[t]+'" draggable="false" alt=""><span>'+works[t].short+'</span>',v.build===t?'selected':'','title="建设'+works[t].name+' · '+money(works[t].price)+'"')).join('')+'</div>'
}
function label(s,i,v){
  const l=s.lots[i]
  if(!l){
    return btn('site:'+i,ic('Plus',18)+'<span>'+(v.build?'在此建造':'可建设')+'</span>','pin land','data-site="'+i+'" aria-label="'+(v.build?'在此建造':'查看可建设用地')+'"')
  }
  const paused=!l.shift,low=l.hp<25||l.cells?.some(c=>c.hp<25)
  const blocked=l.type==='silicon'&&!s.raw&&!s.auto&&!siliconWip(s)||l.type==='fab'&&!s.wafer&&s.orders.some(o=>!o.paused&&o.fab<o.qty&&!wip(o,'fab'))
  const stopped=l.cells?.some(c=>c.shift===0)&&!paused
  return btn('factory:'+i,'<i></i>'+works[l.type].name+(l.gear[0]+l.gear[1]?'<em>+'+(l.gear[0]+l.gear[1])+'</em>':'')+(low?ic('Wrench',13):stopped?' · 工段停机':blocked?' · 缺料':''),'pin'+(paused?' paused':low||blocked||stopped?' warn':''),'data-site="'+i+'"')
}
export function hud(s,v,images){
  const build=v.build
  return top(s,v)+'<div class="pins">'+s.lots.map((l,i)=>v.labels||build?label(s,i,v):'').join('')+'</div>'+
    (build?'<div class="placing glass"><span>选择地块建造 <b>'+works[build].name+'</b>　'+money(works[build].price)+'</span>'+ib('cancel','X','取消建造')+'</div>':agenda(s)+side(s,v)+cards(s))+
    dock(s,v,images)+'<div class="views glass">'+ib('cam:in','Plus','放大')+ib('cam:out','Minus','缩小')+ib('cam:turn','RotateCw','旋转视角')+ib('cam:reset','LocateFixed','复位视角')+ib('labels',v.labels?'Tag':'EyeOff','显示或隐藏建筑名',18,v.labels?'lit':'')+'</div>'+
    '<div class="bottomleft">'+ib('help','CircleHelp','游戏指南',22,'glass')+ib('save','Save','保存进度',20,'glass')+'</div>'+
    '<div class="compact"><div class="glass">'+btn('goals',ic('Trophy',16)+' 目标')+btn('queue',ic('ClipboardList',16)+' 在产 '+s.orders.length)+btn('sites',ic('Hammer',16)+' 建造')+'</div></div>'
}
const act=(key,txt,disabled=false,cls='primary')=>btn(key,txt,'act '+cls,disabled?'disabled':'')
const fields=(tabs,now,extra='')=>'<div class="tabs">'+tabs.map(([id,title])=>btn(id,title,now===id?'active':'')).join('')+'<span>'+extra+'</span></div>'
const segment=(group,options,current)=>'<div class="segment">'+options.map((label,j)=>btn(group+':'+j,label,current===j?'active':'')).join('')+'</div>'
const moneyTag=x=>'<b class="up">'+money(x)+'</b>'
const endRow=(action,other='')=>'<div class="endRow">'+other+action+'</div>'
const dayText=(x,left)=>!x?'待调整':x<=left+1?x+' 天':'延期 '+(x-left-1)+' 天'
const card=(body,cls='')=>'<div class="box '+cls+'">'+body+'</div>'
const plotName=i=>'地块 '+String(i+1).padStart(2,'0')
function contractHead(o){
  return '<div class="ohead">'+chip(o.g)+'<div><b>'+goods[o.g][0]+'</b><small>'+o.client+' · '+goods[o.g][1]+'</small></div></div>'
}
function orders(s,v){
  const {page}=v,market=page==='orders',archived=page==='archive'
  const head=fields([['orders','订单市场'],['queue','生产队列 '+s.orders.length],['archive','交付记录']],page,'累计交付 '+n(s.shipped)+' 万颗')
  const eta=market?{}:forecast(s)
  const list=market?s.market:archived?s.archive:s.orders
  const body=list.map((o,i)=>{
    const time=market?forecast(s,o)[o.id]:eta[o.id]
    const left=market?o.term:o.due-s.day
    const risk=!time||time>left+1
    const tag=market?'合同金额':archived?'实际回款':'已交付'
    const tag2=market?'合同期限':archived?'完成日期':'交付期限'
    const val=market?money(o.price):archived?money(o.amount):o.ship+' / '+o.qty+' 万颗'
    const val2=market?o.term+' 天':archived?date(o.end,true):date(o.due,true)
    const sub=market?o.qty+' 万颗 · '+(o.expires-s.day)+' 天后撤单':archived?o.qty+' 万颗':o.paused?'已暂停':'#'+(i+1)+' · '+stages[phase(o)]
    return '<div class="lineItem orderItem"><div>'+contractHead(o)+'<small>'+sub+'</small></div><div><small>'+tag+'</small><b class="'+(market||archived?'up':'')+'">'+val+'</b>'+(!market&&!archived?prog(pct(o.ship,o.qty),goods[o.g][5]):'')+'</div><div><small>'+tag2+'</small><b>'+val2+'</b></div><div><small>'+(archived?'交付状态':'预计交付')+'</small><b class="'+(archived?(o.end>o.due?'warnTxt':'up'):(risk?'warnTxt':''))+'">'+(archived?(o.end>o.due?'已延期':'按时完成'):o.paused?'已暂停':dayText(time,left))+'</b></div>'+(archived?'':act((market?'offer:':'detail:')+o.id,market?'制定计划':'调度',false,'subtle'))+'</div>'
  }).join('')
  return head+(body||empty(market?'暂时没有新订单，明天再来看看。':archived?'完成订单后，回款会记录在这里。':'所有产线空闲，去订单市场接单。'))+
    (archived?'':hint(market?'交期按当前队列和标准工艺估算。每日更新报价，签约后价格锁定。':'队首订单优先分配产能。可在调度中限制投片，暂停期间合同期限照常计算。','CalendarClock'))+
    (!market&&!archived?endRow(act('production','现场生产',false,'subtle'),act('orders','前往订单市场')):'')
}
function jobDetails(s,v){
  const signing=v.page==='offer',original=(signing?s.market:s.orders).find(o=>o.id===v.i)
  if(!original)return empty('订单状态已更新')
  const o={...original,plan:signing?v.plan:original.plan},g=goods[o.g],e=estimate(s,o)
  const eta=forecast(s,signing?o:null)[o.id],left=signing?o.term:o.due-s.day
  const risk=!eta||eta>left+1
  const progress=['design','fab','pack','ship'].map((k,i)=>{
    const goal=i?o.qty:g[3]
    return '<div class="stage">'+row(['设计验证','晶圆制造','封装测试','物流交付'][i],o[k]+'/'+goal)+prog(pct(o[k],goal),goods[o.g][5])+'</div>'
  }).join('')
  const stagesBusy=Object.keys(lines).filter(t=>t!=='silicon').flatMap(t=>lines[t].filter(d=>queued(o,t,d.j)).map(d=>btn('line:'+s.lots.findIndex(l=>l?.type===t)+':'+d.j+':trace',d.name+'前 '+queued(o,t,d.j)+works[t].unit+arrow,'link')))
  return '<div class="row orderhead">'+contractHead(o)+badge('合同 #'+o.id)+'</div>'+
    stats([['订购数量',o.qty+' 万颗'],['合同总额',money(o.price),'up'],['截止日期',date(signing?s.day+o.term:o.due,true)],['预计交付',o.paused?'已暂停':dayText(eta,left),risk?'warnTxt':'aqua']])+
    (!signing?section('工序进度','先进先出 · 每批 1 万颗')+card('<div class="stageList">'+progress+'</div>'+(stagesBusy.length?'<div class="wipRow">'+stagesBusy.join('')+'</div>':'')):'')+
    (!signing&&o.fab<o.qty?section('每日投片上限','仅限制新投料，在制批次继续加工')+'<div class="segment">'+[0,3,6,12].map(a=>btn('feedLimit:'+o.id+':'+a,a?a+' 批':'不限',(o.feedLimit||0)===a?'active':'')).join('')+'</div>':'')+
    section(signing?'选择生产方案':'调整生产方案')+
    segment(signing?'proposal':'plan:'+o.id,plans,o.plan)+
    '<p>'+planInfo[o.plan]+'</p>'+
    card(row('预计还需硅片',e.material+' 批')+row('晶圆制造良率',n(100*quality(s,o),2)+'%')+row('剩余直接成本估算',money(e.expense,2))+(signing?row('预计毛利',moneyTag(Math.round(o.price-e.expense))):''),'infoRows')+
    hint(!eta&&!o.paused?'未来 120 天内无法完工，请检查缺料、停机和设备损耗。':'逾期每天扣除合同金额的 3%，累计最多扣 45%。全部交付后自动结算。',risk?'TriangleAlert':'Clock3')+
    (signing?endRow(act('accept:'+o.id,s.orders.length>=6?'队列已满':'签约并排产',s.orders.length>=6),act('orders','返回市场',false,'outline')):
      endRow(act('queue','查看队列'),act('pause:'+o.id,o.paused?'恢复生产':'暂停生产',false,'outline')+act('first:'+o.id,s.orders[0].id===o.id?'当前队首':'调至队首',s.orders[0].id===o.id,'subtle')))
}
function production(s,v,images){
  const tabs=fields([['production','现场生产'],['gear','设备采购'],['queue','生产队列']],v.page,'硅料 '+s.raw+' 份　硅片 '+s.wafer+' 批')
  let rows=s.lots.map((l,i)=>{
    if(!l)return ''
    const t=l.type,d=works[t],cap=capacity(s,l)
    return btn('factory:'+i,'<img class="factoryimg" src="'+images[t]+'" alt=""><div><b>'+d.name+'</b><small>'+plotName(i)+' · '+shifts[l.shift]+'</small></div><div><small>日产能</small><b>'+cap+' '+d.unit+'</b></div><div><small>昨日末段产出</small><b>'+(s.day===1?'—':(l.cells?.at(-1).out??l.used)+' '+d.unit)+'</b></div><div><small>设备状态</small><b class="'+(l.hp<25?'warnTxt':'up')+'">'+l.hp+'%</b></div><div><small>增购设备</small><b>'+(l.gear[0]+l.gear[1])+' / 4</b></div>'+arrow,'lineItem facility')
  }).join('')
  const off=types.slice(0,-1).filter(t=>!total(s,t))
  const warning=off.length?'停机中的工序有 '+off.map(t=>stages[t]).join('、')+'，点击下方厂房恢复班次。':!s.auto&&s.raw===0?'硅料耗尽，请及时采购原料。':'点击厂房调整班次、购置设备或安排保养。多座同类厂房会合并产能。'
  return tabs+btn('line:4',ic('Waypoints',23)+'<span><b>工段调度</b><small>查看瓶颈、调整机台和节拍、追踪批次</small></span><em>进入工段 '+arrow+'</em>','rdLink')+hint(v.page==='gear'?'先选择要安装设备的厂房，每座厂房有 4 个扩充位。':warning,'Gauge')+rows+endRow(act('sites','建设新厂'),act('purchase','原料采购',false,'outline'))
}
function factory(s,v,images){
  const i=v.i,l=s.lots[i],d=works[l.type]
  const gear=l.gear[0]+l.gear[1]
  return '<div class="facilityhero"><img src="'+images[l.type]+'" alt=""><div><b>'+plotName(i)+'　'+shifts[l.shift]+'</b><p>'+d.desc+'</p>'+(l.cells?act('line:'+i,ic('Waypoints',16)+'工段管理')+' ':'')+(l.type==='fab'?act('workshop:'+i,ic('ScanLine',16)+'进入洁净车间',false,'subtle')+'　':'')+btn('focus:'+i,ic('LocateFixed',15)+'定位建筑','link')+'</div></div>'+
    stats([['当前日产能',capacity(s,l)+' '+d.unit],['同类总产能',total(s,l.type)+' '+d.unit],['设备状态',l.hp+'%',l.hp<25?'warnTxt':'up'],['设备位',gear+' / 4']])+
    section('班次安排')+segment('shift:'+i,shifts,l.shift)+
    '<p>双班制产能提升 60%，磨损速度变为 3 倍。设备状态低于 25% 时产能降低 40%。</p>'+
    section(l.cells?'整线扩充':'增购设备',l.cells?'含配套设备，提升全厂各工段产能':'次日排产生效')+d.gear.map((name,j)=>'<div class="lineItem gear"><i class="tile">'+ic(j?'ScanLine':'Cog',23)+'</i><div><b>'+name+(l.cells?'配套线':'')+' × '+l.gear[j]+'</b><small>基础产能 +'+(j?7:3)+' '+d.unit+' / 天</small></div>'+act('buyGear:'+i+':'+j,gear===4?'设备位已满':'购入 · '+money(d.cost*(j+1)),gear===4||s.cash<d.cost*(j+1),'subtle')+'</div>').join('')+
    endRow(act('repair:'+i,l.hp===100?'无需保养':'保养 · '+money(repairCost(l)),l.hp===100||s.cash<repairCost(l)),(i>4?act('sell:'+i,'转让厂房',false,'danger'):'')+act('production','全部厂房',false,'outline'))
}
function building(s,v,images){
  const i=v.i,t=v.build
  if(v.page==='confirm'){
    const d=works[t]
    return '<div class="facilityhero"><img src="'+images[t]+'" alt=""><div><b>'+d.name+'</b><p>'+d.desc+'</p></div></div>'+
      card(row('位置','临港科技园 · '+plotName(i))+row('新增基础产能',d.base+' '+d.unit+' / 天')+row('建设支出',money(d.price))+row('建设后余额',money(s.cash-d.price,2)),'infoRows')+
      endRow(act('build:'+i,s.cash<d.price?'资金不足':'确认建设',s.cash<d.price),act('cancel','取消',false,'outline'))
  }
  return hint((i!=null?'已选中'+plotName(i)+'，选择要建设的厂房。':'选择建筑后，在地图标记处选址。')+' 可用地块 '+s.lots.filter(l=>!l).length+' / 12。','MapPin')+
    '<div class="catalog">'+types.map(t=>{const d=works[t];return btn('place:'+t+(i!=null?':'+i:''),'<img src="'+images[t]+'" alt=""><span><b>'+d.name+'</b><small>日产能 '+d.base+' '+d.unit+'</small><em>'+money(d.price)+'</em></span>','box','')}).join('')+'</div>'
}
const quantity=(v,unit,price)=>'<div class="quantity">'+ib('qty:-1','Minus','减少',17)+'<input id="qty" type="number" min="1" max="999999" step="1" value="'+v.qty+'" aria-label="交易数量" data-price="'+price+'"><span>'+unit+'</span>'+ib('qty:1','Plus','增加',17)+'</div>'
const presets=(nums,limit)=>'<div class="presets">'+nums.map(m=>btn('count:'+m,n(m))).join('')+btn('count:'+Math.max(1,limit),'最大')+'</div>'
function purchase(s,v){
  const p=rawPrice(s),need=s.orders.filter(o=>!o.paused).reduce((a,o)=>a+estimate(s,o).material,0)
  return fields([['purchase','原料采购'],['gear','设备采购']],v.page)+stats([['高纯硅料',s.raw+' 份'],['可用硅片',s.wafer+' 批'],['在产还需',need+' 批'],['待补硅料',Math.max(0,need-s.raw-s.wafer-siliconWip(s))+' 份']])+
    section('高纯硅料',btn('stocks:0','华芯材料 '+arrow,'link'))+
    card('<div class="row"><b class="price">'+money(p,2)+' <small>/ 份</small></b><div class="miniChart '+tint(change(s.stocks[0]))+'">'+spark(s.stocks[0].history,'raw')+'</div></div>'+
      '<p>每份硅料可制成 1 批硅片。硅料价格随华芯材料股价浮动。</p>'+
      '<div class="deal">'+quantity(v,'份',p)+presets([10,50,100],Math.floor(s.cash/p))+'</div>'+
      endRow(act('material','确认采购'),'<span>合计 <b id="total">'+money(p*v.qty,2)+'</b></span>'))+
    section('外购硅片','立即入库 · 可用于中试或补料')+
    card(row('现货 5 批 · '+money(p*5*2.1,2),act('waferBuy:5','购入硅片',s.cash<p*5*2.1,'subtle')))+
    section('采购策略')+
    card('<div class="row"><b>自动采购</b>'+btn('auto','<i></i>','toggle '+(s.auto?'yes':''),'role="switch" aria-checked="'+s.auto+'" aria-label="自动采购"')+'</div><p>硅料少于 40 份且无法满足在产需求时，按当日市价补齐缺口，最多备至 90 份。</p>')+
    endRow(act('production','查看生产',false,'outline'))
}
function stocks(s,v){
  const i=v.i||0,c=s.stocks[i],delta=change(c)
  const equity=stockValue(s),pnl=s.stocks.reduce((a,c)=>a+c.held*(c.price-c.avg),0)
  const trends=['影响高纯硅料采购单价','影响物联网芯片与移动处理器报价','影响 AI 推理芯片与云端加速卡报价','影响车规级 MCU 报价','影响存储控制器报价']
  return stats([['持仓市值',money(equity,2)],['浮动盈亏',signed(pnl)+' 万',tint(pnl)],['可用资金',money(s.cash,2)]])+
    '<div class="trading"><div class="tickers">'+s.stocks.map((t,j)=>btn('stocks:'+j,'<span>'+t.name+'<small>'+t.sector+'</small></span><span>'+n(t.price,2)+'<small class="'+tint(change(t))+'">'+signed(change(t))+'%</small></span>',j===i?'active':'')).join('')+'</div><div>'+
    '<div class="row"><b>'+c.name+'　'+c.code+'</b><span class="'+tint(delta)+'"><b>¥'+n(c.price,2)+'</b>　'+signed(delta)+'%</span></div>'+
    '<div class="chart '+tint(delta)+'" id="historyplot" data-symbol="'+i+'">'+spark(c.history,'market',true)+'<i hidden><span></span></i></div>'+
    row('近 '+Math.min(c.history.length,60)+' 日','低 ¥'+n(Math.min(...c.history.slice(-60)),2)+'　高 ¥'+n(Math.max(...c.history.slice(-60)),2),'chartkey')+
    '<p>'+trends[i]+'。</p>'+row('持有 '+n(c.held)+' 万股','成本 ¥'+n(c.avg,2),'holding')+
    '<div class="deal">'+quantity(v,'万股',c.price)+presets([1,10],Math.floor(s.cash/c.price))+btn('count:'+Math.max(1,c.held),'全仓','link',c.held?'':'disabled')+'</div>'+
    endRow(act('stock:1','买入'),'<span id="total">'+money(v.qty*c.price,2)+'</span>'+act('stock:-1','卖出',!c.held,'danger'))+'</div></div>'+
    '<div class="marketEnd">'+hint('每次结算会同步推进生产与合同期限。模拟交易与厂区共用资金。','ChartCandlestick')+act('step',ic('StepForward',16)+'结算一天',false,'subtle')+'</div>'
}
function lab(s){
  const pts=total(s,'research'),index=s.lots.findIndex(l=>l?.type==='research')
  const status=index<0?'建造研发中心后即可启动研究。':!pts?'研发中心已停机，请调整班次。':'每天可获得 '+pts+' 点研发进度，同一时间可研究一项技术。'
  return rdOverview(s)+'<div class="row">'+hint(status,'FlaskConical')+(index<0?act('place:research','建设研发中心'):act('factory:'+index,'管理研发中心',false,'subtle'))+'</div>'+
    research.map(([name,desc,c,p,max],i)=>{
      const m=projectPoints(s,i),price=projectCost(s,i),done=s.tech[i]>=max,active=s.project?.i===i
      return '<div class="lineItem tech"><i class="tile">'+ic(['Microchip','Microscope','Cog','Waypoints'][i],25)+'</i><div><b>'+name+'　Lv.'+s.tech[i]+' / '+max+'</b><small>'+desc+'</small>'+
        (active?prog(pct(s.project.p,m)):'')+'</div><div>'+act('study:'+i,done?'已完成':active?'研发中 '+s.project.p+' / '+m:money(price),done||!!s.project||!pts||s.cash<price,'subtle')+
        (!done&&!active?'<small>'+m+' 点'+(pts?' · '+Math.ceil(m/pts)+' 天':'')+'</small>':'')+'</div></div>'
    }).join('')
}
function finance(s,v){
  const profit=s.records.at(-1)?.profit||0
  const operating=v.page==='finance'
  const rows=operating?s.ledger:s.records.slice().reverse()
  return stats([['可用资金',money(s.cash,2)],['企业净资产',money(assets(s),2)],['昨日损益',signed(profit)+' 万',tint(profit)],['每日运营费',money(overhead(s),2)]])+
    section('银行授信','每日利息 0.1%')+
    card('<div class="row"><span>已借款 <b>'+money(s.debt)+'</b> / 5,000 万</span><div class="actions">'+act('debt:-1000','还款 1,000 万',s.debt===0||s.cash<1000,'outline')+act('debt:1000','借款 1,000 万',s.debt>=5000,'subtle')+'</div></div>')+
    fields([['finance','收支明细'],['report','每日结算']],v.page)+
    '<div class="ledger">'+(rows.map(r=>'<div class="lineItem"><small>'+date(r.day)+'</small><span>'+(operating?r.item:'余额 '+money(r.cash,2))+'</span><b class="'+tint(operating?r.delta:r.profit)+'">'+signed(operating?r.delta:r.profit)+' 万</b></div>').join('')||empty('结算后将在这里显示记录。'))+'</div>'+
    hint('每日损益包含交付收入、物料与生产支出、运营费及已实现的股票盈亏。建厂、设备和研发计入投资支出。','ReceiptText')
}
function milestones(s){
  return (s.goal===goals.length?hint('全部目标已达成，你已成为芯片大亨！可以继续扩张企业。','Trophy'):'')+
    goals.map(([label,desc,max,cash,f],i)=>{
      const done=i<s.goal,target=i===s.goal
      return '<div class="lineItem milestone"><i class="tile '+(done||target?'':'muted')+'">'+(done?ic('Check'):i+1)+'</i><div><b>'+label+'</b>　<small>'+desc+'</small>'+(target?prog(pct(f(s),max)):'')+'</div><div>'+ (done?badge('已领取','up'):target&&reward(s)?act('reward','领取 '+money(cash)):'<b class="warnTxt">'+money(cash)+'</b><small>'+(target?n(f(s))+' / '+n(max):'未解锁')+'</small>')+'</div></div>'
    }).join('')
}
function guide(){
  const items=[
    ['ClipboardList','接单与回款','开局有两份在制订单。进入订单市场，查看订单报价与预计交期，选择工艺后签约。每批代表 1 万颗芯片，整单交付后回款。'],
    ['Factory','安排生产','设计验证和硅料制片可以并行。设计完成后，晶圆厂消耗硅片，产出裸片，再经封测和物流交付。进入队列可调序、暂停或限制每日投片。'],
    ['Waypoints','工段管理','选择厂房和工序，查看待工数量与设备负荷。蓝色数字是日能力，橙色标记是当前瓶颈。先扩充瓶颈，再检查下一个工段。厂内当天流转，各厂间次日交接。'],
    ['Microscope','工艺研发','在工段选择效率或品质路线，立项后由研发中心完成开发。选择工段启动中试，验证通过后点击部署量产。验证结果可在其他同类工段复用。'],
    ['ShoppingCart','控制成本','采购页可以买入硅料或启用自动采购。点击厂房可增购设备、开双班、保养设备。增建同类型厂房能叠加产能。'],
    ['ChartCandlestick','市场与资金','华芯材料影响原料成本，其他股票影响新订单报价。注意为生产预留资金，资金不足时可以卖出持仓、转让新建厂房或在财务页贷款。'],
    ['FlaskConical','研发与目标','在空地建设研发中心，研究制程解锁更先进的芯片。按左上方奖杯查看目标和领取奖金。全部达成后可自由经营。'],
    ['MapIcon','视角与时间','拖动平移，滚轮或双指缩放，按住右键拖动旋转。空格暂停，数字 1、2、4 调速，N 推进一天，Esc 返回。打开面板时暂停计时。']
  ]
  return items.map(([ico,title,txt])=>'<div class="lineItem guide"><i class="tile">'+ic(ico)+'</i><div><b>'+title+'</b><p>'+txt+'</p></div></div>').join('')+endRow(act('close','返回园区'))
}
function options(s,v){
  return card(row('显示建筑名称',btn('labels','<i></i>','toggle '+(v.labels?'yes':''),'role="switch" aria-checked="'+v.labels+'" aria-label="显示建筑名称"'))+row('推进游戏时间',act('step','结算一天',false,'subtle')),'infoRows')+
    section('本地存档')+
    card('<p>每次操作和每日结算后，自动保存至当前浏览器。更换浏览器或移动离线文件前，请先导出存档。</p><div class="actions">'+act('save',ic('Save',16)+'保存',false,'subtle')+act('export',ic('Download',16)+'导出',false,'outline')+act('import',ic('Upload',16)+'导入',false,'outline')+'</div>')+
    endRow(act('help','游戏指南'),act('reset','重新开局',false,'danger'))
}
function workshop(s,v){
  const i=v.i,l=s.lots[i],o=nextBatch(s)
  const queue=s.orders.filter(a=>a.fab<a.qty)
  return '<div class="shop"><div id="floor">正在打开车间…</div><div class="shopInfo">'+
    row('<b>'+plotName(i)+'</b>',badge(floorStatus(s,i),floorStatus(s,i)==='生产中'?'up':'warnTxt'))+
    section('车间班次')+segment('shift:'+i,shifts,l.shift)+
    card(row('本厂日产能',capacity(s,l)+' 批')+row('设备状态',l.hp+'%')+row('硅片库存',s.wafer+' 批')+row('当前良率',o?Math.round(quality(s,o)*100)+'%':'—'),'infoRows')+
    endRow(act('step','结算一天'),act('factory:'+i,'管理设备',false,'outline'))+
    '</div></div>'+btn('line:'+i,ic('Waypoints',22)+'<span><b>工段管理 · 8 道工序</b><small>清洗氧化至晶圆电测</small></span><em>进入工段 '+arrow+'</em>','rdLink')+section('晶圆制造队列','按顺序分配全园区产能')+
    (queue.map(a=>'<div class="lineItem batch">'+contractHead(a)+'<div><small>合格裸片</small><b>'+a.fab+' / '+a.qty+' 批</b>'+prog(pct(a.fab,a.qty),goods[a.g][5])+'</div>'+
    '<small>'+(a.paused?'已暂停':a.design<goods[a.g][3]?'等待设计':o===a?'首批加工':'排队中')+'</small>'+act('first:'+a.id,'优先加工',a.paused||s.orders[0].id===a.id,'subtle')+'</div>').join('')||empty('当前没有待加工批次。'))+
    hint('拖动车间可旋转视角。点击「结算一天」会同时推进园区生产、交付和行情。','ScanLine')
}
const pages={
  line:['Waypoints','工段管理',lineView],
  abandonCheck:['TriangleAlert','终止工艺研发',()=>'<p>终止后将释放研发中心和中试产能，已支付的费用和样品不返还。</p>'+endRow(act('abandon','终止项目',false,'danger'),act('back','继续研发',false,'outline'))],
  workshop:['ScanLine','晶圆厂 · 洁净车间',workshop],
  orders:['ClipboardList','订单市场',orders],queue:['ListOrdered','生产队列',orders],archive:['PackageCheck','交付记录',orders],
  offer:['ClipboardList','制定生产计划',jobDetails],detail:['SlidersHorizontal','订单调度',jobDetails],
  production:['Factory','生产管理',production],factory:['Factory','厂房管理',factory],gear:['ShoppingCart','设备采购',production],
  purchase:['ShoppingCart','采购中心',purchase],sites:['Hammer','园区建设',building],site:['Hammer','选择建筑',building],confirm:['Hammer','确认建设',building],
  stocks:['ChartCandlestick','股票市场',stocks],research:['FlaskConical','技术研发',lab],finance:['ChartColumn','财务中心',finance],report:['ChartColumn','财务中心',finance],
  goals:['Trophy','经营目标',milestones],news:['Bell','经营动态',s=>s.news.map(a=>'<div class="lineItem event"><small>'+date(a.day)+'</small><span>'+a.msg+'</span></div>').join('')],
  settings:['Settings','游戏设置',options],help:['BookOpen','游戏指南',guide],
  sell:['Building2','转让厂房',(s,v)=>'<p>将'+plotName(v.i)+'的'+nameOf(s,v.i)+'连同已购设备一并转让，收回原价的 60%，共 '+money(salvage(s.lots[v.i]))+'。转让后产能立即减少。</p>'+endRow(act('sellLot:'+v.i,'确认转让',false,'danger'),act('factory:'+v.i,'取消',false,'outline'))],
  reset:['RotateCcw','重新开局',()=>'<p>当前进度将被初始存档覆盖。如需保留，请先导出存档。</p>'+endRow(act('restart','确认重新开局',false,'danger'),act('settings','取消',false,'outline'))],
  restore:['Upload','导入存档',(s,v)=>'<p>将以第 '+v.incoming.day+' 天的存档替换当前进度。</p>'+endRow(act('restoreNow','确认导入'),act('settings','取消',false,'outline'))]
}
export function modal(s,v,images){
  const key=v.page
  if(!key)return ''
  const [icon,title,draw]=pages[key]
  const narrow=['abandonCheck','settings','confirm','sell','reset','restore'].includes(key)
  const wide=['workshop','orders','queue','archive','gear','production','stocks','finance','report'].includes(key)
  return '<div class="veil"><section class="dialog '+(key==='line'?'process':wide?'wide':narrow?'narrow':'')+'" role="dialog" aria-modal="true" aria-labelledby="title"><div class="dialogHead">'+
    (v.back.length?ib('back','ChevronLeft','返回'):ic(icon,23))+'<h2 id="title">'+(key==='factory'?nameOf(s,v.i):title)+'</h2><span class="cashinfo">'+ic('Wallet',16)+' '+money(s.cash,2)+'</span>'+ib('close','X','关闭',22)+'</div><div class="content">'+draw(s,v,images)+'</div><footer>'+ic('Pause',12)+' 时间暂停中　·　'+date(s.day)+'<span>临港科技园</span></footer></section></div>'
}

// Process supervision, local machine configuration and qualified process routes.
function favourite(s){
  const d=projectStage(s.project)
  const index=d?s.project.lot??s.lots.findIndex(l=>l?.type===d.type):4
  return 'line:'+index+':'+(d?.j??2)+':tech'
}
function rdOverview(s){
  const p=s.project,d=projectStage(p)
  const status=p?.status==='ready'?'开发完成 · 待中试':p?.status==='pilot'?'中试验证 '+p.runs+' / '+researchRuns:p?.key?'工艺开发 '+p.p+' / '+researchWork(d,p.route):''
  const known=Object.values(s.qualified).reduce((n,a)=>n+a.length,0)
  return btn(favourite(s),ic('Microscope',24)+'<span><b>'+(d?d.name+' · '+d.recipes[p.route]:'工艺研发与中试')+'</b><small>'+(d?status:'23 道工序 · 46 条技术路线 · 已验证 '+known+' 项')+'</small></span><em>进入工段 '+arrow+'</em>','rdLink')
}
function stationTag(s,l,d){
  const c=l.cells[d.j],cap=cellCapacity(s,l,d.j)
  const unit=works[l.type].unit
  const overnight=stageWip(s,l.type,d.j)
  return {c,cap,unit,overnight,held:pilotReservation(s,l,d.j)}
}
function stationBoard(s,v,l,d){
  const {c,cap,unit,overnight,held}=stationTag(s,l,d)
  const config=settings(l,d.j)
  const metric=l.type==='fab'?'缺陷损失':'返工率'
  const tail=l.type==='fab'?'各工段缺陷损失累计到电测时结算。':'返工占用机时并增加加工成本。'
  const shiftChoices=['跟厂','停机','常规','双班'].map((a,idx)=>btn('cellShift:'+(idx-1),a,idx-1===c.shift?'active':'')).join('')
  const energy=(config.cost-1)*100
  return '<div class="machineOps">'+
    '<div class="opBlock"><b>独立班次</b><span>全厂 · '+shifts[l.shift]+'</span><div class="segment">'+shiftChoices+'</div></div>'+
    '<div class="opBlock"><b>加工节拍</b><span>成本变动 '+signed(energy,0)+'%</span>'+segment('pace',modes,c.pace)+'</div></div>'+
    '<div class="smallNote">'+ic('Activity',15)+'<span>'+(!l.shift?'整厂处于停机状态，先在厂房管理恢复班次。':held?'今天有 '+held+' 点机时预留给中试，量产可用 '+(cap-held)+' 点。':metric+' '+n(config.loss/100,2)+'%　'+tail+'冲刺会加快磨损。')+'</span></div>'+
    '<div class="opButtons">'+
      act('service',ic('Wrench',16)+(c.hp===100?'状态完好':'机台保养 · '+money(hpCost(c))),c.hp===100||hpCost(c)>s.cash,'outline')+
      act('machine',ic('Plus',16)+(c.gear===3?'机位已满':'增购机台 · '+money(d.price)),c.gear===3||s.cash<d.price,'subtle')+
      act('lineTab:tech',ic('FlaskConical',16)+'工艺研发')+'</div>'+
    '<div class="caption">'+(c.gear===3?'已安装全部 3 台增购设备。':'每台仅增加本工段 3 '+unit+'基础日产能。')+' 机台状态低于 25% 时产能降低 45%。</div>'
}
function routePanel(s,v,l,d){
  const p=s.project,c=l.cells[d.j],lab=s.lots.findIndex(a=>a?.type==='research')
  const route=v.path||1,matching=p?.key===d.key&&p.route===route,unlocked=s.qualified[d.key]||[]
  const planned=settings(l,d.j,route),base=settings(l,d.j,0)
  const a=researchFee(d,route),b=researchWork(d,route),points=total(s,'research')
  const need=sampleCost(d),inv=l.type==='silicon'?s.raw:s.wafer
  const cards=[1,2].map(r=>btn('path:'+r,
    '<span><small>'+routes[r]+'</small><b>'+d.recipes[r]+'</b></span>'+
    (c.recipe===r?badge('量产','up'):unlocked.includes(r)?badge('已验证','aqua'):p?.key===d.key&&p.route===r?badge('在研','warnTxt'):ic('ChevronRight',17)),r===route?'route active':'route')).join('')
  const stages=['开发','中试','部署'].map((txt,k)=>{
    const current=unlocked.includes(route)?2:matching&&p.status!=='study'?1:0
    return '<span class="'+(k===current?'aqua':k<current?'up':'')+'">'+(k<current?ic('CircleCheck',15):'0'+(k+1))+' '+txt+'</span>'
  }).join(arrow)
  let message='',control='',meter=''
  if(unlocked.includes(route)){
    message=c.recipe===route?'本厂正在使用此工艺。其他同类厂房也可以独立部署。':'中试通过，可以在此工段启用。工艺切换只影响后续作业。'
    control=act('deploy:'+route,c.recipe===route?'已部署':'部署量产',c.recipe===route)
  }else if(matching){
    if(p.status==='study'){
      meter=prog(pct(p.p,b))
      message='开发进度 '+p.p+' / '+b+' 点 · '+(points?'还需 '+Math.ceil((b-p.p)/points)+' 天':'研发中心未运行')
      control=points?act('step','结算一天'):lab<0?act('place:research','建设研发中心'):act('factory:'+lab,'恢复研发')
    }else if(p.status==='ready'){
      message='中试费 48 万'+(need?'，消耗 '+need+(l.type==='silicon'?' 份硅料':' 批硅片'):'')+'。共需 6 点机时，每天最多占用本工段一半产能（上取整，最多 3 点）。'
      control=!points?(lab<0?act('place:research','建设研发中心'):act('factory:'+lab,'恢复研发')):inv<need?act('purchase','采购样品'):act('pilot:'+route,'启动中试',s.cash<48||!cellCapacity(s,l,d.j))
    }else{
      const running=pilotReservation(s,s.lots[p.lot],d.j)
      meter=prog(pct(p.runs,researchRuns))
      message=plotName(p.lot)+' · 中试 '+p.runs+' / '+researchRuns+' 点 · '+(running?'今天预留 '+running+' 点机时':'请启用研发中心与试验机台')
      control=running?act('step','结算一天'):!points?(lab<0?act('place:research','建设研发中心'):act('factory:'+lab,'恢复研发')):act('line:'+p.lot+':'+d.j,'恢复机台')
    }
  }else{
    message='开发 '+money(a)+' · '+b+' 点'+(points?' · 约 '+Math.ceil(b/points)+' 天':' · 需研发中心')+'。中试通过后可部署到同类工段。'
    control=lab<0?act('place:research','建设研发中心'):!points?act('factory:'+lab,'恢复研发'):p?.key?act(favourite(s),'查看在研项目'):p?act('research','研发占用中',false,'outline'):act('develop:'+route,'立项 · '+money(a),s.cash<a)
  }
  return '<div class="routes">'+cards+'</div><div class="compare">'+
    '<span>标准 → 新工艺</span><b>日产能 '+cellCapacity(s,l,d.j,0)+' → '+cellCapacity(s,l,d.j,route)+'</b>'+
    '<b>'+(l.type==='fab'?'损失':'返工')+' '+n(base.loss/100,2)+' → '+n(planned.loss/100,2)+'%</b><b>成本 '+signed((planned.cost/base.cost-1)*100,0)+'%</b></div>'+
    '<div class="pathway"><div class="pathSteps">'+stages+'</div><p>'+message+'</p>'+meter+
    '<div class="pathActions">'+(matching?btn('abandonCheck:'+route,'终止项目','link down'):c.recipe!==0?btn('deploy:0','恢复标准工艺','link'):btn('research','研发中心 '+arrow,'link'))+control+'</div></div>'
}
function tracePanel(s,l,d){
  const j=d.j,c=l.cells[j],unit=works[l.type].unit,events=c.history
  const peak=Math.max(1,...events.map(h=>h.cap))
  const bars=Array.from({length:7},(_,k)=>{
    const h=events[events.length-7+k]
    return '<div class="sample"><small>'+(h?h.used+' / '+h.cap:'—')+'</small><div><i style="height:'+(h?100*h.cap/peak:0)+'%"></i><b style="height:'+(h?100*h.used/peak:0)+'%"></b></div><small>'+(h?date(h.day,true):'—')+'</small></div>'
  }).join('')
  const orders=l.type==='silicon'?[s.siliconFlow]:s.orders
  const tasks=orders.map(o=>{
    const job=c.jobs.find(a=>a.id===(o.id||0))
    const wait=queued(o,l.type,j)
    const caption=o.id?'#'+o.id+' '+goods[o.g][0]:'共享硅料'
    return '<div class="jobTrace"><span>'+caption+(o.paused?' · 已停':'')+'</span><span>昨日 '+(job?.n||0)+' '+unit+'</span><span>待工 '+wait+' '+unit+'</span>'+(o.id?btn('detail:'+o.id,'调度 '+arrow,'link'):'')+'</div>'
  }).join('')
  return section('近七日负荷','已用机时 / 可用机时')+'<div class="historyBars">'+bars+'</div>'+
    section('批次追踪','本机台昨日费用 '+money(c.fee,2))+
    (tasks||'<p>没有待加工的批次。</p>')+'<div class="caption">待工量为工段间在制品，包含暂停订单。进入调度可将订单置顶、暂停或限制每日投片。</div>'
}
function lineView(s,v){
  const i=v.i,l=s.lots[i],type=l.type,defs=lines[type],d=defs[v.j],unit=works[type].unit
  const {c,cap,overnight,held}=stationTag(s,l,d)
  const totals=groupCaps(s,type)
  const available=totals.map((q,j)=>q-s.lots.reduce((n,f)=>n+(f?.type===type?pilotReservation(s,f,j):0),0))
  const bottleneck=available.indexOf(Math.min(...available))
  const config=settings(l,d.j),loss=config.loss/100
  const plants=Object.keys(lines).map(t=>s.lots.map((f,index)=>{
    if(f?.type!==t)return ''
    const repeat=s.lots.filter(a=>a?.type===t).length>1
    return btn('line:'+index,works[t].short+(repeat?' '+(index+1):''),i===index?'active':'')
  }).join('')).join('')
  const rows=defs.map((a,j)=>{
    const {cap:prod,c:cell,overnight:waiting,held:pilot}=stationTag(s,l,a)
    const alert=!prod||cell.hp<25
    const state=!prod?'停机':cell.hp<25?'保养':pilot?'中试':j===bottleneck?'瓶颈':waiting?'待工 '+waiting:''
    return btn('station:'+j,'<em>'+('0'+(j+1)).slice(-2)+'</em><i data-thumbnail="'+a.model+'"></i><span><b>'+a.name+'</b><small>'+prod+' '+unit+' / 日'+(waiting&&j===bottleneck?' · 积压 '+waiting:'')+'</small></span>'+(state?'<strong class="'+(alert?'down':pilot?'aqua':j===bottleneck?'warnTxt':'')+'">'+state+'</strong>':'')+arrow,'station'+(j===v.j?' active':''))
  }).join('')
  const sub=v.tab||'ops'
  const head='<div class="lineTop"><div class="plantTabs">'+plants+'</div>'+act('step',ic('StepForward',16)+'结算一天')+'</div>'
  const lineSummary='<div class="constraint">'+ic('Gauge',18)+'<span>全线瓶颈</span>'+btn('station:'+bottleneck,defs[bottleneck].name+' · '+available[bottleneck]+' '+unit+'/日','link warnTxt')+'<span>在制 '+defs.reduce((n,a)=>n+stageWip(s,type,a.j),0)+' '+unit+'</span>'+btn('factory:'+i,'厂房管理 '+arrow,'link')+'</div>'
  const hero='<div class="toolHero"><div id="machineView" data-model="'+d.model+'">正在载入…</div><div><small>'+plotName(i)+'　/　工序 '+('0'+(d.j+1)).slice(-2)+'</small><h3>'+d.name+'</h3><b>'+d.machine+' × '+(1+c.gear)+'</b><p>'+d.detail+'</p>'+badge(d.recipes[c.recipe],'aqua')+'</div></div>'
  const statsBar=stats([['量产能力',Math.max(0,cap-held)+' '+unit+'/日','aqua'],['昨日加工',c.out+' '+unit],['段前待工',overnight+' '+unit,overnight?'warnTxt':''],['机台状态',c.hp+'%',c.hp<25?'down':'up'],[type==='fab'?'单段良率':'单段返工率',n(type==='fab'?100-loss:loss,2)+'%']])
  const details=sub==='tech'?routePanel(s,v,l,d):sub==='trace'?tracePanel(s,l,d):stationBoard(s,v,l,d)
  return head+lineSummary+'<div class="lineBody"><div class="stationList">'+rows+'</div><div class="stationDetail">'+hero+statsBar+
    fields([['lineTab:ops','设备调度'],['lineTab:tech','工艺研发'],['lineTab:trace','批次记录']],'lineTab:'+sub,sub==='ops'?'增购机位 '+c.gear+' / 3':'')+
    details+'</div></div>'
}
