import * as THREE from 'three'

// Buildings use metres, +Y up and an entrance on the -Z side. Only the
// rotating assemblies are separate from the static geometry.
const prototypes = new Map()
const black = 0x242822,
  recess = 0x161d1d,
  steel = 0x525851,
  trim = 0x8e9286,
  alloy = 0xb5b6a0,
  slab = 0x8a8879,
  footing = 0x615f54,
  white = 0xeae6cd,
  oxide = 0x9d4533,
  lamp = 0xffdf97,
  red = 0xff3924,
  blue = 0x48646d
const teams = [
  { paint: 0x707459, dark: 0x515844, light: 0x979578, band: 0xf5af2b, edge: 0x393f33 },
  { paint: 0x626b71, dark: 0x484f54, light: 0x889298, band: 0xe54a32, edge: 0x313a3f },
]
const vec = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const tau = 2 * Math.PI
let materials
const labels = [
  'HQ  //  01',
  'MOTOR  //  02',
  'PWR  //  03',
  '04',
  '01',
  '02',
  '03',
  'DANGER',
  'LZ',
  'H',
  '11',
  '12',
  '13',
  '14',
  'INF  //  05',
  '05',
]
function seeded(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
function canvasTexture(w, h, paint) {
  if (typeof document === 'undefined') return null
  const paper = document.createElement('canvas')
  paper.width = w
  paper.height = h
  paint(paper.getContext('2d', { willReadFrequently: true }), seeded(3207))
  const texture = new THREE.CanvasTexture(paper)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}
function getMaterials() {
  if (materials) return materials
  // One tile of mottled paint, rain streaks and pitting across the entire kit.
  const surface = canvasTexture(512, 512, (ctx, rnd) => {
    ctx.fillStyle = '#fdfcf9'
    ctx.fillRect(0, 0, 512, 512)
    for (let n = 4; n <= 512; n *= 2) {
      const grid = Float32Array.from({ length: n * n }, rnd)
      const get = (i, j) => grid[(i % n) + (j % n) * n]
      const size = 512 / n
      const data = ctx.getImageData(0, 0, 512, 512),
        a = data.data
      for (let j = 0; j < 512; j++)
        for (let i = 0; i < 512; i++) {
          const x = i / size,
            y = j / size,
            u = x | 0,
            v = y | 0,
            b = x - u,
            d = y - v
          const val =
            ((1 - b) * get(u, v) + b * get(u + 1, v)) * (1 - d) +
            ((1 - b) * get(u, v + 1) + b * get(u + 1, v + 1)) * d
          const t = (val - 0.62) * (n === 512 ? 52 : 18)
          for (let c = 0; c < 3; c++) a[(i + 512 * j) * 4 + c] += t
        }
      ctx.putImageData(data, 0, 0)
    }
    for (let j = 0; j < 1150; j++) {
      const x = rnd() * 512,
        y = rnd() * 512,
        r = rnd() * 2
      ctx.fillStyle = 'rgba(48,32,20,' + rnd() * 0.32 + ')'
      ctx.fillRect(x, y, r, r * 1.8)
      ctx.fillStyle = 'rgba(58,39,21,.052)'
      ctx.fillRect(x, y, r, rnd() * 90)
    }
  })
  if (surface) surface.wrapS = surface.wrapT = THREE.RepeatWrapping
  const stencils = canvasTexture(1024, 1024, (ctx, rnd) => {
    ctx.fillStyle = '#fff'
    ctx.font = '900 104px Arial, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    labels.forEach((name, i) => {
      ctx.save()
      ctx.translate((i % 2) * 512 + 256, 64 + 128 * (i >> 1))
      ctx.scale(481 / ctx.measureText(name).width, 1.23)
      ctx.fillText(name, 0, 5)
      ctx.restore()
    })
    for (let i = 0; i < 70000; i++) ctx.clearRect(rnd() * 1024, rnd() * 1024, rnd() * 2.5, rnd() * 3)
  })
  materials = [
    new THREE.MeshStandardMaterial({ vertexColors: true, map: surface, roughness: 0.87, metalness: 0.075 }),
    new THREE.MeshStandardMaterial({ vertexColors: true, map: surface, roughness: 0.51, metalness: 0.23 }),
    new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: stencils,
      alphaTest: 0.5,
      roughness: 0.83,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  ]
  return materials
}

class Kit {
  constructor() {
    this.parts = Array.from({ length: 4 }, () => ({ p: [], n: [], uv: [], rgb: [] }))
    this.rnd = seeded(5211)
  }
  // Convex faces with per-vertex edge shading, arbitrary winding and an outward direction.
  face(points, out, col, layer = 0, shade = null, UV = null) {
    const data = this.parts[layer],
      a = points[0],
      b = points[1],
      c = points[2]
    const normal = vec().crossVectors(b.clone().sub(a), c.clone().sub(a)).normalize()
    const reverse = normal.dot(out) < 0
    if (reverse) normal.negate()
    const tint = new THREE.Color(col)
    const offU = this.rnd(),
      offV = this.rnd()
    const w = a.distanceTo(b) / 3.6,
      h = a.distanceTo(points[points.length - 1]) / 3.6
    const coords = UV || [
      [offU, offV],
      [offU + w, offV],
      [offU + w, offV + h],
      [offU, offV + h],
    ]
    const emit = (i) => {
      const p = points[i],
        l = shade?.[i] ?? 1
      data.p.push(p.x, p.y, p.z)
      data.n.push(normal.x, normal.y, normal.z)
      data.rgb.push(tint.r * l, tint.g * l, tint.b * l)
      data.uv.push(...coords[i])
    }
    for (let j = 2; j < points.length; j++) {
      emit(0)
      emit(reverse ? j : j - 1)
      emit(reverse ? j - 1 : j)
    }
  }
  // Extrude a clipped rectangle. Cut and bevel produce rolled armour edges.
  block(x, y, z, w, h, d, color, cut = 0, bevel = 0, layer = 0) {
    const ring = (Y, W, D) => {
      const k = Math.max(0, Math.min(cut, W - 0.001, D - 0.001))
      return (
        k
          ? [
              [-W + k, -D],
              [W - k, -D],
              [W, -D + k],
              [W, D - k],
              [W - k, D],
              [-W + k, D],
              [-W, D - k],
              [-W, -D + k],
            ]
          : [
              [-W, -D],
              [W, -D],
              [W, D],
              [-W, D],
            ]
      ).map(([i, j]) => vec(x + i, Y, z + j))
    }
    const low = ring(y - h / 2, w / 2, d / 2),
      hi = ring(y + h / 2, w / 2 - bevel, d / 2 - bevel)
    this.skin(low, hi, vec(x, y, z), color, layer, h > 0.65 ? 0.48 : 0.77)
    this.cap(hi, vec(x, y + h / 2, z), vec(0, 1, 0), color, layer)
    this.cap(low, vec(x, y - h / 2, z), vec(0, -1, 0), color, layer)
  }
  skin(r1, r2, center, color, layer, shade = 0.8) {
    for (let i = 0; i < r1.length; i++) {
      const j = (i + 1) % r1.length
      this.face([r1[i], r1[j], r2[j], r2[i]], r1[i].clone().lerp(r2[j], 0.5).sub(center), color, layer, [
        shade,
        shade,
        1,
        1,
      ])
    }
  }
  cap(ring, center, dir, color, layer) {
    if (ring.length === 4) this.face(ring, dir, color, layer)
    else
      for (let i = 0; i < ring.length; i++)
        this.face([ring[i], ring[(i + 1) % ring.length], center], dir, color, layer)
  }
  rod(a, b, r, col, n = 7, r2 = r, layer = 1) {
    const axis = b.clone().sub(a).normalize()
    const u = vec()
        .crossVectors(axis, Math.abs(axis.y) > 0.95 ? vec(0, 0, 1) : vec(0, 1, 0))
        .normalize(),
      v = vec().crossVectors(axis, u)
    const lo = [],
      hi = []
    for (let i = 0; i < n; i++) {
      const dir = u
        .clone()
        .multiplyScalar(Math.cos((i * tau) / n))
        .addScaledVector(v, Math.sin((i * tau) / n))
      lo.push(a.clone().addScaledVector(dir, r))
      hi.push(b.clone().addScaledVector(dir, r2))
    }
    this.skin(lo, hi, a.clone().lerp(b, 0.5), col, layer)
    this.cap(hi, b, axis, col, layer)
    this.cap(lo, a, axis.negate(), col, layer)
  }
  drum(x, y, z, r, h, c, n = 16, r2 = r, layer = 1) {
    this.rod(vec(x, y - h / 2, z), vec(x, y + h / 2, z), r, c, n, r2, layer)
  }
  circle(x, y, z, r, width, col, n = 48) {
    const p = (i, R) => vec(x + Math.cos((i * tau) / n) * R, y, z + Math.sin((i * tau) / n) * R)
    for (let i = 0; i < n; i++)
      this.face([p(i, r), p(i + 1, r), p(i + 1, r - width), p(i, r - width)], vec(0, 1, 0), col)
  }
  // Markings lie on the specified face, with local +Y going up the wall or north on the roof.
  mark(i, x, y, z, w, h, side = 'top', col = white) {
    const normal = {
      top: vec(0, 1, 0),
      front: vec(0, 0, -1),
      back: vec(0, 0, 1),
      right: vec(1),
      left: vec(-1),
    }[side]
    const up = side === 'top' ? vec(0, 0, -1) : vec(0, 1, 0),
      right = vec().crossVectors(up, normal)
    let u = (i % 2) * 0.5,
      v = 1 - (i >> 1) / 8
    const pt = (a, b) =>
      vec(x, y, z)
        .addScaledVector(up, b * h)
        .addScaledVector(right, a * w)
    this.face([pt(-0.5, -0.5), pt(0.5, -0.5), pt(0.5, 0.5), pt(-0.5, 0.5)], normal, col, 3, null, [
      [u, v - 0.125],
      [u + 0.5, v - 0.125],
      [u + 0.5, v],
      [u, v],
    ])
  }
  light(x, y, z, w, h, d, c = lamp) {
    this.block(x, y, z, w, h, d, c, 0, 0, 2)
  }
  finish() {
    const group = new THREE.Group()
    const mats = getMaterials()
    this.parts.forEach(({ p, n, uv, rgb }, i) => {
      if (!p.length) return
      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
      geometry.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3))
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(rgb, 3))
      geometry.computeBoundingSphere()
      const mesh = new THREE.Mesh(geometry, mats[i])
      mesh.castShadow = i < 2
      mesh.receiveShadow = i !== 2
      group.add(mesh)
    })
    return group
  }
}

