import { MAPS, survey, clamp } from './terrain.js'
import { mapBounds, normalizeMap, mapIssue } from './customMaps.js'
import { icon } from './icons.js'
import './editor.css'

const shelves = 'iron-front.theatres.v1'
const regions = { autumn: '秋林', alpine: '雪岭', dry: '戈壁' }
const colors = { autumn: [98, 111, 76], alpine: [149, 168, 171], dry: [161, 124, 84] }
const names = ['南方基地', '北方基地', '补给站 A', '补给站 B', '补给站 C', '矿区 1', '矿区 2', '矿区 3', '矿区 4']
const gold = '#ffcb5a',
  friendly = '#8af5cc',
  enemy = '#ff7766',
  ore = '#88d5ff'
const glyphs = {
  save: 'M4 3h13l4 4v14H4zM8 3v6h8V3m-8 18v-8h9v8',
  load: 'M3 6h6l2 3h10v11H3V4h6l2 2h7v2M3 19l3-7h15',
  del: 'M4 6h16m-14 0 1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7',
  import: 'M12 15V3m-5 7 5 5 5-5M4 15v5h16v-5',
  export: 'M12 15V3M7 8l5-5 5 5M4 15v5h16v-5',
  dice: 'M2 7l15-5 5 15-15 5zM8 10h.1m4 2h.1m4 2h.1',
  undo: 'M4 4v7h7M4 11c3-8 15-7 16 1 1 7-7 11-13 6',
  pin: 'M12 21c4-5 7-8 7-12a7 7 0 1 0-14 0c0 4 3 7 7 12zM9 9a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  ore: 'M3 9l5-5h8l5 5-9 12zM3 9h18M12 21 8 9l4-5 4 5z',
}
const symbol = (k) =>
  glyphs[k]
    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="' +
      glyphs[k] +
      '"/></svg>'
    : icon(k)
const clone = (m) => ({ ...m, sites: m.sites.map((p) => [...p]), mines: m.mines.map((p) => [...p]) })
const points = (m) => [[m.home, 110], [m.away, -110], ...m.sites, ...m.mines]
const bounds = (i) =>
  i < 2 ? [mapBounds.base, 0] : i < 5 ? [mapBounds.siteX, mapBounds.siteZ] : [mapBounds.mineX, mapBounds.mineZ]
const size = 640,
  scale = size / 350,
  px = (n) => size / 2 + n * scale

function readSaved() {
  try {
    const raw = JSON.parse(localStorage.getItem(shelves) || '[]')
    return Array.isArray(raw) ? raw.map(normalizeMap).filter(Boolean) : []
  } catch {
    return []
  }
}
function randomLayout(m) {
  const random = (a, b) => a + Math.floor(Math.random() * (b - a + 1))
  for (let i = 0; i < 80; i++) {
    const v = {
      ...m,
      home: random(-89, 89),
      away: random(-89, 89),
      seed: random(1, 999999),
      sites: [
        [random(-128, -73), random(-47, 45)],
        [random(-39, 39), random(-31, 31)],
        [random(71, 129), random(-46, 46)],
      ],
      mines: [
        [0, 0],
        [0, 0],
        [random(-147, -113), random(-66, 55)],
        [random(113, 147), random(-56, 64)],
      ],
    }
    v.mines[0] = [v.home - random(53, 66), random(68, 88)]
    v.mines[1] = [v.away + random(53, 66), random(-88, -68)]
    if (!mapIssue(v)) return v
  }
  return { ...m, seed: random(1, 999999) }
}

