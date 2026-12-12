import * as THREE from 'three'
import type { Frame } from './frame'
import surfaces from './terrain.glsl?raw'

type Profile = [number, number][]
const sat = (x: number) => Math.min(1, Math.max(0, x))
const ease = (t: number) => t * t * (3 - 2 * t)
const interp = (a: number, b: number, f: number) => a + (b - a) * f
// Keep the angular sample spacing fine in the central view. A much coarser
// apron beyond the edges still covers panoramic and ultrawide displays.
function bearing(t: number) {
  const s = 2.58 * (t - 0.5)
  return s + 190 * Math.sign(s) * Math.max(0, Math.abs(s) - 1.06) ** 3
}
function profile(points: Profile, x: number) {
  let i = 1
  while (i + 1 < points.length && points[i][0] < x) i++
  const [x1, h1] = points[i - 1],
    [x2, h2] = points[i]
  return interp(h1, h2, sat((x - x1) / (x2 - x1)))
}

function hash(i: number) {
  let a = Math.imul(i ^ (i >>> 16), 0x7feb352d)
  a = Math.imul(a ^ (a >>> 15), 0x846ca68b)
  return ((a ^ (a >>> 16)) >>> 0) / 4294967296
}

function noise(x: number, y: number) {
  const i = Math.floor(x),
    j = Math.floor(y),
    p = i + 10007 * j
  const u = ease(x - i),
    v = ease(y - j)
  return interp(interp(hash(p), hash(p + 1), u), interp(hash(p + 10007), hash(p + 10008), u), v)
}

/** The first two vertex channels store visibility of the western/eastern sky.
 * The other two store the snowline coordinate and the elevation of this ridge. */
class Grid {
  readonly position: Float32Array
  readonly data: Float32Array
  readonly row: number
  constructor(
    readonly nx: number,
    readonly ny: number,
  ) {
    this.row = nx + 1
    this.position = new Float32Array(this.row * (ny + 1) * 3)
    this.data = new Float32Array(this.row * (ny + 1) * 4)
  }
  vertex(i: number, x: number, y: number, z: number, h: number, level: number) {
    this.position[i * 3] = x
    this.position[i * 3 + 1] = y
    this.position[i * 3 + 2] = z
    this.data[i * 4 + 2] = h
    this.data[i * 4 + 3] = level
  }
  // Sweep a light ray along both directions of each transect. Tall crags
  // cast shadows onto neighbouring snow without a second real-time render.
  shade(distance: number) {
    for (let y = 0; y <= this.ny; ++y) {
      for (const dir of [-1, 1]) {
        let horizon = -1e5
        for (let x = 0; x <= this.nx; ++x) {
          const k = y * this.row + (dir < 0 ? this.nx - x : x)
          const a = this.position[k * 3 + 1] + dir * this.position[k * 3] * 0.58
          horizon = Math.max(horizon, a)
          this.data[k * 4 + (dir > 0 ? 1 : 0)] = Math.exp((a - horizon) / (0.013 * distance))
        }
      }
    }
  }
  geometry(kind: 'land' | 'plain' | 'water' = 'land') {
    const geo = new THREE.BufferGeometry()
    const indices = new Uint32Array(this.nx * this.ny * 6)
    // Omit triangles that never emerge from the valley floor, and don't
    // run the reflection shader on hills beyond the channel.
    const mask = new Uint8Array(this.position.length / 3)
    for (let i = 0; i < mask.length; i++) {
      const h = this.position[i * 3 + 1]
      mask[i] = +(kind === 'water'
        ? h <= riverHeight + 0.05
        : kind === 'land'
          ? h >= riverHeight - 5
          : h >= riverHeight - 0.05)
    }
    let p = 0
    for (let y = 0; y < this.ny; y++) {
      for (let x = 0; x < this.nx; x++) {
        const i = y * this.row + x
        if (!(mask[i] || mask[i + 1] || mask[i + this.row] || mask[i + this.row + 1])) continue
        indices[p++] = i
        indices[p++] = i + 1
        indices[p++] = i + this.row
        indices[p++] = i + 1
        indices[p++] = i + this.row + 1
        indices[p++] = i + this.row
      }
    }
    geo.setIndex(new THREE.BufferAttribute(indices.slice(0, p), 1))
    geo.setAttribute('position', new THREE.BufferAttribute(this.position, 3))
    geo.setAttribute('terrain', new THREE.BufferAttribute(this.data, 4))
    if (kind !== 'water') geo.computeVertexNormals()
    return geo
  }
}