function base(k, w, d, cut = 0.65) {
  k.block(0, -0.755, 0, w - 0.12, 1.79, d - 0.12, footing, cut)
  k.block(0, 0.153, 0, w, 0.22, d, slab, cut, 0.055)
  if (w < 6) return
  for (let i = -1; i <= 1; i += 2)
    for (let j = -1; j <= 1; j += 2) {
      k.block(i * (w / 2 - 1.2), 0.267, j * (d / 2 - 0.36), 0.82, 0.012, 0.16, white)
      k.block(i * (w / 2 - 0.36), 0.267, j * (d / 2 - 1.2), 0.16, 0.012, 0.82, white)
    }
}
function guard(k, x, y, z, dx, dz, length, height = 0.82, color = trim) {
  const point = (t, l) => vec(x + dx * t, y + l, z + dz * t)
  for (const d of [height * 0.5, height]) k.rod(point(0, d), point(length, d), 0.032, color, 5)
  const count = Math.ceil(length / 1.35)
  for (let i = 0; i <= count; i++)
    k.rod(point((i / count) * length, 0), point((i / count) * length, height + 0.01), 0.036, color, 5)
}
function ladder(k, x, y, z, h) {
  for (const side of [-1, 1]) {
    k.rod(vec(x + side * 0.34, y, z), vec(x + side * 0.34, y + h + 0.69, z), 0.042, alloy, 6)
    for (const f of [0.08, 0.9])
      k.rod(vec(x + side * 0.34, y + f * h, z), vec(x + side * 0.34, y + f * h, z - 0.44), 0.042, steel, 6)
  }
  for (let i = 0.17; i < h + 0.07; i += 0.307) k.block(x, y + i, z, 0.74, 0.052, 0.092, trim)
}
function fan(k, x, y, z, r = 1) {
  k.block(x, y + 0.08, z, r * 2.1, 0.22, r * 2.1, steel, 0.12)
  k.drum(x, y + 0.24, z, r, 0.14, trim, 20)
  k.drum(x, y + 0.321, z, r * 0.9, 0.031, recess, 20)
  for (let j = 0; j < 8; j++) {
    const point = (a, l) =>
      vec(x + Math.cos((tau * (j + a)) / 8) * r * l, y + 0.344, z + Math.sin((tau * (j + a)) / 8) * r * l)
    k.face([point(0, 0.2), point(0.45, 0.86), point(0.89, 0.84), point(0.72, 0.2)], vec(0, 1, 0), steel, 1)
  }
  k.drum(x, y + 0.36, z, 0.19 * r, 0.08, trim, 12)
  for (let i = -3; i <= 3; i++) {
    const a = i * r * 0.24,
      l = Math.sqrt((r * 0.91) ** 2 - a * a)
    k.block(x + a, y + 0.42, z, 0.025, 0.023, l * 2, trim)
  }
  k.block(x, y + 0.425, z, 1.8 * r, 0.03, 0.03, trim)
}
function railHazard(k, x, y, z, w, h, sign, c) {
  k.block(x, y, z, w, 0.99 * h, 0.058, black)
  const n = Math.ceil(w / (h * 1.24)),
    step = w / n
  for (let i = 0; i < n; i++) {
    const a = x - w / 2 + i * step,
      b = a + step * 0.48
    const pt = (u, v) => vec(u, y + v * h, z + sign * 0.032)
    k.face([pt(a, -0.5), pt(b, -0.5), pt(b + step * 0.52, 0.5), pt(a + step * 0.52, 0.5)], vec(0, 0, sign), c)
  }
}
function pole(k, x, y, z, h, team) {
  k.drum(x, y + 0.22, z, 0.22, 0.45, steel, 8, 0.17)
  k.drum(x, y + h * 0.5, z, 0.055, h, alloy, 8, 0.033)
  k.light(x, y + h + 0.04, z, 0.1, 0.13, 0.1, red)
  const cloth = (u, v) =>
    vec(
      x + 0.05 + u * 2.2,
      y + h - 0.22 - v * 1.25 - 0.22 * u + 0.11 * Math.sin(7 * u),
      z - 0.42 * u + 0.16 * Math.sin(9 * u - 0.7 * v),
    )
  for (let i = 0; i < 14; i++)
    for (let sign of [-1, 1]) {
      const a = i / 14,
        b = (i + 1) / 14,
        c = i < 2 ? white : i === 4 ? team.edge : team.band
      const fold = (u, v) => cloth(u, v).add(vec(0, 0, sign * 0.009))
      k.face([fold(a, 0), fold(b, 0), fold(b, 1), fold(a, 1)], vec(0, 0, sign), c)
    }
}
function antenna(k, x, y, z, h) {
  k.drum(x, y + 0.2, z, 0.17, 0.4, black, 8)
  k.drum(x, y + h * 0.5, z, 0.054, h, trim, 8, 0.019)
  k.drum(x, y + h * 0.65, z, 0.096, h * 0.23, alloy, 8)
  k.light(x, y + h, z, 0.077, 0.1, 0.077, red)
}
function windows(k, x, y, z, w, d, h, cut) {
  const points = [
    [w / 2 - cut, -d / 2],
    [w / 2, -d / 2 + cut],
    [w / 2, d / 2 - cut],
    [w / 2 - cut, d / 2],
    [-w / 2 + cut, d / 2],
    [-w / 2, d / 2 - cut],
    [-w / 2, -d / 2 + cut],
    [-w / 2 + cut, -d / 2],
  ].map(([u, v]) => vec(u, 0, v))
  for (let i = 0; i < 8; i++) {
    const a = points[i],
      b = points[(i + 1) % 8],
      n = Math.ceil(a.distanceTo(b) / 1.1),
      dir = a.clone().lerp(b, 0.5)
    const p = (s, v) =>
      a
        .clone()
        .lerp(b, s / n)
        .multiplyScalar(1 + 0.09 * v)
        .add(vec(x, y + v * h, z))
    for (let j = 0; j < n; j++) {
      k.face([p(j, 0), p(j + 1, 0), p(j + 1, 1), p(j, 1)], dir, blue, 1, [0.23, 0.23, 0.94, 0.94])
      k.rod(p(j, 0), p(j, 1), 0.059, black, 5)
      k.rod(p(j, 0.19), p(j + 1, 0.19), 0.028, black, 5)
      if ((i * 3 + j) % 5 === 1) k.rod(p(j + 0.17, 0.84), p(j + 0.84, 0.84), 0.024, lamp, 5, 0.024, 2)
    }
  }
}
function dish() {
  const k = new Kit()
  k.block(0, 0.43, 0, 0.82, 0.86, 0.68, steel, 0.1, 0.06)
  k.rod(vec(-0.82, 0.93, 0), vec(0.82, 0.93, 0), 0.212, trim, 12)
  const origin = vec(0, 1.1, -0.24),
    axis = vec(0, 0.55, -0.835).normalize(),
    u = vec(1),
    v = vec(0, 0.835, 0.55).normalize()
  const at = (i, r, q = 0) =>
    origin
      .clone()
      .addScaledVector(u, Math.cos((i * tau) / 24) * r)
      .addScaledVector(v, Math.sin((i * tau) / 24) * r)
      .addScaledVector(axis, r * r * 0.175 + q)
  for (let i = 0; i < 24; i++) {
    for (let r = 0; r < 3; r++) {
      const a = r * 0.56,
        b = a + 0.56
      for (let s of [1, -1]) {
        const q = s * 0.021
        const f = [at(i, b, q), at(i + 1, b, q), at(i + 1, a, q)]
        if (r !== 0) f.push(at(i, a, q))
        k.face(f, axis.clone().multiplyScalar(s), s === 1 ? 0xdddacc : 0x969888)
      }
    }
    k.rod(at(i, 1.68), at(i + 1, 1.68), 0.037, alloy, 5)
    if (i % 3 === 0)
      for (let j = 0; j < 3; j++) k.rod(at(i, j * 0.56, -0.058), at(i, (j + 1) * 0.56, -0.058), 0.046, steel, 5)
    if (i % 8 === 0) k.rod(at(i, 1.41, 0.025), origin.clone().addScaledVector(axis, 1.35), 0.031, steel, 5)
  }
  k.rod(
    origin.clone().addScaledVector(axis, 1.21),
    origin.clone().addScaledVector(axis, 1.58),
    0.16,
    black,
    8,
    0.1,
  )
  return k.finish()
}

