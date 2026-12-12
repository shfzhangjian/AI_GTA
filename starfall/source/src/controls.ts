import { defaults, clock, phase, type Settings } from './frame'

const get = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T
const input = (id: string) => get<HTMLInputElement>(id)
const svg = (node: Element, icon: string) => node.querySelector('use')!.setAttribute('href', '#' + icon)
const tick = '<svg class="tick"><use href="#check"/></svg>'
const speedOptions = [30, 60, 120, 240, 480, 960]
const views = [
  { id: -1, title: '山谷全景', time: 120 },
  { id: 0, title: '余晖', time: 0 },
  { id: 1, title: '银色裂谷', time: 285 },
  { id: 2, title: '蓝调时刻', time: 567 },
]
const sliders = [
  ['intensity', '银河强度', 0, 2, 0.01],
  ['width', '银带宽度', 0.4, 1.8, 0.01],
  ['tilt', '倾斜角度', -70, 70, 1],
  ['dust', '尘埃浓度', 0, 2, 0.01],
  ['bloom', '泛光强度', 0, 1.5, 0.01],
] as const

let messageTimer = 0
export function notify(message: string, duration = 2200) {
  window.clearTimeout(messageTimer)
  const node = get('status')
  node.textContent = message
  node.hidden = false
  if (duration) messageTimer = window.setTimeout(() => (node.hidden = true), duration)
}

