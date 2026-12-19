// All dimensions in metres. The origin is on the ground, the nose points along -Z.
import * as THREE from 'three'

const V = (x, y, z) => new THREE.Vector3(x, y, z)
const TAU = Math.PI * 2
const rubber = 0x282827,
  steel = 0x505354,
  edge = 0xa59f8c,
  track = 0x494642
const black = 0x181c1d,
  glass = 0x204255,
  glint = 0x78b8cc
const white = 0xece6d2,
  red = 0xc73522,
  lamp = 0xffedd2
const paint = [
  { mid: 0x949473, light: 0xaaa785, dark: 0x6e7459, deep: 0x535844, stripe: 0xffb11e },
  { mid: 0x858a89, light: 0x9da39f, dark: 0x5e676b, deep: 0x3e484f, stripe: 0xea3925 },
]
const colors = new Map()
const models = new Map()
let material

// Tileable, worn disruptive paint with chipped edges, dirt speckles and slight tonal variation.
function vehicleMaterial() {
  if (material) return material
  const n = 512,
    data = new Uint8Array(n * n * 4)
  let seed = 3927
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const randomGrid = new Float32Array(256 * 256).map(() => random())
  const sample = (x, y, freq) => {
    x *= freq
    y *= freq
    const ix = x | 0,
      iy = y | 0,
      m = freq - 1
    const a = (iy & m) * 256,
      b = ((iy + 1) & m) * 256
    const l = ix & m,
      r = (ix + 1) & m
    const dx = x - ix,
      dy = y - iy
    const u = dx * dx * (3 - 2 * dx),
      v = dy * dy * (3 - 2 * dy)
    return (
      ((1 - u) * randomGrid[a + l] + u * randomGrid[a + r]) * (1 - v) +
      ((1 - u) * randomGrid[b + l] + u * randomGrid[b + r]) * v
    )
  }
  for (let i = 0; i < n * n; i++) {
    const x = (i % n) / n,
      y = ((i / n) | 0) / n
    const fine = sample(x, y, 128)
    const f =
      sample(x, y, 4) * 0.6 +
      sample(x, y, 8) * 0.22 +
      sample(x, y, 16) * 0.11 +
      sample(x, y, 32) * 0.045 +
      fine * 0.025
    const noise = random() * 26 + fine * 13 + sample(x, y, 64) * 12 - 26
    const [r, g, b] =
      f < 0.32 ? [140, 140, 141] : f < 0.445 ? [177, 189, 172] : f > 0.64 ? [255, 240, 215] : [230, 230, 226]
    const c = noise + (random() < 0.015 ? -45 : 0)
    data.set([Math.min(255, r + c), Math.min(255, g + c), Math.min(255, b + c), 255], i * 4)
  }
  // A constant-colour texel for reflective stencils, lamps, rubber and bare metal.
  data.fill(255, 0, 4)
  const map = new THREE.DataTexture(data, n, n)
  map.colorSpace = THREE.SRGBColorSpace
  map.wrapS = map.wrapT = THREE.RepeatWrapping
  map.magFilter = THREE.LinearFilter
  map.minFilter = THREE.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.anisotropy = 4
  map.needsUpdate = true
  material = new THREE.MeshStandardMaterial({ map, vertexColors: true, metalness: 0.14, roughness: 0.69 })
  return material
}

// Mesh assembler. Closed cross sections form hulls, wings and bevelled plates.
// Project UVs in vehicle space so the camouflage continues across adjacent panels.
class Parts {
  constructor(p, far) {
    this.p = p
    this.far = far
    this.pos = []
    this.col = []
    this.norm = []
    this.uv = []
    this.idx = []
    this.gear = []
    this.base = V(0, 0, 0)
    this.rot = new THREE.Quaternion()
  }
  at(x, y, z, rx, ry, rz, fn) {
    const base = this.base,
      rot = this.rot
    this.base = this.point(x, y, z)
    this.rot = rot.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)))
    fn()
    this.rot = rot
    this.base = base
  }
  point(x, y, z) {
    return V(x, y, z).applyQuaternion(this.rot).add(this.base)
  }
  face(c, verts, inside, k = 1, bot = 1) {
    const a = verts[0],
      n = verts[1].clone().sub(a).cross(verts[2].clone().sub(a)).normalize()
    const back = n.dot(inside.clone().sub(a)) > 0
    if (back) n.negate()
    if (!colors.has(c)) colors.set(c, new THREE.Color(c))
    const rgb = colors.get(c)
    const painted = c === this.p.mid || c === this.p.light || c === this.p.dark || c === this.p.deep
    const offset = this.pos.length / 3,
      top = Math.abs(n.y) > 0.63,
      side = Math.abs(n.x) > 0.63
    for (let i = 0; i < verts.length; i++) {
      const { x, y, z } = verts[i]
      this.pos.push(x, y, z)
      this.norm.push(n.x, n.y, n.z)
      const shade = k * (i < 2 ? bot : 1) * (0.95 + 0.05 * n.y)
      this.col.push(rgb.r * shade, rgb.g * shade, rgb.b * shade)
      if (painted) this.uv.push((side && !top ? z : x) * 0.208 + 0.57, (top ? z : y) * 0.208 + 0.45)
      else this.uv.push(0.5 / 512, 0.5 / 512)
      if (i >= 2) this.idx.push(offset, offset + (back ? i : i - 1), offset + (back ? i - 1 : i))
    }
  }
  loft(c, rings, bevel = false) {
    const m = rings[0].length
    const mid = V(0, 0, 0)
    for (const r of rings) for (const v of r) mid.add(v)
    mid.multiplyScalar(1 / (m * rings.length))
    this.face(c, rings[0], mid)
    for (let i = 1; i < rings.length; i++) {
      const a = rings[i - 1],
        b = rings[i]
      for (let j = 0; j < m; j++) {
        const h = (j + 1) % m
        this.face(
          c,
          [a[j], a[h], b[h], b[j]],
          mid,
          bevel && i === rings.length - 1 ? 1.26 : 1,
          i === 1 ? 0.72 : 0.94,
        )
      }
    }
    this.face(c, rings[rings.length - 1], mid)
  }
  // Each section is [height, half width, front Z, rear Z, front corner, rear corner, X offset].
  shell(c, rows, bevel = false) {
    this.loft(
      c,
      rows.map(([y, w, f, r, a = 0.05, b = a, x = 0]) =>
        [
          [-w + a, f],
          [w - a, f],
          [w, f + a],
          [w, r - b],
          [w - b, r],
          [-w + b, r],
          [-w, r - b],
          [-w, f + a],
        ].map(([u, v]) => this.point(x + u, y, v)),
      ),
      bevel,
    )
  }
  box(c, x, y, z, w, h, d, bevel = 0) {
    const X = w / 2,
      Y = h / 2,
      Z = d / 2
    const e = this.far ? 0 : Math.min(bevel, X * 0.8, Y * 0.85, Z * 0.8)
    if (e) {
      this.shell(
        c,
        [
          [y - Y, X, z - Z, z + Z, e, e, x],
          [y + Y - e * 0.6, X, z - Z, z + Z, e, e, x],
          [y + Y, X - e * 0.44, z - Z + e * 0.44, z + Z - e * 0.44, e * 0.63, e * 0.63, x],
        ],
        true,
      )
    } else {
      const layer = (dy) =>
        [
          [-X, -Z],
          [X, -Z],
          [X, Z],
          [-X, Z],
        ].map(([u, v]) => this.point(x + u, y + dy, z + v))
      this.loft(c, [layer(-Y), layer(Y)])
    }
  }
  rod(c, a, b, r, s = r, count = 8) {
    const start = this.point(...a),
      end = this.point(...b)
    const axis = end.clone().sub(start).normalize()
    const i = V(0, 1, 0)
    if (Math.abs(axis.y) > 0.98) i.set(1, 0, 0)
    i.cross(axis).normalize()
    const j = axis.clone().cross(i)
    const n = this.far ? Math.min(8, count) : count
    const ring = (center, radius) =>
      Array.from({ length: n }, (_, k) =>
        center
          .clone()
          .addScaledVector(i, radius * Math.cos((k * TAU) / n))
          .addScaledVector(j, radius * Math.sin((k * TAU) / n)),
      )
    const first = this.norm.length + n * 3
    this.loft(c, [ring(start, r), ring(end, s)])
    if (!this.far && count >= 18) {
      // Smooth just the cylindrical wall. End caps retain sharp, machined edges.
      const slope = (r - s) / start.distanceTo(end)
      for (let k = 0; k < n; k++) {
        const angle = (k * TAU) / n
        const normal = axis
          .clone()
          .multiplyScalar(slope)
          .addScaledVector(i, Math.cos(angle))
          .addScaledVector(j, Math.sin(angle))
          .normalize()
        const a = first + k * 12,
          b = first + ((k + n - 1) % n) * 12
        for (const index of [a, b + 3, b + 6, a + 9]) normal.toArray(this.norm, index)
      }
    }
  }
  y(c, x, y, z, r, h, n = 12) {
    this.rod(c, [x, y - h / 2, z], [x, y + h / 2, z], r, r, n)
  }
  z(c, x, y, z, r, d, n = 12) {
    this.rod(c, [x, y, z - d / 2], [x, y, z + d / 2], r, r, n)
  }
  geometry() {
    const g = new THREE.BufferGeometry()
    for (const [name, data] of [
      ['position', this.pos],
      ['color', this.col],
      ['normal', this.norm],
      ['uv', this.uv],
    ]) {
      g.setAttribute(name, new THREE.Float32BufferAttribute(data, name === 'uv' ? 2 : 3))
    }
    if (this.gear.length) {
      const gear = new Float32Array((this.pos.length / 3) * 4)
      for (const [start, end, params] of this.gear) {
        for (let j = start; j < end; j++) gear.set(params, j * 4)
      }
      g.setAttribute('runningGear', new THREE.BufferAttribute(gear, 4))
    }
    g.setIndex(this.idx)
    g.computeBoundingSphere()
    return g
  }
}