function hq(k, t) {
  base(k, 16, 14, 1.25)
  k.block(0, 0.81, 0, 15.5, 1.1, 12.94, footing, 1.15, 0.31)
  k.block(0, 2.23, 0, 14.7, 2.06, 12.36, t.dark, 0.93, 0.13)
  k.block(0, 3.34, 0, 14.9, 0.32, 12.6, t.edge, 1)
  k.block(0, 3.61, 0, 15.22, 0.25, 12.82, t.light, 1.1, 0.12)
  for (const s of [-1, 1]) {
    for (const x of [-5.72, -3.7, -1.68, 0.34, 5.76]) {
      k.block(x, 1.85, s * 6.2, 0.42, 2.86, 0.73, slab, 0.05, 0.1)
      k.block(x, 2.74, s * 6.31, 0.38, 0.33, 0.53, t.band)
    }
    for (let i = 0; i < 3; i++) {
      const x = -4.71 + i * 2.02
      k.block(x, 2.12, s * 6.17, 1.61, 0.68, 0.17, recess)
      k.block(x, 2.14, s * 6.27, 1.44, 0.42, 0.046, blue, 0, 0, 1)
      k.block(x, 2.58, s * 6.24, 1.75, 0.14, 0.56, t.paint)
      k.block(x, 2.1, s * 6.3, 0.07, 0.54, 0.04, black)
    }
    for (let j = -2; j <= 2; j++) {
      k.block(s * 7.36, 1.77, j * 2.16, 0.68, 3.01, 0.52, slab, 0.05, 0.09)
      k.block(s * 7.48, 2.74, j * 2.16, 0.46, 0.35, 0.51, t.band)
      if (j === 2) continue
      k.block(s * 7.31, 2.0, j * 2.16 + 1.08, 0.18, 1.31, 1.54, t.paint)
      for (let i = 0; i < 4; i++) k.block(s * 7.41, 1.8 + i * 0.18, j * 2.16 + 1.08, 0.09, 0.11, 1.27, t.edge)
    }
    k.block(3.08, 1.64, s * 6.2, 4.36, 2.72, 0.31, black)
    for (let i = -1; i <= 1; i += 2) {
      k.block(3.08 + i * 0.94, 1.55, s * 6.36, 1.82, 2.45, 0.09, t.paint)
      k.block(3.08 + i * 0.94, 2.22, s * 6.416, 1.24, 0.34, 0.04, recess)
      k.block(3.08 + i * 0.94, 1.4, s * 6.42, 1.76, 0.16, 0.05, t.band)
      k.light(3.08 + i, 2.976, s * 6.42, 0.82, 0.084, 0.08)
    }
    k.block(3.08, 3.29, s * 6.43, 4.76, 0.35, 0.94, t.edge)
    railHazard(k, 3.08, 3.28, s * 6.92, 4.46, 0.27, s, t.band)
    guard(k, -6.29, 3.74, s * 6.12, 1, 0, 7.7, 0.84, t.band)
  }

  // Landing deck and low perimeter lamps.
  ladder(k, -2.7, 0.32, 6.64, 3.39)
  k.block(-3.74, 3.766, -0.93, 6.69, 0.085, 7, steel, 0.63)
  k.circle(-3.74, 3.82, -0.93, 2.89, 0.132, white)
  k.mark(9, -3.74, 3.83, -0.93, 2.05, 3.68, 'top', t.band)
  for (let i = 0; i < 8; i++) {
    k.light(-3.74 + 3.06 * Math.cos((i * tau) / 8), 3.86, -0.93 + 3.06 * Math.sin((i * tau) / 8), 0.16, 0.09, 0.16)
  }
  fan(k, -5.22, 3.77, 4.03, 0.91)
  fan(k, -3.18, 3.77, 4.03, 0.91)
  pole(k, -6.72, 3.73, 4.82, 4.66, t)
  k.block(-0.98, 4.05, 4.31, 1.46, 0.67, 1.65, t.dark, 0.1)
  k.block(-0.98, 4.44, 4.31, 1.49, 0.14, 1.68, t.light, 0.09)
  for (let i = 0; i < 5; i++) k.block(-0.98, 4.52, 3.82 + i * 0.24, 1.16, 0.05, 0.1, recess)

  // Projecting, glazed command floor above a hardened service core.
  k.block(3.42, 4.56, 0.04, 6.29, 1.71, 8.3, t.paint, 0.82, 0.23)
  k.block(3.42, 5.16, 0.04, 6.12, 0.39, 8.16, t.band, 0.78)
  k.block(3.42, 5.44, 0.04, 6.37, 0.26, 8.47, t.edge, 0.8)
  windows(k, 3.42, 5.57, 0.04, 5.89, 7.96, 1.15, 0.8)
  k.block(3.42, 6.8, 0.04, 6.77, 0.21, 9, t.edge, 0.97)
  k.block(3.42, 7.015, 0.04, 6.61, 0.26, 8.85, t.light, 0.97, 0.18)
  k.block(3.42, 7.16, 0.04, 5.85, 0.075, 8.12, t.paint, 0.68)
  k.mark(0, 3.42, 7.208, 2.71, 4.22, 1.17)
  for (const s of [-1, 1]) {
    k.mark(0, 3.42, 4.52, 0.04 + 4.07 * s, 3.85, 0.71, s < 0 ? 'front' : 'back')
    k.block(3.42 + s * 2.44, 7.211, 0.04, 0.23, 0.044, 6.85, t.band)
    guard(k, 7.1, 3.75, s * 4.89, 0, -s, 4.89, 0.8, trim)
  }
  antenna(k, 0.96, 7.16, 3.06, 2.76)
  antenna(k, 1.37, 7.16, 3.06, 1.94)
  k.drum(3.45, 7.48, -0.64, 1.17, 0.58, t.edge, 20, 0.89)
  k.drum(3.45, 7.84, -0.64, 0.89, 0.18, t.band, 20)

  // Sectional radio tower with alternating cross-braces.
  const post = (i, level) => {
    const r = 0.65 - (0.38 * level) / 7
    return vec(5.67 + (i < 2 ? -r : r), 3.77 + level * 1.075, 5.23 + (i === 1 || i === 2 ? r : -r))
  }
  for (let j = 0; j < 4; j++) {
    k.rod(post(j, 0), post(j, 7), 0.087, trim, 6, 0.046)
    for (let i = 0; i < 7; i++) {
      const next = (j + 1) % 4
      k.rod(post(j, i), post(next, i), 0.036, alloy, 5)
      k.rod(post(j, i + (i % 2)), post(next, i + 1 - (i % 2)), 0.033, i === 6 ? oxide : trim, 5)
    }
  }
  k.block(5.67, 11.32, 5.23, 0.86, 0.14, 0.86, alloy)
  antenna(k, 5.67, 11.37, 5.23, 1.34)
  const radar = dish()
  radar.name = 'radar'
  radar.position.set(3.45, 7.93, -0.64)
  return radar
}

