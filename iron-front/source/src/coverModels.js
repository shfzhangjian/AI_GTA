import { cargoPile, hasKit } from './fieldkit.js'
import * as T from 'three'
import { coverStage } from './cover.js'

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
const sides = [-1, 1],
  tau = 2 * Math.PI
const black = 0x24231f,
  metal = 0x454a45,
  tin = 0x8c8c7b,
  concrete = 0xaaa595,
  plaster = 0xd6cbb1
const timber = 0x9b7852,
  oak = 0x664932,
  olive = 0x66705b,
  brick = 0xaf6448,
  rust = 0x794735
const ivory = 0xe9e1bf,
  amber = 0xffc24a,
  earth = 0x70543a,
  bag = 0xaa9b70
const profiles = new Map(),
  colors = new Map()
const rng = (seed) => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
let texture
// Four weathered surfaces in the same atlas keep the intact building to two draw calls.
function atlas() {
  if (texture) return texture
  const rnd = rng(2905),
    n = 512,
    pixels = new Uint8Array(n * n * 16)
  const seeds = Float32Array.from({ length: 65536 }, rnd)
  const sample = (x, y) => {
    const i = Math.floor(x),
      j = Math.floor(y),
      u = x - i,
      v = y - j,
      l = i & 255,
      r = (i + 1) & 255,
      t = (j & 255) << 8,
      b = ((j + 1) & 255) << 8
    return ((1 - u) * seeds[t + l] + u * seeds[t + r]) * (1 - v) + ((1 - u) * seeds[b + l] + u * seeds[b + r]) * v
  }
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const a = sample(0.03 * x, 0.03 * y),
        b = sample(0.208 * x, 0.18 * y),
        c = sample(0.007 * x, 0.014 * y)
      const grain = 0.74 + 0.22 * (a - 0.5) + 0.14 * (b - 0.5) + 0.24 * (c - 0.5) + 0.19 * (rnd() - 0.5)
      const put = (k, r, g = r, b = r) => {
        const off = (x + (k % 2) * n + 2 * n * (y + (k >> 1) * n)) * 4
        pixels[off] = Math.min(255, r * 255)
        pixels[off + 1] = Math.min(255, g * 255)
        pixels[off + 2] = Math.min(255, b * 255)
        pixels[off + 3] = 255
      }
      const pits = sample(x * 0.64, y * 0.045)
      put(0, grain * (pits < 0.16 ? 0.69 : 1))
      const row = Math.floor((y + 2 * b) / 32),
        u = (x + (row % 2) * 32 + 0.99 * a) % 64,
        v = (y + 2 * b) % 32
      const variation = sample(Math.floor((x + (row % 2) * 32 + 0.99 * a) / 64), row)
      const m = grain * (0.58 + 0.59 * variation) * (v < 4 || u < 4 ? 0.61 : v > 29 ? 1.09 : 1)
      if (u < 2.5 || v < 2.7) put(1, 0.39 * grain, 0.81 * grain, 1.29 * grain)
      else put(1, m, m * (0.88 + 0.31 * b), m * (0.85 + 0.37 * b))
      const wave = y + 7 * a + 14 * sample(0.006 * x, 0.015 * y)
      const fibre = sample(x * 0.008, wave * 0.51)
      put(2, grain * (0.68 + 0.53 * fibre) * (fibre < 0.16 ? 0.54 : 1))
      const tx = (x + 1) % 51.2,
        ty = (y + 1) % 64
      const tile =
        grain *
        (tx < 2 || ty < 5 ? 0.27 : ty < 9 ? 1.18 : 0.87 + 0.18 * Math.cos(tx * 0.12)) *
        (0.84 + 0.32 * sample(x / 51, y / 64))
      put(3, tile, tile * (0.92 + 0.24 * a), tile * (0.93 + 0.19 * c))
    }
  const t = (texture = new T.DataTexture(pixels, n * 2, n * 2))
  t.magFilter = T.LinearFilter
  t.minFilter = T.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.anisotropy = 4
  t.needsUpdate = true
  return t
}

