import {fieldStatus} from './field-ui.js'
import {shelterAction,shelterLabel,markShelter} from './urban-ui.js'
import {updateQuartet} from './quartet-ui.js'
import {batteryRange} from './convoy.js'
import {findMarine,updateWaves,beachReport} from './boarding.js'
import {scenes} from './scenarios.js'
import {quickShips,major,oceanMap,deckText,shipPower,measure,METRES} from './scale.js'
import {icon,emblem,crystal} from './icons.js'
import {drawSight} from './sight.js'
import {overlay} from './strategy.js'
import {DEFS,TECH} from './sim.js'
import {audible} from './audio.js'
import {updateMini} from './minimap.js'
import {clamp} from './world.js'
export const $=id=>document.getElementById(id)
export const names=['苍松谷地','潮汐海岸','赤砂峡谷','暮色山口','断崖海峡','自定义战场','海岸行军','深蓝海峡','远洋前哨',...Object.values(scenes).map(s=>s[0])]
export const races=['星盾联邦','熔铁机族','灵能星裔']
export const fmt=t=>[Math.floor(t/60),Math.floor(t%60)].map(i=>String(i).padStart(2,'0')).join(':')
export const researchIcons={weapons:'Crosshair',armor:'ShieldCheck',drive:'ChevronsUp',economy:'Bolt'}
const details={
  dock:'沿海岸布置，建造舰艇与无人艇。选择海军标签以订购新舰',
  hauler:'自动在矿站与总部间往返，每车运送 210 晶矿。可手动调离险区',
  mine:'每秒采集 18 晶矿，仓储上限 840。由运输车送至指挥中心结算',
  drone:'悬停侦察。标记周围 1,375 米内的敌军 5 秒，增加 15% 受击伤害',
  usv:'高速无人巡逻艇，可自动攻击水面及陆上目标',
  jammer:'自动拦截侦察无人机，与防空导弹配合防守',
  carrier:'J 接管舰载机，L 弹射或召回。可生产战斗机，近防炮自动拦截',
  destroyer:'舰炮压制，近防炮拦截来弹。E 反舰导弹，G 鱼雷',
  submarine:'R 下潜或上浮，水下按 G 发射鱼雷，水面可用 E 发射反舰导弹',
  landing:'预编队搭载装甲与步兵，按回车随队登陆。船坞生产的登陆舰可运送五人小队',
  medic:'自动救治伤员，与战友抬担架后送复苏',airfield:'可生产四种飞行器，增加 20 人口上限',
  fighter:'高速截击，航炮和追踪飞弹，按 J 驾驶',heli:'悬停支援与近距压制，按 U 驾驶',
  bomber:'按预测落点空投重磅航弹，按 O 驾驶',sam:'自动发射追踪导弹拦截敌机',
  infantry:'轻装步枪手，适合快速增援和集群进攻',engineer:'自动免费维修 附近受损的友军与建筑',
  scout:'高速轮式战车，适合侦察与侧翼突袭',tank:'重型履带装甲，搭载高威力主炮',beam:'远程能量炮，擅长摧毁重装单位',
  missile:'B 指定炮击。第一视角右键锁定后发射追踪弹',boat:'只在水面行动，可从近岸炮击陆地目标',reactor:'每秒产出 1 晶矿，增加 14 人口上限',
  factory:'生产侦察车、主战坦克和光束坦克',turret:'自动攻击射程内的敌军',lab:'研发科技，多座科技中心可以并行研发'
}
const orders=[['all','Scan','全选','Q','选中所有作战单位'],['attack','Crosshair','进攻','A','点选地面向目标进攻，或点选敌军集火'],['stop','Shield','驻守','X','停止移动并自动还击'],['repair','Wrench','维修','R','按修复量消耗晶矿，再次点击停止维修'],['fps','ScanLine','第一视角','F','操控选中单位，未选部队时接管坦克']]
const tabs=[['train','Factory','生产'],['air','Plane','空军'],['fleet','Ship','海军'],['build','Hammer','建造'],['research','FlaskConical','科技']]
function card(a,key){
  const tech=TECH[key]
  const spec=tech||DEFS[key]
  const photo=tech?icon(researchIcons[key],22)+'<span>'+spec.name+'</span><em></em>':'<img alt="" src="'+a.world.portrait(key)+'">'
  return '<button data-key="'+key+'" aria-label="'+spec.name+'" class="'+(tech?'tech':'')+'">'+photo+'<span class="price">'+crystal+spec.cost+'</span></button>'
}
function dimensions(d){
 if(d.length)return measure(d.length)+' × '+measure(d.width)+' m'
 return '高 '+measure(d.height)+' m'
}
function toolTip(key){
 const d=TECH[key]||DEFS[key]
 return '<strong>'+d.name+'</strong><small>'+d.cost+' 晶矿　'+d.time+' 秒</small><div>'+(d.desc||details[key])+'</div>'+(d.height?'<small>'+dimensions(d)+(d.speed?'　基础速度 '+Math.round(d.speed*METRES*3.6)+' km/h':'')+'</small>':'')+(d.damage?'<small>伤害 '+d.damage+'　射程 '+measure(d.range)+' m'+(d.pop?'　人口 '+d.pop:'')+'</small>':'')
}
export class Hud{
  constructor(a){
    this.a=a
    // Reuse the static links that were clickable even while the game was downloading.
    this.filmLinks=$('loading').querySelector('.film-links')
    $('hud').append(this.filmLinks)
    for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=icon(el.dataset.icon)
    $('badge').innerHTML=emblem
    $('crystal').innerHTML=crystal
    $('orders').innerHTML=orders.map(([id,ic,txt,key,desc])=>'<button data-action="'+id+'" data-tip="'+desc+'">'+icon(ic,23)+txt+'<kbd>'+key+'</kbd></button>').join('')
    $('tabs').innerHTML=tabs.map(([id,ic,txt])=>'<button data-tab="'+id+'"><i>'+icon(ic,16)+'</i>'+txt+'</button>').join('')
    for(const [kind,code,label] of [['heli','U','直升机'],['fighter','J','战斗机'],['bomber','O','轰炸机'],...quickShips]){
      const btn=document.createElement('button')
      btn.dataset.action=kind;btn.title='直接驾驶'+label+' · '+code
      btn.innerHTML=label+'<kbd>'+code+'</kbd>'
      $(DEFS[kind].naval?'fleet':'wing').append(btn)
    }
    this.context=$('overlay').getContext('2d')
    this.resize()
    this.marks=[]
    this.sound()
    $('hud').addEventListener('pointerover',e=>{
      const b=e.target.closest('[data-key],[data-tip]')
      if(!b||e.pointerType==='touch')return
      const tip=$('tooltip')
      tip.innerHTML=b.dataset.key?toolTip(b.dataset.key):b.dataset.tip
      tip.hidden=false
      const rect=b.getBoundingClientRect()
      tip.style.left=clamp(rect.left+rect.width*.5-tip.offsetWidth*.5,8,innerWidth-tip.offsetWidth-8)+'px'
      tip.style.top=rect.top-tip.offsetHeight-16+'px'
    })
    $('hud').addEventListener('pointerout',e=>{
      const b=e.target.closest('[data-key],[data-tip]')
      if(b&&!b.contains(e.relatedTarget))$('tooltip').hidden=true
    })
  }
  resize(){
    const r=Math.min(2,devicePixelRatio)
    $('overlay').width=innerWidth*r;$('overlay').height=innerHeight*r
    this.context.setTransform(r,0,0,r,0,0)
  }
  sound(){$('sound').innerHTML=icon(audible()?'Volume2':'VolumeX')}
  reset(){
    this.marks=[]
    this.lastQ=null;this.lastPortrait=''
    const {world,team,network}=this.a
    $('mapname').textContent=names[world.map.id]
    const mode=network&&this.a.net.mode
    $('side').hidden=!network&&(!world.map.scenario||this.a.current?.campaign||!!this.a.state.defense)
    $('side').textContent=team?'红方':'蓝方'
    $('lan').querySelector('span').textContent=network?'房间':'联机'
    $('lan').setAttribute('aria-label',network?'当前联机房间':'多人联机')
    $('mode').textContent=mode==='versus'?'组队对抗':mode==='coop'?'合作守塔':this.a.state.defense?(team?'进攻方':'守塔模式'):network?'局域网对战':this.a.current?.campaign?'地球战役':'人机遭遇战'
    $('battle').classList.toggle('red',team===1)
    $('badge').title=races[this.a.player.race]
    $('pause').hidden=network
    $('notice').hidden=true
    $('tooltip').hidden=true
    $('fleet').hidden=$('tabs').querySelector('[data-tab=fleet]').hidden=!oceanMap(world.map.id)
    $('theater').hidden=!world.map.scenario
    if(world.map.scenario&&!network&&!this.a.state.defense&&!this.a.current?.campaign)$('mode').textContent=scenes[world.map.id][1]
    this.tab(world.map.id===20?'air':world.map.id>=7&&oceanMap(world.map.id)?'fleet':'train')
    this.sync()
    this.draw()
  }
  tab(tab){
    this.a.tab=tab
    for(const b of $('tabs').children)b.classList.toggle('active',b.dataset.tab===tab)
    let keys=tab==='fleet'?['dock','carrier','destroyer','submarine','landing','boat','usv']:tab==='research'?Object.keys(TECH):tab==='air'?['heli','fighter','bomber','drone']:tab==='build'?['reactor','factory','turret','lab','airfield','sam','mine','jammer']:['infantry','medic','engineer','scout','tank','beam','missile','hauler']

    $('deck').innerHTML=keys.map(k=>card(this.a,k)).join('')
    this.sync()
  }
  flash(msg,ms=2300){
    clearTimeout(this.note)
    $('notice').textContent=msg;$('notice').hidden=false
    this.note=setTimeout(()=>$('notice').hidden=true,ms)
  }
  mode(){
    const a=this.a,fp=a.world.view.fps
    document.body.classList.toggle('fp',!!fp)
    $('fp-controls').hidden=!fp
    const u=a.world.units.get(fp)?.e
    const riding=!!(a.world.passenger||a.world.onRamp)
    document.body.classList.toggle('riding',riding)
    document.body.classList.toggle('pilot',!!u?.air)
    document.body.classList.toggle('skipper',!!major(u))
    $('frag').hidden=!!major(u)&&!DEFS[u.kind].torpedoRange
    $('frag').firstElementChild.innerHTML=icon(major(u)?'Target':u?.air?'Shield':'Bomb')
    $('shoot').firstElementChild.innerHTML=icon(u?.kind==='bomber'?'Bomb':'Crosshair')
    $('chase').hidden=!(major(u)&&DEFS[u.kind].launchRange)&&!u?.air&&u?.kind!=='missile'
    $('mousehint').textContent=riding?'移动视角观察战场　上岸后可自由行动　F 返回指挥':major(u)?'W/S 进退　A/D 转向　右键测距　左键开火'+(DEFS[u.kind].launchRange?'　E 反舰导弹':'')+(DEFS[u.kind].torpedoRange?'　G 鱼雷':''):u?.air?'W/S 油门　A/D 转向　Shift/Q 升降　右键瞄准　左键'+(u.kind==='bomber'?'投弹':'机炮')+'　E 飞弹　G 干扰弹':'右键瞄准　左键开火　按住 G 预览投掷　Shift 冲刺'
    if(!riding&&u?.kind==='infantry')$('mousehint').textContent='右键瞄准　左键开火　G 手雷　Z 蹲伏　X 卧倒　C 站起　1–5 换装'
    $('chase').classList.toggle('active',!!a.world.track)
    $('tooltip').hidden=true
    const m=$('target-action')
    m.hidden=!(a.build||a.attack||a.bombard)
    if(!m.hidden)m.innerHTML=(a.bombard?(a.mobileArmy.some(e=>e.battery)?'大陆远火 · 射程 21.9 公里':'选择导弹落点 · 射程 4850 米'):a.build?'选择位置建造'+DEFS[a.build].name:'指定进攻目标')+'<button data-action="cancel">取消</button>'
    for(const b of $('deck').children)b.classList.toggle('chosen',b.dataset.key===a.build)
    $('orders').children[1].classList.toggle('active',a.attack)
  }
  ping(pos,enemy=false){
    this.marks.push({...pos,enemy,time:performance.now()})
  }
  sync(){
    const {a}=this,{state:s,team,player:p,world:w}=a
    if(!s)return
    this.filmLinks.hidden=a.live||a.network||a.observing||w.map.id!==0
    document.querySelector('time').textContent=fmt(s.time)
    $('money').textContent=p.credits.toLocaleString('en-US')
    $('income').textContent='+'+Number(p.income.toFixed(1))+'/s'
    $('pop').textContent=p.pop;$('cap').textContent='/'+p.cap
    $('kills').textContent=p.kills
    const own=s.entities.filter(e=>e.team===team)
    const units=a.chosen
    updateQuartet(a)
    if(s.quartet)$('waves').hidden=$('beachhead').hidden=true
    else{
      updateWaves(a,$('waves'))
      beachReport(a,$('beachhead'))
    }
    const siege=s.defense,panel=$('defense')
    panel.hidden=!siege
    if(siege){
      const ready=siege.phase==='prepare'
      panel.querySelector('b').textContent=(siege.airport?siege.airport.title+' · ':'')+'第 '+(siege.wave+(ready?1:0))+' / '+siege.total+' 波'
      panel.querySelector('span').textContent=ready?Math.ceil(siege.countdown)+' 秒':(s.entities.some(e=>e.boss)?'首领 · ':'')+'余 '+siege.remaining
      panel.querySelector('[data-action=wave]').hidden=!ready||!!team
    }
    const rate=document.querySelector('[data-action=rate]')
    rate.hidden=!!a.network;rate.textContent=a.rate+'×'
    $('supply').querySelector('[data-action=dock]').hidden=!oceanMap(w.map.id)
    $('ledger').querySelector('[data-action=usv]').hidden=!oceanMap(w.map.id)
    if(!$('ledger').hidden){
      const sum=key=>own.reduce((n,e)=>n+(e[key]||0),0)
      $('ledger').querySelector('article').innerHTML='矿站库存　<b>'+sum('stock')+'</b>　未开采　'+sum('reserve')+'<br>运输途中　<b>'+sum('load')+'</b>　车队　'+own.filter(e=>e.kind==='hauler').length+' 辆<br>累计交付　<b>+'+(p.delivered||0)+'</b>　共 '+(p.trips||0)+' 趟'
    }
    for(const btn of document.querySelectorAll('#wing button,#fleet button'))btn.disabled=!own.some(e=>e.kind===btn.dataset.action&&a.available(e.id))
    $('barrage').hidden=!!w.view.fps||a.bombard||!!a.build||a.attack||!units.some(u=>u.kind==='missile')
    const e=units[0]||own.find(e=>e.kind==='hq')
    const single=units.length===1&&!a.bombard&&!a.attack&&!a.build
    const [embark,deck,special,marine,shelter,closeup]=$('ship-orders').children
    const assigned=own.find(u=>u.kind==='carrier'&&u.id===e?.carrier)
    const host=e?.kind==='carrier'?e:e?.deck?assigned:
      own.find(u=>u.kind==='carrier'&&!u.deckDisabled)||assigned||own.find(u=>u.kind==='carrier')
    const parked=e?.kind==='carrier'&&own.find(u=>u.carrier===e.id&&u.deck==='parked')
    embark.hidden=!single||e?.kind!=='carrier'||!!w.view.fps
    deck.hidden=!single||!host||!['carrier','fighter'].includes(e?.kind)
    marine.hidden=!single||!e?.assault||e.kind!=='landing'||!!w.view.fps||!e.cargo&&!findMarine(a,e)
    marine.disabled=e?.loadingUntil>s.time
    special.hidden=!!w.passenger||!single||!['landing','submarine'].includes(e?.kind)
    closeup.hidden=!single||!(e?.naval||e?.air||e?.kind==='missile')||!!w.view.fps
    if(!closeup.hidden)closeup.firstChild.textContent=e.air?'飞机跟拍 ':e.kind==='missile'?'远火跟拍 ':'舰艇近景 '
    const post=this.post=shelterAction(a)
    shelter.hidden=!post
    if(post)shelter.firstChild.textContent=post.type==='exit'?(units.some(u=>u.garrison)?'撤出楼房':'取消进驻'):'逐层搜索'
    fieldStatus(a,units)
    $('ship-orders').hidden=$('field-button').hidden&&shelter.hidden&&embark.hidden&&deck.hidden&&special.hidden&&closeup.hidden&&marine.hidden
    if(!embark.hidden)embark.querySelector('span').textContent=parked?'驾驶舰载机':'生产舰载机'
    if(!deck.hidden){
      deck.disabled=!!host.deckDisabled
      deck.querySelector('span').textContent=deck.disabled?'甲板受损 · 暂停起降':deckText(a,e)
    }
    embark.disabled=!!e?.deckDisabled
    if(!special.hidden){
      const wait=e.loadingUntil>s.time
      special.querySelector('span').textContent=shipPower(e,s.time)+(wait?' '+Math.ceil(e.loadingUntil-s.time)+'s':'')
      special.disabled=wait||e.kind==='landing'&&!e.cargo
    }
    if(e){
      if(this.lastPortrait!==e.kind){
        $('portrait').src=w.portrait(e.kind)
        this.lastPortrait=e.kind
        const def=DEFS[e.kind]
        $('size').textContent=dimensions(def)
        $('selection').dataset.tip='<strong>'+def.name+'</strong><small>'+dimensions(def)+'</small><div>点按定位</div>'
      }
      const n=units.length
      $('size').hidden=n>1
      const hp=n>1?units.reduce((v,u)=>v+u.hp,0):e.hp
      const total=n>1?units.reduce((v,u)=>v+u.maxHp,0):e.maxHp
      const label=n>1?'编队 × '+n:e.kind==='hauler'?e.status+' · '+e.load:e.kind==='mine'?'库存 '+e.stock+' / 840':e.deckDisabled?'航母 · 甲板受损':e.battery?'远程火箭车':e.bunker?'岸防碉堡':DEFS[e.kind].name
      const tone=hp<.28*total?'#ff765a':hp<.54*total?'#ffd966':'#62e592'
      $('unitname').textContent=label
      $('hp').textContent=e.progress<1?'建造 '+Math.floor(e.progress*100)+'%':hp+' / '+total
      for(const line of [$('hpline').firstChild,$('fp-status').querySelector('i')]){
        line.style.background=tone;line.style.width=hp/total*100+'%'
      }
      $('orders').children[3].classList.toggle('active',units.some(u=>u.repairing))
      if(w.view.fps){
        $('fp-status').querySelector('b').textContent=shelterLabel(a,e)||label+(e.cover?' · 掩护':'')
        $('launch').hidden=!!major(e)&&(!DEFS[e.kind].launchRange||e.submerged)
        if(major(e)){
          const fish=e.torpedoCooldown>0?e.torpedoCooldown.toFixed(1)+'s':'就绪'
          $('frag').querySelector('span').textContent=e.torpedoCooldown>0?fish:'鱼雷'
          $('charge').textContent=e.assault?(e.cargo?'坦克 · 装甲车 · 5 人小队':'已放下跳板'):DEFS[e.kind].torpedoRange?'G 鱼雷  ·  '+fish:e.kind==='landing'?'登陆队  ·  '+e.cargo+' 人':'近防炮  ·  '+(e.ciwsCooldown>0?'装填':'就绪')
          $('launch').textContent=e.launchCooldown>0?e.launchCooldown.toFixed(1)+'s':'反舰弹'
          $('launch').classList.toggle('ready',!!w.lock&&e.launchCooldown<=0)
        }else if(e.air){
          $('charge').textContent='G 干扰弹  ·  '+(e.flareCooldown>0?e.flareCooldown.toFixed(1)+' s':'就绪')
          $('frag').querySelector('span').textContent=e.flareCooldown>0?Math.ceil(e.flareCooldown)+'s':'干扰弹'
          $('launch').textContent=e.launchCooldown>0?e.launchCooldown.toFixed(1)+'s':'飞弹'
          $('launch').classList.toggle('ready',!!w.lock&&e.launchCooldown<=0)
        }else{
        $('charge').textContent='G   '+(['infantry','engineer','medic'].includes(e.kind)?'手雷':'榴弹')+'  ·  '+(e.grenadeCooldown>0?e.grenadeCooldown.toFixed(1)+' s':'就绪')
        $('frag').querySelector('span').textContent=e.grenadeCooldown>0?Math.ceil(e.grenadeCooldown)+'s':'手雷'
        }
        $('fp-status').querySelector('small').textContent=hp+' / '+total
        if(w.passenger||w.onRamp){
          $('fp-status').querySelector('b').textContent='登陆兵 · '+(w.passenger?'甲板':'抢滩')
          $('fp-status').querySelector('small').textContent=w.passenger?'第 '+e.assault+' 批':'跟随小队'
          $('charge').textContent=w.passenger?'抵岸后自动离舰':'上岸后接管步兵'
        }
      }
    }
    for(const b of $('deck').children){
      const k=b.dataset.key,d=TECH[k]||DEFS[k]
      const price=b.querySelector('.price')
      price.classList.toggle('poor',d.cost>p.credits)
      if(TECH[k]){
        b.querySelector('em').textContent='Lv.'+p.tech[k]
        if(p.tech[k]>=3){price.textContent='已满级';b.disabled=true}
      }
    }
    const q=own.flatMap(u=>u.queue.map((item,i)=>({...item,id:u.id,index:i}))).slice(0,9)
    const hash=q.map(j=>j.id+'-'+j.key).join(',')
    if(hash!==this.lastQ){
      $('queue').hidden=!q.length
      $('queue').innerHTML=q.map(j=>'<button title="取消'+(DEFS[j.key]||TECH[j.key]).name+'，退还晶矿" data-cancel="'+j.id+'" data-index="'+j.index+'">'+(TECH[j.key]?icon(researchIcons[j.key]):'<img src="'+w.portrait(j.key)+'" alt="">')+'<i></i></button>').join('')
      this.lastQ=hash
    }
    q.forEach((item,i)=>$('queue').children[i].lastChild.style.width=item.progress*100+'%')
    const reserves=a.state.reserves
    $('reserves').hidden=!reserves||reserves.wave>4
    if(!$('reserves').hidden)$('reserves').textContent='增援 '+reserves.wave+'/4 · '+fmt(Math.max(0,Math.ceil(reserves.at-a.state.time)))
    updateMini($('minimap'),w,a.ids)
  }
  draw(){
    const {a,context:g}=this,w=a.world,fp=w.view.fps
    const cx=w.w/2,cy=w.h/2
    g.clearRect(0,0,w.w,w.h)
    const ring=(x,y,r,color,thickness=1.5,ratio=.64)=>{
      g.beginPath();g.ellipse(x,y,r,r*ratio,0,0,2*Math.PI);g.strokeStyle=color;g.lineWidth=thickness;g.stroke()
    }
    const clock=performance.now()
    if(!fp){
      overlay(a,g)
      markShelter(a,g,this.post)
      if(w.w>720&&w.h>440){
        const scale=[5000,2000,1000,500,200,100,50,20,10,5,2,1].find(l=>l*w.ppm/METRES<=112)||1
        const length=scale*w.ppm/METRES
        g.save();g.translate(w.w-36,w.h*.62)
        g.fillStyle='#fff';g.strokeStyle='#fff';g.lineWidth=1.8;g.shadowColor='black';g.shadowBlur=3
        g.textAlign='right';g.font='600 12px system-ui';g.fillText(scale>=1000?scale/1000+' km':scale+' m',0,-8)
        g.beginPath();g.moveTo(0,-4);g.lineTo(0,0);g.lineTo(-length,0);g.lineTo(-length,-4);g.stroke();g.restore()
      }
      if(a.bombard){
        const pt=a.pointer||{x:cx,y:cy}
        for(const e of a.mobileArmy)if(e.kind==='missile'){
          const c=w.screen(e.x,e.z)
          ring(c.x,c.y,(e.battery?batteryRange:DEFS.missile.range)*w.ppm,'#ffe27bbd',2)
        }
        ring(pt.x,pt.y,DEFS.missile.radius*w.ppm,'#ff8755',2)
      }
      this.marks=this.marks.filter(p=>clock-p.time<920)
      for(const p of this.marks){
        const s=w.screen(p.x,p.z,p.y||0),t=(clock-p.time)/920
        g.globalAlpha=1-t
        const c=p.enemy?'#ff974f':'#7affcf'
        ring(s.x,s.y,(1.8-t)*w.ppm,c,2)
        ring(s.x,s.y,t*w.ppm,c)
      }
      g.globalAlpha=1
      if(a.place&&a.build){
        const s=w.screen(a.place.x,a.place.z)
        ring(s.x,s.y,DEFS[a.build].r*w.ppm,a.place.error?'#ff594a':'#6fffff',2)
      }
    }
    for(const {e,root,hit} of w.units.values()){
      if(e.id===fp)continue
      const own=e.team===a.team,selected=a.ids.includes(e.id),hovered=a.hover===e.id
      const d=DEFS[e.kind]
      if(fp&&(w.onRamp||w.passenger||own))continue
      const showHp=fp?(!w.chase&&!own&&hit>.16&&w.view.ads<.15):hit>.04||e.hp<e.maxHp||e.progress<1||hovered||selected&&!d.building
      if(fp&&Math.hypot(e.x-w.view.x,e.z-w.view.z)>d.r+220)continue
      if(!showHp&&!selected&&!hovered&&!e.repairing)continue
      const p=root.position,s=w.screen(p.x,p.z,p.y),r=w.ppm*d.r*root.scale.x
      if(!fp&&(s.x< -r||s.x>w.w+r||s.y< -r||s.y>w.h+180))continue
      if(!fp&&(selected||hovered)){
        if(major(e)){
          const dx=Math.sin(root.rotation.y),dz=Math.cos(root.rotation.y)
          g.save();g.strokeStyle=own?'#91faff':'#ff8f72';g.lineWidth=2;g.shadowColor='#002338';g.shadowBlur=2
          for(const end of [-1,1])for(const side of [-1,1]){
            g.beginPath()
            for(const [i,j] of [[.34,.55],[.53,.55],[.53,.28]]){
              const along=d.length*root.scale.x*end*i,offset=d.width*root.scale.x*side*j
              const q=w.screen(p.x+along*dx+offset*dz,p.z+along*dz-offset*dx,p.y)
              g.lineTo(q.x,q.y)
            }
            g.stroke()
          }
          g.restore()
        }
        const target=w.units.get(e.target)?.e
        const dest=target||e.rally||(e.tx!=null?{x:e.tx,z:e.tz}:null)
        if(dest&&selected&&a.ids.length<=8){
          const b=w.screen(dest.x,dest.z,dest.y)
          g.beginPath();g.moveTo(s.x,s.y);g.lineTo(b.x,b.y)
          g.setLineDash([5,6]);g.lineWidth=1.25;g.strokeStyle=target?'#ff755dca':'#a5ffffa6';g.stroke();g.setLineDash([])
          ring(b.x,b.y,6,g.strokeStyle)
        }
      }
      if(showHp){
        const m=w.screen(p.x,p.z,p.y+d.height*root.scale.x*Math.max(e.progress,.33)+.28)
        if(m.hidden||m.x<0||m.y<0||m.x>w.w||m.y>w.h)continue
        const len=fp?46:clamp(r*1.7,w.classic?(d.r<.6?12:17):22,85),k=Math.round(m.x-len*.5),y=Math.round(m.y)-7
        g.fillStyle='#05141de0';g.fillRect(k-1,y-1,len+2,5)
        g.fillStyle=e.progress<1?'#ffd262':own?'#59ec91':'#ff6856'
        g.fillRect(k,y,len*(e.progress<1?e.progress:e.hp/e.maxHp),3)
        if(e.down&&!fp){
          g.fillStyle='#80ffcd'
          g.fillRect(k,y,len*(e.revive||e.carry||Math.min(1,e.down/16)),3)
        }
        if(e.repairing||e.down){g.fillStyle='#7dffbe';g.fillRect(k+len+4,y,9,3);g.fillRect(k+len+7,y-3,3,9)}
      }
    }
    const b=a.box
    if(!fp&&b){
      g.fillStyle='#3eebff22';g.strokeStyle='#87edff';g.lineWidth=1
      g.fillRect(b.x,b.y,b.dx,b.dy);g.strokeRect(b.x,b.y,b.dx,b.dy)
    }
    if(fp&&!w.passenger&&!w.onRamp)drawSight(g,w)
  }
}
