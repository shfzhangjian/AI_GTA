import { hasKit, appendKit } from './fieldkit.js'
import * as T from 'three'

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
const Q = () => new T.Quaternion(),
  tau = Math.PI * 2,
  signs = [-1, 1]
const black = 0x121719,
  rubber = 0x232427,
  steel = 0x42484b,
  edge = 0x787e78,
  glass = 0x234350,
  lens = 0x70989e
const amber = 0xe59e32,
  ivory = 0xcec8ae,
  leather = 0x493f34,
  khaki = 0x94846a
const teams = [
  { cloth: 0xa7a27c, vest: 0x777756, dark: 0x535840, web: 0x958765, patch: 0xffb61a, glove: 0x817353 },
  { cloth: 0x858e8c, vest: 0x525d65, dark: 0x3e484b, web: 0x686d68, patch: 0xff392c, glove: 0x525858 },
]
const colors = new Map(),
  cache = new Map()
let finish
const clamp = (x, l, h) => Math.min(h, Math.max(l, x))

function material() {
  if (finish) return finish
  let seed = 64321
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const n = 512,
    data = new Uint8Array(n * n * 4),
    grid = Float32Array.from({ length: 128 * 128 }, rand)
  function noise(x, y, s) {
    const i = x * s,
      j = y * s,
      a = i | 0,
      b = j | 0,
      d = i - a,
      e = j - b
    const p = 128 * b,
      q = 128 * ((b + 1) % s),
      k = (a + 1) % s
    return (grid[p + a] * (1 - d) + grid[p + k] * d) * (1 - e) + (grid[q + a] * (1 - d) + grid[q + k] * d) * e
  }
  for (let i = 0; i < n * n; i++) {
    const x = i % n,
      y = (i / n) | 0,
      u = x / n,
      v = y / n
    const f = noise(u, v, 8) * 0.54 + noise(u, v, 16) * 0.24 + noise(u, v, 32) * 0.15 + noise(u, v, 64) * 0.07
    const c = f < 0.327 ? 0.29 : f < 0.443 ? 0.47 : f > 0.639 ? 0.92 : 0.74
    const weave = (rand() - 0.5) * 0.13 + ((x + y) % 3 === 0 ? 0.028 : -0.017)
    const chip = noise(u, v, 64)
    const value = Math.min(1, (x < n / 2 ? c * (0.8 + chip * 0.37) : 0.81 + chip * 0.18) + weave * 1.55)
    data.set([255 * value, 255 * value, 255 * (value - 0.019), 255], i * 4)
  }
  const map = new T.DataTexture(data, n, n)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 4
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  finish = new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.73, metalness: 0.13 })
  finish.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <roughnessmap_fragment>',
        `
    #include <roughnessmap_fragment>
    float coated=1.-smoothstep(.028,.105,diffuseColor.g);
    roughnessFactor=mix(.87,.42,coated);
    roughnessFactor=mix(roughnessFactor,.155,smoothstep(.011,.09,diffuseColor.b-diffuseColor.r));`,
      )
      .replace(
        '#include <metalnessmap_fragment>',
        `
    #include <metalnessmap_fragment>
    metalnessFactor=mix(.022,.47,coated);`,
      )
  }
  return finish
}

