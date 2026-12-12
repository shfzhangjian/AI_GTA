import * as T from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
const cache = new Map(),
  loader = new GLTFLoader()
let renderer,
  scene,
  cam,
  model,
  viewer,
  target,
  angle = 0.78,
  dragX = null,
  tilt = 0.24,
  prevY = 0
function init() {
  renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
  renderer.setClearColor(0, 0)
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  scene = new T.Scene()
  cam = new T.PerspectiveCamera(30, 1, 0.1, 160)
  scene.add(new T.HemisphereLight(0xf2f7ff, 0xc3bcc0, 1.8))
  const light = new T.DirectionalLight(0xffecd0, 2.6)
  light.position.set(6, 9, 5)
  const rim = new T.DirectionalLight(0x99daff, 3.1)
  rim.position.set(-5, 8, -9)
  scene.add(light, rim)
  renderer.domElement.onpointerdown = (e) => {
    dragX = e.clientX
    prevY = e.clientY
    e.target.setPointerCapture(e.pointerId)
  }
  renderer.domElement.onpointermove = (e) => {
    if (dragX == null) return
    angle -= (e.clientX - dragX) * 0.014
    tilt = T.MathUtils.clamp(tilt + (e.clientY - prevY) * 0.009, -0.2, 1.32)
    dragX = e.clientX
    prevY = e.clientY
  }
  renderer.domElement.onlostpointercapture = () => (dragX = null)
}
async function get(id) {
  if (!renderer) init()
  if (!cache.has(id))
    cache.set(
      id,
      loader.loadAsync('./models/' + id + '.glb').then(({ scene: ship }) => {
        const box = new T.Box3().setFromObject(ship)
        return { ship, center: box.getCenter(new T.Vector3()), size: box.getSize(new T.Vector3()) }
      })
    )
  return cache.get(id)
}
function pose(m, a, b, container, thumb = false) {
  const w = container.clientWidth || 125,
    h = container.clientHeight || 97
  renderer.setSize(w, h)
  if (scene.children[3] !== m.ship) {
    if (scene.children[3]) scene.remove(scene.children[3])
    scene.add(m.ship)
  }
  const r =
    (Math.max(m.size.y * 0.55 + 1, 6.2 / (w / h), 4.4) * (thumb ? 0.9 : 1.05)) / Math.tan(Math.PI / 12)
  cam.aspect = w / h
  cam.updateProjectionMatrix()
  cam.position
    .set(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b))
    .multiplyScalar(r)
    .add(m.center)
  cam.lookAt(m.center)
  renderer.render(scene, cam)
}
export async function thumb(el, id) {
  if (!el) return
  const m = await get(id)
  if (!el.isConnected) return
  pose(m, 0.76, 0.24, el, true)
  el.style.backgroundImage = 'url(' + renderer.domElement.toDataURL() + ')'
}
export async function preview(el, id) {
  viewer = el
  target = id
  model = null
  dragX = null
  if (!el) return
  const m = await get(id)
  if (!el.isConnected || target !== id) return
  model = m
  el.appendChild(renderer.domElement)
}
export function spin(dt) {
  if (viewer?.isConnected && model) {
    if (dragX == null) angle += dt * 0.13
    pose(model, angle, tilt, viewer)
  }
}
