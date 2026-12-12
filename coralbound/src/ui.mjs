import { ports } from './islands.mjs'
import { distance } from './navigation.mjs'
import { gearIcon, salvageIcon } from './diverIcons.mjs'
import { goggles } from './goggles.mjs'
import { tau, resources, terrain, salvage } from './world.mjs'
import { icon } from './icons.mjs'
export const names = {
  BambooBundle: '竹材',
  Wood: '漂流木',
  Stone: '石块',
  Coconut: '椰子',
  Fish: '鲜鱼',
  Oyster: '珍珠',
  Firepit: '营火',
  Still: '集水器',
  Hut: '庇护所',
  Beacon: '求救信标',
  Turtle: '绿海龟',
  Manta: '蝠鲼',
  Shark: '礁鲨',
  Clownfish: '小丑鱼',
  Butterflyfish: '蝴蝶鱼',
  Tang: '蓝倒吊',
  Jellyfish: '水母',
}
export const recipes = {
  Firepit: ['靠近取暖恢复生命，也能烤鱼充饥。', { Wood: 3, Stone: 2 }, 0.85],
  Hut: ['休息至次日清晨，成为新的复苏点。', { Wood: 6, Stone: 2 }, 1.96],
  Still: ['收集露水，每 30 秒可饮用一次。', { Wood: 3, Stone: 1, Coconut: 1 }, 1.05],
  Beacon: ['借珍珠反射火光，点亮信标呼叫救援。', { Wood: 5, Stone: 3, Oyster: 3 }, 1.05],
}
export const items = ['Wood', 'Stone', 'Coconut', 'Fish', 'Oyster', 'BambooBundle']
export const $ = (id) => document.getElementById(id)
const svg = (d, attrs = '') =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ' +
  attrs +
  '>' +
  d +
  '</svg>'
