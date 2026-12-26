import { art, edges } from './art.js'
import { Sim } from './sim.js'
import { View } from './view.js'
import { store, $, setup, update, record, dialog } from './ui.js'
import { drawHud, resetHud } from './hud.js'
import { sound, tickSound } from './sound.js'
import { clamp, heli, jet, kind, active, selectKind, options } from './config.js'
import { roster } from './ui.js'
import { Sim as Jet } from './jet/sim.js'
import { drawHud as jetHUD, resetHud as resetJet } from './jet/hud.js'

const keys = new Set(),
  fixed = 1 / 120,
  canvas = $('#hud'),
  ctx = canvas.getContext('2d'),
  sky = $('#sky')
let view,
  sim = null,
  mode = 0,
  page = '',
  last = 0,
  accumulator = 0,
  drag = false,
  small = false,
  loading = false,
  clock = 0,
  joyX = 0,
  joyY = 0
let mouseX = 0,
  mouseY = 0,
  aimPoint = null
const press = {
  KeyG: 'gear',
  KeyR: 'weapon',
  KeyF: 'flare',
  KeyT: 'cycle',
  Tab: 'cycle',
  KeyM: 'missile',
  Enter: 'finish',
}
function resize() {
  small = matchMedia('(max-aspect-ratio:11/10),(max-width:740px) and (min-height:510px)').matches
  const dpr = Math.min(devicePixelRatio, 1.7)
  canvas.width = innerWidth * dpr
  canvas.height = innerHeight * dpr
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  $('#touch').hidden = !store.touch
  if (view) {
    view.resize(store.quality)
    if (page && sim) view.fly(sim, 0, 1, mode, false, false)
    else if (page) view.menu(clock, small)
  }
  edges(!sim)
}
function clear() {
  keys.clear()
  aimPoint = null
  joyX = joyY = 0
  drag = false
  $('#stick span').style.translate = '0 0'
  for (const b of document.querySelectorAll('.held')) b.classList.remove('held')
}
function home() {
  page = ''
  sim = null
  $('#modal').hidden = true
  $('#menu').hidden = false
  $('#playUI').hidden = true
  sky.style.cursor = 'grab'
  sky.style.filter = ''
  view.stop()
  clear()
  update()
  view.select(store.jet)
  resize()
  tickSound(null, 0)
}
function setTouch() {
  const bank = jet
    ? [
        [
          ['KeyW', '加速'],
          ['KeyS', '减速'],
          ['KeyB', '刹车'],
        ],
        [
          ['KeyT', '目标'],
          ['KeyR', '切弹'],
          ['KeyF', '诱饵'],
          ['KeyH', '辅助'],
          ['Space', '航炮'],
          ['KeyM', '导弹'],
        ],
        [
          ['KeyC', '视角'],
          ['KeyG', '收轮'],
          ['KeyZ', '放大'],
        ],
      ]
    : [
        heli
          ? [
              ['ShiftLeft', '爬升'],
              ['ControlLeft', '下降'],
            ]
          : [],
        [
          ['KeyT', '目标'],
          ['KeyX', heli ? '诱饵' : '烟幕'],
          ['Space', heli ? '悬停' : '刹车'],
          ['KeyH', '辅助'],
          ['KeyJ', heli ? '机炮' : '主炮'],
          ['KeyF', heli ? '导弹' : '机枪'],
        ],
        [
          ['KeyC', '视角'],
          ['KeyZ', '放大'],
        ],
      ]
  ;['thrust', 'weapons', 'other'].forEach((name, i) => {
    $('#' + name).innerHTML = bank[i]
      .map(([k, v]) => '<button data-key="' + k + '">' + v + '</button>')
      .join('')
  })
  bindTouch()
}
function swap(i) {
  if (i === active) return
  selectKind(i)
  store.jet = jet ? options[i][4] : store.variants[kind] || 0
  store.mission = store.pages[options[i][0]] || 0
  roster()
  setTouch()
  home()
}
function change(step) {
  if (jet) return swap(2 + ((active - 2 + step + 3) % 3))
  store.jet = (store.jet + step + 3) % 3
  view.select(store.jet)
  update()
}
function close() {
  if (page === 'done') return home()
  if (sim && page !== 'paused') return show('paused')
  page = ''
  $('#modal').hidden = true
  clear()
  last = performance.now()
}
function show(id) {
  page = id
  clear()
  tickSound(null, 0)
  dialog(id, sim, { close, home, start, show, resize, finish })
}
function start() {
  if (loading) return
  loading = true
  clear()
  page = ''
  $('#modal').hidden = true
  $('#loading span').textContent = '正在准备任务…'
  $('#loading').hidden = false
  sound('start', store.volume)
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      mode = 0
      accumulator = 0
      sim = jet
        ? new Jet(store.mission, store.jet, store.level)
        : new Sim(kind, store.mission, store.jet, store.level)
      view.start(sim)
      resetHud()
      resetJet()
      $('#menu').hidden = true
      $('#playUI').hidden = false
      sky.style.cursor = 'crosshair'
      resize()
      view.fly(sim, 0, 0, 0, false, false)
      $('#loading').hidden = true
      loading = false
      last = performance.now()
    }),
  )
}
function finish() {
  sim.press('finish')
  if (sim.state === 'won') {
    record(sim)
    show('done')
  }
}
const has = (...k) => k.some((x) => keys.has(x))
function action(k) {
  keys.add(k)
  if (k === 'KeyC') {
    mode = (mode + 1) % 3
    sim.say?.(
      [
        heli || jet ? '追尾视角' : '跟车视角',
        heli || jet ? '座舱视角' : '炮镜视角',
        sim.target || sim.waypoint ? '锁定视角' : '锁定视角 · 等待目标',
      ][mode],
      1,
    )
  }
  if (k === 'Escape' || k === 'KeyP') return show('paused')
  const key = jet ? press[k] : { KeyT: 'cycle', Tab: 'cycle', KeyX: 'decoy', Enter: 'finish' }[k]
  if (key) sim.press(key)
}
function input() {
  // Keep the point on the terrain steady when the turret turns under the cursor.
  if (!has('Mouse2')) aimPoint = null
  else if (!jet && !aimPoint) aimPoint = view.point(sim, mouseX, mouseY)
  if (!jet)
    return {
      forward: clamp((store.invert ? joyY : -joyY) + has('KeyW', 'ArrowUp') - has('KeyS', 'ArrowDown'), -1, 1),
      turn: clamp(joyX + has('KeyD', 'ArrowRight') - has('KeyA', 'ArrowLeft'), -1, 1),
      strafe: has('KeyE') - has('KeyQ'),
      lift: has('ShiftLeft', 'ShiftRight', 'KeyR') - has('ControlLeft', 'ControlRight', 'KeyV'),
      brake: has('Space'),
      fire: has('Mouse0', 'KeyJ'),
      alt: has('KeyF'),
      assist: has('KeyH'),
      aim: aimPoint,
    }
  return {
    pitch: clamp(joyY + has('ArrowDown') - has('ArrowUp'), -1, 1) * (store.invert ? -1 : 1),
    roll: clamp(joyX + has('ArrowRight', 'KeyD') - has('ArrowLeft', 'KeyA'), -1, 1),
    yaw: has('KeyE') - has('KeyQ'),
    throttle: has('KeyW', 'ShiftLeft') - has('KeyS', 'ControlLeft'),
    brake: has('KeyB'),
    gun: has('Space', 'Mouse0'),
    assist: has('KeyH'),
  }
}
addEventListener('keydown', (e) => {
  if (!view || loading || e.metaKey || e.altKey) return
  const k = e.code
  if (page) {
    if (e.repeat && k === 'Enter') return e.preventDefault()
    if (k === 'Escape') {
      e.preventDefault()
      close()
    }
    return
  }
  if (sim) {
    e.preventDefault()
    if (!e.repeat) action(k)
  } else if (/^Digit[1-5]$/.test(k)) {
    swap(Number(k.at(-1)) - 1)
  } else if (k === 'ArrowUp' || k === 'ArrowDown') {
    store.mission = (store.mission + (k === 'ArrowUp' ? 6 : 1)) % 7
    update()
    e.preventDefault()
  } else if (k === 'ArrowLeft' || k === 'ArrowRight') {
    change(k === 'ArrowLeft' ? -1 : 1)
    e.preventDefault()
  } else if (k === 'Enter' && !e.repeat && !e.target.closest('button:focus-visible')) {
    e.preventDefault()
    start()
  }
})
addEventListener('keyup', (e) => keys.delete(e.code))
addEventListener('blur', () => {
  clear()
  if (sim && !page && !loading) show('paused')
})
addEventListener('resize', resize)
document.addEventListener('visibilitychange', () => {
  if (document.hidden && sim && !page && !loading) show('paused')
})
sky.oncontextmenu = (e) => e.preventDefault()
sky.onpointerdown = (e) => {
  if (page || loading) return
  sky.setPointerCapture(e.pointerId)
  if (sim) {
    aimPoint = null
    mouseX = e.clientX
    mouseY = e.clientY
    if (e.button === 2) action(jet ? 'KeyM' : 'Mouse2')
    else action('Mouse0')
  } else drag = { x: e.clientX }
}
sky.onpointermove = (e) => {
  aimPoint = null
  mouseX = e.clientX
  mouseY = e.clientY
  if (!drag || sim) return
  view.angle += (e.clientX - drag.x) * 0.009
  drag.x = e.clientX
}
sky.onmousedown = (e) => {
  if (sim && !page && !loading) {
    if (e.button === 0) keys.add('Mouse0')
    if (!jet && e.button === 2) keys.add('Mouse2')
  }
}
addEventListener('mouseup', (e) => keys.delete('Mouse' + e.button))
sky.onlostpointercapture = () => {
  keys.delete('Mouse2')
  drag = false
  keys.delete('Mouse0')
  keys.delete('KeyM')
}
function bindTouch() {
  for (const el of document.querySelectorAll('[data-key]')) {
    el.oncontextmenu = (e) => e.preventDefault()
    el.onpointerdown = (e) => {
      e.preventDefault()
      el.setPointerCapture(e.pointerId)
      if (!page && sim) action(el.dataset.key)
      el.classList.add('held')
    }
    el.onlostpointercapture = () => {
      keys.delete(el.dataset.key)
      el.classList.remove('held')
    }
  }
}
const stick = $('#stick')
stick.onpointerdown = (e) => {
  stick.setPointerCapture(e.pointerId)
  stick.onpointermove(e)
}
stick.onpointermove = (e) => {
  if (!stick.hasPointerCapture(e.pointerId)) return
  const b = stick.getBoundingClientRect(),
    r = b.width * 0.31
  joyX = clamp((e.clientX - b.left - b.width / 2) / r, -1, 1)
  joyY = clamp((e.clientY - b.top - b.height / 2) / r, -1, 1)
  stick.firstElementChild.style.translate = joyX * r + 'px ' + joyY * r + 'px'
}
stick.onlostpointercapture = () => {
  joyX = joyY = 0
  stick.firstElementChild.style.translate = '0 0'
}
function frame(t) {
  const dt = Math.max(0, Math.min((t - last) / 1000, 0.32))
  last = t
  if (!page && !loading) {
    if (sim) {
      accumulator += dt
      const c = input()
      while (accumulator >= fixed) {
        sim.step(fixed, c)
        accumulator -= fixed
      }
      const events = sim.events.splice(0),
        f = accumulator / fixed
      if (sim.gray || sky.style.filter)
        sky.style.filter = sim.gray ? 'grayscale(' + sim.gray.toFixed(2) + ')' : ''
      view.fly(sim, dt, f, mode, has('KeyZ'), store.shake)
      ;(jet ? jetHUD : drawHud)(ctx, view.camera, sim, events, mode, c, store, f)
      tickSound(sim, store.volume, events)
      $('#finish').hidden = sim.state !== 'bonus' && sim.mission < 5
      if (sim.state === 'won' || sim.state === 'lost') {
        record(sim)
        show('done')
      }
    } else {
      clock += dt
      view.menu(clock, small)
    }
  }
  requestAnimationFrame(frame)
}
function init() {
  try {
    art()
    setup(change, start, show, swap)
    setTouch()
    view = new View()
    $('#finish').onclick = finish
    home()
    $('#loading').hidden = true
    requestAnimationFrame(frame)
  } catch (e) {
    console.error(e)
    $('#loading span').textContent = '无法初始化 3D 场景，请在启用 WebGL 2 的浏览器中打开。'
  }
}
init()
