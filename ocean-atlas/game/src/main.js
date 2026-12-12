import './style.css'
import notices from '../THIRD_PARTY.txt?raw'
import { createCruise } from './cruise.js'
import { ports } from './routes.js'
import { makeWorld } from './globe.js'
import { thumb, preview, spin } from './preview.js'
import { icon as I, item, compass } from './icons.js'
import {
  initial,
  byId,
  fmt,
  date,
  fleet,
  achievements,
  rank,
  claim,
  relief,
  goods,
  ware,
  quote,
  limit,
  plan,
  tick,
  trade,
  depart,
  eras,
  hulls,
  shipTypes,
  dock,
  repairCost,
  salvage,
  improvements,
  research,
  record,
  risks,
  resolveBattle,
  reward,
} from './sim.js'
import { startBattle } from './battle.js'

const $ = (s) => document.querySelector(s),
  dlg = $('#dialog'),
  key = 'ocean-dynasty-save-v1'
const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}
let state = read(key, initial()),
  opts = read('ocean-settings-v1', { sound: true, clouds: true, lanes: true })
let selected = state.voyage?.to || state.port,
  journey = selected === state.port ? null : plan(state, selected),
  sheet = '',
  isBattle = false,
  speed = 1
let selectedShip = state.ships[0].id,
  selectedGood = 'silk',
  side = 'buy',
  qty = 10,
  noticeTimer,
  ctx,
  summary,
  paused = false,
  cruise = null,
  seaSound = null
let world
try {
  world = makeWorld(pick)
} catch (error) {
  document.body.innerHTML =
    '<section class="window" style="margin:12vh auto;padding:30px"><h3>无法启动 3D 海图</h3><p>请用支持 WebGL 2 的桌面浏览器打开《远洋纪元》，并确认已启用图形加速。</p><button class="btn gold" onclick="location.reload()">重新加载</button></section>'
  throw error
}
const cruiseHud = document.createElement('section')
cruiseHud.id = 'cruise-hud'
$('#interface').appendChild(cruiseHud)
const action = (id, txt, cls = '', disabled = false, title = '') =>
  `<button class="${cls}" data-do="${id}" ${disabled ? 'disabled' : ''} ${title ? 'title="' + title + '" aria-label="' + title + '"' : ''}>${txt}</button>`
