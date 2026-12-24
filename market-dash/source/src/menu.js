import {muted} from './audio.js'
import {jobs,staff,setupError} from './jobs.js'
import {ico,logo} from './symbols.js'
import {icons,inks} from './store.js'
import {people,carts,cats,colors,goods,tasks,themes,needed,checkPlan,priceAt,money,stock,clamp,fresh} from './sim.js'

export const html=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const pic=(id,title='')=>`<img draggable="false" alt="${title}" src="${icons[id]}">`
export const btn=(act,body,cls='',title='')=>`<button type="button" data-act="${act}" class="${cls}"${title?' aria-label="'+title+'" title="'+title+'"':''}>${body}</button>`
export const roundBtn=(act,name,title)=>btn(act,ico(name,23),'round',title)
export const keys=[
 ['WASD','E','左 Shift','Q','R'],
 ['方向键','回车','右 Shift','/','退格'],
 ['IJKL','U','O','P','Y'],
 ['TFGH','V','B','N','M']
]
const season={christmas:'Trees',spring:'Flower2',daily:'Sun'}
const iconTask={list:'ClipboardList',limit:'Wallet',open:'ShoppingBasket'}
export const startSetup=()=>[
 {id:'mom',cart:'classic',nav:true},{id:'gran',cart:'max',nav:true},
 {id:'student',cart:'swift',nav:true},{id:'man',cart:'classic',nav:true}
]
export function home(plan,show){
 return `<section class="home">
 <div class="bar">
 <div class="theme">${btn('season',ico(season[plan.theme],24)+themes[plan.theme]+ico('ChevronDown',18),'round wide')}${show?`<div class="pop">${Object.entries(themes).map(([id,n])=>btn('theme:'+id,ico(season[id])+n,id===plan.theme?'active':'')).join('')}</div>`:''}</div>
 ${roundBtn('sound',muted()?'VolumeX':'Volume2',muted()?'开启声音':'关闭声音')}${roundBtn('help','CircleHelp','玩法说明')}${roundBtn('full',document.fullscreenElement?'Shrink':'Expand','切换全屏')}
 </div>
 <div class="entry">
 ${logo()}
 <div class="menu">
 ${btn('setup',ico('ShoppingCart',31)+'开始采购'+ico('ChevronRight',29),'mainBtn huge')}
 ${btn('lan',ico('Wifi',26)+'局域网联机'+ico('ChevronRight',21),'lightBtn onlineBtn')}
 ${btn('layout',ico('Store',26)+'超市规划'+ico('ChevronRight',21),'lightBtn')}
 ${btn('mission',ico('ClipboardList',26)+'采购任务'+ico('ChevronRight',21),'lightBtn')}
 </div>
 </div>
 <span class="multitag">${ico('UsersRound',21)} 1–4 人同机游玩</span>
 </section>`
}
export const panel=(title,icon,body,foot='',back='home',style='')=>`<section class="veil"><div class="dialog ${style}">
 <header>${roundBtn(back,'ArrowLeft','返回')}<h1>${ico(icon,28)} ${title}</h1><span></span></header>
 <div class="body">${body}</div>${foot?'<footer>'+foot+'</footer>':''}</div></section>`