class Parts {
  constructor(seed) {
    this.r = rng(seed)
    this.origin = V()
    this.rotation = new T.Quaternion()
    this.pos = []
    this.norm = []
    this.col = []
    this.uv = []
    this.idx = []
  }
  pt(x, y, z) {
    return V(x, y, z).applyQuaternion(this.rotation).add(this.origin)
  }
  at(x, y, z, rx, ry, rz, fn) {
    const origin = this.origin,
      q = this.rotation
    this.origin = this.pt(x, y, z)
    this.rotation = q.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)))
    fn()
    this.origin = origin
    this.rotation = q
  }
  face(c, points, inside, tile = 0, shade = 1, base = 0.87) {
    const a = points[0],
      normal = points[1].clone().sub(a).cross(points[2].clone().sub(a)).normalize()
    const rev = normal.dot(inside.clone().sub(a)) > 0
    if (rev) normal.negate()
    if (!colors.has(c)) colors.set(c, new T.Color(c))
    const color = colors.get(c),
      start = this.pos.length / 3
    const extX = Math.min(0.981, a.distanceTo(points[1]) / [2.6, 3.36, 2.3, 2.73][tile])
    const extY = Math.min(0.981, a.distanceTo(points.at(-1)) / [2.6, 3.36, 1.37, 2.34][tile])
    const u = ((tile % 2) + 0.009 + (0.981 - extX) * this.r()) * 0.5,
      v = ((tile >> 1) + 0.009 + (0.981 - extY) * this.r()) * 0.5
    for (let i = 0; i < points.length; i++) {
      const p = points[i]
      const k = shade * (i < 2 ? base : 1)
      this.pos.push(p.x, p.y, p.z)
      this.norm.push(normal.x, normal.y, normal.z)
      this.col.push(color.r * k, color.g * k, color.b * k)
      this.uv.push(u + (i === 1 || i === 2 ? 0.5 * extX : 0), v + (i > 1 ? 0.5 * extY : 0))
      if (i > 1) this.idx.push(start, start + (rev ? i : i - 1), start + (rev ? i - 1 : i))
    }
  }
  loft(c, rings, tile = 0, bevel = false) {
    const n = rings[0].length
    const centers = rings.map((r) => r.reduce((v, p) => v.add(p), V()).multiplyScalar(1 / n))
    this.face(c, rings[0], centers[1], tile)
    for (let i = 1; i < rings.length; i++) {
      const a = rings[i - 1],
        b = rings[i],
        mid = centers[i - 1].clone().lerp(centers[i], 0.5)
      for (let j = 0; j < n; j++) {
        const k = (j + 1) % n
        this.face(
          c,
          [a[j], a[k], b[k], b[j]],
          mid,
          tile,
          bevel && i === rings.length - 1 ? 1.22 : 1,
          i === 1 ? 0.68 : 0.88,
        )
      }
    }
    this.face(c, rings.at(-1), centers.at(-2), tile)
  }
  box(c, x, y, z, w, h, d, tile = 0, cut = 0) {
    const layer = (dy, e) => {
      const a = w / 2 - e,
        b = d / 2 - e,
        k = Math.min(cut, a * 0.78, b * 0.78)
      return (
        k
          ? [
              [-a + k, -b],
              [a - k, -b],
              [a, -b + k],
              [a, b - k],
              [a - k, b],
              [-a + k, b],
              [-a, b - k],
              [-a, -b + k],
            ]
          : [
              [-a, -b],
              [a, -b],
              [a, b],
              [-a, b],
            ]
      ).map(([u, v]) => this.pt(x + u, y + dy, z + v))
    }
    const e = Math.min(cut, h * 0.44, w * 0.18, d * 0.18)
    this.loft(
      c,
      e ? [layer(-h / 2, 0), layer(h / 2 - e, 0), layer(h / 2, e * 0.58)] : [layer(-h / 2, 0), layer(h / 2, 0)],
      tile,
      !!e,
    )
  }
  beam(c, a, b, w, d, tile = 2) {
    const start = this.pt(...a),
      end = this.pt(...b),
      axis = end.clone().sub(start).normalize()
    const x = (Math.abs(axis.y) > 0.98 ? V(1, 0, 0) : V(0, 1, 0)).cross(axis).normalize(),
      y = axis.clone().cross(x)
    const ring = (center) =>
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([s, t]) =>
        center
          .clone()
          .addScaledVector(x, 0.5 * w * s)
          .addScaledVector(y, 0.5 * d * t),
      )
    this.loft(c, [ring(start), ring(end)], tile)
  }
  tube(c, a, b, r, n = 8) {
    const start = this.pt(...a),
      end = this.pt(...b),
      axis = end.clone().sub(start).normalize()
    const x = (Math.abs(axis.y) > 0.98 ? V(1, 0, 0) : V(0, 1, 0)).cross(axis).normalize(),
      y = axis.clone().cross(x)
    const ring = (center) =>
      Array.from({ length: n }, (_, i) =>
        center
          .clone()
          .addScaledVector(x, r * Math.cos((i * tau) / n))
          .addScaledVector(y, r * Math.sin((i * tau) / n)),
      )
    this.loft(c, [ring(start), ring(end)])
  }
  sand(x, y, z, w = 0.79, h = 0.224, d = 0.52) {
    const lift = this.r() * 0.044 - 0.022
    const ring = (k, t) =>
      [
        [-0.72, -1],
        [0.71, -1],
        [1, -0.53],
        [1, 0.58],
        [0.78, 1],
        [-0.77, 1],
        [-1, 0.57],
        [-1, -0.58],
      ].map(([u, v]) =>
        this.pt(
          x + 0.5 * w * k * u + v * lift,
          y + h * t + u * lift,
          z + 0.5 * d * k * v + (this.r() - 0.5) * 0.031,
        ),
      )
    this.loft([bag, 0xa69d7a, 0xb0a17a, 0x968763][(this.r() * 4) | 0], [
      ring(0.87, -0.5),
      ring(1, -0.04),
      ring(0.81, 0.46),
    ])
  }
  build() {
    if (!this.idx.length) return null
    const g = new T.BufferGeometry()
    for (const [name, data, n] of [
      ['position', this.pos, 3],
      ['normal', this.norm, 3],
      ['color', this.col, 3],
      ['uv', this.uv, 2],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(data, n))
    g.setIndex(this.idx)
    g.computeBoundingSphere()
    return g
  }
}