// Sample the same height function, four road splines and vegetation clearances as the match.
function topography(m, quick = false) {
  const w = survey(m),
    surface = document.createElement('canvas'),
    density = quick ? 148 : 396
  surface.width = surface.height = density
  const ctx = surface.getContext('2d'),
    im = ctx.createImageData(density, density)
  const heights = new Float32Array(density * density),
    step = 350 / density
  let high = -Infinity,
    low = Infinity
  for (let i = 0; i < heights.length; i++) {
    heights[i] = w.heightAt(((i % density) + 0.5) * step - 175, (((i / density) | 0) + 0.5) * step - 175)
    high = Math.max(high, heights[i])
    low = Math.min(low, heights[i])
  }
  const rgb = colors[m.biome],
    dry = m.biome === 'dry'
  for (let i = 0; i < heights.length; i++) {
    const x = ((i % density) + 0.5) * step - 175,
      z = (((i / density) | 0) + 0.5) * step - 175
    const h = heights[i],
      dx = ((heights[i + 1] ?? h) - h) / step,
      dz = ((heights[i + density] ?? h) - h) / step
    const grade = clamp(46 * dx + 38 * dz, -47, 46)
    const contour = (h + 200) % 2.4 < Math.min(0.34, Math.hypot(dx, dz) * step * 0.48)
    const texture = w.n(x * 0.23, z * 0.23),
      warp = w.n(x * 0.041, z * 0.041)
    const forest = w.clearance(x, z) > 1 && warp + texture * 0.63 > -0.06
    const shade = grade + h * 2.1 + texture * 12 + warp * 7 - (contour ? 22 : 0) - (forest ? (dry ? 11 : 29) : 0)
    im.data[i * 4] = rgb[0] + shade - (forest && !dry ? 12 : 0)
    im.data[i * 4 + 1] = rgb[1] + shade
    im.data[i * 4 + 2] = rgb[2] + shade + (forest && !dry ? 6 : 0)
    im.data[i * 4 + 3] = 255
  }
  ctx.putImageData(im, 0, 0)
  const layer = document.createElement('canvas')
  layer.width = layer.height = size
  layer.relief = Math.round(high - low)
  const g = layer.getContext('2d')
  g.drawImage(surface, 0, 0, size, size)
  g.lineCap = 'round'
  g.lineJoin = 'round'
  w.paths.forEach((path, index) => {
    g.beginPath()
    for (const a of path) g.lineTo(px(a.x), px(a.z))
    g.lineWidth = index ? 8 : 17
    g.strokeStyle = '#272a216e'
    g.stroke()
    g.lineWidth = index ? 5 : 14
    g.strokeStyle = index ? '#ddd3ab99' : '#a19c8b'
    g.stroke()
    if (!index) {
      g.lineWidth = 10
      g.strokeStyle = '#585748'
      g.stroke()
      g.setLineDash([5, 6])
      g.lineWidth = 1.35
      g.strokeStyle = '#f1d6a5'
      g.stroke()
      g.setLineDash([])
    }
  })
  for (const d of [-150, -100, -50, 0, 50, 100, 150]) {
    g.lineWidth = d === 0 ? 1.35 : 0.8
    g.strokeStyle = d === 0 ? '#edf9ec47' : '#edf9ec35'
    g.beginPath()
    g.moveTo(px(d), 0)
    g.lineTo(px(d), size)
    g.moveTo(0, px(d))
    g.lineTo(size, px(d))
    g.stroke()
  }
  const vignette = g.createRadialGradient(320, 320, 106, 320, 320, 441)
  vignette.addColorStop(0, '#05141112')
  vignette.addColorStop(0.76, '#05141138')
  vignette.addColorStop(1, '#05141170')
  g.fillStyle = vignette
  g.fillRect(0, 0, size, size)
  return layer
}

function marker(g, x, z, id, active) {
  const base = id < 2,
    supply = id >= 2 && id < 5,
    color = base ? (id ? enemy : friendly) : supply ? gold : ore
  g.save()
  g.translate(px(x), px(z))
  const radius = base ? 65 : supply ? 27 : 21
  g.fillStyle = color + '22'
  g.strokeStyle = color + 'ab'
  g.lineWidth = 1.4
  g.setLineDash([6, 4])
  g.beginPath()
  g.arc(0, 0, radius, 0, Math.PI * 2)
  g.stroke()
  g.fill()
  g.setLineDash([])
  if (base) {
    for (const [a, b, w, h] of [
      [-18, 1, 16, 14],
      [16, 4, 14, 12],
      [-17, 22, 10, 10],
      [13, 30, 18, 13],
      [30, -9, 9, 10],
      [-35, 11, 10, 12],
    ]) {
      const s = id ? -1 : 1
      g.fillStyle = '#182422ce'
      g.fillRect((s * a - w / 2) * scale, (s * b - h / 2) * scale, w * scale, h * scale)
      g.strokeStyle = color + 'be'
      g.lineWidth = 1.1
      g.strokeRect((s * a - w / 2) * scale, (s * b - h / 2) * scale, w * scale, h * scale)
    }
  }
  if (active) {
    g.strokeStyle = '#fff7d9'
    g.lineWidth = 2.7
    g.beginPath()
    for (let i = 0; i < 4; i++) {
      g.moveTo(-26, -14)
      g.lineTo(-26, -26)
      g.lineTo(-14, -26)
      g.rotate(Math.PI / 2)
    }
    g.stroke()
    if (base) {
      g.fillStyle = '#fff7d9'
      for (const d of [-1, 1]) {
        g.beginPath()
        g.moveTo(d * 42, 0)
        g.lineTo(d * 31, -6)
        g.lineTo(d * 31, 6)
        g.fill()
      }
    }
  }
  g.shadowColor = '#000b'
  g.shadowBlur = 5
  g.fillStyle = '#101a1a'
  g.strokeStyle = color
  g.lineWidth = 2.5
  g.beginPath()
  if (base) g.rect(-19, -18, 38, 36)
  else if (supply) {
    g.moveTo(0, -21)
    g.lineTo(21, 0)
    g.lineTo(0, 21)
    g.lineTo(-21, 0)
    g.closePath()
  } else g.arc(0, 0, 15, 0, Math.PI * 2)
  g.fill()
  g.stroke()
  g.shadowBlur = 0
  g.fillStyle = color
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = 'bold ' + (base ? 18 : supply ? 20 : 14) + 'px Menlo,monospace'
  g.fillText(base ? 'HQ' : supply ? 'ABC'[id - 2] : 'M' + (id - 4), 0, 1)
  g.restore()
}

