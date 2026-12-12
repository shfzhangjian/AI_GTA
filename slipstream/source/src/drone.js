import {asset} from './paths.js'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

// Tiny tiling twill. Generated only once and shared by all pilots.
function weave() {
  const n = 128
  const pixels = new Uint8Array(n * n * 4)
  for (let i = 0; i < n * n; i++) {
    const x = (i % n) / 8, y = Math.floor(i / n) / 8
    const warp = ((Math.floor(x) - Math.floor(y)) & 3) < 2
    const cross = warp ? y : x
    const thread = 0.85 + 0.15 * Math.sin(Math.PI * 6 * cross)
    const v = (warp ? 226 : 132) * thread * (0.66 + 0.34 * Math.sin(Math.PI * (cross % 1)))
    pixels.set([v, v, v, 255], i * 4)
  }
  const tex = new THREE.DataTexture(pixels, n, n)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.generateMipmaps = true
  tex.minFilter = THREE.LinearMipMapLinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

function glass(mesh) {
  // Map the recessed iris and coating rings onto the convex front element.
  const { position, uv } = mesh.geometry.attributes
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, 0.5 + position.getX(i) / (24 * scale), 0.5 + (position.getY(i) / scale - 4) / 24)
  }
  const n = 128
  const data = new Uint8Array(n * n * 4)
  for (let i = 0; i < n * n; i++) {
    const x = (i % n) * 2 / n - 1, y = Math.floor(i / n) * 2 / n - 1
    const d = Math.hypot(x, y)
    const highlight = Math.exp(-200 * ((x + 0.25) ** 2 + (y - 0.31) ** 2))
    const iris = 44 * Math.exp(-320 * (d - 0.47) ** 2) + 27 * Math.exp(-1200 * (d - 0.7) ** 2)
    data.set([iris * 0.18 + 134 * highlight, iris * 0.6 + 164 * highlight, iris + 180 * highlight, 255], i * 4)
  }
  const coating = new THREE.DataTexture(data, n, n)
  coating.magFilter = THREE.LinearFilter
  coating.minFilter = THREE.LinearMipmapLinearFilter
  coating.generateMipmaps = coating.needsUpdate = true
  return new THREE.MeshPhysicalMaterial({
    name: 'Glass',
    color: 0x060b19,
    emissive: 0xffffff,
    emissiveMap: coating,
    metalness: 0.62,
    roughness: 0.08,
    clearcoat: 1,
    clearcoatRoughness: 0.09,
    iridescence: 0.78,
    iridescenceIOR: 1.54,
    envMapIntensity: 1.16
  })
}

export async function loadDrone() {
  const { scene } = await new GLTFLoader().loadAsync(asset('assets/drone.glb'))
  scene.traverse(node => {
    if (!node.isMesh) return
    node.castShadow = node.receiveShadow = true
    const m = node.material
    m.side = THREE.FrontSide
    if (m.name === 'Carbon') m.map = weave()
    if (m.name === 'Glass') node.material = glass(node)
    if (blade.has(m.name)) {
      m.transparent = true
      m.depthWrite = false
      node.castShadow = false
    }
  })
  return scene
}

// Shared geometry and base materials live for the lifetime of the loaded aircraft.
// Only paint and rotor state belong to each clone.
const states = new WeakMap()
const blade = new Set(['Tip', 'Prop', 'Band'])
const custom = new Set([...blade, 'Livery', 'PowerCell', 'MotorTrim'])
const transparent = { transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true }
const scale = 1 / 197.85
const outerRadius = 1 - 120 * scale
const hubDisc = new THREE.RingGeometry(0.051, 0.337, 48).rotateX(-Math.PI / 2)
const rimDisc = new THREE.RingGeometry(0.337, outerRadius, 48).rotateX(-Math.PI / 2)
const blades = new WeakMap()
const radii = [1, 0.885, 1]

// Keep three sets of swept blade sections in shared buffers. The short set
// trades span for response. Cruise keeps the span and uses a curved tip.
function bladeShape(geometry, index, hand) {
  if (!index) return geometry
  let shapes = blades.get(geometry)
  if (!shapes) blades.set(geometry, shapes = [])
  if (shapes[index]) return shapes[index]
  const geo = geometry.clone()
  const { position, normal } = geo.attributes
  const point = new THREE.Vector3()
  const axis = new THREE.Vector3(0, 1, 0)
  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i)
    const amount = Math.hypot(point.x, point.z) / outerRadius
    const angle = (index === 1 ? -0.2 : 0.39) * hand * amount * amount
    point.applyAxisAngle(axis, angle)
    position.setXYZ(i, point.x * radii[index], point.y, point.z * radii[index])
    point.fromBufferAttribute(normal, i).applyAxisAngle(axis, angle)
    normal.setXYZ(i, point.x, point.y, point.z)
  }
  shapes[index] = geo
  return geo
}