// Vertices of a body segment live in its joint's local coordinates. Each rigid item
// stays on a single bone, so clothing, kit and hardware share one indexed mesh.
class Builder {
  constructor(p) {
    this.p = p
    this.pos = []
    this.norm = []
    this.col = []
    this.uv = []
    this.idx = []
    this.joints = []
    this.bone = 0
    this.origin = V()
    this.rot = Q()
  }
  at(x, y, z, rx, ry, rz, fn) {
    const old = this.origin,
      q = this.rot
    this.origin = this.point(x, y, z)
    this.rot = q.clone().multiply(Q().setFromEuler(new T.Euler(rx, ry, rz)))
    fn()
    this.rot = q
    this.origin = old
  }
  point(x, y, z) {
    return V(x, y, z).applyQuaternion(this.rot).add(this.origin)
  }
  face(c, arr, inside, shade = 1, ao = 1) {
    const a = arr[0],
      normal = arr[1].clone().sub(a).cross(arr[2].clone().sub(a)).normalize()
    const rev = inside.clone().sub(a).dot(normal) > 0
    if (rev) normal.negate()
    const start = this.pos.length / 3
    if (!colors.has(c)) colors.set(c, new T.Color(c))
    const rgb = colors.get(c),
      side = Math.abs(normal.x) > 0.66,
      top = Math.abs(normal.y) > 0.68
    for (let i = 0; i < arr.length; i++) {
      const { x, y, z } = arr[i],
        light = shade * (i < 2 ? ao : 1) * (0.96 + normal.y * 0.04)
      this.pos.push(x, y, z)
      this.norm.push(normal.x, normal.y, normal.z)
      this.col.push(rgb.r * light, rgb.g * light, rgb.b * light)
      const u = (side ? z : x) * 1.59 + 0.563
      this.uv.push((c === this.p.cloth ? 0.005 : 0.505) + (u - Math.floor(u)) * 0.49, 0.312 + (top ? z : y) * 1.63)
      this.joints.push(this.bone, 0, 0, 0)
      if (i > 1) this.idx.push(start, start + i - (rev ? 0 : 1), start + i - (rev ? 1 : 0))
    }
  }
  loft(c, rings, bevel = false, soft = false) {
    const n = rings[0].length
    const centers = rings.map((r) => r.reduce((v, p) => v.add(p), V()).multiplyScalar(1 / n))
    this.face(c, rings[0], centers[1])
    for (let i = 1; i < rings.length; i++) {
      const a = rings[i - 1],
        b = rings[i],
        mid = centers[i].clone().lerp(centers[i - 1], 0.5)
      for (let j = 0; j < n; j++) {
        const k = (j + 1) % n,
          pts = [a[j], a[k], b[k], b[j]]
        const start = this.norm.length
        this.face(c, pts, mid, bevel && i === rings.length - 1 ? 1.3 : 1, i === 1 ? 0.75 : 0.94)
        if (soft)
          for (let h = 0; h < 4; h++) {
            const idx = start + 3 * h
            const normal = V().fromArray(this.norm, idx)
            normal
              .lerp(
                pts[h]
                  .clone()
                  .sub(centers[h < 2 ? i - 1 : i])
                  .normalize(),
                0.59,
              )
              .normalize()
              .toArray(this.norm, idx)
          }
      }
    }
    this.face(c, rings.at(-1), centers.at(-2))
  }
  // Ring format [height, half width, half depth, x offset, z offset].
  cloth(c, sections, n = 10) {
    const rings = sections.map(([y, w, d, x = 0, z = 0]) =>
      Array.from({ length: n }, (_, i) => {
        const a = (tau * (i + 0.5)) / n
        return this.point(x + w * Math.cos(a), y, z + d * Math.sin(a))
      }),
    )
    this.loft(c, rings, false, true)
  }
  box(c, x, y, z, w, h, d, e = 0) {
    const ring = (dy, k) => {
      const a = w / 2 - k,
        b = d / 2 - k,
        r = e * 0.76
      return (
        e
          ? [
              [-a + r, -b],
              [a - r, -b],
              [a, -b + r],
              [a, b - r],
              [a - r, b],
              [-a + r, b],
              [-a, b - r],
              [-a, -b + r],
            ]
          : [
              [-a, -b],
              [a, -b],
              [a, b],
              [-a, b],
            ]
      ).map(([u, v]) => this.point(u + x, y + dy, z + v))
    }
    e = Math.min(e, w * 0.38, h * 0.48, d * 0.38)
    this.loft(
      c,
      e ? [ring(-h / 2, 0), ring(h / 2 - e, 0), ring(h / 2, e * 0.44)] : [ring(-h / 2, 0), ring(h / 2, 0)],
      !!e,
    )
  }
  rod(c, a, b, r, s = r, n = 8) {
    const p = this.point(...a),
      q = this.point(...b),
      axis = q.clone().sub(p).normalize()
    const u = (Math.abs(axis.y) > 0.94 ? V(1, 0, 0) : V(0, 1, 0)).cross(axis).normalize(),
      v = axis.clone().cross(u)
    const ring = (center, r) =>
      Array.from({ length: n }, (_, i) =>
        center
          .clone()
          .addScaledVector(u, Math.cos((tau * i) / n) * r)
          .addScaledVector(v, Math.sin((tau * i) / n) * r),
      )
    this.loft(c, [ring(p, r), ring(q, s)], false, n > 9)
  }
  z(c, x, y, z, r, d, n = 12) {
    this.rod(c, [x, y, z - d / 2], [x, y, z + d / 2], r, r, n)
  }
  tube(c, x, y, z, r, d, bore, n = 28) {
    const ring = (rad, t) =>
      Array.from({ length: n }, (_, i) =>
        this.point(x + Math.cos((i * tau) / n) * rad, y + Math.sin((i * tau) / n) * rad, z + t),
      )
    const a = ring(r, -d / 2),
      b = ring(r, d / 2),
      m = ring(bore, -d / 2),
      q = ring(bore, d / 2)
    const center = this.point(x, y, z)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      this.face(c, [a[i], a[j], b[j], b[i]], center)
      this.face(rubber, [m[i], m[j], q[j], q[i]], a[i])
      this.face(c, [m[i], m[j], a[j], a[i]], center)
      this.face(c, [b[i], b[j], q[j], q[i]], center)
    }
  }
  finish(skin) {
    const g = new T.BufferGeometry()
    for (const [name, arr, size] of [
      ['position', this.pos, 3],
      ['normal', this.norm, 3],
      ['color', this.col, 3],
      ['uv', this.uv, 2],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(arr, size))
    g.setIndex(this.idx)
    if (skin) {
      const weight = new Float32Array(this.joints.length)
      for (let i = 0; i < weight.length; i += 4) weight[i] = 1
      g.setAttribute('skinIndex', new T.Uint16BufferAttribute(this.joints, 4))
      g.setAttribute('skinWeight', new T.BufferAttribute(weight, 4))
    }
    return g
  }
}

