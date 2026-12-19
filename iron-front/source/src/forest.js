// Mountain woodland. The near canopy is made of individual, articulated boughs.
// Only the tree line outside the battlefield uses whole-tree cutouts.
import * as THREE from 'three'

const tau = 2 * Math.PI
const vec = (x, y, z) => new THREE.Vector3(x, y, z)
const radial = (theta, r, y) => vec(Math.cos(theta) * r, y, Math.sin(theta) * r)
const clamp = (n) => Math.min(1, Math.max(0, n))
const color = (hex) => new THREE.Color(hex)

function randomStream(seed) {
  let s = 1779033703
  for (const c of String(seed)) s = Math.imul(s ^ c.charCodeAt(0), 3432918353)
  return () => {
    s |= 0
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function canvas(w = 512, h = 512) {
  const layer = document.createElement('canvas')
  layer.width = w
  layer.height = h
  return layer.getContext('2d')
}

function texture(ctx) {
  const map = new THREE.CanvasTexture(ctx.canvas)
  map.colorSpace = THREE.SRGBColorSpace
  return map
}

function line(ctx, x, y, u, v, width, fill) {
  ctx.strokeStyle = fill
  ctx.lineWidth = width
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(u, v)
  ctx.stroke()
}

function tone(value, yellow = 0) {
  const c = Math.floor(value)
  return `rgb(${c},${c - yellow * 0.26},${c - yellow})`
}

// An entire branch with an asymmetric central leader, secondary shoots and
// sprays of needles. Lighter tips and deep interior shade survive mipmapping.
function firImage(rnd) {
  const c = canvas()
  const spray = (x, y, a, len, value) => {
    const dx = Math.cos(a),
      dy = Math.sin(a)
    line(c, x, y, x + len * dx * 0.94, y + len * dy * 0.94, 3.6, tone(value * 0.72))
    for (let j = 0; j < len * 0.5; j++) {
      const t = rnd() * 0.85
      const dir = a + (rnd() * 0.72 + 0.54) * (j % 2 ? 1 : -1)
      const w = 4 + rnd() * 10 * (1 - t * 0.62)
      const p = x + t * len * dx,
        q = y + t * len * dy
      line(
        c,
        p,
        q,
        p + Math.cos(dir) * w,
        q + Math.sin(dir) * w,
        1.1 + rnd() * 2.2,
        tone(value * (0.75 + rnd() * 0.5), 14),
      )
    }
  }

  c.lineCap = 'round'
  line(c, 0, 253, 474, 261, 6, '#968d7e')
  for (let side of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const t = (i + rnd()) / 12
      const x = 10 + t * 434,
        y = 255 + Math.sin(t * 8) * 6
      const dx = (58 + 82 * (1 - t)) * (0.66 + rnd() * 0.4)
      const dy = side * (20 + (1 - t) * (150 + 52 * rnd()))
      const angle = Math.atan2(dy, dx)
      line(c, x, y, x + dx, y + dy, 5, '#93927f')
      for (let j = 0; j < 16; j++) {
        const p = (j + rnd()) / 16
        spray(
          x + dx * p,
          y + dy * p,
          angle + (j % 2 ? 1 : -1) * (0.46 + rnd() * 0.6),
          15 + (1 - t * 0.6) * (1 - p * 0.55) * (25 + rnd() * 43),
          132 + p * 57 + t * 43 + rnd() * 30,
        )
      }
    }
  }
  spray(433, 257, 0.08, 69, 248)
  return c
}

// Broadleaf cards are directional like the pine cards, growing left to right.
function leafImage(rnd) {
  const c = canvas()
  const leaves = []
  function shoot(x, y, angle, len, depth) {
    const X = x + Math.cos(angle) * len,
      Y = y + Math.sin(angle) * len
    line(c, x, y, X, Y, 1.1 + depth, '#918376')
    if (depth) {
      for (let j = 0; j < 4; j++) {
        const t = 0.24 + 0.23 * j + rnd() * 0.07
        const a = angle * 0.76 + (0.46 + rnd() * 0.76) * (j % 2 ? 1 : -1)
        shoot(x + (X - x) * t, y + (Y - y) * t, a, len * (0.43 + rnd() * 0.26), depth - 1)
      }
      return
    }
    for (let j = 0; j < 8; j++) {
      const r = Math.sqrt(rnd()),
        a = rnd() * tau
      leaves.push([X + r * Math.cos(a) * 37, Y + r * Math.sin(a) * 31, rnd() * tau, 4.6 + rnd() * 7.2])
    }
  }
  shoot(0, 256, 0, 270, 3)
  shoot(34, 256, -0.41, 192, 3)
  shoot(12, 256, 0.48, 209, 3)
  for (const [x, y, a, r] of leaves) {
    const e = clamp((248 - Math.abs(y - 256)) / 32) * clamp((510 - x) / 45)
    if (rnd() > e) continue
    c.beginPath()
    c.ellipse(x, y, r, r * (0.37 + rnd() * 0.32), a, 0, tau)
    c.fillStyle = tone(115 + x * 0.119 + rnd() * 94, rnd() * 44)
    c.fill()
  }
  return c
}

function grassImage(rnd) {
  const c = canvas(512, 256)
  for (let i = 0; i < 7; i++) {
    const x = 96 + 49 * i + rnd() * 18
    const height = (137 + rnd() * 95) * (1 - 0.2 * Math.abs(i - 3))
    for (let j = 0; j < 35; j++) {
      const start = x + (rnd() - 0.5) * 67
      const dx = (rnd() - 0.5) * 157 + (start - x) * 0.8
      const dy = height * (0.33 + rnd() * 0.67) * (1 - 0.0037 * Math.abs(dx))
      c.beginPath()
      c.moveTo(start, 255)
      c.quadraticCurveTo(start + dx * 0.25, 254 - dy * 0.73, start + dx, 256 - dy)
      c.quadraticCurveTo(start + dx * 0.25 + 3, 254 - dy * 0.73, start + 2 + rnd() * 4, 255)
      c.fillStyle = tone(126 + rnd() * 120, 25 * rnd())
      c.fill()
      if (rnd() < 0.065) {
        line(c, start, 256, start + dx * 0.33, 247 - dy * 1.22, 1.3, '#cfc2a3')
        line(c, start + dx * 0.33, 247 - dy * 1.22, start + dx * 0.38, 227 - dy * 1.22, 3.5, '#fff6d4')
      }
    }
  }
  return c
}

function distantImage(branch, rnd) {
  const c = canvas(256, 512)
  line(c, 127, 512, 131, 44, 13, '#6f5d4a')
  for (let i = 0; i < 60; i++) {
    const f = i / 60
    const w = (1 - f) ** 0.78 * (81 + rnd() * 48) + 10
    c.save()
    c.translate(129, 382 - f * 360)
    c.scale(i % 2 === 1 ? -1 : 1, 1)
    c.rotate(0.34 - f * 0.59 + rnd() * 0.49)
    c.drawImage(branch.canvas, -3, -w * 0.48, w, w * 0.96)
    c.restore()
  }
  return c
}

function barkImage(rnd) {
  const c = canvas(256, 512)
  c.fillStyle = '#ac9b8b'
  c.fillRect(0, 0, 256, 512)
  for (let i = 0; i < 10000; i++) {
    const x = rnd() * 256,
      y = rnd() * 560
    line(c, x, y, x + rnd() * 3 - 1.5, y - 2 - rnd() * 36, 0.8 + rnd() * 4, tone(75 + rnd() * 156, 26))
  }
  return c
}

function graniteImage(rnd) {
  const c = canvas()
  const pixels = c.createImageData(512, 512)
  const noise = new Float32Array(512 * 512)
  for (let s = 4; s <= 512; s *= 2) {
    const values = Float32Array.from({ length: s * s }, () => rnd() - 0.5)
    for (let y = 0, i = 0; y < 512; y++) {
      const v = (y * s) / 512,
        b = Math.floor(v),
        t = v - b
      const y0 = b * s,
        y1 = ((b + 1) % s) * s
      for (let x = 0; x < 512; x++, i++) {
        const u = (x * s) / 512,
          a = Math.floor(u),
          w = u - a,
          a1 = (a + 1) % s
        const lo = values[y0 + a] * (1 - w) + values[y0 + a1] * w
        const hi = values[y1 + a] * (1 - w) + values[y1 + a1] * w
        noise[i] += (lo * (1 - t) + hi * t) * (s > 128 ? 59 : 33)
      }
    }
  }
  for (let i = 0; i < noise.length; i++) {
    const value = 191 + noise[i] - 34 * Math.exp(-Math.abs(noise[i] + 24) / 2.5)
    pixels.data.set([value, value, value * 0.97, 255], i * 4)
  }
  c.putImageData(pixels, 0, 0)
  return c
}

// Each species has a small indexed model shared by every instance.
class Form {
  constructor() {
    this.p = []
    this.n = []
    this.uv = []
    this.c = []
    this.index = []
  }
  vertex(p, n, u, v, tint) {
    this.p.push(p.x, p.y, p.z)
    this.n.push(n.x, n.y, n.z)
    this.uv.push(u, v)
    this.c.push(tint.r, tint.g, tint.b)
  }
  quad() {
    const i = this.p.length / 3 - 4
    this.index.push(i, i + 1, i + 2, i + 2, i + 1, i + 3)
  }
  mesh() {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3))
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2))
    g.setIndex(this.index)
    return g
  }
  stem(a, b, r1, r2, n) {
    const axis = b.clone().sub(a).normalize()
    const across = vec(1, 0, 0).cross(axis).normalize()
    for (let i = 0; i <= n; i++) {
      const dir = across.clone().applyAxisAngle(axis, (-i * tau) / n)
      for (const [p, r] of [
        [a, r1],
        [b, r2],
      ]) {
        const c = color(0x978778).multiplyScalar(0.48 + 0.52 * clamp(p.y / 2))
        this.vertex(p.clone().addScaledVector(dir, r), dir, i / n, p.y * 0.48, c)
      }
      if (i) this.quad()
    }
  }
  frond(origin, a, reach, rise, width, roll, shade, frost) {
    const axis = radial(a, reach, rise)
    const lateral = radial(a + Math.PI / 2, width * 0.5, 0).applyAxisAngle(axis.clone().normalize(), roll)
    // Fold the side shoots downward at their spine, varying the angle by
    // branch. This forms a volume from overhead and at driver height.
    const droop = width * (0.14 + 0.045 * Math.sin(a * 5))
    for (const k of [-1, 0, 1]) {
      for (const t of [0, 1]) {
        const p = origin.clone().addScaledVector(axis, t).addScaledVector(lateral, k)
        p.y += droop * (k ? -0.88 : 0.12)
        const n = radial(a, 0.78, (k ? 0.52 : 0.98) + rise * 0.15)
          .addScaledVector(lateral, k * 0.64)
          .normalize()
        const light = (t ? 1.45 : 0.55) * shade * (k ? 0.82 : 1.11)
        const c = color(0xffffff).multiplyScalar(light)
        // The frost layer catches on upturned sprays and outer branch tips.
        if (frost) c.multiply(color(0xffe4d8)).multiplyScalar(t ? 4.4 : 1.65)
        this.vertex(p, n, t, 0.5 + 0.5 * k, c)
      }
      if (k >= 0) this.quad()
    }
  }
  upright(origin, angle, width, height, shade, tilt = 0) {
    for (const y of [0, height]) {
      for (const i of [-1, 1]) {
        const p = radial(angle, i * width * 0.5, y)
          .add(origin)
          .add(radial(angle + Math.PI * 0.5, tilt * y, 0))
        const n = radial(angle, i * 0.55, 0.78).normalize()
        this.vertex(p, n, (i + 1) * 0.5, y / height, color(0xffffff).multiplyScalar(y ? 1.36 : shade))
      }
    }
    this.quad()
  }
}