// Distant online pilots share three small meshes. Keep the same arm positions,
// body silhouette and pilot colour even when many aircraft are in view.
let distant
function remoteDrone() {
  if (!distant) {
    const shell = (x, y, z, w, h, d, bevel) => new RoundedBoxGeometry(w, h, d, 1, bevel).translate(x, y, z)
    const dark = [
      shell(0, -8, 0, 63, 25, 191, 6), shell(0, 22, 38, 56, 55, 107, 6),
      shell(0, 0, -86, 68, 36, 38, 8),
      new THREE.BoxGeometry(20, 3, 54).rotateX(-0.1).translate(0, 38, -59),
      new THREE.CylinderGeometry(21, 21, 32, 12).rotateX(Math.PI / 2).translate(0, 4, -108),
      new THREE.CylinderGeometry(4, 4, 76, 6).rotateX(0.55).translate(0, 25, 110),
      new THREE.CylinderGeometry(8, 8, 15, 8).rotateX(0.55).translate(0, 54, 129)
    ]
    const paint = [
      shell(0, 18, 0, 75, 40, 89, 10).rotateX(-0.1).translate(0, 0, -53),
      shell(0, 33, 42, 61, 39, 18, 5),
      new THREE.TorusGeometry(18.5, 1.9, 4, 12).translate(0, 4, -119)
    ]
    const blur = []
    for (const x of [-120, 120]) for (const z of [-100, 100]) {
      const theta = -Math.atan2(z, x)
      dark.push(new THREE.BoxGeometry(140, 12, 19).rotateY(theta).translate(x / 2, -11, z / 2))
      paint.push(new THREE.BoxGeometry(88, 4, 4).rotateY(theta).translate(x / 2, -4, z / 2))
      dark.push(new THREE.CylinderGeometry(18, 17, 41, 10).translate(x, -3, z))
      dark.push(new THREE.CylinderGeometry(8, 8, 15, 6).translate(x, 24, z))
      paint.push(new THREE.CylinderGeometry(19, 19, 8, 10).translate(x, 9, z))
      paint.push(new THREE.CylinderGeometry(16, 16, 5, 10).translate(x, -19, z))
      blur.push(new THREE.RingGeometry(8, 77.85, 24).rotateX(-Math.PI / 2).translate(x, 23, z))
    }
    const combine = list => mergeGeometries(list.map(g => g.index ? g.toNonIndexed() : g)).scale(scale, scale, scale)
    distant = new THREE.Group()
    distant.add(
      new THREE.Mesh(combine(dark), new THREE.MeshStandardMaterial({ color: 0x252932 })),
      new THREE.Mesh(combine(paint), new THREE.MeshStandardMaterial({ name: 'Livery' })),
      new THREE.Mesh(combine(blur), new THREE.MeshBasicMaterial({ ...transparent, color: 0x292c37, opacity: 0.24 }))
    )
  }
  return distant.clone(true)
}

export function makeDrone(source, color = '#ff591e', remote = false) {
  const craft = remote ? remoteDrone() : source.clone(true)
  const materials = new Map()
  const rotors = []
  craft.traverse(node => {
    if (node.isGroup && node.name.startsWith('Rotor_')) rotors.push(node)
    if (!node.isMesh) return
    const m = node.material
    if (custom.has(m.name)) {
      if (!materials.has(m.name)) materials.set(m.name, m.clone())
      node.material = materials.get(m.name)
    }
  })
  const state = { materials, rotors, remote, disks: [], sections: [], motor: 0, cell: 0, prop: 0 }
  if (!remote) {
    state.hub = new THREE.MeshBasicMaterial({ ...transparent, color: 0x1c222a })
    state.rim = new THREE.MeshBasicMaterial(transparent)
    for (const rotor of rotors) {
      const hand = rotor.position.x * rotor.position.z < 0 ? 1 : -1
      for (const mesh of rotor.children) state.sections.push({ mesh, hand, geometry: mesh.geometry })
      const inner = new THREE.Mesh(hubDisc, state.hub)
      const outer = new THREE.Mesh(rimDisc, state.rim)
      inner.visible = outer.visible = false
      rotor.add(inner, outer)
      state.disks.push(inner, outer)
    }
  }
  states.set(craft, state)
  paintDrone(craft, color)
  return craft
}

// Accept either a single colour (also used by the network) or the workshop spec.
export function paintDrone(craft, spec) {
  const state = states.get(craft)
  if (!state) return
  const { materials } = state
  const options = typeof spec === 'object' && spec !== null && !spec.isColor ? spec : { color: spec }
  const color = options.color ?? materials.get('Livery').color
  materials.get('Livery').color.set(color)
  if (state.remote) return

  state.motor = options.motor ?? state.motor
  state.cell = options.cell ?? state.cell
  const prop = options.prop ?? state.prop
  materials.get('MotorTrim').color.set([color, 0xf5cb76, 0xb6c8df][state.motor])
  materials.get('PowerCell').color.set([0x343941, 0xc2c7cd, color][state.cell])
  materials.get('Tip').color.set(color)
  materials.get('Prop').color.set([0x36393f, 0x1c2025, 0x6b7985][prop])
  materials.get('Band').color.set([0xcecbc4, 0xfbf5df, 0x1c2025][prop])
  state.rim.color.set(color)
  if (state.prop !== prop) {
    state.prop = prop
    for (const { mesh, hand, geometry } of state.sections) mesh.geometry = bladeShape(geometry, prop, hand)
    for (const disk of state.disks) disk.scale.setScalar(radii[prop])
  }
}

export function spinDrone(craft, dt, power) {
  const state = states.get(craft)
  if (!state || state.remote) return
  const { rotors, materials, disks, rim, hub } = state
  const speed = THREE.MathUtils.clamp(power, 0, 1)
  const blur = THREE.MathUtils.smoothstep(speed, 0.045, 0.52)
  const step = dt * 46 * speed
  for (const rotor of rotors) {
    rotor.rotation.y += rotor.position.x * rotor.position.z < 0 ? step : -step
  }
  for (const key of blade) materials.get(key).opacity = 1 - blur * 0.82
  for (const disk of disks) disk.visible = blur > 0
  hub.opacity = blur * 0.22
  rim.opacity = blur * 0.15
}

export function disposeDrone(craft) {
  const state = states.get(craft)
  if (!state) return
  craft.removeFromParent()
  for (const material of state.materials.values()) material.dispose()
  state.hub?.dispose()
  state.rim?.dispose()
  states.delete(craft)
}