const weaponSpecs = {
  rifle: { length: 0.667, axis: 0.068, sight: 0.176, x: 0, hold: -0.247 },
  engineer: { length: 0.523, axis: 0.068, sight: 0.174, x: 0, hold: -0.201 },
  at: { length: 0.721, axis: 0.148, sight: 0.18, x: -0.163, hold: -0.219 },
}
function optic(b, spec, fp) {
  const x = spec.x,
    y = spec.sight,
    z = 0.051
  b.box(black, x, y - 0.053, z, 0.054, 0.042, 0.122, 0.004)
  b.box(steel, x, y - 0.072, z, 0.073, 0.015, 0.164)
  if (!fp) {
    b.z(rubber, x, y, z, 0.039, 0.129)
    b.z(glass, x, y, z + 0.066, 0.03, 0.007)
    return
  }
  b.tube(rubber, x, y, z, 0.044, 0.149, 0.037)
  for (const k of [-1, 1]) {
    b.tube(steel, x, y, z + k * 0.067, 0.047, 0.023, 0.037)
    b.tube(black, x, y, z + k * 0.081, 0.046, 0.01, 0.037)
    b.tube(edge, x, y, z + k * 0.086, 0.039, 0.002, 0.037)
    for (let j = 0; j < 12; j++)
      b.at(x, y, z + k * 0.067, 0, 0, (j * tau) / 12, () => b.box(rubber, 0, 0.047, 0, 0.006, 0.003, 0.019))
  }
  b.rod(steel, [x, y + 0.034, z], [x, y + 0.061, z], 0.019, 0.018, 16)
  b.rod(black, [x, y + 0.059, z], [x, y + 0.067, z], 0.021, 0.021, 16)
  b.rod(steel, [x + 0.037, y, z], [x + 0.064, y, z], 0.016, 0.016, 12)
  b.rod(black, [x + 0.061, y, z], [x + 0.076, y, z], 0.021, 0.021, 14)
  for (const side of signs) b.z(edge, x + side * 0.033, y - 0.019, z + 0.089, 0.0027, 0.003, 6)
  for (let j = 0; j < 6; j++)
    b.box(j === 2 ? amber : edge, x - 0.013 + j * 0.005, y + 0.053, z + 0.019, 0.0013, 0.006, 0.002)
  for (let j = 0; j < 15; j++)
    b.at(x, y, z + 0.089, 0, 0, (j * tau) / 15, () => {
      b.box(j === 0 ? amber : edge, 0, 0.043, 0, 0.0011, 0.003, 0.001)
    })
}
function weapon(b, kind, fp) {
  const spec = weaponSpecs[kind],
    p = b.p
  if (kind === 'at') {
    b.z(p.dark, 0, 0.148, -0.033, 0.071, 1.297, fp ? 32 : 12)
    for (const z of [-0.645, -0.524, -0.179, 0.036, 0.364, 0.586]) {
      b.z(rubber, 0, 0.148, z, 0.079, 0.049, fp ? 28 : 12)
      b.z(steel, 0, 0.148, z - 0.013, 0.081, 0.012, fp ? 28 : 12)
    }
    b.z(black, 0, 0.148, -0.689, 0.088, 0.064, 16)
    b.z(steel, 0, 0.148, 0.631, 0.087, 0.096, 16)
    b.z(black, 0, 0.148, 0.683, 0.071, 0.011)
    b.z(cautionColor(p), 0, 0.148, -0.43, 0.072, 0.046, 20)
    b.box(steel, 0, 0.063, -0.015, 0.083, 0.074, 0.143, 0.008)
    b.box(black, 0, 0.031, 0.296, 0.101, 0.092, 0.223, 0.014)
    b.box(steel, -0.088, 0.105, 0.054, 0.194, 0.036, 0.131, 0.007)
    b.box(p.vest, 0, 0.039, spec.hold, 0.062, 0.113, 0.069, 0.011)
    if (fp) {
      b.box(rubber, 0, 0.218, -0.261, 0.046, 0.019, 0.287)
      b.box(steel, 0, 0.231, -0.223, 0.027, 0.016, 0.164)
      for (let i = 0; i < 8; i++) b.box(p.web, 0, 0.239, -0.15 - i * 0.023, 0.024, 0.005, 0.008)
      for (const z of [-0.11, 0.174]) {
        b.box(p.vest, -0.067, 0.173, z, 0.039, 0.067, 0.056, 0.007)
        b.rod(edge, [-0.088, 0.174, z], [-0.092, 0.174, z], 0.008)
      }
      b.box(khaki, -0.065, 0.184, -0.324, 0.01, 0.039, 0.119)
      for (let j = 0; j < 4; j++) b.box(black, -0.071, 0.19, -0.36 + j * 0.017, 0.002, 0.022, 0.006)
    }
  } else {
    const carbine = kind === 'engineer',
      m = carbine ? p.web : p.dark
    b.box(black, 0, 0.049, 0.195, 0.046, 0.05, 0.234, 0.008)
    b.box(m, 0, 0.034, 0.269, 0.063, 0.102, 0.159, 0.011)
    b.box(rubber, 0, 0.027, 0.351, 0.064, 0.134, 0.026, 0.008)
    b.box(steel, 0, 0.038, -0.037, 0.056, 0.082, 0.244, 0.006)
    b.box(m, 0, 0.078, -0.066, 0.064, 0.052, 0.326, 0.008)
    b.box(black, 0, 0.108, -0.093, 0.051, 0.016, 0.372)
    const h = carbine ? 0.207 : 0.316
    b.box(m, 0, 0.063, -0.166 - h / 2, 0.063, 0.076, h, 0.011)
    b.z(black, 0, 0.068, -spec.length + 0.107, 0.015, 0.209, 12)
    b.z(steel, 0, 0.068, -spec.length + 0.046, carbine ? 0.024 : 0.021, 0.096, 12)
    b.z(black, 0, 0.068, -spec.length, 0.011, 0.005)
    b.box(steel, 0, 0.098, -0.12 - h, 0.022, 0.036, 0.037)
    for (const side of signs) {
      b.box(black, side * 0.032, 0.062, -0.172 - h / 2, 0.01, 0.027, h * 0.82)
      for (let j = 0; j < (fp ? 11 : 5); j++) {
        const z = -0.176 - (h * (j + 0.5)) / (fp ? 11 : 5)
        b.box(steel, side * 0.037, 0.061, z, 0.006, 0.023, 0.012)
      }
    }
    b.at(0, -0.063, -0.101, 0.158, 0, 0, () => {
      b.box(black, 0, 0, 0, 0.046, 0.171, 0.069, 0.007)
      b.box(m, 0, -0.071, 0, 0.05, 0.033, 0.074)
      if (fp) for (let i = -1; i <= 1; i++) b.box(steel, 0.024, 0, i * 0.017, 0.006, 0.092, 0.008)
    })
    b.box(steel, 0, 0.017, spec.hold, 0.039, 0.107, 0.051, 0.005)
    if (fp) {
      for (let j = 0; j < 30; j++) b.box(black, 0, 0.108, -0.428 + j * 0.017, 0.054, 0.017, 0.011)
      b.box(rubber, 0.045, 0.053, -0.35, 0.044, 0.045, 0.14, 0.009)
      b.z(steel, 0.047, 0.056, -0.418, 0.024, 0.052, 16)
      b.box(black, -0.035, 0.04, -0.034, 0.011, 0.037, 0.149)
      b.box(edge, -0.042, 0.041, -0.06, 0.004, 0.022, 0.046)
      b.box(steel, -0.046, 0.041, -0.058, 0.004, 0.015, 0.033)
      for (const side of signs) {
        b.box(black, side * 0.036, 0.059, 0.05, 0.026, 0.021, 0.088, 0.003)
        for (const z of [-0.145, -0.081, 0.079])
          b.rod(edge, [side * 0.031, 0.081, z], [side * 0.037, 0.081, z], 0.004)
      }
      b.box(black, 0, 0.078, 0.146, 0.052, 0.024, 0.091)
      b.box(steel, 0, 0.095, 0.158, 0.06, 0.01, 0.019)
      b.box(khaki, 0, 0.09, -0.289, 0.051, 0.022, 0.087)
      b.box(rubber, 0, 0.101, -0.288, 0.041, 0.004, 0.057)
    }
  }
  b.box(black, 0, -0.022, 0, 0.035, 0.114, 0.05, 0.007)
  optic(b, spec, fp)
}
function cautionColor(p) {
  return p.patch === 0xffb61a ? amber : p.patch
}
function gloves(b, kind, fp) {
  const p = b.p,
    spec = weaponSpecs[kind],
    hold = spec.hold
  for (const side of signs) {
    const left = side < 0,
      x = side * 0.029,
      y = left ? 0.002 : -0.016,
      z = left ? hold : 0
    b.box(p.glove, x, y, z, 0.061, 0.086, 0.089, 0.014)
    b.box(rubber, x + side * 0.019, y, z + 0.027, 0.039, 0.071, 0.056, 0.009)
    b.box(p.dark, x + side * 0.034, y, z - 0.009, 0.016, 0.057, 0.049, 0.006)
    b.box(p.glove, side * 0.009, y + 0.029, z + 0.012, 0.062, 0.029, 0.047, 0.008)
    for (let j = 0; j < 4; j++) {
      const h = y + 0.028 - j * 0.018
      b.rod(
        j === 0 ? p.dark : p.glove,
        [side * 0.028, h, z - 0.032],
        [-side * 0.022, h, z - 0.027],
        0.012,
        0.011,
        6,
      )
      if (fp) {
        b.box(rubber, x + side * 0.025, h, z - 0.026, 0.016, 0.014, 0.024, 0.004)
        b.box(p.web, x + side * 0.034, h, z - 0.031, 0.009, 0.011, 0.013)
      }
    }
    if (fp) {
      const a = [side * 0.032, y - 0.016, z + 0.024],
        elbow = left ? [-0.305, -0.261, 0.209] : [0.144, -0.285, 0.268]
      b.rod(p.glove, a, elbow, 0.049, 0.064, 14)
      const point = (t) => a.map((v, i) => v + (elbow[i] - v) * t)
      b.rod(rubber, point(0.09), point(0.225), 0.057, 0.059, 14)
      const axis = V(...elbow)
        .sub(V(...a))
        .normalize()
      const across = V(0, 1, 0).cross(axis).normalize(),
        up = axis.clone().cross(across)
      const sleeve = []
      for (let j = 0; j <= 46; j++) {
        const t = 0.2 + (0.8 * j) / 46,
          mid = V(...point(t)),
          ring = []
        for (let k = 0; k < 26; k++) {
          const q = (tau * k) / 26,
            fold = Math.sin(43 * t + Math.sin(q * 2 + t * 8) * 1.8)
          const radius =
            0.068 + 0.027 * t + 0.007 * fold + 0.0035 * Math.cos(7 * q + 9 * t) + 0.002 * Math.sin(62 * t - q)
          ring.push(
            mid
              .clone()
              .addScaledVector(across, Math.cos(q) * radius)
              .addScaledVector(up, Math.sin(q) * radius),
          )
        }
        sleeve.push(ring)
      }
      b.loft(p.cloth, sleeve, false, true)
      for (const r of [0.138, 0.181]) b.rod(p.web, point(r), point(r + 0.008), 0.06, 0.06, 22)
      b.rod(p.dark, point(0.19), point(0.235), 0.075, 0.087, 14)
      if (left) {
        b.box(p.glove, -0.046, y + 0.039, z + 0.008, 0.059, 0.076, 0.104, 0.015)
        b.box(p.dark, -0.071, y + 0.053, z + 0.01, 0.019, 0.048, 0.072, 0.007)
        for (let i = 0; i < 4; i++) {
          b.box(p.dark, -0.042, y + 0.068, z - 0.033 + i * 0.024, 0.055, 0.034, 0.022, 0.007)
          b.box(p.web, -0.052, y + 0.085, z - 0.033 + i * 0.024, 0.024, 0.009, 0.019, 0.004)
        }
        b.rod(p.glove, [-0.061, y + 0.018, z + 0.04], [-0.047, y + 0.079, z + 0.066], 0.019, 0.013)
        b.box(p.dark, -0.073, y - 0.007, z + 0.109, 0.078, 0.038, 0.066, 0.009)
        b.box(black, -0.073, y + 0.014, z + 0.109, 0.065, 0.011, 0.049)
        b.box(glass, -0.073, y + 0.021, z + 0.109, 0.056, 0.004, 0.037)
        for (let i = 0; i < 7; i++)
          b.box(
            i === 3 ? amber : lens,
            -0.093 + i * 0.0067,
            y + 0.024,
            z + 0.104,
            0.002,
            0.002,
            i === 3 ? 0.013 : 0.005,
          )
        for (const i of [-1, 1])
          b.rod(
            steel,
            [-0.105, y + 0.007, z + 0.109 + i * 0.018],
            [-0.11, y + 0.007, z + 0.109 + i * 0.018],
            0.005,
          )
        for (let i = 0; i < 4; i++) {
          const k = z - 0.033 + i * 0.024
          b.rod(p.glove, [-0.069, 0.052, k], [-0.055, 0.077, k - 0.003], 0.013, 0.012, 12)
          b.rod(p.dark, [-0.055, 0.077, k - 0.003], [-0.028, 0.082, k - 0.003], 0.012, 0.011, 12)
          b.rod(khaki, [-0.06, 0.077, k - 0.004], [-0.047, 0.084, k - 0.004], 0.005, 0.003, 9)
        }
      }
    }
  }
}