function renderMap(canvas, layer, m, selected) {
  const g = canvas.getContext('2d')
  g.setTransform(canvas.width / size, 0, 0, canvas.height / size, 0, 0)
  g.drawImage(layer, 0, 0)
  const list = points(m)
  list.forEach(([x, z], i) => {
    if (i !== selected) marker(g, x, z, i, false)
  })
  marker(g, ...list[selected], selected, true)
  g.fillStyle = '#071111ad'
  g.fillRect(12, 12, 117, 32)
  g.fillStyle = '#f5f6e6'
  g.font = 'bold 14px Menlo,monospace'
  g.textAlign = 'left'
  g.fillText('底图 350 m', 22, 33)
  g.textAlign = 'center'
  g.font = 'bold 16px Menlo,monospace'
  g.fillText('N', 609, 26)
  g.beginPath()
  g.moveTo(609, 31)
  g.lineTo(601, 53)
  g.lineTo(609, 49)
  g.lineTo(617, 53)
  g.fill()
  g.fillStyle = '#0c1212b0'
  g.fillRect(12, 592, 117, 34)
  g.fillStyle = '#f1f2e6'
  g.font = '13px Menlo,monospace'
  g.fillText('50 m', 70, 607)
  g.fillRect(24, 615, 50 * scale, 2)
  for (const x of [0, 25, 50]) g.fillRect(24 + x * scale, 611, 2, 6)
}