function factory(k, t) {
  base(k, 14, 12, 0.54)
  k.block(-1.24, 2.54, 0, 10.43, 4.59, 10.63, t.dark, 0.26)
  k.block(-1.24, 0.7, 0, 10.71, 0.9, 10.92, footing, 0.27, 0.11)
  for (const s of [-1, 1]) {
    const x = -1.24 + s * 5.19
    for (let i = -4; i <= 4; i++) {
      k.block(x, 2.94, i * 1.14, 0.2, 3.63, 1.07, t.paint)
      k.block(x + s * 0.14, 2.86, i * 1.14, 0.21, 3.89, 0.124, t.light)
      k.block(x + s * 0.25, 3.93, i * 1.14, 0.07, 0.43, 0.124, t.band)
      k.block(x + s * 0.12, 2.67, i * 1.14 + 0.55, 0.07, 2.88, 0.045, t.edge)
    }
    // Recessed doors. An off-center personnel door is built into the rolling shutter.
    k.block(-1.24, 2.33, s * 5.35, 7.68, 4.14, 0.29, recess)
    for (let i = 0; i < 14; i++) {
      const y = 0.55 + i * 0.246
      k.block(-1.24, y, s * 5.5, 7.41, 0.22, 0.097, i === 8 || i === 9 ? t.band : steel)
    }
    for (let j = -1; j <= 1; j += 2) {
      k.block(-1.24 + 4.12 * j, 2.44, s * 5.42, 0.57, 4.55, 0.59, t.light, 0.05)
      k.block(-1.24 + 3.71 * j, 2.29, s * 5.63, 0.23, 4.13, 0.12, t.edge)
      k.block(-1.24 + 4.12 * j, 1.16, s * 5.443, 0.59, 1.67, 0.59, t.band)
      k.light(-1.24 + 3.91 * j, 3.81, s * 5.78, 0.16, 0.32, 0.12, red)
      k.light(-1.24 + 2.2 * j, 4.07, s * 5.68, 1.13, 0.12, 0.09)
    }
    k.block(-3.76, 1.49, s * 5.59, 1.39, 2.42, 0.07, t.edge)
    k.block(-3.76, 1.45, s * 5.64, 1.21, 2.32, 0.046, t.paint)
    k.block(-3.76, 2.13, s * 5.68, 0.73, 0.37, 0.015, black)
    railHazard(k, -1.24, 4.41, s * 5.68, 7.76, 0.34, s, t.band)
    k.block(-1.24, 4.93, s * 5.45, 10.96, 0.25, 0.78, t.edge)
    k.face(
      [vec(-6.75, 5.01, s * 5.32), vec(4.27, 5.01, s * 5.32), vec(-1.24, 6.22, s * 5.32)],
      vec(0, 0, s),
      t.dark,
    )
    k.mark(1, -1.24, 5.42, s * 5.35, 3.71, 0.57, s === 1 ? 'back' : 'front')

    // Low pitched roof, standing seams, skylight and painted recognition stripe.
    const at = (u, v, off = 0) => vec(-1.24 + s * u, 6.25 - u * 0.217 + off, v)
    const panel = (u, v, a, b, offset, color, layer = 0) => {
      k.face([at(u, v, offset), at(a, v, offset), at(a, b, offset), at(u, b, offset)], vec(0, 1, 0), color, layer)
    }
    panel(0, -5.81, 5.58, 5.81, 0, t.paint)
    panel(4.68, -5.81, 5.14, 5.81, 0.018, t.band)
    for (let i = -10; i <= 10; i++) {
      const z = i * 0.55
      panel(0, z - 0.024, 5.58, z + 0.024, 0.035, t.light)
    }
    panel(0.84, -4.89, 2.16, 4.89, 0.07, black)
    for (let i = -4; i <= 4; i++) panel(0.93, i * 1.08 - 0.48, 2.05, i * 1.08 + 0.48, 0.086, blue, 1)
    for (const z of [-5.79, -2.75, 0, 2.75, 5.79]) k.rod(at(0, z, 0.072), at(5.6, z, 0.072), 0.087, trim, 5)
    k.block(-1.24 + s * 5.56, 4.97, 0, 0.19, 0.21, 11.68, t.edge)
  }
  k.block(-1.24, 6.32, 0, 0.37, 0.14, 11.69, t.light)
  k.block(5.31, 1.85, 0, 2.81, 3.17, 9.95, t.paint, 0.16)
  k.block(5.31, 3.43, 0, 2.93, 0.16, 10.02, t.edge, 0.16)
  for (let i = -1; i <= 1; i++) fan(k, 5.29, 3.51, i * 2.16, 0.96)
  k.mark(5, 5.29, 3.53, 4.05, 1.85, 1.4)
  for (let i = -2; i <= 2; i++) {
    k.block(6.74, 2.04, i * 1.75, 0.09, 1.83, 1.54, t.dark)
    for (let j = 0; j < 7; j++) k.block(6.81, 1.35 + 0.224 * j, i * 1.75, 0.12, 0.135, 1.39, trim)
  }
  for (const z of [-4.58, -3.82]) {
    k.drum(5.21, 4.68, z, 0.33, 2.42, steel, 12)
    k.drum(5.21, 5.28, z, 0.35, 0.26, t.band, 12)
    k.drum(5.21, 5.88, z, 0.4, 0.19, black, 12)
    k.drum(5.21, 5.99, z, 0.32, 0.04, recess, 12)
  }
  guard(k, 6.53, 3.52, -4.72, 0, 1, 9.44, 0.66, t.band)
  ladder(k, 5.57, 0.4, 5.34, 3.14)
}