const iconBtn = (id, ic, label) => action(id, I(ic, 20), 'round', false, label)
const cash = (n) => `<span class="money">${item(8, 19)} ${fmt(n)}</span>`
const gem = (n) => `<span class="gem">${item(10, 19)} ${fmt(n)}</span>`
const meter = (n, m) => `<div class="meter"><i style="width:${Math.min(100, (n / m) * 100)}%"></i></div>`
const local = () => byId[state.port]
const eraIcons = ['Sailboat', 'Factory', 'Plane', 'RadioTower', 'Atom']
const nav = [
  ['world', 'Earth', '海图'],
  ['trade', 'Landmark', '贸易'],
  ['fleet', 'Ship', '舰队'],
  ['tech', 'Telescope', '科技'],
  ['battle', 'Swords', '战役'],
  ['log', 'ScrollText', '日志'],
]
const diffNames = { easy: '近岸巡航', normal: '远海交锋', hard: '深海决战' }
const diffDesc = { easy: '清除近海的劫掠船', normal: '截击来袭的敌方舰队', hard: '迎战精锐远征编队' }
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state))
    localStorage.setItem('ocean-settings-v1', JSON.stringify(opts))
    return true
  } catch {
    notify('浏览器未允许本地存档')
    return false
  }
}
function audio(type = 0) {
  if (!opts.sound) return
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') ctx.resume()
    const start = ctx.currentTime
    const tones = [
      [493.88, 740],
      [523, 659, 784],
      [293, 440, 587, 880],
    ][type]
    tones.forEach((hz, i) => {
      const osc = ctx.createOscillator(),
        gain = ctx.createGain(),
        t = start + i * (type ? 0.108 : 0.033)
      osc.frequency.value = hz
      osc.type = 'sine'
      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.exponentialRampToValueAtTime(type ? 0.055 : 0.025, t + 0.009)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + (type ? 0.78 : 0.21))
      osc.connect(gain).connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 0.9)
    })
  } catch {}
}
function notify(text) {
  const el = $('#notice')
  el.textContent = text
  el.classList.add('show')
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => el.classList.remove('show'), 3200)
}
function toggleSound() {
  opts.sound = !opts.sound
  save()
  return opts.sound
}
function pick(id, focus = false) {
  if (sheet || isBattle) return
  if (state.voyage) {
    world.focus(id)
    return
  }
  audio()
  selected = id
  journey = id === state.port ? null : plan(state, id)
  if (focus) world.focus(id)
  render()
}
function artwork(p) {
  const i = ports.indexOf(p),
    n = i <= 7 || i === 29 ? 0 : i <= 10 || i === 14 ? 2 : i >= 15 && i <= 19 ? 1 : 3
  return i === 0 ? 'canton' : 'port-art scene' + n
}
function hasAwards() {
  return !state.voyage && achievements(state).some((x) => x.ready && !x.done)
}
function render() {
  const s = state,
    f = fleet(s),
    a = eras[s.era],
    p = byId[selected],
    here = p.id === s.port,
    v = s.voyage
  const resources = [
    [8, '金币', fmt(s.cash), 'log'],
    [9, '货舱', fmt(f.load) + ' <em>/ ' + fmt(f.cap) + '</em>', 'trade'],
    [10, '科研', fmt(s.tech), 'tech'],
    [11, '声望', fmt(s.fame), 'log'],
  ]
  $('header').innerHTML =
    `<div class="brand">${compass()}<div><strong>远洋纪元</strong><small>OCEAN DYNASTY</small></div></div>
   ${action('tech', I(eraIcons[s.era], 30) + `<div>${a.name}<small id="date">${date(s).replaceAll('.', ' / ')}</small></div>`, 'era')}
   <div class="resources">${resources.map(([slot, label, text, id]) => action(id, item(slot, 36) + '<div><small>' + label + '</small><strong>' + text + '</strong></div>', 'resource', !!v && id === 'trade', label)).join('')}</div>
   <div class="tools">${iconBtn('sound', opts.sound ? 'Volume2' : 'VolumeX', '音效') + iconBtn('help', 'CircleHelp', '航海指南') + iconBtn('settings', 'Settings', '游戏设置')}</div>`
  $('nav').innerHTML = nav
    .map(([id, ic, name]) =>
      action(
        id,
        I(ic, 26) +
          '<span>' +
          name +
          '</span>' +
          (id === 'log' && hasAwards() ? '<i class="badge"></i>' : ''),
        (sheet || 'world') === id ? 'on' : '',
        !!v && ['trade', 'fleet', 'battle'].includes(id)
      )
    )
    .join('')
  $('#bearing').innerHTML =
    action('center', compass(true), '', false, '回到舰队位置') + '<div id="coord"></div>'
  $('#tools').innerHTML =
    iconBtn('in', 'Plus', '放大') +
    iconBtn('out', 'Minus', '缩小') +
    iconBtn('center', 'LocateFixed', '定位舰队')
  const tradeList = p.goods
    .map((id) => {
      const q = quote(s, p.id, id),
        g = ware[id],
        pct = Math.round(100 * (q.buy / g.base - 1))
      return `<div class="special">${item(g.slot, 36)} <b>${g.name}</b>${cash(q.buy)} <span class="${pct > 0 ? 'red' : 'green'}" title="相对基准价格">${I(pct > 0 ? 'TrendingUp' : 'TrendingDown', 15)} ${Math.abs(pct)}%</span></div>`
    })
    .join('')
  const title = here ? '当前港口' : v ? '目的港' : '航线预览'
  $('aside').innerHTML = `<section class="panel port-panel"><div class="cover ${artwork(p)}">
    <div class="status">${I(here ? 'Anchor' : 'MapPin', 15)} ${title}</div>
    <div class="place"><h1>${p.name}</h1><span>${p.region}</span></div>
    ${!here && !v ? iconBtn('cancel', 'X', '取消选港') : ''}
  </div><div class="pad">
    ${
      here
        ? `<div class="subheading"><b>港口特产</b>${action('trade', '全部行情 ' + I('ChevronRight', 14), 'link')}</div>
      <div class="specials">${tradeList}</div>
      <div class="actions">${action('trade', I('Store', 19) + '进入交易所', 'btn gold') + action('routes', I('Route', 19) + '规划航线', 'btn')}</div>`
        : routeInfo()
    }
  </div></section>
  ${action(
    'fleet',
    `<div class="subheading"><b>${I('ShipWheel', 19)} 我的舰队</b><span>${f.ships.length} 艘 ${I('ChevronRight', 16)}</span></div>
  <div class="fleet-summary"><div id="model"></div><div><strong>${f.ships[0].name}</strong><div class="hp"><span>耐久</span> ${f.hp} / ${f.maxHp}</div>${meter(f.hp, f.maxHp)}</div></div>
  <div class="fleet-stats"><span>${I('Wind', 17)} 航速 <b>${f.speed} 节</b></span><span>${I('Swords', 16)} 战力 <b>${f.power}</b></span></div>`,
    'panel fleet-panel',
    !!v
  )}`
  thumb($('#model'), f.ships[0].id)
  $('footer').innerHTML = v
    ? `<div class="timer">${I('Ship', 19)} <b>${local().name} ${I('ArrowRight', 16)} ${p.name}</b><div class="divider"></div>${action('pause', I(paused ? 'Play' : 'Pause', 17), '', false, paused ? '继续' : '暂停')}${[1, 2, 4].map((n) => action('speed:' + n, n + '×', speed === n && !paused ? 'active' : '')).join('')}</div>`
    : `<div class="hint"><span>${I('Globe', 15)} 拖动旋转</span><span>${I('Search', 15)} 滚轮缩放</span><span>${I('MapPin', 15)} 点击港口规划航线</span></div>`
  world.set(s, selected, journey, opts)
  if (cruise)
    cruiseHud.innerHTML = `<div><h3>${I('ShipWheel', 21)} ${v ? local().name + ' → ' + p.name : '船队巡航'}</h3><span id="cruise-meta">${f.ships[0].name}　·　${f.speed} 节</span></div>${action('globe', I('Earth') + '返回海图', 'btn')}`
  if (v) updateProgress()
}
function routeInfo() {
  const p = byId[selected],
    j = journey,
    s = state,
    v = s.voyage
  let profit = -j.fee
  const held = goods.filter((g) => s.cargo[g.id])
  for (const g of held)
    profit +=
      s.cargo[g.id] * (quote(s, p.id, g.id, (v ? v.start : s.day) + j.days).sell - s.average[g.id])
  return `<div class="subheading"><b>${local().name} ${I('ArrowRight', 14)} ${p.name}</b> <span class="${p.risk === 'high' ? 'red' : ''}">风险 · ${risks[p.risk]}</span></div>
 <div class="route-meta"><span>航程 <b>${fmt(j.nm)} 海里</b></span><span>航期 <b>${j.days} 天</b></span>
 <span>补给 ${cash(j.fee)}</span><span>科研 ${gem(j.science)}</span></div>
 ${
   v
     ? `<div class="sailing"><div><span>${paused ? '已暂停' : '正在航行'}</span><b id="percent"></b></div>${meter(v.progress, 1)}</div><div class="actions pilot">${action('center', I('LocateFixed') + '定位', 'btn') + action('cruise', I('Waves') + '随船视角', 'btn gold')}</div>`
     : `<div class="estimate">${held.length ? '预计净利 <b class="' + (profit > 0 ? 'green' : 'red') + '">' + (profit > 0 ? '+' : '') + fmt(profit) + ' 金币</b>' : '尚未装货，可在起航前采购'}</div>
 <div class="actions">${action('depart', I('Navigation') + (s.cash < j.fee ? '补给金不足' : '确认起航'), 'btn gold', s.cash < j.fee) + action('trade', I('Store') + '起航前采购', 'btn')}</div>`
 }`
}
function updateProgress() {
  const n = Math.floor(100 * state.voyage.progress) + '%'
  if (cruise)
    $('#cruise-meta').textContent =
      (paused ? '已暂停' : '正在航行') +
      '  ' +
      n +
      '  ·  剩余 ' +
      fmt((1 - state.voyage.progress) * journey.nm) +
      ' 海里'
  $('#percent').textContent = n
  $('.sailing i').style.width = n
  $('#date').textContent = date(state).replaceAll('.', ' / ')
}

