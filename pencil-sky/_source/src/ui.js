import { stars, icon } from './art.js'
import { SPECS } from './sim.js'
export const $ = (s) => document.querySelector(s)
export const missions = [
  ['首次飞行', '海岸', '晴天', '起飞，戳破五个气球，返航着陆并停稳。'],
  ['二对二', '海岸', '日落', '与僚机并肩作战，击落两架 Ink Blot。'],
  ['峡谷', '红色峡谷', '沙漠', '在雷达线下穿过七个环，再击落侦察机。'],
  ['重型来客', '雪山', '霜冻', '在三架轰炸机抵达机场前拦截它们。'],
  ['与王牌决斗', '红色峡谷', '黎明', '只用航炮，在一对一决斗中击败王牌。'],
  ['最后一架', '海岸', '风暴', '迎战无尽的敌机，在风暴中坚持下去。'],
  ['自由飞行', '雪山', '黎明', '收起武器，穿过云层，自由探索雪峰。'],
]
const desc = [
  ['轻型单发战斗机', '转弯灵巧，机体较脆弱', [7, 10, 4]],
  ['全能型战斗机', '性能均衡，适合多种任务', [8, 8, 7]],
  ['重型双发截击机', '极速高，装甲厚，转向慢', [10, 5, 10]],
]
export const store = {
  jet: 0,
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
const storageKey = 'pencilsky-notebook-v1'
try {
  Object.assign(store, JSON.parse(localStorage.getItem(storageKey)))
} catch {}
// A mission link selects its card without advancing the simulation before launch.
const route = new URLSearchParams(location.search).get('mission')
const missionIndex = ['training', 'duo', 'canyon', 'intercept', 'ace', 'survival', 'free'].indexOf(route)
if (missionIndex >= 0) store.mission = missionIndex

export function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(store))
  } catch {}
}
export function record(sim) {
  const key = store.mission + '-' + store.level
  const old = store.records[key]
  store.records[key] = {
    score: Math.max(old?.score || 0, Math.round(sim.score)),
    stars: Math.max(old?.stars || 0, sim.stars),
  }
  save()
}
const best = () => store.records[store.mission + '-' + store.level]
const button = (id, text, primary = false) =>
  '<button id="' + id + '" class="' + (primary ? 'primary' : 'minor') + '">' + text + '</button>'
const actions = (...args) => '<div class="row">' + args.map((v) => button(...v)).join('') + '</div>'
const levels = ['简单', '普通', '困难']
export function setup(change, start, show) {
  $('#prev').innerHTML = icon('left', '#3273bb')
  $('#next').innerHTML = icon('right', '#3273bb')
  $('#start').insertAdjacentHTML('afterbegin', icon('plane', '#fffef0'))
  $('#controls').insertAdjacentHTML('afterbegin', icon('keyboard'))
  $('#settings').insertAdjacentHTML('afterbegin', icon('gear'))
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
    b.querySelector('.rating').innerHTML = stars(store.records[i + '-' + l]?.stars || 0)
  }
  Array.from($('#difficulty').children).forEach((b, i) => {
    b.classList.toggle('active', i === l)
    b.setAttribute('aria-pressed', i === l)
  })
  $('#jetName').textContent = s.name
  $('#jetName').style.fontSize = j === 1 ? '2.65rem' : ''
  $('#desc').innerHTML = desc[j][0] + '<span>' + desc[j][1] + '</span>'
  $('#stats').innerHTML = desc[j][2]
    .map(
      (v, i) =>
        `<div class="stat" style="--p:${['#2476c5', '#368950', '#df5038'][i]};--v:${v * 10}%">${icon(['speed', 'turn', 'shield'][i])}${['速度', '灵活', '强度'][i]}<div class="meter"><i></i></div></div>`,
    )
    .join('')
  $('#loadout').innerHTML = ['航炮', '诱饵弹', '红外弹', '雷达弹']
    .map((label, i) => '<span>' + label + ' <b>' + [s.gun, s.flares, s.ir, s.radar][i] + '</b></span>')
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
  const controls = [
    ['W / S', '增加 / 减少油门'],
    ['↓ / ↑', store.invert ? '俯冲 / 拉起' : '拉起 / 俯冲'],
    ['A / D', '左右压坡转弯'],
    ['Q / E', '方向舵 / 滑行'],
    ['G', '收放起落架'],
    ['B', '减速 / 轮刹'],
    ['空格', '航炮'],
    ['M', '发射导弹'],
    ['T', '切换目标'],
    ['R', '红外 / 雷达弹'],
    ['F', '投放诱饵'],
    ['按住 H', '辅助飞行'],
    ['C', '追尾 / 座舱 / 锁定'],
    ['按住 Z', '放大'],
    ['Esc', '暂停 / 继续'],
    ['Enter', '结束可选飞行'],
  ]
  if (page === 'controls') {
    panel.innerHTML =
      back +
      title('飞行手册') +
      '<div class="controls">' +
      controls.map(([k, v]) => '<div><kbd>' + k + '</kbd>' + v + '</div>').join('') +
      '</div><div class="hint">按住 H 可辅助起飞、追击、穿环或返航，武器由你操作。<br>按住鼠标左键开炮，右键发射导弹。红外弹适合尾追，雷达弹离架后需保持机头朝向目标，直至接近。遭到追击时收油门，再投诱饵。<br>着陆时放下起落架，对正跑道并平缓下滑，接地后收油门，按住 B 停稳。</div>' +
      actions(['ok', '知道了', true])
  } else if (page === 'settings') {
    panel.innerHTML =
      back +
      title('飞行设置') +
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
        ['invert', '反转俯仰'],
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
      title('飞行暂停') +
      summary() +
      '<div class="hint">' +
      sim.objective +
      '</div>' +
      actions(['ok', '继续飞行', true]) +
      (sim.state === 'bonus' || sim.mission >= 5 ? actions(['end', '结束飞行并结算']) : '') +
      actions(['guide', '操控'], ['prefs', '设置']) +
      actions(['again', '重新开始'], ['home', '返回机库'])
  } else {
    const won = sim.state === 'won'
    panel.innerHTML =
      title(won ? '飞行完成' : sim.mission === 5 ? '飞行结束' : '任务失败') +
      summary() +
      stars(sim.stars) +
      '<div>' +
      sim.reason +
      '</div><div class="hint">本次得分 ' +
      Math.round(sim.score) +
      '　|　最高分 ' +
      best().score +
      '　|　飞行 ' +
      Math.round(sim.time) +
      ' 秒</div>' +
      actions(['home', '返回机库'], ['again', '再飞一次', true]) +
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
