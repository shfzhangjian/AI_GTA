import * as THREE from 'three'
import type { Frame } from './frame'
import surface from './nearfield.frag?raw'

const { sin, cos, abs, max, min, PI } = Math
const tau = 2 * PI
const clamp = (x: number) => max(0, min(1, x))
function ease(x: number) {
  const t = clamp(x)
  return t * t * (3 - 2 * t)
}

// All details share one vertex format, including the anchoring weight for wind.
const enum Kind {
  Turf,
  Rock,
  Grass,
  Seed,
  Fir,
  Bark,
}
class Batch {
  data = new Float32Array(6 * 360000)
  indices = new Uint32Array(3 * 256000)
  v = 0
  i = 0
  seed = 184213
  random() {
    this.seed = (Math.imul(1664525, this.seed) + 1013904223) >>> 0
    return this.seed / 4294967296
  }
  point(x: number, y: number, z: number, kind: Kind, shade: number, sway = 0) {
    if (this.v === this.data.length) {
      const old = this.data
      this.data = new Float32Array(old.length * 2)
      this.data.set(old)
    }
    const id = this.v / 6
    this.data[this.v++] = x
    this.data[this.v++] = y
    this.data[this.v++] = z
    this.data[this.v++] = kind
    this.data[this.v++] = shade
    this.data[this.v++] = sway
    return id
  }
  face(a: number, b: number, c: number) {
    if (this.i === this.indices.length) {
      const old = this.indices
      this.indices = new Uint32Array(old.length * 2)
      this.indices.set(old)
    }
    this.indices[this.i++] = a
    this.indices[this.i++] = b
    this.indices[this.i++] = c
  }
  quad(a: number, b: number, c: number, d: number) {
    this.face(a, b, c)
    this.face(a, c, d)
  }
  finish() {
    const g = new THREE.BufferGeometry()
    const buffer = new THREE.InterleavedBuffer(this.data.slice(0, this.v), 6)
    g.setAttribute('position', new THREE.InterleavedBufferAttribute(buffer, 3, 0))
    g.setAttribute('detail', new THREE.InterleavedBufferAttribute(buffer, 3, 3))
    g.setIndex(new THREE.BufferAttribute(this.indices.slice(0, this.i), 1))
    return g
  }
}

// The ledge is level under the house, falls away under the river sightline,
// then climbs into another stand of spruce on the right.
function height(x: number, z: number) {
  const bank = ease((x + z * 0.61 + sin(z * 0.43) * 0.36) * 0.245)
  const drop = ease((x + 3.12) * 0.205) * (1 - bank)
  const back = max(0, -z - 25.5)
  const rough = ease(max(x + 3.12, -15.08 - x, back, z + 14.4) * 0.39)
  const grain =
    0.039 * sin(x * 3.3 - z) * cos(z * 2.6) +
    0.071 * sin(x * 1.82 + z * 0.91) * sin(z - x) +
    0.12 * sin(z * 1.18 - x * 0.52) * cos(x * 0.7)
  return (
    min(0, z + 10) * 0.458 * drop +
    max(0, -x - 15.1) * 0.118 +
    bank * (0.44 + 0.28 * sin(0.41 * x - 0.37 * z)) -
    back * min(0.67, back * 0.087) * (1 - drop) +
    (0.12 + rough) * grain
  )
}

function pathX(z: number) {
  const t = z + 17.86
  return -9.1 + 0.43 * t + 0.04 * t * t + 0.38 * sin(max(t - 2, 0) * 1.05)
}

function rock(b: Batch, x: number, z: number, rx: number, rz: number, h: number) {
  const y = height(x, z)
  const light = 0.52 + b.random() * 0.86
  const skew = (b.random() - 0.5) * 0.48
  const a = b.random() * 0.89
  const first = b.v / 6
  const cap = b.point(x, y + h, z, Kind.Rock, light)
  const n = 6
  for (let j = 0; j < n; j++) {
    const angle = (tau * j) / n + a + b.random() * 0.31
    const dx = rx * (cos(angle) + skew * sin(angle)) * (0.79 + b.random() * 0.41)
    const dz = rz * sin(angle) * (0.79 + b.random() * 0.41)
    b.point(x + dx, y - 0.55 * h, z + dz, Kind.Rock, light * 0.17)
    const r = 0.6 + b.random() * 0.32
    b.point(x + dx * r, y + (0.47 + b.random() * 0.54) * h, z + dz * r, Kind.Rock, light)
  }
  for (let j = 0; j < n; j++) {
    const p = first + 1 + j * 2,
      q = first + 1 + ((j + 1) % n) * 2
    b.quad(p, q, q + 1, p + 1)
    b.face(p + 1, q + 1, cap)
  }
}