function crate(b, x, y, z, w = 0.74) {
  b.box(olive, x, y + 0.253, z, w, 0.49, 0.55, 2, 0.037)
  b.box(0x4b5143, x, y + 0.497, z, w + 0.014, 0.071, 0.568, 2)
  for (const s of sides) {
    b.box(metal, x + s * w * 0.336, y + 0.27, z, 0.041, 0.513, 0.591)
    b.box(tin, x + s * w * 0.33, y + 0.411, z + 0.315, 0.093, 0.143, 0.038)
  }
  b.box(amber, x, y + 0.268, z + 0.281, 0.22, 0.062, 0.015)
}
function fractures(b, x, y, z, scale) {
  const m = 7,
    r = b.r
  for (let t = 0; t < 3; t++) {
    const a = (t * tau) / 3 + r() * 0.45
    let p = [x, y, z]
    for (let j = 1; j < m; j++) {
      const k = a + (r() - 0.5) * 0.52
      const next = [x + (Math.cos(k) * j * scale) / 8, y + (Math.sin(k) * j * scale) / 8, z]
      b.beam(black, p, next, 0.022, 0.024, 0)
      p = next
    }
  }
  b.tube(0x4e3c2d, [x, y, z - 0.01], [x, y, z + 0.01], scale * 0.174, 7)
  b.tube(0x231e1a, [x, y, z + 0.008], [x, y, z + 0.014], scale * 0.126, 8)
}