function power(k, t) {
  base(k, 10, 10, 0.69)
  k.block(0, 0.58, 0, 9.46, 0.69, 9.31, footing, 0.57, 0.14)
  k.block(-1.31, 2.35, 0.19, 6.28, 3.04, 8.26, t.paint, 0.42)
  k.block(-1.31, 3.82, 0.19, 6.4, 0.28, 8.37, t.band, 0.42)
  k.block(-1.31, 4.04, 0.19, 6.55, 0.18, 8.46, t.edge, 0.42)
  for (const s of [-1, 1]) {
    k.block(-1.33, 2.46, 0.19 + s * 4.15, 4.9, 1.29, 0.14, t.dark)
    for (let j = 0; j < 6; j++) k.block(-1.33, 1.93 + 0.21 * j, 0.19 + s * 4.25, 4.57, 0.125, 0.133, t.light)
    for (let j = 0; j < 3; j++) k.block(-3.56 + j * 2.23, 2.34, 0.19 + s * 4.31, 0.11, 1.88, 0.1, t.edge)
    k.mark(2, -1.33, 3.425, 0.19 + s * 4.15, 3.37, 0.49, s > 0 ? 'back' : 'front')
    k.light(-1.3, 3.875, 0.19 + s * 4.21, 1.3, 0.12, 0.055)
  }
  for (let i = 0; i < 6; i++) {
    k.block(-4.5, 2.35, -3.29 + i * 1.38, 0.31, 2.94, 0.32, t.light)
    k.block(-4.64, 2.92, -3.29 + i * 1.38, 0.12, 0.55, 0.31, t.band)
  }
  for (const i of [-1, 1]) {
    const x = -1.31 + i * 1.46
    fan(k, x, 4.13, 1.97, 1.17)
    const z = -1.8
    k.drum(x, 4.42, z, 1.23, 0.66, black, 20, 1.12)
    k.drum(x, 4.82, z, 1.11, 0.21, t.band, 20)
    k.drum(x, 6.42, z, 1.02, 3.01, alloy, 20, 0.7)
    for (let j = 0; j < 5; j++) k.drum(x, 5.15 + j * 0.55, z, 1.04 - 0.058 * j, 0.1, steel, 20)
    k.drum(x, 7.37, z, 0.94, 0.2, steel, 20)
    k.drum(x, 7.93, z, 0.78, 0.76, oxide, 20, 0.727)
    k.drum(x, 8.62, z, 0.716, 0.68, alloy, 20, 0.661)
    k.drum(x, 9.17, z, 0.68, 0.54, oxide, 20, 0.65)
    k.drum(x, 9.49, z, 0.681, 0.2, black, 20)
    k.drum(x, 9.61, z, 0.605, 0.05, recess, 20)
    k.circle(x, 9.64, z, 0.695, 0.09, steel, 20)
    k.light(x + 0.64, 9.55, z, 0.14, 0.22, 0.14, red)
    guard(k, x - 1.13, 4.14, 4.08, 1, 0, 2.26, 0.69, t.band)
  }
  for (const z of [-2.03, 2.28]) {
    k.drum(3.24, 2.45, z, 1.16, 3.04, alloy, 20)
    k.drum(3.24, 4.22, z, 1.16, 0.5, trim, 20, 0.77)
    k.drum(3.24, 4.51, z, 0.53, 0.14, t.edge, 16)
    for (const y of [1.05, 1.6, 3.48, 3.97])
      k.drum(3.24, y, z, 1.19, y === 3.48 ? 0.44 : 0.09, y === 3.48 ? t.band : t.edge, 20)
    k.rod(vec(3.24, 4.58, z), vec(3.24, 5.09, z), 0.164, steel, 9)
    k.rod(vec(3.24, 5.09, z), vec(3.24, 5.09, 0.115), 0.164, steel, 9)
    k.rod(vec(3.24, 4.92, z), vec(3.24, 5.15, z), 0.202, oxide, 9)
  }
  k.rod(vec(3.24, 5.09, 0.115), vec(1.2, 5.09, 0.115), 0.187, trim, 10)
  k.drum(1.2, 4.62, 0.115, 0.185, 0.95, trim, 10)
  for (const z of [-0.35, 0.52]) {
    for (let j = 0; j < 5; j++) k.drum(3.76, 2.08 + j * 0.235, z, 0.24, 0.135, oxide, 12, 0.17)
    k.drum(3.76, 2.65, z, 0.115, 1.5, steel, 8)
  }
  k.block(3.48, 1.55, 0.115, 1.71, 0.98, 1.63, t.dark, 0.12)
  k.mark(7, 4.36, 1.56, 0.115, 1.19, 0.38, 'right', t.band)
  ladder(k, 1.36, 0.96, 4.59, 3.22)
}

function sentry(k, t) {
  base(k, 5, 5, 1.09)
  // Hand-stacked revetment, weathered ties and ammunition cases.
  const rand = seeded(801)
  for (let row = 0; row < 4; row++) {
    for (let j = 0; j < 6; j++) {
      const x = (j - 2.5) * 0.91 + ((row % 2) - 0.5) * 0.36
      k.block(
        x,
        0.035 + 0.233 * row,
        -2.97 + rand() * 0.09,
        0.91 + rand() * 0.037,
        0.29,
        0.53,
        [0x998968, 0x827959, 0x898265][j % 3],
        0.108,
        0.061,
      )
    }
    for (const side of [-1, 1])
      for (let j = 0; j < 4; j++) {
        const z = -2.17 + j * 0.958 + ((row % 2) - 0.5) * 0.34
        k.block(
          side * (2.88 + rand() * 0.095),
          0.035 + 0.233 * row,
          z,
          0.55,
          0.29,
          0.97,
          [0x958565, 0x737054, 0x968863][(j + row) % 3],
          0.108,
          0.057,
        )
      }
  }
  for (let j = 0; j < 3; j++) {
    const x = -1.5 + j * 0.98
    k.block(x, 0.27, 2.76, 0.92, 0.63, 0.64, t.dark, 0.043)
    k.block(x, 0.582, 2.76, 0.94, 0.082, 0.66, t.paint, 0.036)
    for (const d of [-0.31, 0.31]) k.block(x + d, 0.29, 2.76, 0.044, 0.692, 0.68, black)
  }
  k.block(0, 0.65, 0, 4.84, 0.78, 4.84, slab, 1.14, 0.31)
  k.block(0, 0.98, 0, 4.37, 0.16, 4.37, t.band, 1.13, 0.05)
  k.drum(0, 1.18, 0, 2.08, 0.27, t.edge, 16)
  k.drum(0, 1.36, 0, 1.87, 0.17, trim, 16)
  k.drum(0, 1.48, 0, 1.62, 0.13, black, 16)
  for (let i = 0; i < 16; i++) {
    const a = ((i + 0.5) * tau) / 16
    k.drum(1.94 * Math.cos(a), 1.34, 1.94 * Math.sin(a), 0.061, 0.09, alloy, 6)
  }
  const p = new Kit()
  p.block(0, 0.47, 0.11, 2.15, 1.02, 2.68, t.paint, 0.34, 0.116)
  p.block(0, 0.97, 0.4, 1.91, 0.23, 1.82, t.light, 0.18, 0.106)
  p.block(0, 0.61, 1.38, 1.48, 0.6, 0.28, t.dark, 0.05)
  for (let i = 0; i < 6; i++) p.block(0, 0.39 + i * 0.083, 1.524, 1.17, 0.043, 0.04, black)
  p.mark(3, 0, 1.101, 0.47, 1.25, 1.24)
  p.block(0, 0.45, -1.188, 1.31, 0.57, 0.16, t.dark, 0.057, 0.025)
  for (let j = 0; j < 4; j++) p.block(0, 0.28 + j * 0.108, -1.277, 1.04, 0.052, 0.044, black)
  p.drum(0, 1.25, -0.87, 0.477, 0.5, t.edge, 12)
  p.block(0, 1.62, -0.88, 0.87, 0.51, 0.81, t.paint, 0.109)
  p.block(0, 1.63, -1.287, 0.66, 0.31, 0.054, black)
  p.light(0.12, 1.66, -1.32, 0.2, 0.127, 0.02, 0x6fcee3)
  p.light(-0.17, 1.66, -1.32, 0.17, 0.135, 0.02, red)
  p.light(0, 1.944, -0.91, 0.13, 0.14, 0.13, red)
  for (const side of [-1, 1]) {
    const x = side * 1.28
    p.rod(vec(0.64 * side, 0.68, 0.03), vec(1.82 * side, 0.68, 0.03), 0.72, steel, 14)
    p.block(x, 0.73, 0.03, 1.04, 1.08, 2.49, t.dark, 0.13, 0.058)
    p.block(x, 1.28, 0.11, 0.97, 0.2, 2.29, t.light, 0.09, 0.042)
    p.block(x, 1.385, -0.41, 0.862, 0.024, 0.46, t.band)
    p.block(x, 0.71, -1.2, 0.85, 0.81, 0.32, t.edge, 0.112)
    p.block(x + side * 0.53, 0.7, -0.41, 0.05, 0.88, 0.46, t.band)
    for (const a of [-1, 1]) {
      p.drum(x + a * 0.33, 1.4, 0.97, 0.055, 0.044, alloy, 6)
      p.drum(x + a * 0.33, 1.4, -0.83, 0.055, 0.044, alloy, 6)
    }
    for (let j = 0; j < 6; j++) p.block(x, 1.392, 0.117 + j * 0.116, 0.57, 0.029, 0.068, t.edge)
    p.block(x, 0.69, 1.282, 0.74, 0.51, 0.14, t.edge, 0.025)
    p.block(x, 0.68, 1.359, 0.58, 0.28, 0.032, t.paint)
    const tube = (a, b, r, c, r2 = r) => p.rod(vec(x, 0.76, a), vec(x, 0.76, b), r, c, 12, r2)
    tube(-1.29, -2.11, 0.292, steel, 0.219)
    tube(-1.54, -1.92, 0.283, t.band, 0.255)
    tube(-2.05, -3.79, 0.164, black, 0.106)
    tube(-2.25, -2.5, 0.183, trim)
    tube(-3.47, -3.94, 0.16, steel)
    tube(-3.94, -3.97, 0.121, recess)
    for (let i = 0; i < 3; i++) p.block(x, 0.76, -3.56 - i * 0.115, 0.327, 0.112, 0.058, black)
  }
  const turret = p.finish(),
    muzzle = new THREE.Object3D()
  turret.position.y = 1.55
  turret.name = 'turret'
  muzzle.position.set(0, 0.76, -3.96)
  muzzle.name = 'muzzle'
  turret.add(muzzle)
  return turret
}