const signs = [-1, 1]
const digits = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgecd', 'abc', 'abcdefg', 'abfgcd']
function stencil(b, number, x, y, z, h, side = 0, color = white) {
  if (b.far) return
  const text = String(number),
    w = h * 0.59,
    thickness = 0.125 * h
  b.at(x, y, z, 0, (side * Math.PI) / 2, 0, () => {
    for (let i = 0; i < text.length; i++) {
      const u = (i - text.length / 2 + 0.5) * w * 1.28
      for (const ch of digits[Number(text[i])]) {
        const p = 'abcdefg'.indexOf(ch),
          vert = ![0, 3, 6].includes(p)
        const xx = u + (vert ? ((p < 3 ? 1 : -1) * (w - thickness)) / 2 : 0)
        const yy = (p === 0 ? 0.5 : p === 3 ? -0.5 : p === 6 ? 0 : [1, 5].includes(p) ? 0.25 : -0.25) * h
        b.box(color, xx, yy, 0, vert ? thickness : w * 0.77, vert ? h * 0.415 : thickness, 0.008)
      }
    }
  })
}

function hatch(b, x, y, z, r) {
  const p = b.p
  b.y(p.deep, x, y + 0.025, z, r, 0.075, 16)
  b.y(p.light, x, y + 0.075, z, r * 0.92, 0.06, 16)
  if (b.far) return
  b.box(p.dark, x, y + 0.11, z + r * 0.82, r * 1.12, 0.06, 0.07)
  for (const s of signs) b.box(steel, x + s * 0.075, y + 0.126, z, 0.018, 0.06, 0.022)
  b.box(p.deep, x, y + 0.156, z, 0.174, 0.018, 0.022)
}

function aerial(b, x, y, z, h) {
  if (b.far) return
  b.y(b.p.deep, x, y + 0.06, z, 0.065, 0.15)
  b.rod(black, [x, y + 0.11, z], [x, y + h, z + 0.14], 0.018, 0.009, 5)
  b.rod(edge, [x, y + h - 0.045, z + 0.135], [x, y + h, z + 0.14], 0.011, 0.011, 5)
}

function grille(b, x, y, z, w, d, n) {
  b.box(black, x, y, z, w, 0.028, d)
  if (b.far) return
  for (let i = 0; i < n; i++)
    b.box(steel, x, y + 0.02, z + d * ((i + 0.5) / n - 0.5), w - 0.03, 0.028, (d * 0.49) / n)
}

function wheel(b, s, x, y, z, radius, width, tyre = true) {
  const p = b.p,
    out = x + width * 0.5
  const first = b.pos.length / 3
  const tire = (c, x1, x2, r, r2 = r, n = 16) => b.rod(c, [x1 * s, y, z], [x2 * s, y, z], r, r2, n)
  tire(rubber, x - width * 0.5, out, radius)
  tire(p.dark, out, out + 0.035, radius * 0.68, radius * 0.61, 12)
  if (b.far) return
  tire(p.deep, out + 0.035, out + 0.046, radius * 0.48, radius * 0.43, 10)
  tire(p.mid, out + 0.046, out + 0.08, radius * 0.264, radius * 0.23, 10)
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6 + 0.173
    b.box(
      i === 0 ? p.light : steel,
      s * (out + 0.049),
      y + radius * 0.352 * Math.cos(a),
      z + radius * 0.352 * Math.sin(a),
      0.016,
      radius * 0.078,
      radius * 0.078,
    )
  }
  if (tyre) {
    for (let i = 0; i < 18; i++) {
      const a = (i * TAU) / 18
      b.at(s * x, y + radius * Math.cos(a), z + radius * Math.sin(a), a, 0, 0, () => {
        b.box(0x343434, 0, -0.015, 0, width + 0.014, 0.06, radius * 0.191)
      })
    }
  }
  b.gear.push([first, b.pos.length / 3, [y, z, 1 / radius, s]])
}

function tracks(b, s) {
  const p = b.p,
    x = s * 1.46
  const line = [
    [-3.64, 0.73],
    [-3.51, 0.52],
    [-2.82, 0.028],
    [2.77, 0.028],
    [3.48, 0.51],
    [3.62, 0.81],
    [3.52, 1.11],
    [3.25, 1.23],
    [-3.27, 1.23],
    [-3.55, 1.09],
  ]
  for (let i = 0; i < line.length; i++) {
    const [z1, y1] = line[i],
      [z2, y2] = line[(i + 1) % line.length]
    const d = Math.hypot(z2 - z1, y2 - y1)
    b.at(x, (y1 + y2) / 2, (z1 + z2) / 2, -Math.atan2(y2 - y1, z2 - z1), 0, 0, () => {
      b.box(track, 0, 0.015, 0, 0.71, 0.13, d + 0.036)
      if (b.far || i >= 6) return
      const n = Math.max(1, Math.round(d / 0.195)),
        first = b.pos.length / 3
      for (let j = 0; j < n; j++) b.box(steel, 0, -0.005, d * ((j + 0.5) / n - 0.5), 0.756, 0.127, (d * 0.64) / n)
      b.gear.push([first, b.pos.length / 3, [(y2 - y1) / n, (z2 - z1) / n, -n / d, s]])
    })
  }
  for (let j = -3; j <= 3; j++) wheel(b, s, 1.47, 0.47, j * 0.79, 0.382, 0.53, false)
  for (const z of [-3.22, 3.22]) wheel(b, s, 1.47, 0.83, z, 0.325, 0.52, false)
  // Side skirts with independent reactive armour panels and lifting loops.
  b.box(p.deep, s * 1.76, 1.096, 0, 0.17, 0.66, 6.95)
  for (let i = 0; i < 7; i++) {
    const z = i - 3
    b.box(i === 1 ? p.light : p.mid, s * 1.833, 1.122, z, 0.205, 0.656, 0.968, 0.046)
    if (i === 1) b.box(p.stripe, s * 1.94, 1.106, z, 0.013, 0.594, 0.27)
    if (b.far) continue
    b.box(p.dark, s * 1.946, 1.34, z, 0.045, 0.071, 0.314)
    for (const t of signs) b.box(edge, s * 1.944, 0.905, z + t * 0.365, 0.02, 0.038, 0.038)
  }
  b.box(p.mid, x, 1.452, 0.04, 0.916, 0.149, 7.28, 0.05)
  b.box(p.stripe, x, 1.532, -2, 0.93, 0.018, 0.268)
  for (const z of [-3.55, 3.59]) b.box(rubber, x, 0.996, z, 0.746, 0.54, 0.048)
}

