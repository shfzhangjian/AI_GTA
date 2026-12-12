import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import {
  Swords,
  Pause,
  Play,
  Volume2,
  VolumeX,
  Binoculars,
  Flag,
  Crosshair,
  Wind,
  Wrench,
  Plane,
  ShieldCheck,
  TriangleAlert,
  Ship,
  Navigation,
  Waves,
  RotateCcw,
} from 'lucide'
import { engagement, ORDERS } from './battle-sim.js'
import { swell, createSea } from './battle-sea.js'
import { createEffects, createBattleAudio } from './battle-fx.js'
import './battle.css'

const icon = (paths, size = 22) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths
    .map(
      ([tag, attrs]) =>
        `<${tag} ${Object.entries(attrs)
          .map(([attr, value]) => `${attr}="${value}"`)
          .join(' ')}/>`
    )
    .join('')}</svg>`
const clamp = T.MathUtils.clamp
function disposeObjects(...roots) {
  const resources = new Set()
  for (const root of roots)
    root?.traverse((o) => {
      if (o.isInstancedMesh) resources.add(o)
      if (o.geometry) resources.add(o.geometry)
      if (o.material)
        for (const mat of [o.material].flat()) {
          resources.add(mat)
          for (const tex of Object.values(mat)) if (tex?.isTexture) resources.add(tex)
        }
    })
  for (const resource of resources) resource.dispose()
}
const clock = (n) =>
  [Math.floor(n / 60), Math.floor(n) % 60].map((k) => String(k).padStart(2, '0')).join(':')
function header(side, title) {
  return `<div class="ob-armada ob-${side}">
      <div><strong>${title}</strong><span data-total="${side}"></span></div>
      <i><b data-health="${side}"></b></i>
    </div>`
}

function battleUI(air, difficulty) {
  return `<div class="ob-shade"></div>
    <div class="ob-ident">${icon(Swords, 28)}<div>海上遭遇战<small>${{ easy: '近岸巡航', normal: '远海交锋', hard: '深海决战' }[difficulty]}</small></div></div>
    <div class="ob-score">
      ${header('blue', '我方舰队')}<time>00:00</time>${header('red', '敌方舰队')}
    </div>
    <div class="ob-tools">
      <button data-sound aria-label="切换声音"></button>
      <button data-view aria-label="切换视角" title="切换视角 (C)">${icon(Binoculars, 19)}</button>
      <button data-pause title="暂停 (空格)" aria-label="暂停">${icon(Pause, 18)}</button>
    </div>
    <div class="ob-markers"></div>
    <div class="ob-topnote">自动交战中 · ${air ? '可呼叫空中支援' : '点击敌舰指定目标'}</div>
    <div class="ob-signal" hidden></div>
    <div class="ob-orders">${ORDERS.slice(0, air ? 4 : 3)
      .map(
        (a, i) => `
      <button data-skill="${i}" title="${a.desc} (${a.key.toUpperCase()})" aria-label="${a.title}，${a.desc}">
        <i></i><kbd>${a.key.toUpperCase()}</kbd>
        ${icon([Crosshair, Wind, Wrench, Plane][i], 28)}
        <strong></strong><span>${a.title}</span>
      </button>`
      )
      .join('')}</div>
    <div class="ob-help">${icon(Navigation, 16)}<span>拖动海面转动镜头<br>点击敌舰指定目标</span></div>
    <button class="ob-retreat" data-retreat>${icon(Flag, 16)}撤离</button>
    <div class="ob-loading">${icon(Waves, 45)}<span>正在进入战场</span></div>
    <div class="ob-pause" hidden>
      <section>
        ${icon(Ship, 34)}
        <h2>战斗暂停</h2>
        <p>舰船会自动交战，点击敌舰可集中攻势。敌方强攻前会出现预警，及时规避能显著减少损伤。</p>
        <ul>${ORDERS.slice(0, air ? 4 : 3)
          .map((a) => `<li><b>${a.title}</b> ${a.desc}</li>`)
          .join('')}</ul>
        <div><button data-leave>${icon(Flag, 16)}确认撤离</button><button data-resume>${icon(Play, 16)}继续战斗</button></div>
      </section>
    </div>
    <div class="ob-outcome" hidden></div>`
}

export function startBattle({
  root,
  renderer,
  ships,
  era,
  difficulty = 'normal',
  onFinish,
  sound = () => true,
  toggleSound,
}) {
  const master = new AbortController()
  function listen(target, type, fn, options = {}) {
    target.addEventListener(type, fn, { ...options, signal: master.signal })
  }
  const sim = engagement(ships, era, difficulty, handleCombat)
  const stage = document.createElement('div')
  stage.className = 'ob-stage'
  stage.innerHTML = battleUI(sim.air, difficulty)
  root.append(stage)
  const find = (sel) => stage.querySelector(sel),
    all = (sel) => [...stage.querySelectorAll(sel)]
  const score = {
    blue: { total: find('[data-total="blue"]'), bar: find('[data-health="blue"]') },
    red: { total: find('[data-total="red"]'), bar: find('[data-health="red"]') },
  }
  const loading = find('.ob-loading'),
    topnote = find('.ob-topnote'),
    signal = find('.ob-signal')
  const keys = all('[data-skill]'),
    timer = find('time'),
    pausePane = find('.ob-pause')
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(39, 1, 0.1, 1100)
  const canvas = renderer.domElement
  const saved = {
    parent: canvas.parentNode,
    sibling: canvas.nextSibling,
    css: canvas.getAttribute('style'),
    ratio: renderer.getPixelRatio(),
    size: renderer.getSize(new T.Vector2()),
    autoClear: renderer.autoClear,
    tone: renderer.toneMapping,
    exposure: renderer.toneMappingExposure,
    target: renderer.getRenderTarget(),
    scissor: renderer.getScissorTest(),
    viewport: renderer.getViewport(new T.Vector4()),
    scissorBox: renderer.getScissor(new T.Vector4()),
  }
  stage.prepend(canvas)
  renderer.setRenderTarget(null)
  renderer.setScissorTest(false)
  renderer.autoClear = true
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.04
  const actors = new Map(),
    models = new Map(),
    sea = createSea(scene)
  const labels = find('.ob-markers')
  let width = 1,
    height = 1,
    frame = 0,
    lastTime = 0,
    paused = false,
    dead = false,
    ready = false,
    finishing = false
  let angle = 0,
    drag = null,
    tactical = 0,
    wantTop = false,
    shake = 0,
    endTime = 0,
    fx
  let localSound = true
  const enabled = () => localSound && !!sound(),
    audio = createBattleAudio(enabled)
  const small = () => width / height < 0.95
  const renderAudio = () => {
    find('[data-sound]').innerHTML = icon(enabled() ? Volume2 : VolumeX, 19)
    find('[data-sound]').title = enabled() ? '关闭音效' : '开启音效'
    audio.sync(paused)
  }
  renderAudio()
  function resize() {
    width = stage.clientWidth || window.innerWidth
    height = stage.clientHeight || window.innerHeight
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    const ratio = Math.min(window.devicePixelRatio || 1, 1.65, Math.sqrt(3400000 / (width * height)))
    renderer.setPixelRatio(ratio)
    renderer.setSize(width, height, false)
    renderer.setViewport(0, 0, width, height)
  }
  resize()
  listen(window, 'resize', resize)
  function cleanup() {
    if (dead) return
    dead = true
    cancelAnimationFrame(frame)
    master.abort()
    audio.close()
    sea.dispose()
    disposeObjects(scene, ...models.values())
    renderer.setRenderTarget(saved.target)
    renderer.autoClear = saved.autoClear
    renderer.toneMapping = saved.tone
    renderer.toneMappingExposure = saved.exposure
    renderer.setPixelRatio(saved.ratio)
    renderer.setSize(saved.size.x, saved.size.y, false)
    renderer.setViewport(saved.viewport)
    renderer.setScissor(saved.scissorBox)
    renderer.setScissorTest(saved.scissor)
    if (saved.css == null) canvas.removeAttribute('style')
    else canvas.setAttribute('style', saved.css)
    if (saved.parent)
      saved.parent.insertBefore(
        canvas,
        saved.sibling?.parentNode === saved.parent ? saved.sibling : null
      )
    stage.remove()
  }
  function finish(result) {
    if (dead) return
    const report = sim.report(result)
    cleanup()
    onFinish(report)
  }
  function setPause(next, retreat = false) {
    if (finishing || !ready) return
    paused = next
    pausePane.hidden = !next
    find('.ob-pause h2').textContent = retreat ? '确认撤离海域？' : '战斗暂停'
    find('.ob-pause p').textContent = retreat
      ? '撤离将结束本次交战，已受损的舰船仍需修复，本场没有战斗奖励。'
      : '舰船会自动交战，点击敌舰可集中攻势。敌方强攻前会出现预警，及时规避能显著减少损伤。'
    find('.ob-pause ul').hidden = retreat
    if (next) find('[data-resume]').focus()
    audio.sync(paused)
    lastTime = performance.now()
  }
  function choose(ship) {
    if (paused || finishing || ship.ally || ship.hp <= 0) return
    sim.selected = ship
    audio.play('order')
  }
  function use(i) {
    if (!paused && ready && !finishing) sim.order(i)
  }
  function toggleView() {
    if (paused || finishing) return
    wantTop = !wantTop
    angle = 0
    find('[data-view]').setAttribute('aria-pressed', String(wantTop))
  }
  for (const button of keys) listen(button, 'click', () => use(+button.dataset.skill))
  listen(find('[data-pause]'), 'click', () => setPause(true))
  listen(find('[data-resume]'), 'click', () => setPause(false))
  listen(find('[data-retreat]'), 'click', () => setPause(true, true))
  listen(find('[data-leave]'), 'click', () => finish('retreat'))
  listen(find('[data-view]'), 'click', toggleView)
  listen(find('[data-sound]'), 'click', () => {
    if (toggleSound) toggleSound()
    else localSound = !localSound
    renderAudio()
  })
  listen(
    document,
    'keydown',
    (e) => {
      if (e.repeat || e.altKey || e.metaKey || e.ctrlKey) return
      const key = e.key.toLowerCase()
      if (!(key === 'escape' || key === ' ' || key === 'c' || ORDERS.some((a) => a.key === key))) return
      e.preventDefault()
      e.stopPropagation()
      if (key === 'escape' || key === ' ') setPause(!paused)
      else if (key === 'c') toggleView()
      else use(ORDERS.findIndex((a) => a.key === key))
    },
    { capture: true }
  )
  listen(document, 'visibilitychange', () => {
    if (document.hidden) setPause(true)
  })
  listen(canvas, 'pointerdown', (e) => {
    if (paused || finishing || !ready) return
    canvas.setPointerCapture(e.pointerId)
    drag = { x: e.clientX, y: e.clientY, start: angle, id: e.pointerId }
  })
  listen(canvas, 'pointermove', (e) => {
    if (drag?.id !== e.pointerId) return
    angle = clamp(drag.start + ((e.clientX - drag.x) * 1.5) / width, -0.415, 0.415)
  })
  listen(canvas, 'pointercancel', () => {
    drag = null
  })
  listen(canvas, 'pointerup', (e) => {
    if (drag?.id !== e.pointerId) return
    const tap = Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7
    drag = null
    if (!tap) return
    const rect = canvas.getBoundingClientRect(),
      ray = new T.Raycaster()
    ray.setFromCamera(
      {
        x: ((e.clientX - rect.left) * 2) / rect.width - 1,
        y: 1 - ((e.clientY - rect.top) * 2) / rect.height,
      },
      camera
    )
    let best = Infinity,
      choice
    for (const [ship, a] of actors)
      if (!ship.ally && ship.hp > 0) {
        const hit = ray.intersectObject(a.pivot, true)[0]
        if (hit && hit.distance < best) {
          best = hit.distance
          choice = ship
        }
      }
    if (choice) choose(choice)
  })
  function actor(ship) {
    const pivot = models.get(ship.id).clone(true)
    pivot.traverse((o) => o.layers.enable(1))
    scene.add(pivot)
    const h = new T.Box3().setFromObject(pivot).max.y
    const label = document.createElement(ship.ally ? 'div' : 'button')
    label.className = 'ob-tag ' + (ship.ally ? 'ob-blue' : 'ob-red')
    label.innerHTML = '<span></span><i><b></b></i>'
    label.querySelector('span').textContent = ship.name
    labels.append(label)
    if (!ship.ally) listen(label, 'click', () => choose(ship))
    const wake = sea.wake(),
      bar = label.querySelector('b')
    actors.set(ship, { pivot, label, wake, h, bar, baseScale: 1, sinkTime: null })
  }
  function floating(ship, text, color) {
    const a = actors.get(ship)
    const p = a.pivot.position.clone()
    p.y += a.h * 0.46
    p.project(camera)
    const value = document.createElement('b')
    value.className = 'ob-value'
    value.textContent = text
    value.style.color = color
    value.style.left = (0.5 + p.x * 0.5) * 100 + '%'
    value.style.top = (0.5 - p.y * 0.5) * 100 + '%'
    labels.append(value)
    value.addEventListener('animationend', () => value.remove(), { once: true })
  }
  function handleCombat(kind, data) {
    if (kind === 'warn' || kind === 'order') {
      audio.play(kind)
      return
    }
    if (kind === 'sink') {
      const a = actors.get(data)
      a.sinkTime = sim.now
      fx.burst(a.pivot.position.clone().add(new T.Vector3(0, 1.2, 0)), 1.66)
      audio.play('sink')
      return
    }
    if (kind === 'repair') {
      fx.healing(data.to)
      floating(data.to, '+' + Math.ceil(data.amount), '#aaffde')
      return
    }
    if (kind === 'launch') {
      fx.launch(data)
      audio.play(data.kind === 'air' ? 'air' : 'launch')
      return
    }
    if (kind === 'impact') {
      const impact = actors.get(data.to).pivot.position.clone()
      impact.y += 0.92
      if (data.dodged) impact.z += 2.5
      fx.burst(impact, data.kind === 'fire' ? 0.82 : 1.2, data.dodged)
      if (!data.dodged) shake = data.to.ally ? 0.205 : 0.099
      floating(
        data.to,
        (data.dodged ? '规避  ' : '') + '−' + Math.ceil(data.amount),
        data.to.ally ? '#ffe5d5' : '#ffda88'
      )
      audio.play('impact')
    }
  }
  function updateFleet(fleet, t) {
    const count = fleet.length
    const mobile = small(),
      narrow = mobile && count > 2
    const group = Math.max(sim.friendly.length, sim.enemies.length)
    const scale = mobile ? (count > 1 ? 0.64 : 0.81) : count > 2 ? 0.93 : 1
    for (const ship of fleet) {
      const a = actors.get(ship)
      const dir = ship.ally ? 1 : -1,
        j = ship.index,
        col = narrow ? j % 2 : j
      const row = narrow ? Math.floor(j / 2) : 0
      const slot = col - ((narrow ? 2 : count) - 1) * 0.5
      const gap = count === 1 ? (mobile ? 1.52 : 5.22) : mobile ? 0.5 : count === 2 ? 3.1 : 1.1
      const x = slot * scale * 12.3 - dir * gap + Math.sin(t * 0.29 + j) * 0.61
      const evade = ship.ally && sim.dodgeUntil > t ? Math.sin(((sim.dodgeUntil - t) * Math.PI) / 4) : 0
      const z =
        (ship.ally ? (mobile ? 8.5 : 6.5) : mobile || group > 1 ? -14 : -10) +
        dir * (row * 8.7 + slot * 0.8) +
        Math.cos(t * 0.32 + j * 3) * 0.7 +
        dir * evade
      const sink = a.sinkTime !== null ? Math.max(0, t - a.sinkTime) : 0
      const y = swell(x, z, t) * 0.75 - 0.015 - sink * sink * 0.82
      const yaw = (ship.ally ? 0.275 : Math.PI + 0.305) + Math.sin(t * 0.48 + j) * 0.072 - evade * 0.39
      const tilt = (swell(x + 2, z, t) - swell(x - 2, z, t)) * 0.134
      a.baseScale = scale
      a.pivot.position.set(x, y, z)
      a.pivot.scale.setScalar(scale)
      a.pivot.rotation.set(
        0.039 * Math.sin(t * 1.34 + j) + evade * 0.094 + sink * 0.22,
        yaw,
        tilt + sink * 0.15,
        'YXZ'
      )
      a.pivot.visible = sink < 3.6
      a.wake.position.set(x, 0, z)
      a.wake.rotation.y = yaw
      a.wake.scale.setScalar(scale)
      a.wake.material.uniforms.opacity.value = Math.max(0, 1 - sink)
      a.wake.visible = sink < 1
      a.label.hidden = ship.hp <= 0
      if (!a.label.hidden) {
        const under = ship.ally && (group > 1 || mobile)
        const pos = new T.Vector3(
          x,
          y + (under ? -0.76 : a.h * scale + 0.24),
          z + (under ? 1.42 : 0)
        ).project(camera)
        const margin = mobile ? 34 : 46
        const left = clamp((0.5 + pos.x * 0.5) * width, margin, width - margin)
        const top = clamp(
          (0.5 - pos.y * 0.5) * height + (under ? (mobile ? 31 : 40) : 0),
          Math.min(126, Math.max(0.16 * height, 84)),
          height - (height > 540 ? 114 : 73)
        )
        a.label.style.left = left.toFixed(1) + 'px'
        a.label.style.top = top.toFixed(1) + 'px'
        a.label.classList.toggle('ob-target', ship === sim.selected)
        a.bar.style.transform = 'scaleX(' + ship.hp / ship.maxHp + ')'
      }
    }
  }
  function updateCamera(t, dt) {
    const count = Math.max(sim.friendly.length, sim.enemies.length)
    const mobile = small(),
      portrait = Math.min(1, camera.aspect / 0.56)
    tactical += (Number(wantTop) - tactical) * (1 - Math.exp(-dt * 4.5))
    const baseD = mobile
      ? (count > 1 ? 44 : 35) / portrait
      : Math.max(30, [0, 23.2, 32.7, 39.4, 51.6][count] / (camera.aspect * 0.693) + 6)
    const baseY = mobile ? (count > 2 ? 31 : 20) / portrait : baseD * (count > 1 ? 0.475 : 0.34)
    const dist = T.MathUtils.lerp(baseD, baseD * 0.54, tactical)
    const high = T.MathUtils.lerp(baseY, Math.max(count > 1 ? 54 : 45, baseD * 1.1), tactical)
    const focus = T.MathUtils.lerp(mobile ? 0.8 : count > 1 ? 2.2 : 3.36, 0.42, tactical)
    const yaw = angle + Math.sin(t * 0.184) * 0.052
    camera.position.set(Math.sin(yaw) * dist, high + Math.sin(t * 0.8) * 0.177, Math.cos(yaw) * dist)
    if (shake > 0.001) {
      camera.position.x += shake * (Math.random() - 0.5)
      camera.position.y += shake * (Math.random() - 0.5)
      shake *= Math.exp(-5 * dt)
    }
    camera.lookAt(0, focus, -0.83)
    camera.updateMatrixWorld()
  }
  function hud() {
    for (const side of ['blue', 'red']) {
      const fleet = side === 'blue' ? sim.friendly : sim.enemies
      const hp = fleet.reduce((n, s) => n + s.hp, 0),
        max = fleet.reduce((n, s) => n + s.maxHp, 0)
      score[side].total.textContent = Math.ceil(hp) + ' / ' + max
      score[side].bar.style.transform = 'scaleX(' + hp / max + ')'
    }
    timer.textContent = clock(sim.now)
    for (const [i, k] of keys.entries()) {
      const remain = Math.max(0, sim.cooldown[i] - sim.now)
      k.disabled = remain > 0 || (i === 2 && sim.friendly.every((s) => s.hp <= 0 || s.hp >= s.maxHp))
      k.querySelector('i').style.transform = 'scaleY(' + remain / ORDERS[i].cd + ')'
      const cd = remain > 0 ? Math.ceil(remain) : ''
      k.querySelector('strong').textContent = cd
      k.classList.toggle('ob-wait', !!cd)
      k.classList.toggle('ob-ready', i === 1 && sim.warning && !k.disabled)
    }
    const dodge = sim.dodgeUntil - sim.now > 0
    topnote.hidden = sim.now > 5 || finishing
    signal.hidden = !(dodge || sim.warning) || finishing
    if (!signal.hidden) {
      signal.classList.toggle('ob-safe', dodge)
      const sign = dodge
        ? '已规避 · 减伤 85%'
        : sim.airRaid
          ? '敌机来袭 · 注意规避'
          : '敌方强攻 · 注意规避'
      if (sign !== signal.dataset.sign) {
        signal.dataset.sign = sign
        signal.innerHTML = icon(dodge ? ShieldCheck : TriangleAlert, 19) + sign + '<b></b>'
      }
      signal.querySelector('b').textContent =
        ((dodge ? sim.dodgeUntil : sim.nextRaid) - sim.now).toFixed(1) + 's'
    }
  }
  function loop(now) {
    if (dead) return
    frame = requestAnimationFrame(loop)
    if (paused) return
    const dt = Math.min(0.1, Math.max(0, (now - lastTime) / 1000))
    lastTime = now
    if (!finishing) sim.tick(dt)
    if (sim.result) {
      if (!finishing) {
        finishing = true
        const outcome = find('.ob-outcome')
        outcome.textContent = sim.result === 'win' ? '战斗胜利' : '舰队失利'
        outcome.hidden = false
        stage.classList.add('ob-ending')
      }
      endTime += dt
      if (endTime > 2.42) {
        finish(sim.result)
        return
      }
    }
    const t = sim.now + endTime
    updateCamera(t, dt)
    updateFleet(sim.friendly, t)
    updateFleet(sim.enemies, t)
    sea.update(t)
    fx.step(dt, canvas.height * 1.41, sim.dodgeUntil > sim.now)
    hud()
    sea.reflect(renderer, camera)
    renderer.render(scene, camera)
  }
  async function load() {
    const loader = new GLTFLoader()
    const ids = new Set([...sim.friendly, ...sim.enemies].map((s) => s.id))
    const plane = era === 2 ? 'biplane' : 'jet'
    if (sim.air) ids.add(plane)
    await Promise.all(
      [...ids].map(async (id) => {
        const model = (await loader.loadAsync('./models/' + id + '.glb')).scene
        if (dead) disposeObjects(model)
        else models.set(id, model)
      })
    )
    if (dead) return
    for (const s of [...sim.friendly, ...sim.enemies]) actor(s)
    fx = createEffects(scene, era, actors, models.get(plane))
    resize()
    ready = true
    lastTime = performance.now()
    loop(lastTime)
    loading.remove()
  }
  load().catch((error) => {
    if (dead) return
    console.error('战场加载失败', error)
    cancelAnimationFrame(frame)
    loading.innerHTML =
      '<span>战场加载失败，请返回后重试</span><button>' + icon(RotateCcw, 16) + '返回</button>'
    listen(loading.querySelector('button'), 'click', () => finish('retreat'))
  })
  return cleanup
}