function torso(b, kind) {
  const p = b.p
  b.bone = 0
  b.cloth(p.cloth, [
    [-0.091, 0.127, 0.102],
    [-0.018, 0.177, 0.141],
    [0.096, 0.165, 0.13],
  ])
  b.cloth(p.dark, [
    [0.018, 0.177, 0.145],
    [0.084, 0.182, 0.146],
  ])
  b.box(steel, 0, 0.056, -0.142, 0.083, 0.048, 0.012)
  for (const s of signs) {
    b.box(p.web, s * 0.16, 0.006, 0.012, 0.068, 0.122, 0.104, 0.016)
    b.box(p.dark, s * 0.168, 0.037, 0.012, 0.073, 0.041, 0.113)
  }
  b.bone = 1
  b.cloth(
    p.cloth,
    [
      [0.034, 0.15, 0.124],
      [0.216, 0.169, 0.123],
      [0.374, 0.199, 0.138],
      [0.505, 0.235, 0.127],
      [0.557, 0.16, 0.094],
    ],
    12,
  )
  b.cloth(
    p.vest,
    [
      [0.116, 0.175, 0.152],
      [0.308, 0.203, 0.164],
      [0.458, 0.212, 0.161],
      [0.527, 0.17, 0.141],
    ],
    12,
  )
  b.box(p.dark, 0, 0.326, -0.127, 0.308, 0.362, 0.084, 0.019)
  b.box(p.vest, 0, 0.353, -0.153, 0.285, 0.299, 0.061, 0.013)
  b.box(p.web, 0, 0.432, -0.193, 0.162, 0.054, 0.015)
  b.box(black, 0, 0.431, -0.203, 0.128, 0.037, 0.007)
  for (let j = 0; j < 3; j++) b.box(p.patch, -0.037 + j * 0.037, 0.431, -0.208, 0.025, 0.022, 0.005)
  for (let j = -1; j <= 1; j++) {
    const x = j * 0.094
    b.box(p.web, x, 0.248, -0.186, 0.086, 0.174, 0.079, 0.008)
    b.box(p.dark, x, 0.327, -0.184, 0.072, 0.057, 0.061, 0.006)
    b.box(p.vest, x, 0.275, -0.221, 0.081, 0.058, 0.018, 0.006)
    b.box(p.dark, x, 0.234, -0.234, 0.026, 0.072, 0.009)
  }
  for (const s of signs) {
    b.box(p.web, s * 0.135, 0.501, -0.047, 0.067, 0.097, 0.216, 0.013)
    b.box(p.dark, s * 0.133, 0.481, -0.145, 0.07, 0.083, 0.035, 0.008)
    b.box(steel, s * 0.133, 0.481, -0.169, 0.039, 0.031, 0.013)
    b.box(p.vest, s * 0.173, 0.185, 0.028, 0.069, 0.135, 0.144, 0.014)
    b.box(p.dark, s * 0.181, 0.213, 0.03, 0.068, 0.049, 0.144)
    b.box(p.dark, s * 0.123, 0.319, 0.18, 0.042, 0.423, 0.082, 0.008)
  }
  b.cloth(rubber, [
    [0.499, 0.103, 0.091],
    [0.603, 0.082, 0.078],
  ])
  // Assault pack and a coiled field-radio cable.
  const engineer = kind === 'engineer'
  b.box(p.dark, 0, 0.323, 0.18, 0.319, 0.403, 0.142, 0.026)
  b.box(p.vest, 0, 0.309, 0.228, engineer ? 0.324 : 0.296, 0.361, engineer ? 0.221 : 0.141, 0.023)
  const z = engineer ? 0.341 : 0.302
  b.box(p.web, 0, 0.312, z, 0.231, 0.204, 0.044, 0.013)
  b.box(p.dark, 0, 0.383, z + 0.025, 0.243, 0.077, 0.024, 0.007)
  for (const s of signs) b.box(p.dark, s * 0.083, 0.305, z + 0.041, 0.029, 0.324, 0.019)
  b.box(p.patch, 0, 0.343, z + 0.046, 0.104, 0.033, 0.01)
  b.box(steel, -0.146, 0.475, 0.17, 0.066, 0.167, 0.069, 0.009)
  b.rod(black, [-0.151, 0.53, 0.179], [-0.169, 0.807, 0.211], 0.007, 0.004, 5)
  if (engineer) {
    b.box(khaki, 0.156, 0.275, 0.231, 0.089, 0.348, 0.11, 0.01)
    b.box(amber, 0.159, 0.326, 0.294, 0.078, 0.04, 0.024)
    b.box(p.patch, 0, 0.246, 0.389, 0.034, 0.114, 0.015)
    b.box(p.patch, 0, 0.25, 0.389, 0.124, 0.034, 0.015)
    for (const x of [-0.125, -0.061, 0.016, 0.092])
      b.rod(steel, [x, 0.454, 0.233], [x + 0.018, 0.569, 0.262], 0.013)
  } else if (kind === 'at') {
    for (const x of [-0.071, 0.071]) {
      b.rod(p.dark, [x, 0.041, 0.31], [x - 0.031, 0.607, 0.375], 0.064, 0.065, 10)
      b.rod(steel, [x - 0.026, 0.544, 0.369], [x - 0.031, 0.616, 0.375], 0.068, 0.068, 10)
      b.rod(p.patch, [x - 0.021, 0.454, 0.361], [x - 0.024, 0.493, 0.366], 0.066, 0.066, 10)
    }
  }
}
function helmet(b) {
  b.bone = 2
  const p = b.p
  b.cloth(
    rubber,
    [
      [0.002, 0.069, 0.073],
      [0.047, 0.093, 0.114, 0, -0.009],
      [0.153, 0.108, 0.12],
      [0.23, 0.088, 0.106],
    ],
    12,
  )
  b.cloth(
    p.dark,
    [
      [0.022, 0.071, 0.084, 0, -0.021],
      [0.046, 0.089, 0.112, 0, -0.018],
      [0.102, 0.097, 0.118, 0, -0.016],
    ],
    12,
  )
  b.box(black, 0, 0.118, -0.103, 0.205, 0.073, 0.071, 0.015)
  for (const s of signs) {
    b.at(s * 0.053, 0.119, -0.136, 0, -s * 0.219, 0, () => {
      b.box(glass, 0, 0, 0, 0.097, 0.056, 0.034, 0.009)
      b.box(lens, 0, 0.012, -0.018, 0.073, 0.009, 0.004)
    })
    b.box(p.dark, s * 0.114, 0.092, -0.004, 0.043, 0.119, 0.081, 0.014)
    b.box(p.web, s * 0.136, 0.091, -0.001, 0.022, 0.079, 0.056, 0.009)
    b.rod(black, [s * 0.111, 0.104, 0.004], [s * 0.089, 0.192, 0.018], 0.011)
  }
  b.rod(steel, [-0.13, 0.063, -0.041], [-0.052, 0.034, -0.139], 0.006)
  b.box(black, -0.044, 0.032, -0.14, 0.039, 0.025, 0.028, 0.006)
  b.cloth(
    p.dark,
    [
      [0.127, 0.137, 0.147],
      [0.169, 0.142, 0.16],
    ],
    14,
  )
  b.cloth(
    p.cloth,
    [
      [0.147, 0.14, 0.16],
      [0.203, 0.134, 0.148],
      [0.239, 0.112, 0.131],
      [0.265, 0.064, 0.069],
    ],
    14,
  )
  b.box(p.dark, 0, 0.191, -0.146, 0.072, 0.078, 0.047, 0.008)
  b.box(steel, 0, 0.199, -0.168, 0.053, 0.044, 0.023)
  b.box(black, 0, 0.199, -0.18, 0.035, 0.022, 0.011)
  for (const s of signs) b.box(p.dark, s * 0.129, 0.174, 0, 0.029, 0.041, 0.159, 0.006)
  b.box(p.dark, 0, 0.178, 0.146, 0.099, 0.04, 0.014)
  b.box(p.patch, 0, 0.18, 0.157, 0.091, 0.034, 0.008)
}