// The main battle tank has a low, wedge-shaped turret with separate composite cheeks.
function tank(b, t, g) {
  const p = b.p
  b.shell(p.deep, [
    [0.37, 1.075, -2.956, 3.391, 0.26],
    [1.098, 1.31, -3.867, 3.65, 0.19],
  ])
  b.shell(
    p.mid,
    [
      [1.03, 1.45, -3.85, 3.69, 0.25],
      [1.16, 1.453, -3.85, 3.69, 0.25],
      [1.554, 1.406, -2.639, 3.602, 0.14],
    ],
    true,
  )
  b.y(p.deep, 0, 1.586, -0.22, 1.26, 0.122, 20)
  b.box(p.deep, 0, 1.566, 2.668, 2.34, 0.09, 1.76)
  for (const s of signs) {
    tracks(b, s)
    grille(b, 0.55 * s, 1.62, 2.64, 1.036, 1.493, 13)
    b.box(p.dark, s * 1.462, 1.482, -3.505, 0.55, 0.216, 0.313, 0.045)
    b.box(lamp, s * 1.477, 1.484, -3.665, 0.321, 0.092, 0.022)
    b.box(red, s * 1.584, 1.363, 3.696, 0.269, 0.109, 0.066)
    if (b.far) continue
    b.box(p.mid, s * 1.428, 1.596, 2.661, 0.497, 0.164, 1.706, 0.052)
    b.box(steel, s * 1.413, 1.442, 3.68, 0.434, 0.119, 0.056)
    b.box(p.deep, s * 0.948, 0.801, 3.634, 0.244, 0.18, 0.135)
    b.box(p.dark, s * 1.045, 1.085, -3.876, 0.202, 0.168, 0.167)
    b.rod(track, [s * 1.015, 1.21, -3.72], [s * 0.951, 1.131, -3.99], 0.036)
    b.rod(track, [s * 0.951, 1.131, -3.99], [s * 0.838, 1.14, -3.842], 0.036)
    b.rod(steel, [s * 1.378, 1.63, -2.52], [s * 1.397, 1.743, 2.524], 0.035)
    for (const z of [-2.46, -1.29, 0.53, 1.88]) b.box(p.deep, s * 1.398, 1.624, z, 0.13, 0.21, 0.067)
    for (let i = 0; i < 3; i++) b.box(p.dark, s * (1.148 + i * 0.272), 1.689, 2.744, 0.113, 0.052, 0.772)
    // Appliqué plates follow the slope of the upper glacis.
    b.at(0, 1.389, -3.254, -0.312, 0, 0, () => {
      for (let i = 0; i < 4; i++)
        b.box(i === 3 ? p.dark : p.mid, s * (0.168 + i * 0.329), 0, 0, 0.31, 0.072, 1.103, 0.021)
      b.box(p.stripe, s * 0.825, 0.044, 0, 0.195, 0.016, 1.115)
    })
  }
  b.box(p.deep, 0, 1.07, 3.67, 1.566, 0.469, 0.091)
  for (let i = 0; i < 5; i++) b.box(steel, 0, 0.903 + i * 0.084, 3.722, 1.482, 0.042, 0.043)
  hatch(b, 0, 1.544, -2.363, 0.332)
  b.box(p.dark, 0, 1.674, -2.586, 0.53, 0.115, 0.19)
  b.box(glass, 0, 1.677, -2.689, 0.39, 0.074, 0.022)
  stencil(b, 37, 0.825, 1.434, 3.68, 0.175)
  t.shell(
    p.dark,
    [
      [0, 1.105, -1.441, 2.003, 0.49, 0.217],
      [0.231, 1.428, -1.662, 2.227, 0.54, 0.17],
      [0.801, 1.289, -1.217, 2.169, 0.31, 0.113],
      [0.895, 1.205, -1.13, 2.128, 0.29, 0.106],
    ],
    true,
  )
  t.box(p.mid, 0, 0.892, 0.606, 2.348, 0.058, 2.886, 0.038)
  for (const s of signs) {
    t.at(s * 0.925, 0, -0.848, 0, -s * 0.107, 0, () => {
      t.shell(
        p.mid,
        [
          [0.13, 0.493, -0.731, 0.934, 0.167, 0.031],
          [0.408, 0.614, -1.056, 0.933, 0.193, 0.041],
          [0.48, 0.614, -1.056, 0.933, 0.193, 0.041],
          [0.868, 0.508, -0.554, 0.949, 0.123, 0.033],
        ],
        true,
      )
      if (!t.far) {
        t.at(0, 0.691, -0.801, -0.661, 0, 0, () => {
          t.box(p.light, 0, 0, 0, 0.831, 0.059, 0.596, 0.03)
          t.box(p.stripe, -s * 0.212, 0.032, 0, 0.195, 0.011, 0.58)
          for (const q of signs) t.box(p.dark, q * 0.36, 0.034, 0.175, 0.026, 0.02, 0.126)
        })
      }
    })
    t.box(p.deep, s * 1.396, 0.536, 1.13, 0.309, 0.611, 2.119, 0.025)
    for (let j = 0; j < 3; j++) {
      const z = 0.454 + j * 0.679
      t.box(p.mid, s * 1.481, 0.541, z, 0.296, 0.593, 0.652, 0.04)
      t.box(p.light, s * 1.495, 0.854, z, 0.303, 0.072, 0.648, 0.021)
      if (j === 1) {
        t.box(p.stripe, s * 1.638, 0.54, z, 0.017, 0.512, 0.225)
        t.box(p.stripe, s * 1.488, 0.897, z, 0.332, 0.016, 0.225)
      }
    }
    stencil(t, 37, s * 1.636, 0.554, 1.817, 0.272, s)
    t.box(p.light, s * 0.542, 0.965, 1.583, 1.036, 0.099, 0.88, 0.033)
    t.box(p.stripe, s * 0.662, 1.023, 1.582, 0.267, 0.016, 0.884)
    for (const z of [-0.11, 1.073]) aerial(t, s * 1.223, 0.847, z, s < 0 ? 1.342 : 1.058)
    if (t.far) continue
    for (let j = 0; j < 4; j++) {
      const z = -0.829 + j * 0.166
      t.rod(p.deep, [s * 1.428, 0.52, z], [s * 1.644, 0.793, z - 0.13], 0.083, 0.081)
      t.rod(black, [s * 1.642, 0.791, z - 0.128], [s * 1.659, 0.813, z - 0.141], 0.068)
    }
    for (let j = 0; j < 3; j++) {
      t.box(p.deep, s * (0.216 + j * 0.329), 1.025, 1.959, 0.131, 0.03, 0.055)
      t.box(p.dark, s * 1.626, 0.763, 0.454 + j * 0.679, 0.043, 0.049, 0.264)
    }
  }
  // Turret bustle, stowage bins and rear rails.
  t.box(p.deep, 0, 0.392, 2.346, 2.784, 0.113, 0.521, 0.037)
  t.box(p.dark, 0, 0.623, 2.335, 2.508, 0.31, 0.437, 0.052)
  t.box(p.light, 0, 0.844, 2.601, 2.833, 0.055, 0.063)
  for (let i = -3; i <= 3; i++) t.box(steel, i * 0.455, 0.608, 2.607, 0.041, 0.42, 0.054)
  stencil(t, 37, 0, 0.62, 2.565, 0.204)
  hatch(t, -0.574, 0.924, 0.393, 0.378)
  t.y(p.dark, 0.517, 1.001, 0.362, 0.467, 0.157, 16)
  hatch(t, 0.517, 1.068, 0.362, 0.393)
  t.box(p.deep, 0.645, 1.068, -0.605, 0.583, 0.362, 0.456, 0.066)
  t.box(black, 0.645, 1.089, -0.841, 0.442, 0.251, 0.042)
  t.box(glass, 0.645, 1.1, -0.867, 0.349, 0.16, 0.013)
  t.box(glint, 0.674, 1.143, -0.877, 0.27, 0.028, 0.012)
  t.box(p.mid, 0.645, 1.257, -0.708, 0.621, 0.054, 0.419)
  // Remote weapon station and optics.
  t.y(p.deep, -0.54, 1.174, -0.149, 0.174, 0.449)
  t.box(p.mid, -0.538, 1.433, -0.177, 0.397, 0.24, 0.514, 0.034)
  t.box(p.dark, -0.82, 1.375, -0.124, 0.225, 0.286, 0.34, 0.031)
  t.box(steel, -0.504, 1.507, -0.34, 0.118, 0.121, 0.637)
  t.z(black, -0.504, 1.515, -1.036, 0.043, 0.774, 8)
  t.z(steel, -0.504, 1.515, -1.432, 0.054, 0.146, 8)
  t.box(glass, -0.641, 1.42, -0.441, 0.113, 0.094, 0.019)
  t.box(p.deep, 0, 0.469, -1.481, 0.718, 0.639, 0.574, 0.084)
  t.z(p.dark, 0, 0.472, -1.886, 0.306, 0.553, 32)
  t.z(black, -0.392, 0.54, -1.913, 0.063, 0.718)
  // Recoiling thermal sleeve, fume extractor, muzzle cap and dark bore.
  g.z(p.mid, 0, 0.472, -3.794, 0.124, 4.148, 28)
  g.z(p.light, 0, 0.472, -2.358, 0.166, 0.753, 28)
  g.rod(p.dark, [0, 0.472, -4.414], [0, 0.472, -4.306], 0.124, 0.196, 12)
  g.z(p.mid, 0, 0.472, -3.986, 0.196, 0.645, 28)
  for (const z of [-2.738, -3.618, -4.302, -4.791, -5.686]) g.z(p.deep, 0, 0.472, z, 0.144, 0.053, 20)
  g.z(p.stripe, 0, 0.472, -5.29, 0.126, 0.146, 28)
  g.z(steel, 0, 0.472, -5.81, 0.153, 0.213, 20)
  g.z(black, 0, 0.472, -5.922, 0.112, 0.018, 20)
  if (!t.far) {
    t.z(rubber, 0, 0.472, -2.055, 0.313, 0.091, 28)
    t.z(steel, 0, 0.472, -2.117, 0.316, 0.041, 28)
    for (const s of signs) {
      t.box(p.mid, s * 0.108, 0.763, -1.955, 0.068, 0.036, 0.185, 0.012)
      t.y(steel, s * 0.108, 0.792, -1.97, 0.023, 0.024, 6)
      t.y(edge, s * 0.108, 0.805, -1.97, 0.011, 0.006, 6)
      g.box(p.deep, s * 0.069, 0.625, -2.435, 0.016, 0.027, 0.593)
    }
    g.z(p.deep, 0, 0.472, -2.625, 0.171, 0.038, 24)
    g.z(steel, 0, 0.472, -3.69, 0.205, 0.061, 24)
    g.z(p.light, 0, 0.472, -4.244, 0.204, 0.042, 24)
    g.box(p.dark, 0, 0.673, -3.967, 0.045, 0.026, 0.594)
    g.box(p.light, 0, 0.677, -3.767, 0.089, 0.026, 0.086)
    g.y(steel, 0, 0.697, -3.766, 0.018, 0.012, 6)
  }
}