function ground(b: Batch) {
  const columns = 132,
    rows = 104
  for (let j = 0; j <= rows; j++) {
    const z = -38 + (j * 37) / rows
    for (let i = 0; i <= columns; i++) {
      const x = (i / columns - 0.5) * 2 * (2 - z * 1.33)
      const id = b.point(x, height(x, z), z, Kind.Turf, 0.88 + b.random() * 0.24)
      if (i && j) b.quad(id - columns - 2, id - columns - 1, id, id - 1)
    }
  }

  // Irregular flagstones and gravel lead from the steps through the wall.
  for (let z = -17.44; z < -9.3; z += 0.275 + 0.055 * b.random()) {
    for (let u = -0.64; u < 0.73; ) {
      const r = 0.156 + b.random() * 0.158
      const x = pathX(z) + u + r
      if (b.random() > 0.13 && u + r < 0.79)
        rock(b, x, z, r, 0.17 + 0.045 * b.random(), 0.05 + b.random() * 0.055)
      u += r * 1.94
    }
  }
  for (let i = 0; i < 340; i++) {
    const z = -17.67 + 8.3 * b.random()
    const x = pathX(z) + (b.random() - 0.5) * 2.03
    const r = 0.013 + 0.071 * b.random() ** 2
    rock(b, x, z, r, r * 0.83, r * 0.73)
  }
  for (let i = 0; i < 59; i++) {
    const z = -10 - b.random() * 15
    const x = (b.random() * 2 - 1) * -z
    if ((x > -13 && x < -3 && z < -14) || abs(x - pathX(z)) < 1.4) continue
    const size = 0.12 + 0.74 * b.random() ** 2
    for (let j = 1; j < 8; j++) {
      const r = size / j
      rock(b, x + (b.random() - 0.5) * 2 * size, z + (b.random() - 0.5) * size, r * 1.4, r, r * 0.72)
    }
  }
  for (let j = 0; j < 21; j++) {
    const z = -23.8 + b.random() * 6.2
    const x = -1.74 + b.random() * 1.95
    const r = 0.16 + 0.49 * b.random()
    rock(b, x, z, r * 1.61, r * 1.2, r)
  }
}

function meadow(b: Batch) {
  // The first strip is visible only in the wider vertical framing on phones.
  const seed = b.seed
  for (let i = -2400; i < 25800; i++) {
    if (i === 0) b.seed = seed
    const z = i < 0 ? -3.2 - 5.95 * b.random() : -9.15 - 16.85 * b.random() ** 1.35
    const x = -z * (b.random() * 2.09 - 1.06)
    const y = height(x, z)
    if ((i >= 0 && y < 4 + z * 0.43) || (x > -12 && x < -4 && z < -18.65)) continue
    const verge = abs(x - pathX(z)) + b.random() * 0.31
    if (z > -17.84 && verge < 0.84) continue
    const patch = 0.7 + 0.22 * sin(x * 2 + z * 1.3) + 0.32 * sin(x * 0.87 - z * 1.74)
    const size = (0.13 + 0.27 * b.random()) * patch * (z < -17.84 ? 1 : ease((verge - 0.74) * 2.2))
    const light = 0.58 + 0.75 * b.random()
    for (let j = 0; j < 5; j++) {
      const a = j * tau * 0.2 + b.random()
      const dx = 0.086 * cos(a),
        dz = 0.075 * sin(a)
      const h = size * (0.56 + b.random() * 0.69)
      const w = 0.011 + 0.022 * b.random()
      const tip = b.point(
        x + dx * (1 + h * 5),
        y + h,
        z + dz * (1 + h * 4),
        Kind.Grass,
        light * (0.7 + b.random() * 1.5),
        h * 0.18,
      )
      const p = b.point(x + dx - w, y - 0.049, z + dz, Kind.Grass, 0.14)
      const q = b.point(x + dx + w, y - 0.049, z + dz, Kind.Grass, 0.26)
      b.face(p, q, tip)
    }
    if (size < 0.175 || b.random() > 0.072) continue
    // A few taller seed heads catch the last light.
    const h = size * 1.7
    const bend = 0.125 * (b.random() - 0.25)
    const top = b.point(x + bend, y + h, z, Kind.Grass, 1.6, h * 0.18)
    b.face(b.point(x - 0.012, y, z, Kind.Grass, 0.4), b.point(x + 0.012, y, z, Kind.Grass, 0.4), top)
    const base = b.point(x + bend, y + h, z, Kind.Seed, light * 0.4, h * 0.18)
    const end = b.point(x + bend * 1.52, y + h * 1.21, z, Kind.Seed, light * 1.47, h * 0.22)
    for (const side of [-1, 1]) {
      const p = b.point(x + bend * 1.28 + side * 0.022, y + h * 1.11, z, Kind.Seed, light, h * 0.2)
      b.face(base, p, end)
    }
  }
}