const titles = {
  awards: ['Crown', '商会成就'],
  trade: ['Store', '港口交易所'],
  routes: ['Route', '规划航线'],
  fleet: ['ShipWheel', '舰队与船坞'],
  tech: ['Telescope', '科技发展'],
  log: ['ScrollText', '航海日志'],
  battle: ['Swords', '海空战役'],
  settings: ['Settings', '游戏设置'],
  help: ['BookOpen', '航海指南'],
  reset: ['TriangleAlert', '重新启航'],
  danger: ['Flag', '海上遭遇'],
  result: ['Flag', '战斗报告'],
  sellship: ['Ship', '转售船只'],
}
let sellIndex = 0
const panes = {
  awards: awardsScreen,
  trade: market,
  routes: destinations,
  fleet: shipyard,
  tech: techScreen,
  log: logbook,
  battle: battles,
  settings: settingsScreen,
  help: guide,
  danger: encounter,
  result: debrief,
  reset: () =>
    `<p>重新从 1500 年的广州开始，现有商会、船队与航行记录将被覆盖。</p><div class="split">${action('settings', '保留存档', 'btn') + action('resetnow', '确认重新启航', 'btn gold')}</div>`,
  sellship: () => {
    const f = fleet(state).ships[sellIndex]
    return `<p>将第 ${sellIndex + 1} 艘船「${f.name}」转售给船坞，可获得 ${cash(salvage(f))}。</p><div class="split">${action('fleet', '取消', 'btn') + action('sellnow', '确认转售', 'btn gold')}</div>`
  },
}
function modal(id = '', preserve = false) {
  if (!id && state.voyage?.alert) id = 'danger'
  const old = preserve ? $('.win-body')?.scrollTop || 0 : 0,
    oldList = preserve ? $('.type-list')?.scrollTop || 0 : 0
  sheet = id
  dlg.hidden = !id
  for (const b of document.querySelectorAll('nav button'))
    b.classList.toggle('on', b.dataset.do === (sheet || 'world'))
  if (!id) {
    dlg.innerHTML = ''
    return
  }
  const [ic, title] = titles[id]
  dlg.innerHTML = `<div class="window window-${id}" role="dialog" aria-modal="true" aria-label="${title}">
  <div class="win-head"><h2>${I(ic, 23)}${title}</h2>${id === 'danger' ? '' : iconBtn('close', 'X', '关闭')}</div>
  <div class="win-body">${panes[id]()}</div></div>`
  $('.win-body').scrollTop = old
  if (id === 'fleet') {
    $('.type-list').scrollTop = oldList
    preview($('#showroom'), selectedShip)
  }
  if (id === 'trade') renderOrder()
}
function refresh(note) {
  if (journey && !state.voyage) journey = plan(state, selected)
  save()
  render()
  if (sheet) modal(sheet, true)
  if (note) notify(note)
}
function market() {
  const s = state,
    f = fleet(s),
    p = local()
  const list = goods
    .slice()
    .sort(
      (a, b) =>
        Number(p.goods.includes(b.id)) -
        Number(p.goods.includes(a.id)) +
        (side === 'sell' ? (Number(!!s.cargo[b.id]) - Number(!!s.cargo[a.id])) * 3 : 0)
    )
  return `<div class="strip"><b>${I('Anchor')} ${p.name}港</b>${cash(s.cash)}<span>货舱 ${f.load} / ${f.cap}</span></div>
 ${s.cash < 1500 && !f.load ? action('relief', '承接港内运输 · 耗时 7 天，获得 1,500 金币', 'btn full rescue') : ''}
 <div class="market">
  <div><div class="market-row th"><span>商品</span><span>库存</span><span>买入</span><span>卖出</span><span>持有</span></div>
  ${list
    .map((g) => {
      const q = quote(s, p.id, g.id)
      return action(
        'good:' + g.id,
        `<span>${item(g.slot, 31)} ${g.name}${p.goods.includes(g.id) ? '<i>特产</i>' : ''}</span><span>${q.stock}</span><span class="gold-text">${q.buy}</span><span class="green">${q.sell}</span><b>${s.cargo[g.id] || '—'}</b>`,
        'market-row ' + (g.id === selectedGood ? 'current' : '')
      )
    })
    .join('')}</div>
   <section id="order" class="subpanel"></section>
 </div>`
}
function renderOrder() {
  const s = state,
    g = ware[selectedGood],
    q = quote(s, s.port, g.id),
    max = limit(s, g.id, side),
    buy = side === 'buy'
  const goal = journey ? byId[selected] : null
  qty = max ? Math.max(1, Math.min(max, qty)) : 0
  const price = q[side]
  const best = ports
    .filter((p) => p.id !== s.port)
    .map((p) => {
      const j = plan(s, p.id)
      return { p, j, n: quote(s, p.id, g.id, s.day + j.days).sell }
    })
    .sort((a, b) => (b.n - a.n) * Math.max(qty, s.cargo[g.id] || 0, 15) + a.j.fee - b.j.fee)[0]
  const dest = goal || best.p,
    info = journey || best.j,
    forecast = quote(s, dest.id, g.id, s.day + info.days).sell
  const disabledText = buy
    ? fleet(s).cap === fleet(s).load
      ? '货舱已满'
      : !q.stock
        ? '已售罄'
        : '金币不足'
    : '尚未持有'
  $('#order').innerHTML =
    `<div class="seg">${action('side:buy', '买入', buy ? 'active' : '') + action('side:sell', '卖出', !buy ? 'active' : '')}</div>
 <h3>${item(g.slot, 49)} ${g.name}</h3>
 <div class="line"><span>${buy ? '进货单价' : '售出单价'}</span>${cash(price)}</div>
 <div class="line"><span>${buy ? '可购买' : '持有数量'}</span><b>${max} 件</b></div>
 <div class="amount">${action('qty:-1', I('Minus', 15), '', qty < 2)}<input id="amount" inputmode="numeric" type="number" min="1" max="${max}" value="${qty}" aria-label="交易数量" ${max ? '' : 'disabled'}>${action('qty:1', I('Plus', 15), '', qty >= max) + action('max', '全部', '', !max)}</div>
 <div class="line total"><span>${buy ? '支出' : '收入'}</span><b class="gold-text" id="sum">${fmt(qty * price)} 金币</b></div>
 ${action('commit', max ? (buy ? '确认买入' : '确认卖出') : disabledText, 'btn gold full', !max)}
 <div class="forecast">${
   !buy && s.cargo[g.id]
     ? `<span>持仓均价 ${fmt(s.average[g.id])}</span><br>每件利润 <b class="${price >= s.average[g.id] ? 'green' : 'red'}">${fmt(price - s.average[g.id])} 金币</b>`
     : `${goal ? '目的港' : '建议销往'} · ${action('pick:' + dest.id, dest.name + I('ChevronRight', 13), 'link gold-text')}<br>到港预估售价 <b class="green">${forecast} 金币 / 件</b>`
 }</div>`
}
function destinations() {
  const s = state,
    f = fleet(s),
    loaded = goods.filter((g) => s.cargo[g.id])
  const choices = ports
    .filter((p) => p.id !== s.port)
    .map((p) => ({ p, j: plan(s, p.id) }))
    .sort((a, b) => a.j.nm - b.j.nm)
  return `<div class="strip"><b>${I('Anchor')} 从${local().name}出发</b><span>${f.speed} 节 · ${f.load} 件货物</span><label class="search">${I('Search', 16)}<input id="search" placeholder="搜索港名或地区"></label></div>
 <div class="destination th"><span>目的港</span><span>航程</span><span>航期</span><span>风险</span><span>${loaded.length ? '预计净利' : '补给费'}</span><span></span></div><div class="destinations">
 ${choices
   .map(({ p, j }) => {
     let profit = -j.fee
     for (const g of loaded)
       profit += s.cargo[g.id] * (quote(s, p.id, g.id, s.day + j.days).sell - s.average[g.id])
     return action(
       'pick:' + p.id,
       `<span>${p.name}<small>${p.region}</small></span><span>${fmt(j.nm)} 海里</span><span>${j.days} 天</span><span class="${p.risk === 'low' ? 'green' : p.risk === 'high' ? 'red' : ''}">${risks[p.risk]}</span><b class="${loaded.length ? (profit < 0 ? 'red' : 'green') : 'gold-text'}">${loaded.length ? (profit > 0 ? '+' : '') + fmt(profit) : fmt(j.fee)}</b>${I('ChevronRight', 15)}`,
       'destination'
     )
   })
   .join('')}<p id="no-port" hidden>没有匹配的港口。</p></div>`
}
function shipyard() {
  const s = state,
    t = hulls[selectedShip],
    f = fleet(s),
    cost = repairCost(s),
    locked = t.era > s.era
  return `<div class="strip">${cash(s.cash)} <span>船位 ${f.ships.length} / 4</span><span>总载重 ${f.cap}</span><span>战力 ${f.power}</span></div>
 <div class="yard">
  <div class="type-list">${shipTypes.map((x) => action('model:' + x.id, `<span>${x.name}<small>${eras[x.era].name}</small></span>${I(x.era > s.era ? 'Lock' : 'ChevronRight', 15)}`, x.id === selectedShip ? 'current' : '')).join('')}</div>
  <div class="preview subpanel">
   <div id="showroom"></div><div class="rotate-tip">${I('RotateCcw', 14)} 拖动查看</div>
   <div class="spec"><h3>${t.name}</h3><div class="split">${cash(t.price)} ${action('build', locked ? eras[t.era].name + '解锁' : f.ships.length >= 4 ? '船位已满' : s.cash < t.price ? '金币不足' : '建造入列', 'btn gold', locked || f.ships.length >= 4 || s.cash < t.price)}</div>
   <div class="metrics">${[
     ['载货', t.cap],
     ['航速', t.speed + ' 节'],
     ['耐久', t.maxHp],
     ['战力', t.power],
   ]
     .map(([k, v]) => '<span>' + k + '<b>' + v + '</b></span>')
     .join('')}</div></div>
  </div>
 </div>
 <div class="line yard-title"><b>在役舰船</b>${action('cruise', I('Waves', 17) + '随船巡航', 'link gold-text')} ${action('repair', I('Wrench', 16) + (cost ? '全部修复 · ' + fmt(cost) + ' 金币' : '耐久完好'), 'link gold-text', cost === 0 || cost > s.cash)}</div>
 <div class="roster">${f.ships.map((ship, i) => `<div class="line">${action('model:' + ship.id, ship.name)}<span>${ship.hp} / ${ship.maxHp}</span> ${action('sellship:' + i, '转售', 'link', f.ships.length < 2)}</div>`).join('')}</div>
 <p class="muted">整队航速由最慢的船决定，最后一艘船需留在船队。</p>`
}
function techScreen() {
  const s = state,
    next = eras[s.era + 1]
  return `<div class="strip"><b>${eras[s.era].name}</b>${gem(s.tech)}${cash(s.cash)}</div>
 <div class="timeline">${eras.map((e) => `<div class="stage ${e.level <= s.era ? 'unlocked' : ''} ${e.level === s.era ? 'now' : ''}">${I(eraIcons[e.level], 28)}<small>${e.year}</small><b>${e.name}</b><span>${shipTypes[2 * e.level].name}<br>${shipTypes[2 * e.level + 1].name}</span></div>`).join('')}</div>
 <section class="next subpanel">${
   next
     ? `<div><h3>${next.name}</h3><p>${next.desc}</p>${gem(next.cost)}　${cash(next.price)}</div>
 ${action('advance', I('ArrowRight') + '迈入下一时代', 'btn gold', !!s.voyage || s.tech < next.cost || s.cash < next.price)}`
     : '<div><h3>星海时代</h3><p>所有舰型已开放。继续探索世界，完成全球通商。</p></div>'
 }</section>
 ${improvements
   .map((name, i) => {
     const level = s.upgrades[i],
       cost = 20 * (level + 1)
     return `<div class="improve"><b>${name} <small>${level} / 3</small></b><span>${['载货量 +15%', '航速 +15%', '战力 +18%'][i]}</span>${action('upgrade:' + i, level >= 3 ? '已满级' : gem(cost) + '升级', 'btn', !!s.voyage || level >= 3 || s.tech < cost)}</div>`
   })
   .join('')}<p class="muted">探索新港和战斗胜利可获得科研点。升级在港内进行，费用从余额中扣除。</p>`
}
function awardsScreen() {
  return `<div class="line"><b>商会声望　${state.fame}</b>${action('log', '航海日志' + I('ChevronRight', 14), 'link')}</div>
 <div class="awards">${achievements(state)
   .map(
     (g) =>
       `<section class="award"><div><b>${g.name}</b> <small>${g.desc}</small><div>${cash(g.cash)}　${gem(g.tech)}</div></div>${action('claim:' + g.i, g.done ? '已领取' : g.ready ? (state.voyage ? '靠港领取' : '领取奖励') : '未达成', 'btn ' + (g.ready && !g.done ? 'gold' : ''), !g.ready || g.done || !!state.voyage)}</section>`
   )
   .join('')}</div>`
}
function logbook() {
  const s = state
  return `<div class="metrics">${[
    ['到访港口', s.visits.length + ' / ' + ports.length],
    ['累计海里', fmt(s.miles)],
    ['贸易毛利', fmt(s.profit)],
    ['战役胜利', s.wins],
  ]
    .map(([k, v]) => '<span>' + k + '<b>' + v + '</b></span>')
    .join('')}</div>
  <div class="line guild"><span>${I('Crown', 18)} ${rank(s).name} · 补给费减免 ${rank(s).savings}%</span>${action('awards', (hasAwards() ? '领取奖励' : '商会成就') + I('ChevronRight', 14), 'link gold-text')}</div>
  <div class="book">${s.logs.map((x) => '<div><time>' + x.date + '</time><span>' + x.text + '</span></div>').join('')}</div>`
}