function ifv(b, t, g) {
  const p = b.p
  b.shell(p.deep, [
    [0.538, 0.952, -3.097, 3.303, 0.317],
    [1.123, 1.369, -3.737, 3.349, 0.241],
  ])
  b.shell(
    p.mid,
    [
      [1.084, 1.401, -3.728, 3.382, 0.298],
      [1.284, 1.5, -3.67, 3.366, 0.233],
      [1.829, 1.207, -2.593, 3.222, 0.232],
      [1.878, 1.158, -2.48, 3.166, 0.181],
    ],
    true,
  )
  for (const s of signs) {
    for (const z of [-2.404, -1.132, 0.897, 2.267]) wheel(b, s, 1.275, 0.564, z, 0.557, 0.478)
    b.box(p.dark, s * 1.416, 1.192, -0.048, 0.463, 0.159, 6.487)
    b.box(p.mid, s * 1.506, 1.366, -0.034, 0.314, 0.322, 1.272, 0.045)
    b.box(p.dark, s * 1.281, 1.435, -3.052, 0.416, 0.233, 0.309, 0.042)
    b.box(lamp, s * 1.282, 1.439, -3.21, 0.236, 0.093, 0.021)
    b.box(red, s * 1.145, 1.347, 3.379, 0.267, 0.163, 0.047)
    b.box(rubber, s * 1.308, 0.864, 3.041, 0.497, 0.603, 0.071)
    b.at(s * 1.356, 1.518, 0, 0, 0, s * 0.431, () => {
      for (let j = 0; j < 6; j++) b.box(p.mid, 0, 0, j * 0.952 - 2.216, 0.172, 0.577, 0.924, 0.035)
      b.box(p.stripe, s * 0.092, 0, -1.264, 0.027, 0.54, 0.315)
      stencil(b, 18, s * 0.093, 0, 1.592, 0.222, s)
    })
    b.box(p.mid, s * 0.672, 1.893, 2.191, 0.96, 0.111, 1.835, 0.048)
    b.box(p.stripe, s * 0.668, 1.956, 2.298, 0.209, 0.016, 1.563)
    if (b.far) continue
    b.at(0, 1.566, -3.122, -0.469, 0, 0, () => b.box(p.stripe, s * 0.909, 0.008, 0, 0.272, 0.03, 1.143))
    for (let j = 0; j < 3; j++) b.box(p.deep, s * (0.381 + 0.292 * j), 1.97, 2.894, 0.136, 0.047, 0.062)
    aerial(b, s * 1.15, 1.82, 2.796, 1.426)
  }
  b.box(p.dark, 0, 1.194, 3.36, 1.725, 1.04, 0.097, 0.044)
  b.box(p.mid, 0, 1.189, 3.424, 1.49, 0.978, 0.064, 0.034)
  stencil(b, 18, 0.053, 1.341, 3.466, 0.318)
  b.box(steel, 0, 0.614, 3.48, 1.807, 0.109, 0.203)
  hatch(b, -0.634, 1.865, -1.882, 0.371)
  b.box(p.dark, -0.631, 1.992, -2.187, 0.593, 0.144, 0.226)
  b.box(glass, -0.631, 1.992, -2.305, 0.522, 0.091, 0.028)
  grille(b, 0.581, 1.883, -1.782, 1.042, 1.249, 11)
  t.y(p.deep, 0, 0.083, 0, 0.892, 0.23, 16)
  t.shell(
    p.mid,
    [
      [0.176, 0.879, -1.158, 1.119, 0.306],
      [0.549, 0.942, -1.174, 1.164, 0.295],
      [0.853, 0.702, -0.738, 1.022, 0.161],
    ],
    true,
  )
  t.box(p.deep, 0, 0.534, -0.877, 0.418, 0.399, 0.98, 0.043)
  for (const s of signs) {
    t.box(p.dark, s * 0.956, 0.524, 0.287, 0.325, 0.451, 1.413, 0.036)
    t.box(p.stripe, s * 0.945, 0.761, 0.199, 0.344, 0.026, 0.33)
    t.box(p.stripe, s * 1.126, 0.521, 0.199, 0.021, 0.459, 0.33)
    for (const x of [0.268, 0.518]) t.z(p.deep, s * x, 0.915, 0.124, 0.122, 1.67, 10)
    for (const x of [0.268, 0.518]) t.z(black, s * x, 0.915, -0.718, 0.095, 0.021, 10)
    for (const z of [-0.484, 0.58]) t.box(p.mid, s * 0.389, 1.028, z, 0.531, 0.053, 0.107)
  }
  t.box(p.dark, 0, 1.015, 0.434, 0.405, 0.383, 0.41, 0.048)
  t.box(glass, 0, 1.067, 0.22, 0.338, 0.17, 0.043)
  g.z(p.deep, 0, 0.54, -1.772, 0.126, 0.955, 24)
  g.z(steel, 0, 0.54, -2.913, 0.064, 1.653, 20)
  g.z(black, 0, 0.54, -3.617, 0.096, 0.313, 20)
  if (!g.far) {
    for (const z of [-1.603, -2.137]) g.z(steel, 0, 0.54, z, 0.133, 0.069, 20)
    g.box(p.mid, 0, 0.667, -1.864, 0.069, 0.031, 0.389)
    for (const z of [-1.74, -1.99]) g.y(steel, 0, 0.693, z, 0.019, 0.026, 6)
  }
  for (const z of [-3.608, -3.713]) g.z(p.light, 0, 0.54, z, 0.104, 0.041)
}