function facade(lower, upper, length, door, stage) {
  const L = length / 2,
    center = door ? 3.1 : 1.9,
    half = door ? 0.875 : 0.825
  const low = door ? 1.1 : 0
  // Positive Z is the outside face. The two centred doors have clear throughways.
  for (const s of sides) {
    const span = L - low
    lower.box(brick, s * (low + span / 2), 0.626, -0.18, span, 1.148, 0.36, 1)
    lower.box(0x726d5d, s * (low + span / 2), 0.189, -0.18, span, 0.268, 0.426)
    lower.box(concrete, s * (low + span / 2), 1.141, -0.18, span, 0.118, 0.419)
    lower.box(olive, s * (low + span / 2), 0.728, -0.37, span, 0.773, 0.032)
    lower.box(timber, s * (low + span / 2), 0.338, -0.39, span, 0.122, 0.069, 2)
    const inner = center - half,
      outer = center + half
    for (const [x, w] of [
      [(inner + low) / 2, inner - low],
      [(L + outer) / 2, L - outer],
    ]) {
      upper.box(plaster, s * x, 1.806, -0.18, w, 1.212, 0.36)
      if (stage && s > 0) fractures(upper, s * x, 1.73, 0.012, w * 0.44)
    }
    upper.box(plaster, s * (low + span / 2), 2.525, -0.18, span, 0.25, 0.36)
    upper.box(0xb8ad98, s * (low + span / 2), 3.154, -0.18, span, 1.012, 0.36)
    // Steel window reveals, open shutters and cast stone drip sills.
    lower.box(concrete, s * center, 1.17, -0.179, 2 * half + 0.36, 0.086, 0.677)
    upper.box(0x626456, s * center, 2.474, -0.178, 2 * half + 0.28, 0.148, 0.488)
    upper.box(tin, s * center, 2.557, 0.058, 2 * half + 0.35, 0.038, 0.197)
    for (const k of sides) {
      const x = s * center + k * (half + 0.045)
      upper.box(0x454f47, x, 1.81, -0.177, 0.095, 1.245, 0.532, 2)
      upper.box(metal, x, 1.81, -0.422, 0.119, 1.282, 0.047)
      for (const y of [1.413, 2.174]) upper.box(tin, x, y, 0.079, 0.136, 0.057, 0.058)
      if (stage === 2 && k * s > 0) continue
      const u = x + k * 0.326
      upper.at(u, 1.803, 0.057, 0, k * 0.042, stage === 2 ? s * 0.12 : 0, () => {
        upper.box(olive, 0, 0, 0, 0.514, 1.204, 0.073, 2)
        for (const j of [-1, 0, 1]) upper.box(0x7b856a, j * 0.167, 0, 0.041, 0.156, 1.18, 0.023, 2)
        for (const j of sides) upper.box(0x454c42, 0, j * 0.424, 0.072, 0.542, 0.073, 0.047, 2)
        upper.beam(0x57624d, [-0.2, -k * 0.395, 0.071], [0.2, k * 0.395, 0.071], 0.042, 0.064)
      })
    }
    lower.box(oak, s * center, 0.878, 0.215, 1.921, 0.089, 0.459, 2)
    for (const k of sides) {
      lower.sand(s * center + k * 0.446, 1.035, 0.194, 0.89, 0.238, 0.461)
      const x = s * center + k * 0.671
      lower.beam(metal, [x, 0.462, 0.022], [x, 0.842, 0.395], 0.072, 0.072, 0)
      lower.box(metal, x, 0.674, 0.029, 0.083, 0.397, 0.045)
    }
    if (door) {
      upper.box(oak, s * 1.176, 1.93, -0.176, 0.148, 1.5, 0.474, 2)
      lower.box(oak, s * 1.176, 0.707, -0.176, 0.148, 0.975, 0.474, 2)
      for (const y of [0.55, 1.066, 2.18]) {
        const b = y < 1.2 ? lower : upper
        b.box(metal, s * 1.174, y, 0.065, 0.161, 0.059, 0.045)
      }
      for (const y of [0.58, 0.91, 1.24, 1.57, 1.9, 2.23, 2.56, 2.89, 3.22]) {
        const b = y < 1.2 ? lower : upper
        b.box(0x8a7963, s * (L - 0.188), y, 0.033, 0.378, 0.304, 0.094, 1)
      }
      lower.box(0x817566, s * 1.331, 0.425, 0.152, 0.248, 0.539, 0.425)
    }
  }
  upper.box(0x736b5e, 0, 3.694, -0.17, length, 0.228, 0.474)
  upper.box(timber, 0, 3.491, -0.396, length, 0.128, 0.122, 2)
  upper.box(0x76705d, 0, 2.862, -0.383, length, 0.061, 0.039, 2)
  if (door) {
    upper.box(concrete, 0, 3.158, -0.18, 2.201, 1.015, 0.36)
    upper.box(oak, 0, 2.752, -0.196, 2.537, 0.202, 0.55, 2)
    upper.box(metal, 0, 2.873, -0.153, 2.706, 0.072, 0.68)
    upper.box(black, 0, 3.199, 0.048, 1.371, 0.399, 0.088)
    upper.box(0x65735d, 0, 3.199, 0.103, 1.274, 0.328, 0.035)
    for (let i = -2; i <= 2; i++)
      upper.at(i * 0.208, 3.199, 0.129, 0, 0, -0.49, () =>
        upper.box(i === 0 ? ivory : amber, 0, 0, 0, 0.106, 0.209, 0.021),
      )
    for (const s of sides) {
      upper.box(metal, s * 1.64, 2.857, 0.082, 0.154, 0.259, 0.212)
      upper.box(0xffd998, s * 1.64, 2.759, 0.211, 0.18, 0.129, 0.104)
      upper.box(black, s * 1.64, 2.858, 0.193, 0.25, 0.076, 0.228)
    }
    lower.box(concrete, 0, 0.113, 0.255, 2.218, 0.212, 0.579)
    lower.box(0x938975, 0, 0.06, 0.73, 2.331, 0.121, 0.419)
    lower.box(0x7a7162, 0, 0.035, 0.994, 2.351, 0.071, 0.129)
  } else if (stage) fractures(upper, 0, 3.13, 0.01, 0.48)
}