function battles() {
  const f = fleet(state)
  return `<div class="strip"><b>${eras[state.era].name}</b><span>耐久 ${f.hp} / ${f.maxHp}</span><span>战力 ${f.power}</span></div>
 <div class="missions">${Object.entries(diffNames)
   .map(([id, n], i) => {
     const r = reward(state, id)
     return `<div class="mission subpanel"><div><h3>${I(['Anchor', 'Waves', 'Swords'][i], 21)} ${n}</h3><p>${diffDesc[id]} · ${['简单', '普通', '困难'][i]}</p>${cash(r.cash)}　${gem(r.tech)}</div>${action('fight:' + id, '出战', 'btn ' + (i ? '' : 'gold'))}</div>`
   })
   .join('')}</div>
 <p class="muted">实战会损耗耐久。获胜可领取上列奖励，失利扣除 6% 金币。航空时代起可呼叫舰载机。</p>
 <div class="drill"><h3>${I('Plane', 19)} 海空演习</h3><p>借用演习舰队体验空中交战，演习结果不计入存档。</p>
 <div class="split">${action('demo:2', '航空时代 · 航母编队', 'btn') + action('demo:4', '星海时代 · 未来舰队', 'btn')}</div></div>`
}
function encounter() {
  return `<h3>${I('TriangleAlert')} 前方发现劫掠船</h3><p>前往${byId[selected].name}的航路被封锁。迎战可获得金币和科研，绕行将多花 3 天。</p>
 <div class="split">${action('avoid', '绕行避战', 'btn') + action('fight:' + (byId[selected].risk === 'high' ? 'normal' : 'easy'), '迎战', 'btn gold')}</div>`
}
function debrief() {
  const { report, rewards, practice: trial } = summary
  return `<div class="report">
  ${I(report.result === 'win' ? 'Crown' : 'ShipWheel', 54)}
  <h2>${{ win: '战斗胜利', loss: '舰队失利', retreat: '已撤离战场' }[report.result]}</h2>
  <p>${trial ? '演习结束 · 未计入存档' : '击退 ' + report.kills + ' 艘敌舰 · 舰队耐久损失 ' + fmt(report.damage.reduce((s, n) => s + n, 0))}</p>
  ${trial ? '' : '<div>' + cash(rewards.cash) + '　' + gem(rewards.tech) + '</div>'}
  ${action('close', state.voyage ? '继续航行' : '返回海图', 'btn gold full')}</div>`
}
function settingsScreen() {
  return `<div class="line">${action('help', I('CircleHelp') + '航海指南', 'link gold-text')}${action('awards', I('Crown') + '商会成就', 'link gold-text')}</div>
 <div class="prefs">${[
   ['sound', '游戏音效'],
   ['lanes', '显示贸易航线'],
   ['clouds', '显示动态云层'],
 ]
   .map(
     ([id, txt]) =>
       `<div class="line">${txt} ${action('toggle:' + id, opts[id] ? '开' : '关', 'switch ' + (opts[id] ? 'on' : ''))}</div>`
   )
   .join('')}</div>
 <p>进度自动保存在本机浏览器。重新启航会清除当前进度。</p>
 <div class="split">${action('reset', I('RotateCcw', 16) + '重新启航', 'btn') + action('save', I('Check', 16) + '保存进度', 'btn gold')}</div>
 <details class="credits"><summary>地图数据与开源许可</summary>
 <p>地表与海底地貌来自 NASA Earth Observatory 的 Blue Marble。高程源自 GEBCO，云层为 Live Cloud Maps 快照。航线、年代与商品价格仅供游戏模拟。</p>
 <pre>${notices.replaceAll('&', '&amp;').replaceAll('<', '&lt;')}</pre></details>`
}
function guide() {
  return `<div class="help">
 <h3>从广州开出第一艘船</h3>
 <p>进入交易所，买入 40 件丝绸。点击海图上的马尼拉，确认起航。到港后回到交易所，切换「卖出」，选择丝绸和数量即可成交。</p>
 <h3>怎样找到好生意</h3>
 <p>港口特产旁的百分比表示与基准价的差距。价格会随日期和当地库存而变。装货后点「规划航线」，比较各港扣除补给费后的预计净利。记得留足补给金。</p>
 <h3>发展商会</h3>
 <p>到访新港、战胜对手可积攒科研。进入「科技」推进时代，或提升船队能力。进入「舰队」购买新船、转售慢船和修复耐久。在「日志」里领取商会成就奖励。声望达到 60、180、500 时，补给费分别减免 10%、20%、30%。到访全部 32 港并进入星海时代，达成最终成就。资金不足 1,500 且空舱时，可以在交易所承接港内运输。</p>
 <h3>迎击与撤离</h3>
 <p>点击战役可挑战敌舰，也可借用舰队体验海空演习。战斗中点击敌舰选择目标，Q 齐射，W 规避，E 抢修，R 空中支援，C 切换镜头。</p>
 <h3>海图操作</h3>
 <p>拖动旋转地球，滚轮或双指缩放，点击罗盘回到船队。航行时可按空格暂停或继续，按 1、2、4 切换速度。停港时日期停留在抵达日。</p></div>${action('close', '回到海图', 'btn gold full')}`
}
function combat(difficulty, trialEra) {
  const trial = trialEra != null,
    era = trial ? trialEra : state.era
  const ships = trial
    ? shipTypes
        .slice(era * 2, era * 2 + 2)
        .reverse()
        .map((t) => ({ ...t, hp: t.maxHp }))
    : fleet(state).ships
  isBattle = true
  sheet = ''
  dlg.hidden = true
  dlg.innerHTML = ''
  const root = $('#combat')
  root.hidden = false
  startBattle({
    root,
    renderer: world.renderer,
    ships,
    era,
    difficulty,
    sound: () => opts.sound,
    toggleSound,
    onFinish: (report) => {
      const rewards = trial ? null : resolveBattle(state, difficulty, report)
      summary = { report, rewards, practice: trial }
      root.hidden = true
      isBattle = false
      world.resize()
      save()
      render()
      modal('result')
    },
  })
}
function handle(code) {
  const [id, arg] = code.split(':'),
    s = state
  if (id === 'close') return modal()
  if (id === 'claim' && claim(s, Number(arg))) {
    audio(2)
    return refresh('奖励已入账')
  }
  if (id === 'relief' && relief(s)) return refresh('运输完成，获得 1,500 金币')
  if (id === 'cruise') {
    openCruise()
    return
  }
  if (id === 'globe') {
    closeCruise()
    return
  }
  if (id === 'world' || id === 'center' || id === 'cancel') {
    if (!s.voyage) pick(s.port)
    if (id !== 'cancel') world.center()
    return
  }
  if (id === 'in' || id === 'out') return world.magnify(id === 'in' ? 1.24 : 1 / 1.24)
  if (id === 'pick') {
    modal()
    pick(arg, true)
    return
  }
  if (id === 'sound') {
    toggleSound()
    render()
    return
  }
  if (id === 'toggle') {
    opts[arg] = !opts[arg]
    return refresh()
  }
  if (id === 'save') {
    if (save()) {
      modal()
      notify('进度已保存到本机')
    }
    return
  }
  if (id === 'resetnow') {
    state = initial()
    selected = state.port
    journey = null
    speed = 1
    paused = false
    selectedShip = 'junk'
    modal()
    refresh('新的航程从广州开始')
    world.center()
    return
  }
  if (id === 'trade') {
    if (s.voyage) return
    const loaded = goods.find((g) => s.cargo[g.id] > 0)
    side = loaded && !journey ? 'sell' : 'buy'
    selectedGood = side === 'sell' ? loaded.id : local().goods[0]
    qty = side === 'sell' ? s.cargo[selectedGood] : 10
  }
  if (id === 'fleet') selectedShip = s.ships[0].id
  if (id === 'sellship') {
    sellIndex = Number(arg)
    if (fleet({ ...s, ships: s.ships.filter((_, i) => i !== sellIndex) }).cap < fleet(s).load)
      return notify('请先出售超出剩余货舱容量的商品')
  }
  if (panes[id]) return modal(id)
  if (id === 'side' || id === 'good') {
    if (id === 'side') {
      side = arg
      if (side === 'sell' && !s.cargo[selectedGood])
        selectedGood = goods.find((g) => s.cargo[g.id])?.id || selectedGood
    } else selectedGood = arg
    qty = side === 'sell' ? s.cargo[selectedGood] || 0 : 10
    modal('trade', true)
    return
  }
  if (id === 'qty' || id === 'max') {
    qty = id === 'max' ? limit(s, selectedGood, side) : qty + Number(arg)
    renderOrder()
    return
  }
  if (id === 'commit') {
    qty = Number($('#amount').value)
    if (!trade(s, selectedGood, side, qty)) return notify('请输入可交易的整数数量')
    audio(1)
    return refresh(
      '已' + (side === 'buy' ? '买入' : '卖出') + ' ' + ware[selectedGood].name + ' × ' + qty
    )
  }
  if (id === 'depart') {
    if (s.voyage || s.port === selected) return
    journey = plan(s, selected)
    if (!depart(s, selected)) return notify('补给金不足，请出售部分货物')
    paused = false
    audio(2)
    world.focus(local().id, true)
    return refresh()
  }
  if (id === 'speed' || id === 'pause') {
    if (id === 'speed') {
      speed = Number(arg)
      paused = false
    } else paused = !paused
    render()
    return
  }
  if (id === 'model') {
    selectedShip = arg
    modal('fleet', true)
    return
  }
  if (['build', 'sellnow', 'repair'].includes(id)) {
    if (dock(s, id === 'sellnow' ? 'sell' : id, id === 'sellnow' ? sellIndex : selectedShip)) {
      if (id === 'sellnow') sheet = 'fleet'
      audio(1)
      return refresh({ build: '新船已入列', sellnow: '船只已转售', repair: '船队已完全修复' }[id])
    }
    return notify('当前无法进行这项操作')
  }
  if (id === 'advance' || id === 'upgrade') {
    if (research(s, id === 'advance' ? 'era' : Number(arg))) {
      audio(2)
      return refresh(id === 'advance' ? '迈入' + eras[s.era].name : '船队能力已升级')
    }
  }
  if (id === 'fight') return combat(arg)
  if (id === 'demo') return combat('normal', Number(arg))
  if (id === 'avoid') {
    s.voyage.alert = false
    s.voyage.start += 3
    s.day += 3
    record(s, '船队绕行避战，额外耗时 3 天')
    modal()
    refresh()
  }
}
document.addEventListener('click', (e) => {
  if (isBattle) return
  if (e.target === dlg) return modal()
  const button = e.target.closest('[data-do]')
  if (!button || button.disabled) return
  audio()
  handle(button.dataset.do)
})
dlg.addEventListener('input', (e) => {
  const input = e.target
  if (input.id === 'amount') {
    qty = Number(input.value)
    $('#sum').textContent = fmt(qty * quote(state, state.port, selectedGood)[side]) + ' 金币'
    $('[data-do="commit"]').disabled =
      !Number.isInteger(qty) || qty < 1 || qty > limit(state, selectedGood, side)
  }
  if (input.id === 'search') {
    const list = [...document.querySelectorAll('.destinations button')]
    for (const b of list) b.hidden = !b.textContent.includes(input.value.trim())
    $('#no-port').hidden = list.some((b) => !b.hidden)
  }
})
window.addEventListener('keydown', (e) => {
  if (isBattle) return
  if (e.key === 'Escape') {
    if (cruise) closeCruise()
    else if (sheet) modal()
    else if (!state.voyage) pick(state.port)
    return
  }
  if (sheet || e.ctrlKey || e.metaKey || e.altKey) return
  if (e.code === 'Space' && state.voyage) {
    e.preventDefault()
    handle('pause')
  }
  if (['1', '2', '4'].includes(e.key) && state.voyage) handle('speed:' + e.key)
  if (e.key === '+' || e.key === '=') handle('in')
  if (e.key === '-') handle('out')
})
window.addEventListener('resize', () => {
  if (!isBattle) {
    world.resize()
    cruise?.resize()
  }
})
window.addEventListener('pagehide', save)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) save()
})
let last = 0,
  saveAt = 0,
  screenAt = 0