function rocket(b, t, g) {
  const p = b.p
  b.box(p.deep, 0, 0.959, 0, 2.024, 0.663, 8.314)
  b.box(p.dark, 0, 1.404, 0.149, 2.894, 0.286, 8.141, 0.077)
  b.shell(
    p.mid,
    [
      [1.153, 1.293, -4.211, -1.708, 0.138],
      [1.826, 1.425, -4.188, -1.661, 0.182],
      [2.698, 1.307, -3.803, -1.827, 0.12],
      [2.748, 1.254, -3.727, -1.844, 0.091],
    ],
    true,
  )
  b.box(p.deep, 0, 1.038, -4.209, 2.973, 0.378, 0.288, 0.059)
  b.box(black, 0, 1.554, -4.204, 1.383, 0.532, 0.054)
  for (let j = 0; j < 5; j++) b.box(steel, 0, 1.34 + j * 0.096, -4.247, 1.382, 0.042, 0.047)
  for (const s of signs) {
    for (const z of [-2.927, -1.27, 1.684, 3.141]) wheel(b, s, 1.204, 0.622, z, 0.616, 0.593)
    b.box(p.dark, s * 1.233, 1.379, 0, 0.741, 0.232, 8.098)
    b.box(p.dark, s * 1.331, 1.126, 0.126, 0.368, 0.573, 1.381, 0.066)
    b.box(p.stripe, s * 1.518, 1.13, 0.126, 0.043, 0.548, 0.367)
    b.box(p.light, s * 0.998, 1.434, -4.233, 0.582, 0.316, 0.125, 0.044)
    b.box(lamp, s * 0.996, 1.43, -4.304, 0.438, 0.14, 0.024)
    b.box(red, s * 1.131, 1.279, 4.236, 0.359, 0.196, 0.064)
    b.at(s * 0.623, 2.278, -4.018, 0.415, 0, 0, () => {
      b.box(rubber, 0, 0, 0, 1.151, 0.752, 0.077, 0.026)
      b.box(glass, 0, 0, -0.044, 1.036, 0.618, 0.022)
      b.box(glint, 0, 0.279, -0.059, 1.031, 0.035, 0.009)
      b.box(p.deep, 0, 0.393, -0.122, 1.166, 0.055, 0.259)
      if (!b.far) b.rod(black, [0.245, -0.31, -0.072], [-0.391, -0.093, -0.071], 0.019)
    })
    b.at(s * 1.384, 2.22, -2.966, 0, 0, s * 0.123, () => {
      b.box(rubber, 0, 0, 0, 0.104, 0.722, 1.348, 0.042)
      b.box(glass, s * 0.059, 0, 0, 0.031, 0.611, 1.227)
      b.box(p.mid, s * 0.081, 0, 0.222, 0.031, 0.652, 0.062)
      b.box(p.stripe, s * 0.021, -0.632, 0.381, 0.048, 0.395, 0.196)
      stencil(b, 72, s * 0.034, -0.612, -0.25, 0.209, s)
    })
    b.box(p.dark, s * 1.091, 1.723, -1.174, 0.489, 0.438, 0.694, 0.058)
    b.box(steel, s * 1.48, 1.401, -2.561, 0.18, 0.079, 1.357)
    if (!b.far) {
      b.rod(p.deep, [s * 1.286, 2.483, -3.575], [s * 1.766, 2.486, -3.591], 0.031)
      b.box(rubber, s * 1.747, 2.312, -3.597, 0.174, 0.348, 0.109, 0.039)
      b.box(p.deep, s * 0.868, 2.822, -2.688, 0.124, 0.179, 1.922)
    }
  }
  hatch(b, 0, 2.736, -2.636, 0.381)
  b.z(p.deep, 0, 1.89, 4.022, 0.28, 0.297)
  b.y(p.dark, 0, 1.65, 1.25, 1.327, 0.367, 16)
  t.box(p.dark, 0, 0.054, 0, 2.972, 0.301, 4.488, 0.068)
  for (const s of signs) {
    t.rod(p.dark, [s * 1.227, 0.167, 1.643], [s * 1.227, 0.872, 0.277], 0.125)
    t.rod(edge, [s * 1.227, 0.872, 0.277], [s * 1.227, 1.223, -1.625], 0.088)
    t.box(p.mid, s * 1.331, 0.58, 0.334, 0.318, 1.057, 1.06, 0.079)
  }
  // Two sealed six-cell pods mounted on a raised cradle.
  g.at(0, 1.235, 0, 0.245, 0, 0, () => {
    for (const s of signs) {
      const x = s * 0.804
      g.box(p.mid, x, 0, 0, 1.506, 1.208, 4.581, 0.072)
      g.box(p.deep, x, 0, -2.295, 1.433, 1.147, 0.081)
      g.box(steel, x, 0, 2.297, 1.421, 1.063, 0.091)
      for (let i = -1; i <= 1; i++)
        for (const y of [-0.252, 0.252]) {
          const u = x + i * 0.459
          g.z(steel, u, y, -2.361, 0.223, 0.147, 12)
          g.z(black, u, y, -2.443, 0.178, 0.025, 12)
          g.z(rubber, u, y, 2.352, 0.191, 0.029, 10)
        }
      for (const z of [-2.01, -0.904, 0.824, 2]) {
        const c = z === -0.904 ? p.stripe : p.dark
        g.box(c, x, 0, z, 1.549, 1.266, z === -0.904 ? 0.309 : 0.118, 0.027)
      }
      stencil(g, 72, s * 1.565, 0.02, 0.054, 0.427, s)
      g.box(p.dark, x, 0.612, 0.043, 1.281, 0.05, 0.911)
      for (const side of signs) g.box(p.light, x + side * 0.615, 0.62, 0, 0.055, 0.067, 4.491)
    }
  })
}

// Airframe stations [z, centre Y, half-width, half-height, optional centre X].
function fuselage(b, c, stations) {
  b.loft(
    c,
    stations.map(([z, y, w, h, x = 0]) =>
      [
        [-0.61, 1],
        [0.61, 1],
        [1, 0.39],
        [1, -0.43],
        [0.58, -1],
        [-0.58, -1],
        [-1, -0.43],
        [-1, 0.39],
      ].map(([u, v]) => b.point(x + u * w, y + v * h, z)),
    ),
  )
}

function wing(b, c, s, a, d) {
  const sections = [a, d].map(([x, y, f, r, h]) => [
    b.point(s * x, y, f),
    b.point(s * x, y + h, f + (r - f) * 0.32),
    b.point(s * x, y + h * 0.28, r),
    b.point(s * x, y - h * 0.21, r),
    b.point(s * x, y - h * 0.68, f + (r - f) * 0.24),
  ])
  b.loft(c, sections)
}

function missile(b, x, y, z, size) {
  b.z(white, x, y, z, 0.107 * size, 2.204 * size, 10)
  b.rod(paint[1].deep, [x, y, z - 1.517 * size], [x, y, z - 1.095 * size], 0.021 * size, 0.107 * size)
  b.z(b.p.stripe, x, y, z - 0.881 * size, 0.112 * size, 0.172 * size)
  b.z(steel, x, y, z + 1.04 * size, 0.116 * size, 0.238 * size)
  b.z(black, x, y, z + 1.168 * size, 0.093 * size, 0.021 * size)
  for (const s of signs) {
    b.box(paint[1].mid, x + s * 0.127 * size, y, z + 0.883 * size, 0.256 * size, 0.031 * size, 0.359 * size)
    b.box(paint[1].mid, x, y + s * 0.127 * size, z + 0.883 * size, 0.031 * size, 0.256 * size, 0.359 * size)
  }
}