function roof(b, stage) {
  const raze = (i, j, s) =>
    (stage === 2 && ((j + i * 2 > 15 && s > 0) || (j < 4 && i > 3 && i < 7))) ||
    (stage > 0 && s < 0 && ((j > 5 && i === 1) || (i === 2 && j === 7))) ||
    (stage > 0 && s > 0 && ((i === 5 && j >= 2 && j <= 4) || (i === 6 && j === 3)))
  for (const s of sides) {
    const edge = s * 5.02
    b.face(brick, [b.pt(edge, 3.735, -4), b.pt(edge, 3.735, 4), b.pt(edge, 5.297, 0)], b.pt(0, 4.5, 0), 1)
    b.face(
      0x74685b,
      [b.pt(s * 4.66, 3.735, -4), b.pt(s * 4.66, 3.735, 4), b.pt(s * 4.66, 5.297, 0)],
      b.pt(s * 4.98, 4.5, 0),
      2,
    )
    for (let j = 0; j < 4; j++) b.box(black, edge + s * 0.028, 4.057 + 0.139 * j, 0, 0.084, 0.07, 0.93 - 0.103 * j)
    for (const x of [-5.225, -3.9, -2.6, -1.3, 0, 1.3, 2.6, 3.9, 5.225]) {
      if (stage === 2 && s === 1 && x > 3) continue
      b.beam(oak, [x, 5.134, 0], [x, 3.54, s * 4.393], 0.139, 0.158)
    }
    for (let i = 0; i < 8; i++) {
      const x = -4.69 + 1.34 * i
      for (let j = 0; j < 8; j++) {
        if (raze(i, j, s)) continue
        const z = (j + 0.5) * 0.548
        const burnt = (stage === 2 && i > 2 && j < 5) || (stage > 0 && s > 0 && i > 3 && i < 7 && j >= 1 && j <= 5)
        const color = burnt ? 0x503e34 : [0xb65d42, 0x9b553e, 0xae6747, 0x955238][(b.r() * 4) | 0]
        b.at(x, 5.297 - z * 0.362, s * z, s * 0.347, 0, 0, () => {
          b.box(color, 0, 0, 0, 1.341, 0.156, 0.585, 3)
          b.box(rust, 0, 0.061, s * 0.264, 1.341, 0.077, 0.048)
        })
      }
    }
    b.box(metal, stage === 2 ? -0.81 : 0, 3.595, 4.377 * s, stage === 2 ? 8.93 : 10.724, 0.128, 0.12)
    for (const k of sides) {
      b.beam(0x835543, [k * 5.34, 5.299, 0], [k * 5.34, 3.68, s * 4.411], 0.105, 0.216)
      b.beam(0x60412d, [k * 4.527, 3.681, 0], [k * 4.527, 3.01, s * 0.681], 0.122, 0.136)
    }
    for (const x of [-4.285, -2.147, 0, 2.147, 4.285]) {
      b.beam(0x6d5138, [x, 3.652, s * 3.55], [x, 5.092, 0], 0.117, 0.119)
    }
  }
  for (const x of [-4.285, -2.147, 0, 2.147, 4.285]) b.box(oak, x, 3.638, 0, 0.178, 0.135, 7.352, 2)
  b.box(oak, 0, 5.139, 0, 10.492, 0.155, 0.145, 2)
  for (let j = 0; j < 16; j++) {
    if (stage === 2 && j > 7 && j < 13) continue
    b.tube(0x9f5c44, [j * 0.673 - 5.38, 5.337, 0], [(j + 1) * 0.673 - 5.39, 5.337, 0], 0.122, 8)
  }
  if (stage !== 2) {
    b.box(brick, -3.091, 5.036, 1.163, 0.726, 0.999, 0.641, 1)
    b.box(concrete, -3.091, 5.495, 1.163, 0.899, 0.121, 0.829)
    b.box(black, -3.091, 5.56, 1.163, 0.539, 0.024, 0.468)
  }
}
function room(lower, upper, stage) {
  lower.box(0x544a3a, 0, 0.055, 0, 10, 0.258, 8)
  for (let i = 0; i < 28; i++) {
    const z = i * 0.26 - 3.51
    for (let j = 0; j < 3; j++) {
      const offset = ((i % 3) - 1) * 0.741
      const l = j === 0 ? -4.65 : (j - 1.5) * 3.1 + offset,
        r = j === 2 ? 4.65 : (j - 0.5) * 3.1 + offset
      lower.box(
        [0x9b8061, 0x9a7a55, 0x8a6a47, 0xa58c68][(lower.r() * 4) | 0],
        (l + r) * 0.5,
        0.199,
        z,
        r - l - 0.008,
        0.062,
        0.253,
        2,
      )
    }
  }
  lower.box(0x63543d, 0, 0.199, 0, 2.181, 0.058, 7.998, 2)
  for (const s of sides) {
    lower.box(0x5b5843, 0, 0.231, s * 3.202, 1.996, 0.013, 0.891)
    for (let i = 0; i < 8; i++) lower.box(0x807051, 0, 0.239, s * (2.821 + i * 0.106), 1.944, 0.006, 0.042)
    upper.box(olive, s * 4.36, 1.68, s * 3.09, 0.562, 1.2, 0.691, 0, 0.021)
    lower.box(olive, s * 4.36, 0.688, s * 3.09, 0.562, 0.921, 0.691)
    upper.box(0x393f34, s * 4.063, 1.662, s * 3.09, 0.064, 1.178, 0.629)
    for (let i = 0; i < 5; i++) upper.box(0x898779, s * 4.013, 2.071 - i * 0.059, s * 3.09, 0.025, 0.031, 0.436)
    upper.box(tin, s * 4.013, 1.355, s * 3.274, 0.051, 0.177, 0.05)
    crate(lower, s * 3.76, 0.228, -s * 3.094, 0.993)
    crate(lower, s * 4.33, 0.228, -s * 3.094, 0.656)
    if (stage < 2) crate(lower, s * 4.039, 0.745, -s * 3.097, 0.741)
    upper.tube(metal, [s * 4.568, 1.071, s * 0.928], [s * 4.568, 3.59, s * 0.928], 0.022)
    upper.box(rust, s * 4.556, 1.648, s * 0.792, 0.164, 0.501, 0.354, 0, 0.019)
    upper.box(amber, s * 4.466, 1.662, s * 0.791, 0.022, 0.137, 0.193)
    upper.box(black, s * 4.439, 1.673, s * 0.791, 0.024, 0.089, 0.036)
    for (const z of [-2.3, 2.3]) {
      upper.tube(black, [s * 2.16, 3.603, z], [s * 2.16, 3.233, z], 0.022)
      upper.box(metal, s * 2.16, 3.217, z, 0.862, 0.112, 0.241)
      upper.box(0xffedaf, s * 2.16, 3.157, z, 0.784, 0.044, 0.137)
    }
  }
  // Fold-out map table and radio against the west wall, clear of both sight lines.
  for (const x of [-4.482, -3.934])
    for (const z of [-0.782, 0.782]) lower.box(oak, x, 0.603, z, 0.092, 0.741, 0.104, 2)
  lower.box(timber, -4.237, 1.014, 0, 0.779, 0.133, 1.743, 2)
  lower.box(0xbbb79f, -4.193, 1.085, -0.179, 0.527, 0.018, 0.773)
  lower.box(0x748566, -4.193, 1.099, -0.179, 0.417, 0.015, 0.646)
  lower.beam(ivory, [-4.347, 1.111, -0.437], [-4.147, 1.111, 0.077], 0.016, 0.017, 0)
  lower.box(olive, -4.284, 1.21, 0.578, 0.42, 0.264, 0.456)
  lower.box(black, -4.071, 1.217, 0.578, 0.019, 0.207, 0.358)
  for (const z of [0.497, 0.611, 0.709]) lower.tube(tin, [-4.06, 1.183, z], [-4.024, 1.183, z], 0.033)
  upper.tube(metal, [-4.417, 1.302, 0.646], [-4.417, 1.87, 0.646], 0.013)
  upper.box(oak, 4.583, 2.135, 0, 0.081, 1.229, 1.613, 2)
  upper.box(0xc3b891, 4.525, 2.135, 0, 0.042, 1.077, 1.445)
  for (const z of [-0.437, 0.24]) upper.box(olive, 4.493, 2.195, z, 0.034, 0.81, 0.38)
  for (const s of sides)
    upper.beam(0xbc4136, [4.468, 2.348, -0.473 * s], [4.467, 1.979, 0.551 * s], 0.019, 0.018, 0)
}