const glyph = {
  globe: svg(
    '<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.5" ry="10"/><path d="M2 12h20M4.5 5.5Q12 9 19.5 5.5M4.5 18.5Q12 15 19.5 18.5"/>',
  ),
  storm: svg('<path d="M6 15a4.5 4.5 0 0 1 0-9 6.6 6.6 0 0 1 12.2 1.3 4 4 0 0 1 .3 7.9 M12 10l-3 7h5l-2 5"/>'),
  vessel: svg('<path d="M12 3v12H3L12 3ZM15 6v9h6ZM2 18h20l-4 3H6Z" fill="currentColor"/>'),
  bubble: svg('<circle cx="10" cy="13" r="8"/><path d="M5 13q0-4 4-4"/><circle cx="18.5" cy="5" r="2.8"/>'),
  toss: svg('<path d="m2 19 3-7 6-1 4 6-2 4H5Z" fill="currentColor"/><path d="M6 8Q13-1 22 8m-1-4 1 4-4 1"/>'),
  first: svg(
    '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12Z"/><circle cx="12" cy="12" r="3.1" fill="currentColor"/>',
  ),
  third: svg('<path d="M2 8h4l2-3h8l2 3h4v12H2Z"/><circle cx="12" cy="13.5" r="4"/>'),
  mask: svg('<path d="M2 8q0-2 3-2h14q3 0 3 2v6q0 3-3 3h-3l-4-4-4 4H5q-3 0-3-3zM12 6v7M6 10l1-1m10 1 1-1"/>'),
  sun: svg(
    '<circle cx="12" cy="12" r="5" fill="currentColor"/><path d="M12 1v2M12 21v2M1 12h2M21 12h2M4 4l1.6 1.6M18.4 18.4 20 20M20 4l-1.6 1.6M5.6 18.4 4 20"/>',
  ),
  moon: svg('<path d="M20 16A9 9 0 0 1 9 3a9.5 9.5 0 1 0 11 13" fill="currentColor"/>'),
  sound: svg(
    '<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 9a5 5 0 0 1 0 6M19 6.2a9 9 0 0 1 0 11.6"/>',
  ),
  mute: svg('<path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="m16 10 5 5m-5 0 5-5"/>'),
  pause: svg('<path d="M8.5 6v12m7-12v12" stroke-width="4"/>'),
  book: svg('<path d="M12 6q-4-3-10-1v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14M5 9h3M5 12h3M16 9h3M16 12h3"/>'),
  hammer: svg(
    '<path d="m3.5 18.4 9.2-9.2 2.5 2.5L6 21a1.8 1.8 0 0 1-2.5-2.6ZM7.1 5c4.5-4.4 8.1-2.2 10.2-.1l2 2-.1 1.2 2.6 1.2-4 4-1.4-2.5-1.4.1-4-4.4z" fill="currentColor" stroke-width=".8"/>',
  ),
  hp: svg('<path d="M12 21 3.7 13C-2 7.3 5.9-.5 12 6c6.1-6.5 14 1.3 8.3 7Z" fill="currentColor" stroke="none"/>'),
  food: svg(
    '<path d="M6 15c-2-3 2-7 5-10 5-5 13 3 8 8-3 3-7 7-10 5Z" fill="currentColor"/><path d="m7 17-3 3m-2-1 3 3" stroke-width="3"/><path d="M11 10q3-4 5-3" stroke="#fff1b8"/>',
  ),
  water: svg(
    '<path d="M12 2C9 7 4.8 11 4.8 15a7.2 7.2 0 1 0 14.4 0c0-4-4.2-8-7.2-13Z" fill="currentColor" stroke="none"/><path d="M8 15q0 3 3 3.5" stroke="white"/>',
  ),
  flag: svg('<path d="M5 21V4m0 1c5-5 8 4 15-1l-1 10c-7 5-9-4-14 0" fill="currentColor" stroke-width="1.4"/>'),
  close: svg('<path d="m5 5 14 14M19 5 5 19"/>'),
}
const emblem = `<svg viewBox="0 0 64 64" id="emblem">
 <circle cx="32" cy="32" r="30" fill="#062c37" fill-opacity=".55" stroke="#ffedbf" stroke-width="1.5"/>
 <circle cx="42" cy="25" r="8.5" fill="#ffcb65"/>
 <path fill="#fff4d6" d="M20 43q10-10 8-19-6 2-11 11-2-7 5-12-7 0-12 5 1-9 14-9-4-5-9-6 10-4 14 5 4-9 15-7l-10 8q10-1 12 8-7-5-14-4 8 5 5 12l-6-9q0 9-6 15 10-1 17 4H12q2-2 8-2Z"/>
 <path d="M12 49q4-2 11 0t11 0 11-1 7-1M22 54h15" stroke="#ffedbf" stroke-width="2" fill="none" stroke-linecap="round"/>
 </svg>`