export function openEditor(container, map, onPlay, onBack) {
  const source = typeof map === 'number' ? MAPS[map] : map
  const initial = normalizeMap(source) || normalizeMap(MAPS[0])
  if (source?.i !== -1) initial.name += ' · 改'
  let m = clone(initial),
    saved = readSaved(),
    current = saved.find((q) => JSON.stringify(q) === JSON.stringify(initial))?.name || ''
  let active = 3,
    drag = null,
    layer = null,
    timer = 0,
    lastPaint = 0,
    confirmDelete = '',
    history = []
  const article = document.createElement('article')
  article.className = 'panel cartographer'
  article.setAttribute('aria-label', '战区编辑器')
  const button = (id, key, label, extra = '') =>
    '<button type="button" data-edit="' + id + '" ' + extra + '>' + symbol(key) + label + '</button>'
  const biomeNames = Object.entries(regions)
    .map(([id, name]) => '<button type="button" data-climate="' + id + '"><i></i>' + name + '</button>')
    .join('')
  article.innerHTML = `
    <div class="ce-top">
      <h2>${icon('map')}战区编辑器<small>MAP EDITOR</small></h2>
      <div class="ce-actions">
        ${button('import', 'import', '导入 JSON')}
        ${button('export', 'export', '导出 JSON')}
        ${button('exit', 'close', '', 'aria-label="返回战区选择"')}
      </div>
      <input class="ce-file" type="file" accept=".json,application/json" hidden>
    </div>
    <div class="ce-content">
      <div class="ce-preview">
        <canvas width="1024" height="1024" tabindex="0" aria-label="战区地形预览。拖动据点，或使用方向键微调位置。"></canvas>
        <div class="ce-legend">
          <span>${icon('shield')}南方基地</span><span>${icon('shield')}北方基地</span>
          <span>${icon('diamond')}补给站</span><span>${symbol('ore')}矿区</span>
        </div>
      </div>
      <div class="ce-aside">
        <div class="ce-fields">
          <label class="ce-line"><span>战区名称</span><input class="ce-name" maxlength="22" autocomplete="off" aria-label="战区名称"></label>
          <div class="ce-line"><span>地貌</span><div class="ce-climates">${biomeNames}</div></div>
          <div class="ce-line"><span>地形种子</span><div class="ce-row">
            <input class="ce-seed" type="number" min="1" max="999999999" step="1" aria-label="地形种子">
            ${button('seed', 'dice', '换种子')}
          </div></div>
          <div class="ce-data"><span>区域高差 <b class="ce-relief"></b></span><span>基地间距 <b class="ce-spacing"></b></span></div>
        </div>
        <section>
          <div class="ce-section">${symbol('pin')}据点部署
            <div class="ce-actions">${button('undo', 'undo', '撤销')}${button('random', 'swap', '随机布局')}</div>
          </div>
          <div class="ce-pos">
            <select class="ce-which" aria-label="选择据点">${names.map((v, i) => '<option value="' + i + '">' + v + '</option>').join('')}</select>
            <label><span>X</span><input type="number" class="ce-x" aria-label="东西坐标 X"></label>
            <label><span>Z</span><input type="number" class="ce-z" aria-label="南北坐标 Z"></label>
          </div>
          <div class="ce-hint">拖动标记调整布局，基地仅可东西移动。开局时按所选尺寸换算底图坐标。</div>
          <div class="ce-data"><span>距南方基地 <b class="ce-home"></b></span><span>距北方基地 <b class="ce-away"></b></span></div>
        </section>
        <section>
          <div class="ce-section">${symbol('load')}本机地图 <small class="ce-count"></small></div>
          <div class="ce-row">
            <select class="ce-library" aria-label="已保存的地图"></select>
            ${button('load', 'load', '载入')}${button('delete', 'del', '', 'aria-label="删除所选地图" title="删除所选地图"')}
          </div>
          <div class="ce-row ce-save">
            ${button('save', 'save', '保存到本机')}${button('copy', 'box', '另存副本')}
          </div>
        </section>
      </div>
    </div>
    <footer><div class="ce-status" role="status" aria-live="polite"></div>
      <button type="button" data-edit="back">返回</button>
      <button type="button" class="primary" data-edit="play">使用此战区 ${icon('next')}</button>
    </footer>`
  container.hidden = false
  container.replaceChildren(article)
  const $ = (s) => article.querySelector(s)
  const btn = (s) => $('[data-edit="' + s + '"]')
  const canvas = $('canvas'),
    site = $('.ce-which'),
    name = $('.ce-name'),
    seed = $('.ce-seed'),
    library = $('.ce-library')
  const xField = $('.ce-x'),
    zField = $('.ce-z'),
    status = $('.ce-status')
  const notify = (message, bad = false) => {
    status.classList.toggle('error', bad)
    status.textContent = message
  }
  const validate = () => {
    const issue = mapIssue(m)
    for (const id of ['play', 'save', 'copy', 'export']) btn(id).disabled = !!issue
    btn('undo').disabled = !history.length
    notify(issue || '地图校验通过', !!issue)
    return !issue
  }
  function paint() {
    renderMap(canvas, layer, m, active)
    const list = points(m)
    const meters = (a, b) => Math.round(Math.hypot(a[0] - b[0], a[1] - b[1])) + ' m'
    $('.ce-relief').textContent = layer.relief + ' m'
    $('.ce-spacing').textContent = meters(list[0], list[1])
    $('.ce-home').textContent = meters(list[active], list[0])
    $('.ce-away').textContent = meters(list[active], list[1])
  }
  function terrain(quick = false) {
    clearTimeout(timer)
    if (!quick || performance.now() - lastPaint > 96) {
      layer = topography(m, quick)
      lastPaint = performance.now()
    }
    paint()
    if (quick)
      timer = setTimeout(() => {
        if (article.isConnected) terrain()
      }, 125)
  }
  function coordinates() {
    const [x, z] = points(m)[active],
      [mx, mz] = bounds(active)
    site.value = String(active)
    xField.value = String(x)
    zField.value = String(z)
    xField.min = -mx
    xField.max = mx
    zField.min = -mz
    zField.max = mz
    zField.disabled = !mz
  }
  function refresh() {
    name.value = m.name
    seed.value = String(m.seed)
    article
      .querySelectorAll('[data-climate]')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.climate === m.biome)))
    coordinates()
    validate()
    terrain()
  }
  function clearConfirm() {
    confirmDelete = ''
    btn('delete').innerHTML = symbol('del')
    btn('delete').classList.remove('danger')
  }
  function libraryList(selected = current) {
    clearConfirm()
    library.replaceChildren()
    $('.ce-count').textContent = saved.length + ' 张'
    if (!saved.length) library.add(new Option('尚无本机地图', ''))
    for (const q of saved) library.add(new Option(q.name, q.name))
    if (saved.some((q) => q.name === selected)) library.value = selected
    library.disabled = btn('load').disabled = btn('delete').disabled = !saved.length
    btn('save').innerHTML = symbol('save') + (current ? '保存更新' : '保存到本机')
  }
  function persist(next, selected) {
    try {
      localStorage.setItem(shelves, JSON.stringify(next))
    } catch {
      notify('本机存储不可用，请导出 JSON 留存地图', true)
      return false
    }
    saved = next
    current = selected
    libraryList()
    return true
  }
  function remember(old = m) {
    const prev = history.at(-1)
    if (prev && JSON.stringify(prev) === JSON.stringify(old)) return
    history.push(clone(old))
    if (history.length > 48) history.shift()
    btn('undo').disabled = false
  }
  function move(x, z) {
    const [mx, mz] = bounds(active)
    x = Math.round(clamp(x, -mx, mx))
    z = Math.round(clamp(z, -mz, mz))
    if (active < 2) m[active ? 'away' : 'home'] = x
    else if (active < 5) m.sites[active - 2] = [x, z]
    else m.mines[active - 5] = [x, z]
  }
  function save(copy) {
    const next = normalizeMap(m)
    if (!next) {
      validate()
      return
    }
    const existing = saved.findIndex((q) => q.name === current)
    if (copy) {
      let k = 2
      const prefix = next.name.replace(/ · \d+$/, '').slice(0, 16)
      do {
        next.name = prefix + ' · ' + k++
      } while (saved.some((q) => q.name === next.name))
    } else if (saved.some((q) => q.name === next.name && q.name !== current)) {
      notify('名称已存在，请更名或另存副本', true)
      return
    }
    const list = saved.slice()
    if (!copy && existing >= 0) list.splice(existing, 1)
    list.unshift(next)
    if (!persist(list, next.name)) return
    m = clone(next)
    name.value = m.name
    notify('已保存「' + m.name + '」')
  }
  function activate(next, record = '') {
    history = []
    current = record
    m = clone(next)
    active = 3
    libraryList()
    refresh()
  }
  function leave(play) {
    clearTimeout(timer)
    const next = normalizeMap(m)
    if (play) {
      if (next) onPlay(next)
      else validate()
    } else onBack()
  }

  function locate(e) {
    const rect = canvas.getBoundingClientRect()
    return [((e.clientX - rect.left) / rect.width) * 350 - 175, ((e.clientY - rect.top) / rect.height) * 350 - 175]
  }
  function nearest(e) {
    const [x, z] = locate(e)
    let radius = Math.max(12.5, (18 * 350) / canvas.clientWidth),
      chosen = -1
    points(m).forEach(([a, b], i) => {
      const d = Math.hypot(a - x, b - z)
      if (d < radius || (d === radius && i === active)) {
        radius = d
        chosen = i
      }
    })
    return chosen
  }
  canvas.onpointerdown = (e) => {
    if (e.button !== 0 || drag) return
    const index = nearest(e)
    if (index < 0) return
    canvas.focus({ preventScroll: true })
    active = index
    const [x, z] = locate(e),
      p = points(m)[active]
    drag = { id: e.pointerId, old: clone(m), dx: p[0] - x, dz: p[1] - z, moved: false }
    canvas.setPointerCapture(e.pointerId)
    canvas.style.cursor = 'grabbing'
    coordinates()
    paint()
  }
  canvas.onpointermove = (e) => {
    if (!drag) {
      canvas.style.cursor = nearest(e) >= 0 ? 'grab' : 'default'
      return
    }
    if (e.pointerId !== drag.id) return
    const [x, z] = locate(e)
    if (!drag.moved) {
      remember(drag.old)
      drag.moved = true
    }
    move(x + drag.dx, z + drag.dz)
    coordinates()
    validate()
    terrain(true)
  }
  const stopDrag = (e) => {
    if (!drag || drag.id !== e.pointerId) return
    drag = null
    canvas.style.cursor = 'grab'
    terrain()
  }
  canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = stopDrag
  canvas.onkeydown = (e) => {
    const delta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.code]
    if (!delta) return
    e.preventDefault()
    const [x, z] = points(m)[active],
      factor = e.shiftKey ? 5 : 1
    if (!e.repeat) remember()
    move(x + delta[0] * factor, z + delta[1] * factor)
    coordinates()
    validate()
    terrain(true)
  }
  for (const input of [name, seed])
    input.onfocus = () => {
      const previous = clone(m),
        value = input.value
      input.onblur = () => {
        if (input.value !== value) remember(previous)
      }
    }
  name.oninput = () => {
    m.name = name.value
    validate()
  }
  seed.oninput = () => {
    m.seed = Number(seed.value)
    validate()
    if (m.seed >= 1 && m.seed <= mapBounds.seed) terrain(true)
  }
  for (const input of [xField, zField])
    input.onchange = () => {
      if (!input.value) {
        coordinates()
        return
      }
      remember()
      move(+xField.value, +zField.value)
      coordinates()
      validate()
      terrain()
    }
  site.onchange = () => {
    active = +site.value
    coordinates()
    paint()
    validate()
  }
  library.onchange = () => {
    clearConfirm()
    validate()
  }
  const file = $('.ce-file')
  file.onchange = async () => {
    const item = file.files?.[0]
    file.value = ''
    if (!item) return
    if (item.size > 65536) {
      notify('文件超过 64 KB，请选择战区 JSON', true)
      return
    }
    try {
      const parsed = JSON.parse(await item.text())
      if (!article.isConnected) return
      const next = normalizeMap(parsed)
      if (!next) {
        notify('导入失败 · ' + mapIssue(parsed), true)
        return
      }
      activate(next)
      notify('已导入「' + m.name + '」')
    } catch {
      notify('导入失败，请检查 JSON 文件格式', true)
    }
  }
  const undo = () => {
    if (history.length) {
      m = history.pop()
      refresh()
    }
  }
  article.onkeydown = (e) => {
    e.stopPropagation()
    if (e.key === 'Escape') {
      e.preventDefault()
      leave(false)
    }
    if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ' && e.target.tagName !== 'INPUT') {
      e.preventDefault()
      undo()
    }
  }
  article.onclick = (e) => {
    e.stopPropagation()
    const b = e.target.closest('button')
    if (!b || b.disabled) return
    const action = b.dataset.edit
    if (action !== 'delete') clearConfirm()
    if (b.dataset.climate) {
      if (m.biome !== b.dataset.climate) {
        remember()
        m.biome = b.dataset.climate
        refresh()
      }
    }
    if (action === 'back' || action === 'exit') leave(false)
    if (action === 'play') leave(true)
    if (action === 'undo') undo()
    if (action === 'seed') {
      remember()
      m.seed = 1 + Math.floor(Math.random() * 999999)
      refresh()
    }
    if (action === 'random') {
      remember()
      m = randomLayout(m)
      refresh()
    }
    if (action === 'save' || action === 'copy') save(action === 'copy')
    if (action === 'load') {
      const chosen = saved.find((q) => q.name === library.value)
      if (chosen) {
        activate(chosen, chosen.name)
        notify('已载入「' + m.name + '」')
      }
    }
    if (action === 'delete') {
      const choice = library.value
      if (!choice) return
      if (confirmDelete !== choice) {
        confirmDelete = choice
        b.textContent = '确认删除'
        b.classList.add('danger')
        notify('再次点击将删除「' + choice + '」', true)
      } else if (
        persist(
          saved.filter((q) => q.name !== choice),
          current === choice ? '' : current,
        )
      )
        notify('已删除「' + choice + '」')
    }
    if (action === 'import') file.click()
    if (action === 'export') {
      const next = normalizeMap(m)
      if (!next) {
        validate()
        return
      }
      const url = URL.createObjectURL(new Blob([JSON.stringify(next, null, 2)], { type: 'application/json' }))
      const a = document.createElement('a')
      a.href = url
      a.download = next.name + '.json'
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 1500)
      notify('已导出「' + next.name + '」')
    }
  }
  libraryList()
  refresh()
  canvas.focus({ preventScroll: true })
}