// Projected bearings (x / distance) and relative elevations are art-directed.
// Each contour grows into a solid relief with its own outcrops and lateral spurs.
const peaks: Profile = [
  [-1.8, 0.2],
  [-1.14, 0.124],
  [-0.96, 0.18],
  [-0.844, 0.091],
  [-0.792, 0.14],
  [-0.757, 0.11],
  [-0.705, 0.157],
  [-0.68, 0.179],
  [-0.643, 0.21],
  [-0.609, 0.176],
  [-0.571, 0.149],
  [-0.508, 0.109],
  [-0.425, 0.096],
  [-0.342, 0.125],
  [-0.26, 0.127],
  [-0.22, 0.102],
  [-0.16, 0.132],
  [-0.058, 0.063],
  [0.02, 0.091],
  [0.07, 0.036],
  [0.195, 0.018],
  [0.267, 0.05],
  [0.31, 0.048],
  [0.376, 0.116],
  [0.427, 0.099],
  [0.472, 0.151],
  [0.488, 0.138],
  [0.514, 0.148],
  [0.555, 0.19],
  [0.576, 0.205],
  [0.59, 0.208],
  [0.623, 0.157],
  [0.66, 0.135],
  [0.68, 0.14],
  [0.755, 0.096],
  [0.81, 0.121],
  [0.885, 0.094],
  [0.94, 0.13],
  [1.03, 0.15],
  [1.24, 0.077],
  [1.8, 0.12],
]

function mountains(far: boolean) {
  const grid = far ? new Grid(492, 30) : new Grid(1080, 78)
  const dist = far ? 1770 : 1070
  for (let y = 0; y <= grid.ny; y++) {
    const depth = 0.721 + (y / grid.ny) * 0.348
    const d = depth * dist
    const face = 1 - depth
    for (let x = 0; x <= grid.nx; x++) {
      const s = bearing(x / grid.nx)
      const seed = far ? 73 : 26
      const dz = face + 0.104 * (noise(s * 4 + seed, 5) - 0.5)
      const u = s + face * (0.83 * noise(4 * s + seed, 17) - 0.46) + 0.022 * (noise(s * 20, dz * 7) - 0.5)
      let h = far ? profile(peaks, 0.32 - u * 1.32) * 0.51 + 0.043 : profile(peaks, u)
      h -= Math.max(dz * 0.94, -dz * 1.48)
      let a = 0.042,
        f = 8
      for (let j = 0; j < 7; ++j) {
        // Narrow ribs along the fall line; higher frequencies break up their edges.
        const n = noise(f * (u + dz * 0.18) + seed, f * (dz * 0.53 - 0.14 * u))
        h += a * (0.44 - Math.abs(2 * n - 1))
        a *= 0.525
        f *= 2.06
      }
      grid.vertex(y * grid.row + x, s * d, dist * h, -d, h, far ? 1 : 0)
    }
  }
  grid.shade(dist)
  return grid.geometry()
}