function spruce(rnd, frost) {
  const trunk = new Form(),
    crown = new Form()
  trunk.stem(vec(0, -0.65, 0), vec(0, 3.25, 0), 0.26, 0.15, 8)
  trunk.stem(vec(0, 3.25, 0), vec(0, 9.8, 0), 0.15, 0.028, 6)
  for (let i = 0; i < 51; i++) {
    const t = i / 51
    const a = i * 2.4 + rnd() * 0.46
    const origin = vec(0, 1.73 + t * 8 + rnd() * 0.25, 0)
    const l = (0.3 + (1 - t) ** 0.83 * 2.84) * (0.76 + rnd() * 0.39)
    const rise = (-0.2 + t * 0.4 + (rnd() - 0.5) * 0.4) * l + t ** 4 * 0.55
    const roll = rnd() * 1.1 - 0.55
    const shade = (0.87 + 0.71 * t) * (0.81 + rnd() * 0.46)
    crown.frond(origin, a, l, rise, l * 1.13, roll, shade, frost && rnd() < 0.54)
    crown.frond(origin, a, l * 0.92, rise - 0.2, l * 0.77, roll + 1.4, shade * 0.89, false)
  }
  return [trunk.mesh(), crown.mesh()]
}

function hardwood(rnd) {
  const trunk = new Form(),
    crown = new Form()
  const fork = vec(0.12, 2.32, -0.16)
  trunk.stem(vec(0, -0.68, 0), fork, 0.32, 0.21, 9)
  for (let i = 0; i < 6; i++) {
    const a = (tau * i) / 6 + rnd() * 0.5
    const mid = radial(a, 0.95 + rnd() * 0.35, 3.72 + i * 0.49)
    trunk.stem(fork, mid, 0.14, 0.073, 5)
    for (let j = 0; j < 3; j++) {
      const b = a + (j - 1) * 0.82 + rnd() * 0.35
      const end = mid.clone().add(radial(b, 1.5 - 0.17 * i + rnd() * 0.45, 0.5 + rnd() * 1.23))
      trunk.stem(mid, end, 0.078, 0.024, 4)
      for (let k = 0; k < 3; k++) {
        const p = end.clone().lerp(mid, 0.37)
        const heading = b + k * 0.63 - 0.74
        crown.frond(
          p,
          heading,
          2.46 - i * 0.16 + rnd() * 0.68,
          0.22 + rnd() * 2,
          3.68,
          k * 0.97 - 1,
          0.68 + i * 0.06 + rnd() * 0.34,
          false,
        )
      }
    }
  }
  for (let i = 0; i < 10; i++)
    crown.frond(vec(0, 6.72, 0), i * 2.4, 1.76, 2.54 + rnd(), 3.5, rnd() * 2 - 1, 1.28, false)
  return [trunk.mesh(), crown.mesh()]
}

