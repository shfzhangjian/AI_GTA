import { stars, icon } from './art.js'
import { SPECS as allSpecs, MISSIONS } from './sim.js'
import { missions as jetMissions } from './jet/ui.js'
import { SPECS as aircraft } from './jet/airframe.js'
import { kind, heli, jet, active, options, slugs } from './config.js'
import { thumbnail } from './thumb.js'
export const $ = (s) => document.querySelector(s)
let SPECS, missions, desc
const profile = () => {
  SPECS = jet ? aircraft : allSpecs[kind]
  missions = jet
    ? jetMissions
    : MISSIONS[kind].map((m) => [
        m.name,
        ['青湾', '红岩峡谷', '雪峰'][m.map],
        ['晴天', '日落', '风暴', '黎明'][m.weather],
        m.brief,
      ])
  desc = jet
    ? [
        ['歼-10C · 轻型单发', '灵活转向，适合近距缠斗', [8, 10, 5]],
        ['歼-35 · 中型双发', '机动与载荷均衡', [9, 8, 7]],
        ['歼-20 · 重型双发', '鸭翼布局，擅长高速截击', [10, 7, 9]],
      ]
    : heli
      ? [
          ['轻装侦察型', '响应快，擅长贴地飞行', [10, 10, 5]],
          ['全天候攻击型', '速度与防护均衡', [8, 8, 8]],
          ['重装突击型', '装甲厚，弹药充足', [7, 5, 10]],
        ]
      : [
          ['轻装机动型', '提速快，适合侧翼突袭', [10, 10, 5]],
          ['均衡作战型', '兼顾机动与防护', [8, 8, 8]],
          ['重装突破型', '重甲抗击，转向较慢', [6, 5, 10]],
        ]
}
export const store = {
  jet: 0,
  variants: { tank: 0, heli: 0 },
  pages: {},
  mission: 0,
  level: 1,
  records: {},
  volume: 42,
  shake: true,
  quality: 1,
  invert: false,
  touch: matchMedia('(pointer:coarse)').matches,
  hints: true,
}
const storageKey = 'pencil-force-notebook-v1'
try {
  Object.assign(store, JSON.parse(localStorage.getItem(storageKey)))
} catch {}
store.mission = store.pages[options[active][0]] || 0
store.jet = jet ? options[active][4] : store.variants[kind] || 0
const missionIndex = slugs.indexOf(new URLSearchParams(location.search).get('mission'))
if (missionIndex >= 0) store.mission = missionIndex
export function save() {
  store.pages[options[active][0]] = store.mission
  if (!jet) store.variants[kind] = store.jet
  try {
    localStorage.setItem('force-active', active)
    localStorage.setItem(storageKey, JSON.stringify(store))
  } catch {}
}
export function record(sim) {
  const key = active + '-' + store.mission + '-' + store.level
  const old = store.records[key]
  store.records[key] = {
    score: Math.max(old?.score || 0, Math.round(sim.score)),
    stars: Math.max(old?.stars || 0, sim.stars),
  }
  save()
}
const best = () => store.records[active + '-' + store.mission + '-' + store.level]
const button = (id, text, primary = false) =>
  '<button id="' + id + '" class="' + (primary ? 'primary' : 'minor') + '">' + text + '</button>'