function limbs(b, s, i) {
  const p = b.p
  b.bone = i
  b.cloth(p.cloth, [
    [-0.45, 0.069, 0.084],
    [-0.365, 0.089, 0.097],
    [-0.306, 0.086, 0.091],
    [-0.262, 0.1, 0.106],
    [-0.103, 0.107, 0.127],
    [-0.029, 0.104, 0.116],
    [0.049, 0.086, 0.098],
  ])
  b.box(p.vest, s * 0.09, -0.189, -0.014, 0.065, 0.186, 0.167, 0.015)
  b.box(p.dark, s * 0.098, -0.131, -0.017, 0.077, 0.057, 0.169, 0.009)
  b.cloth(p.dark, [
    [-0.392, 0.089, 0.107],
    [-0.358, 0.09, 0.111],
  ])
  b.bone = i + 1
  b.cloth(p.cloth, [
    [-0.434, 0.066, 0.069],
    [-0.349, 0.082, 0.077],
    [-0.299, 0.084, 0.089],
    [-0.259, 0.076, 0.087],
    [-0.163, 0.093, 0.104],
    [-0.066, 0.078, 0.088],
    [0.047, 0.08, 0.083],
  ])
  b.box(p.dark, 0, -0.023, -0.069, 0.144, 0.183, 0.073, 0.023)
  b.box(p.vest, 0, -0.023, -0.1, 0.116, 0.119, 0.043, 0.016)
  b.cloth(p.dark, [
    [-0.143, 0.096, 0.107],
    [-0.116, 0.092, 0.103],
  ])
  b.bone = i + 2
  b.cloth(leather, [
    [-0.082, 0.077, 0.143, 0, -0.041],
    [-0.036, 0.081, 0.136, 0, -0.042],
    [0.039, 0.072, 0.096],
    [0.108, 0.069, 0.08],
  ])
  b.box(rubber, 0, -0.084, -0.049, 0.153, 0.055, 0.288, 0.019)
  b.box(p.dark, 0, -0.047, -0.13, 0.139, 0.073, 0.127, 0.019)
  for (let j = 0; j < 3; j++) b.box(black, 0, 0.004 + j * 0.023, -0.098 + j * 0.009, 0.101, 0.011, 0.027)
  b.bone = i + 3
  b.cloth(p.cloth, [
    [-0.309, 0.065, 0.069],
    [-0.241, 0.071, 0.08],
    [-0.145, 0.086, 0.096],
    [-0.048, 0.098, 0.107],
    [0.027, 0.078, 0.085],
    [0.063, 0.041, 0.046],
  ])
  b.cloth(p.patch, [
    [-0.165, 0.093, 0.101],
    [-0.102, 0.1, 0.111],
  ])
  b.box(p.dark, s * 0.084, -0.055, -0.012, 0.038, 0.084, 0.119, 0.01)
  b.box(p.patch, s * 0.107, -0.055, -0.012, 0.011, 0.026, 0.071)
  b.bone = i + 4
  b.cloth(p.cloth, [
    [-0.245, 0.047, 0.053],
    [-0.181, 0.059, 0.067],
    [-0.122, 0.069, 0.071],
    [-0.083, 0.064, 0.073],
    [-0.052, 0.074, 0.08],
    [0.038, 0.064, 0.069],
  ])
  b.cloth(rubber, [
    [-0.256, 0.055, 0.059],
    [-0.218, 0.059, 0.066],
  ])
  b.box(p.dark, s * 0.06, -0.042, 0.005, 0.034, 0.12, 0.109, 0.012)
}