// Spruce boughs are arranged in uneven whorls around a leaning trunk.
// Secondary sprays hang from the underside and turn up at the tips.
function spruce(b: Batch, x: number, z: number, h: number, distant = false) {
  const y = height(x, z) - 0.2
  const lean = (b.random() - 0.5) * h * 0.077
  const w = h * (0.128 + b.random() * 0.072)
  const light = 0.55 + 0.49 * b.random()
  const bare = 0.058 + 0.183 * b.random()
  const trunk = b.v / 6
  for (let j = 0; j < 7; j++) {
    const a = (tau * j) / 7
    b.point(x + cos(a) * h * 0.013, y, z + sin(a) * h * 0.013, Kind.Bark, 0.22)
    b.point(x + lean + cos(a) * 0.016, y + h, z + sin(a) * 0.016, Kind.Bark, 0.77 + 0.32 * cos(a), 0.054)
  }
  for (let j = 0; j < 7; j++) {
    const a = trunk + 2 * j,
      c = trunk + 2 * ((j + 1) % 7)
    b.quad(a, a + 1, c + 1, c)
  }
  const levels = Math.round(distant ? 6 + 1.15 * h : 7 + 2.03 * h)
  for (let j = 0; j <= levels; j++) {
    const t = bare + ((1 - bare) * j) / levels
    const radius = 0.043 + w * (1.03 - t) ** 0.78 * (0.82 + b.random() * 0.32)
    const n = 5 + Math.floor(b.random() * 3)
    for (let a = 0; a < n; a++) {
      const phi = (a * tau) / n + j * 2.4 + b.random() * 0.75
      const dx = cos(phi),
        dz = sin(phi)
      const bx = x + lean * t,
        by = y + h * (t - 0.025 * b.random())
      const r = radius * (0.45 + b.random() * 0.8)
      const droop = (0.34 + 0.58 * b.random() - t * 0.51) * r
      const color = light * (0.47 + 0.69 * b.random()) * (0.83 + 0.28 * dx - 0.19 * dz)
      const sway = t * t * 0.054
      const steps = distant ? 2 + Math.round(r * 3) : 3 + Math.round(r * 4)
      let l = b.point(bx, by, z, Kind.Fir, 0.13, sway),
        u = l
      for (let k = 1; k <= steps; k++) {
        const f = k / steps
        const px = bx + dx * r * f,
          pz = z + dz * r * f
        const py = by - droop * f * (1.6 - f) + r * 0.15 * f ** 4
        const wind = sway + f * 0.027
        const s = color * (0.26 + 1.2 * f)
        const spread = (0.023 + 0.114 * r) * (1.22 - 0.86 * f) * (distant ? 1.24 : 1)
        const low = b.point(px, py - spread * 0.88, pz, Kind.Fir, s * 0.33, wind)
        const high = b.point(px, py + spread, pz, Kind.Fir, s, wind)
        b.quad(l, u, high, low)
        for (const side of [-1, 1]) {
          const length = spread * (1.06 + b.random() * 2.02)
          const fx = px + (dx * 0.45 - side * dz) * length
          const fz = pz + (dz * 0.45 + side * dx) * length
          const fy = py + (b.random() - 0.91) * length * 1.57
          const end = b.point(fx, fy, fz, Kind.Fir, s * (1 + b.random()), wind + 0.008)
          b.face(l, high, end)
          b.face(low, high, end)
          for (let p = 0; p < (distant ? 1 : 2); p++) {
            const g = 0.32 + p * 0.44
            const tuft = b.point(
              px + g * (fx - px) + dx * spread * (b.random() - 0.35),
              py + g * (fy - py) + spread * (b.random() * 2.5 - 1.6),
              pz + g * (fz - pz),
              Kind.Fir,
              s * (1.3 + 0.95 * b.random()),
              wind + 0.008 * g,
            )
            b.face(p === 0 ? low : high, tuft, end)
          }
        }
        l = low
        u = high
      }
    }
  }
}