function understory() {
  const form = new Form()
  for (let i = 0; i < 9; i++) {
    form.frond(vec(0, -0.05, 0), i * 2.4, 0.94 - i * 0.087, 0.43 + i * 0.091, 1.12, (i % 2) - 0.5, 0.94, false)
  }
  return form.mesh()
}

function grassTuft(rnd) {
  const form = new Form()
  for (let i = 0; i < 4; i++) {
    const a = i * 2.4
    form.upright(
      radial(a, 0.04 + i * 0.115, -0.14),
      a - 1.3,
      0.72 + rnd() * 0.59,
      0.48 + rnd() * 0.36,
      0.58,
      0.32 + rnd() * 0.62,
    )
  }
  return form.mesh()
}

function treeLine() {
  const form = new Form()
  for (let i = 0; i < 3; i++) form.upright(vec(0, -1.6, 0), (i * Math.PI) / 3, 5.6, 11.9, 0.42)
  return form.mesh()
}

function outcrop(rnd, detail, snowy) {
  const g = new THREE.IcosahedronGeometry(1, detail)
  const p = g.attributes.position
  const cap = 0.54 + rnd() * 0.32
  const k = rnd() * 8
  const cols = [],
    uv = []
  const points = []
  for (let i = 0; i < p.count; i++) {
    const v = vec().fromBufferAttribute(p, i)
    const noise = Math.sin(v.x * 9 + v.y * 6 + k) * Math.cos(v.z * 7 - v.x * 3)
    v.multiplyScalar(1 + noise * 0.092)
    v.x = Math.max(-0.88, Math.min(v.x, 0.77 - v.y * 0.15)) + 0.28 * v.y
    v.z = Math.max(-0.8, Math.min(v.z, 0.84 + v.y * 0.24))
    v.y = Math.min(v.y, cap + v.x * 0.23 - v.z * 0.1 + noise * 0.028)
    points.push(v)
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  const n = g.attributes.normal
  for (let i = 0; i < p.count; i++) {
    const v = points[i],
      nf = vec().fromBufferAttribute(n, i)
    if (Math.abs(nf.y) > 0.58) uv.push(v.x, v.z)
    else if (Math.abs(nf.z) > 0.6) uv.push(v.x, v.y)
    else uv.push(v.z, v.y)
    const steepness = clamp(nf.y * 2.8 - 1.5)
    const patina = steepness * clamp(0.46 + Math.sin(v.x * 9 + v.z * 6) * 0.44)
    const c = color(0xffffff).lerp(color(0x818a57), snowy ? 0 : patina)
    c.multiplyScalar((0.46 + 0.54 * clamp(v.y + 0.36)) * (1 + (snowy ? 0.78 : 0) * steepness))
    cols.push(c.r, c.g, c.b)
    nf.lerp(v.clone().normalize(), 0.22).normalize()
    n.setXYZ(i, nf.x, nf.y, nf.z)
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  return g
}

function foliage(map, wind, movement, cutoff) {
  const material = new THREE.MeshLambertMaterial({
    map,
    vertexColors: true,
    side: THREE.DoubleSide,
    alphaTest: cutoff,
  })
  // Both sides of a leaf spray use its crown normal. Its underside is
  // translucent, so its brightness should not invert as the camera moves.
  material.customProgramCacheKey = () => 'branch-motion-' + movement
  material.onBeforeCompile = (shader) => {
    shader.uniforms.forestTime = wind
    shader.vertexShader =
      'uniform float forestTime;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vec2 originXZ = instanceMatrix[3].xz;
      float gust = sin(dot(originXZ, vec2(0.158, 0.116)) + forestTime * 1.72);
      float sway = sin(dot(position.xz, vec2(2.86, 1.52)) + forestTime * 2.8 + originXZ.y * 0.17);
      transformed.xz += vec2(0.88, 0.48) * max(0.0, position.y) * (${movement.toFixed(5)} * (gust + 0.43 * sway));
    `,
      )
    if (movement > 0.05) {
      shader.vertexShader = shader.vertexShader.replace(
        '#include <project_vertex>',
        `
        float distanceFade = smoothstep(31., 78., distance(cameraPosition, instanceMatrix[3].xyz));
        transformed.y -= distanceFade * .95;
        #include <project_vertex>
      `,
      )
    }
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <map_fragment>',
        `
      diffuseColor *= texture2D(map,vMapUv,-1.1);
      // Mipmaps of sparse foliage average transparent black with the leaf tint.
      diffuseColor.rgb *= min(2.4, 1. / max(.01, diffuseColor.a));
    `,
      )
      .replace(
        '#include <normal_fragment_begin>',
        THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''),
      )
  }
  return material
}

const palette = {
  autumn: {
    evergreen: [0x476043, 0x3b513a, 0x435643, 0x5f703f, 0x516645],
    leaf: [0xbd852e, 0xad582a, 0xdb9b36, 0xc46b25, 0xecac3d, 0x978a37],
    green: [0x81813d, 0x8d8d49, 0x898b49, 0x647237, 0x727f40],
    meadow: [0xa99354, 0x8c833f, 0x90934b, 0xa89958, 0xc0a45e, 0x7a843d],
    stone: [0x958d7d, 0x817c76, 0x85847f, 0x747373, 0x948d81],
    trees: 432,
    rocks: 74,
    fir: 0.67,
  },
  alpine: {
    evergreen: [0x536c65, 0x5d7066, 0x5b7770, 0x567069, 0x566a66],
    leaf: [0xa79670, 0xafa284, 0xb59566],
    green: [0x7b805e, 0x7a8265, 0x686d55, 0x707658],
    meadow: [0xbab694, 0xb2ac84, 0xc8b492, 0xbba886],
    stone: [0x92908d, 0x8b8a88, 0x86888c, 0x929499],
    trees: 455,
    rocks: 84,
    fir: 0.96,
  },
  dry: {
    evergreen: [0x737145, 0x868563, 0x646b45, 0x6f744a],
    leaf: [0xb98c3a, 0xba8c54, 0xa96c31],
    green: [0x998139, 0x99964b, 0x92814e, 0x847e46],
    meadow: [0xd1b470, 0xc6b376, 0xa69050, 0xbe9a5d, 0xc6aa6a],
    stone: [0xab8e73, 0xba947a, 0xa38569, 0x957960, 0xc79b75],
    trees: 174,
    rocks: 148,
    fir: 0.38,
  },
}

export function plantForest(
  scene,
  heightAt,
  clearance,
  seed = 6093,
  biome = 'autumn',
  { half = 175, shift = 0, scale = 1 } = {},
) {
  const density = scale ** 1.35
  const theme = palette[biome] || palette.autumn
  const frost = biome === 'alpine',
    dry = biome === 'dry'
  const rnd = randomStream(seed)
  const pick = (arr) => arr[Math.floor(arr.length * rnd())]
  const extent = (x, z) => Math.max(Math.abs(x), Math.abs(z))
  const place = (span) => (rnd() * 2 - 1) * span
  const wind = { value: 0 }
  const obstacles = [],
    cells = new Map()
  // Reserve trunk spaces and keep clusters permeable to vehicles.
  function reserve(x, z, r, spacing) {
    const u = Math.floor(x / 6),
      v = Math.floor(z / 6)
    for (let i = u - 1; i <= u + 1; i++) {
      for (let j = v - 1; j <= v + 1; j++) {
        const list = cells.get(i * 256 + j)
        if (!list) continue
        for (const obj of list) {
          if ((x - obj.x) ** 2 + (z - obj.z) ** 2 < Math.max(spacing, r + obj.r + 0.28) ** 2) return false
        }
      }
    }
    const obj = { x, z, r }
    const key = u * 256 + v
    if (!cells.has(key)) cells.set(key, [])
    cells.get(key).push(obj)
    if (extent(x, z) <= half) obstacles.push(obj)
    return true
  }

  const pines = [],
    broadleaf = [],
    backdrop = [],
    bushes = [],
    grasses = []
  const rocks = [[], [], []],
    pebbles = []
  // Each entry stores position, yaw, scale and tint. The same transform is
  // shared by a tree's trunk and leaves.
  function put(list, x, z, w, h, d, tint, offset = 0, slope = 0) {
    const tr = new THREE.Matrix4()
    const yaw = tau * rnd()
    tr.makeRotationY(yaw)
    if (slope) {
      const yx = heightAt(x - 0.4, z) - heightAt(x + 0.4, z)
      const yz = heightAt(x, z - 0.4) - heightAt(x, z + 0.4)
      const q = new THREE.Quaternion().setFromUnitVectors(
        vec(0, 1, 0),
        vec(yx * slope, 0.8, yz * slope).normalize(),
      )
      tr.premultiply(new THREE.Matrix4().makeRotationFromQuaternion(q))
    }
    tr.scale(vec(w, h, d))
    tr.setPosition(x, heightAt(x, z) + offset, z)
    list.push({ mat: tr, tint: color(tint).multiplyScalar(0.78 + rnd() * 0.39) })
  }
  function shrub(x, z, size) {
    const w = size * (0.82 + rnd() * 0.64)
    put(bushes, x, z, w, size, w * (0.74 + 0.5 * rnd()), pick(rnd() < 0.14 ? theme.leaf : theme.green), 0, 0.6)
  }
  function tree(x, z, conifer, golden) {
    const h = (0.7 + rnd() * 0.65) * (dry ? 0.79 : 1)
    const w = h ** 0.64 * (0.82 + rnd() * 0.42)
    if (!reserve(x, z, 0.46 * w, conifer ? 3.31 : 4.2)) return false
    put(
      conifer ? pines : broadleaf,
      x,
      z,
      w,
      h,
      w,
      pick(conifer ? theme.evergreen : golden ? theme.leaf : theme.green),
    )
    return true
  }

  for (let i = 0; i < 1500 * density && pines.length + broadleaf.length < theme.trees * density; i++) {
    const x = place(half - 1),
      z = place(half - 1)
    if (clearance(x, z) <= 1) continue
    const outer = extent(x, z) > half * 0.72
    const amount = 2 + rnd() * (outer ? 13 : 6)
    const angle = rnd() * tau
    const conifer = rnd() < theme.fir,
      golden = rnd() < 0.49
    for (let j = 0; j < amount && pines.length + broadleaf.length < theme.trees * density; j++) {
      const u = place(outer ? 14 : 9),
        v = place(6)
      const px = x + u * Math.cos(angle) + v * Math.sin(angle)
      const pz = z - u * Math.sin(angle) + v * Math.cos(angle)
      if (extent(px, pz) >= half || clearance(px, pz) <= 2) continue
      if (!tree(px, pz, rnd() < 0.72 ? conifer : rnd() < theme.fir, rnd() < 0.77 ? golden : rnd() < 0.44)) continue
      for (let k = 0; k < 2; k++) {
        const sx = px + place(3.7),
          sz = pz + place(3.7)
        if (clearance(sx, sz) > 0.4 && rnd() < 0.7) shrub(sx, sz, 0.47 + rnd() * 0.98)
      }
    }
  }
  for (let i = 0; i < (dry ? 1150 : 4900) * scale; i++) {
    const x = place(half + 55),
      z = place(half + 55)
    const edge = extent(x, z)
    if (edge < half || clearance(x, z) <= 2) continue
    if (edge < half + 9) {
      tree(x, z, rnd() < theme.fir, rnd() < 0.46)
    } else {
      const h = (1 + place(0.38)) * (dry ? 0.76 : 1)
      put(backdrop, x, z, h, h, h, pick(theme.evergreen), -0.12)
    }
  }

  // Strata outcrops break into a fan of smaller, similarly colored rocks.
  let nLarge = 0
  for (let i = 0; i < 1300 * density && nLarge < theme.rocks * density; i++) {
    const x = place(half - 2),
      z = place(half - 2),
      r = 1.35 + rnd() ** 2 * 2.75
    if (clearance(x, z) < r + 1 || !reserve(x, z, r * 0.86, 3.3)) continue
    const tint = pick(theme.stone)
    const h = r * (0.57 + rnd() * 0.86)
    put(pick(rocks), x, z, r, h, r * (0.65 + rnd() * 0.5), tint, h * 0.11, 0.38)
    nLarge++
    for (let k = 0; k < 9; k++) {
      const dx = x + place(r * 2.4),
        dz = z + place(r * 1.55)
      if (clearance(dx, dz) <= 0.55) continue
      const size = 0.13 + rnd() ** 2 * 0.78
      put(pick(rocks), dx, dz, size, size * (0.56 + 0.63 * rnd()), size * 0.73, tint, 0.01, 0.61)
      if (rnd() < 0.34) shrub(dx, dz, size * 1.13)
    }
  }
  for (let i = 0; i < (dry ? 1380 : 730) * density; i++) {
    const x = place(half + 2),
      z = place(half + 2)
    if (clearance(x, z) <= -1) continue
    const tint = pick(theme.stone)
    for (let k = 0; k < 5; k++) {
      const px = x + place(1.91),
        pz = z + place(1.66)
      if (clearance(px, pz) <= -0.9) continue
      const w = (0.06 + rnd() ** 2 * 0.31) * (dry ? 1.42 : 1)
      put(pebbles, px, pz, w, w * (0.53 + rnd() * 0.55), w * 0.79, tint, 0, 0.9)
    }
  }
  for (let i = 0; i < (dry ? 1300 : 1980) * density; i++) {
    const x = place(half + 3),
      z = place(half + 3)
    if (clearance(x, z) <= -2) continue
    const size = 0.35 + rnd() * 0.8,
      tint = pick(theme.meadow)
    if (rnd() < 0.22 && clearance(x, z) > 0.48) shrub(x, z, size * 0.79)
    for (let j = 0; j < 6; j++) {
      const dx = x + place(3.14),
        dz = z + place(2.45)
      const distance = clearance(dx, dz)
      if (distance <= -0.78) continue
      const h = size * (0.62 + rnd() * 0.72) * (distance < 0.1 ? 0.64 : 1)
      put(grasses, dx, dz, size * 1.24, h, size, tint, 0, 1)
    }
  }

  // A few stands at the edge of the staging area frame the approach road.
  // Locate it from the map's exclusion mask so new maps can move the base.
  let baseX,
    lowest = -20
  for (let x = 15 - half; x < half - 15; x++) {
    const d = clearance(x, 110 + shift)
    if (d < lowest) {
      lowest = d
      baseX = x
    }
  }
  if (baseX !== undefined) {
    for (const side of [-1, 1]) {
      const count = dry ? 3 : frost ? 6 : 10
      for (let j = 0; j < count; j++) {
        const x = baseX + (16 + place(10)) * side,
          z = 56 + shift + place(12)
        if (clearance(x, z) <= 2.6 || !tree(x, z, frost || j % 3 === 1, true)) continue
        for (let k = 0; k < 6; k++) {
          const px = x + place(4),
            pz = z + place(4)
          if (clearance(px, pz) > 0.4) shrub(px, pz, 0.49 + rnd() * 0.74)
        }
      }
    }
  }
  // Dense, broken strips of tall grass in roadside ditches.
  if (!frost) {
    for (let j = 0; j < (dry ? 3800 : 7200) * density; j++) {
      const x = place(half + 1),
        z = place(half + 1)
      const d = clearance(x, z)
      if (d < -0.45 || d > 3.25) continue
      const tint = pick(theme.meadow)
      for (let k = 0; k < 9; k++) {
        const px = x + place(2.5),
          pz = z + place(2.5)
        const size = 0.83 + rnd() * 0.51
        if (clearance(px, pz) > -0.35) put(grasses, px, pz, size, size, size, tint, 0, 1)
      }
    }
  }

  if (!scene)
    return {
      obstacles,
      clearArea(x, z, r) {
        for (let i = obstacles.length - 1; i >= 0; i--) {
          const o = obstacles[i]
          if (o.r < 1 && Math.hypot(x - o.x, z - o.z) < r + 1.7) obstacles.splice(i, 1)
        }
      },
    }
  const detail = randomStream('sprays')
  const bough = firImage(detail)
  const wood = texture(barkImage(detail)),
    stoneMap = texture(graniteImage(detail))
  wood.wrapT = wood.wrapS = stoneMap.wrapS = stoneMap.wrapT = THREE.RepeatWrapping
  const trunk = new THREE.MeshLambertMaterial({ map: wood, vertexColors: true, side: THREE.DoubleSide })
  const granite = new THREE.MeshLambertMaterial({ map: stoneMap, vertexColors: true })
  const needles = foliage(texture(bough), wind, 0.008, 0.56)
  const leaves = foliage(texture(leafImage(detail)), wind, 0.014, 0.52)
  const herbs = foliage(texture(grassImage(detail)), wind, 0.095, 0.39)
  const remote = foliage(texture(distantImage(bough, detail)), wind, 0.006, 0.31)
  const [spruceBody, spruceTop] = spruce(detail, frost)
  const [oakBody, oakTop] = hardwood(detail)
  const batches = []
  function batch(name, list, model, material, casts = true, range = 0) {
    const mesh = new THREE.InstancedMesh(model, material, list.length)
    mesh.name = name
    mesh.receiveShadow = true
    mesh.castShadow = casts
    for (let i = 0; i < list.length; i++) {
      mesh.setMatrixAt(i, list[i].mat)
      if (material !== trunk) mesh.setColorAt(i, list[i].tint)
    }
    mesh.computeBoundingSphere()
    mesh.instanceColor?.setUsage(THREE.DynamicDrawUsage)
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    batches.push({ mesh, list, range })
    scene.add(mesh)
  }

  batch('Pine trunks', pines, spruceBody, trunk)
  batch('Pine boughs', pines, spruceTop, needles)
  batch('Hardwood trunks', broadleaf, oakBody, trunk)
  batch('Hardwood crowns', broadleaf, oakTop, leaves)
  batch('Understory', bushes, understory(), leaves)
  batch('Distant forest', backdrop, treeLine(), remote, false)
  batch('Mountain grass', grasses, grassTuft(detail), herbs, false, 84)
  batch('Gravel', pebbles, outcrop(detail, 0, false), granite, false, 69)
  rocks.forEach((list, i) => batch('Outcrop ' + i, list, outcrop(detail, 1, frost), granite))
  const last = vec(Infinity, Infinity, Infinity)
  const rotation = new THREE.Quaternion(),
    projection = new THREE.Matrix4()
  const frustum = new THREE.Frustum(),
    bounds = new THREE.Sphere()
  let lastFov, lastAspect
  return {
    obstacles,
    // Remove foliage under new construction before rebuilding the navigation
    // grid. Large outcrops remain solid and are checked at placement time.
    clearArea(x, z, r) {
      for (const list of [pines, broadleaf, bushes, pebbles, grasses]) {
        const radius = r + (list === pines || list === broadleaf ? 1.7 : 0)
        for (let i = list.length - 1; i >= 0; i--) {
          const m = list[i].mat.elements
          if ((m[12] - x) ** 2 + (m[14] - z) ** 2 <= radius ** 2) list.splice(i, 1)
        }
      }
      for (let i = obstacles.length - 1; i >= 0; i--) {
        const obj = obstacles[i]
        if (obj.r < 1 && (obj.x - x) ** 2 + (obj.z - z) ** 2 <= (r + 1.7) ** 2) obstacles.splice(i, 1)
      }
      last.x = Infinity
    },
    update(camera, time) {
      wind.value = time || 0
      const view = camera.position
      if (
        view.distanceToSquared(last) < 16 &&
        Math.abs(rotation.dot(camera.quaternion)) > 0.9996 &&
        camera.fov === lastFov &&
        camera.aspect === lastAspect
      )
        return
      last.copy(view)
      rotation.copy(camera.quaternion)
      lastFov = camera.fov
      lastAspect = camera.aspect
      camera.updateMatrixWorld()
      frustum.setFromProjectionMatrix(
        projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
      )
      for (const { mesh, list, range } of batches) {
        let count = 0
        for (let i = 0; i < list.length; i++) {
          const obj = list[i]
          bounds.center.setFromMatrixPosition(obj.mat)
          const d = bounds.center.distanceToSquared(view)
          if (range && d > range * range) continue
          // Retain offscreen shadow casters, allowing an extra margin for
          // camera motion until the next culling pass.
          bounds.radius = (mesh.castShadow ? 32 : range ? 7 : 19) + 0.075 * Math.sqrt(d)
          if (!frustum.intersectsSphere(bounds)) continue
          mesh.setMatrixAt(count, obj.mat)
          if (mesh.instanceColor) mesh.setColorAt(count, obj.tint)
          count++
        }
        mesh.count = count
        if (!count) continue
        for (const attr of [mesh.instanceMatrix, mesh.instanceColor]) {
          if (!attr) continue
          attr.clearUpdateRanges()
          attr.addUpdateRange(0, count * attr.itemSize)
          attr.needsUpdate = true
        }
      }
    },
    dispose() {
      for (const { mesh } of batches) {
        mesh.removeFromParent()
        mesh.dispose()
        mesh.geometry.dispose()
      }
      for (const material of [trunk, granite, needles, leaves, herbs, remote]) {
        material.map.dispose()
        material.dispose()
      }
    },
  }
}