function geometry(kind, team, fp, close = false) {
  const key = kind + team + fp + close
  if (cache.has(key)) return cache.get(key)
  const b = new Builder(teams[team ? 1 : 0])
  if (!fp) {
    if (close) {
      appendKit(b, 'body')
      appendKit(b, kind)
    } else {
      torso(b, kind)
      helmet(b)
      limbs(b, -1, 3)
      limbs(b, 1, 8)
    }
    b.bone = 13
  }
  weapon(b, kind, fp || close)
  gloves(b, kind, fp)
  if (close) {
    const p = b.p
    for (const s of signs) {
      const z = s < 0 ? weaponSpecs[kind].hold : 0
      for (let j = 0; j < 4; j++) {
        const h = 0.032 - j * 0.018 + (s > 0 ? -0.02 : 0)
        b.rod(rubber, [s * 0.047, h, z - 0.02], [s * 0.03, h, z - 0.047], 0.012, 0.009, 8)
        b.rod(p.glove, [s * 0.029, h, z - 0.046], [-s * 0.014, h, z - 0.045], 0.011, 0.009, 8)
        b.box(p.dark, s * 0.057, h, z - 0.022, 0.015, 0.015, 0.029, 0.003)
      }
      b.rod(p.glove, [s * 0.059, 0.011, z + 0.031], [s * 0.022, 0.048, z + 0.004], 0.022, 0.014, 9)
      b.box(rubber, s * 0.055, -0.006, z + 0.012, 0.019, 0.059, 0.047, 0.004)
    }
  }
  const g = b.finish(!fp)
  cache.set(key, g)
  return g
}
const down = V(0, -1, 0),
  along = V(),
  pole = V(),
  joint = V(),
  direction = V()
