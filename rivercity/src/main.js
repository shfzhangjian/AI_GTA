import {world} from './world.js'
import {plan,size,river} from './map.js'
import {road,autoAngle} from './layout.js'
import {create,catalog,stats,policies,price,check,build,tick,choose,goals} from './sim.js'
import {save,load,download,importSave} from './saves.js'
import {ChartNoAxesCombined,Landmark,UsersRound,Wallet,Coins,Smile,TriangleAlert,CalendarDays,
  CircleHelp,Settings2,Play,Pause,FastForward,ChevronRight,Trophy,Flag,MapPin,Layers,
  TrendingUp,TrendingDown,Plus,Minus,Focus,Sun,Moon,Volume2,VolumeX,X,Check,Clock3,
  Trees,Cloudy,Bell,RotateCw,Save,FolderOpen,FileDown,FileUp,ArrowUpFromLine,
  Pickaxe,Undo2,House,Building2,Factory,ShieldCheck,Bus,GraduationCap,HeartPulse,
  Zap,Droplets,Recycle,Route,MousePointer2,PanelRightOpen,ChartPie,MessagesSquare,
  TrafficCone,Info,Map,ArrowUpRight,Move,ScrollText,Maximize2,Minimize2,HandCoins} from 'lucide'

const $=q=>document.querySelector(q)
const num=v=>Number(v).toLocaleString('zh-CN'),sign=n=>(n>0?'+':'')+num(n)
const date=s=>(2030+Math.floor(s.month/12))+' 年 '+String(s.month%12+1).padStart(2,'0')+' 月'
const icon=(nodes,sz=19)=>`<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${nodes.map(([tag,p])=>`<${tag} ${Object.entries(p).map(([k,v])=>k+'="'+v+'"').join(' ')}/>`).join('')}</svg>`
const button=(act,txt,style='',title='',disabled=false)=>`<button data-a="${act}" class="${style}" ${title?'aria-label="'+title+'" title="'+title+'"':''} ${disabled?'disabled':''}>${txt}</button>`
const ib=(act,ico,label,clazz='')=>button(act,icon(ico,20),'square '+clazz,label)
const bar=(v,color='var(--a)')=>`<div class="meter"><i style="width:${Math.min(100,Math.max(0,v))}%;background:${color}"></i></div>`
const mark=`<svg viewBox="0 0 48 48" width="45" height="45"><path d="M4 31V14l9-4v17l3 1V7l10-5v28l3-1V13l9-4v17l5-1v6c-17-1-15 11-39 0" fill="currentColor"/><path d="M4 35q12 6 22 3t18-3v4q-7-1-16 3T4 39z" fill="#e1fbfa"/><path fill="#0c5f63" d="M21 6v24l5 1V2zM34 11v16l4-1V9z"/></svg>`
const cats=[
 ['交通','rd5',['road','bridge','bus']],['住宅','flat',['villa','flat','high']],
 ['商业','office',['shop','mall','office','hotel','landmark']],['产业','factory',['factory','tech']],
 ['市政','hall',['school','hospital','fire','police']],['公用','power',['power','solar','water','recycle']],
 ['休闲','park',['park','stadium']]
]
const modes={normal:'滨江新城',empty:'从零起步',sandbox:'自由规划'}
const layers={land:'地价',traffic:'拥堵',pollution:'污染',service:'公共服务',safety:'安全',connected:'路网接入'}
const meterList=[['电力','power',Zap],['供水','water',Droplets],['垃圾处理','waste',Recycle]]
const panelTitles={info:['城市概况',ChartPie],finance:['财政与政策',Landmark],goals:['规划目标',Trophy],events:['市民热线',MessagesSquare],inspect:['地块档案',MapPin],settings:['游戏与存档',Settings2],help:['市长手册',CircleHelp],new:['开始新城市',Map],layers:['规划图层',Layers]}
const dim=(t)=>`<span class="sub">${t}</span>`
const row=(a,b,c='')=>`<div class="row"><span>${a}</span><b class="${c}">${b}</b></div>`
const tip=(text)=>`<p class="muted">${text}</p>`
const title=(text)=>`<h3>${text}</h3>`
const good=n=>n>=0?'pos':'neg'
const at=i=>String(i%size+1).padStart(2,'0')+' · '+String(Math.floor(i/size)+1).padStart(2,'0')
function effect(c,level=1){
 let parts=[]
 for(const [id,key] of [['homes','居住'],['jobs','岗位'],['power','电力'],['water','供水'],['waste','垃圾处理']]){
    if(c[id])parts.push(key+' '+sign(Math.round(c[id]*(1+(level-1)*(c[id]>0?.5:.3)))))
 }
 return parts.join('　')
}
function spark(history,key){
 const a=history.map(h=>h[key])
 if(a.length<2)return tip('月度结算后开始绘制趋势。')
 const mx=Math.max(...a),mn=Math.min(...a)
 const coords=a.map((v,i)=>`${i*310/(a.length-1)},${54-46*(v-mn)/Math.max(1,mx-mn)}`).join(' ')
 return `<svg viewBox="0 0 310 64" class="spark"><path d="M0 60 L${coords} L310 60 Z" fill="#5bd8c722"/><polyline points="${coords}" fill="none" stroke="#63e8cc" stroke-width="2.2"/></svg>`+row('最低 '+num(mn),'最高 '+num(mx))
}
let audioOn=true,ctx
function sound(kind=0){
 if(!audioOn||!window.AudioContext)return
 try{
   ctx??=new AudioContext()
   if(ctx.state==='suspended')ctx.resume()
   const tones=[[640],[389,523,783],[498,627,747,996],[287,215],[523,698,880]][kind]
   tones.forEach((hz,i)=>{
    const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.074
    o.type=kind===3?'triangle':'sine'
    o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*1.03,t+.055)
    g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(kind?.056:.035,t+.009)
    g.gain.exponentialRampToValueAtTime(.0001,t+(kind?.33:.11))
    o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.38)
   })
 }catch{}
}
async function main(){
 const w=await world($('#city')),pics=w.icons
 let state=load()||create(plan(),size),a=stats(state),speed=1,progress=0
 let panel=state.event?'events':'',cat=-1,tool='',rot=0,inspect=-1,hover=-1,anchor=-1,layer='',night=false,high=true
 let timer,undo=[],hidden=false,pausedHint=false
 const boot=()=>{w.rebuild(state.tiles,stats(state).connected);w.home(state.mode)}
 const blocked=()=>!!state.event||['new','settings','help'].includes(panel)
 const img=(id)=>`<img alt="" draggable="false" src="${pics[id]}">`
 const auto=()=>{
    const err=save(state)
    if(err&&!pausedHint){pausedHint=true;toast(err+'，可在设置中导出存档',true)}
 }
 function toast(str,warn=false){
    const el=$('#toast')
    el.textContent=str;el.className=warn?'on warn':'on';clearTimeout(timer)
    timer=setTimeout(()=>el.className='',3000)
 }
 $('#ui').innerHTML=`<div id="top"></div><div id="mission"></div><div id="rail"></div>
 <div id="nav"></div><div id="dock"></div><div id="demands"></div><div id="status"></div>
 <div id="drawer" class="glass"></div><div id="shelf"></div><div id="hint"></div><div id="notice"></div>
 <div id="tip"></div><div id="toast"></div><input id="import" hidden type="file" accept=".json,application/json">`
 const drawer=$('#drawer')
 function top(){
   const badges=[['finance',Wallet,'市政资金',num(state.money)+' <small>万</small>','gold'],['finance',a.net>=0?TrendingUp:TrendingDown,'每月收支',sign(a.net)+' <small>万</small>',good(a.net)],['info',UsersRound,'常住人口',num(state.pop),'blue'],['info',Smile,'满意度',a.happy+'<small> %</small>','pos']]
   $('#top').innerHTML=`<div class="glass brand">${button('info',mark+'<span><b>澜江市</b><small>'+modes[state.mode]+'</small></span>','','城市概况')}</div>
     <div class="glass figures">${badges.map(([action,ic,n,v,c])=>button(action,`<i class="${c}">${icon(ic,21)}</i><span><small>${n}</small><b class="${n==='每月收支'?c:''}">${v}</b></span>`,'stat',n)).join('')}</div>
     <div class="glass clock">${button('advance',icon(CalendarDays,18)+'<span>'+date(state)+'</span>','date','结算一个月（N）')}
     <div class="speeds">${[0,1,2,4].map((v,i)=>button('speed:'+v,i<2?icon([Pause,Play][i],16):v+'×',(blocked()?0:speed)===v?'active':'',v?v+' 倍速':'暂停')).join('')}</div>
     <i id="timeline"></i></div>`
 }
 function nav(){
   $('#rail').innerHTML=`<div class="glass strip">${[['info',ChartNoAxesCombined,'概况'],['finance',Landmark,'财政'],['events',Bell,'事件'],['layers',Layers,'图层']].map(([id,ic,t])=>button(id,icon(ic,21)+t,(panel===id?'sel ':'')+(id==='events'&&state.event?'pending':''),panelTitles[id][0])).join('')}</div>`
   $('#nav').innerHTML=`<div class="glass strip">${ib('settings',Settings2,'设置与存档')}${ib('help',CircleHelp,'操作帮助（H）')}${ib('night',night?Sun:Moon,night?'切换日景':'切换夜景')}${ib('audio',audioOn?Volume2:VolumeX,audioOn?'关闭音效':'开启音效')}${ib('photo',Maximize2,'隐藏界面（P）')}</div>`
   $('#status').innerHTML=`<div class="glass strip">${ib('in',Plus,'放大')}${ib('out',Minus,'缩小')}${ib('home',Focus,'初始视角（Home）')}</div><button data-a="north" aria-label="指北" title="朝向正北" id="compass" class="glass"><div id="needle"><strong>N</strong><i></i><em></em></div></button>`
 }
 function mission(){
   const list=goals(state,a),g=list.find(item=>!item.done)
   $('#mission').innerHTML=button('goals',`<span class="line"><i class="gold">${icon(Trophy,18)}</i>${g?g.title:'荣誉市长'} ${dim(state.awarded.length+' / '+list.length)}${icon(ChevronRight,15)}</span>
    <small>${g?g.desc:'已完成全部规划目标'}</small>${bar(g?g.progress*100:100,'#ffd179')}`,'glass goal','规划目标')
   $('#demands').innerHTML=button('info',`<div class="line">${icon(ChartNoAxesCombined,16)} 建设需求</div>${[['住宅',a.demand.res,'#78e4aa'],['商业',a.demand.com,'#74c0ff'],['产业',a.demand.ind,'#ffc66b']].map(([n,v,c])=>`<div class="line dm">${n}${bar(v,c)}<b>${v}</b></div>`).join('')}`,'glass','城市需求')
   const issues=meterList.filter(([,k])=>a[k]<a[k+'Use']).map(([t])=>t+'不足')
   if(a.offline)issues.push(a.offline+' 处未通路')
   $('#notice').innerHTML=state.event&&panel!=='events'?button('events',icon(Bell)+' 待处理 · '+state.event.title,'notice glass'):issues.length&&panel===''?button('info',icon(TriangleAlert)+issues.join(' / '),'notice glass'):''
 }
 function toolbar(){
   $('#dock').innerHTML=`<div class="glass dock">${cats.map(([name,pic],j)=>button('cat:'+j,img(pic)+'<span>'+name+'</span>',cat===j?'sel':'',name)).join('')}<i class="sep"></i>${[['upgrade',ArrowUpFromLine,'升级'],['remove',Pickaxe,'拆除']].map(([id,ic,n])=>button('tool:'+id,icon(ic,25)+n,'util '+(tool===id?'sel':''),n)).join('')}</div>`
   $('#shelf').innerHTML=cat<0?'':`<div class="glass shelf">${cats[cat][2].map(id=>button('tool:'+id,img(id)+`<b>${catalog[id].name}</b><small>${num(price(state,-1,id))} 万</small>`,tool===id?'sel':'',catalog[id].name)).join('')}${ib('cancel',X,'退出建造')}</div>`
   let msg=''
   if(tool){
     const act=tool==='upgrade'?'点击建筑升级':tool==='remove'?'点击地块拆除':catalog[tool].name+' · '+num(price(state,-1,tool))+' 万'
     msg=`<b>${act}</b>${['road','bridge'].includes(tool)?'Shift＋点击连铺道路和桥梁':catalog[tool]?'R 转向　点击建造':'当月可撤销'}${ib('undo',Undo2,'撤销（Ctrl + Z）')}${ib('cancel',X,'取消建造')}`
   }else if(layer)msg=`<b>${layers[layer]}</b><span class="scale ${['traffic','pollution'].includes(layer)?'reverse':''}"></span>${layer==='connected'?'断开 → 接入':'低 → 高'}${ib('clearLayer',X,'关闭图层')}`
   $('#hint').className=cat<0?'':'up'
   $('#hint').innerHTML=msg?`<div class="glass">${msg}</div>`:''
   w.grid(!hidden&&!!tool)
 }
 function coverage(){
   if(!layer||hidden){w.overlay(null);return}
   const colors=a.local.map((v,i)=>{
      const value=layer==='connected'?Number(a.connected[i]):v[layer]/100
      const k=Math.floor(Math.min(.999,Math.max(0,value))*6)
      return ['#e94946','#ff7b3c','#ffc341','#cee44b','#68e889','#12f5cb'][['traffic','pollution'].includes(layer)?5-k:k]
   })
   w.overlay(colors)
 }
 function infoPage(){
   const statbar=(n,v,col)=>row(n,v+'%')+bar(v,col)
   return row('居住人口 / 住宅容量',num(state.pop)+' / '+num(a.homes))+row('就业人数 / 工作岗位',num(a.employed)+' / '+num(a.jobs))+
    row('未接入建筑',a.offline+' 处',a.offline?'neg':'pos')+title('市政负荷　用量 / 容量')+meterList.map(([t,k,ic])=>{
      const use=a[k+'Use'],cap=a[k]
      return row(icon(ic,15)+' '+t,num(use)+' / '+num(cap),use>cap?'neg':'')+bar(use*100/(cap||1),use>cap?'#ff927d':use>cap*.85?'#ffcb68':'#5ad7c2')
    }).join('')+title('市民生活')+[['就业率',a.employment],['医疗',a.health],['教育',a.education],['安全',a.safety],['拥堵',a.traffic,'#ffbe63'],['污染',a.pollution,'#fa9479']].map(x=>statbar(...x)).join('')+title('人口趋势')+spark(state.history,'pop')+button('layers',icon(Layers)+' 查看规划图层','wide')
 }
 function financePage(){
   return row('每月结余',sign(a.net)+' 万',good(a.net))+row('税收',num(a.taxIncome)+' 万')+row('上级补助',num(a.grant)+' 万')+row('设施运维','−'+num(a.upkeep)+' 万')+row('政策支出','−'+num(a.policyCost)+' 万')+(a.debtCost?row('债务偿付','−'+num(a.debtCost)+' 万'):'')+
    `<div class="row tax"><b>综合税率</b>${ib('tax:-1',Minus,'降低税率')}<strong>${state.tax}%</strong>${ib('tax:1',Plus,'提高税率')}</div>`+
    tip('提高税率会增加收入，也会降低满意度和迁入意愿。')+title('城市政策 · 每月费用')+
    Object.entries(policies).map(([id,p])=>button('policy:'+id,`<div><b>${p.name}　${dim(p.cost+' 万')}</b><small>${p.desc}</small></div><i class="switch ${state.policies[id]?'yes':''}"></i>`,'policy')).join('')+title('每月结余趋势')+spark(state.history,'net')
 }
 function goalPage(){
    return tip('每月结算时发放奖励。完成全部目标可获得荣誉市长称号，之后仍可自由建设。')+goals(state,a).map(g=>`<div class="item">${row((g.done?icon(Check,16):icon(Flag,16))+' '+g.title,g.done?'已达成':'奖励 '+num(g.reward)+' 万',g.done?'pos':'gold')}${tip(g.desc)}${bar(100*g.progress)}</div>`).join('')
 }
 function eventPage(){
    const e=state.event
    return (e?`<div class="evhead">${row(icon(Bell,17)+' 等待决策','时间暂停','gold')}<h2>${e.title}</h2><p>${e.desc}</p>${e.index!=null?button('locate',icon(MapPin,16)+' 定位现场 · '+at(e.index),'link'):''}</div>`+
    e.options.map((o,j)=>button('choice:'+j,`<b>${o.title}</b><small>${o.desc}</small>${o.disabled?dim(o.disabled):''}`,'option','',!!o.disabled)).join(''):tip('暂无待处理事件。城市发展期间，市民与各部门会定期提出议案。'))+
    (state.effects.length?title('持续影响')+state.effects.map(o=>row(o.name,'余 '+o.months+' 个月','gold')+tip(o.desc)).join(''):'')+title('市政记录')+
    state.log.map(m=>`<p class="log">${m}</p>`).join('')
 }
 function inspectPage(){
   if(inspect<0)return ''
   const i=inspect,t=state.tiles[i],local=a.local[i],c=t?catalog[t.id]:null
   return (c?`<div class="profile">${img(t.id)}<div><h2>${c.name}</h2>${dim('等级 '+t.level+'　地块 '+at(i))}</div></div>`+tip(c.desc)+tip(effect(c,t.level))+row('每月维护',num(c.upkeep*(1+.3*(t.level-1)))+' 万'):
      title((river(Math.floor(i/size))?'澜江水域':'空置土地')+' · '+at(i)))+
      row('路网接入',a.connected[i]?'已接入':'未接入',a.connected[i]?'pos':'neg')+
      Object.entries(layers).filter(([k])=>k!=='connected').map(([k,n])=>row(n,local[k]+' / 100')).join('')+
      (t?((!check(state,i,'upgrade')||t.level<3&&!road(t)&&t.id!=='hall'?button('improve',icon(ArrowUpFromLine)+' 升级 · '+price(state,i,'upgrade')+' 万','wide primary')+tip('每级增加 50% 基础容量，维护与用量增加 30%。'):'')+
       (t.id!=='hall'?button('demolish',icon(Pickaxe)+' 拆除 · '+price(state,i,'remove')+' 万','wide danger'):'')+button('focus',icon(Focus)+' 聚焦地块','wide')):
       button('cat:'+(river(Math.floor(i/size))?0:1),icon(Building2)+' 打开建造目录','wide primary'))
 }
 function settingsPage(){
   return row('当前城市',modes[state.mode])+
    tip('每次操作或月度结算后自动保存。移动游戏或换浏览器前，请导出存档。')+
    title('手动存档')+[1,2,3].map(slot=>{
      const s=load(slot)
      return `<div class="row slot"><span>${slot}　${s?date(s):'空槽位'}</span>${ib('save:'+slot,Save,'保存到槽位 '+slot)}${button('load:'+slot,icon(FolderOpen),'square','读取槽位 '+slot,!s)}</div>`
    }).join('')+`<div class="pair">${button('export',icon(FileDown)+' 导出 JSON','wide')}${button('import',icon(FileUp)+' 导入 JSON','wide')}</div>`+
    title('显示与声音')+button('quality','渲染质量　'+(high?'精细光影':'流畅优先'),'wide')+button('audio',icon(audioOn?Volume2:VolumeX)+(audioOn?' 音效已开启':' 音效已关闭'),'wide')+button('new',icon(Map)+' 新建城市','wide primary')
 }
 function newPage(){
   return tip('选择一种开局将替换自动存档。要保留本局，请先在设置中手动存档。')+
    ['在澜江两岸接管现有街区，兼顾发展和财政。','从市政厅和基础设施开始，用 11,800 万元吸引第一批居民。','从完整城区起步，建设、升级和拆除免费，保留运营与事件。'].map((txt,i)=>button('start:'+Object.keys(modes)[i],`<b>${Object.values(modes)[i]}</b><small>${txt}</small>`,'option')).join('')+button('settings','返回存档','wide')
 }
 function helpPage(){
   return title('接手澜江市')+tip('先选择底部的住宅，再选花园公寓。在道路旁的绿地上点击建造。每月结算会检查规划目标，达标后自动发放奖金。')+
   title('建设与经营')+tip('建筑必须紧邻连通市政厅的道路才能运营。建设道路后，按住 Shift 点击另一个地块可以沿直角路线连铺，越过江面会自动造桥。')+
   tip('点击建筑查看服务与污染。住宅靠近公园、学校和医院，工厂远离住宅。扩张时检查水电、垃圾处理与交通负荷。')+
   tip('财政面板可以调税和实施政策。事件出现时自动暂停，请在「事件」中选一个处置方案。')+
   title('操作')+[['平移','左键拖动 / WASD'],['旋转和俯仰','右键拖动 / Q、E'],['缩放','滚轮'],['回到全景','Home'],['调整建筑朝向','R'],['取消工具','右键 / Esc'],['当月撤销','Ctrl + Z'],['暂停或继续','空格'],['结算一个月','N'],['隐藏界面','P'],['图层 / 规划目标','L / T'],['显示手册','H']].map(x=>row(...x)).join('')
 }
 function layerPage(){
    return tip('颜色表示地块当前数值。污染和拥堵越高，颜色越偏红。点击地块查看详细数据。')+
     Object.entries(layers).map(([id,label])=>button('layer:'+id,label+(layer===id?'　✓':''),'wide '+(layer===id?'primary':''))).join('')+button('clearLayer','关闭图层','wide')
 }
 function paintPanel(keep=true){
   const y=keep?drawer.scrollTop:0
   drawer.classList.toggle('open',!!panel)
   if(!panel){drawer.innerHTML='';return}
   const [name,ic]=panelTitles[panel]
   const pages={info:infoPage,finance:financePage,goals:goalPage,inspect:inspectPage,events:eventPage,settings:settingsPage,help:helpPage,new:newPage,layers:layerPage}
   drawer.innerHTML=`<div class="phead">${icon(ic,21)}<strong>${name}</strong>${ib('close',X,'关闭面板')}</div><div class="content">${pages[panel]()}</div>`
   drawer.scrollTop=y
 }
 function refresh(keep=true){
   a=stats(state)
   top();mission();nav();toolbar();paintPanel(keep);coverage()
   $('#ui').classList.toggle('panel',!!panel)
   $('#ui').classList.toggle('build',!!tool)
   $('#tip').style.display='none'
   w.event(state.event)
   w.mark(panel==='inspect'?inspect:panel==='events'?state.event?.index??-1:-1)
 }
 function toolReset(){tool='';cat=anchor=hover=-1;rot=0}
 function show(p){toolReset();panel=p;refresh(false)}
 function cancel(){
   if(hidden){photo();return}
   if(panel)panel=''
   else if(tool||cat>=0)toolReset()
   else layer=''
   refresh(false)
 }
 function photo(){
   hidden=!hidden;$('#ui').classList.toggle('photo',hidden)
   w.mark(-1);w.grid(!hidden&&!!tool);if(hidden)w.overlay(null);else refresh()
 }
 function replace(s){
   state=s;undo=[];speed=1;progress=0;layer='';inspect=-1
   boot();show(state.event?'events':'');auto()
 }
 function advance(){
   if(state.event){show('events');return}
   if(blocked())return
   undo=[];progress=0;const count=state.awarded.length
   tick(state)
   if(state.event){
      panel='events';toolReset();sound(4)
      if(hidden)photo()
   }
   if(state.awarded.length>count){
      const g=goals(state).find(g=>g.key===state.awarded.at(-1))
      toast('达成「'+g.title+'」　奖励 '+num(g.reward)+' 万');sound(2)
   }
   refresh(!state.event);auto()
 }
 function memo(){
   undo.push(JSON.stringify(state));if(undo.length>32)undo.shift()
 }
 function back(){
   if(!undo.length)return toast('本月没有可撤销的操作')
   state=JSON.parse(undo.pop());w.rebuild(state.tiles,stats(state).connected);anchor=-1
   refresh();auto();toast('已撤销上一步')
 }
 function angle(i){return (autoAngle(state.tiles,i)+rot)%4}
 function path(i,shift){
   if(!shift||!['road','bridge'].includes(tool)||anchor<0||anchor===i)return [[i,tool]]
   const out=[]
   let x=anchor%size,z=Math.floor(anchor/size),x1=i%size,z1=Math.floor(i/size)
   while(x!==x1||z!==z1){
     if(x!==x1)x+=Math.sign(x1-x);else z+=Math.sign(z1-z)
     if(!road(state.tiles[z*size+x]))out.push([z*size+x,river(z)?'bridge':'road'])
   }
   return out
 }
 function place(i,id,shift=false){
   if(state.event)return show('events')
   const list=id===tool?path(i,shift):[[i,id]]
   if(!list.length){anchor=i;return}
   for(const [idx,key] of list){
       const err=check(state,idx,key)
       if(err){sound(3);toast(err,true);return}
   }
   const cost=list.reduce((sum,[idx,key])=>sum+price(state,idx,key),0)
   if(cost>0&&cost>state.money)return toast('资金不足，此路段需要 '+num(cost)+' 万',true)
   memo()
   for(const [idx,key] of list)build(state,idx,key,angle(idx))
   anchor=road(state.tiles[i])?i:-1
   w.rebuild(state.tiles,stats(state).connected,i);refresh();auto();sound(id==='remove'?3:1)
   const msg=list.length>1?'已连铺 '+list.length+' 格':id==='remove'?'拆除完成':id==='upgrade'?'升级完成':catalog[id].name+' 建成'
   const offline=state.tiles[i]&&!a.connected[i]
   toast(msg+(cost?'　−'+num(cost)+' 万':'　免费')+(offline?'　尚未接入路网':''),offline)
 }
 function hoverTip(x,y,str){
   const tip=$('#tip');tip.innerHTML=str;tip.style.display='block'
   tip.style.left=Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,x+17))+'px'
   tip.style.top=Math.max(8,Math.min(innerHeight-tip.offsetHeight-8,y+23))+'px'
 }
 let shift=false,lastPointer=null
 w.events.hover=(x,y)=>{
   if(hidden)return
   lastPointer=[x,y]
   if(!tool)return
   const i=w.tile(x,y,['remove','upgrade'].includes(tool));hover=i
   if(i<0){w.mark(-1);$('#tip').style.display='none';return}
   const list=path(i,shift)
   const err=list.map(([idx,id])=>check(state,idx,id)).find(Boolean)
   const cost=list.reduce((s,[idx,id])=>s+price(state,idx,id),0)
   const bad=err||(cost>0&&cost>state.money?'资金不足':'')
   w.route(list.length>1?list.map(x=>x[0]):[],!bad)
   w.mark(i,!bad,tool==='road'?'rd5':tool==='bridge'?'span':tool,angle(i))
   const t=state.tiles[i]
   hoverTip(x,y,bad?`<b class="neg">${bad}</b>`:`<b>${list.length>1?'连铺 '+list.length+' 格':(catalog[tool]||catalog[t?.id])?.name||'道路'}　${cost} 万</b>${!a.connected[i]&&!['road','bridge','remove'].includes(tool)?'<small>未连通市政厅</small>':''}`)
 }
 w.events.camera=()=>{if(lastPointer&&tool)w.events.hover(...lastPointer)}
 w.events.leave=()=>{
   lastPointer=null;$('#tip').style.display='none'
   if(tool)w.mark(-1)
 }
 w.events.cancel=cancel
 w.events.click=(x,y,shift)=>{
   if(hidden)return
   if(state.event)return show('events')
   const i=w.tile(x,y,!tool||tool==='remove'||tool==='upgrade')
   if(i<0){if(tool)toast('已超出城市规划范围',true);else cancel();return}
   if(tool){place(i,tool,shift);return}
   inspect=i;show('inspect')
 }
 function rotateBuild(){
    rot=(rot+1)%4
    if(lastPointer)w.events.hover(...lastPointer)
    toast('建筑朝向已旋转 90°')
 }
 function act(key,arg){
   if(panelTitles[key])return show(panel===key?'':key)
   const n=Number(arg)
   switch(key){
    case 'close':return show('')
    case 'cancel':return cancel()
    case 'quality':high=w.quality();break
    case 'photo':return photo()
    case 'north':return w.rotate(-w.view().yaw)
    case 'night':night=w.night();break
    case 'in':return w.zoom(.79)
    case 'out':return w.zoom(1.25)
    case 'home':return w.home(state.mode)
    case 'audio':audioOn=!audioOn;break
    case 'speed':
      if(state.event)return show('events')
      if(blocked())panel=''
      speed=n;break
    case 'advance':return advance()
    case 'cat':
      if(state.event)return show('events')
      const prev=cat;toolReset();panel='';cat=prev===n?-1:n;break
    case 'tool':
      if(state.event)return show('events')
      if(!catalog[arg])cat=-1
      panel='';anchor=-1;rot=0;tool=tool===arg?'':arg;break
    case 'locate':
      w.focus(state.event.index,400);w.mark(state.event.index);return
    case 'focus':w.focus(inspect);return
    case 'improve':return place(inspect,'upgrade')
    case 'demolish':return place(inspect,'remove')
    case 'undo':return back()
    case 'layer':layer=layer===arg?'':arg;panel='';break
    case 'clearLayer':layer='';break
    case 'choice':{
      const option=state.event.options[n]
      const reason=choose(state,n)
      if(reason)return toast(reason,true)
      toast('已执行 · '+option.title);sound(1);auto();panel='';progress=0;undo=[];break
    }
    case 'policy':
      memo();state.policies[arg]=!state.policies[arg];auto();break
    case 'tax':
      memo();state.tax=Math.min(20,Math.max(5,state.tax+n));auto();break
    case 'start':return replace(create(plan(arg),size,arg))
    case 'save':{
      if(load(n)&&!confirm('覆盖槽位 '+n+' 的已有进度？'))return
      const error=save(state,n);toast(error||'已存入槽位 '+n,!!error);break
    }
    case 'load':{
      const s=load(n);if(s&&confirm('读取槽位 '+n+' 并替换当前自动存档？'))replace(s);return
    }
    case 'export':{const e=download(state);if(e)toast(e,true);return}
    case 'import':$('#import').click();return
   }
   refresh()
 }
 $('#import').onchange=async e=>{
    if(!e.target.files[0])return
    try{
      const s=await importSave(e.target.files[0])
      if(confirm('载入 '+date(s)+' 的进度并替换自动存档？'))replace(s)
    }catch(err){toast(err.message,true)}
    e.target.value=''
 }
 $('#ui').onclick=e=>{
    const btn=e.target.closest('button[data-a]');if(!btn||btn.disabled)return
    sound();act(...btn.dataset.a.split(':'))
 }
 $('#shelf').onmouseover=e=>{
   const btn=e.target.closest('button[data-a^="tool:"]');if(!btn)return
   const c=catalog[btn.dataset.a.split(':')[1]]
   const box=btn.getBoundingClientRect()
   hoverTip(box.left-80,box.top-199,`<b>${c.name}　维护 ${c.upkeep} 万 / 月</b><small>${c.desc}</small><small class="pos">${effect(c)}</small>`)
 }
 $('#shelf').onmouseout=()=>{$('#tip').style.display='none'}
 window.addEventListener('keydown',e=>{
   const k=e.key.toLowerCase()
   if(e.ctrlKey&&k==='z'){e.preventDefault();back();return}
   if(e.ctrlKey||e.metaKey)return
   if('wasdqefg'.split('').includes(k))w.keys.add(k)
   if(e.repeat)return
   if(k==='shift'){shift=true;if(lastPointer)w.events.hover(...lastPointer)}
   if(k==='escape')cancel()
   if(k==='p')photo()
   if(k==='r'&&catalog[tool]&&!['road','bridge'].includes(tool))rotateBuild()
   if(k==='h')act('help')
   if(k==='l')act('layers')
   if(k==='t')act('goals')
   if(k==='home')w.home(state.mode)
   if(k===' '){e.preventDefault();act('speed',speed?'0':'1')}
   if(k==='n')advance()
   if(k==='+'||k==='=')w.zoom(.8)
   if(k==='-')w.zoom(1.23)
 })
 window.addEventListener('keyup',e=>{w.keys.delete(e.key.toLowerCase());if(e.key==='Shift'){shift=false;if(lastPointer)w.events.hover(...lastPointer)}})
 window.addEventListener('blur',()=>shift=false)
 boot()
 // The night link only changes the lighting. Both links share the same city.
 if(new URLSearchParams(location.search).get('view')==='night')night=w.night()
 refresh()
 $('#loading').remove()
 w.run((dt,yaw)=>{
   const moving=!blocked()&&speed>0&&!document.hidden
   if(moving){progress+=dt*speed/16;if(progress>=1)advance()}
   $('#needle').style.transform='rotate('+(-yaw)+'rad)'
   $('#timeline').style.transform='scaleX('+progress+')'
   return moving?Math.sqrt(speed):0
 })
 if(location.hash==='#test'){window.w=w;window.game=()=>({state,a,panel,cat,tool,inspect,speed})}
}
main().catch(e=>{
 console.error(e)
 $('#loading').textContent='载入失败。请使用开启图形加速的新版 Chrome 或 Edge 打开。 '+e.message
})
