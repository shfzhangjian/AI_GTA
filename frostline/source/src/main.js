import './style.css'
import './hud.css'
import { icon } from './icons.js'
import { modes, courses, timeString, clamp, Run } from './simulation.js'
import { SkiAudio } from './audio.js'
import { buildWorld, loadGame } from './world.js'

const $ = (id) => document.getElementById(id)
const game = $('app'),
  dialog = $('sheet'),
  menu = $('menu'),
  hud = $('hud'),
  canvas = $('slope'),
  audio = new SkiAudio()
const keys = new Set()
const read = (k, initial) => {
  try {
    return JSON.parse(localStorage.getItem('frostline.' + k)) ?? initial
  } catch {
    return initial
  }
}
const save = (k, v) => {
  try {
    localStorage.setItem('frostline.' + k, JSON.stringify(v))
  } catch {}
}
const prefs = { sound: true, music: false, motion: true, quality: true, far: false, ...read('prefs', {}) }
const records = read('records', {})
let mode = 0,
  course = 0,
  world,
  run,
  count = 0,
  endTime = 0,
  phase = 'menu',
  sheet = '',
  jump = false,
  toastTime = 0,
  acc = 0,
  prevTime = 0
const touch = matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints > 1
if (touch) hud.classList.add('touchable')
document.querySelectorAll('[data-icon]').forEach((el) => (el.innerHTML = icon(el.dataset.icon)))
function setPrefs() {
  audio.configure(prefs)
  $('volume').innerHTML = icon(prefs.sound ? 'volume' : 'mute')
  $('volume').setAttribute('aria-pressed', String(prefs.sound))
  $('volume').title = prefs.sound ? '关闭音效' : '打开音效'
  save('prefs', prefs)
}
setPrefs()
function select(m, c) {
  mode = (m + 3) % 3
  course = (c + 3) % 3
  const t = courses[course]
  menu.dataset.course = course
  for (let i = 0; i < 3; i++) $('modes').children[i].setAttribute('aria-pressed', mode === i)
  $('start').querySelector('b').textContent = modes[mode].action
  $('courseName').innerHTML =
    '<div>' +
    icon('pin') +
    t.name +
    '</div><small>' +
    t.level +
    '<i>·</i>' +
    (t.length / 1000).toFixed(1) +
    ' km<i>·</i>' +
    icon(t.weather) +
    t.temp +
    '</small>'
}
const labels = ['四人对决', '极限生存', '跳台特技']
$('modes').innerHTML = modes
  .map(
    (m, i) =>
      '<button class="mode" data-mode="' +
      i +
      '"><span><i class="mode-icon">' +
      icon(m.icon) +
      '</i><b>' +
      m.name +
      '</b><small>' +
      labels[i] +
      '</small></span></button>',
  )
  .join('')
const query = new URLSearchParams(location.search)
select(
  Math.max(0, ['race', 'avalanche', 'freestyle'].indexOf(query.get('mode'))),
  Math.max(0, ['summit', 'sunset', 'storm'].indexOf(query.get('course'))),
)
const flurry = $('flurry'),
  ctx = flurry.getContext('2d')