export const key = (s) => '<kbd>' + s + '</kbd>'
export function init() {
  document.body.insertAdjacentHTML(
    'beforeend',
    `
 ${goggles}
 <div id="hud"><div id="cache" hidden></div><div id="reticle"></div>
 <div id="maskTitle">${glyph.mask} 潜水镜</div>
 <div id="brand">${emblem}<div><b>潮生岛</b><small>CORALBOUND</small></div></div>
 <div id="compass"><div id="ticks"></div><i></i></div>
 <div id="system"><div id="time"><span id="sun"></span><span id="day"></span><strong id="clock"></strong></div><button id="globe" data-do="globe" title="地球视角 (G)" aria-label="地球视角" aria-keyshortcuts="G">${glyph.globe}</button><button id="camera" data-do="camera" aria-keyshortcuts="V"></button><button aria-label="切换音效" title="音效" id="sound" data-do="sound">${glyph.sound}</button><button title="暂停 (Esc)" aria-label="暂停" data-do="pause">${glyph.pause}</button></div>
 <div id="goal"></div><div id="depth"></div><div id="danger"></div>
 <div id="status">${[
   ['hp', '生命'],
   ['food', '饱腹'],
   ['water', '水分'],
 ]
   .map(
     ([k, l]) =>
       `<div title="${l}" class="${k}">${glyph[k]}<div><i id="${k}"></i></div><strong id="${k}Num"></strong></div>`,
   )
   .join('')}</div>
 <div id="belt"><div id="inventory">${items.map((id, i) => `<button data-do="${id}" title="${names[id]}" aria-label="${names[id]}"><span>${i + 1}</span>${icon(id)}<b id="qty${id}">0</b></button>`).join('')}</div>
 <div id="help"><span>${key('WASD')} 移动</span><span>${key('V')} 视角</span><span>${key('E')} 互动</span><span>${key('Q')} 下潜</span></div></div>
 <button id="power" data-do="power" aria-keyshortcuts="F" hidden></button><div id="tools"><button data-do="map" title="海图与手册 (H)">${glyph.book}<span>手册</span>${key('H')}</button><button data-do="build" title="制作与建造 (B)">${glyph.hammer}<span>制作</span>${key('B')}</button></div>
 <div id="joystick"><i></i></div><div id="vertical"><button data-hold="Space">上浮</button><button data-hold="KeyQ">下潜</button></div>
 <div id="toast"></div><div id="actions"></div><div id="species"></div></div>
 <div id="overlay" hidden><section id="panel"></section></div>`,
  )
  let ticks = ''
  for (let i = -18; i < 90; i++)
    ticks += `<span style="left:${i * 18}px" class="${i % 9 === 0 ? 'large' : i % 3 === 0 ? 'mid' : ''}">${i % 9 === 0 ? ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][(i / 9 + 8) % 8] : ''}</span>`
  $('ticks').innerHTML = ticks
}
const set = (id, html) => {
  const el = $(id)
  if (el._html !== html) {
    el.innerHTML = html
    el._html = html
  }
}
export function hud(p, state, yaw, action, species, muted, view, placing, boats, cool) {
  let { inv, hour, built, won } = state
  if (document.body.dataset.view !== view || document.body.classList.contains('under') !== p.under) {
    document.body.dataset.view = view
    const button = $('camera'),
      alt = view === 'third' ? (p.under ? '潜水镜' : '第一人称') : '第三人称'
    button.title = '切换至' + alt + ' (V)'
    button.setAttribute('aria-label', button.title)
    set('camera', glyph[view])
  }
  document.body.classList.toggle('equipped', state.gear)
  $('reticle').classList.toggle('ready', !!action)

  for (const k of ['hp', 'food', 'water']) {
    $('' + k).style.width = p[k] + '%'
    set(k + 'Num', Math.ceil(p[k]))
    $(k).parentElement.parentElement.classList.toggle('low', p[k] < 20)
  }
  set('sound', muted ? glyph.mute : glyph.sound)
  set('sun', state.storm > 0.45 ? glyph.storm : hour % 24 > 6 && hour % 24 < 18 ? glyph.sun : glyph.moon)
  $('ticks').style.transform = 'translateX(' + -((((yaw / tau) % 1) + 1) % 1) * 1296 + 'px)'
  set('day', '第 ' + (Math.floor(hour / 24) + 1) + ' 天')
  set(
    'clock',
    [Math.floor(hour % 24), Math.floor((hour * 60) % 60)].map((n) => String(n).padStart(2, '0')).join(':'),
  )
  for (let i of items) set('qty' + i, inv[i])
  let task = ['Firepit', 'Hut', 'Beacon'].find((id) => !built.some((b) => b.name === id))
  let title = won
    ? '已获救 · 自由探索'
    : !task
      ? '点亮信标'
      : { Firepit: '搭建营火', Hut: '搭建庇护所', Beacon: '建造求救信标' }[task]
  let lines = won
    ? '海洋图鉴　' + state.seen.length + ' / 7'
    : !task
      ? '靠近信标发出求救信号'
      : Object.entries(recipes[task][1])
          .map(
            ([k, v]) =>
              `<div class="${inv[k] >= v ? 'done' : ''}"><i></i>${k === 'Oyster' ? '下潜采集' : '收集'}${names[k]}<b>${Math.min(inv[k], v)} / ${v}</b></div>`,
          )
          .join('')
  if (task && canBuild(state, task)) lines = '<div>打开建造菜单放置' + names[task] + '</div>'
  if (!state.gear && (p.swimming || state.salvaged || task === 'Beacon')) {
    title = '制作潜水装备'
    lines =
      '<div class="' +
      (inv.Coconut >= 2 ? 'done' : '') +
      '"><i></i>收集椰子<b>' +
      Math.min(2, inv.Coconut) +
      ' / 2</b></div><div class="' +
      (state.salvaged ? 'done' : '') +
      '"><i></i>打捞沉船物资<b>' +
      Number(state.salvaged) +
      ' / 1</b></div>'
    if (state.salvaged && inv.Coconut >= 2) lines = '<div>打开制作菜单组装装备</div>'
  }
  const aboard = state.riding >= 0,
    dest = ports[state.waypoint],
    arrived = aboard && dest && distance(p, dest) < 1.1
  const showPower = !aboard && !placing && (p.under || (!p.swimming && inv.Stone > 0))
  $('power').hidden = !showPower
  $('reticle').classList.toggle('aim', showPower)
  if (showPower) {
    set('power', (p.under ? glyph.bubble + '泡泡海螺' : glyph.toss + '投石') + key('F'))
    $('power').classList.toggle('cool', cool > 0)
  }
  if (aboard) {
    const heading = dest ? Math.atan2(dest.x - p.x, p.z - dest.z) - yaw : 0
    title = dest ? (arrived ? '抵达' : boats.pilot ? '驶向' : '目标 · ') + dest.name : '竹筏航行'
    lines =
      '<div class="sea-state">' +
      (state.storm > 0.45 ? '<em>风暴</em>' : state.storm > 0.04 ? '风浪' : '平静') +
      '<b>' +
      boats.speed.toFixed(1) +
      ' m/s</b></div>'
    lines += arrived
      ? '<div>竹筏已停稳，可以登岸</div>'
      : dest
        ? '<div><span class="bear" style="transform:rotate(' +
          heading.toFixed(2) +
          'rad)">➤</span>距泊位<b>' +
          Math.ceil(distance(p, dest)) +
          ' m</b></div>'
        : '<div>打开地球视角选岛</div>'
  }
  document.body.classList.toggle('aboard', aboard)
  set('goal', '<strong>' + (aboard ? glyph.vessel : glyph.flag) + title + '</strong>' + lines)
  document.body.classList.toggle('wet', p.swimming)
  document.body.classList.toggle('under', p.under)
  set(
    'depth',
    p.swimming
      ? `<strong>${Math.max(0, -p.y).toFixed(1)} m</strong>　氧气　${Math.ceil(p.air)}%<div><i style="width:${p.air}%"></i></div>`
      : '',
  )
  set(
    'danger',
    p.air < 23
      ? '氧气不足，按住空格上浮'
      : p.water < 15
        ? '口渴了，吃椰子或使用集水器'
        : p.food < 15
          ? '饥饿，吃椰子或在营火旁烤鱼'
          : '',
  )
  set(
    'actions',
    aboard
      ? (dest && !arrived
          ? '<button data-do="pilot">' + key('T') + (boats.pilot ? '手动驾驶' : '自动航行') + '</button>'
          : '<button data-do="globe">' + key('G') + '选岛</button>') +
          ' <button data-do="use">' +
          key('E') +
          (action || '下筏') +
          '</button>'
      : placing
        ? `<button data-do="use">${key('E')}${placing}</button> <button data-do="cancel">取消</button>`
        : action
          ? `<button data-do="use">${key('E')}${action}</button>`
          : p.swimming
            ? !state.gear
              ? '<button data-do="build">' + key('B') + '制作潜水装备</button>'
              : p.under
                ? '<span>按住 Q 下潜　空格上浮</span>'
                : '<span>按住 Q 下潜</span>'
            : '',
  )
  set('species', species)
}
export function canBuild(state, id) {
  return Object.entries(recipes[id][1]).every(([k, v]) => state.inv[k] >= v)
}
export function panel(mode, state) {
  const { inv } = state
  $('overlay').hidden = !mode
  if (!mode) return
  const row = (act, txt, primary = false) =>
    `<button data-do="${act}" class="wide ${primary ? 'primary' : ''}">${txt}</button>`
  let html = '',
    label = ''
  if (mode === 'build') {
    label = '制作与建造'
    const ready = state.salvaged && inv.Coconut >= 2
    const raftReady = inv.BambooBundle >= 4 && inv.Wood >= 2 && inv.Coconut >= 1
    const cost = Object.entries({ BambooBundle: 4, Wood: 2, Coconut: 1 })
      .map(
        ([id, n]) =>
          '<span class="' +
          (inv[id] < n ? 'missing' : '') +
          '">' +
          names[id] +
          ' ' +
          inv[id] +
          '/' +
          n +
          '</span>',
      )
      .join('')
    const raft =
      '<button class="recipe kit ' +
      (raftReady ? 'ready' : '') +
      '" data-do="raft">' +
      icon('Raft') +
      '<div><strong>竹筏</strong><p>捡两捆绿竹，在岸边制作并登筏。按 G 选岛。</p>' +
      cost +
      (raftReady ? '<b>制作</b>' : '') +
      '</div></button>'
    const suit = state.gear
      ? '<div class="kit-made">' + gearIcon + '<strong>潜水装备</strong>　已制成 · 含泡泡海螺</div>'
      : `<button data-do="craft" class="recipe kit ${ready ? 'ready' : ''}">${gearIcon}<div><strong>潜水装备</strong><p>含面镜、脚蹼和水下捕捞用的泡泡海螺。</p><span class="${inv.Coconut < 2 ? 'missing' : ''}">椰子 ${inv.Coconut}/2</span><span class="${state.salvaged ? '' : 'missing'}">沉船物资 ${Number(state.salvaged)}/1</span>${ready ? '<b>制作</b>' : ''}</div></button>` +
        (!state.salvaged
          ? '<button class="cache-help" data-do="map">' +
            salvageIcon +
            '在沉船旁的水面打捞橙色箱子 <strong>查看海图 ›</strong></button>'
          : '')
    html =
      '<p>点选装备即可制作。选择营地设施后可调整放置位置。</p>' +
      raft +
      suit +
      '<div class="recipes">' +
      Object.entries(recipes)
        .map(
          ([id, [info, cost]]) =>
            `<button data-do="${id}" class="recipe ${canBuild(state, id) ? 'ready' : ''}">${icon(id)}<div><strong>${names[id]}</strong><p>${info}</p>${Object.entries(
              cost,
            )
              .map(([k, v]) => `<span class="${inv[k] < v ? 'missing' : ''}">${names[k]} ${inv[k]}/${v}</span>`)
              .join('')}</div></button>`,
        )
        .join('') +
      '</div>'
  } else if (mode === 'map') {
    label = '群岛海图'
    html =
      '<div class="tabs"><button data-do="globe">地球视角</button><button data-do="map" class="focus">海图</button><button data-do="guide">求生手册</button></div><canvas id="chart" width="640" height="640"></canvas><div class="legend"><span>➤ 你的位置</span><span>▲ 营地设施</span><span>● 珍珠贝</span>' +
      (!state.gear && !state.salvaged ? '<span style="color:#ffbc65">◆ 物资箱</span>' : '') +
      '</div><h3>海洋图鉴　' +
      state.seen.length +
      ' / 7</h3><div class="fauna">' +
      fauna
        .map((f) => '<span class="' + (state.seen.includes(f) ? 'seen' : '') + '">' + names[f] + '</span>')
        .join('') +
      '</div>'
  } else if (mode === 'guide') {
    label = '求生手册'
    html =
      `<div class="tabs"><button data-do="globe">地球视角</button><button data-do="map">海图</button><button class="focus" data-do="guide">求生手册</button></div><div class="guide"><h3>在岛上生存</h3><p>用 WASD 或左下摇杆移动，按住 Shift 奔跑。拖动画面转向。按 V 或点右上角视角按钮切换第一、第三人称，第三人称下滚轮调节距离。靠近物品按 E 或点击提示收集。点击物品栏或按数字键 3 吃椰子，补充水分和饱腹。</p>
   <h3>潜入珊瑚礁</h3><p>先捡两个椰子。游到海图上标出的橙色箱子旁，按 E 打捞镜片和橡胶。按 B 选择潜水装备，制成后入水自动穿戴。深水中按住 Q 或下潜键进入潜水镜视角，按 V 切换第三人称。靠近鱼群按 E 捕鱼，在发光的贝壳处采珠。按住空格或上浮键恢复氧气。留意礁鲨和水母。</p>
   <h3>投石与泡泡海螺</h3><p>拾起石块，点击棕榈树或把树对准画面中心按 F，可打下椰子。每次消耗一块石头，同一棵树半天后重新结实。穿戴潜水装备后，在水下点击目标或按 F 施放气泡，可捕捉小鱼或困住礁鲨、水母 8 秒。</p>
   <h3>竹筏与风暴</h3><p>在沙滩找两捆绿竹、漂流木和椰子，靠近海岸按 B 制作竹筏，可重复制作。按 E 上下筏。按 G 打开地球视角，选岛并标记，回到海面按 T 自动航行。拖动转向，WASD 驾驶并接管自动航行。地球视角下 W 向北，D 向东。风暴会减速并把筏子推向一侧，留意礁石。首次登上外岛可领取物资。</p>
   <h3>建造与求救</h3><p>按 B 选择设施，在平坦干燥的地方按 E 确认，按 R 旋转。营火能恢复生命和烤鱼。庇护所可过夜，集水器能补水。建好营火、庇护所和信标后，在信标旁按 E 呼叫救援。</p></div>` +
      row('close', '继续探索', true)
  } else if (mode === 'pause' && state.trial) {
    label = '风暴试航'
    html =
      '<p>用 WASD 或摇杆驾驶，按 T 自动驶往椰湾岛，靠岸后按 E 登岛。试航进度不会保留，也不会影响求生存档。</p>' +
      row('close', '继续试航', true) +
      row('full', '进入完整求生游戏') +
      row('map', '海图与求生手册') +
      row('restart', '重新试航')
  } else if (mode === 'pause') {
    label = '游戏暂停'
    html =
      '<p>潮生岛　·　第 ' +
      (Math.floor(state.hour / 24) + 1) +
      ' 天</p>' +
      row('close', '继续游戏', true) +
      row('map', '海图与求生手册') +
      row('save', '保存进度') +
      row('reset', '重新开始')
  } else if (mode === 'reset') {
    label = '重新开始？'
    html = '<p>这将清除当前进度和营地。</p>' + row('close', '保留进度', true) + row('restart', '清除并重新开始')
  } else if (mode === 'lost') {
    label = '你失去了意识'
    html = '<p>海浪将你送回岸边。背包物资损失一部分，已建好的营地仍在。</p>' + row('respawn', '重新出发', true)
  } else if (mode === 'win') {
    label = '远方传来了汽笛声'
    html =
      `<div class="success">${icon('Beacon')}</div><p>第 ${Math.floor(state.hour / 24) + 1} 天，救援船看到了你的信号。<br>你已完成求生挑战，可以留下继续探索。</p>` +
      row('close', '继续探索', true) +
      row('reset', '新的旅程')
  }
  $('panel').innerHTML =
    `${mode === 'lost' ? '' : '<button class="x" data-do="close" aria-label="关闭">' + glyph.close + '</button>'}<h2>${label}</h2>` +
    html
  if (mode === 'map') chart(state)
}