function forest(b: Batch) {
  for (const side of [-1, 1]) {
    for (let j = 0; j < 11; j++) {
      const z = -23 - 9 * b.random()
      const x = side * -z * (0.676 + 0.39 * b.random())
      spruce(b, x, z, 3.8 + 4.2 * b.random(), true)
    }
  }
  spruce(b, -16.7, -18.55, 10.73)
  spruce(b, -14.06, -18.98, 7.75)
  spruce(b, -19.7, -21.7, 8.6)
  spruce(b, -18.8, -26.86, 7.73)
  spruce(b, -12.53, -15.85, 3.68)
  spruce(b, 16.3, -18.87, 7.36)
  spruce(b, 18.68, -20.04, 8.72)
  spruce(b, 15.22, -20.22, 5.24)
  spruce(b, 18.86, -26.43, 6.47)
}

// Near-lens twigs use projected tapered capsules and ellipses. The smooth
// edge has an angular size, so it stays out of focus at any render scale.
function branch(b: Batch, side: number, uniforms: Record<string, THREE.IUniform>) {
  const starts: number[] = [],
    ends: number[] = [],
    shapes: number[] = []
  const segment = (a: THREE.Vector3, c: THREE.Vector3, r: number, leaf = false) => {
    starts.push(a.x, a.y, a.z)
    ends.push(c.x, c.y, c.z)
    shapes.push(r, leaf ? 1 : 0, b.random())
  }
  const root = new THREE.Vector3(0.59 * side, side === 1 ? -0.72 : 1.24, 0)
  const tip = new THREE.Vector3(-0.75 * side, side === 1 ? 1.43 : 0.27, 0.19)
  const mid = new THREE.Vector3(-0.2 * side, side === 1 ? 0.72 : 0.6, 0.085)
  const stem = new THREE.QuadraticBezierCurve3(root, mid, tip)
  segment(root.clone().add(new THREE.Vector3(1.2 * side, -0.45 * side, 0)), root, 0.088)
  for (let i = 1; i <= 10; i++) {
    const q = i / 10
    const join = stem.getPoint(q)
    segment(stem.getPoint(q - 0.1), join, 0.068 - 0.045 * q)
    const angle = (side === 1 ? 2.2 : -0.52) + (i % 2 ? 0.71 : -0.68) + 0.49 * (b.random() - 0.5)
    const reach = 0.32 + b.random() * 0.39
    const twig = new THREE.Vector3(cos(angle) * reach, sin(angle) * reach, (b.random() - 0.5) * 0.41)
    segment(join, join.clone().add(twig), 0.031)
    for (let j = 0; j < 8; j++) {
      const sprout = join.clone().addScaledVector(twig, 0.18 + j * 0.117)
      const a = angle + (j % 2 ? 1 : -1) * (0.51 + b.random() * 0.84)
      const length = 0.15 + b.random() * 0.17
      const leaf = new THREE.Vector3(cos(a) * length, sin(a) * length - 0.056, 0.155 * (b.random() - 0.5))
      segment(sprout, sprout.clone().add(leaf), 0.026 + b.random() * 0.046, true)
    }
  }
  const geo = new THREE.InstancedBufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3))
  geo.setIndex([0, 1, 2, 0, 2, 3])
  geo.setAttribute('start', new THREE.InstancedBufferAttribute(new Float32Array(starts), 3))
  geo.setAttribute('end', new THREE.InstancedBufferAttribute(new Float32Array(ends), 3))
  geo.setAttribute('shape', new THREE.InstancedBufferAttribute(new Float32Array(shapes), 3))
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: `
      attribute vec3 start,end,shape;
      varying vec3 xyL,kind;
      uniform float seconds;
      vec3 twig(vec3 p){
        float a = .98*seconds + .27*modelMatrix[3].x + .6*p.y + .45*p.x;
        p.xy += vec2(sin(a),cos(1.4*a)) * (.041+.024*p.y);
        return (modelViewMatrix * vec4(p,1.)).xyz;
      }
      void main(){
        vec3 a = twig(start), b = twig(end);
        float len = max(length(b.xy-a.xy), .001);
        vec2 t = (b.xy-a.xy)/len;
        float r = shape.x+.118;
        float x = mix(-r,len+r,position.x);
        float y = r*position.y;
        xyL = vec3(x,y,len);
        kind = vec3(shape.x * sqrt(length(modelMatrix[0].xyz)),shape.yz);
        vec2 p = a.xy + x*t + y*vec2(-t.y,t.x);
        gl_Position = projectionMatrix * vec4(p,mix(a.z,b.z,position.x),1.);
      }`,
    fragmentShader: `
      varying vec3 xyL,kind;
      uniform float dusk, dawn;
      void main(){
        float t = clamp(xyL.x / xyL.z, 0., 1.);
        float r = kind.x * mix(1.-.36*t,sqrt(max(0.,4.*t*(1.-t))),kind.y);
        float d = length(xyL.xy - vec2(xyL.z*t,0.)) - r;
        float alpha = (1.-smoothstep(-.043,.069,d))*min(1.,kind.x*32.);
        float glint = (.25+.75*kind.z) * (1.-alpha) * kind.y;
        vec3 c = vec3(.00093,.0021,.0037) + glint * vec3(.0013,.0033,.0041);
        c += (dusk+dawn) * (vec3(.003,.004,.005) + glint * vec3(.048,.032,.019));
        gl_FragColor = vec4(c,alpha);
      }`,
  })
  const mesh = new THREE.Mesh(geo, material)
  mesh.name = 'Near spruce line • hazel'
  mesh.frustumCulled = false
  mesh.renderOrder = 80
  return mesh
}