const flakes = Array.from({ length: 126 }, () => [Math.random(), Math.random(), Math.random() ** 2])
function drift(time) {
  if (flurry.width !== innerWidth || flurry.height !== innerHeight) {
    flurry.width = innerWidth
    flurry.height = innerHeight
  }
  const w = flurry.width,
    h = flurry.height
  ctx.clearRect(0, 0, w, h)
  if (!prefs.motion) return
  ctx.fillStyle = 'white'
  for (let i = 0; i < (course === 2 ? 126 : 52); i++) {
    const [a, b, z] = flakes[i]
    const x = (a * w + time * (7 + z * 18)) % w
    const y = (b * h + time * (8 + z * 25)) % h
    ctx.globalAlpha = 0.18 + z * 0.56
    ctx.beginPath()
    ctx.arc(x, y, 0.55 + z * 1.8, 0, Math.PI * 2)
    ctx.fill()
  }
}
function closeSheet() {
  dialog.close()
  sheet = ''
}
const settingNames = {
  sound: '游戏音效',
  music: '背景音乐',
  motion: '镜头动效',
  far: '远距跟随视角',
  quality: '高清画质',
}
function show(name, title, content, closable = true) {
  sheet = name
  dialog.innerHTML =
    (closable ? '<button id="close" class="circle" aria-label="关闭">' + icon('close') + '</button>' : '') +
    '<h2>' +
    title +
    '</h2>' +
    content
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
}
function modal(name) {
  if (name === 'settings') {
    show(
      name,
      '游戏设置',
      '<div class="options">' +
        Object.entries(settingNames)
          .map(
            ([k, v]) =>
              '<button role="switch" aria-checked="' +
              prefs[k] +
              '" data-pref="' +
              k +
              '">' +
              v +
              '<i></i></button>',
          )
          .join('') +
        '</div>',
    )
  }
  if (name === 'guide') {
    show(
      name,
      '操作指南',
      '<div class="options guide">' +
        [
          ['左右转弯', '← →', 'A D'],
          ['收身加速', '↑', 'W'],
          ['制动减速', '↓', 'S'],
          ['跳跃', '空格'],
          ['回头看', 'C'],
          ['暂停 / 继续', 'Esc', 'P'],
        ]
          .map(
            ([label, a, b]) =>
              '<div>' +
              label +
              '<span><kbd>' +
              a +
              '</kbd>' +
              (b ? ' / <kbd>' + b + '</kbd>' : '') +
              '</span></div>',
          )
          .join('') +
        '</div><p>滑雪者会沿雪道自动下滑。穿过蓝色旗门可短时提速，撞上岩石或树木会减速。自由滑行中，起跳后按住左或右可做 360° 转体，连续落地可累积最高 5 倍得分。</p><p>触屏可同时按住转弯与加速按钮，点「跳」起跳。雪崩模式按住右上方的后视窗，可回头查看身后的雪浪。</p>',
    )
  }
  if (name === 'courseName') {
    show(
      name,
      '选择雪道',
      '<div class="options trails">' +
        courses
          .map(
            (c, i) =>
              '<button data-trail="' +
              i +
              '" aria-pressed="' +
              (course === i) +
              '">' +
              icon(c.weather) +
              '<span><b>' +
              c.name +
              '</b><small>' +
              c.level +
              '　' +
              c.length / 1000 +
              ' km　' +
              c.temp +
              '</small></span>' +
              icon('right') +
              '</button>',
          )
          .join('') +
        '</div>',
    )
  }
  if (name === 'records') {
    show(
      name,
      '个人纪录',
      '<div class="history">' +
        courses
          .map(
            (t, i) =>
              '<div><h3>' +
              icon(t.weather) +
              t.name +
              '</h3>' +
              modes
                .map((m, j) => {
                  const val = records[i + '-' + j]
                  return (
                    '<div><span>' +
                    m.name +
                    '</span><b>' +
                    (val == null ? '—' : j === 2 ? val + ' 分' : timeString(val)) +
                    '</b></div>'
                  )
                })
                .join('') +
              '</div>',
          )
          .join('') +
        '</div><p>保存在当前浏览器中。竞速与逃生记录最短完赛时间，自由滑行记录最高得分。</p>',
    )
  }
}
function pause() {
  if (phase !== 'run') return
  phase = 'pause'
  clearKeys()
  audio.cue('pause')
  audio.update({ playing: false })
  show(
    'pause',
    '已暂停',
    '<p>' +
      courses[course].name +
      '　/　' +
      modes[mode].name +
      '</p><p>' +
      modes[mode].tip +
      '</p><div class="choices"><button class="primary" id="resume">继续滑行</button><button id="again">重新开始</button><button id="home">返回主菜单</button></div>',
    false,
  )
}
function resume() {
  phase = 'run'
  closeSheet()
  prevTime = performance.now()
}
function home() {
  phase = 'menu'
  clearKeys()
  closeSheet()
  audio.update({ playing: false })
  world?.dispose()
  world = null
  canvas.hidden = hud.hidden = $('loading').hidden = true
  menu.hidden = false
  run = null
}
function finish() {
  phase = 'finish'
  clearKeys()
  audio.update({ playing: false })
  audio.cue(run.caught ? 'lose' : 'win')
  const k = course + '-' + mode,
    val = mode === 2 ? run.points : run.time
  const best = !run.caught && (records[k] == null || (mode === 2 ? val > records[k] : val < records[k]))
  if (best) {
    records[k] = val
    save('records', records)
  }
  const title =
    mode === 0
      ? ['', '获得冠军', '第二名', '第三名', '第四名'][run.rank]
      : mode === 1
        ? run.caught
          ? '被雪崩追上'
          : '逃生成功'
        : '滑行完成'
  const stats = [
    mode === 0 ? ['碰撞次数', run.hit + ' 次'] : ['用时', timeString(run.time)],
    ['最高时速', Math.round(run.max * 3.6) + ' km/h'],
    ['滑行距离', Math.floor(run.s) + ' m'],
    mode === 2 ? ['成功腾空', run.jumps + ' 次'] : ['通过旗门', run.gates + ' / ' + run.gatesTotal],
  ]
  show(
    'finish',
    title,
    '<p>' +
      courses[course].name +
      '　/　' +
      modes[mode].name +
      '</p>' +
      '<div class="result">' +
      (mode === 2
        ? run.points + ' 分'
        : run.caught
          ? '还剩 ' + Math.ceil(run.trail.length - run.s) + ' m'
          : timeString(run.time)) +
      (best ? '<small>个人新纪录</small>' : '') +
      '</div>' +
      '<div class="stats">' +
      stats.map(([k, v]) => '<div>' + k + '<b>' + v + '</b></div>').join('') +
      '</div><div class="choices"><button class="primary" id="again">再来一次</button><button id="home">返回主菜单</button></div>',
    false,
  )
}
function toast(text, fail = false, duration = 0.94) {
  $('toast').textContent = text
  $('toast').className = fail ? 'fail' : ''
  toastTime = duration
}
function onCue(name, value) {
  audio.cue(name)
  world?.impact(name)
  if (name === 'gate') toast('旗门加速　' + run.gates + ' / ' + run.gatesTotal)
  if (name === 'miss') toast('错过旗门', true, 0.67)
  if (name === 'hit') toast('碰撞减速', true)
  if (name === 'jump' && value) toast('跳台腾空')
  if (name === 'land' && value.score) toast((value.spin ? '360° 转体' : '平稳落地') + '  +' + value.score)
}
async function start() {
  if (phase === 'loading') return
  phase = 'loading'
  closeSheet()
  clearKeys()
  $('loading').hidden = false
  audio.cue('start')
  world?.dispose()
  world = null
  count = 3
  endTime = acc = toastTime = 0
  run = new Run(course, mode, onCue)
  $('hudMode').textContent = modes[mode].name
  $('hudTrack').textContent = courses[course].name
  $('hudIcon').innerHTML = icon(modes[mode].icon)
  hud.dataset.mode = mode
  $('mirror').hidden = mode !== 1
  $('count').querySelector('span').textContent = modes[mode].tip
  await new Promise(requestAnimationFrame)
  try {
    world = await buildWorld(run, canvas, $('mirror'), prefs)
    canvas.hidden = hud.hidden = false
    world.draw(0, count)
    phase = 'run'
    updateHud(0)
    audio.cue(mode === 1 ? 'avalanche' : 'tick')
    prevTime = performance.now()
    menu.hidden = true
    $('loading').hidden = true
    if (document.hidden) pause()
  } catch (e) {
    console.error(e)
    home()
    show('error', '无法启动', '<p>请使用支持 WebGL 2 的浏览器，确认已开启硬件加速，或刷新后重试。</p>')
  }
}
function updateHud(dt, back = false) {
  $('clock').textContent = timeString(run.time)
  const progress = (run.s / run.trail.length) * 100 + '%'
  $('progress').style.width = progress
  document.querySelector('.rail .me').style.left = progress
  document.querySelectorAll('.rail .op').forEach((el, i) => {
    el.hidden = mode !== 0
    if (mode === 0) el.style.left = clamp(run.bots[i].s / run.trail.length) * 100 + '%'
  })
  $('meters').textContent = '剩余 ' + Math.ceil(run.trail.length - run.s) + ' m'
  const stat =
    mode === 0
      ? '<b>' + run.rank + '</b> / 4'
      : mode === 2
        ? '<b>' + run.points + '</b> 分' + (run.combo > 1 ? '<small>连击 × ' + run.combo + '</small>' : '')
        : ''
  if ($('stat').innerHTML !== stat) $('stat').innerHTML = stat
  $('speed').textContent = Math.round(run.v * 3.6)
  $('speedBar').style.setProperty('--fill', clamp(run.v / 37) * 100 + '%')
  $('speedBar').className = run.boost > 0 ? 'boosted' : ''
  if (mode === 1) {
    $('mirror').style.opacity = back || count > 1.45 || run.ended ? 0 : 1
    $('gap').textContent = '雪崩距离  ' + Math.max(0, Math.ceil(run.distance)) + ' m'
    $('mirror').className = run.distance < 19 ? 'red' : ''
  }
  $('hazard').style.opacity = run.stun > 0.6 ? 0.6 : mode === 1 ? clamp(1 - run.distance / 18) : 0
  $('count').hidden = count <= 0
  if (count > 0) $('count').querySelector('b').textContent = Math.ceil(count)
  toastTime = Math.max(0, toastTime - dt)
  $('toast').style.opacity = Math.min(1, toastTime * 5)
}
function advance(dt) {
  const c = {
    turn:
      Number(keys.has('ArrowRight') || keys.has('KeyD')) - Number(keys.has('ArrowLeft') || keys.has('KeyA')),
    tuck: keys.has('ArrowUp') || keys.has('KeyW'),
    brake: keys.has('ArrowDown') || keys.has('KeyS'),
    jump,
  }
  if (count > 0) {
    const old = count
    count = Math.max(0, count - dt)
    if (Math.ceil(old) !== Math.ceil(count)) audio.cue(count > 0 ? 'tick' : 'go')
    if (!count) toast('出发！', false, 0.64)
  } else if (!run.ended) {
    acc += dt
    while (acc >= 1 / 120 && !run.ended) {
      run.step(1 / 120, c)
      c.jump = jump = false
      acc -= 1 / 120
    }
  } else {
    run.coast(dt)
    endTime += dt
    if (endTime > 1.12) {
      finish()
      return
    }
  }
  const back = keys.has('KeyC')
  world.draw(dt, count, endTime, back)
  updateHud(dt, back)
  audio.update({
    playing: true,
    speed: run.v / 37,
    turn: run.turn,
    braking: run.brake > 0.4,
    air: run.h > 0,
    danger: run.danger,
  })
}
function animate(now) {
  const dt = clamp((now - prevTime) * 0.001, 0, 0.1)
  prevTime = now
  if (
    phase === 'menu' &&
    !document.hidden &&
    (prefs.motion || flurry.width !== innerWidth || flurry.height !== innerHeight)
  )
    drift(now / 1000)
  else if (phase === 'run') advance(dt)
  requestAnimationFrame(animate)
}
function clearKeys() {
  keys.clear()
  jump = false
  for (const b of document.querySelectorAll('[data-key]')) b.classList.remove('held')
}
dialog.addEventListener('cancel', (e) => {
  e.preventDefault()
  if (sheet === 'pause') resume()
  else if (sheet === 'finish') home()
  else closeSheet()
})
dialog.addEventListener('click', (e) => {
  if (e.target !== dialog || phase !== 'menu') return
  const rect = dialog.getBoundingClientRect()
  if (e.clientX < rect.left || e.clientY < rect.top || e.clientX > rect.right || e.clientY > rect.bottom)
    closeSheet()
})
game.addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (!b || b.dataset.key) return
  audio.unlock()
  const id = b.id
  if (id === 'start' || id === 'again') {
    start()
    return
  }
  if (id === 'pause') {
    pause()
    return
  }
  if (id === 'resume') resume()
  if (id === 'home') home()
  if (id === 'close') closeSheet()
  if (id === 'volume') {
    prefs.sound = !prefs.sound
    setPrefs()
  }
  if (id === 'expand') {
    const action = document.fullscreenElement ? document.exitFullscreen() : game.requestFullscreen()
    action?.catch(() => {})
  }
  if (id === 'prev' || id === 'next') select(mode, course + (id === 'next' ? 1 : -1))
  if (['settings', 'guide', 'records', 'courseName'].includes(id)) modal(id)
  if (b.dataset.mode) select(+b.dataset.mode, course)
  if (b.dataset.trail) {
    select(mode, +b.dataset.trail)
    closeSheet()
  }
  if (b.dataset.pref) {
    const k = b.dataset.pref
    prefs[k] = !prefs[k]
    setPrefs()
    b.setAttribute('aria-checked', prefs[k])
    if (k === 'motion') drift(performance.now() / 1000)
  }
  audio.cue('select')
})
if (!document.fullscreenEnabled) $('expand').hidden = true
document.addEventListener('fullscreenchange', () => {
  $('expand').innerHTML = icon(document.fullscreenElement ? 'shrink' : 'expand')
  $('expand').ariaLabel = $('expand').title = document.fullscreenElement ? '退出全屏' : '全屏'
})
window.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return
  const k = e.code
  if (!e.repeat) audio.unlock()
  if (dialog.open) {
    if (k === 'KeyP' && phase === 'pause' && !e.repeat) resume()
    return
  }
  if (phase === 'menu' && !e.repeat) {
    if (
      k === 'Enter' &&
      (document.activeElement.tagName !== 'BUTTON' || document.activeElement.classList.contains('mode'))
    ) {
      e.preventDefault()
      start()
      return
    }
    if (k.startsWith('Arrow')) {
      e.preventDefault()
      document.activeElement.blur()
      select(
        mode + (k === 'ArrowDown') - (k === 'ArrowUp'),
        course + (k === 'ArrowRight') - (k === 'ArrowLeft'),
      )
      audio.cue('select')
    }
  }
  if (phase !== 'run') return
  if (
    [
      'ArrowLeft',
      'ArrowRight',
      'ArrowUp',
      'ArrowDown',
      'Space',
      'Escape',
      'KeyP',
      'KeyC',
      'KeyS',
      'KeyW',
      'KeyA',
      'KeyD',
    ].includes(k)
  )
    e.preventDefault()
  if (e.repeat) return
  if (k === 'Escape' || k === 'KeyP') {
    pause()
    return
  }
  keys.add(k)
  if (k === 'Space') jump = true
})
window.addEventListener('keyup', (e) => keys.delete(e.code))
for (const b of document.querySelectorAll('[data-key]')) {
  b.onpointerdown = (e) => {
    e.preventDefault()
    b.setPointerCapture(e.pointerId)
    b.classList.add('held')
    keys.add(b.dataset.key)
    if (b.dataset.key === 'Space') jump = true
  }
  b.onlostpointercapture = () => {
    b.classList.remove('held')
    keys.delete(b.dataset.key)
  }
}
window.addEventListener('blur', pause)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause()
})
window.addEventListener('resize', () => {
  if (world && phase !== 'loading') {
    world.resize()
    if (phase !== 'run') world.draw(0, count, endTime)
  }
})
requestAnimationFrame(animate)
loadGame().catch(() => {})