function frame(ms) {
  requestAnimationFrame(frame)
  if (document.hidden || isBattle || ms - last < 15) return
  const dt = Math.min(0.15, (ms - last) * 0.001)
  last = ms
  if (sheet === 'fleet') spin(dt)
  if (sheet && ms - screenAt < 100) return
  if (!sheet && state.voyage && !paused) {
    const event = tick(state, dt * speed, journey)
    if (event === 'arrived') {
      closeCruise()
      const j = journey
      journey = null
      selected = state.port
      world.center()
      audio(2)
      refresh('抵达' + local().name + '港 · 科研 +' + j.science + '，声望 +' + (j.fresh ? 12 : 4))
    } else if (event === 'danger') {
      closeCruise()
      save()
      modal('danger')
    } else {
      updateProgress()
      if (ms - saveAt > 1100) {
        save()
        saveAt = ms
      }
    }
  }
  if (cruise) {
    cruise.draw(paused && state.voyage ? 0 : dt)
    return
  }
  world.draw(ms / 1000, Math.min(0.2, (ms - screenAt) / 1000), state.voyage?.progress)
  screenAt = ms
}
render()
world.resize()
if (state.port !== 'guangzhou') world.center()
if (state.voyage?.alert) modal('danger')
document.body.append($('#notice'))
requestAnimationFrame(frame)