// Stepped wooded shoulders leave an opening through to the floodplain.
const shoulders: [number, Profile][] = [
  [
    640,
    [
      [-1.8, 0.14],
      [-0.96, 0.095],
      [-0.75, 0.057],
      [-0.64, 0.072],
      [-0.45, 0.034],
      [-0.35, 0.04],
      [-0.23, 0.017],
      [-0.15, 0.033],
      [0.05, -0.012],
      [0.171, -0.043],
      [0.334, -0.003],
      [0.428, 0.032],
      [0.528, 0.023],
      [0.728, 0.067],
      [0.81, 0.048],
      [1.08, 0.106],
      [1.8, 0.14],
    ],
  ],
  [
    410,
    [
      [-1.8, 0.1],
      [-0.93, 0.069],
      [-0.73, 0.06],
      [-0.47, 0.015],
      [-0.38, 0.023],
      [-0.23, -0.025],
      [-0.1, -0.036],
      [0.05, -0.064],
      [0.14, -0.106],
      [0.36, -0.114],
      [0.445, -0.059],
      [0.63, 0.004],
      [0.78, 0.044],
      [0.922, 0.031],
      [1.08, 0.1],
      [1.8, 0.17],
    ],
  ],
  [
    245,
    [
      [-1.8, 0.14],
      [-0.69, 0.026],
      [-0.48, 0.037],
      [-0.31, -0.023],
      [-0.17, -0.049],
      [-0.12, -0.084],
      [0.074, -0.19],
      [0.49, -0.19],
      [0.61, -0.065],
      [0.735, -0.036],
      [0.83, -0.017],
      [0.99, -0.007],
      [1.8, 0.12],
    ],
  ],
  [
    144,
    [
      [-1.8, 0.11],
      [-0.93, -0.02],
      [-0.47, -0.066],
      [-0.018, -0.26],
      [0.595, -0.34],
      [0.706, -0.163],
      [0.805, -0.115],
      [1.1, -0.044],
      [1.24, -0.011],
      [1.8, 0.1],
    ],
  ],
]

function foothills(dist: number, points: Profile) {
  const grid = new Grid(386, 25)
  for (let y = 0; y <= grid.ny; y++) {
    const v = 0.719 + (y / grid.ny) * 0.423
    const d = v * dist
    for (let x = 0; x <= grid.nx; x++) {
      const s = bearing(x / grid.nx)
      const t = v - 1 + 0.115 * (noise(3.7 * s, dist) - 0.5)
      let h = profile(points, s + t * 0.3) - 0.7 * (Math.sqrt(t * t + 0.001) - 0.03)
      for (let i = 0, f = 9, a = 0.038; i < 5; i++, f *= 2.03, a *= 0.5) {
        h += a * (noise(f * (s + 0.4 * v), f * v + dist) - 0.5)
      }
      grid.vertex(y * grid.row + x, s * d, h * dist, -d, h, 0)
    }
  }
  grid.shade(dist)
  return grid
}

function bend(d: number) {
  return (
    d * 0.255 +
    34 * Math.sin(d * 0.04 - 4.1) +
    8 * Math.cos(d * 0.073 - 3.6) +
    3.2 * Math.cos(d * 0.128 + 1.47) +
    3.6 * (noise(d * 0.071, 4) - 0.5)
  )
}
const riverHeight = -28
function floodplain() {
  const grid = new Grid(94, 333)
  for (let y = 0; y <= grid.ny; y++) {
    const d = 56 + 684 * Math.pow(y / grid.ny, 1.28)
    const center = bend(d)
    const slope = (bend(d + 1) - bend(d - 1)) * 0.5
    const width = (5 + 2.55 * noise(d * 0.051, 9) + 0.006 * d) * Math.sqrt(1 + 0.72 * slope * slope)
    for (let x = 0; x <= grid.nx; x++) {
      const t = (x / grid.nx) * 2 - 1
      const dx = t * (width * 2.7 + (170 + d * 0.35) * t * t)
      const wx = center + dx
      const bank =
        Math.abs(dx) -
        width +
        3.5 * (noise(0.31 * d, 0.21 * wx) - 0.5) +
        3.8 * (noise(0.12 * d, 0.09 * wx) - 0.5)
      const h =
        Math.min(bank * 0.33, 0.24 + 0.015 * bank) +
        ease(sat(bank / 16)) *
          (noise(0.037 * wx, 0.037 * d) +
            0.4 * noise(0.137 * wx, 0.18 * d) +
            0.027 * bank * noise(0.013 * wx, 0.009 * d))
      grid.vertex(y * grid.row + x, wx, riverHeight + h, -d, bank, 1)
    }
  }
  return grid
}