function airfield(k, t) {
  base(k, 22, 18, 0.86)
  // Individual concrete bays with a sealed expansion joint.
  k.block(0, 0.282, 0, 21.18, 0.04, 17.26, footing, 0.51)
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 6; j++) {
      const tint = [0x7b7c71, 0x868578, 0x777970, 0x838478][(k.rnd() * 4) | 0]
      k.block((i - 3.5) * 2.61, 0.318, (j - 2.5) * 2.81, 2.584, 0.045, 2.78, tint)
    }
  k.drum(0, 0.363, 0, 6.37, 0.043, steel, 48)
  k.circle(0, 0.392, 0, 6.23, 0.186, white, 56)
  k.circle(0, 0.394, 0, 5.65, 0.108, t.band, 56)
  k.mark(9, 0, 0.41, 0, 3.47, 5.82, 'top', t.band)
  k.mark(8, 0, 0.408, 3.98, 1.95, 1.32)
  k.mark(3, 0, 0.41, -3.84, 1.92, 1.28)
  for (let j = 0; j < 16; j++) {
    const a = (j * tau) / 16,
      x = Math.cos(a) * 6.47,
      z = Math.sin(a) * 6.47
    k.drum(x, 0.393, z, 0.19, 0.099, black, 8)
    k.light(x, 0.47, z, 0.22, 0.074, 0.22, j % 4 === 0 ? red : lamp)
  }
  for (const s of [-1, 1]) {
    k.block(s * 6.93, 0.36, 0, 0.132, 0.026, 15.36, t.band)
    k.block(0, 0.355, s * 7.73, 13.94, 0.025, 0.133, white)
    for (let i = -7; i <= 7; i++) {
      if (Math.abs(i) < 2) continue
      k.block(i * 0.79, 0.36, s * 7.08, 0.37, 0.027, 0.928, white)
    }
    for (const j of [0, 1]) {
      const z = s * (6.53 + 0.48 * j)
      for (let r of [-1, 1]) {
        k.face(
          [
            vec(0, 0.389, z),
            vec(r * 0.98, 0.389, z + s * 0.41),
            vec(r * 0.98, 0.389, z + s * 0.66),
            vec(0, 0.389, z + s * 0.25),
          ],
          vec(0, 1, 0),
          t.band,
        )
      }
    }
    for (let j = -3; j <= 3; j++) {
      k.block(7.99 * s, 0.36, j * 1.82, 0.3, 0.026, 1.01, white)
      k.light(s * 9.95, 0.427, j * 2.48, 0.18, 0.18, 0.18, 0x81c7ff)
    }
  }
  // Compact operations tower on the eastern apron, with a clear central approach.
  k.block(8.92, 1.73, 4.56, 3.12, 2.76, 6.68, t.dark, 0.26)
  k.block(8.92, 3.07, 4.56, 3.22, 0.27, 6.79, t.band, 0.26)
  k.block(8.92, 3.25, 4.56, 3.34, 0.16, 6.93, t.light, 0.26)
  k.block(8.92, 3.84, 5.52, 2.54, 1.11, 3.18, t.paint, 0.23)
  k.block(8.92, 4.41, 5.52, 3.41, 0.22, 4.1, t.edge, 0.27)
  windows(k, 8.92, 4.52, 5.52, 3.04, 3.72, 1.21, 0.31)
  k.block(8.92, 5.83, 5.52, 3.51, 0.25, 4.37, t.edge, 0.3)
  k.block(8.92, 6.01, 5.52, 3.39, 0.151, 4.21, t.light, 0.31)
  k.mark(3, 8.92, 6.11, 5.52, 2.42, 2.55)
  antenna(k, 9.87, 6.05, 7, 2.34)
  antenna(k, 9.37, 6.05, 7, 1.42)
  fan(k, 8.92, 3.33, 2.56, 0.94)
  for (let j = 0; j < 4; j++) {
    k.block(7.34, 2.13, 2.15 + j * 1.53, 0.085, 0.8, 1.27, black)
    k.block(7.28, 2.13, 2.15 + j * 1.53, 0.037, 0.64, 1.08, blue, 0, 0, 1)
  }
  k.block(8.96, 1.58, 1.19, 1.58, 2.5, 0.06, black)
  k.block(8.96, 1.55, 1.143, 1.41, 2.38, 0.061, t.paint)
  k.light(8.96, 2.93, 1.12, 0.98, 0.11, 0.076)
  // Fabric windsock on a steel mast.
  k.drum(9.15, 0.77, -6.99, 0.34, 0.86, t.dark, 10)
  k.drum(9.15, 2.96, -6.99, 0.08, 5.27, alloy, 8, 0.046)
  k.light(9.15, 5.65, -6.99, 0.14, 0.14, 0.14, red)
  const at = (i) => vec(9.15 - 0.52 * i, 5.27 - 0.11 * i - 0.023 * i * i, -6.99 + 0.27 * i)
  for (let i = 0; i < 5; i++)
    k.rod(at(i), at(i + 1), 0.436 - i * 0.059, i % 2 === 0 ? 0xef612c : white, 10, 0.377 - i * 0.059)
  // Outboard service equipment and fuel storage.
  for (let j = 0; j < 2; j++) {
    const z = 6.24 - j * 2.37
    k.block(-8.82, 0.51, z, 2.93, 0.31, 2.12, t.edge)
    k.rod(vec(-9.92, 1.52, z), vec(-7.72, 1.52, z), 0.85, alloy, 16)
    for (const s of [-1, 1]) {
      k.rod(vec(-8.82 + s * 0.61, 1.52, z), vec(-8.82 + s * 0.79, 1.52, z), 0.89, t.band, 16)
      k.block(-8.82 + s * 0.7, 0.88, z, 0.29, 0.57, 1.87, t.dark)
    }
  }
  guard(k, -10.24, 0.36, 2.64, 0, 1, 5.28, 0.78, t.band)
}