function surf() {
  if (!ctx || !opts.sound) return
  const buf = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate),
    samples = buf.getChannelData(0)
  let z = 0
  for (let i = 0; i < samples.length; i++) {
    z = (z + 0.039 * (2 * Math.random() - 1)) * 0.98
    samples[i] = z
  }
  const src = ctx.createBufferSource(),
    level = ctx.createGain(),
    lfo = ctx.createOscillator(),
    amt = ctx.createGain()
  src.buffer = buf
  src.loop = true
  level.gain.value = 0.05
  lfo.frequency.value = 0.167
  amt.gain.value = 0.032
  lfo.connect(amt).connect(level.gain)
  src.connect(level).connect(ctx.destination)
  lfo.start()
  src.start()
  seaSound = () => {
    level.gain.setTargetAtTime(0, ctx.currentTime, 0.1)
    src.stop(ctx.currentTime + 0.5)
    lfo.stop(ctx.currentTime + 0.5)
  }
}
function openCruise() {
  if (cruise) return
  modal()
  cruise = createCruise(world.renderer, fleet(state).ships)
  world.setCamera(cruise)
  document.body.classList.add('at-sea')
  surf()
  render()
}
function closeCruise() {
  if (!cruise) return
  seaSound?.()
  seaSound = null
  cruise.dispose()
  cruise = null
  document.body.classList.remove('at-sea')
  world.setCamera(null)
  world.resize()
}