/** Tapered clusters of firs rooted directly in the same triangles as the hills. */
function forest(grids: Grid[]) {
  const verts: number[] = [],
    colors: number[] = []
  let seed = 1209
  const random = () => hash(++seed)
  for (const grid of grids) {
    const valley = grid.ny > 100
    for (let i = 0; i < (valley ? 43700 : 13200); i++) {
      const x = Math.floor(random() * grid.nx),
        y = Math.floor(random() * grid.ny)
      const k = y * grid.row + x
      const f = random(),
        g = random()
      const point = (p: number) =>
        interp(
          interp(grid.position[p], grid.position[p + 3], f),
          interp(grid.position[p + grid.row * 3], grid.position[p + grid.row * 3 + 3], f),
          g,
        )
      const wx = point(3 * k),
        wy = point(3 * k + 1),
        wz = point(3 * k + 2)
      if (
        wy < riverHeight + 0.03 ||
        Math.abs(wx) > -wz * 1.34 ||
        noise(wx * 0.032, wz * 0.056) < 0.32 ||
        (valley && wz < -500)
      )
        continue
      const bank = valley && wy < riverHeight + 0.38
      const h =
        (0.45 + random() * 0.88) *
        (valley ? (bank ? 1.5 : 2.55) : 3.9) *
        (0.52 + noise(wx * 0.084, wz * 0.064))
      const r = h * (0.15 + random() * 0.117)
      const seedColor = random()
      const pine = (t: number, size: number) => {
        verts.push(wx - r * size, wy + h * t, wz, wx + r * size, wy + h * t, wz, wx, wy + h, wz)
        colors.push(seedColor, 0, -1, seedColor, 0, 1, seedColor, 1, 0)
      }
      pine(-0.12, 1)
      if (wz > -200) pine(0.28, 0.89)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
  geo.setAttribute('fir', new THREE.Float32BufferAttribute(colors, 3))
  return geo
}

// Ordered vertical slices avoid grazing-angle aliasing in the inversion.
// Depth testing against the valley clips the mist at each bank and tree.
function mistVolume() {
  const verts: number[] = []
  for (let i = 0; i < 16; i++) {
    const z = -(121 + 481 * ((15 - i) / 15) ** 1.5)
    const w = -z * 1.45
    verts.push(-w, -30, z, w, -30, z, w, 8, z, -w, -30, z, w, 8, z, -w, 8, z)
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
  return geo
}

export function createLandscape(scene: THREE.Scene, sky: THREE.CubeTexture) {
  const uniforms = {
    uDusk: { value: 0 },
    uDawn: { value: 0 },
    uTime: { value: 0 },
    uSky: { value: sky },
  }
  function add(name: string, geo: THREE.BufferGeometry, type: string, transparent = false) {
    const mat = new THREE.ShaderMaterial({
      defines: { [type]: 1 },
      uniforms,
      transparent,
      depthWrite: !transparent,
      vertexShader: '#define VERTEX_STAGE\n' + surfaces,
      fragmentShader: surfaces,
    })
    const mesh = new THREE.Mesh(geo, mat)
    // Draw behind the opaque cottage and nearby hillside for early depth rejection.
    mesh.renderOrder = type === 'SUMMIT' ? 20 : 10
    mesh.name = name
    scene.add(mesh)
    return mesh
  }
  add('Far cirque', mountains(true), 'SUMMIT')
  add('Snowfield', mountains(false), 'SUMMIT')
  const grids = shoulders.map(([d, points]) => foothills(d, points))
  grids.forEach((grid, i) => add('Valley ' + i, grid.geometry(), 'SLOPE'))
  const basin = floodplain()
  add('Floodplain', basin.geometry('plain'), 'SLOPE')
  add('Silver firs', forest([...grids, basin]), 'FOREST')
  add('Glacial river', basin.geometry('water'), 'RIVER')
  const mist = add('Cold air inversion', mistVolume(), 'MIST', true)
  mist.renderOrder = -11
  return ({ dusk, dawn, seconds }: Frame) => {
    uniforms.uDusk.value = dusk
    uniforms.uDawn.value = dawn
    uniforms.uTime.value = seconds
  }
}
