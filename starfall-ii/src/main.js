import { HEROES as H, IDS, KEYS, TASKS, clamp } from './data.js'
import { icon, gem } from './icons.js'
import { Studio } from './studio.js'
import { View } from './view.js'
import { Match } from './sim.js'
import {Party} from './lan.js'
let party=null
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)]
let bridge = false
const mapName = () => (bridge ? '霜月天桥' : '云海峡谷')
let view,
  hero = 'sun',
  difficulty = 1,
  match = null,
  ready = false
const difficulties = ['入门', '标准', '挑战']
const skillColors = (i) =>
  [
    H[hero].color,
    {
      sun: '#ffa948',
      storm: '#40aaff',
      jade: '#90e86c',
      ember: '#fe6432',
      frost: '#4393ff',
      moon: '#aa67ff',
    }[hero],
    H[hero].color,
  ][i]
for (let n of $$('[data-icon]')) n.innerHTML = icon(n.dataset.icon)
const pic = (id) => '<img alt="" draggable="false" src="' + view.avatars[id] + '">'
function pick(id) {
  hero = id
  view.select(id)
  let h = H[id]
  $('#info').innerHTML =
    '<div class="eyebrow">' +
    h.title +
    '</div><h1>' +
    h.name +
    '</h1><div class="classrow"><b>' +
    icon(h.skills[0][1]) +
    h.role +
    '</b>' +
    h.weapon +
    '</div><p class="flavor">' +
    h.motto +
    '</p><div id="skills">' +
    h.skills
      .map(
        ([name, k], i) =>
          '<button data-skill="' +
          i +
          '" aria-label="' +
          name +
          '">' +
          gem(k, skillColors(i)) +
          '<label>' +
          name +
          '</label></button>',
      )
      .join('') +
    '</div><p id="skillText"></p>'
  for (let b of $$('#roster button')) {
    b.classList.toggle('on', b.dataset.id === id)
    b.setAttribute('aria-pressed', b.dataset.id === id)
  }
  for (let b of $$('#skills button')) {
    let i = +b.dataset.skill
    let show = () => {
      $('#skillText').innerHTML =
        '<strong>' + KEYS[i] + ' · ' + h.skills[i][2] + ' 秒</strong>' + h.skills[i][3]
    }
    b.onmouseenter = show
    b.onmouseleave = () => {
      $('#skillText').innerHTML = ''
    }
    b.onclick = () => {
      setPortrait(false)
      view.action(i)
      show()
    }
  }
}
function mode(i) {
  difficulty = i
  $('#diff').textContent = difficulties[i]
  $('#modes').hidden = true
  $('#mapName').textContent = mapName()
  $('#modes').innerHTML =
    ['云海峡谷', '霜月天桥']
      .map(
        (name, j) =>
          '<button class="' +
          (+bridge === j ? 'on' : '') +
          '" data-map="' +
          j +
          '">' +
          name +
          '<em>' +
          ['三路推塔 · 双首领', '单路团战 · 35 击败'][j] +
          '</em></button>',
      )
      .join('') +
    '<hr>' +
    difficulties
      .map(
        (name, j) =>
          '<button class="' +
          (i === j ? 'on' : '') +
          '" data-diff="' +
          j +
          '">' +
          name +
          '<em>' +
          ['轻松上手', '标准人机', '强化敌军'][j] +
          '</em></button>',
      )
      .join('')
}
async function init() {
  try {
    view = new View($('#world'))
    view.studio=new Studio(view,setPortrait)
    await view.load()
    $('#roster').innerHTML = IDS.map(
      (id) =>
        '<button data-id="' +
        id +
        '" style="--g:' +
        H[id].color +
        '"><span>' +
        pic(id) +
        '<label>' +
        H[id].name +
        '</label></span></button>',
    ).join('')
    pick(hero)
    mode(1)
    $('#menu').hidden = false
    $('#load').hidden = true
    ready = true
    requestAnimationFrame(frame)
    await view.loadGame()
    party=new Party({hero:()=>hero,bridge:()=>bridge,home,notify,pic,hint,
       start(m,b){
         hero=m.me.kind;bridge=b;mode(1);enter(m)
         hint((m.me.team?'赤曜军 · 红方':'苍星军 · 蓝方')+'　'+m.me.nick)
       },
       refreshShop(changed){
         if(modal!=='shop')return
         if(changed){openModal('shop');return}
         const u=match.me
         $('#shopGold').textContent=Math.floor(u.gold)
         for(const b of $$('.items button[data-go^="item"]')){
           b.disabled=SHOP[+b.dataset.go.slice(4)][2]>u.gold||u.bag.length>=6
         }
       },
       finish(){if(modal==='over')openModal('over')}
    })
    if(earlyOpen&&!party.showing)party.open()
  } catch (e) {
    $('#loadText').textContent = e.message
    console.error(e)
  }
}
let earlyOpen=false
function setPortrait(active){
 if(view.studio.enabled&&view.portrait!==active)view.studio.choose(active?'Portrait':'Idle')
 view.portrait=active
 if(active){view.preview=0;view.rotation=.08}
 $('#portraitView').textContent=active?'全身展示':'近景鉴赏'
 document.body.classList.toggle('detail',active)
}
$('#spinZone').ondblclick=()=>setPortrait(!view.portrait)
let last = performance.now()
function frame(time) {
  sound.tick()
  const dt = clamp((time - last) / 1000, 0, 0.083)
  last = time
  if (!match) view.drawMenu(dt)
  else updateGame(dt)
  requestAnimationFrame(frame)
}
let rotate = null
$('#spinZone').onpointerdown = (e) => {
  rotate = e.clientX
  $('#spinZone').setPointerCapture(e.pointerId)
}
$('#spinZone').onpointermove = (e) => {
  if (rotate !== null) {
    view.rotation += (e.clientX - rotate) * 0.012
    rotate = e.clientX
  }
}
$('#spinZone').onlostpointercapture = () => (rotate = null)
window.addEventListener('resize', () => {
  view?.resize()
  if (match) layout()
})
document.addEventListener('click', (e) => {
  let n = e.target.closest('button')
  if (!n || !ready) return
  let { go, id, diff } = n.dataset
  if (go !== 'mode') $('#modes').hidden = true
  if (id) pick(id)
  else if (n.dataset.map != null) {
    bridge = !!Number(n.dataset.map)
    mode(difficulty)
  } else if (diff != null) mode(+diff)
  else if (go === 'mode') $('#modes').hidden = !$('#modes').hidden
  else if (go === 'full')
    document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen?.().catch(() => {})
  else if (go === 'start') start()
  else if (go) command(go)
})
init()