export function createControls(s: Settings, render: (state: Settings) => void) {
  const root = get('controls'),
    timeline = root.querySelector<HTMLElement>('.timeline')!
  const canvas = get<HTMLCanvasElement>('view')
  const scrub = input('scrub'),
    hint = get('hint')
  const run = get('run'),
    label = get('phase'),
    readout = get('clock')
  let popup: HTMLElement | null = null
  let openedBy: HTMLElement | null = null
  let dragging = false,
    resume = false,
    lastClock = '',
    lastPhase = ''
  function close(restoreFocus = false) {
    if (popup) popup.hidden = true
    openedBy?.setAttribute('aria-expanded', 'false')
    if (restoreFocus) openedBy?.focus()
    popup = null
    openedBy = null
  }
  function toggleHide() {
    close()
    root.inert = !root.inert
  }

  function time() {
    timeline.style.setProperty('--t', s.minutes / 5.9 + '%')
    if (!dragging) scrub.value = String(s.minutes)
    const stamp = clock(s.minutes),
      next = phase(s.minutes)
    if (lastClock !== stamp) {
      readout.textContent = lastClock = stamp
      scrub.setAttribute('aria-valuetext', stamp)
    }
    if (next !== lastPhase) {
      label.textContent = lastPhase = next
      svg(label.parentElement!, s.minutes < 51 || s.minutes > 550 ? 'sun' : 'moon')
    }
  }
  function play(value: boolean) {
    s.playing = value
    svg(run, value ? 'pause' : 'play')
    const title = value ? '暂停' : '播放'
    run.setAttribute('aria-label', title)
    run.title = title + ' (空格)'
  }
  function seek(minutes: number) {
    s.minutes = Math.max(0, Math.min(590, minutes))
    time()
  }
  const marks = document.querySelector('.ruler')!
  for (let n = 0; n <= 590; n += 5) {
    const mark = document.createElement('i')
    mark.style.left = n / 5.9 + '%'
    if (n % 60 === 45) mark.className = 'hour'
    if ([0, 105, 285, 465, 590].includes(n)) mark.className = 'mark'
    marks.append(mark)
  }
  function tooltip(fraction: number) {
    hint.textContent = clock(fraction * 590)
    hint.style.left = fraction * 100 + '%'
    hint.hidden = false
  }
  scrub.onpointermove = (e) => {
    const { left, width } = scrub.getBoundingClientRect()
    tooltip(Math.min(1, Math.max(0, (e.clientX - left) / width)))
  }
  scrub.onpointerleave = () => {
    if (!dragging) hint.hidden = true
  }
  scrub.onpointerdown = (e) => {
    scrub.setPointerCapture(e.pointerId)
    dragging = true
    resume = s.playing
    play(false)
  }
  scrub.onlostpointercapture = () => {
    dragging = false
    hint.hidden = true
    play(resume && s.minutes < 590)
  }
  scrub.oninput = () => {
    if (!dragging) play(false)
    seek(scrub.valueAsNumber)
    if (dragging) tooltip(s.minutes / 590)
  }
  run.onclick = () => play(!s.playing)

  const speedButtons = speedOptions.map((value) => {
    const btn = document.createElement('button')
    btn.innerHTML = '<span>' + value + '×</span>' + tick
    btn.onclick = () => {
      s.speed = value
      syncSpeed()
      close(true)
    }
    get('speeds').append(btn)
    return btn
  })
  function syncSpeed() {
    get('speed').querySelector('span')!.textContent = s.speed + '×'
    speedButtons.forEach((btn, i) => btn.setAttribute('aria-pressed', String(s.speed === speedOptions[i])))
  }
  const presetButtons = views.map(({ id, time: at, title }) => {
    const option = document.createElement('button')
    option.className = 'preview'
    option.innerHTML =
      '<canvas width="206" height="120"></canvas><span>' +
      title +
      '<small>' +
      clock(at) +
      '</small></span>' +
      tick
    option.onclick = () => {
      play(false)
      s.preset = id
      seek(at)
      syncView()
      close(true)
    }
    get('presets').append(option)
    return option
  })
  function syncView() {
    get('preset').querySelector('span')!.textContent =
      s.preset === -1 ? '视角预设' : views[s.preset + 1].title
    presetButtons.forEach((btn, i) => btn.setAttribute('aria-pressed', String(views[i].id === s.preset)))
  }
  // Draw four off-clock samples of our actual scene. No image assets are loaded.
  function previews() {
    for (let i = 0; i < views.length; i++) {
      const target = presetButtons[i].querySelector('canvas')!
      const ctx = target.getContext('2d')!
      const { id, time } = views[i]
      render({ ...s, preset: id, minutes: time })
      const r = Math.max(target.width / canvas.width, target.height / canvas.height)
      const w = canvas.width * r,
        h = canvas.height * r
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(canvas, (target.width - w) * 0.5, (target.height - h) * 0.5, w, h)
    }
    render(s)
  }
  for (const [key, name, min, max, step] of sliders) {
    const node = document.createElement('label')
    node.innerHTML =
      name +
      '<input type="range" min="' +
      min +
      '" max="' +
      max +
      '" step="' +
      step +
      '" id="' +
      key +
      '"><output id="' +
      key +
      'Value"></output>'
    get('sliders').append(node)
    input(key).oninput = () => {
      s[key] = input(key).valueAsNumber
      syncSettings()
    }
  }
  for (const key of ['parallax', 'galaxy'] as const) {
    input(key).onchange = () => {
      s[key] = input(key).checked
      syncSettings()
    }
  }
  function syncSettings() {
    for (const [key, , min, max] of sliders) {
      const el = input(key)
      el.value = String(s[key])
      el.style.setProperty('--ratio', (100 * (s[key] - min)) / (max - min) + '%')
      el.disabled = key !== 'bloom' && !s.galaxy
      const display = key === 'tilt' ? s[key] + '°' : s[key].toFixed(2)
      el.setAttribute('aria-valuetext', display)
      get(key + 'Value').textContent = display
    }
    input('galaxy').checked = s.galaxy
    input('parallax').checked = s.parallax
  }
  get('reset').onclick = () => {
    for (const [key] of sliders) s[key] = defaults[key]
    s.galaxy = s.parallax = true
    syncSettings()
  }
  get('close').onclick = () => close(true)

  for (const id of ['tuning', 'preset', 'speed']) {
    const trigger = get(id)
    trigger.onclick = () => {
      const prev = openedBy
      close()
      if (trigger === prev) return
      const node = get(trigger.getAttribute('aria-controls')!)
      if (id === 'preset') previews()
      trigger.setAttribute('aria-expanded', 'true')
      openedBy = trigger
      popup = node
      popup.hidden = false
    }
  }
  let dismissOnly = false
  document.addEventListener('pointerdown', (e) => {
    dismissOnly = false
    if (popup && !openedBy?.parentElement?.contains(e.target as Node)) {
      dismissOnly = true
      close()
    }
  })
  canvas.onclick = () => {
    if (!dismissOnly) toggleHide()
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      notify('当前窗口不支持全屏，可使用浏览器全屏功能')
    }
  }
  get('fullscreen').onclick = fullscreen
  document.onfullscreenchange = () => {
    const button = get('fullscreen')
    svg(button, document.fullscreenElement ? 'small' : 'wide')
    const name = document.fullscreenElement ? '退出全屏' : '全屏'
    button.title = name + ' (F)'
    button.setAttribute('aria-label', name)
  }
  function capture() {
    render(s)
    const stamp = clock(s.minutes).replace(':', '')
    canvas.toBlob((blob) => {
      if (!blob) return notify('无法生成截图')
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = '星野漫行-' + stamp + '.png'
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(link.href), 10000)
      notify('已保存星空截图')
    })
  }
  get('snap').onclick = capture
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (e.code === 'Escape') {
      if (root.inert) toggleHide()
      else close(true)
    }
    if (e.code === 'KeyH') toggleHide()
    if (e.code === 'KeyF') void fullscreen()
    if (e.code === 'KeyS') capture()
    if (
      e.code === 'Space' &&
      !(e.target instanceof HTMLButtonElement && e.target.matches(':focus-visible'))
    ) {
      e.preventDefault()
      if (!e.repeat) play(!s.playing)
    }
    if (!(e.target instanceof HTMLInputElement) && (e.code === 'ArrowRight' || e.code === 'ArrowLeft')) {
      e.preventDefault()
      play(false)
      seek(s.minutes + (e.code === 'ArrowRight' ? 5 : -5))
    }
  })
  syncSpeed()
  syncView()
  syncSettings()
  play(s.playing)
  time()
  return { time }
}