export function createNearfield(scene: THREE.Scene) {
  const b = new Batch()
  ground(b)
  meadow(b)
  forest(b)
  const uniforms = {
    seconds: { value: 0 },
    dusk: { value: 0 },
    dawn: { value: 0 },
    rooms: { value: new THREE.Vector3() },
  }
  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.DoubleSide,
    vertexShader: `
      uniform float seconds;
      attribute vec3 detail;
      varying vec3 world;
      varying vec2 layer;
      void main(){
        world = position;
        layer = detail.xy;
        float phase = .85*seconds + .62*world.z - .44*world.x;
        vec2 breeze = vec2(sin(phase)+.43*sin(phase*2.13), .61*cos(phase*.88));
        world.xz += breeze*detail.z;
        gl_Position = projectionMatrix * viewMatrix * vec4(world,1.);
      }`,
    fragmentShader: surface,
  })
  const hillside = new THREE.Mesh(b.finish(), material)
  hillside.name = 'Flagstone walk, alpine meadow and spruce'
  const left = branch(b, -1, uniforms),
    right = branch(b, 1, uniforms)
  scene.add(hillside, left, right)
  return (frame: Frame) => {
    uniforms.seconds.value = frame.seconds
    uniforms.dusk.value = frame.dusk
    uniforms.dawn.value = frame.dawn
    uniforms.rooms.value.set(frame.kitchen, frame.bedroom, frame.porch)
    const camera = frame.camera
    // Intersect the frustum edges at branch depth. The two anchors track
    // changes in framing but retain a fraction of the physical camera slide.
    const yaw = camera.rotation.y,
      slope = Math.tan((camera.fov * PI) / 360)
    const half = camera.aspect * slope * cos(camera.rotation.x)
    const scale = min(1, half / 0.89)
    const shift = 0.31 * scale * THREE.MathUtils.clamp(camera.position.x, -1.25, 1.25)
    for (const mesh of [left, right]) {
      const edge = mesh === left ? -half : half
      const x = (6 * (edge * cos(yaw) - sin(yaw))) / (cos(yaw) + edge * sin(yaw))
      const clearance = (mesh === left ? -0.63 : 0.34) * scale * (1 - scale)
      mesh.position.set(camera.position.x + x - shift + clearance, camera.position.y, camera.position.z - 6)
      mesh.scale.set(scale, 0.5 + 0.5 * scale, scale)
    }
  }
}