function barracks(k, t) {
  base(k, 12, 10, 0.52)
  const mid = -1.28
  k.block(mid, 0.37, 0, 6.94, 0.22, 8.15, footing, 0.14)
  k.block(mid, 0.53, 0, 6.79, 0.15, 8.04, t.edge, 0.09)

  // Stretched field canvas, with a shallow sag between each pair of steel bows.
  const arch = (i, z, slack = 0) => {
    const a = (Math.PI * i) / 16
    return vec(mid + (3.28 - slack) * Math.cos(a), 0.53 + (3.78 - slack) * Math.sin(a), z)
  }
  for (let i = 0; i < 16; i++) {
    const out = arch(i + 0.5, 0).sub(vec(mid, 0.53, 0))
    for (let j = 0; j < 5; j++) {
      const z = j * 1.56 - 3.9
      const tint = (i === 4 || i === 11) && j !== 2 ? t.band : i === 0 || i === 15 ? t.edge : t.paint
      const a = arch(i, z),
        b = arch(i + 1, z)
      const c = arch(i, z + 0.78, 0.063),
        d = arch(i + 1, z + 0.78, 0.063)
      k.face([a, b, d, c], out, tint, 0, [0.76, 0.76, 1, 1])
      k.face([c, d, arch(i + 1, z + 1.56), arch(i, z + 1.56)], out, tint, 0, [1, 1, 0.76, 0.76])
    }
    for (let j = 0; j <= 5; j++) {
      const z = j * 1.56 - 3.9
      k.rod(arch(i, z), arch(i + 1, z), 0.054, j % 5 ? t.dark : t.light, 5)
    }
    for (const s of [-1, 1]) {
      k.face(
        [arch(i, 3.9 * s), arch(i + 1, 3.9 * s), vec(mid, 0.53, s * 3.9)],
        vec(0, 0, s),
        t.dark,
        0,
        [1, 1, 0.48],
      )
    }
  }
  for (const s of [-1, 1]) {
    const z = 3.95 * s
    // Recessed double entrance with side windows and a rolled canvas flap.
    k.block(mid, 1.64, z, 1.96, 2.29, 0.11, recess)
    for (const side of [-1, 1]) {
      const x = mid + 1.98 * side
      k.block(x, 1.72, z, 1.16, 0.78, 0.08, black)
      k.block(x, 1.72, z + s * 0.05, 0.98, 0.61, 0.042, blue, 0, 0, 1)
      k.block(x, 1.72, z + s * 0.08, 0.058, 0.61, 0.038, trim)
      k.block(x, 1.72, z + s * 0.08, 0.98, 0.046, 0.038, trim)
      k.rod(vec(x - 0.64, 2.18, z), vec(x + 0.64, 2.18, z), 0.09, t.light, 8)
      k.block(mid + side * 1.05, 1.66, z + s * 0.08, 0.14, 2.36, 0.17, t.light)
      k.block(mid + side * 0.45, 1.61, z + s * 0.064, 0.84, 2.14, 0.07, t.paint)
      k.block(mid + side * 0.45, 1.06, z + s * 0.111, 0.84, 0.11, 0.028, t.band)
      k.block(mid + side * 0.15, 1.58, z + s * 0.129, 0.074, 0.35, 0.068, black)
    }
    k.block(mid, 3.37, z, 2.78, 0.56, 0.12, t.edge, 0.04)
    k.mark(14, mid, 3.37, z + s * 0.075, 2.38, 0.46, s > 0 ? 'back' : 'front')
    k.rod(vec(mid - 1.22, 2.83, z), vec(mid + 1.22, 2.83, z), 0.16, t.light, 12)
    k.light(mid, 2.68, z + s * 0.095, 0.73, 0.066, 0.08)
    k.block(mid, 0.4, z + s * 0.23, 2.33, 0.25, 0.52, steel)
    k.block(mid, 0.32, z + s * 0.62, 2.33, 0.12, 0.32, trim)
    for (let j = 0; j < 4; j++) {
      const zz = j * 1.56 - 2.34
      k.rod(arch(s === 1 ? 3 : 13, zz), vec(mid + s * 3.94, 0.29, zz), 0.022, alloy, 5)
      k.drum(mid + s * 3.94, 0.34, zz, 0.066, 0.17, steel, 6)
    }
  }
  // A hooded ridge vent and stencilled roof identifier.
  k.block(mid, 4.29, 0, 1.38, 0.26, 2.23, t.edge, 0.11)
  k.block(mid, 4.46, 0, 1.55, 0.15, 2.36, t.light, 0.12, 0.07)
  k.mark(15, mid, 4.55, 0, 1.25, 1.88, 'top', t.edge)
  for (const s of [-1, 1])
    for (let j = -3; j <= 3; j++) k.block(mid + 0.69 * s, 4.298, j * 0.27, 0.04, 0.18, 0.04, trim)

  // Supply yard, stores, pull-up bars and a row of staggered sandbags.
  pole(k, 2.9, 0.27, -4.07, 5.28, t)
  for (const [x, z, tier] of [
    [3.53, -2.57, 0],
    [4.86, -2.57, 0],
    [4.24, -2.57, 1],
    [4.86, -1.45, 0],
  ]) {
    const y = 0.66 + tier * 0.79
    k.block(x, y, z, 1.26, 0.75, 1, t.dark, 0.045)
    k.block(x, y + 0.27, z, 1.28, 0.13, 1.03, t.light, 0.035)
    for (const side of [-1, 1]) k.block(x + side * 0.4, y, z, 0.076, 0.79, 1.07, black)
    k.mark(15, x, y, z - 0.514, 0.42, 0.23, 'front', white)
  }
  for (const x of [3.15, 4.97]) {
    for (const z of [0.13, 2.88]) {
      k.drum(x, 1.54, z, 0.065, 2.56, trim, 7)
      k.drum(x, 0.63, z, 0.13, 0.72, t.band, 8)
    }
    k.rod(vec(x, 2.81, 0.13), vec(x, 2.81, 2.88), 0.061, steel, 6)
  }
  for (let j = 0; j < 6; j++) {
    const z = 0.14 + j * 0.546
    k.rod(vec(3.15, 2.81, z), vec(4.97, 2.81, z), 0.039, alloy, 6)
  }
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 4; j++) {
      k.block(
        2.68 + j * 0.74 + (i % 2) * 0.29,
        0.4 + i * 0.24,
        4.17,
        0.736,
        0.269,
        0.54,
        (i + j) % 2 ? 0x958565 : 0xb09d75,
        0.073,
        0.042,
      )
    }
}

function weaponMount(k, height, reach, muzzleY) {
  const turret = k.finish()
  turret.name = 'turret'
  turret.position.y = height
  const muzzle = new THREE.Object3D()
  muzzle.name = 'muzzle'
  muzzle.position.set(0, muzzleY, -reach)
  turret.add(muzzle)
  return turret
}