function segment(bone, start, end, length) {
  bone.position.copy(start)
  direction.subVectors(end, start)
  bone.scale.y = direction.length() / length
  bone.quaternion.setFromUnitVectors(down, direction.normalize())
}
// Solve two linked segments analytically; knees and elbows bend toward an anatomical pole.
function limb(a, b, start, end, lenA, lenB, px, py, pz) {
  along.subVectors(end, start)
  const length = Math.max(0.001, along.length())
  along.divideScalar(length)
  const mid = (lenA * lenA - lenB * lenB + length * length) / (2 * length)
  const height = Math.sqrt(Math.max(0.0001, lenA * lenA - mid * mid))
  pole.set(px, py, pz)
  pole.addScaledVector(along, -pole.dot(along)).normalize()
  joint.copy(start).addScaledVector(along, mid).addScaledVector(pole, height)
  segment(a, start, joint, lenA)
  segment(b, joint, end, lenB)
}

export function makeSoldier(kind, team = 0) {
  const spec = weaponSpecs[kind],
    root = new T.Group()
  const distant = geometry(kind, team, false)
  let detailed = hasKit(),
    near = detailed ? geometry(kind, team, false, true) : distant
  const mesh = new T.SkinnedMesh(near, material())
  mesh.name = 'Infantry · ' + kind
  mesh.castShadow = mesh.receiveShadow = true
  root.add(mesh)
  const bones = Array.from({ length: 14 }, () => new T.Bone())
  mesh.add(...bones)
  const skeleton = new T.Skeleton(bones)
  mesh.bind(skeleton)
  mesh.boundingSphere = new T.Sphere(V(0, 0.924, -0.122), 1.4)
  const [hips, chest, head] = bones,
    gun = bones[13]
  const muzzle = new T.Object3D()
  muzzle.position.set(0, spec.axis, -spec.length)
  gun.add(muzzle)
  const start = V(),
    end = V(),
    offset = V()
  let phase = 0,
    lastX,
    lastZ,
    strafe = 0,
    forward = 1
  function update(u, dt, time, range = 0, heightAt, high = true) {
    const next = range < (high ? 29 : 11) + (detailed ? 2 : 0)
    if (next !== detailed) {
      detailed = next
      mesh.geometry = next ? near : distant
    }
    mesh.userData.close = detailed
    const chute = clamp((u.alt || 0) / 1.2, 0, 1)
    const speed = Math.abs(u.speed || 0),
      run = clamp(speed / 5.5, 0, 1) * (1 - chute)
    const kick = u.kick || 0,
      aim = clamp(u.pitch || 0, -0.6, 0.6)
    const breath = Math.sin(time * 2.57 + (u.id || 0) * 0.81)
    // Recover travel relative to aim so the legs can backpedal or sidestep.
    const dx = u.x - lastX,
      dz = u.z - lastZ,
      stepSize = Math.hypot(dx, dz)
    lastX = u.x
    lastZ = u.z
    if (stepSize > 0.0001 && stepSize < 2.5) {
      const c = Math.cos(u.aim || 0),
        s = Math.sin(u.aim || 0),
        k = 1 - Math.exp(-dt * 22)
      strafe += ((dx * c - dz * s) / stepSize - strafe) * k
      forward += ((-dx * s - dz * c) / stepSize - forward) * k
    }
    phase = (phase + dt * (4.5 + speed * 1.84)) % tau
    const drive = Math.sin(phase) * run,
      step = Math.cos(phase) * run
    const bob = -0.032 * run * Math.cos(phase * 2)
    const y = 0.957 - 0.079 * run + bob + 0.004 * breath
    hips.position.set(drive * 0.033, y, 0)
    hips.rotation.y = step * 0.198
    chest.position.copy(hips.position)
    chest.rotation.set(
      -0.122 - 0.211 * run * forward + 0.17 * aim + 0.052 * kick + 0.194 * chute,
      -0.267 - step * 0.088,
      -drive * 0.063 - 0.127 * strafe * run,
      'YXZ',
    )
    head.position.set(0.025, 0.571, -0.044).applyQuaternion(chest.quaternion).add(chest.position)
    head.rotation.set(aim * 0.68 - 0.056 + 0.016 * breath, -0.03, -drive * 0.052)
    gun.position
      .set(kind === 'at' ? 0.187 : 0.112, kind === 'at' ? 0.608 : 0.513, -0.089)
      .applyQuaternion(chest.quaternion)
      .add(chest.position)
    gun.rotation.set(
      aim - 0.073 * run + 0.007 * breath + 0.044 * kick + 0.032 * drive - 0.299 * chute,
      drive * 0.058,
      -0.16 * run + 0.047 * step - 0.413 * chute,
      'YXZ',
    )
    offset.set(0, -spec.axis, -0.303 + kick * 0.054).applyQuaternion(gun.quaternion)
    gun.position.add(offset)
    for (const s of signs) {
      const i = s < 0 ? 3 : 8
      start
        .set(s * 0.089, 0, 0)
        .applyQuaternion(hips.quaternion)
        .add(hips.position)
      const swing = Math.max(0, drive * s)
      const spread = Math.max(0.076, 0.151 - 0.06 * run - step * strafe * 0.261) + 0.079 * chute
      end.set(
        s * spread,
        0.111 + swing * 0.267 + chute * (0.16 + s * 0.044 + 0.031 * breath),
        s * (0.139 * (1 - run) + step * forward * 0.406 + 0.114 * Math.abs(strafe) * run) - 0.209 * chute,
      )
      if (heightAt && detailed && !u.alt && !u.coverId) {
        const angle = u.aim || 0,
          c = Math.cos(angle),
          sn = Math.sin(angle)
        const tx = u.x + c * end.x + sn * end.z,
          tz = u.z + c * end.z - sn * end.x
        end.y += clamp(heightAt(tx, tz) - u.y, -0.14, 0.14)
      }
      limb(bones[i], bones[i + 1], start, end, 0.454, 0.434, s * 0.198, 0, -1)
      bones[i + 2].position.copy(end)
      bones[i + 2].rotation.set(
        -swing * 0.48 * forward - 0.14 * chute,
        -s * (0.157 - 0.114 * run) - 0.35 * run * strafe,
        0,
      )
      start
        .set(s * 0.214, 0.488, s < 0 ? -0.072 : 0)
        .applyQuaternion(chest.quaternion)
        .add(chest.position)
      end
        .set(s * 0.033, s < 0 ? -0.008 : -0.022, (s < 0 ? spec.hold : 0) + 0.044)
        .applyQuaternion(gun.quaternion)
        .add(gun.position)
      limb(bones[i + 3], bones[i + 4], start, end, 0.321, 0.266, s * 0.53, -1, 0.23)
    }
  }
  update({}, 0, 0)
  root.updateMatrixWorld(true)
  skeleton.update()
  return { root, muzzle, update, dispose: () => skeleton.dispose() }
}