function groundRise(x, z) {
  const smooth = (t) => ((t = Math.min(1, Math.max(0, t))), t * t * (3 - 2 * t))
  return 0.8 * (1 - (1 - smooth((Math.abs(x) - 5.4) / 2.4)) * (1 - smooth((Math.abs(z) - 1.25) / 1.3)))
}
function revetment(lower, upper, stage) {
  // Plank duckboards follow the ramp at either open end of the excavated lane.
  for (let i = 0; i < 48; i++) {
    const x = (i - 23.5) * 0.306,
      h = groundRise(x, 0),
      slope = Math.atan2(groundRise(x + 0.15, 0) - groundRise(x - 0.15, 0), 0.3)
    lower.at(x, h, 0, 0, 0, slope, () => {
      lower.box([timber, 0x806447, 0x907a5c, 0x77614a][(lower.r() * 4) | 0], 0, 0.009, 0, 0.294, 0.082, 2.279, 2)
      for (const s of sides) lower.box(metal, 0, 0.054, s * 0.924, 0.034, 0.014, 0.043)
    })
  }
  for (const s of sides) {
    for (let i = 0; i < 19; i++) {
      const x = (i - 9) * 0.68,
        y = groundRise(x, 0)
      const h = 0.952 + 0.076 * (lower.r() - 0.5)
      const a = x - 0.352,
        b = x + 0.352
      const section = (x) =>
        [
          [1.373, y - 0.12],
          [1.384, h - 0.063],
          [1.753, h + 0.013],
          [2.23, 0.872],
          [2.711, 0.79],
          [2.711, y - 0.13],
        ].map(([d, v]) => lower.pt(x, v, s * d))
      lower.loft(earth, [section(a), section(b)])
    }
    for (let i = -5; i <= 5; i++) {
      const x = i * 1.171
      for (let j = 0; j < 5; j++) {
        const slatY = 0.091 + j * 0.177
        if (slatY + 0.093 < groundRise(x, 0)) continue
        lower.box(
          [timber, oak, 0x917457, 0x796042][(lower.r() * 4) | 0],
          x,
          slatY,
          s * 1.354,
          1.159,
          0.168,
          0.086,
          2,
        )
      }
      lower.box(oak, x - 0.523, 0.479, s * 1.281, 0.121, 0.976, 0.128, 2)
      for (const y of [0.201, 0.714]) lower.box(tin, x - 0.523, y, s * 1.209, 0.046, 0.046, 0.018)
    }
    lower.box(oak, 0, 0.892, s * 1.491, 12.99, 0.131, 0.36, 2)
    for (let j = 0; j < 16; j++) {
      const x = (j - 7.5) * 0.792
      if (stage < 2 || !(j === 2 || j === 3 || j === 12)) lower.sand(x, 1.021, s * 1.655, 0.817, 0.217, 0.614)
      if ([2, 6, 10, 14].includes(j)) {
        if (stage === 2 && j === 2) continue
        upper.box(timber, x, 1.319, s * 1.665, 0.979, 0.072, 0.534, 2)
        for (const side of sides) upper.box(oak, x + side * 0.344, 1.192, s * 1.669, 0.089, 0.262, 0.369, 2)
      } else if (stage === 0 || (stage === 1 && j !== 4 && j !== 15) || (stage === 2 && j % 3 === 0))
        upper.sand(x, 1.228, s * 1.67, 0.809, 0.228, 0.579)
      if (j % 2 === 0 && stage < 2) lower.sand(x + 0.24, 0.947, s * 2.103, 0.788, 0.228, 0.445)
    }
    for (const x of [-4.892, -1.384, 2.117, 5.624]) {
      lower.beam(oak, [x, 0.054, s * 1.193], [x + 0.602, 0.811, s * 1.226], 0.103, 0.087)
      lower.box(metal, x + 0.59, 0.814, s * 1.191, 0.148, 0.159, 0.061)
    }
    // Cable along the wall and small electrical junctions.
    for (let j = 0; j < 12; j++) {
      const a = j * 0.95 - 5.71
      lower.tube(
        black,
        [a, 0.61 + (j % 2) * 0.125, s * 1.188],
        [a + 0.951, 0.61 + ((j + 1) % 2) * 0.125, s * 1.188],
        0.016,
        5,
      )
    }
    lower.box(olive, s * 2.076, 0.657, s * 1.147, 0.272, 0.293, 0.137, 0, 0.018)
    lower.box(amber, s * 2.076, 0.702, s * 1.066, 0.17, 0.053, 0.031)
    if (stage) fractures(lower, -s * 3.228, 0.515, s * 1.173, 0.281)
  }
}