function bunker(k, t) {
  base(k, 7, 6, 0.82)
  k.block(0, 0.87, 0, 6.78, 1.23, 5.77, footing, 0.96, 0.32)
  k.block(0, 1.55, 0, 6.27, 0.31, 5.22, t.edge, 0.9)
  k.block(0, 1.97, 0, 6.38, 0.54, 5.34, slab, 0.94, 0.19)
  k.drum(0, 2.27, 0, 2.24, 0.18, steel, 16)
  k.drum(0, 2.38, 0, 2.03, 0.14, black, 16)
  for (const s of [-1, 1]) {
    for (let i = -1; i <= 1; i++) {
      k.block(i * 1.44, 1.54, s * 2.62, 1.21, 0.22, 0.05, recess)
      k.block(i * 1.44, 1.73, s * 2.64, 1.29, 0.11, 0.19, t.dark)
      k.block(s * 3.16, 1.55, i * 1.12, 0.09, 0.21, 0.93, recess)
      k.block(s * 3.23, 0.87, i * 1.12, 0.33, 1.18, 0.24, slab, 0.042, 0.067)
      k.block(s * 3.225, 1.16, i * 1.12, 0.31, 0.24, 0.2, t.band)
    }
    k.block(s * 1.81, 1.99, 0, 0.38, 0.56, 5.28, t.band, 0.036, 0.067)
    k.light(s * 2.31, 2.31, 1.49, 0.13, 0.14, 0.13, red)
  }
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 6; i++) {
      k.block(
        -1.97 + 0.733 * i + 0.24 * (j % 2),
        0.39 + j * 0.234,
        -2.73,
        0.724,
        0.26,
        0.47,
        (i + j) % 2 ? 0xa29273 : 0x827457,
        0.068,
        0.036,
      )
    }
  k.block(0, 0.91, 2.754, 1.65, 1.38, 0.29, t.dark, 0.064)
  k.block(0, 0.83, 2.913, 1.37, 1.13, 0.047, t.paint)
  railHazard(k, 0, 1.49, 2.922, 1.54, 0.16, 1, t.band)
  const p = new Kit()
  p.block(0, 0.25, 0, 3.85, 0.52, 3.65, t.dark, 0.92, 0.08)
  p.block(0, 0.67, 0, 3.51, 0.39, 3.36, black, 0.86)
  p.block(0, 1.02, 0, 3.94, 0.42, 3.74, t.paint, 0.89, 0.23)
  p.block(0, 1.215, 0, 3.31, 0.14, 3.07, t.light, 0.73, 0.085)
  p.drum(0, 1.32, 0.25, 0.77, 0.09, steel, 16)
  p.drum(0, 1.376, 0.25, 0.68, 0.066, t.paint, 16)
  p.mark(6, 0, 1.42, 0.25, 0.86, 0.75)
  for (const side of [-1, 1]) {
    p.block(side * 1.08, 1.267, 0, 0.29, 0.059, 2.55, t.band)
    p.block(side * 1.68, 0.66, 0.23, 0.21, 0.47, 1.05, t.dark)
    p.block(side * 1.81, 0.66, 0.23, 0.08, 0.33, 0.58, t.band)
    const x = 0.37 * side
    p.block(x, 0.62, -1.71, 0.64, 0.51, 0.61, steel, 0.08, 0.043)
    const gun = (a, b, r, c) => p.rod(vec(x, 0.66, -a), vec(x, 0.66, -b), r, c, 9)
    gun(1.9, 3.41, 0.086, black)
    gun(2.0, 2.67, 0.14, t.dark)
    for (let j = 0; j < 4; j++) gun(2.08 + 0.15 * j, 2.12 + 0.15 * j, 0.153, steel)
    gun(3.17, 3.49, 0.12, trim)
    gun(3.47, 3.515, 0.087, recess)
  }
  return weaponMount(p, 2.43, 3.52, 0.66)
}

function sam(k, t) {
  base(k, 7, 7, 0.72)
  k.block(0, 0.49, 0, 6.28, 0.46, 6.28, t.dark, 0.57, 0.11)
  k.drum(0, 0.8, 0, 2.77, 0.23, steel, 20)
  k.drum(0, 0.96, 0, 2.51, 0.12, t.band, 20)
  k.drum(0, 1.11, 0, 2.39, 0.23, black, 20)
  for (let i = 0; i < 20; i++) {
    const a = ((i + 0.5) * tau) / 20
    k.drum(2.61 * Math.cos(a), 0.95, 2.61 * Math.sin(a), 0.085, 0.09, alloy, 6)
  }
  for (const side of [-1, 1]) {
    railHazard(k, 0, 0.48, 3.15 * side, 4.92, 0.28, side, t.band)
    for (const s of [-1, 1]) {
      k.block(2.46 * side, 0.97, 2.35 * s, 0.78, 0.55, 1.21, t.paint, 0.1)
      k.light(2.46 * side, 1.31, 2.56 * s, 0.25, 0.12, 0.19, red)
      for (let j = 0; j < 4; j++) k.block(2.46 * side, 1.25, s * (1.96 + j * 0.124), 0.56, 0.046, 0.069, steel)
    }
  }
  const p = new Kit()
  p.drum(0, 0.15, 0, 2.16, 0.32, t.paint, 20, 1.97)
  p.block(0, 1.28, 0.35, 1.75, 2.17, 2.13, t.dark, 0.23, 0.18)
  p.block(0, 2.02, 0.35, 1.54, 0.51, 1.91, t.band, 0.21, 0.07)
  p.rod(vec(-2.35, 2.28, 0), vec(2.35, 2.28, 0), 0.41, steel, 12)
  p.drum(0, 2.92, 0.76, 0.18, 1.27, trim, 10)
  p.block(0, 3.79, 0.81, 1.07, 0.97, 0.51, t.light, 0.06, 0.04)
  p.block(0, 3.79, 0.54, 0.94, 0.86, 0.06, t.edge)
  for (let j = 0; j < 5; j++) p.block(0, 3.49 + 0.15 * j, 0.49, 0.83, 0.082, 0.051, steel)
  p.light(0, 4.35, 0.8, 0.15, 0.15, 0.14, red)
  // Launch tubes and their overlapping protective collars tilt together.
  const at = (x, y, d) => vec(x, y + 0.56 * d, -0.8285 * d)
  for (const side of [-1, 1]) {
    p.rod(vec(side * 1.46, 0.26, 1.22), vec(side * 1.46, 1.96, -0.37), 0.18, trim, 8)
    for (const [offset, h] of [
      [1.02, 2.14],
      [1.93, 2.14],
      [1.475, 3.08],
    ]) {
      const x = offset * side
      const tube = (a, b, r, c) => p.rod(at(x, h, a), at(x, h, b), r, c, 12)
      tube(-2.46, 2.52, 0.427, t.paint)
      for (const d of [-2.46, -1.05, 0.73, 2.36]) tube(d, d + 0.137, 0.465, steel)
      tube(1.67, 2.06, 0.445, t.band)
      tube(-2.51, -2.46, 0.36, black)
      tube(2.52, 2.57, 0.38, t.edge)
      tube(2.57, 2.6, 0.3, t.light)
    }
    for (const d of [-1.05, 0.73]) {
      p.rod(at(0.66 * side, 2.27, d), at(1.38 * side, 3.37, d), 0.077, steel, 6)
      p.rod(at(2.29 * side, 2.27, d), at(1.57 * side, 3.37, d), 0.077, steel, 6)
    }
  }
  const mount = weaponMount(p, 1.22, 2.16, 4.54)
  mount.getObjectByName('muzzle').position.x = 1.475
  return mount
}

export function makeBase(kind, team = 0) {
  const key = kind + team
  if (!prototypes.has(key)) {
    const k = new Kit()
    const build = { hq, factory, power, sentry, airfield, barracks, bunker, sam }[kind]
    if (!build) throw new Error('Unknown building: ' + kind)
    const assembly = build(k, teams[team])
    const model = k.finish()
    if (assembly) model.add(assembly)
    prototypes.set(key, model)
  }
  const root = prototypes.get(key).clone()
  return {
    root,
    radar: root.getObjectByName('radar'),
    turret: root.getObjectByName('turret'),
    muzzle: root.getObjectByName('muzzle'),
  }
}

export { Kit, base, guard, railHazard, fan, teams }
