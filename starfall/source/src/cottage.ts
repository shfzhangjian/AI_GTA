import * as THREE from 'three'
import type { Frame } from './frame'
import wallShader from './cottage.frag?raw'
import smokeShader from './smoke.frag?raw'

type V3 = [number, number, number]
type Point = [number, number]

const facadeVertex = /* glsl */ `
  attribute float element;
  attribute vec3 tint;
  varying vec3 p, paint;
  varying vec2 pane;
  varying float kind;
  void main() {
    p = position;
    paint = tint;
    pane = uv;
    kind = element;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }`

// Stone, timber, windows and metal share one indexed mesh. The flat normal in the
// fragment shader lets adjacent faces use the same vertex, even on chipped edges.
function masonry() {
  const vertices: number[] = [],
    indices: number[] = [],
    colors: number[] = []
  const element: number[] = [],
    uvs: number[] = []
  let seed = 175241
  const rand = () => (seed = Math.imul(48271, seed) >>> 0) / 4294967296
  const scale = (c: V3, s: number): V3 => [c[0] * s, c[1] * s, c[2] * s]
  const vary = (c: V3, amount = 0.35) => scale(c, 1 + (2 * rand() - 1) * amount)
  const granite: V3 = [0.265, 0.238, 0.207],
    slate: V3 = [0.105, 0.124, 0.157],
    iron: V3 = [0.039, 0.034, 0.031]
  const oak: V3 = [0.188, 0.091, 0.043],
    beams: V3 = [0.077, 0.046, 0.032],
    copper: V3 = [0.47, 0.178, 0.055]
  const mortar: V3 = [0.068, 0.061, 0.058],
    ash: V3 = [0.22, 0.183, 0.153],
    pot: V3 = [0.23, 0.077, 0.048]
  // Coordinates are in metres, with +Z facing the path. The east elevation is
  // authored in the same frame as the front, then turned one quarter turn.
  let east = false
  function vertex(x: number, y: number, z: number, c: V3, k: number, u = 0, v = 0) {
    if (east) vertices.push(z, y, -x)
    else vertices.push(x, y, z)
    colors.push(...c)
    element.push(k)
    uvs.push(u, v)
  }
  function quad(a: number, b: number, c: number, d: number) {
    indices.push(a, b, c, a, c, d)
  }
  // Extrude a convex polygon along local Z, with optional pitch about X.
  function solid(x: number, y: number, z: number, contour: Point[], d: number, c: V3, pitch = 0, k = 0) {
    const start = vertices.length / 3,
      n = contour.length
    const co = Math.cos(pitch),
      si = Math.sin(pitch)
    for (const w of [-d / 2, d / 2]) {
      for (const [u, v] of contour) {
        vertex(x + u, y + v * co - w * si, z + v * si + w * co, c, k)
      }
    }
    for (let i = 0; i < n; i++) {
      const a = start + i,
        b = start + ((i + 1) % n)
      quad(a, b, b + n, a + n)
      if (i > 0 && i < n - 1) indices.push(start, b, a, start + n, a + n, b + n)
    }
  }
  function box(x: number, y: number, z: number, w: number, h: number, d: number, c: V3, pitch = 0, k = 0) {
    w *= 0.5
    h *= 0.5
    solid(
      x,
      y,
      z,
      [
        [-w, -h],
        [w, -h],
        [w, h],
        [-w, h],
      ],
      d,
      c,
      pitch,
      k,
    )
  }
  function round(
    x: number,
    y: number,
    z: number,
    radius: number,
    length: number,
    c: V3,
    pitch = Math.PI / 2,
    n = 8,
  ) {
    const outline: Point[] = []
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) * 2 * Math.PI) / n
      outline.push([Math.sin(a) * radius, Math.cos(a) * radius])
    }
    solid(x, y, z, outline, length, c, pitch)
  }
  function rock(x: number, y: number, z: number, w: number, h: number, d: number, c: V3) {
    const a = w / 2,
      b = h / 2,
      s = () => (0.12 + 0.44 * rand()) * Math.min(a, b)
    const r = rand() * 0.06 - 0.03
    solid(
      x,
      y,
      z,
      [
        [-a, -b + s()],
        [-a + s(), -b],
        [a - s(), -b + r * 0.4],
        [a, -b + s()],
        [a, b - s()],
        [a - s(), b],
        [-a + s(), b - r * 0.3],
        [-a, b - s()],
      ],
      d,
      vary(c),
      r,
    )
  }
  function row(left: number, right: number, mean: number, fn: (x: number, w: number) => void) {
    while (left < right - 0.01) {
      let w = mean * (0.58 + rand() * 0.84)
      if (right - left < w + 0.5 * mean) w = right - left
      fn(left + w / 2, w)
      left += w
    }
  }

  box(0, 1.48, 0, 7.1, 3.22, 5.7, mortar)
  for (let f = 0; f < 2; f++) {
    east = !!f
    const a = east ? 2.85 : 3.55,
      b = east ? 3.55 : 2.85
    let y = -0.1
    while (y < 3.02) {
      const h = 0.13 + 0.094 * rand()
      row(-a, a, 0.455, (x, w) => {
        const c = rand() > 0.33 ? granite : rand() > 0.4 ? ash : ([0.177, 0.18, 0.187] as V3)
        rock(x, y + h * 0.5, b - 0.002, w - 0.009, h - 0.006, 0.088 + rand() * 0.093, c)
      })
      y += h
    }
    for (let i = 0; i < 12; i++) {
      const l = i % 2 === f ? 0.43 : 0.26
      for (const side of [-1, 1])
        rock((a + 0.068 - l / 2) * side, 0.11 + 0.254 * i, b, l, 0.249, 0.19, granite)
    }
  }

  // Split boards, bargeboards and crosspiece of the east gable.
  solid(
    0,
    3.02,
    0,
    [
      [-2.98, 0],
      [2.98, 0],
      [0, 2.94],
    ],
    7.1,
    beams,
  )
  for (let i = -14; i <= 14; i++) {
    const h = 2.86 - Math.abs(i * 0.194)
    box(i * 0.194, 3.04 + h / 2, 3.575, 0.183, h, 0.055, vary(oak), 0, 5)
  }
  box(0, 3.01, 3.627, 6.07, 0.19, 0.17, beams)
  box(0, 5.05, 3.637, 0.16, 1.57, 0.14, beams)
  for (const sign of [-1, 1]) {
    box(1.48 * sign, 3.68, 3.63, 0.145, 1.31, 0.17, beams)
    for (let i = 0; i < 4; i++)
      box((0.44 + i * 0.86) * sign, 5.3 - i * 0.855, 3.73, 0.154, 0.222, 0.51, beams)
  }
  east = false

  // Each course overlaps the one below. A small extra pitch gives a visible
  // shadow line under the irregular lower edge of the slate.
  const slope = Math.PI / 4
  for (const s of [-1, 1]) {
    box(0, 4.24, s * 1.66, 7.93, 0.176, 4.72, beams, s * slope)
    box(0, 2.57, s * 3.31, 7.98, 0.202, 0.146, beams)
    box(0, 2.45, s * 3.36, 8, 0.083, 0.125, iron)
    for (let i = -7; i <= 7; i++) box(i * 0.518, 2.63, s * 3.025, 0.131, 0.17, 0.786, beams, s * 0.74)
    for (let i = 0; i < 20; i++) {
      const t = 0.074 + 0.166 * i
      row(-4.01, 4.01, 0.344, (x, w) => {
        const j = rand() * 0.016,
          dy = rand() * 0.017
        box(
          x,
          6.061 - t - j + dy,
          s * (t + j),
          w - 0.006,
          0.047,
          0.302,
          vary(slate, 0.264),
          s * (slope + 0.066),
        )
      })
    }
    for (const sign of [-1, 1]) {
      box(sign * 3.961, 4.295, s * 1.68, 0.136, 0.198, 4.875, beams, s * slope)
      box(sign * 3.979, 4.371, s * 1.667, 0.158, 0.048, 4.835, slate, s * slope)
    }
  }
  east = true
  for (let i = 0; i < 20; i++) round(0, 6.058, i * 0.405 - 3.8475, 0.112, 0.398, vary(slate, 0.19), 0, 8)
  east = false
  box(0, 6.048, 0, 8.066, 0.128, 0.194, slate)

  // Pot-topped masonry chimney with flashing, stepped crown and two flues.
  const cx = -1.99,
    cz = 0.795
  box(cx, 5.978, cz, 0.758, 2.15, 0.762, mortar)
  for (let i = 0; i < 10; i++) {
    for (let f = 0; f < 2; f++) {
      east = !!f
      const u = east ? -cz : cx,
        v = east ? cx : cz
      row(u - 0.422, u + 0.422, 0.31, (x, w) =>
        rock(x, 5.063 + i * 0.186, v + 0.35, w - 0.009, 0.18, 0.128, ash),
      )
    }
  }
  east = false
  box(cx, 5.28, cz, 1.012, 0.137, 1.38, iron, slope)
  box(cx, 6.904, cz, 0.945, 0.15, 0.945, granite)
  box(cx, 7.016, cz, 1.02, 0.115, 1.02, slate)
  for (const sign of [-1, 1]) {
    const h = sign === 1 ? 0.29 : 0.412
    round(cx + sign * 0.203, 7.064 + h / 2, cz, 0.153, h, pot)
    round(cx + sign * 0.203, 7.064 + h, cz, 0.18, 0.074, ash)
    round(cx + sign * 0.203, 7.113 + h, cz, 0.131, 0.03, iron)
  }

  function glass(x: number, y: number, z: number, w: number, h: number, k: number) {
    const base = vertices.length / 3
    for (const [u, v] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]) {
      vertex(x + (u - 0.5) * w, y + (v - 0.5) * h, z, iron, k, u, v)
    }
    quad(base, base + 1, base + 2, base + 3)
  }

  function windowFrame(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    k: number,
    shutters: boolean,
  ) {
    const a = w / 2,
      b = h / 2
    box(x, y, z + 0.109, w + 0.145, h + 0.141, 0.135, beams)
    glass(x, y, z + 0.181, w, h, k)
    for (const s of [-1, 1]) {
      box(x + (a + 0.043) * s, y, z + 0.165, 0.084, h + 0.174, 0.163, vary(oak))
      box(x, y + (b + 0.047) * s, z + 0.161, w + 0.06, 0.092, 0.167, vary(oak))
      if (shutters) {
        for (let i = 0; i < 4; i++)
          box(x + (a + 0.173 + i * 0.112) * s, y, z + 0.113, 0.105, h + 0.1, 0.085, vary(beams), 0, 5)
        for (const sign of [-1, 1])
          box(x + (a + 0.331) * s, y + sign * h * 0.33, z + 0.166, 0.453, 0.087, 0.057, iron)
      }
    }
    const nx = w > 1.1 ? 3 : 2,
      ny = h > 1.02 ? 3 : 2
    for (let i = 1; i < nx; i++) box(x - a + (w * i) / nx, y, z + 0.212, 0.054, h, 0.072, beams)
    for (let i = 1; i < ny; i++) box(x, y - b + (h * i) / ny, z + 0.21, w, 0.044, 0.064, beams)
    box(x, y - b - 0.137, z + 0.177, w + 0.427, 0.121, 0.375, ash)
    box(x, y + b + 0.154, z + 0.128, w + 0.366, 0.125, 0.232, shutters ? granite : beams)
  }
  windowFrame(-2.151, 1.612, 2.85, 1.175, 1.188, 2, true)
  windowFrame(2.036, 1.612, 2.85, 1.264, 1.188, 1, true)
  east = true
  windowFrame(-1.316, 1.561, 3.55, 1.202, 1.071, 1, true)
  windowFrame(0, 3.976, 3.55, 0.82, 0.994, 2, false)
  // Split cordwood in the shelter of the side wall.
  for (let j = 0; j < 6; j++) {
    for (let i = 0; i < 10 - (j % 2); i++) {
      const x = 0.534 + i * 0.203 + (j % 2) * 0.102,
        y = 0.097 + j * 0.177,
        z = 4.21 + rand() * 0.079
      round(x, y, z - 0.37, 0.103, 0.733, beams, 0, 7)
      round(x, y, z, 0.087, 0.012, vary(ash), 0, 7)
    }
  }
  box(1.469, 1.251, 4.007, 2.31, 0.089, 1.031, slate, 0.19)
  for (const x of [0.424, 2.523]) box(x, 0.575, 4.217, 0.098, 1.18, 0.099, beams)
  east = false

  // Recessed oak door, wrought straps and a glazed transom.
  const door = -0.422
  box(door, 1.324, 2.948, 1.39, 2.52, 0.161, beams)
  for (let i = -3; i <= 3; i++)
    box(door + i * 0.144, 1.179, 3.04, 0.139, 1.906, 0.068, vary(oak, 0.21), 0, 5)
  for (const y of [0.551, 1.801]) {
    box(door - 0.246, y, 3.09, 0.633, 0.067, 0.036, iron)
    for (let i = 0; i < 3; i++) round(door - 0.468 + i * 0.197, y, 3.115, 0.016, 0.029, copper, 0)
  }
  round(door + 0.343, 1.094, 3.098, 0.089, 0.038, iron, 0)
  round(door + 0.343, 1.094, 3.156, 0.05, 0.091, copper, 0)
  glass(door, 2.33, 3.087, 1.036, 0.29, 4)
  for (const x of [-1, 0, 1]) box(door + x * 0.258, 2.329, 3.104, 0.032, 0.31, 0.066, beams)
  for (const y of [2.149, 2.516]) box(door, y, 3.096, 1.24, 0.075, 0.109, beams)
  for (const sign of [-1, 1]) {
    box(door + sign * 0.581, 1.317, 3.084, 0.136, 2.434, 0.173, beams)
    box(door + sign * 0.657, 2.219, 3.352, 0.109, 0.098, 0.757, beams, -0.761)
  }
  box(door, 2.59, 3.51, 2.18, 0.094, 1.035, beams, 0.244)
  for (let i = 0; i < 8; i++)
    box(door + i * 0.276 - 0.966, 2.67, 3.523, 0.273, 0.056, 1.095, vary(slate), 0.244)
  box(door, 0.116, 3.264, 1.628, 0.235, 0.653, ash)
  box(door, 0.029, 3.773, 1.836, 0.177, 0.432, granite)
  // Faceted copper porch lantern, including a hanging loop and narrow uprights.
  const lx = 0.471,
    lz = 3.326
  round(lx, 2.303, lz, 0.028, 0.477, iron)
  round(lx, 2.225, lz, 0.096, 0.077, copper)
  round(lx, 2.173, lz, 0.183, 0.06, copper)
  round(lx, 1.823, lz, 0.161, 0.056, copper)
  round(lx, 1.768, lz, 0.06, 0.075, copper)
  box(lx, 1.997, lz, 0.191, 0.301, 0.19, copper, 0, 3)
  for (const x of [-0.102, 0.102])
    for (const z of [-0.102, 0.102]) box(lx + x, 1.996, lz + z, 0.021, 0.326, 0.021, iron)

  // Staggered fieldstone boundary with a gap facing the garden path.
  for (const [from, to] of [
    [-6, 0],
    [2.1, 6],
  ]) {
    for (let i = 0; i < 4; i++)
      row(from, to, 0.476, (x, w) => {
        const y = 0.032 + i * 0.161 + 0.023 * Math.sin(x * 1.98)
        rock(x, y, 5.15 + rand() * 0.064, w - 0.006, 0.166, 0.326 + rand() * 0.163, ash)
      })
    row(from, to, 0.367, (x, w) => {
      rock(
        x,
        0.643 + 0.044 * rand() + 0.027 * Math.sin(x * 1.98),
        5.191,
        w - 0.009,
        0.151,
        0.46 + rand() * 0.092,
        granite,
      )
    })
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('tint', new THREE.Float32BufferAttribute(colors, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setAttribute('element', new THREE.Float32BufferAttribute(element, 1))
  geometry.setIndex(indices)
  return geometry
}

export function createCottage(scene: THREE.Scene) {
  const house = new THREE.Group()
  house.name = 'Stone cottage'
  house.position.set(-8, 0, -21)
  house.rotation.y = THREE.MathUtils.degToRad(-12)
  scene.add(house)
  const uniforms = {
    seconds: { value: 0 },
    rooms: { value: new THREE.Vector3() },
    dusk: { value: 0 },
    dawn: { value: 0 },
    smoke: { value: 0 },
  }
  const material = new THREE.ShaderMaterial({
    vertexShader: facadeVertex,
    fragmentShader: wallShader,
    uniforms,
    side: THREE.DoubleSide,
  })
  house.add(new THREE.Mesh(masonry(), material))
  const smoke = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 5.4),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec4 pos = modelViewMatrix * vec4(0.,0.,0.,1.);
        pos.xy += position.xy + vec2(.74,2.7);
        gl_Position = projectionMatrix * pos;
      }`,
      fragmentShader: smokeShader,
      transparent: true,
      depthWrite: false,
    }),
  )
  smoke.position.set(-2.193, 7.426, 0.795)
  smoke.renderOrder = 12
  house.add(smoke)
  return (frame: Frame) => {
    uniforms.seconds.value = frame.seconds
    uniforms.rooms.value.set(frame.kitchen, frame.bedroom, frame.porch)
    uniforms.dawn.value = frame.dawn
    uniforms.dusk.value = frame.dusk
    uniforms.smoke.value = frame.smoke
    smoke.visible = frame.smoke > 0.001
  }
}