function debris(b, house, ruin, stage) {
  const count = ruin ? (house ? 207 : 99) : stage * (house ? 27 : 15)
  const palette = house ? [rust, brick, black, concrete, oak, 0x725951] : [earth, oak, bag, metal]
  for (let i = 0; i < count; i++) {
    const r = b.r,
      s = r() < 0.5 ? -1 : 1
    const rawX = (r() - 0.5) * (house ? 10.5 : 13),
      z = (house ? 3.641 : 1.737) * s + (r() - 0.5) * (ruin ? 2.11 : 0.806)
    const x = house && !ruin && Math.abs(rawX) < 1.39 ? rawX + (rawX < 0 ? -1.43 : 1.43) : rawX
    const h = house ? (ruin ? 0.035 : Math.abs(z) < 3.64 ? 0.23 : 0) : groundRise(x, z)
    const w = 0.083 + r() * (ruin ? 0.55 : 0.25),
      d = 0.064 + r() * 0.24
    b.at(x, h + d * 0.32, z, r() * 0.26, r() * 6, r() * 0.31, () => {
      b.box(palette[(r() * palette.length) | 0], 0, 0, 0, w, d * 0.71, d, house && i % 5 === 0 ? 1 : 0)
    })
  }
  if (!ruin) return
  if (!house) {
    for (let i = 0; i < 32; i++) {
      const x = b.r() * 11.72 - 5.86,
        z = (b.r() - 0.5) * 2.543
      b.at(x, groundRise(x, z) + 0.038, z, b.r() * 0.105, b.r() * tau, b.r() * 0.071, () => {
        b.box(i % 2 ? 0x624835 : 0x3f3127, 0, 0, 0, 0.46 + b.r() * 1.124, 0.082, 0.162, 2)
      })
    }
  } else {
    b.box(0x51463c, 0, 0.012, 0, 10, 0.057, 8)
    for (const s of sides) {
      for (let i = 0; i < 12; i++) {
        const x = i * 0.819 - 4.513
        if (Math.abs(x) < 1.1) continue
        b.box(i % 2 ? rust : 0x87705d, x, 0.112, s * 3.775, 0.804, 0.211 + b.r() * 0.459, 0.468, 1)
      }
      for (let i = 0; i < 8; i++)
        b.box(0x746053, s * 4.729, 0.131, i - 0.3 - 3.218, 0.419, 0.173 + b.r() * 0.438, 0.997, 1)
    }
    for (let i = 0; i < 34; i++) {
      const x = b.r() * 8.2 - 4.1,
        z = b.r() * 6 - 3
      b.at(x, 0.087 + b.r() * 0.032, z, b.r() * 0.058, b.r() * tau, b.r() * 0.11, () => {
        b.box(
          i % 4 === 0 ? 0x6e4437 : i % 2 ? oak : black,
          0,
          0,
          0,
          0.436 + b.r() * 2.58,
          0.118,
          i % 4 === 0 ? 1.05 : 0.168,
          i % 4 === 0 ? 3 : 2,
        )
      })
    }
  }
}