export function makeHands(kind, team = 0) {
  const root = new T.Group(),
    mesh = new T.Mesh(geometry(kind, team, true), material())
  root.add(mesh)
  const spec = weaponSpecs[kind],
    launcher = kind === 'at'
  const coating = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { ads: { value: 0 } },
    vertexShader: `
      varying vec2 aperture;
      void main(){
        aperture=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader: `
      varying vec2 aperture;
      uniform float ads;
      void main() {
        float radius=length(aperture);
        float reflection=1.-smoothstep(.0,.48,abs(aperture.y-.29*aperture.x-.63));
        float rim=smoothstep(.66,1.,radius);
        vec3 tint=mix(vec3(.014,.042,.063),vec3(.24,.45,.5),reflection);
        gl_FragColor=vec4(tint,(.47+.32*reflection)*(1.-ads)+.19*rim);
        #include <colorspace_fragment>
      }
    `,
  })
  const opticGlass = new T.Mesh(new T.CircleGeometry(0.0366, 36), coating)
  opticGlass.position.set(spec.x, spec.sight, 0.137)
  root.add(opticGlass)
  let transition = 0,
    phase = 0
  function update(u, dt, time, scope) {
    const speed = Math.abs(u.speed || 0),
      run = clamp(speed / 5.5, 0, 1)
    phase = (phase + dt * (4.5 + speed * 1.84)) % tau
    transition += (Number(!!scope) - transition) * (1 - Math.exp(-dt * 18))
    const ads = transition,
      hip = 1 - ads,
      kick = u.kick || 0
    coating.uniforms.ads.value = ads
    const breath = 0.004 * Math.sin(time * 2.6),
      sway = run * 0.022 * Math.sin(phase)
    const lift = run * (0.012 * Math.cos(2 * phase) - 0.019)
    root.position.set(
      ((launcher ? 0.196 : 0.151) + sway) * hip - spec.x * ads,
      ((launcher ? -0.253 : -0.237) + lift + breath) * hip - spec.sight * ads + kick * 0.004,
      (launcher ? -0.456 : -0.421) * hip - 0.369 * ads + kick * (launcher ? 0.039 : 0.061),
    )
    root.rotation.set(
      hip * (0.069 + lift * 1.72 + breath * 0.81) + kick * (launcher ? 0.055 : 0.082),
      hip * (0.088 + sway * 0.81) + kick * 0.006,
      hip * (sway * 2.3 - 0.064) + kick * 0.018,
      'YXZ',
    )
  }
  update({}, 0, 0, false)
  return {
    root,
    update,
    dispose() {
      opticGlass.geometry.dispose()
      coating.dispose()
    },
  }
}
