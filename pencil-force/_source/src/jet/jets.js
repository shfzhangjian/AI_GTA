import * as T from 'three'
import { paint, regions } from './jetPaint.js'

// Every subassembly is batched once and shared by all aircraft of its type.
// Points and stations below are authored in metres, nose facing -Z.
const templates = new Map()
const pen = new T.LineBasicMaterial({ color: 0x172846 })
const V = (x, y, z) => new T.Vector3(x, y, z)
const offset = (v, x, y, z) => V(v.x + x, v.y + y, v.z + z)

function builder(material) {
  const vertices = [],
    uv = [],
    colors = [],
    edges = []
  function vertex(pt, col, u, v, f) {
    vertices.push(pt.x, pt.y, pt.z)
    const [x, y, w, h] = regions[col]
    uv.push((x + u * w) / 2048, 1 - (y + v * h) / 2048)
    colors.push(f * 0.97, f, f + (1 - f) * 0.19)
  }
  function face(a, b, c, col, f = 0.85, A = [0, 0], B = [1, 0], C = [1, 1]) {
    vertex(a, col, ...A, f)
    vertex(b, col, ...B, f)
    vertex(c, col, ...C, f)
  }
  function quad(a, b, c, d, col, f = 0.85, A = [0, 0], B = [1, 0], C = [1, 1], D = [0, 1]) {
    face(a, b, c, col, f, A, B, C)
    face(c, d, a, col, f, C, D, A)
  }
  function stroke(...pts) {
    for (let i = 1; i < pts.length; i++) edges.push(...pts[i - 1].toArray(), ...pts[i].toArray())
  }
  function finish(name) {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    const mesh = new T.Mesh(geo, material)
    mesh.name = name
    if (edges.length) {
      const lines = new T.BufferGeometry()
      lines.setAttribute('position', new T.Float32BufferAttribute(edges, 3))
      mesh.add(new T.LineSegments(lines, pen))
    }
    return mesh
  }
  // Each ring: [distance along fuselage, horizontal radius, vertical radius,
  // vertical offset, optional sweep of a slanted inlet edge].
  function loft(
    col,
    rings,
    x = 0,
    steps = 10,
    half = false,
    start = col,
    end = col,
    outlines = [],
    squash = 1,
  ) {
    const power = (n) => Math.sign(n) * Math.pow(Math.abs(n), squash)
    for (const s of [-1, 1]) {
      let last
      const [first] = rings[0],
        [final] = rings.at(-1)
      rings.forEach(([z, w, h, y = 0, sweep = 0], index) => {
        const ring = [],
          u = (z - first) / (final - first)
        for (let i = 0; i <= steps; i++) {
          const v = i / steps,
            angle = Math.PI * (half ? 0.5 : 1) * v
          const p = V(
            x + s * w * power(Math.sin(angle)),
            y + h * power(Math.cos(angle)),
            z + sweep * Math.cos(angle),
          )
          ring.push(p)
          if (i) {
            if (last) {
              const v0 = (i - 1) / steps
              const f =
                0.2 + 0.796 * ((Math.cos((angle + v0 * Math.PI * (half ? 0.5 : 1)) / 2) + 1) * 0.5) ** 0.95
              quad(
                last.ring[i - 1],
                ring[i - 1],
                p,
                last.ring[i],
                col,
                f,
                [last.u, v0],
                [u, v0],
                [u, v],
                [last.u, v],
              )
            }
            if (!index && start) face(V(x, y, z), ring[i - 1], p, start, 0.82)
            if (index === rings.length - 1 && end) face(V(x, y, z), ring[i - 1], p, end, 0.57)
            if (outlines.includes(index)) stroke(ring[i - 1], p)
          }
          if (last && (i === 0 || i === steps)) stroke(last.ring[i], p)
        }
        last = { u, ring }
      })
    }
  }
  // Flat sided swept panels. Every leading and trailing edge is an ink seam.
  function panel(points, col, uAxis = 'x', vAxis = 'z', depth = 0.08, reverse = false, edge = 'ink') {
    const us = points.map((p) => Math.abs(p[uAxis])),
      vs = points.map((p) => p[vAxis])
    const u0 = Math.min(...us),
      du = Math.max(...us) - u0,
      v0 = Math.min(...vs),
      dv = Math.max(...vs) - v0
    const uvs = points.map((p, i) => {
      let a = (us[i] - u0) / du,
        b = (vs[i] - v0) / dv
      return [reverse ? 1 - a : a, vAxis === 'y' ? 1 - b : b]
    })
    const normal = uAxis === 'x' ? V(0, 1, 0) : V(1, 0, 0)
    const top = points.map((p) => p.clone().addScaledVector(normal, depth * 0.5)),
      bot = points.map((p) => p.clone().addScaledVector(normal, -depth * 0.5))
    for (let i = 1; i < points.length - 1; i++) {
      for (const side of [top, bot]) {
        const f = uAxis === 'x' ? (side === top ? 0.98 : 0.46) : 0.92
        face(side[0], side[i], side[i + 1], col, f, uvs[0], uvs[i], uvs[i + 1])
      }
    }
    for (let i = 0; i < points.length; i++) {
      const j = (i + 1) % points.length
      quad(top[i], bot[i], bot[j], top[j], edge, 0.68)
      stroke(top[i], top[j])
    }
  }
  function rod(a, b, r, col = 'metal', outline = false, n = 8, r2 = r) {
    const along = b.clone().sub(a).normalize()
    const axis = V(0, 1, 0)
    if (Math.abs(along.y) > 0.91) axis.set(1, 0, 0)
    axis.cross(along).normalize()
    const perp = axis.clone().cross(along).normalize()
    let p0, p1
    for (let i = 0; i <= n; i++) {
      const angle = (i / n) * Math.PI * 2,
        d = axis.clone().multiplyScalar(Math.cos(angle)).addScaledVector(perp, Math.sin(angle))
      const left = a.clone().addScaledVector(d, r),
        right = b.clone().addScaledVector(d, r2)
      if (i) {
        quad(p0, p1, right, left, col, 0.65 + 0.34 * d.y)
        face(a, p0, left, col, 0.75)
        face(b, p1, right, col, 0.75)
        if (outline) {
          stroke(p0, left)
          stroke(p1, right)
        }
      }
      p0 = left
      p1 = right
    }
  }
  return { face, quad, stroke, loft, panel, rod, finish }
}

