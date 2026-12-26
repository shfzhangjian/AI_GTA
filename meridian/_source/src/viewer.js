import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

import {bindTracks} from './tracks.js'
import {publicBase} from './assets.js'

const loader = new GLTFLoader()
const mounted = new WeakMap()
let spare, retirement

// A switch between entries can reuse the context in the same frame.
function release(renderer) {
  renderer.domElement.remove()
  renderer.renderLists.dispose()
  if (!spare) {
    spare = renderer
    retirement = requestAnimationFrame(() => {
      spare = null
      renderer.dispose()
      renderer.forceContextLoss()
    })
  } else {
    renderer.dispose()
    renderer.forceContextLoss()
  }
}

function disposeModel(model) {
  model?.traverse(obj => {
    if (!obj.isMesh) return
    if(obj.isInstancedMesh)obj.dispose()
    obj.geometry.dispose()
    obj.material.dispose()
  })
}

// Fit the actual silhouettes. The spinning blades use their full swept discs
// so that their rotation never causes the camera to breathe.
function fit(camera, aspect, model) {
  let left = Infinity, right = -Infinity, bottom = Infinity, top = -Infinity
  const bounds = (x, y, dx = 0, dy = 0) => {
    if (x - dx < left) left = x - dx
    if (x + dx > right) right = x + dx
    if (y - dy < bottom) bottom = y - dy
    if (y + dy > top) top = y + dy
  }
  camera.updateMatrixWorld()
  model.updateMatrixWorld()
  const m = new T.Matrix4()
  model.traverse(obj => {
    if (!obj.isMesh) return
    const e = m.multiplyMatrices(camera.matrixWorldInverse, obj.matrixWorld).elements
    if (/^Rotor2?$/.test(obj.name)) {
      bounds(e[12], e[13], 2, 2 * Math.hypot(e[1], e[9]) + .04)
    } else if (obj.name === 'TailRotor') {
      bounds(e[12], e[13], .42, .42)
    } else {
      const v = obj.geometry.attributes.position
      for (let i = 0; i < v.count; i++) {
        const x = v.getX(i), y = v.getY(i), z = v.getZ(i)
        bounds(e[0]*x + e[4]*y + e[8]*z + e[12], e[1]*x + e[5]*y + e[9]*z + e[13])
      }
    }
  })
  const half = .552 * Math.max(top - bottom, (right - left) / aspect)
  const x = (left + right) / 2, y = (top + bottom) / 2
  camera.left = x - aspect * half
  camera.right = x + aspect * half
  camera.top = y + half
  camera.bottom = y - half
  camera.updateProjectionMatrix()
}

