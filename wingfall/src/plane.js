import * as THREE from 'three'

// One repeat per metre, shared by all of the interior's painted finishes.
function wornPaint() {
  const n = 256, data = new Uint8Array(n * n * 4)
  let seed = 7931
  const random = () => ((seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296)
  for (let i = 0; i < n * n; i++) {
    const v = 218 + 35 * random()
    data.set([v,v,v,255],i * 4)
  }
  for (let i = 0; i < 560; i++) {
    const x = random() * n, y = random() * n
    const slope = (random() - .5) * 1.3
    const length = 1 + random() ** 6 * 31
    for (let j = 0; j < length; j++) {
      const k = 4 * (((x + j) & 255) + n * ((y + j * slope) & 255))
      const v = 159 + 77 * random()
      data.set([v,v,v,255],k)
    }
  }
  const map = new THREE.DataTexture(data,n,n)
  map.wrapT = map.wrapS = THREE.RepeatWrapping
  map.generateMipmaps = true
  map.magFilter = THREE.LinearFilter
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.anisotropy = 4
  map.needsUpdate = true
  return map
}

// The local origin is at the lip of the jump ramp. Leave the airframe's
// position & orientation under flight control. All animation is seekable.
export function createPlane(gltf) {
  const root = new THREE.Group()
  root.name = 'WF-07'
  const airframe = gltf.scene
  root.add(airframe)
  const left = airframe.getObjectByName('RotorL')
  const right = airframe.getObjectByName('RotorR')
  const cabin = airframe.getObjectByName('RampAndCabin')
  const wear = wornPaint()
  airframe.traverse(o => {
    if (!o.isMesh) return
    o.castShadow = true
    o.receiveShadow = true
  })
  // The curved metal hull occludes most of the sky. This attenuates the IBL
  // inside without changing the paint on the outer skin.
  if (cabin) cabin.traverse(o => {
    if (!o.isMesh) return
    const m = o.material = o.material.clone()
    m.envMapIntensity = .29
    if (!m.emissiveIntensity || m.emissive.getHex() === 0) {
      m.color.multiplyScalar(.68)
      m.map = wear
      m.roughnessMap = wear
    }
  })
  const point = (color, intensity, distance, x, y, z) => {
    const light = new THREE.PointLight(color, intensity, distance, 2)
    light.position.set(x, y, z)
    root.add(light)
    return light
  }
  point(0xff5525, 6.5, 3.3, -1.07, 2.14, 3.17)
  point(0x9cdcff, 5.25, 4.9, .84, 2.28, 4.64)
  // Small camera flares for the two recessed jump-ready lamps.
  const pixels = new Uint8Array(64 * 64 * 4)
  for (let i = 0; i < 4096; i++) {
    const x = ((i % 64) - 31.5) / 32
    const y = ((i >> 6) - 31.5) / 32
    const r = Math.hypot(x, y)
    pixels.set([255, 255, 255, 255 * Math.pow(Math.max(1 - r, 0), 3)], i * 4)
  }
  const flare = new THREE.DataTexture(pixels, 64, 64)
  flare.magFilter = THREE.LinearFilter
  flare.needsUpdate = true
  const material = new THREE.SpriteMaterial({
    map: flare, color: 0x38ff99, opacity: .53, depthWrite: false,
    blending: THREE.AdditiveBlending, transparent: true, toneMapped: false
  })
  for (const side of [-1, 1]) {
    const sprite = new THREE.Sprite(material)
    sprite.position.set(side * 1.343, 2.373, 2.882)
    sprite.scale.set(.85, .85, 1)
    root.add(sprite)
  }
  function update(time) {
    if (left) left.rotation.z = -94.1 * time
    if (right) right.rotation.z = 93.8 * time + .24
  }
  return {root, update}
}