function jet(b) {
  const p = b.p
  fuselage(b, p.mid, [
    [-6.484, 1.069, 0.035, 0.032],
    [-5.194, 1.141, 0.434, 0.393],
    [-3.261, 1.261, 0.815, 0.589],
    [-1.346, 1.309, 1.124, 0.763],
    [1.613, 1.27, 1.209, 0.678],
    [4.385, 1.162, 0.927, 0.548],
    [5.921, 1.153, 0.537, 0.466],
  ])
  fuselage(b, p.deep, [
    [-6.537, 1.069, 0.018, 0.022],
    [-5.324, 1.135, 0.413, 0.386],
  ])
  // Armoured, blue-black canopy, reflective ribbon and frames.
  fuselage(b, glass, [
    [-4.976, 1.423, 0.127, 0.082],
    [-4.054, 1.674, 0.441, 0.447],
    [-3.272, 1.74, 0.508, 0.521],
    [-2.529, 1.711, 0.513, 0.499],
    [-1.522, 1.776, 0.381, 0.303],
  ])
  fuselage(b, p.dark, [
    [-2.512, 1.77, 0.532, 0.465],
    [-1.087, 1.776, 0.583, 0.322],
    [1.624, 1.721, 0.197, 0.176],
  ])
  fuselage(b, p.deep, [
    [-3.709, 1.704, 0.502, 0.496],
    [-3.607, 1.706, 0.497, 0.5],
  ])
  for (const s of signs) {
    fuselage(b, p.dark, [
      [-2.509, 1.172, 0.423, 0.473, s * 1.057],
      [-1.403, 1.139, 0.533, 0.529, s * 1.089],
      [1.87, 1.153, 0.516, 0.499, s * 1.089],
      [4.56, 1.187, 0.361, 0.416, s * 0.886],
    ])
    fuselage(b, black, [
      [-2.556, 1.18, 0.357, 0.416, s * 1.057],
      [-2.511, 1.169, 0.367, 0.419, s * 1.057],
    ])
    b.rod(glint, [s * 0.328, 2.067, -4.122], [s * 0.349, 2.193, -3.492], 0.021, 0.023)
    b.rod(p.deep, [s * 0.521, 1.756, -2.439], [s * 0.134, 1.489, -4.984], 0.055, 0.039)
    // Swept wing, control surfaces and painted wing-tip recognition bands.
    wing(b, p.mid, s, [0.731, 1.447, -2.17, 3.947, 0.245], [5.191, 1.293, 1.751, 3.146, 0.074])
    wing(b, p.stripe, s, [4.27, 1.339, 0.939, 3.322, 0.121], [4.647, 1.316, 1.264, 3.255, 0.113])
    wing(b, p.dark, s, [1.483, 1.429, 3.101, 3.952, 0.071], [4.199, 1.331, 2.815, 3.45, 0.038])
    wing(b, p.dark, s, [0.719, 1.328, 2.714, 5.889, 0.113], [3.188, 1.135, 4.793, 5.686, 0.053])
    // Paired canted fins.
    b.at(s * 1.044, 1.329, 3.952, 0, 0, -s * 0.401, () => {
      b.shell(p.mid, [
        [0, 0.101, -1.64, 1.539, 0.025],
        [1.912, 0.056, 0.061, 1.452, 0.016],
      ])
      b.shell(p.stripe, [
        [1.608, 0.071, -0.19, 1.489, 0.019],
        [1.799, 0.069, -0.026, 1.477, 0.016],
      ])
      b.shell(p.dark, [
        [1.861, 0.063, 0.012, 1.463, 0.016],
        [2.011, 0.059, 0.147, 1.445, 0.012],
      ])
      stencil(b, 21, s * 0.089, 1.11, 0.559, 0.449, s)
    })
    b.box(p.deep, s * 2.929, 1.115, 1.25, 0.159, 0.571, 1.741)
    b.box(steel, s * 4.268, 1.131, 2.049, 0.126, 0.341, 1.172)
    missile(b, s * 2.929, 0.817, 1.247, 1.182)
    missile(b, s * 4.268, 0.908, 1.536, 0.798)
    b.z(p.deep, s * 5.181, 1.308, 2.399, 0.091, 1.739)
    b.z(s === 1 ? 0x6cdcb5 : red, s * 5.181, 1.308, 1.492, 0.082, 0.098)
    // Rotated lift nozzles.
    for (const z of [-1.713, 1.951]) {
      b.y(steel, s * 1.155, 0.603, z, 0.449, 0.376)
      b.y(edge, s * 1.155, 0.424, z, 0.421, 0.082)
      b.y(black, s * 1.155, 0.373, z, 0.337, 0.023)
    }
    if (!b.far) {
      for (const x of [2.518, 3.785]) b.box(p.deep, s * x, 1.536 - (x - 2.52) * 0.063, 2.074, 0.017, 0.025, 1.391)
      b.rod(p.light, [s * 1.397, 1.61, -1.632], [s * 5.142, 1.31, 1.782], 0.041, 0.026, 5)
      b.rod(p.deep, [s * 1.469, 1.566, 3.13], [s * 4.181, 1.397, 2.82], 0.018, 0.014, 5)
      b.rod(p.dark, [s * 0.355, 1.433, -5.032], [s * 0.373, 1.341, -5.29], 0.021, 0.01)
      b.box(p.deep, s * 1.323, 1.632, -1.511, 0.43, 0.126, 1.275)
      for (let i = 0; i < 6; i++) b.box(steel, s * 1.33, 1.708, -1.984 + i * 0.183, 0.414, 0.042, 0.081)
    }
  }
  b.z(steel, 0, 1.163, 5.731, 0.511, 0.451, 18)
  b.z(black, 0, 1.163, 5.969, 0.407, 0.034, 18)
  b.y(p.deep, 0, 2.054, -0.017, 0.756, 0.071, 24)
  b.y(steel, 0, 2.088, -0.017, 0.684, 0.029, 22)
  b.y(black, 0, 2.109, -0.017, 0.609, 0.015, 18)
  for (let i = 0; i < 12; i++)
    b.at(0, 2.127, -0.017, 0, (i * TAU) / 12, 0, () => b.box(steel, 0, 0, 0.31, 0.123, 0.029, 0.574))
  b.y(p.mid, 0, 2.167, -0.017, 0.187, 0.078)
  b.z(steel, 0.428, 0.92, -4.137, 0.059, 0.942)
}