function generate(kind, stage) {
  const house = kind === 'house',
    key = kind + stage
  if (profiles.has(key)) return profiles.get(key)
  const low = new Parts(3427),
    high = new Parts(9189)
  if (stage === 3) debris(low, house, true, stage)
  else {
    if (house) {
      room(low, high, stage)
      for (const [x, z, yaw] of [
        [0, 4, 0],
        [0, -4, Math.PI],
        [5, 0, Math.PI * 0.5],
        [-5, 0, -Math.PI * 0.5],
      ]) {
        low.at(x, 0, z, 0, yaw, 0, () =>
          high.at(x, 0, z, 0, yaw, 0, () => facade(low, high, x ? 7.28 : 10, !x, stage)),
        )
      }
      roof(high, stage)
    } else revetment(low, high, stage)
    if (stage) debris(low, house, false, stage)
  }
  const meshes = [low.build(), high.build()]
  profiles.set(key, meshes)
  return meshes
}

export function makeCover(c) {
  const root = new T.Group(),
    mat = new T.MeshStandardMaterial({ map: atlas(), vertexColors: true, roughness: 0.86, metalness: 0.065 })
  root.name = 'cover-' + c.kind + '-' + c.id
  const stages = [0, 1, 2, 3].map((stage) =>
    generate(c.kind, stage).map((geometry, index) => {
      if (!geometry) return null
      const mesh = new T.Mesh(geometry, mat)
      mesh.name = (index ? 'superstructure' : 'floor') + '-' + stage
      mesh.castShadow = mesh.receiveShadow = true
      root.add(mesh)
      return mesh
    }),
  )
  const supplies = c.kind === 'house' && hasKit() ? cargoPile() : null
  if (supplies) {
    supplies.position.set(3.36, 0, 4.61)
    supplies.rotation.y = Math.PI
    root.add(supplies)
  }
  function update(state, cutaway = false) {
    const damage = coverStage(state)
    if (supplies) supplies.visible = damage < 2
    root.position.set(state.x, state.y, state.z)
    stages.forEach(([low, high], i) => {
      low.visible = damage === i
      if (high) high.visible = damage === i && (!cutaway || state.kind === 'trench')
    })
  }
  update(c)
  return {
    root,
    update,
    dispose() {
      root.removeFromParent()
      supplies?.geometry.dispose()
      supplies?.material.dispose()
      mat.dispose()
    },
  }
}