// The Paperweight has a separate airframe, four underwing engines, raised
// flight deck and a pair of rear guns in the tail blister.
function paperweight(mat) {
  const { loft, stroke, rod, panel, finish } = builder(mat)
  loft(
    'fus',
    [
      [-7.19, 0.13, 0.14, -0.17],
      [-6.96, 0.46, 0.55, -0.06],
      [-6.22, 0.701, 0.79, 0.01],
      [-5.34, 0.813, 0.927, 0.041],
      [-3.24, 0.86, 0.995, 0.04],
      [-2.6, 0.88, 1.02, 0.05],
      [0, 0.89, 1.026, 0.05],
      [2.54, 0.865, 0.968, 0.07],
      [4.53, 0.593, 0.74, 0.22],
      [5.88, 0.399, 0.428, 0.406],
      [6.74, 0.282, 0.307, 0.57],
    ],
    0,
    10,
    false,
    'ink',
    'shadow',
    [2, 5, 7, 9],
  )
  loft(
    'glass',
    [
      [-6.46, 0.25, 0.114, 0.693],
      [-5.9, 0.623, 0.52, 0.668],
      [-5.24, 0.646, 0.553, 0.717],
      [-4.82, 0.61, 0.49, 0.741],
    ],
    0,
    6,
    true,
    'ink',
    'ink',
    [0, 1, 2, 3],
  )
  loft(
    'base',
    [
      [-4.84, 0.617, 0.49, 0.739],
      [-4.42, 0.604, 0.431, 0.829],
      [-3.3, 0.536, 0.32, 0.82],
      [-1.7, 0.26, 0.117, 0.97],
    ],
    0,
    7,
    true,
    'shadow',
    null,
    [0],
  )
  panel(
    [
      [2.31, 0.64],
      [3.45, 1.62],
      [4.81, 3.83],
      [5.99, 3.85],
      [6.18, 0.571],
    ].map(([z, y]) => V(0, y, z)),
    'fin',
    'z',
    'y',
    0.134,
  )
  rod(V(0, 3.83, 4.66), V(0, 3.85, 6.05), 0.092, 'navy')
  for (const s of [-1, 1]) {
    panel(
      [
        [0.52, -2.38],
        [2.36, -1.44],
        [6.12, 1.51],
        [6.12, 2.61],
        [3.21, 2.05],
        [0.52, 1.48],
      ].map(([x, z]) => V(x * s, 0.428 - 0.041 * x, z)),
      'wing',
      'x',
      'z',
      0.171,
    )
    panel(
      [
        [0.31, 4.24],
        [2.76, 5.88],
        [2.71, 6.5],
        [0.31, 5.86],
      ].map(([x, z]) => V(x * s, 0.547 + 0.083 * x, z)),
      'aft',
      'x',
      'z',
      0.086,
    )
    for (const [x, z] of [
      [1.69, -1.64],
      [3.28, -0.83],
    ]) {
      const mount = V(x * s, 0.428 - 0.041 * x, z + 0.73)
      panel(
        [
          offset(mount, 0, 0, -0.69),
          offset(mount, 0, 0, 0.83),
          offset(mount, 0, -0.746, 0.35),
          offset(mount, 0, -0.746, -0.77),
        ],
        'shadow',
        'z',
        'y',
        0.117,
      )
      loft(
        'duct',
        [
          [z - 0.93, 0.377, 0.464, -0.491],
          [z - 0.66, 0.383, 0.51, -0.491],
          [z + 0.5, 0.399, 0.54, -0.491],
          [z + 1.69, 0.3, 0.389, -0.495],
        ],
        x * s,
        8,
        false,
        'ink',
        null,
        [0, 1, 3],
      )
      loft(
        'nozzle',
        [
          [z + 1.49, 0.33, 0.434, -0.495],
          [z + 1.911, 0.281, 0.337, -0.491],
        ],
        x * s,
        8,
        false,
        null,
        'dark',
        [0, 1],
      )
    }
    rod(V(0.153 * s, 0.533, 6.59), V(0.159 * s, 0.607, 7.476), 0.071, 'ink', true, 6)
    rod(V(0.153 * s, 0.597, 7.32), V(0.159 * s, 0.607, 7.487), 0.084, 'metal', true, 6)
    stroke(V(0.856 * s, 0.35, -3.69), V(0.892 * s, 0.332, 1.93))
  }
  return { result: finish('body'), engines: [] }
}
function airframe(mat, type) {
  const { loft, stroke, rod, panel, finish } = builder(mat)
  const single = type === 0 || type === 5
  if (type === 4) return paperweight(mat)
  const heavy = type === 2
  const b = single ? 0.83 : heavy ? 1.35 : 1.18
  const body = [
    [-7.25, 0.042, 0.042, -0.045],
    [-6.8, 0.23, 0.216, -0.01],
    [-6.1, 0.405, 0.38, 0.015],
    [-5.27, 0.534, 0.494, 0.016],
    [-4.45, 0.587, 0.57, 0.039],
    [-3.45, 0.673, 0.657, 0.071],
    [-2.2, 0.736, 0.738, 0.101],
    [-1.16, b * 0.91, 0.82, 0.112],
    [0.38, b, 0.785, 0.087],
    [2.2, b, 0.75, 0.046],
    [3.79, b * 0.944, 0.701, 0.026],
    [5.32, b * 0.755, 0.617, 0.036],
    [6.12, b * 0.671, 0.56, 0.022],
    [6.37, b * 0.622, 0.524, 0],
  ]
  loft('fus', body, 0, 12, false, 'ink', 'shadow', [3, 8, 12])
  rod(V(0, -0.045, -7.24), V(0, -0.045, -7.52), 0.033, 'ink', false, 6, 0.008)
  const glass = [
    [-4.5, 0.03, 0.014, 0.59],
    [-4.14, 0.31, 0.36, 0.59],
    [-3.62, 0.47, 0.662, 0.617],
    [-3.1, 0.537, 0.793, 0.646],
    [-2.44, 0.573, 0.826, 0.691],
    [-1.9, 0.557, 0.758, 0.73],
    [-1.28, 0.48, 0.595, 0.79],
    [-0.83, 0.41, 0.41, 0.83],
    [-0.54, 0.34, 0.23, 0.87],
  ]
  loft('glass', glass, 0, 8, true, 'ink', 'ink', [0, 2, 6, 8])
  // Raised cockpit sill and dorsal avionics spine
  loft(
    'main',
    [
      [-1.25, 0.39, 0.6, 0.76],
      [-0.56, 0.471, 0.42, 0.79],
      [0.57, 0.46, 0.369, 0.73],
      [2.4, 0.348, 0.31, 0.685],
      [4.93, 0.246, 0.09, 0.59],
    ],
    0,
    7,
    true,
    null,
    null,
    [1, 3],
  )
  for (const s of [-1, 1]) {
    const sill = glass.map(([z, w, h, y]) => V(w * s, y, z))
    stroke(...sill)
    for (let i = 1; i < sill.length; i++) rod(sill[i - 1], sill[i], 0.029, 'ink', false, 4)
    rod(V(0.61 * s, 0.18, -3.65), V(s * 0.81, 0.19, -3.82), 0.023, 'ink')
    const center = (single ? 0.807 : heavy ? 1.185 : 1.063) * s
    const r = single ? 0.412 : heavy ? 0.57 : 0.49
    const intakeZ = single ? -1.95 : -2.4
    loft(
      'duct',
      [
        [intakeZ, r, 0.525, -0.066, 0.188],
        [intakeZ + 0.16, r * 1.05, 0.566, -0.08, 0.177],
        [-0.32, r * 1.189, 0.617, -0.06],
        [1.83, r * 1.08, 0.588, -0.033],
        [3.96, r * 0.63, 0.54, -0.022],
        [5.65, 0.058, 0.33, 0],
      ],
      center,
      6,
      false,
      null,
      'metal',
      [0, 1, 3],
      0.52,
    )
    loft(
      'shadow',
      [
        [intakeZ - 0.01, r * 0.98, 0.508, -0.067, 0.188],
        [intakeZ + 0.12, r * 0.824, 0.413, -0.08, 0.154],
      ],
      center,
      6,
      false,
      null,
      'dark',
      [0, 1],
      0.52,
    )
    if (!single)
      loft(
        'base',
        [
          [1, 0.51, 0.56, -0.015],
          [3.59, 0.64, 0.669, 0.01],
          [5.51, 0.639, 0.63, 0],
          [6.46, 0.55, 0.55, 0],
        ],
        s * 0.696,
        9,
        false,
        null,
        'metal',
        [2, 3],
      )
    const wing = single
      ? [
          [0.42, -1.49],
          [1.88, -0.13],
          [5.08, 3.42],
          [5.12, 4.48],
          [0.52, 5.14],
        ]
      : heavy
        ? [
            [0.53, -1.23],
            [5.12, 3.18],
            [5.12, 4.45],
            [0.56, 4.94],
          ]
        : [
            [0.56, -1.65],
            [5.12, 1.95],
            [5.12, 3.58],
            [0.56, 3.12],
          ]
    panel(
      wing.map(([x, z]) => V(s * x, 0.152 - (x - 0.5) * 0.028, z)),
      'wing',
      'x',
      'z',
      0.106,
    )
    const [x0, z0] = wing.at(-3),
      [, z1] = wing.at(-2)
    rod(V(s * x0, 0.03, z0 - 0.29), V(s * x0, 0.005, z1 + 0.16), 0.071, 'navy', true, 6)
    rod(V(s * x0, 0.03, z0 - 0.38), V(s * x0, 0.03, z0 - 0.25), 0.065, s < 0 ? 'red' : 'cyan')
    if (single || heavy) {
      panel(
        [
          [0.49, -2.25],
          [heavy ? 2.94 : 2.32, -1.48],
          [heavy ? 2.92 : 2.25, -0.91],
          [0.54, heavy ? -0.37 : -0.82],
        ].map(([x, z]) => V(s * x, 0.35 + 0.026 * x, z)),
        'fore',
        'x',
        'z',
        0.061,
      )
    } else {
      panel(
        [
          [0.55, 3.62],
          [2.87, 5.61],
          [2.86, 6.36],
          [0.55, 6.12],
        ].map(([x, z]) => V(s * x, -0.02 - 0.039 * x, z)),
        'aft',
        'x',
        'z',
        0.072,
      )
    }
    if (heavy)
      panel(
        [V(s * 0.85, -0.23, 3.97), V(s * 1.48, -1.27, 5.78), V(s * 1.47, -1.3, 6.5), V(s * 0.86, -0.25, 6)],
        'aft',
        'z',
        'y',
        0.075,
      )
    if (!single || s === 1) {
      const tail = [
        [2.21, 0.37],
        [3.53, 1.45],
        [heavy ? 4.06 : 4.77, single ? 3.44 : 2.86],
        [heavy ? 5.47 : 5.93, single ? 3.42 : 2.82],
        [6.29, 0.37],
      ]
      const fin = tail.map(([z, y]) =>
        V(single ? 0 : s * (heavy ? 1.08 + y * 0.415 : type === 1 ? 0.87 + y * 0.35 : 0.74 + y * 0.237), y, z),
      )
      panel(fin, 'fin', 'z', 'y', 0.104)
      rod(fin[2], fin[3], 0.056, 'navy')
      rod(fin[3], offset(fin[3], 0, 0, 0.12), 0.044, 'red')
    }
  }
  // Engine petals, internal baffles and soot-darkened exhaust aperture.
  const engines = single ? [0] : [-0.692, 0.692]
  for (const x of engines) {
    loft(
      'nozzle',
      [
        [5.84, 0.636, 0.642],
        [6.17, 0.681, 0.69],
        [6.67, 0.638, 0.642],
        [7.06, 0.541, 0.541],
      ],
      x,
      11,
      false,
      null,
      'dark',
      [0, 1, 2, 3],
    )
    rod(V(x, 0, 7.05), V(x, 0, 7.078), 0.421, 'shadow', true, 14)
    rod(V(x, 0, 7.079), V(x, 0, 7.09), 0.342, 'dark', true, 14)
  }
  const result = finish('body')
  return { result, engines }
}
function gear(mat) {
  const { rod, panel, finish } = builder(mat)
  function wheel(x, z, r, y) {
    const a = V(x - 0.122, y, z),
      b = V(x + 0.122, y, z)
    rod(a, b, r, 'tire', true, 16)
    for (const s of [-1, 1]) {
      const p = V(x + s * 0.112, y, z)
      rod(p, offset(p, s * 0.02, 0, 0), r * 0.63, 'metal', true, 12)
      rod(p, offset(p, s * 0.031, 0, 0), r * 0.42, 'paper', false, 10)
      rod(p, offset(p, s * 0.04, 0, 0), r * 0.175, 'ink', false, 8)
    }
  }
  for (const s of [-1, 1]) {
    wheel(1.39 * s, 1.55, 0.328, -1.472)
    const foot = V(1.24 * s, -1.472, 1.55),
      mount = V(s * 0.95, -0.16, 1.29)
    rod(foot, mount, 0.067, 'metal', true)
    rod(mount, V(s * 1.17, -1.047, 1.46), 0.092, 'paper', true)
    rod(foot, V(s * 1.398, -1.48, 1.55), 0.072)
    rod(V(0.36 * s, -0.53, 1.29), V(1.23 * s, -1.21, 1.53), 0.041, 'shadow')
    rod(V(s * 1.058, -0.85, 1.44), V(s * 0.65, -0.39, 0.85), 0.057)
    panel(
      [V(1.27 * s, -0.24, 0.94), V(1.39 * s, -0.97, 1.22), V(1.39 * s, -0.98, 1.85), V(1.27 * s, -0.24, 2.07)],
      'base',
      'z',
      'y',
      0.04,
    )
  }
  wheel(0, -3.81, 0.259, -1.541)
  rod(V(0, -0.36, -3.926), V(0, -1.18, -3.826), 0.092, 'paper', true)
  rod(V(0, -1.11, -3.84), V(0, -1.54, -3.81), 0.068, 'metal', true)
  rod(V(0, -1.22, -3.84), V(0, -0.33, -3.12), 0.049, 'shadow')
  for (const s of [-1, 1]) rod(V(0, -1.14, -3.854), V(0.146 * s, -1.54, -3.81), 0.038, 'shadow', true, 6)
  rod(V(0, -0.922, -3.9), V(0, -0.922, -3.991), 0.113, 'lamp', true)
  panel(
    [V(-0.156, -0.384, -4.213), V(-0.156, -0.821, -4.208), V(-0.156, -0.752, -3.47), V(-0.156, -0.382, -3.18)],
    'main',
    'z',
    'y',
    0.036,
  )
  return finish('gear')
}
function missile(mat, radar) {
  const { loft, panel, rod, finish } = builder(mat)
  const len = radar ? 1.66 : 1.375
  loft(
    'missile',
    [
      [-len, 0.018, 0.018],
      [-len + 0.34, 0.087, 0.087],
      [-0.87, 0.104, 0.104],
      [len - 0.03, 0.104, 0.104],
      [len, 0.092, 0.092],
    ],
    0,
    4,
    false,
    'ink',
    'ink',
    [1, 4],
  )
  for (const s of [-1, 1]) {
    for (const [z, start, width] of [
      [len - 0.095, 0.58, 0.28],
      [-0.51, 0.428, 0.196],
    ]) {
      const pts = [
        [0.073, z - start],
        [width, z - 0.227],
        [width, z],
        [0.074, z - 0.041],
      ]
      panel(
        pts.map(([x, z]) => V(s * x, 0, z)),
        'base',
        'x',
        'z',
        0.026,
      )
      if (s < 0 || z > 0)
        panel(
          pts.map(([x, z]) => V(0, s * x, z)),
          radar ? 'navy' : 'paper',
          'z',
          'y',
          0.026,
        )
    }
  }
  rod(V(0, 0.05, -0.165), V(0, 0.401, -0.162), 0.079, 'shadow')
  rod(V(0, 0.07, 0.301), V(0, 0.403, 0.3), 0.077, 'metal')
  return finish(radar ? 'radar' : 'ir')
}
function burner(mat, x) {
  const { loft, face, finish } = builder(mat)
  // Jagged tongues and dry streaks of pigment, tapering in the exhaust.
  loft(
    'orange',
    [
      [0, 0.417, 0.417],
      [0.19, 0.404, 0.397],
      [0.84, 0.265, 0.267],
      [1.816, 0.031, 0.033],
    ],
    0,
    7,
  )
  loft(
    'bright',
    [
      [0, 0.32, 0.317],
      [0.42, 0.372, 0.37],
      [1.28, 0.128, 0.147],
      [2.166, 0.011, 0.012],
    ],
    0,
    6,
  )
  const at = (a, r, z) => V(Math.cos(a) * r, Math.sin(a) * r, z)
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2,
      L = 1.32 + 0.84 * (0.5 + 0.5 * Math.sin(i * 17.487))
    face(at(a - 0.152, 0.398, 0.227), at(a + 0.152, 0.395, 0.231), at(a + 0.133, 0.247, L), 'orange', 1)
    face(
      at(a - 0.08, 0.413, 0.33),
      at(a + 0.08, 0.41, 0.344),
      at(a, 0.341, L * 0.82),
      i % 3 ? 'bright' : 'lamp',
      1,
    )
    face(at(a, 0.477, 0.201), at(a + 0.06, 0.483, 0.227), at(a - 0.04, 0.433, L * 0.65), 'red', 1)
    face(at(a, 0.227, 0.9), at(a + 0.4, 0.223, 0.873), at(a + 0.03, 0.091, L * 1.177), 'lamp', 1)
  }
  const mesh = finish('burner')
  mesh.position.set(x, 0, 7.09)
  return mesh
}

