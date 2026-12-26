import {sector} from './terrain'
import {levels} from './audio'
import {TYPES,faction,equipment,stats} from './catalog'
import './armory.css'
import {publicBase} from './assets.js'
import {techs,prices,total,summary,objectives,owned,difficulty,leader,specialty,policies} from './sim'
export function createDialogs({icon,nf,flag,action,round,portrait,byId,world,get}){
 return function dialog(page,arg){
 const {s,c,index,sound}=get(),city=c.cities[index],b=summary(s)
 const countries=world.countries
 const nation=(id)=>byId(id).name
 const frame=(h,sub,content,cls='')=>`<section role="dialog" aria-modal="true" aria-label="${h}" class="dialog ${cls}"><div class="cap"><span>${h}<small>${sub}</small></span>${round('close','x','关闭')}</div><div class="inside">${content}</div></section>`
 const primary=(a,l,i)=>action(a,l,i,'gold')
 if(page==='policy'){
  const [title,desc]=specialty(arg)
  const mine=arg===s.id
  return frame('施政方针','CABINET',portrait(byId(arg))+`<div class="intro"><b>${title}</b>　${desc}</div>
  ${mine?`<p>每月可调整一次，影响月度总收入。</p><div class="policies">${policies.map(([l,d,i],k)=>{
   const active=(s.policy||0)===k
   const r=summary({...s,policy:k})
   return `<button data-act="adopt:${k}" class="${active?'current':''}">${icon(i,22)}<span>${l}<small>${d}</small><small>资金 ${r.cash}　物资 ${r.goods}　科研 ${r.science}</small></span>${active?icon('check'):''}</button>`
  }).join('')}</div>`:`<p>以该国开局后，可根据局势调整发展方向。</p><div class="actions">${primary('new:'+arg,'以'+nation(arg)+'开局','flag')}</div>`}`,'narrow')
 }
 const filter=text=>`<label class="search">${icon('search')}<input id="filter" placeholder="${text}" autocomplete="off"></label><p id="empty" hidden>没有匹配结果</p>`
 if(page==='countries'||page==='cities'){
  const showAll=page==='countries'
  const items=showAll?countries.map(o=>[o,0]):c.cities.map((_,k)=>[c,k])
  return frame(showAll?'世界名录':c.name+' · 城市','ATLAS　/　'+items.length,
    filter(showAll?'搜索国家、三字母代码或城市':'搜索城市')+
    `<div class="directory">${items.map(([o,k])=>`<button data-filter="${o.name+o.id+(showAll?o.cities.map(t=>t.name).join(' '):o.cities[k].name)}" data-act="${showAll?'look':'loc'}:${o.id}:${k}" class="${c===o&&(showAll||k===index)?'on':''}">${showAll?flag(o):icon(k?'building-2':'landmark')}<span>${showAll?o.name:o.cities[k].name}<small>${showAll?o.cities[0].name:k===0?'主城':owned(s,o.id,k)?'可建设':'中立'}</small></span>${icon('chevron-right',15)}</button>`).join('')}</div>`)
 }
 if(page==='new'){
  const country=byId(arg)
  return frame('开启新战役','NEW CAMPAIGN',portrait(country)+`<p>选择${country.name}，从${country.cities[0].name}起步。确认后将替换当前战役的本地存档。</p><div class="actions">${action('close','取消','','outline')}${primary('fresh:'+arg,'确认开局','flag')}</div>`,'narrow')
 }
 if(page==='tech'){
  return frame('科技研发','RESEARCH',`<div class="intro">可用科研点 <b>${nf(s.research)}</b>　每月 +${b.science}</div><div class="research">${techs.map(([l,i,info,p,pre],k)=>{
    const done=s.tech.includes(k),lock=pre>=0&&!s.tech.includes(pre)
    return `<button data-act="learn:${k}" class="tech ${done?'studied':lock?'locked':''}">${icon(i,29)}<div><strong>${l}</strong><p>${info}</p></div><span>${done?icon('check')+' 已研发':lock?icon('lock-keyhole')+' 需'+techs[pre][0]:icon('flask-conical',16)+' '+p+'　研发'}</span></button>`
   }).join('')}</div><div class="actions">${action('toOrbit','前往卫星视角','satellite','outline')}</div>`)
 }
 if(page==='photo'||page==='arms'){
  const home=faction(s.id)
  const [id,key]=(arg||'').includes('-')?arg.split('-'):[home,arg||'tank']
  const local=id===home, a=equipment(id,key), data=stats(id,key)
  const route=(t,country=id)=>country===home?t:country+'-'+t
  const source=(url,text)=>`<a href="${url}" target="_blank" rel="noopener">${text}${icon('external-link',13)}</a>`
  const photoSrc=filename=>publicBase+'photos/'+encodeURIComponent(filename)
  if(page==='photo'){
    return frame(a.name+' · 实拍参考','REFERENCE',`<div class="photoBar">
      ${action('arms:'+route(key),'返回模型','arrow-left','link')}
      <small>${nation(id)}　/　${a.role}</small></div>
      <p>${a.note}</p>
      ${a.photos.map(([file,credit,url])=>`<figure><img src="${photoSrc(file)}" alt="${a.name} 实拍参考">
      <figcaption><span>${credit}</span>${source(url,'原图出处')}</figcaption></figure>`).join('')}
      <small>照片仅用于外形参考，比例与涂装已针对游戏视角调整。各照片授权见随附资料。</small>`,'arm-photo')
  }
  const branches=[['陆军','tank','ifv'],['海军','ship','sub'],['航空','heli','jet']]
  const classes={tank:'主战坦克',ifv:'步兵战车',ship:'水面舰艇',sub:'潜艇',jet:'战斗机',heli:'直升机'}
  const countWord={tank:'辆',ifv:'辆',ship:'艘',sub:'艘',jet:'架',heli:'架'}[key]
  const qty=s.units[key]||0, price=prices[key]
  const metrics=[['耐久',data.hp],['单次伤害',data.damage],['射程',data.range+' 格'],['移速',Number(data.speed.toFixed(3))+' 格/秒'],['攻击间隔',data.reload+' 秒']]
  const countries=['CHN','USA','RUS']
  const control=(mode,label,ico)=>`<button data-viewer="${mode}" aria-label="${label}" title="${label}">${icon(ico,15)}</button>`
  return frame('军备中心','ARMORY',`
    <div class="arm-national">
      <div role="group" aria-label="国家图鉴">${countries.map(n=>`<button data-act="arms:${route(key,n)}" aria-pressed="${id===n}">${flag(byId(n))}${nation(n)}</button>`).join('')}</div>
      <small class="${countries.includes(s.id)?'':'standard'}">${countries.includes(s.id)?(local?'本国编制':'外军图鉴　·　仅供查看'):nation(s.id)+'采用美国通用编制'}<i></i>${countries.length*TYPES.length} 款装备</small>
    </div>
    <div class="arm-branches">${branches.map(([label,...types])=>`
      <div role="group" aria-label="${label}"><b>${label}</b>
      ${types.map(t=>`<button data-act="arms:${route(t)}" aria-pressed="${t===key}">${classes[t]}</button>`).join('')}</div>`).join('')}
    </div>
    <div class="arm-panels">
      <section class="arm-lab">
        <div class="arm-caption"><div><h2>${a.name}</h2><span>${a.series} · ${a.role}</span></div>
          <div class="arm-views">${control('minus','缩小','minus')}${control('plus','放大','plus')}${control('reset','重置视角','locate-fixed')}</div>
        </div>
        <div id="model" data-model="${a.model}" data-type="${key}" data-status="loading"></div>
        <div class="arm-controls"><small>${icon('mouse-pointer-2',13)}拖动旋转 · 滚轮缩放</small>
          <div><button data-viewer="spin" aria-pressed="true">${icon('orbit',15)}自转</button>
          <button data-viewer="motion" aria-pressed="false">${icon('play',14)}动作演示</button></div>
        </div>
      </section>
      <section class="arm-reference">
        <h3>${icon('notebook-text',17)}公开参数 ${source(a.source,'参数出处')}</h3>
        ${a.specs.map(([l,t])=>`<div class="arm-pair"><span>${l}</span><b>${t}</b></div>`).join('')}
        <h3>${icon('shield-half',17)}游戏数值<small>基础属性</small></h3>
        ${metrics.map(([l,t])=>`<div class="arm-pair"><span>${l}</span><b>${t}</b></div>`).join('')}
      </section>
      <button class="arm-media" data-act="photo:${route(key)}">
        <img src="${photoSrc(a.photos[0][0])}" alt="${a.name} 实拍缩略图">
        <span><b>实拍参考 ${icon('chevron-right',14)}</b><small>${a.note}</small></span>
      </button>
    </div>
    <div class="arm-bottom">
      ${local?`<div class="arm-count">现役 <b>${qty} / 8</b> ${countWord} <i></i> 总编制 <strong>${total(s.units)} / 24</strong></div>
        <div class="arm-buy"><div class="price">${icon('coins',16)} ${nf(price[0])}　${icon('boxes',16)} ${nf(price[1])}</div>
        ${primary('buy:'+key,'生产 1 '+countWord,'plus')}</div>`:`<div class="arm-count">${nation(id)} · ${a.role}　仅供查看</div>
        ${action('arms:'+key,'返回本国编制','arrow-left','outline')}`}
    </div>`,'armory')
 }
 if(page==='dip'){
  const targets=[...new Set([c,...s.treaties.map(byId),...countries])].filter(o=>s.id!==o.id)
  return frame('外交事务','DIPLOMACY',`<div class="intro">每份协定消耗 1,600 资金，每月基础收入 +130。贸易伙伴之间无法发起战斗。</div>`+filter('搜索国家或领导人')+
    `<div class="diplomacy">${targets.map(o=>{
      const id=o.id,person=leader(o,countries.indexOf(o))[1]
      return `<div data-filter="${o.name+id+person}"><button data-act="look:${id}:0">${flag(o)}${o.name}</button><small>${person}</small>${s.treaties.includes(id)?'<em>已签约</em>':action('treaty:'+id,'签署协定','','miniGold')}</div>`
    }).join('')}</div>`)
 }
 if(page==='war'){
  const foreign=!owned(s,c.id,index)&&!s.treaties.includes(c.id)
  const info=sector(c.id,index)
  const sea=info.ocean||(info.coastal&&arg==='sea')
  const units=sea?s.units.ship+s.units.sub:s.units.tank+s.units.ifv
  const tag=sea?':sea':''
  return frame('作战指挥','COMMAND',`<div class="mapBrief"><div>${flag(c)}<strong>${city.name}</strong><em>${info.name}</em></div>
   <p>区域高程 ${info.low} 至 ${info.high} 米　·　水域 ${info.water}%　·　建成区 ${info.urban}%</p>
   <div class="modes">
   ${!info.ocean?action('war','陆空协同','crosshair',sea?'outline':'gold'):''}
   ${info.coastal?action('war:sea','近海联战','flag',sea?'gold':'outline'):''}
   </div><p>${sea?'舰艇与潜艇':'主战坦克与步战车'} ${units}　·　武装直升机 ${s.units.heli}　·　战斗机 ${s.units.jet}</p></div>
  <div class="warGrid"><article>${icon('crosshair',32)}<h2>联合演习</h2><p>在本地形进行${sea?'海空':'陆空'}对抗。使用标准演习编队，不消耗战略资源与部队。</p>${primary('practice'+tag,'开始演习','play')}</article>
  <article>${icon('swords',32)}<h2>${foreign?city.name+'行动':'战役行动'}</h2><p>${foreign?'威胁系数 '+difficulty(s,c,index).toFixed(2)+'　消耗 650 资金、200 物资。战损永久生效，获胜后接管该城。':s.treaties.includes(c.id)?'该国是贸易伙伴。请从世界地图另选中立城市。':'请在世界地图上选择中立国家的城市，再部署战役部队。'}</p>${foreign?primary('combat'+tag,'部署部队','flag'):action('countries','选择国家','search','outline')}</article></div>
  <div class="hint">地形采用 NOAA 区域高程和 Natural Earth 水系、海岸与城区范围。道路、据点及兵力分布属于游戏设定。近海联战需足够海域，可在青岛、旧金山等城市体验。</div>`)
 }
 if(page==='missions'){
  return frame('经纬计划','CAMPAIGN',`<div class="intro">${s.victory?'计划完成，你可以继续自由发展。':'完成以下三个目标，开启星海时代。'}</div>
  ${objectives(s).map(([title,count,need],i)=>`<div class="mission">${icon(count>=need?'check':['building-2','handshake','satellite'][i],24)}<div><strong>${title}</strong><progress max="${need}" value="${count}"></progress></div><b>${count} / ${need}</b></div>`).join('')}
  <p>每座城的四类设施均可升至 4 级。贸易与接管都能扩大影响力。先研究遥感成像和低轨星座，再到卫星视角部署。</p>
  <div class="actions">${action('close','继续','arrow-right','gold')}</div>`,'narrow')
 }
 if(page==='logs')return frame('战略动态','JOURNAL',s.history.map(([d,m])=>`<div class="logEntry"><small>${d}</small>${m}</div>`).join(''))
 if(page==='help')return frame('操作指南','FIELD MANUAL',`<div class="manual">
 <h3>01　选择国家</h3><p>默认以中国开局。拖动地球旋转，滚轮或双指缩放。点选城市标记或搜索国家，选择“以该国开局”可重新开始。单击左上角徽标返回本国。</p>
 <h3>02　建设与时间</h3><p>在城市中升级设施，右上角开始计时、切换倍速或单步推进。1 倍速每 12 秒结算一个月。每半年会遭遇袭扰，军力达到 1,200 可避免资金损失。离线时间不结算。</p>
 <h3>03　研究与卫星</h3><p>科研学院每月产生科研点，卫星每月可额外扫描一次。完成航天技术后部署星座。左上角的战略目标会记录战役进度。</p>
 <h3>04　军备与外交</h3><p>中、美、俄各有六款专属装备。其他国家使用通用编制。可与别国签约增加收入，或选择其中立城市部署行动。近海城市可以切换海空战。战役损失的部队要在军备中心补充。可随时用联合演习练习即时指挥。</p>
 <h3>05　快捷键与存档</h3><p>空格开始或暂停，句号推进一月，Esc 返回。进度自动保存在当前浏览器与端口下。</p>
 <p class="hint">本作是虚构战略模拟。地理边界经过简化，人物、战斗据点、游戏数值与外交事件均属虚构。地球贴图来自 <a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noopener">Solar System Scope</a>（<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>，已缩放调色），地名与边界来自 Natural Earth。</p></div>`)
 return frame('设置与存档','OPTIONS',`<div class="prefs"><p>${flag(byId(s.id))} ${nation(s.id)}战役　·　自动存档</p>
 ${action('save','立即保存','save','outline')}${action('sound','游戏声音　'+(sound?'开启':'关闭'),sound?'volume-2':'volume-x','outline')}
 ${Object.entries(levels()).map(([k,v])=>`<label class="mixControl">${k==='music'?'背景音乐':'战斗音效'}<input type="range" min="0" max="100" step="1" value="${Math.round(v*100)}" data-volume="${k}"><span>${Math.round(v*100)}%</span></label>`).join('')}
 ${action('help','游戏说明与署名','book-open','outline')+action('countries','选择其他国家','earth','outline')+action('new:'+s.id,'重新开始当前战役','undo-2','outline')}</div>`,'narrow')
 }
}