export function showModel(container, kind) {
  kind = container.dataset.model || kind
  mounted.get(container)?.()
  const renderer = spare ?? new T.WebGLRenderer({ antialias: true, alpha: true })
  cancelAnimationFrame(retirement)
  spare = null
  const canvas = renderer.domElement
  Object.assign(canvas.style, { display: 'block', width: '100%', height: '100%', cursor: 'grab', touchAction: 'none' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.setClearColor(0x000000, 0)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.clear()
  container.append(canvas)

  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, .1, 40)
  const key = new T.DirectionalLight(0xfff1d9, 2.54)
  key.position.set(-4, 8, 4)
  key.castShadow = true
  key.shadow.normalBias = .015
  key.shadow.bias = -.00025
  key.shadow.radius = 2
  Object.assign(key.shadow.camera, { left: -3.6, right: 3.6, top: 3.6, bottom: -3.6, near: 4, far: 16 })
  key.shadow.camera.updateProjectionMatrix()
  const rim = new T.DirectionalLight(0x8aceff, 3.3)
  rim.position.set(2, 3, -5)
  scene.add(new T.HemisphereLight(0xd8eeff, 0x99afc8, 1.77), key, rim)

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const panel = container.closest('.arm-lab')
  const type = container.dataset.type || kind.split('-').pop()
  const ship = type === 'ship' || type === 'sub'
  const helo = type === 'heli'
  const plane = type === 'jet'
  const initialYaw = plane ? -.82 : ship ? -1.15 : helo ? -1.14 : -1.01
  const initialPitch = plane ? .53 : ship ? .33 : helo ? .28 : .36
  let stopped = false, model, aspect, pointer
  let frame = 0, prev = 0, resume = 0, pitch = initialPitch, yaw = initialYaw
  let motion = false, spin = !reduced, progress = 0
  const movable = []
  let treads
  function feedback() {
    panel?.querySelector('[data-viewer="motion"]')?.setAttribute('aria-pressed',String(motion))
    panel?.querySelector('[data-viewer="spin"]')?.setAttribute('aria-pressed',String(spin))
  }
  function animateParts(dt) {
    progress = motion ? progress + dt : 0
    treads?.(progress*.89)
    const phase = progress % 3.8
    const recoil = Math.max(0,1-Math.abs(phase-2.3)/.15)
    for (const {part,base,origin} of movable) {
      part.rotation.copy(base)
      part.position.copy(origin)
      if (!motion) continue
      const name = part.name
      if (name === 'Rotor') part.rotation.y += progress*6.5
      if (name === 'Rotor2') part.rotation.y -= progress*6.5
      if (name === 'TailRotor') part.rotation.x -= progress*9.5
      if (name.startsWith('Turret')) part.rotation.y += Math.sin(progress*1.4)*(ship ? .86 : .51)
      if (name === 'Gun') {
        part.rotation.x -= (1-Math.cos(phase*2*Math.PI/3.8))*.105
        part.position.z -= .112*recoil
      }
    }
    model.rotation.z = Math.sin(progress*1.83)*(plane ? .41 : helo ? .07 : ship ? .055 : 0)
    model.rotation.x = Math.sin(progress*.98)*(plane ? .15 : helo ? .055 : ship ? .043 : 0)
  }
  function draw(now) {
    cancelAnimationFrame(frame)
    if (stopped || !model || !aspect) return
    const dt = Math.min(.055, (now - prev) / 1000)
    prev = now
    if (spin && !pointer && now > resume) yaw -= dt * .13
    animateParts(dt)
    model.rotation.y = yaw
    camera.position.set(0, 12 * Math.sin(pitch), 12 * Math.cos(pitch))
    camera.lookAt(0, 0, 0)
    fit(camera, aspect, model)
    renderer.render(scene, camera)
    if (spin || motion) frame = requestAnimationFrame(draw)
  }
  function resize() {
    const { clientWidth: w, clientHeight: h } = container
    cancelAnimationFrame(frame)
    aspect = w && h ? w / h : 0
    if (!aspect) return
    renderer.setSize(w, h, false)
    draw(performance.now())
  }
  const observer = new ResizeObserver(resize)
  observer.observe(container)

  const events = new AbortController()
  const on = (name, fn) => canvas.addEventListener(name, fn, { signal: events.signal })
  const zoomBy = factor => {
    camera.zoom = T.MathUtils.clamp(camera.zoom * factor, .64, 2.55)
    draw(performance.now())
  }
  feedback()
  panel?.addEventListener('click', event => {
    const mode = event.target.closest('[data-viewer]')?.dataset.viewer
    if (!mode) return
    if (mode === 'spin') {spin = !spin; resume = 0}
    if (mode === 'motion') motion = !motion
    if (mode === 'plus') zoomBy(1.2)
    if (mode === 'minus') zoomBy(1/1.2)
    if (mode === 'reset') {
      camera.zoom = 1
      yaw = initialYaw; pitch = initialPitch; progress = 0
      resume = performance.now()+900
    }
    feedback()
    draw(performance.now())
  }, {signal:events.signal})
  canvas.addEventListener('wheel', e => {
    e.preventDefault()
    zoomBy(Math.exp(-T.MathUtils.clamp(e.deltaY, -150, 150)*.0016))
  },{passive:false,signal:events.signal})
  on('pointerdown', e => {
    if (pointer || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY }
    canvas.style.cursor = 'grabbing'
  })
  on('pointermove', e => {
    if (pointer?.id !== e.pointerId) return
    yaw += (e.clientX - pointer.x) * .013
    pitch = T.MathUtils.clamp(pitch + (e.clientY - pointer.y) * .008, .055, 1.26)
    pointer.x = e.clientX
    pointer.y = e.clientY
    draw(performance.now())
  })
  on('lostpointercapture', () => {
    pointer = null
    resume = performance.now() + 1800
    canvas.style.cursor = 'grab'
  })

  loader.load(publicBase + 'models/' + kind + '.glb', gltf => {
    if (stopped) return disposeModel(gltf.scene)
    model = gltf.scene
    model.traverse(obj => {
      if (obj.isMesh) obj.castShadow = obj.receiveShadow = true
      if (/^(Turret2?|Gun|Rotor2?|TailRotor)$/.test(obj.name)) {
        movable.push({part:obj,base:obj.rotation.clone(),origin:obj.position.clone()})
      }
    })
    if(type==='tank'||type==='ifv')treads=bindTracks(model)
    scene.add(model)
    resize()
    container.dataset.status = 'ready'
  },undefined,()=> {if (!stopped) container.dataset.status = 'failed'})

  function cleanup() {
    if (stopped) return
    stopped = true
    mounted.delete(container)
    cancelAnimationFrame(frame)
    events.abort()
    observer.disconnect()
    disposeModel(model)
    key.shadow.dispose()
    release(renderer)
  }
  mounted.set(container, cleanup)
  return cleanup
}
