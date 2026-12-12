import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import alpineURL from '../assets/alpine.glb?url'
import skierURL from '../assets/skier.glb?url'
import peaksURL from '../assets/peaks.webp'
import { createSkier } from './skier.js'
import { makeSky, createMountain } from './mountain.js'
import { clamp, damp, smooth } from './simulation.js'
import { makeParticles } from './particles.js'
import { createAvalanche } from './avalanche.js'

let assets, renderer
export async function loadGame() {
  if (!assets) {
    const loader = new GLTFLoader()
    assets = Promise.all([
      loader.loadAsync(alpineURL),
      loader.loadAsync(skierURL),
      new T.TextureLoader().loadAsync(peaksURL),
    ])
    assets.catch(() => (assets = null))
  }
  return assets
}
export async function buildWorld(run, canvas, mirror, prefs) {
  const [alpine, model, peaks] = await loadGame()
  const t = run.trail
  if (!renderer) {
    renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    })
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFShadowMap
    renderer.autoClear = false
  }
  const scene = new T.Scene()
  const sky = makeSky(scene, peaks, t.id)
  const sun = new T.DirectionalLight(t.id === 1 ? 0xffc991 : 0xfff8f0, [2.24, 2.85, 1.46][t.id])
  const hemi = new T.HemisphereLight([0xcce4ff, 0xc5cfff, 0xd8e7ff][t.id], 0xbbcce2, [1.89, 1.6, 2][t.id])
  sun.castShadow = true
  const resolution = prefs.quality ? 2048 : 1024
  sun.shadow.mapSize.set(resolution, resolution)
  Object.assign(sun.shadow.camera, { near: 1, far: 147, left: -32, right: 32, top: 32, bottom: -32 })
  sun.shadow.normalBias = 0.035
  sun.shadow.bias = -0.00016
  sun.shadow.radius = 1.7
  const bounce = new T.DirectionalLight(0xe1edff, 0.63)
  bounce.position.set(5, 0.1, -4)
  scene.add(hemi, sun, sun.target, bounce)
  scene.fog = new T.FogExp2([0xc9e3ff, 0xffceb4, 0xb9ccde][t.id], [0.009, 0.011, 0.018][t.id])
  const cull = createMountain(scene, t, alpine.scene)
  const avalanche = run.mode === 1 ? createAvalanche(scene, t) : null
  const camera = new T.PerspectiveCamera(60, 1, 0.075, 550)
  const rear = new T.PerspectiveCamera(49, 2, 0.08, 550)
  const gradient = document.createElement('canvas')
  gradient.width = gradient.height = 64
  const ctx = gradient.getContext('2d'),
    fade = ctx.createRadialGradient(32, 32, 4, 32, 32, 32)
  fade.addColorStop(0, 'white')
  fade.addColorStop(1, '#ffffff00')
  ctx.fillStyle = fade
  ctx.fillRect(0, 0, 64, 64)
  const contact = new T.CanvasTexture(gradient)
  const racers = [run, ...run.bots].map((r, i) => {
    const mesh = createSkier(model.scene)
    if (i) mesh.setPalette(['blue', 'gold', 'teal'][i - 1])
    scene.add(mesh.root)
    const shadow = new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.MeshBasicMaterial({
        map: contact,
        color: 0x1b3974,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      }),
    )
    shadow.scale.set(0.57, 1.26, 1)
    scene.add(shadow)
    return { ...mesh, shadow, r }
  })
  const particles = makeParticles(scene, run)
  const player = racers[0],
    bots = racers.slice(1)
  let width,
    height,
    ratio,
    view,
    tilt = 0,
    elapsed = 0,
    followX = 0,
    shake = 0
  const aim = new T.Vector3()
  function resize() {
    width = innerWidth
    height = innerHeight
    ratio = Math.min(
      devicePixelRatio,
      prefs.quality ? 1.75 : 1,
      Math.sqrt((prefs.quality ? 3300000 : 1500000) / (width * height)),
    )
    renderer.setPixelRatio(ratio)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    if (avalanche) {
      view = mirror.getBoundingClientRect()
      rear.aspect = view.width / Math.max(1, view.height)
      rear.updateProjectionMatrix()
    }
  }
  function positionSkier({ r, root, pose, shadow }, index) {
    root.visible = shadow.visible = !index || (r.s > run.s - 8 && r.s < run.s + 145)
    if (!root.visible) return
    const h = r.h || 0
    const { x, turn } = r
    const s = r.s + (r.rollout || 0)
    let rise = 0
    if (!index && h === 0) {
      const f = t.features[run.featureIndex]
      if (f?.kind === 'ramp' && f.s - s < 7 && Math.abs(x - f.x) < f.r) rise = 1 - (f.s - s) / 7
    }
    const y = t.height(s, x) + rise
    const side = (t.center(s + 1) - t.center(s - 1)) * 0.5
    const yaw = -Math.atan(side + r.vx / Math.max(14, r.v))
    const slope = Math.atan((t.height(s + 0.5, x) - t.height(s - 0.5, x)) * Math.cos(yaw))
    const pitch = slope + (h > 0 ? clamp(r.vy * 0.026, -0.25, 0.27) : rise > 0 ? 0.133 : 0)
    root.position.set(t.center(s) + x, y + h + 0.022, -s)
    root.rotation.set(pitch, yaw + (r.spin || 0), index ? 0 : Math.sin(elapsed * 25) * run.stun * 0.16, 'YXZ')
    pose(turn, index ? 0.76 : r.tuck, r.brake || 0, clamp(h * 1.45), elapsed + index)
    shadow.position.set(root.position.x, y + 0.036, -s)
    shadow.rotation.set(-Math.PI / 2 + slope, yaw, 0, 'YXZ')
    shadow.material.opacity = 0.31 / (1 + h * 0.9)
  }
  function draw(dt, count, finished = 0, lookBack = false) {
    if (width !== innerWidth || height !== innerHeight) resize()
    const s = run.s + (run.rollout || 0),
      fx = prefs.motion ? 1 : 0
    elapsed += dt
    cull(s, lookBack || run.caught)
    racers.forEach(positionSkier)
    const p = player.root.position
    particles.update(player, bots, dt, elapsed)
    const feel = clamp(run.v / 30)
    const intro = smooth((count - 0.1) / 2.9)
    const close = avalanche ? clamp(1 - run.distance / 16) : 0
    if (avalanche) avalanche.update(run.s - run.distance + finished * 12 - Math.max(0, count) * 4, elapsed)
    const sway = fx * (shake + close * 0.14)
    shake = damp(shake, 0, 6, dt)
    tilt = damp(tilt, run.turn, 4.8, dt)
    followX = damp(followX, run.x, 8.8, dt)
    const back = (prefs.far ? 5.85 : 4.45) + intro * 4.25 + clamp(0.93 - camera.aspect) * 2.8
    const dir = (t.center(s + 12) - t.center(s - 4)) / 16
    const retreat = lookBack || run.caught || (avalanche && count > 1.45)
    if (retreat) {
      const dist = run.caught ? 6.1 : lookBack ? 4.5 : 7.3
      camera.position.set(p.x + dir * dist + 1.6, t.height(s + dist, run.x) + 1.94, -s - dist)
      aim.set(p.x, p.y + 1.6, -s)
      camera.fov = 56
    } else {
      const ground = t.height(s - back, followX)
      camera.position.set(
        t.center(s) - dir * back + followX + Math.sin(elapsed * 89) * sway,
        ground + 1.97 + intro * 1.65 + (prefs.far ? 0.64 : 0) + run.h * 0.72 + Math.cos(elapsed * 74) * sway,
        -s + back,
      )
      const dy = (t.height(s + 16, followX) - t.height(s - 5, followX)) / 21
      aim.set(
        t.center(s) + dir * 5.2 + followX + run.vx * 0.083,
        camera.position.y + (back + 5.2) * (dy - 0.197 - intro * 0.05),
        -s - 5.2,
      )
      camera.fov =
        56 +
        feel * 4 +
        fx * (run.boost > 0 ? smooth(Math.min(run.boost * 3, (2.38 - run.boost) * 6)) * 4 : 0) +
        clamp(1 - camera.aspect) * 13
    }
    camera.updateProjectionMatrix()
    camera.lookAt(aim)
    camera.rotateZ(-tilt * 0.048 * fx)
    sun.target.position.set(t.center(s + 15), t.height(s + 15), -s - 15)
    sun.position.set(-45, t.id === 1 ? 24 : 53, 19).add(sun.target.position)
    sky.position.copy(camera.position)
    renderer.setViewport(0, 0, width, height)
    renderer.clear()
    renderer.render(scene, camera)
    if (avalanche && view?.width > 0 && !retreat && !finished) {
      const gap = Math.max(run.distance, 10)
      rear.position.set(p.x, p.y + 1.75, -s + 0.35)
      rear.lookAt(t.center(s - gap), t.height(s - gap) + 4.8, -s + gap)
      renderer.setScissorTest(true)
      const box = [view.left, height - view.bottom, view.width, view.height]
      renderer.setScissor(...box)
      renderer.setViewport(...box)
      renderer.clear()
      renderer.shadowMap.autoUpdate = false
      renderer.render(scene, rear)
      renderer.shadowMap.autoUpdate = true
      renderer.setScissorTest(false)
    }
  }
  return {
    draw,
    resize,
    impact(name) {
      if (name === 'hit') {
        shake = 0.22
        particles.burst(230)
      }
      if (name === 'land') {
        shake = 0.066
        particles.burst(140)
      }
    },
    dispose() {
      const disposed = new Set()
      function drop(obj) {
        if (obj && !disposed.has(obj)) {
          obj.dispose()
          disposed.add(obj)
        }
      }
      scene.traverse((o) => {
        if (o.isInstancedMesh) drop(o)
        drop(o.geometry)
        drop(o.skeleton)
        if (o.material) {
          drop(o.material.map)
          drop(o.material)
        }
      })
      drop(sun.shadow)
      renderer.renderLists.dispose()
    },
  }
}