function heli(b, t, g, r, tail) {
  const p = b.p
  fuselage(b, p.mid, [
    [-4.294, 1.32, 0.404, 0.349],
    [-3.438, 1.319, 0.794, 0.574],
    [-1.618, 1.46, 0.928, 0.81],
    [0.91, 1.603, 1.049, 0.987],
    [2.367, 1.693, 0.744, 0.729],
    [3.76, 1.818, 0.364, 0.407],
    [7.94, 2.37, 0.143, 0.267],
  ])
  // Tandem gunner and pilot canopies.
  fuselage(b, glass, [
    [-3.956, 1.728, 0.369, 0.117],
    [-3.05, 1.96, 0.66, 0.531],
    [-2.007, 2.073, 0.723, 0.484],
    [-1.293, 2.303, 0.713, 0.623],
    [-0.315, 2.344, 0.713, 0.641],
  ])
  fuselage(b, p.dark, [
    [-0.462, 2.224, 0.787, 0.761],
    [0.594, 2.364, 0.834, 0.589],
    [1.49, 2.293, 0.569, 0.404],
  ])
  for (const [z, y, w, h] of [
    [-2.031, 2.06, 0.748, 0.529],
    [-1.254, 2.288, 0.746, 0.647],
    [-0.493, 2.344, 0.735, 0.652],
  ]) {
    fuselage(b, p.deep, [
      [z - 0.047, y, w, h],
      [z + 0.047, y, w, h],
    ])
  }
  b.box(p.mid, 0, 2.571, -2.535, 1.014, 0.057, 0.991)
  b.box(p.mid, 0, 2.983, -0.906, 1.079, 0.065, 0.919)
  b.y(p.deep, 0, 1.134, -4.203, 0.369, 0.49)
  b.box(black, 0, 1.132, -4.554, 0.451, 0.318, 0.117, 0.03)
  b.z(glint, 0.074, 1.146, -4.621, 0.103, 0.052)
  b.y(p.dark, 0, 0.744, -2.791, 0.269, 0.392)
  g.box(steel, 0, 0.562, -3.061, 0.263, 0.243, 0.883)
  g.z(black, 0, 0.579, -4.101, 0.072, 1.52)
  g.z(steel, 0, 0.579, -4.753, 0.101, 0.284)
  for (const s of signs) {
    b.rod(p.deep, [s * 0.548, 1.636, -3.97], [s * 0.771, 1.871, -0.443], 0.079, 0.091)
    b.rod(p.dark, [s * 0.391, 1.825, -3.939], [s * 0.431, 2.502, -3.069], 0.045, 0.048)
    b.rod(p.dark, [s * 0.432, 2.502, -3.069], [s * 0.491, 2.581, -2.031], 0.042, 0.053)
    b.rod(p.dark, [s * 0.491, 2.581, -2.031], [s * 0.491, 2.94, -1.236], 0.052, 0.044)
    b.rod(glint, [s * 0.552, 2.32, -2.989], [s * 0.606, 2.385, -2.183], 0.024, 0.02)
    // Turboshaft engines with separate intakes and heat shields.
    fuselage(b, p.mid, [
      [-0.549, 2.212, 0.446, 0.441, s * 0.972],
      [0.718, 2.241, 0.516, 0.485, s * 1.104],
      [1.85, 2.197, 0.436, 0.397, s * 1.089],
      [2.274, 2.209, 0.328, 0.297, s * 0.997],
    ])
    b.z(p.deep, s * 0.978, 2.208, -0.57, 0.421, 0.209)
    b.z(black, s * 0.978, 2.208, -0.689, 0.333, 0.043)
    b.z(steel, s * 1.013, 2.227, 2.337, 0.296, 0.653)
    b.z(black, s * 1.013, 2.227, 2.681, 0.238, 0.052)
    b.z(p.stripe, s * 1.06, 2.21, 1.326, 0.529, 0.24)
    wing(b, p.mid, s, [0.801, 1.566, -1.468, 0.778, 0.159], [3.271, 1.243, -0.599, 0.603, 0.071])
    wing(b, p.stripe, s, [2.872, 1.313, -0.746, 0.65, 0.104], [3.142, 1.269, -0.645, 0.638, 0.109])
    b.box(p.dark, s * 2.131, 1.181, -0.224, 0.181, 0.469, 0.806)
    b.z(p.mid, s * 2.123, 0.954, -0.404, 0.387, 1.912)
    b.z(steel, s * 2.123, 0.954, -1.375, 0.364, 0.049)
    b.z(black, s * 2.123, 0.954, -1.411, 0.093, 0.031)
    for (let i = 0; i < 6; i++)
      b.z(
        black,
        s * 2.123 + 0.221 * Math.cos((i * TAU) / 6),
        0.954 + 0.221 * Math.sin((i * TAU) / 6),
        -1.41,
        0.081,
        0.031,
        8,
      )
    b.box(p.dark, s * 3.003, 1.151, -0.069, 0.365, 0.287, 0.774)
    missile(b, s * 3.003, 0.944, -0.393, 0.784)
    b.rod(p.deep, [s * 0.719, 0.984, -1.596], [s * 1.233, 0.33, -1.937], 0.094, 0.067)
    b.rod(steel, [s * 0.703, 0.875, -0.92], [s * 1.231, 0.34, -1.934], 0.054, 0.041)
    wheel(b, s, 1.236, 0.315, -1.932, 0.316, 0.187, false)
    wing(b, p.dark, s, [0.112, 2.157, 5.891, 7.219, 0.094], [1.629, 2.033, 6.361, 7.168, 0.048])
    b.rod(p.dark, [s * 0.121, 2.323, 7.06], [s * 0.131, 1.457, 7.357], 0.047)
  }
  wheel(b, 1, 0, 1.402, 7.38, 0.196, 0.109, false)
  b.shell(p.mid, [
    [2.11, 0.17, 6.859, 8.154, 0.072],
    [3.998, 0.102, 7.764, 8.521, 0.045],
  ])
  b.shell(p.stripe, [
    [3.479, 0.139, 7.501, 8.449, 0.042],
    [3.723, 0.133, 7.606, 8.496, 0.042],
  ])
  b.box(red, 0, 4.03, 8.226, 0.141, 0.09, 0.235)
  for (const z of [4.639, 5.012]) b.z(p.stripe, 0, 1.809 + (z - 3.76) * 0.134, z, 0.395, 0.172)
  b.y(p.deep, 0, 2.917, 0, 0.524, 0.297)
  b.y(steel, 0, 3.294, 0, 0.164, 0.63)
  r.y(p.deep, 0, 0, 0, 0.412, 0.181)
  r.y(p.mid, 0, 0.204, 0, 0.155, 0.362)
  r.y(p.deep, 0, 0.48, 0, 0.489, 0.205, 20)
  r.y(p.dark, 0, 0.567, 0, 0.425, 0.103, 20)
  tail.rod(steel, [-0.382, 0, 0], [0.096, 0, 0], 0.103)
  for (let i = 0; i < 4; i++) {
    r.at(0, 0, 0, 0, (i * Math.PI) / 2 + 0.25, 0, () => {
      r.box(steel, 0.541, 0, 0, 0.839, 0.115, 0.159)
      r.box(rubber, 3.659, 0, 0.062, 5.737, 0.052, 0.341)
      r.box(edge, 3.667, 0.003, -0.104, 5.732, 0.056, 0.033)
      r.box(p.stripe, 6.302, 0, 0.062, 0.341, 0.056, 0.349)
      r.rod(steel, [0.331, -0.239, 0], [0.759, -0.029, 0.166], 0.04)
    })
    tail.at(0, 0, 0, (i * Math.PI) / 2, 0, 0, () => {
      tail.box(black, 0, 0.68, 0, 0.049, 1.338, 0.157)
      tail.box(white, 0, 1.209, 0, 0.057, 0.191, 0.167)
    })
  }
}