import { SHOP, timeText, buildFor } from './data.js'
import { Hud, perks, itemGem } from './hud.js'
import { Sound } from './sound.js'
const sound = new Sound()
const keys = new Set(),
  mouse = { x: 0, y: 0 },
  joy = { x: 0, y: 0 }
let hud = null,
  modal = '',
  starting = false,
  messageTime,
  overTime = 0,
  firePointer = null,
  stickPointer = null,
  mapPointer = null,
  aiming = false,
  acc = 0
function hint(s) {
  let el = $('#hint')
  el.textContent = s
  el.hidden = false
  clearTimeout(messageTime)
  messageTime = setTimeout(() => (el.hidden = true), 1900)
}
function cleanInput() {
  keys.clear()
  firePointer = stickPointer = mapPointer = null
  joy.x = joy.y = 0
  aiming = false
  $('#stick div').style.transform = ''
  if (view) view.cameraPan = null
}
function notify(e) {
  let m = match,
    me = m.me
  view.strike(e,m)
  if (e.type === 'fx') view.effect(e)
  if (['damage', 'label', 'kill', 'banner'].includes(e.type)) hud.event(e)
  if (e.msg) hint(e.msg)
  if (e.type === 'purchase') sound.play('buy')
  if (e.type === 'level') sound.play('level')
  if (e.type === 'kill' && (e.a === me || e.b === me)) sound.play(e.a === me ? 'kill' : 'hurt')
  if (e.type === 'cast' && e.u === me) {
    sound.play(H[hero].skills[e.i][1])
    view.shake = e.i === 2 ? 0.51 : 0.17
  }
  if (e.type === 'swing' && e.a === me) sound.play(me.range > 4 ? 'ranged' : 'attack')
  if (e.type === 'damage' && e.b === me) {
    sound.play('hurt')
    if (e.amt > 160) view.shake = 0.22
  }
  if (e.type === 'damage' && e.a === me) sound.play(e.amt===0?'parry':e.crit||e.amt>345?'crush':'strike-'+me.kind)
  if (e.type === 'boom' && Math.hypot(e.p.x - me.x, e.p.z - me.z) < 15) view.shake = 0.66
  if (e.type === 'over') {
    overTime = 1.14
    sound.play(e.winner!==me.team ? 'defeat' : 'victory')
  }
}
function enter(m){
  if(view.studio.enabled)view.studio.toggle(false)
  setPortrait(false);view.closeUp=0
  closeModal()
  match=m;view.start(match)
  hud=new Hud(view,match,pic,skillColors)
  $('#menu').hidden=true;$('#battle').hidden=false
  overTime=acc=0;cleanInput()
  sound.battle(true);sound.play('start')
  view.drawGame(0);hud.paint(0);$('#load').hidden=true;last=performance.now()
}
async function start() {
  if (starting) return
  starting = true
  closeModal()
  $('#loadText').textContent = '正在集结双方英雄'
  $('#load').hidden = false
  try {
    await view.loadGame()
    enter(new Match(hero,difficulty,notify,(Math.random()*1e7)|0,bridge))
  } catch (e) {
    $('#loadText').textContent = '战场加载失败 · ' + e.message
    console.error(e)
  }
  starting = false
}
function home() {
  closeModal()
  match = null
  hud = null
  view.clear();$('#signal').hidden=true
  $('#battle').hidden = true
  $('#menu').hidden = false
  $('#hint').hidden = true
  sound.battle(false)
  pick(hero)
}
function layout() {
  hud?.resize()
  if (match && modal) {
    view.drawGame(0)
    hud.paint(0)
  }
}
function updateGame(dt) {
  if ((modal&&!match.networked)||starting) return
  let i = match.input
  i.x =
    joy.x +
    Number(keys.has('KeyD') || keys.has('ArrowRight')) -
    Number(keys.has('KeyA') || keys.has('ArrowLeft'))
  i.z =
    joy.y +
    Number(keys.has('KeyS') || keys.has('ArrowDown')) -
    Number(keys.has('KeyW') || keys.has('ArrowUp'))
  i.fire = keys.has('Space') || firePointer != null
  i.aim = aiming ? view.groundPoint(mouse.x, mouse.y) : null
  if(match.networked){
   match.flush();match.blend(dt)
  }else{
  acc = Math.min(0.16, acc + dt)
  while (acc >= 1 / 30) {
    match.step(1 / 30)
    acc -= 1 / 30
  }}
  view.drawGame(dt)
  hud.paint(dt)
  if (overTime > 0 && (overTime -= dt) <= 0) openModal('over')
}
function act(k) {
  if (!match || modal || match.winner != null) return
  if (k === 'home') match.back()
  else if (k === 'potion') match.potion()
  else if (k === 'attack') {
    let u = match.me
    if (!keys.has('Space')) {
      u.focus = null
      u.route = []
    }
    match.input.fire = true;if(match.networked){match.clearTarget();match.flush(true)}
  } else if (['0', '1', '2'].includes(k)) match.cast(+k)
}
function closeModal() {
  $('#modal').hidden = true
  modal = ''
  sound.pause(false)
  cleanInput()
  last = performance.now()
}
function command(go) {
  if(go==='lan'){if(party)party.open();else{earlyOpen=true;hint('正在加载战斗资源…')}return}
  if(go==='rig'){view.studio.toggle();return}
  if(go==='portrait'){setPortrait(!view.portrait);return}
  if(go==='again'){party.handle('reset');return}
  if (go === 'audio') {
    sound.toggle()
    for (let n of $$('[data-icon="sound"]')) n.innerHTML = icon(sound.enabled ? 'sound' : 'mute')
    if (modal === 'pause') openModal('pause')
    return
  }
  if(go==='shake'){view.shakeOn=!view.shakeOn;openModal('pause');return}
  if (go === 'rally') {
    match.rally()
    return
  }
  if (go === 'buy') {
    if (hud?.oldBuy > -1) match.buy(hud.oldBuy)
    return
  }
  if (go === 'close') {
    if (modal !== 'over') closeModal()
    return
  }
  if (go === 'menu') {
    if(match?.networked)party.leave();else home()
    return
  }
  if (go === 'replay') {
    start()
    return
  }
  if (go === 'return') {
    match ? openModal('pause') : closeModal()
    return
  }
  if (go === 'quit') {
    openModal('confirm')
    return
  }
  if (go.startsWith('item') || go.startsWith('sell')) {
    let n = Number(go.slice(4))
    if (go.startsWith('item')) match.buy(n)
    else match.sell(n)
    if(!match.networked)openModal('shop')
    return
  }
  if (['shop', 'pause', 'stats', 'guide'].includes(go)) openModal(go)
}
const msgButton = (g, text, fancy = false) =>
  '<button class="' + (fancy ? 'gold' : 'plain') + '" data-go="' + g + '">' + text + '</button>'