const actions = (...args) => '<div class="row">' + args.map((v) => button(...v)).join('') + '</div>'
const levels = ['简单', '普通', '困难']
export function setup(change, start, show, swap) {
  $('#fleet').innerHTML = options
    .map(
      ([slug, n, label], i) =>
        '<button class="minor" data-unit="' +
        slug +
        '" title="' +
        label +
        ' · ' +
        (i + 1) +
        '">' +
        n +
        '</button>',
    )
    .join('')
  Array.from($('#fleet').children).forEach((b, i) => (b.onclick = () => swap(i)))
  $('#prev').innerHTML = icon('left', '#3273bb')
  $('#next').innerHTML = icon('right', '#3273bb')

  $('#controls').insertAdjacentHTML('afterbegin', icon('keyboard'))
  $('#settings').insertAdjacentHTML('afterbegin', icon('gear'))
  roster()
  Array.from($('#difficulty').children).forEach(
    (b, i) =>
      (b.onclick = () => {
        store.level = i
        update()
      }),
  )
  $('#next').onclick = () => change(1)
  $('#prev').onclick = () => change(-1)
  $('#start').onclick = start
  $('#controls').onclick = () => show('controls')
  $('#settings').onclick = () => show('settings')
  $('#pause').onclick = () => show('paused')
  update()
}
export function update() {
  const { mission: m, jet: j, level: l } = store,
    s = SPECS[j]
  for (const [i, b] of Array.from($('#list').children).entries()) {
    b.classList.toggle('active', m === i)
    b.setAttribute('aria-pressed', m === i)
    b.querySelector('.rating').innerHTML = stars(store.records[active + '-' + i + '-' + l]?.stars || 0)
  }
  Array.from($('#difficulty').children).forEach((b, i) => {
    b.classList.toggle('active', i === l)
    b.setAttribute('aria-pressed', i === l)
  })
  $('#jetName').textContent = s.name
  $('#jetName').style.fontSize = heli || jet ? '2.65rem' : '3.15rem'
  $('#desc').innerHTML = desc[j][0] + '<span>' + desc[j][1] + '</span>'
  $('#stats').innerHTML = desc[j][2]
    .map(
      (v, i) =>
        `<div class="stat" style="--p:${['#2476c5', '#368950', '#df5038'][i]};--v:${v * 10}%">${icon(['speed', 'turn', 'shield'][i])}${['速度', '灵活', '强度'][i]}<div class="meter"><i></i></div></div>`,
    )
    .join('')
  $('#loadout').innerHTML = (
    jet
      ? ['航炮', '红外弹', '雷达弹', '诱饵']
      : heli
        ? ['机炮', '导弹', '诱饵', '装甲']
        : ['主炮', '机枪', '烟幕', '装甲']
  )
    .map(
      (label, i) =>
        '<span>' +
        label +
        ' <b>' +
        (jet ? [s.gun, s.ir, s.radar, s.flares] : [s.gun, s.ammo, s.decoys, s.hp])[i] +
        '</b></span>',
    )
    .join('')
  $('#place').innerHTML = icon('pin') + missions[m][1] + ' · ' + missions[m][2]
  $('#best').textContent = '最高分 ' + (best()?.score || 0)
  $('#goal').textContent = missions[m][3]
  save()
}
export function dialog(page, sim, { close, home, start, show, resize, finish }) {
  const box = $('#modal'),
    panel = $('#modal article')
  box.hidden = false
  panel.classList.toggle('wide', page === 'controls')
  const back = '<button class="x" aria-label="关闭" id="back">×</button>'
  const title = (t) => '<h2>' + t + '</h2>'
  const summary = () =>
    '<div>' +
    missions[store.mission][0] +
    '　·　' +
    SPECS[store.jet].name +
    '　·　' +
    levels[store.level] +
    '</div>'
  const controls = jet
    ? [
        ['W / S', '加减油门'],
        ['↓ / ↑', '拉起 / 俯冲'],
        ['A / D', '左右压坡'],
        ['Q / E', '方向舵'],
        ['G / B', '起落架 / 刹车'],
        ['左键 / 空格', '航炮'],
        ['右键 / M', '发射导弹'],
        ['T / Tab', '切换目标'],
        ['R', '切换弹种'],
        ['F', '诱饵弹'],
        ['按住 H', '辅助飞行'],
        ['C', '追尾 / 座舱 / 锁定'],
        ['按住 Z', '放大'],
        ['Esc', '暂停 / 继续'],
        ['Enter', '可选结算'],
      ]
    : [
        ['W / S', '前进 / 后退'],
        ['A / D', '左转 / 右转'],
        ...(heli
          ? [
              ['Shift / Ctrl', '爬升 / 下降'],
              ['Q / E', '向左 / 右侧飞'],
            ]
          : []),
        ['空格', heli ? '刹停悬停' : '制动'],
        ['左键 / J', heli ? '机炮' : '主炮'],
        ['F', heli ? '制导导弹' : '同轴机枪'],
        ['按住右键', '手动瞄准'],
        ['T / Tab', '切换目标'],
        ['X', heli ? '投放诱饵' : '释放烟幕'],
        ['按住 H', '辅助作战'],
        ['C', heli ? '追尾 / 座舱 / 锁定' : '跟车 / 炮镜 / 锁定'],
        ['按住 Z', '放大'],
        ['Esc', '暂停 / 继续'],
        ['Enter', '结算生存或自由任务'],
      ]
  if (page === 'controls') {
    panel.innerHTML =
      back +
      title(heli || jet ? '飞行手册' : '车长手册') +
      '<div class="controls">' +
      controls.map(([k, v]) => '<div><kbd>' + k + '</kbd>' + v + '</div>').join('') +
      '</div><div class="hint">' +
      (jet
        ? '按住 W 加速，接近 260 km/h 按 ↓ 拉起，离地后按 G 收轮。按住 H 可辅助飞行，开火由你控制。跟随引导对准跑道，放下起落架，接地后按 B 刹停。'
        : (heli
            ? '先按 Shift 升空，松开后调节高度。转向目标，锁定后按 F 发射。'
            : '炮塔独立转动，待准星对齐再开炮。尽量正面对敌，利用装填间隔转移。') +
          '<br>默认自动跟瞄，按住右键可指定落点。按住 H 辅助驾驶和开火，松开接管。手机用左摇杆驾驶，右侧按钮操作。') +
      '</div>' +
      actions(['ok', '知道了', true])
  } else if (page === 'settings') {
    panel.innerHTML =
      back +
      title('游戏设置') +
      '<label class="setting">音效音量 <input data-setting="volume" type="range" min="0" max="100" value="' +
      store.volume +
      '"></label><label class="setting">渲染精度 <select data-setting="quality">' +
      ['流畅', '标准', '高清']
        .map(
          (v, i) =>
            '<option value="' + i + '" ' + (store.quality === i ? 'selected' : '') + '>' + v + '</option>',
        )
        .join('') +
      '</select></label>' +
      [
        ['shake', '镜头震动'],
        ['invert', jet ? '反转俯仰' : '反转摇杆前后'],
        ['touch', '触屏控制'],
        ['hints', '操作提示'],
      ]
        .map(
          ([key, label]) =>
            '<label class="setting">' +
            label +
            '<input type="checkbox" data-setting="' +
            key +
            '" ' +
            (store[key] ? 'checked' : '') +
            '></label>',
        )
        .join('') +
      actions(['ok', '完成', true])
    for (const el of panel.querySelectorAll('[data-setting]'))
      el.oninput = () => {
        store[el.dataset.setting] = el.type === 'checkbox' ? el.checked : Number(el.value)
        save()
        resize()
      }
  } else if (page === 'paused') {
    panel.innerHTML =
      back +
      title('任务暂停') +
      summary() +
      '<div class="hint">' +
      sim.objective +
      '</div>' +
      actions(['ok', '继续任务', true]) +
      (sim.state === 'bonus' || sim.mission >= 5 ? actions(['end', '结束任务并结算']) : '') +
      actions(['guide', '操控'], ['prefs', '设置']) +
      actions(['again', '重新开始'], ['home', '返回基地'])
  } else {
    const won = sim.state === 'won'
    panel.innerHTML =
      title(won ? '任务完成' : sim.mission === 5 ? '任务结束' : '任务失败') +
      summary() +
      stars(sim.stars) +
      '<div>' +
      sim.reason +
      '</div><div class="hint">本次得分 ' +
      Math.round(sim.score) +
      '　|　最高分 ' +
      best().score +
      '　|　用时 ' +
      Math.round(sim.time) +
      ' 秒</div>' +
      actions(['home', '返回基地'], ['again', '再来一次', true]) +
      (won && store.mission < 6 ? actions(['advance', '下一任务　→']) : '')
  }
  const bind = (s, handler) => {
    const btn = $('#' + s)
    if (btn) btn.onclick = handler
  }
  bind('ok', close)
  bind('back', close)
  bind('home', home)
  bind('again', start)
  bind('end', finish)
  bind('prefs', () => show('settings'))
  bind('guide', () => show('controls'))
  bind('advance', () => {
    store.mission++
    update()
    home()
  })
  box.onclick = (e) => {
    if (e.target === box && page !== 'done') close()
  }
  panel.querySelector('button.primary')?.focus({ preventScroll: true })
}

export function roster() {
  profile()
  Array.from($('#fleet').children).forEach((b, i) => b.setAttribute('aria-pressed', String(i === active)))
  $('.tab').textContent = jet ? '选择战机' : heli ? '阿帕齐 · 武装直升机' : 'M4 · 主战坦克'
  $('#start').innerHTML =
    icon(jet ? 'plane' : heli ? 'rotor' : 'armor', '#fffef0') + (heli || jet ? '起飞！' : '出击！')
  $('#list').innerHTML = missions
    .map(
      ([name], i) =>
        `<button class="mission" style="--s:${[-0.75, 0.5, -0.55, 0.3, -0.2, 0.6, -0.5][i]}deg; --x:${i % 2 ? 99 : 1}%; --y:${[0.5, 33.5, 66.6, 99.46][i >> 1]}%" data-mission="${i}"><span class="thumb"></span><span class="info"><span><span class="num">0${i + 1}</span>${name}</span><span class="rating"></span></span></button>`,
    )
    .join('')
  for (const b of document.querySelectorAll('.mission'))
    b.onclick = () => {
      store.mission = Number(b.dataset.mission)
      update()
    }

  document.querySelectorAll('.thumb').forEach((t, i) => t.append(thumbnail(i)))
}