const fauna = ['Turtle', 'Tang', 'Manta', 'Clownfish', 'Jellyfish', 'Shark', 'Butterflyfish']
let baseMap
function chart({ p, yaw, built, taken, hour, gear, salvaged, rafts }) {
  const map = $('chart'),
    ctx = map.getContext('2d')
  const px = (x) => 320 + 4 * x
  if (!baseMap) {
    baseMap = document.createElement('canvas')
    baseMap.height = baseMap.width = 640
    const paper = baseMap.getContext('2d')
    for (let i = 0; i < 640; i += 2)
      for (let j = 0; j < 640; j += 2) {
        const h = terrain(i / 4 - 80, j / 4 - 80)
        paper.fillStyle =
          h > 4
            ? '#50825b'
            : h > 1.3
              ? '#8ab269'
              : h > 0
                ? '#f3d59a'
                : h > -0.28
                  ? '#d6f6da'
                  : h > -1.9
                    ? '#67cebe'
                    : h > -5
                      ? '#32a89f'
                      : h > -10
                        ? '#197786'
                        : '#105068'
        paper.fillRect(i, j, 2, 2)
      }
    paper.strokeStyle = '#d5f5df25'
    paper.lineWidth = 2
    for (let k = 0; k <= 640; k += 80) {
      paper.beginPath()
      paper.moveTo(k, 0)
      paper.lineTo(k, 640)
      paper.moveTo(0, k)
      paper.lineTo(640, k)
      paper.stroke()
    }
    paper.textAlign = 'center'
    paper.fillStyle = '#ffffffd5'
    paper.font = 'bold 22px sans-serif'
    paper.fillText('N', 592, 44)
    paper.fillText('▲', 592, 74)
    paper.fillStyle = '#253f36'
    paper.fillText('潮 生 岛', 205, 290)
    paper.fillStyle = '#ffebbd'
    paper.fillText('沉船', 416, 169)
    paper.beginPath()
    paper.moveTo(390, 187)
    paper.lineTo(436, 187)
    paper.lineTo(424, 198)
    paper.lineTo(399, 198)
    paper.fill()
  }
  ctx.drawImage(baseMap, 0, 0)
  for (let [i, a] of resources.entries()) {
    if (a.name !== 'Oyster' || taken[i] > hour) continue
    ctx.fillStyle = '#ffcfec'
    ctx.beginPath()
    ctx.arc(px(a.x), px(a.z), 4, 0, tau)
    ctx.fill()
  }
  for (let b of rafts) {
    const x = px(b.x),
      y = px(b.z)
    ctx.fillStyle = '#fff0b2'
    ctx.strokeStyle = '#603d1a'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(x - 11, y + 2)
    ctx.lineTo(x, y - 15)
    ctx.lineTo(x, y + 2)
    ctx.closePath()
    ctx.rect(x - 11, y + 4, 22, 5)
    ctx.fill()
    ctx.stroke()
  }
  for (let a of built) {
    let x = px(a.x),
      y = px(a.z)
    ctx.fillStyle = '#fff6c3'
    ctx.strokeStyle = '#543d31'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(x - 10, y + 7)
    ctx.lineTo(x, y - 12)
    ctx.lineTo(x + 10, y + 7)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
  if (!gear && !salvaged) {
    ctx.save()
    ctx.translate(px(salvage.x), px(salvage.z))
    ctx.rotate(Math.PI / 4)
    ctx.fillStyle = '#ff992e'
    ctx.strokeStyle = '#fff2b7'
    ctx.lineWidth = 3
    ctx.fillRect(-9, -9, 18, 18)
    ctx.strokeRect(-9, -9, 18, 18)
    ctx.restore()
  }
  ctx.translate(px(p.x), px(p.z))
  ctx.rotate(yaw)
  ctx.strokeStyle = '#fef5dc'
  ctx.lineWidth = 4
  ctx.fillStyle = '#f45235'
  ctx.beginPath()
  ctx.moveTo(0, -22)
  ctx.lineTo(12, 12)
  ctx.lineTo(0, 6)
  ctx.lineTo(-12, 12)
  ctx.closePath()
  ctx.fill()
  ctx.stroke()
}