function template(type) {
  const mat = new T.MeshBasicMaterial({
    map: paint(type),
    vertexColors: true,
    side: T.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  })
  const { result, engines } = airframe(mat, type)
  const model = new T.Group()
  model.add(result, gear(mat))
  for (const x of engines) model.add(burner(mat, x))
  if (type !== 4 && type !== 5 && type !== 6) {
    const rails = [
      [4.928, 3.667],
      [3.904, 2.879],
      [2.217, 1.13],
      [3.025, 1.98],
      [0.557, 0.14],
    ]
    const count = [3, 4, 5, 3][type]
    const ir = missile(mat, false),
      radar = missile(mat, true)
    for (let i = 0; i < count; i++) {
      for (const s of [-1, 1]) {
        const rocket = (i >= 2 ? radar : ir).clone()
        const [x, z] = rails[i]
        rocket.position.set(
          x * s,
          i === 4 ? -1.037 : -0.278 - x * 0.027,
          z - (type === 0 ? 0 : type === 2 ? 0.347 : 0.76),
        )
        rocket.userData.ordinal = (i % 2) * 2 + (i === 4 ? 4 : 0) + (s === 1 ? 1 : 0)
        model.add(rocket)
      }
    }
  }
  model.scale.set(
    [1, 1.087, 1.25, 1.09, 2.72, 0.91, 1.014][type],
    type === 4 ? 1.944 : 1,
    [1.06, 1.13, 1.406, 1.08, 2.72, 0.966, 1.066][type],
  )
  return model
}
export function createJet(type = 0) {
  if (!templates.has(type)) templates.set(type, template(type))
  const model = templates.get(type).clone()
  updateJet(model, true, false, 4, 6, 0)
  return model
}
export function updateJet(model, gearDown, afterburner, irCount, radarCount, time = 0, distance = 0) {
  for (const child of model.children) {
    switch (child.name) {
      // Subpixel seams and stores should disappear before the silhouette does.
      case 'body':
        child.children[0].visible = distance < 380
        break
      case 'gear':
        child.visible = !!gearDown && distance < 380
        break
      case 'burner':
        child.visible = !!afterburner && distance < 1800
        child.children[0].visible = distance < 240
        if (child.visible) child.scale.z = 0.926 + 0.057 * Math.sin(51 * time) + 0.04 * Math.cos(73 * time)
        break
      case 'ir':
        child.visible = distance < 380 && child.userData.ordinal < irCount
        break
      case 'radar':
        child.visible = distance < 380 && child.userData.ordinal < radarCount
        break
    }
  }
}
