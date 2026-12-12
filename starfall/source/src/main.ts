import * as THREE from 'three'
import { createView } from './view'
import { createControls, notify } from './controls'
import { defaults } from './frame'

function start() {
  const canvas = document.querySelector<HTMLCanvasElement>('#view')!
  const view = createView(canvas)
  const { renderer } = view
  const state = { ...defaults }
  const params = new URLSearchParams(location.search)
  if (params.get('start') === '19:15') state.minutes = 0
  const timer = new THREE.Timer()
  timer.connect(document)
  let seconds = 0,
    frames = 0
  const controls = createControls(state, (s) => view.draw(s, seconds))
  // Use GPU time instead of display refresh to reduce resolution only for
  // actual rendering pressure, never because a remote display runs at 30 Hz.
  const gl = renderer.getContext() as WebGL2RenderingContext
  let perf = gl.getExtension('EXT_disjoint_timer_query_webgl2')
  let query: WebGLQuery | null = null,
    slow = 0
  function draw() {
    if (perf && query && gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) {
      if (!gl.getParameter(perf.GPU_DISJOINT_EXT)) {
        const ms = gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6
        slow = ms > 15.7 ? slow + 1 : Math.max(0, slow - 1)
        if (slow >= 6) {
          view.lowerResolution()
          slow = 0
        }
      }
      gl.deleteQuery(query)
      query = null
    }
    const measure = perf && !query && frames % 20 === 12 && state.playing
    if (measure) {
      query = gl.createQuery()
      if (query) gl.beginQuery(perf.TIME_ELAPSED_EXT, query)
    }
    view.draw(state, seconds)
    if (measure && query) gl.endQuery(perf.TIME_ELAPSED_EXT)
    frames++
  }
  const loading = document.getElementById('loading')!
  canvas.addEventListener('webglcontextlost', () => {
    query = null
    notify('图形上下文已断开，正在等待恢复…', 0)
  })
  canvas.addEventListener('webglcontextrestored', () => {
    // Extension objects and query handles belong to the lost context.
    perf = gl.getExtension('EXT_disjoint_timer_query_webgl2')
    slow = 0
    view.resize()
    notify('画面已恢复')
    dirty = true
  })
  let dirty = true
  const invalidate = () => {
    dirty = true
  }
  window.addEventListener('resize', invalidate)
  for (const type of ['input', 'click', 'keydown', 'change']) window.addEventListener(type, invalidate)
  const frameTime = 1000 / 60
  let next = 0
  function loop(stamp: number) {
    if (document.hidden || gl.isContextLost() || stamp + 0.65 < next) return
    next = !next || stamp - next > 4 * frameTime ? stamp + frameTime : next + frameTime
    timer.update()
    const dt = Math.min(0.1, Math.max(0, timer.getDelta()))
    if (!state.playing && !dirty) return
    if (state.playing) {
      seconds += dt
      state.minutes += (dt * state.speed) / 60
      if (state.minutes > 590) state.minutes %= 590
    }
    controls.time()
    draw()
    dirty = false
  }
  draw()
  loading.remove()
  timer.update()
  renderer.setAnimationLoop(loop)
  if (import.meta.env.DEV || params.has('verify')) {
    Object.assign(window, { ...view, state, metrics: () => ({ frames, seconds }) })
  }
}

try {
  start()
} catch (error) {
  document.getElementById('loading')!.textContent = error instanceof Error ? error.message : String(error)
  console.error(error)
}