// High-wing troop carrier with four nacelles, a raised tail and a rear ramp.
function transport(b) {
  const p = b.p
  fuselage(b, p.mid, [
    [-11.6, 0.1, 0.25, 0.26],
    [-10.55, 0.26, 1.29, 1.01],
    [-8.6, 0.54, 1.85, 1.8],
    [-6.9, 0.6, 2.05, 2.05],
    [3.9, 0.6, 2.05, 2.05],
    [6.3, 1.08, 1.67, 1.56],
    [9.5, 1.97, 0.81, 0.84],
    [11.8, 2.32, 0.18, 0.28],
  ])
  fuselage(b, glass, [
    [-10.45, 1.07, 1.08, 0.25],
    [-9.15, 1.75, 1.51, 0.49],
    [-8.11, 1.98, 1.41, 0.36],
  ])
  b.rod(p.dark, [0, 1.33, -10.54], [0, 2.31, -9.04], 0.07)
  b.shell(p.mid, [
    [2.24, 0.35, 5.78, 11.19],
    [6.96, 0.115, 9.12, 11.34],
  ])
  b.shell(p.stripe, [
    [6.16, 0.19, 8.5, 11.35],
    [6.58, 0.165, 8.82, 11.36],
  ])
  b.box(p.deep, 0, -0.41, 5.93, 2.94, 0.19, 4.62, 0.09)
  for (const s of signs) {
    wing(b, p.mid, s, [0.3, 2.42, -4.1, 2.17, 0.64], [14.66, 2.49, 0.55, 2.76, 0.14])
    wing(b, p.stripe, s, [12.94, 2.49, -0.03, 2.72, 0.232], [13.62, 2.49, 0.18, 2.72, 0.212])
    wing(b, p.dark, s, [2, 2.43, 1.21, 2.29, 0.24], [12.6, 2.49, 2.15, 2.72, 0.09])
    wing(b, p.mid, s, [0, 6.35, 8.37, 11.63, 0.23], [5.78, 6.55, 10.54, 11.75, 0.081])
    b.box(s === 1 ? 0x83f8c6 : red, 14.63 * s, 2.53, 0.87, 0.13, 0.15, 0.57)
    b.box(p.dark, 1.8 * s, -0.18, 1.16, 1.21, 1.54, 5.39, 0.52)
    for (const x of [4.62, 9.34]) {
      const z = 0.32 * x - 3.6
      b.box(p.deep, x * s, 1.88, z + 0.97, 0.46, 1.55, 2.63)
      b.z(p.dark, x * s, 0.83, z, 0.87, 3.99, 14)
      b.z(steel, x * s, 0.83, z - 1.93, 0.89, 0.27, 14)
      b.z(black, x * s, 0.83, z - 2.07, 0.761, 0.04, 14)
      b.z(p.deep, x * s, 0.83, z - 2.13, 0.28, 0.19)
      b.z(steel, x * s, 0.83, z + 2.11, 0.69, 0.36)
      b.z(black, x * s, 0.83, z + 2.3, 0.58, 0.04)
    }
    if (!b.far) {
      for (let i = 0; i < 8; i++) b.box(glass, 2.05 * s, 0.99, -6.1 + i * 1.23, 0.08, 0.28, 0.35, 0.025)
      b.box(p.deep, s * 2.048, 0.48, -4.09, 0.09, 2.04, 1.16)
      b.box(p.dark, s * 2.109, 0.48, -4.09, 0.05, 1.93, 1.03)
      stencil(b, 48, s * 0.232, 5.13, 9.86, 0.92, s)
      for (const z of [-6.12, 3.35]) b.box(p.stripe, s * 2.055, 0.7, z, 0.041, 0.75, 0.34)
    }
  }
}
function drone(b) {
  const p = b.p
  fuselage(b, p.light, [
    [-4, 0.14, 0.11, 0.12],
    [-3.3, 0.44, 0.63, 0.64],
    [-1.7, 0.29, 0.59, 0.56],
    [2.1, 0.23, 0.44, 0.4],
    [4, 0.21, 0.16, 0.2],
  ])
  b.z(glass, 0, -0.33, -2.68, 0.34, 0.45)
  b.z(steel, 0, 0.3, 3.85, 0.21, 0.68)
  for (const s of signs) {
    wing(b, p.mid, s, [0, 0.66, -1.6, 1.19, 0.24], [8.13, 0.79, -0.22, 0.65, 0.09])
    wing(b, p.stripe, s, [6.84, 0.8, -0.48, 0.88, 0.125], [7.4, 0.8, -0.37, 0.78, 0.114])
    b.at(0, 0.27, 3.1, 0, 0, s * 0.72, () =>
      wing(b, p.deep, s, [0, 0, -1.17, 0.46, 0.14], [2.18, 0, -0.12, 0.61, 0.07]),
    )
  }
}
function bomb(b) {
  b.z(b.p.deep, 0, 0, 0, 0.23, 1.22, 10)
  b.rod(steel, [0, 0, -0.97], [0, 0, -0.61], 0.045, 0.23)
  b.z(b.p.stripe, 0, 0, -0.48, 0.241, 0.13)
  b.box(steel, 0, 0, 0.65, 0.09, 0.67, 0.57)
  b.box(steel, 0, 0, 0.65, 0.67, 0.09, 0.57)
}

const specs = {
  transport: { build: transport, pivot: [0, 0, 0], muzzle: [0, 0, 0] },
  drone: { build: drone, pivot: [0, 0, 0], muzzle: [0, 0, 0] },
  bomb: { build: bomb, pivot: [0, 0, 0], muzzle: [0, 0, 0] },
  tank: { build: tank, pivot: [0, 1.62, -0.22], muzzle: [0, 0.472, -5.943], mount: [0, 0.472, -2.057] },
  ifv: { build: ifv, pivot: [0, 1.87, 0.25], muzzle: [0, 0.54, -3.782], mount: [0, 0.54, -1.343] },
  rocket: { build: rocket, pivot: [0, 1.83, 1.25], muzzle: [0.344, 2.073, -2.315] },
  jet: { build: jet, pivot: [0, 0, 0], muzzle: [0.428, 0.92, -4.631] },
  heli: { build: heli, pivot: [0, 0, 0], muzzle: [0, 0.579, -4.911] },
}
function model(kind, team) {
  const key = kind + team
  if (models.has(key)) return models.get(key)
  const spec = specs[kind]
  if (!spec) throw new Error('Unknown vehicle: ' + kind)
  const makeParts = (far) => {
    const parts = Array.from({ length: 5 }, () => new Parts(paint[team], far))
    spec.build(...parts)
    return parts.map((b) => (b.pos.length ? b.geometry() : null))
  }
  const geometry = [makeParts(false), makeParts(true)]
  models.set(key, geometry)
  return geometry
}

// Keep wheels and track shoes in the hull draw call. The same transform drives shadows.
function runningGear(kind) {
  const travel = { value: new THREE.Vector2() }
  const body = vehicleMaterial().clone()
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })
  body.onBeforeCompile = depth.onBeforeCompile = (shader) => {
    shader.uniforms.gearTravel = travel
    shader.vertexShader =
      `
      attribute vec4 runningGear;
      uniform vec2 gearTravel;
      float wheelDistance() { return runningGear.w < 0. ? gearTravel.x : gearTravel.y; }
      mat2 wheelRotation() {
        float a = -wheelDistance()*runningGear.z;
        return mat2(cos(a),sin(a),-sin(a),cos(a));
      }
    ` +
      shader.vertexShader
        .replace(
          '#include <beginnormal_vertex>',
          `
        #include <beginnormal_vertex>
        if (runningGear.z>0.) objectNormal.yz=wheelRotation()*objectNormal.yz;
      `,
        )
        .replace(
          '#include <begin_vertex>',
          `
        #include <begin_vertex>
        if (runningGear.z>0.) {
          transformed.yz=runningGear.xy+wheelRotation()*(position.yz-runningGear.xy);
        } else if (runningGear.z<0.) {
          transformed.yz+=runningGear.xy*(fract(.5-wheelDistance()*runningGear.z)-.5);
        }
      `,
        )
  }
  const offset = kind === 'tank' ? 1.46 : 1.24
  let heading
  return {
    body,
    depth,
    step(distance, yaw) {
      const change = heading === undefined ? 0 : yaw - heading
      heading = yaw
      const turn = Math.atan2(Math.sin(change), Math.cos(change)) * offset
      travel.value.x += distance - turn
      travel.value.y += distance + turn
    },
    dispose() {
      body.dispose()
      depth.dispose()
    },
  }
}

export function makeVehicle(kind, team = 0) {
  const geometry = model(kind, team ? 1 : 0)
  const gear = kind === 'tank' || kind === 'ifv' || kind === 'rocket' ? runningGear(kind) : null
  const node = (i, name) => {
    const part = new THREE.Group()
    part.name = name
    if (geometry[0][i]) {
      const lod = new THREE.LOD()
      for (const level of [0, 1]) {
        const moving = gear && !level && i === 0
        const mesh = new THREE.Mesh(geometry[level][i], moving ? gear.body : vehicleMaterial())
        if (moving) mesh.customDepthMaterial = gear.depth
        mesh.castShadow = mesh.receiveShadow = true
        mesh.name = name + (level ? ' far' : ' near')
        mesh.visible = level === 0
        lod.addLevel(mesh, level ? 85 : 0, 0.1)
      }
      part.add(lod)
    }
    return part
  }
  const root = node(0, kind),
    turret = node(1, 'turret'),
    barrel = node(2, 'barrel')
  const muzzle = new THREE.Object3D()
  root.add(turret)
  barrel.add(muzzle)
  turret.position.set(...specs[kind].pivot)
  muzzle.position.set(...specs[kind].muzzle)
  if (specs[kind].mount) {
    // Elevation pivots at the trunnion, with independent recoil along local Z.
    const mount = new THREE.Group()
    mount.position.set(...specs[kind].mount)
    turret.add(mount)
    mount.add(barrel)
    for (const part of barrel.children) part.position.sub(mount.position)
  } else turret.add(barrel)
  const result = { root, turret, barrel, muzzle }
  if (gear) {
    result.updateGear = gear.step
    result.dispose = gear.dispose
  }
  if (kind === 'heli') {
    result.rotor = node(3, 'rotor')
    result.tailRotor = node(4, 'tail rotor')
    result.rotor.position.set(0, 3.557, 0)
    result.tailRotor.position.set(0.335, 3.154, 7.901)
    root.add(result.rotor, result.tailRotor)
  }
  return result
}