const toggle=(label,values,cur,key)=>`<div class="toggle" aria-label="${label}">${Object.entries(values).map(([k,n])=>btn(key+':'+k,n,String(cur)===k?'active':'')).join('')}</div>`
const okButton=(key,text)=>btn(key,text+ico('ArrowRight'),'mainBtn')
const number=(key,n,min,max,step=1)=>`<input type="number" data-change="${key}" min="${min}" max="${max}" step="${step}" value="${n}" aria-label="${key}">`
export function setup(plan,players,n,pick){
 const chosen=players.slice(0,n),m=plan.mission,p=players[pick],msg=setupError(chosen)||checkPlan(plan),small=chosen.findIndex(v=>!staff(v)&&carts[v.cart].cap<needed(m))
 const warn=msg||(small>=0?'P'+(small+1)+' 需要可装 '+needed(m)+' 件的车':'')
 return panel('采购准备','ShoppingBasket',`
 <div class="flex bet"><b class="label">同机人数</b>${toggle('同机人数',{1:'单人',2:'双人',3:'三人',4:'四人'},n,'count')}</div>
 <div class="tabs">${players.slice(0,n).map((player,i)=>btn('player:'+i,`<b class="playerTag" style="background:${inks[i]}">P${i+1}</b><span>${staff(player)?jobs[player.job]:people[player.id]}</span><small>${keys[i][0]}</small>`,pick===i?'active':'')).join('')}</div>
 <div class="flex bet jobs">${n>1?toggle('玩家身份',jobs,p.job||'shopper','job'):'<b>购物挑战</b>'}<label><input type="checkbox" data-queue ${(plan.queues??n>1)?'checked':''}>顾客排队</label></div>
 ${staff(p)?`<div class="roleCard">${pic('clerk')}<div><b>${jobs[p.job]}</b><p>${p.job==='stock'?'推车玩家都要提防你。走到货架旁，用交互键打开操作面板，给商品临时改价或交换两座货架的商品。':'在两座收银台之间切换。设下重复扫码或额外加价，下一位前来付款的玩家必须先找出小票里的错误。'}</p><small>其他玩家完成采购后，本局结束。</small></div></div>`:`
 <div class="flex bet"><b class="label">选择角色</b>${toggle('行进方式',{guide:ico('Navigation',16)+'导航模式',free:'自由模式'},p.nav?'guide':'free','nav')}</div>
 <div class="faces">${Object.entries(people).map(([id,name])=>btn('person:'+id,pic(id)+'<b>'+name+'</b>'+(id===p.id?ico('Check'):''),id===p.id?'selected':'')).join('')}</div>
 <div class="flex bet"><b class="label">选择推车</b><small>${carts[p.cart].note}</small></div>
 <div class="carts">${Object.entries(carts).map(([id,c])=>btn('cart:'+id,`${pic(id)}<span><b>${c.name}</b><small>${c.cap} 件 · ${c.speed} m/s</small></span>`,p.cart===id?'selected':'')).join('')}</div>
 `}
 <div class="outline">${ico(iconTask[m.mode])}<b>${tasks[m.mode]}</b><span>${m.mode==='open'?m.kinds+' 种自选':m.list.map(o=>goods[o.id].name+(o.qty>1?'×'+o.qty:'')).join('、')}${m.mode!=='list'?' · ¥'+money(m.budget)+' 内':''}</span>${btn('mission','修改','link')}</div>
 ${warn?'<div class="warning">'+warn+'</div>':''}
 `,btn('help',ico('Gamepad2')+' 操作说明','link')+okButton('play','出发采购'),'home','prep')
}
const selected=(cur,i,cl='')=>cl+(cur===i?' selected':'')
export function layout(plan,floor,slot){
 const f=plan.floors[floor],s=f.slots[slot]
 const title=floor+1+'F'
 const tabs=`<div class="floorTabs">${plan.floors.map((f,i)=>btn('floor:'+i,(i+1)+'F · '+html(f.name),floor===i?'active':'')).join('')}${plan.floors.length<5?btn('addFloor',ico('Plus',18)+'加楼层','add'):''}</div>`
 return panel('超市规划','Store',`
 ${tabs}
 <div class="editor">
 <div>
 <div class="flex bet line"><label>楼层名 <input type="text" data-change="floorName" value="${html(f.name)}" maxlength="10" aria-label="楼层名"></label>${plan.floors.length>1?btn('delFloor',ico('Trash2',16)+'删除本层','link danger'):''}</div>
 <div class="mapGrid">
 <div class="endcap">${plan.floors.length>1?ico('ArrowDownUp',16)+' 电梯':'北侧'}</div>
 ${f.slots.map((v,i)=>`<button class="cell${slot===i?' selected':''}" data-act="slot:${i}" data-slot="${i}" draggable="${!!v}" style="--cat:${v?colors[goods[v.id].cat]:'#cbbaa6'}">${v?
  pic(v.id)+'<span>'+goods[v.id].name+'<small>¥'+money(v.price)+'</small></span>'+(v.sale?'<strong>特</strong>':'')+'<i class="'+(v.rot?'vertical':'')+'"></i>':ico('Plus',21)}</button>`).join('')}
 <div class="endcap">${floor?'南侧':ico('Receipt',16)+' 收银台　·　入口　·　收银台'}</div>
 </div>
 <small class="helper">${ico('Move',16)} 拖动货架交换位置，点选空位也能添加商品</small>
 </div>
 <aside class="properties">
 <div class="flex bet"><b class="label">${title} / ${'ABC'[Math.floor(slot/4)]}${slot%4+1} 号位</b>${s?btn('clearSlot',ico('Trash2',16)+'移除','link danger'):''}</div>
 <div class="products">${Object.entries(goods).map(([id,g])=>btn('stock:'+id,pic(id)+'<span>'+g.name+'</span>',selected(s?.id,id))).join('')}</div>
 ${s?`<div class="flex bet line"><label>售价 ¥ ${number('price',s.price,.1,9999,.1)}</label>${btn('rotate',ico('RotateCw',17)+(s.rot?'纵向':'横向'),'sub')}</div>
 <div class="saleBox"><label class="flex"><input type="checkbox" data-change="offer" ${s.sale>0?'checked':''}>限时特卖</label>
 ${s.sale>0?`<div class="flex bet"><label>特价 ¥ ${number('sale',s.sale,.01,9999,.01)}</label><label>${number('seconds',s.seconds,5,1800)} 秒</label></div>`:'<small>开启后可设置特价和持续秒数</small>'}</div>`:'<div class="saleBox">选择上方商品，在这里放置货架</div>'}
 </aside>
 </div>
 `,btn('resetLayout',ico('RefreshCw',16)+'恢复默认布局','link')+okButton('saveLayout','保存规划'),'cancel','planner')
}
export function mission(plan){
 const m=plan.mission
 const inStore=[...new Set(plan.floors.flatMap(f=>f.slots).filter(Boolean).map(s=>s.id))]
 const warn=checkPlan(plan)
 const summary=m.mode==='open'?'商品自选，种类数须刚好符合要求。重复购买同一商品只算一种。':m.mode==='limit'?'按清单买齐，单件价格和总额均不能超过上限。':'按清单的品种和数量买齐，不能多买或漏买。'
 return panel('采购任务','ClipboardList',`
 ${toggle('任务类型',tasks,m.mode,'mode')}
 <div class="tip">${ico('Info',18)} ${summary}</div>
 ${m.mode!=='list'?`<div class="budget"><label>${ico('Wallet')} 总额上限 ¥ ${number('budget',m.budget,.1,99999,.1)}</label>${m.mode==='open'?'<label>商品种类 '+number('kinds',m.kinds,1,14)+' 种</label>':''}</div>`:''}
 ${m.mode==='open'?`<b class="label">在售商品 · ${inStore.length} 种</b><div class="catalog">${inStore.map(id=>`<span>${pic(id)}${goods[id].name}</span>`).join('')}</div>`:`
 <div class="orderList">
 ${m.list.map((row,i)=>`<div class="orderItem">${pic(row.id)}<b>${goods[row.id].name}</b>
 <div class="qty">${btn('less:'+i,ico('Minus',16))}${row.qty}${btn('more:'+i,ico('Plus',16))}</div>
 ${m.mode==='limit'?'<label>单价 ≤ ¥ '+number('max:'+i,row.max,.1,9999,.1)+'</label>':''}
 ${btn('del:'+i,ico('Trash2',18),'link danger','删除'+goods[row.id].name)}</div>`).join('')}
 </div><div class="flex bet line">
 <b>共 ${needed(m)} 件</b>
 <select data-change="append" aria-label="添加在售商品"><option value="">＋ 添加在售商品</option>${inStore.filter(id=>!m.list.some(o=>o.id===id)).map(id=>'<option value="'+id+'">'+goods[id].name+'</option>').join('')}</select>
 </div>`}
 <div class="${warn?'warning':'tip'}">${ico(warn?'Info':'Flag',18)}${warn||'所有玩家使用同一任务，送达一楼收银台结账才算完成。'}</div>
 `,btn('resetTask','恢复默认任务','link')+okButton('saveTask','下达任务'),'cancel','mission')
}
export function help(back){
 return panel('玩法说明','Gamepad2',`
 <div class="lesson"><b>${ico('Store')} 开店</b><p>在「超市规划」给每层布置货架、定价，按需要开特卖，再到「采购任务」制定清单和预算。开局后每座货架独立倒计时，放进车时锁定单价。</p></div>
 <div class="lesson"><b>${ico('ShoppingCart')} 采购</b><p>跟着地面箭头购物，或关闭导航自己找。点击商品货架可自动走近取货。需要换层时去北侧乘电梯，用方向选择楼层，再按交互键确认。急转弯先松开加速，掉落的商品可走近捡回。</p></div>
 <div class="lesson"><b>${ico('Flag')} 结账</b><p>买齐后把车送到一楼南侧收银台，按交互键结账。多人比谁先结账，时间相同看花费。点车内商品可单件退回。</p></div>
 <div class="lesson"><b>${ico('UsersRound')} 多人捣乱</b><p>理货员走近货架按交互键，切换键选择改价或换位，方向键调整后确认。收银员用方向键换台，交互键设重复扫码，退货键设加价。买家核对小票时用方向键选错行，交互键纠正。排队中可以换到另一台。</p></div>
 <table><thead><tr><th>玩家</th><th>移动</th><th>交互</th><th>加速</th><th>导航</th><th>退货</th></tr></thead><tbody>${keys.map((a,i)=>'<tr><td><b style="color:'+inks[i]+'">P'+(i+1)+'</b></td>'+a.map(k=>'<td>'+k+'</td>').join('')+'</tr>').join('')}</tbody></table>
 <p class="pad">${ico('Gamepad2')} 手柄按连接顺序分配。左摇杆移动，A 交互，B 退货，X 切导航，RT 加速，Start 暂停。</p>`,okButton(back,'知道了'),back,'help')
}