function taskText(h) {
  return !h.bot ? '' : h.hp<=0 ? '复活中' : TASKS[h.task] || '待命'
}
function openModal(type) {
  modal = type
  cleanInput()
  sound.pause(!match?.networked&&type!=='over')
  let menu = $('.sheet'),
    u = match?.me
  let title,
    body = '',
    buttons = '',
    footer = ''
  if (type === 'guide') {
    title = '战场指南'
    body =
      '<div class="guide"><article><h3>攻破星核</h3><p>蓝方从左下出发，红方从右上出发。单人模式由你控制蓝方英雄。沿任一路依次摧毁两座防御塔，就能攻击敌方星核。带上己方小兵，才能有效伤害建筑。</p><h3>争夺河道</h3><p>左上苍龙使全队伤害提高 25%，右下巨灵使全队减伤 20%，均持续 65 秒。击败小野怪可回血、获取金币和经验。</p><h3>霜月天桥</h3><p>单路 3 级开局。击破星核或率先击败 35 名敌方英雄即获胜。踩亮符阵可让附近队友获得治疗和护盾。</p><h3>成长与补给</h3><p>靠近阵亡的敌兵就有收益，补刀获得更多金币。升到 3 级解锁大招。回到己方星核附近可以快速恢复。</p></article><article><h3>键鼠与触屏</h3>'
    for (let [k, t] of [
      ['WASD', '移动，或右键点击地面寻路'],
      ['空格', '按住普攻，左键点击敌人追击'],
      ['Q E R', '智能选敌，鼠标指向优先'],
      ['F / B', '恢复生命 / 引导回城'],
      ['G', '召集附近两名队友支援 13 秒'],
      ['X / Tab', '装备商店 / 战绩面板'],
      ['Esc', '暂停单人对战，联机时打开菜单'],
      ['滚轮', '调整视距，按住小地图看远处'],
    ])
      body += '<div class="guideLine"><kbd>' + k + '</kbd><span>' + t + '</span></div>'
    body += '<p>触屏时用左侧摇杆移动，右侧按钮攻击和施法。横屏体验更好。</p></article></div>'
    footer = msgButton('return', '知道了', true)
  } else if (type === 'pause') {
    title=match.networked?'联机对局进行中':'战斗暂停'
    body =
      '<div class="pauseInfo">' +
      mapName() +
      '　 ·　 ' +
      (match.networked?'房间 '+party.room.code+' · '+(u.team?'赤曜军':'苍星军'):difficulties[difficulty]+'人机')+'　 ·　 '+
      timeText(match.t) +
      '</div><div class="audit">' +
      H[hero].skills
        .map(
          ([n, k, s, desc], i) =>
            '<div>' +
            gem(k, skillColors(i)) +
            '<span><b>' +
            KEYS[i] +
            '　' +
            n +
            '　' +
            s +
            ' 秒</b><br>' +
            desc +
            '</span></div>',
        )
        .join('') +
      '</div>'
    buttons =
      msgButton('guide', '战场指南') +
      msgButton('audio', '声音 ' + (sound.enabled ? '开启' : '关闭')) +
      msgButton('shake',view.shakeOn?'震动开':'震动关')+
      msgButton('quit', '退出本局')
    footer = msgButton('close', '继续对战', true)
  } else if (type === 'confirm') {
    title = '退出对战'
    body=match.networked?'<p class="pauseInfo">离开后电脑将接管英雄，其他玩家可以继续对局。</p>':'<p class="pauseInfo">本局进度将会丢失，确定返回选将界面吗？</p>'
    buttons = msgButton('return', '取消') + msgButton('menu', '确定退出')
  } else if (type === 'shop') {
    title = '装备商店'
    body =
      '<div class="economy">' +
      icon('coin') +
      ' <b id="shopGold">' +
      Math.floor(u.gold) +
      '</b><span>已装备 ' +
      u.bag.length +
      ' / 6　 ·　 点击已购装备可按七折出售</span></div><div class="items">'
    SHOP.forEach(([n, k, price], i) => {
      let owned = u.bag.includes(i),
        rec = buildFor(u.kind).includes(i)
      let ok = owned || (price <= u.gold && u.bag.length < 6)
      body +=
        '<button class="' +
        (owned ? 'bought' : '') +
        '" ' +
        (!ok ? 'disabled' : '') +
        ' data-go="' +
        (owned ? 'sell' : 'item') +
        i +
        '">' +
        itemGem(i) +
        '<span><b>' +
        n +
        (rec && !owned ? '<em>推荐</em>' : '') +
        '</b><small>' +
        perks(i) +
        '</small><strong>' +
        (owned ? '出售 +' + Math.floor(price * 0.7) : price) +
        ' 金</strong></span></button>'
    })
    body += '</div>'
    buttons = msgButton('close', '返回战场')
  } else if (type === 'over' || type === 'stats') {
    let [a, b] = match.score
    title = type === 'stats' ? '战况一览' : match.winner!==match.me.team ? '惜败' : '胜利'
    body =
      '<div class="finalScore"><b>' +
      a +
      '</b>' +
      timeText(match.t) +
      '<b>' +
      b +
      '</b></div><div class="teams">'
    for (let j = 0; j < 2; j++) {
      body += '<article><h3>' + (j ? '赤曜军' : '苍星军') + '<small>击败 / 阵亡 / 助攻</small></h3>'
      for (let h of match.heroes.filter((h) => h.team === j))
        body +=
          '<div class="sheetRow ' +
          (h === u ? 'mine' : '') +
          '">' +
          pic(h.kind) +
          '<b>' +
          (h.nick || h.name) +
          '</b><em>Lv.' +
          h.lv +
          '</em>' +
          (type==='stats' && h.team===u.team && h!==u
            ? '<small class="aiTask" data-task="'+match.heroes.indexOf(h)+'">'+taskText(h)+'</small>'
            : '') +
          '<span>' +
          h.kills +
          ' / ' +
          h.deaths +
          ' / ' +
          h.assists +
          '</span></div>'
      body += '</article>'
    }
    body += '</div>'
    buttons =
      type === 'over'
        ? match.networked?msgButton('menu','退出房间')+(party.owner?msgButton('again','返回房间',true):'<span>等待房主返回房间</span>'):msgButton('menu', '重新选将') + msgButton('replay', '再来一局', true)
        : msgButton('close', '返回战场')
  } else return
  $('#modal').hidden = false
  menu.className = 'sheet ' + type
  menu.innerHTML =
    (type === 'over'
      ? ''
      : '<button class="close" aria-label="关闭" data-go="close">' + icon('close') + '</button>') +
    '<h2>' +
    title +
    '</h2>' +
    body +
    (buttons ? '<div class="row">' + buttons + '</div>' : '') +
    footer
}
function useStick(e) {
  let el = $('#stick'),
    box = el.getBoundingClientRect(),
    x = e.clientX - box.left - box.width * 0.5,
    z = e.clientY - box.top - box.height * 0.5
  let length = Math.hypot(x, z),
    max = box.width * 0.32
  let l = Math.max(length, max)
  joy.x = length < 4 ? 0 : x / l
  joy.y = length < 4 ? 0 : z / l
  $('#stick div').style.transform = 'translate(' + joy.x * max + 'px,' + joy.y * max + 'px)'
}
function pan(e) {
  let r = $('#minimap').getBoundingClientRect()
  view.cameraPan = {
    x: clamp(((e.clientX - r.left) / r.width - 0.5) * 102.4, -44, 44),
    z: clamp(((e.clientY - r.top) / r.height - 0.5) * 102.4, -44, 44),
  }
}
window.addEventListener('keydown', (e) => {
  if (!ready||party?.showing) return
  sound.unlock()
  let k = e.code
  if (['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) e.preventDefault()
  if (e.repeat) return
  if (modal) {
    if (
      modal !== 'over' &&
      (k === 'Escape' || (modal === 'stats' && k === 'Tab') || (modal === 'shop' && k === 'KeyX'))
    )
      closeModal()
    return
  }
  if (!match) {
    if(k==='Escape'&&view.studio.enabled)view.studio.toggle(false)
    if (k === 'ArrowLeft' || k === 'ArrowRight')
      pick(IDS[(IDS.indexOf(hero) + (k === 'ArrowLeft' ? 5 : 1)) % 6])
    if (k === 'Enter' && e.target.tagName !== 'BUTTON') start()
    if (['KeyQ', 'KeyE', 'KeyR'].includes(k)){setPortrait(false);view.action(['KeyQ','KeyE','KeyR'].indexOf(k))}
    return
  }
  if (match.winner != null) return
  if (k === 'Escape') openModal('pause')
  else if (k === 'Tab') openModal('stats')
  else if (k === 'KeyX') openModal('shop')
  else {
    if (k === 'KeyG') match.rally()
    if (k === 'KeyB') act('home')
    if (k === 'KeyF') act('potion')
    if (k === 'Space') act('attack')
    for (let i = 0; i < 3; i++) if (k === 'Key' + KEYS[i]) act(String(i))
    keys.add(k)
  }
})
window.addEventListener('keyup', (e) => {
  keys.delete(e.code)
  if (e.code === 'Tab' && modal === 'stats') closeModal()
})
window.addEventListener('contextmenu', (e) => e.preventDefault())
window.addEventListener(
  'wheel',
  (e) => {
    if(!match&&!modal&&!party?.showing&&ready&&Math.abs(e.deltaY)>4)setPortrait(e.deltaY<0)
    if (match && !modal) view.zoom = clamp(view.zoom + e.deltaY * 0.0013, 0.72, 1.65)
  },
  { passive: true },
)
window.addEventListener('pointerdown', (e) => {
  sound.unlock()
  let n = e.target.closest('button')
  if (n?.dataset.id || n?.dataset.skill) sound.play('select')
  else if (n && !n.dataset.act) sound.play('click')
  if (!match || modal || match.winner != null) return
  let k = n?.dataset.act
  if (k) {
    if (k === 'attack') {
      firePointer = e.pointerId
      aiming = false
    }
    act(k)
  } else if (e.target.closest('#stick')) {
    stickPointer = e.pointerId
    useStick(e)
  } else if (e.target.id === 'minimap') {
    mapPointer = e.pointerId
    pan(e)
  } else if (e.target.id === 'overlay') {
    let p = view.groundPoint(e.clientX, e.clientY)
    let over = match.units
      .filter((u) => u.team !== match.me.team && u.hp > 0)
      .map((u) => {
        let [x, y] = view.screen(u.x, u.top * 0.46, u.z)
        let radius = Math.hypot(x - e.clientX, y - e.clientY)
        return { u, radius }
      })
      .filter(({ u, radius }) => radius < Math.max(16, ((innerHeight / 19) * u.r) / view.zoom))
      .sort((a, b) => a.radius - b.radius)[0]
    if (over && e.button !== 2) {
      if (over.u.locked) {
        hint('建筑受保护，请先摧毁前方防御塔')
        return
      }
      p = over.u
    }
    if (e.button === 2) match.order(p)
    else match.order(p, true)
  }
})
window.addEventListener('pointermove', (e) => {
  if (!match || modal) return
  if (e.pointerId === stickPointer) useStick(e)
  else if (e.pointerId === mapPointer) pan(e)
  else if (e.pointerType === 'mouse' && e.target.id === 'overlay') {
    aiming = true
    mouse.x = e.clientX
    mouse.y = e.clientY
  }
})
for (let ev of ['pointerup', 'pointercancel'])
  window.addEventListener(ev, (e) => {
    if (e.pointerId === firePointer&&match) {
      firePointer = null
      match.input.fire = false
    }
    if (e.pointerId === stickPointer) {
      stickPointer = null
      joy.x = joy.y = 0
      $('#stick div').style.transform = ''
    }
    if (e.pointerId === mapPointer) {
      mapPointer = null
      view.cameraPan = null
    }
  })
window.addEventListener('blur', () => {
  cleanInput()
  if(match?.networked){Object.assign(match.input,{fire:false,x:0,z:0,aim:null});match.flush(true)}
  else if (match && !modal && match.winner == null) openModal('pause')
})
