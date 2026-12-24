import {dispatch} from './lanrules.js'
import {playback} from './wire.js'
import {mountTouch} from './touch.js'
import {staff,cashier,stocker,jobs,tills,labelTill,alternatives,remain} from './jobs.js'
import {queueInfo} from './queues.js'
import {tickSound,pauseSound,muted,toggleMute} from './audio.js'
import {tasks,goods,carts,people,colors,themes,makeRun,update,walkTo,focus,report,count,spent,fmtTime,left,priceAt,money} from './sim.js'
import {gameWorld,inks,viewport} from './store.js'
import {ico} from './symbols.js'
import {html,btn,panel,pic,roundBtn,keys} from './menu.js'

const binds=[
 ['KeyW','KeyS','KeyA','KeyD','KeyE','ShiftLeft','KeyQ','KeyR'],
 ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','ShiftRight','Slash','Backspace'],
 ['KeyI','KeyK','KeyJ','KeyL','KeyU','KeyO','KeyP','KeyY'],
 ['KeyT','KeyG','KeyF','KeyH','KeyV','KeyB','KeyN','KeyM']
]
const pressed=new Set()
function map(canvas,run,p){
 const ctx=canvas.getContext('2d'),w=canvas.width,k=w/24
 ctx.clearRect(0,0,w,w)
 ctx.save()
 ctx.translate(w/2,w/2);ctx.scale(k,k)
 for(const o of run.levels[p.floor]){
   ctx.fillStyle=o.s?colors[goods[o.s.id].cat]:o.type==='lift'?'#a473d4':'#006f60'
   ctx.beginPath();ctx.roundRect(o.x-o.w,o.z-o.h,o.w*2,o.h*2,.32);ctx.fill()
   if(o===p.local&&p.nav){ctx.strokeStyle='#333b2c';ctx.lineWidth=.26;ctx.stroke()}
 }
 if(p.nav&&p.navpath.length){
  ctx.beginPath();ctx.moveTo(p.x,p.z)
  for(const v of p.navpath)ctx.lineTo(v.x,v.z)
  ctx.strokeStyle=inks[p.n];ctx.lineWidth=.36;ctx.stroke()
 }
 for(const other of run.players.filter(q=>q.floor===p.floor)){
  ctx.fillStyle=inks[other.n];ctx.beginPath();ctx.arc(other.x,other.z,p===other?1:.72,0,Math.PI*2)
  ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=.31;ctx.stroke()
 }
 ctx.restore()
}
const gbtn=(p,key,text,cls='',desc='')=>btn('g:'+p.n+':'+key,text,cls,desc)
function checkoutList(run,p){
 return '<div class="desklist">'+tills(run).map((o,i)=>{
  const q=queueInfo(run,o)
  const status=q.count?q.count+' 人 · '+q.seconds+'s':'空闲'
  const detail=cashier(p)&&o.trick?' · '+(o.trick.type==='double'?'双扫':'加价'):''
  return gbtn(p,'desk:'+i,ico('Receipt',14)+labelTill(o)+' '+status+detail,cashier(p)&&i===p.counterIndex?'active':'')
 }).join('')+'</div>'
}
function rolePanel(run,p){
 const ready=remain(run,p)
 const info=(ready?'冷却 '+ready+' 秒':'可以操作')
 return `<div class="ticket"><div class="ticketTitle">${ico(cashier(p)?'Receipt':'Store',18)} ${jobs[p.job]} · ${info}</div>
 <div class="jobtext">${cashier(p)?'切换机台，在顾客结账前动手脚。':'靠近货架更改售价，或交换货架商品。'}<br>已操作 ${p.actions} 次</div></div>`
}
function staffPrompt(run,p){
 const k=keys[p.lan?0:p.n]
 const msg=p.until>run.time?'<div class="feedback">'+html(p.msg)+'</div>':''
 if(cashier(p))return `<div class="callout job-calls">${msg}<div class="flex">${gbtn(p,'use','<kbd>'+k[1]+'</kbd> 重复扫码','take')}${gbtn(p,'undo','<kbd>'+k[4]+'</kbd> 加价 ¥3','take')}</div>${gbtn(p,'desk:'+(1-p.counterIndex),ico('ArrowDownUp',16)+' 换台 · 当前 '+(p.counterIndex+1)+' 号台','way')}</div>`
 const a=p.adjust
 if(a){
  const opts=alternatives(run,p)
  const src=goods[a.o.s.id].name
  const value=a.menu?(opts[a.other]?('ABC'[Math.floor(opts[a.other].i/4)]+(opts[a.other].i%4+1)+' '+goods[opts[a.other].s.id].name):'无货架'):'¥ '+money(a.value)
  return `<div class="elevator repricer interact"><b>${ico('Tags',20)}${src}</b>${gbtn(p,'nav','<kbd>'+k[3]+'</kbd> '+(a.menu?'交换货架':'临时改价 · 12 秒')+' ⇄','sub')}
  <div class="flex bet">${gbtn(p,'prev',ico('ChevronLeft',17))}<b>${value}</b>${gbtn(p,'next',ico('ChevronRight',17))}</div>
  <div class="flex bet">${gbtn(p,'close','取消')}${gbtn(p,'use','<kbd>'+k[1]+'</kbd> 确认','active')}</div>${msg}</div>`
 }
 const f=focus(run,p)
 const task=f?.s?'调整 '+goods[f.s.id].name:f?.type==='lift'?'乘电梯':'靠近货架操作'
 return `<div class="callout">${msg}${gbtn(p,'use','<kbd>'+k[1]+'</kbd> '+task,'take')}</div>`
}
function bill(run,p){
 const a=p.audit
 return `<div class="elevator audit interact"><b>${ico('Receipt',21)} 收银小票有误</b><div>购物车 ¥${money(spent(p))} · 收银 ¥${money(spent(p)+a.extra)}</div>
 <div class="billRows">${p.bag.map((v,i)=>gbtn(p,'verify:'+i,pic(v.id)+goods[v.id].name+' <strong>¥'+money(v.paid)+'</strong> → ¥'+money(Math.round((v.paid+(a.k===i?a.extra:0))*100)/100),a.cursor===i?'active':'')).join('')}</div>
 <small>${a.delay>run.time?'这行没问题，请再核对':'点选错行纠正 <kbd>'+keys[p.lan?0:p.n][1]+'</kbd>'}</small></div>`
}
function order(run,p,rep){
 const m=run.m,completed=!rep.error
 const rows=m.mode==='open'?`<div class="kinds">不同商品 <b>${rep.types} / ${m.kinds} 种</b></div>`:m.list.map(({id,qty,max})=>{
  const n=count(p,id),done=n===qty
  return gbtn(p,'pin:'+id,`${pic(id)}${goods[id].name}${m.mode==='limit'?'<small>≤¥'+money(max)+'</small>':''}<b>${done?ico('Check',17):n+'/'+qty}</b>`,'need '+(done?'got':n>qty?'wrong':''))
 }).join('')
 return `<div class="ticket"><div class="ticketTitle">${ico('ClipboardList',19)} ${tasks[m.mode]}</div>
 <div class="slip">${rows}</div>${gbtn(p,'cash',ico('Flag',15)+(p.finish?'已完成结账':completed?'送到 1F 收银台':'1F 收银台结账'),'lastStep '+(completed?'ready':''))}</div>`
}
function basket(run,p,r){
 const m=run.m,c=carts[p.cart]
 const items=p.bag.map((v,i)=>gbtn(p,'undo:'+i,pic(v.id)+'<span>'+money(v.paid)+'</span>','tiny',goods[v.id].name+' ¥'+money(v.paid)+' · 点击退货')).join('')
 return `<div class="basket"><div class="flex bet"><span>${ico('ShoppingCart',19)} ${p.bag.length}/${c.cap}</span><b class="${r.over?'wrong':''}">¥${money(r.total)}</b></div>
 ${m.mode!=='list'?'<small>预算 ¥'+money(m.budget)+'</small>':''}
 ${items?'<div class="contents">'+items+'</div>':''}
 ${r.over||r.extra||r.costly?'<small class="wrong">'+r.error+'</small>':''}</div>`
}
function label(o){
 if(!o)return ''
 if(o.type==='drop')return '捡回'+goods[o.item.id].name
 if(o.type==='cash')return '收银台结账'
 if(o.type==='lift')return '乘电梯'
 return goods[o.s.id].name
}
function prompt(run,p,rep){
 if(p.finish)return '<div class="delivered">'+ico('CheckCheck',26)+' 已结账 · '+fmtTime(p.finish)+'</div>'
 const f=focus(run,p),target=p.goal
 let nav=''
 if(p.nav){
  const text=target?(target.floor!==p.floor?'去 '+(target.floor+1)+'F · ':'前往 ')+label(target):'特卖已结束，检查预算或重开'
  nav=gbtn(p,p.auto?'stop':'move',ico(p.auto?'X':'Navigation',16)+(p.auto?'停止移动':text),'way')
 }
 if(p.audit)return bill(run,p)
 if(staff(p)&&p.choice==null)return staffPrompt(run,p)
 if(p.choice!=null)return `<div class="elevator interact"><b>${ico('ArrowDownUp',20)}选择楼层</b>${run.plan.floors.map((f,i)=>i===p.floor?'':gbtn(p,'floor:'+i,(i+1)+'F · '+html(f.name),p.choice===i?'active':'')).join('')}${gbtn(p,'close','取消','')}<small>方向键选择 · ${keys[p.lan?0:p.n][1]} 确认</small></div>`
 const custom=f?.s?.override?.until>run.time
 const sale=f?.s&&!custom&&left(f.s,run.time)
 const warning=f?.s&&run.m.mode==='limit'&&run.m.list.some(x=>x.id===f.s.id&&x.max<priceAt(f.s,run.time))
 const summary=(f?.type==='cash'&&!rep.error?'确认结账':label(f))+(f?.s?'  ¥'+money(priceAt(f.s,run.time)):'')
 const press=f?gbtn(p,'use','<kbd>'+keys[p.lan?0:p.n][1]+'</kbd> '+summary+(warning?' · 超限':''),'take '+(f.type==='cash'&&!rep.error?'pay':'')):''
 if(f?.type==='cash'&&!rep.error)nav=''
 const tip=p.until>run.time?p.msg:f?.type==='cash'&&!rep.error?'已到收银台':!rep.error?'已买齐，请送至一楼收银台':''
 return `<div class="callout">${tip?'<div class="feedback">'+html(tip)+'</div>':''}${sale?'<div class="badge">'+ico('Timer',16)+'限时特卖 · '+fmtTime(sale)+' 后恢复 ¥'+money(f.s.price)+'</div>':''}${custom?'<div class="badge">临时改价 · '+Math.ceil(f.s.override.until-run.time)+' 秒后恢复</div>':''}${press}${nav}</div>`
}
function top(run,p){
 return `<div class="topChip"><b style="background:${inks[p.n]}">P${p.n+1}</b><span>${p.floor+1}F · ${html(run.plan.floors[p.floor].name)}</span><i></i>${ico('Clock3',17)} ${fmtTime(run.time)}</div>`
}
function updateHUD(run,p,view){
 const rep=report(run.m,p)
 const put=(cls,text)=>{
   const el=view.querySelector('.'+cls)
   if(el._text!==text){el._text=text;el.innerHTML=text}
 }
 put('hTop',top(run,p))
 put('hOrder',staff(p)?rolePanel(run,p):order(run,p,rep))
 put('hBag',(staff(p)?'':basket(run,p,rep))+(p.floor===0&&(cashier(p)||run.queues&&!stocker(p)&&p.z>3.95)?checkoutList(run,p):''))
 put('hPrompt',prompt(run,p,rep))
 put('hNav',staff(p)?'':gbtn(p,'nav',ico(p.nav?'Navigation':'Footprints',17)+(p.nav?'导航':'自由')+' <kbd>'+keys[p.lan?0:p.n][3]+'</kbd>',p.nav?'on':''))
 map(view.querySelector('canvas'),run,p)
}
function results(run,net){
 const ranking=run.players.filter(p=>!staff(p)).sort((a,b)=>a.finish-b.finish||spent(a)-spent(b))
 return panel('结账成功','Award',`
 <div class="finishTitle">全部采购任务已送达收银台</div>
 ${ranking.map((p,i)=>`<div class="result">
 <b>#${i+1}</b>${pic(p.id)}<div>P${p.n+1} · ${html(p.name||people[p.id])}<small>${carts[p.cart].name} · 掉落 ${p.spills} 次</small></div>
 <div>${fmtTime(p.finish)}<small>结账用时</small></div>
 <div>¥${money(spent(p))}<small>${p.bag.length} 件商品</small></div></div>
 <div class="purchases">${p.bag.map(v=>goods[v.id].name+' ¥'+money(v.paid)).join('　')}</div>`).join('')}
 ${run.players.filter(staff).map(p=>'<div class="tip">P'+(p.n+1)+' · '+(p.name?html(p.name)+' · ':'')+jobs[p.job]+'　操作 '+p.actions+' 次</div>').join('')}`,
 net?(net.host?btn('net:back',ico('UsersRound')+'返回房间','mainBtn'):'等待房主返回房间'):btn('end',ico('House',18)+'返回首页','link')+btn('replay',ico('RefreshCw',18)+'再玩一次','mainBtn'),net?(net.host?'net:back':'net:wait'):'end','scores')
}
function stockHelp(p,k){
 return cashier(p)?k[0]+' 换台　'+k[1]+' 重复扫码　'+k[4]+' 加价':k[0]+' 移动 / 调整　'+k[1]+' 交互　'+k[3]+' 切换　'+k[4]+' 取消'
}
export function session(ui,plan,players,n,onFinish,net=null){
 const run=makeRun(plan,players.slice(0,n))
 const local=net?.index
 const visible=net?[run.players[local]]:run.players
 const remote=net?playback(run):null
 if(net){
  remote.receive(net.data)
  for(const p of run.players)p.lan=true
 }
 const world=gameWorld(run,local)
 const views=[]
 ui.innerHTML='<div id="hud" class="'+(net?'single lan'+(net.watch?' spectating':''):n>1?'split':'single')+'"></div>'
 const hud=ui.querySelector('#hud')
 for(const p of visible){
  const view=document.createElement('div')
  const k=keys[p.lan?0:p.n]
  view.className='view'
  view.innerHTML=`<div class="hTop"></div><div class="hOrder"></div><div class="hBag"></div><div class="hPrompt"></div><div class="hNav"></div><div class="mini"><canvas width="208" height="208"></canvas></div>
  <div class="keyhelp"><kbd>${k[0]}</kbd> 移动　<kbd>${k[2]}</kbd> 加速　<kbd>${k[1]}</kbd> 交互　<kbd>${k[4]}</kbd> 退货</div>`
  if(staff(p))view.querySelector('.keyhelp').innerHTML=stockHelp(p,k)
  view.style.setProperty('--ink',inks[p.n])
  views.push(view);hud.append(view)
 }
 hud.insertAdjacentHTML('beforeend',roundBtn('pause','Pause',net?'联机菜单 · Esc':'暂停 · Esc')+'<div id="overlay"></div>')
 const tags=[]
 if(net)for(const p of run.players){
  if(p.n===local&&!net.watch)continue
  const node=document.createElement('span')
  node.className='teamName';node.style.setProperty('--slot',inks[p.n])
  node.innerHTML='<b>P'+(p.n+1)+'</b>'+ico(staff(p)?cashier(p)?'Receipt':'Tags':'ShoppingCart',13)+'<span>'+html(p.name)+'</span>'
  views[0].prepend(node);tags.push({node,p})
 }
 function markPlayers(){
  const used=[]
  for(const {node,p} of tags){
   const xy=p!==visible[0]&&p.floor===visible[0].floor&&world.marker(p.n)
   node.hidden=!xy
   if(!xy)continue
   let [x,y]=xy
   x=Math.max(65,Math.min(innerWidth-65,x))
   for(let i=0;i<3&&used.some(([a,b])=>Math.abs(x-a)<88&&Math.abs(y-b)<25);i++)y-=25
   used.push([x,y])
   node.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-100%)'
  }
 }
 const overlay=hud.querySelector('#overlay')
 let paidFor=0,state='play',lastHUD=-1,accum=0,size='',prevPads=[]
 function perform(p,action,arg){
   if(!net)return dispatch(run,p,action,arg)
   if(!net.watch&&state==='play'&&action!=='dash')net.command(action,arg)
 }
 const touch=net&&!net.watch?mountTouch(hud,visible[0],(a,j)=>perform(visible[0],a,j)):null
 function follow(i){
  if(!net?.watch)return
  const p=visible[0]=run.players[i]
  world.follow(i);lastHUD=-1
  views[0].style.setProperty('--ink',inks[i])
  hud.querySelector('.watchPlayer')?.remove()
  hud.insertAdjacentHTML('beforeend',btn('net:next',ico('UsersRound',17)+' 观战 P'+(i+1)+' · '+html(p.name)+(n>1?'　换视角 '+ico('ChevronRight',17):''),'watchPlayer'))
 }
 if(net?.watch)follow(local)
 const clear=()=>{
  pressed.clear();touch?.clear()
  if(net&&!net.watch)net.input({x:0,z:0,dash:false})
 }
 const action=(key,v,j)=>{
   if(key==='sound'){toggleMute();state='play';return action('pause')}
   if(key==='pause'){
    if(run.done)return
    if(state==='play'){
     state='pause';clear();if(!net)pauseSound(true)
     overlay.innerHTML=panel(net?'联机菜单':'采购暂停','Pause',`
      <div class="pausebody"><p>${net?'房间 '+net.code+' · 打开菜单期间，全房继续计时。':'买齐后，把车送到一楼南侧收银台，按交互键结账。'}</p>
      ${btn('resume',ico('Play')+'继续采购','mainBtn')}
      ${btn('instructions',ico('CircleHelp')+'操作说明','sub')}
      ${btn('sound',ico(muted()?'VolumeX':'Volume2')+(muted()?'开启声音':'关闭声音'),'sub')}
      ${net?(net.host?btn('net:back',ico('UsersRound')+'结束本局并返回房间','sub'):'<small>由房主统一返回大厅</small>'):btn('replay',ico('RefreshCw')+'重新开始','sub')+btn('end',ico('House')+'返回首页','link')}</div>`,'','resume','pausePanel')
    }else if(state==='help'){state='play';action('pause')}
    else action('resume')
   }else if(key==='resume'){
    state='play';pauseSound(false);overlay.innerHTML=''
   }else if(!net&&(key==='replay'||key==='end')){clear();onFinish(key==='replay')}
   else if(key==='instructions'){state='help';overlay.innerHTML=j}
   else if(key==='g'&&state==='play'){
     const [what,arg]=j.split(':');perform(net?visible[0]:run.players[+v],what,arg)
     lastHUD=-1
   }
 }
 function key(e,down){
   if(e.metaKey||e.ctrlKey||e.altKey)return
   if(e.code==='Escape'&&down&&!e.repeat){action('pause');return}
   if(state!=='play'||run.done)return
   const code=e.code
   for(const p of visible){
     const b=binds[net?0:p.n]
     let at=b.indexOf(code)
     if(visible.length===1&&at<0)at=binds[1].indexOf(code)
     if(at<0)continue
     e.preventDefault()
     if(down){
      pressed.add(code)
      if(!e.repeat)perform(p,['prev','next','prev','next','use','dash','nav','undo'][at])
     }else pressed.delete(code)
   }
 }
 function click(x,y){
   if(state!=='play'||run.done)return
   const hit=world.pick(x,y)
   if(!hit?.target||net?.watch)return
   if(!net)return walkTo(run,hit.p,hit.target)
   const {p,target}=hit,floor=p.floor
   net.point(target.type==='drop'?{floor,uid:target.item.uid}:target.type?{floor,index:run.levels[floor].indexOf(target)}:{floor,x:target.x,z:target.z})
 }
 function inputs(){
   let connected=[]
   try{connected=Array.from(navigator.getGamepads?.()||[]).filter(Boolean)}catch{}
   return visible.map(p=>{
    const i=net?0:p.n,has=j=>pressed.has(binds[i][j])||visible.length===1&&pressed.has(binds[1][j])
    let x=Number(has(3))-Number(has(2)),z=Number(has(1))-Number(has(0)),dash=has(5)
    const pad=connected[i]
    if(pad){
     const held=pad.buttons.map(b=>b.pressed)
     const prev=prevPads[i]||[]
     if(held[9]&&!prev[9])action('pause')
     if(state==='play'){
      if(Math.abs(pad.axes[0])>.23)x=pad.axes[0]
      if(Math.abs(pad.axes[1])>.23)z=pad.axes[1]
      dash||=held[7]
      for(const [a,key] of [[0,'use'],[1,'undo'],[2,'nav'],[12,'prev'],[13,'next']])if(held[a]&&!prev[a])perform(p,key)
     }
     prevPads[i]=held
    }
    const t=touch?.input()
    if(t){if(t.x||t.z){x=t.x;z=t.z}dash||=t.dash}
    return {x,z,dash:!!dash}
   })
 }
 function frame(dt){
   const move=inputs()
   const shape=innerWidth+'x'+innerHeight
   const changed=shape!==size
   if(changed){
    size=shape
    views.forEach((view,i)=>{
     const r=viewport(visible.length,i)
     Object.assign(view.style,{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'})
    })
   }
   if(net){
     if(!net.watch&&state==='play'&&!run.done)net.input(move[0])
     remote.frame(dt)
   }else if(state!=='play'&&!changed)return
   else if(state==='play'&&!run.done){
     accum+=dt
     while(accum>=1/90){update(run,move,1/90);accum-=1/90}
   }
   tickSound(run,dt)
   world.draw(dt)
   if(net)markPlayers()
   if(run.time-lastHUD>.066||changed||run.done){
     lastHUD=run.time
     views.forEach((v,i)=>updateHUD(run,visible[i],v))
   }
   if(run.done)paidFor+=dt
   if(run.done&&paidFor>1.75&&state!=='end'){
     clear();state='end';pauseSound(false);overlay.innerHTML=results(run,net)
   }
 }
 return {frame,key,click,action,follow,receive(data){remote?.receive(data)},blur(){clear();if(!net&&state==='play'&&!run.done)action('pause')},dispose(){clear();touch?.dispose();world.dispose()}}
}
