// Local axes: x right, y up, -z forward. Build each rigid component directly
// into one textured triangle buffer and one ink buffer. The prototype cache
// shares these immutable buffers across all units, including the hangar model.
import * as T from 'three'
import { paintVehicle, region } from './vehiclePaint.js'
const prototypes = new Map()
const both = [-1, 1],
  tau = Math.PI * 2,
  vector = (a) => new T.Vector3(...a)
const plain = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ],
  reverse = [
    [1, 0],
    [0, 0],
    [0, 1],
    [1, 1],
  ]
function pivot(parent, name, p) {
  const obj = new T.Group()
  obj.name = name
  obj.position.set(...p)
  parent.add(obj)
  return obj
}
function workshop(kind, id, enemy) {
  const group = new T.Group()
  const material = new T.MeshBasicMaterial({
    map: paintVehicle(kind, id, enemy),
    side: T.DoubleSide,
    vertexColors: true,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  })
  const pencil = new T.LineBasicMaterial({ color: 0x162033 })
  let pos = [],
    uv = [],
    color = [],
    ink = []
  function finish(parent = group) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setAttribute('color', new T.Float32BufferAttribute(color, 3))
    parent.add(new T.Mesh(g, material))
    if (ink.length) {
      const k = new T.BufferGeometry()
      k.setAttribute('position', new T.Float32BufferAttribute(ink, 3))
      parent.add(new T.LineSegments(k, pencil))
    }
    pos = []
    uv = []
    color = []
    ink = []
  }
  function line(...p) {
    for (let i = 1; i < p.length; i++) ink.push(...p[i - 1], ...p[i])
  }
  function face(points, t = 'base', f = 1, stroke = true, mapping = plain) {
    const [x, y, w, h] = region[t]
    for (let i = 2; i < points.length; i++) {
      for (const j of [0, i - 1, i]) {
        const [u, v] = mapping[j]
        pos.push(...points[j])
        uv.push((x + u * w) / 2048, 1 - (y + v * h) / 2048)
        color.push(f, f, f)
      }
    }
    if (stroke) line(...points, points[0])
  }
  function box([x, y, z], [w, h, d], col = 'base', side = col, end = col, top = col, outline = true) {
    w /= 2
    h /= 2
    d /= 2
    const a = [x - w, y + h, z - d],
      b = [x + w, y + h, z - d],
      c = [x + w, y + h, z + d],
      e = [x - w, y + h, z + d]
    const l = [x - w, y - h, z - d],
      m = [x + w, y - h, z - d],
      n = [x + w, y - h, z + d],
      o = [x - w, y - h, z + d]
    face([a, b, c, e], top, 1, false)
    face([l, m, n, o], col, 0.44, false)
    face([a, e, o, l], side, 0.93, false)
    face([c, b, m, n], side, 0.84, false)
    face([b, a, l, m], end, 0.98, false)
    face([e, c, n, o], end, 0.72, false)
    if (outline) {
      line(a, b, c, e, a, l, m, n, o, l)
      line(b, m)
      line(c, n)
      line(e, o)
    }
  }
  // Arbitrary-axis tapered tube, radial UV end caps and hand-lit facets
  function tube(a, b, r, c = 'base', n = 10, R = r, front = c, back = c, outline = true) {
    const axis = vector(b).sub(vector(a)).normalize()
    const up = Math.abs(axis.y) > 0.97 ? new T.Vector3(0, 0, 1) : new T.Vector3(0, 1, 0)
    const across = new T.Vector3().crossVectors(axis, up).normalize()
    up.crossVectors(across, axis)
    const p = [],
      q = [],
      m = [],
      lit = []
    for (let i = 0; i < n; i++) {
      const k = (tau * (i + 0.5)) / n,
        u = Math.cos(k),
        v = Math.sin(k)
      const dir = up.clone().multiplyScalar(v).addScaledVector(across, u)
      p.push(vector(a).addScaledVector(dir, r).toArray())
      q.push(vector(b).addScaledVector(dir, R).toArray())
      lit.push(0.74 + 0.27 * dir.y - 0.085 * dir.x - 0.07 * dir.z)
      m.push([0.5 + u * 0.5, 0.5 - v * 0.5])
    }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      face([p[i], q[i], q[j], p[j]], c, (lit[i] + lit[j]) * 0.5, false)
      if (outline && n <= 8 && i % 2 === 0) line(p[i], q[i])
    }
    if (front) face(p, front, 0.96, outline, m)
    if (back) face(q, back, 0.85, outline, m)
  }
  function rod(a, b, r = 0.04, c = 'ink') {
    tube(a, b, r, c, 6, r, c, c, false)
  }
  // Longitudinal fuselage sections, specified by z, bottom, top, half-width
  function shell(x, sections, skins = [], end = 'shadow') {
    let prev
    sections.forEach(([z, y, t, w, v = w * 0.7], k) => {
      const dy = t - y
      const ring = [
        [-v, t],
        [v, t],
        [w, t - 0.2 * dy],
        [w, y + 0.22 * dy],
        [v, y],
        [-v, y],
        [-w, y + 0.22 * dy],
        [-w, t - 0.2 * dy],
      ].map(([u, h]) => [u + x, h, z])
      if (prev) {
        const s = skins[k - 1] || 'base'
        const shades = [1, 0.96, 0.8, 0.62, 0.42, 0.57, 0.96, 1]
        for (let i = 0; i < 8; i++) {
          const j = (i + 1) % 8
          face(
            [prev[i], ring[i], ring[j], prev[j]],
            i === 2 || i === 6 ? s : i === 0 ? 'light' : i >= 3 && i <= 5 ? 'shadow' : 'base',
            shades[i],
            false,
            i === 2
              ? reverse
              : i === 6
                ? [
                    [0, 1],
                    [1, 1],
                    [1, 0],
                    [0, 0],
                  ]
                : plain,
          )
          if (i !== 4 && i !== 3) line(prev[i], ring[i])
        }
      }
      line(...ring, ring[0])
      if (!prev || k === sections.length - 1)
        face(
          ring,
          end,
          0.85,
          false,
          ring.map(([u, h]) => [((u - x) / w) * 0.5 + 0.5, (t - h) / dy]),
        )
      prev = ring
    })
  }
  // Armor fabricated from corresponding top and bottom plan outlines.
  function slab(low, high, skin = 'base', top = 'light') {
    const n = low.length
    for (const ring of [low, high]) {
      const xx = ring.map((v) => v[0]),
        zz = ring.map((v) => v[2])
      const u = Math.min(...xx),
        v = Math.min(...zz)
      face(
        ring,
        ring === low ? 'shadow' : top,
        ring === low ? 0.54 : 1,
        true,
        ring.map(([x, y, z]) => [(x - u) / (Math.max(...xx) - u), (z - v) / (Math.max(...zz) - v)]),
      )
    }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      face(
        [high[i], high[j], low[j], low[i]],
        Array.isArray(skin) ? skin[i] : skin,
        0.87 + 0.08 * Math.sin((i * tau) / n),
        false,
        reverse,
      )
      line(high[i], low[i])
    }
  }
  return { group, face, line, box, tube, rod, finish, shell, slab }
}
function apache(w, enemy) {
  const { group, face, line, box, tube, rod, finish, shell, slab } = w
  shell(
    0,
    [
      [-6.73, 1.36, 1.84, 0.36],
      [-5.9, 1.12, 2.07, 0.68],
      [-4.9, 1, 2.06, 0.78],
      [-2.95, 0.92, 2.15, 0.86],
      [-1.26, 0.87, 2.34, 0.94],
      [0.92, 0.98, 2.44, 0.86],
      [2.18, 1.39, 2.51, 0.68],
      [2.56, 1.6, 2.47, 0.57],
    ],
    ['base', 'shield', 'skin', 'base', 'skin', 'vent', 'base'],
  )
  // Upper deck and stepped transmission fairing
  shell(
    0,
    [
      [-2.25, 2.02, 2.84, 0.65],
      [-1.59, 2.05, 3.47, 0.75],
      [-0.47, 2.1, 3.44, 0.77],
      [1.29, 2.14, 3.03, 0.65],
      [2.68, 2.09, 2.44, 0.43],
    ],
    ['shadow', 'vent', 'skin', 'base'],
  )
  shell(
    0,
    [
      [1.57, 1.56, 2.6, 0.6],
      [2.9, 1.61, 2.39, 0.49],
      [5.46, 1.91, 2.5, 0.295],
      [6.35, 1.99, 2.58, 0.25],
      [7.37, 2.12, 2.61, 0.19],
    ],
    ['vent', 'unit', 'accent', 'base'],
  )
  // Two sloping windscreens with an opaque lower sill, a separate canopy
  // frame and staggered crew. All glass is painted directly onto solid faces.
  function cab(z0, z1, z2, z3, floor, roof, width, sill) {
    const post = (s, h, z, r = width) => [s * r, h, z]
    const edge = (a, b) => {
      rod(a, b, 0.055, 'ink')
      rod([a[0], a[1] + 0.027, a[2]], [b[0], b[1] + 0.027, b[2]], 0.031, 'light')
    }
    const cap = []
    for (const s of both) {
      const a = post(s, floor, z0, width + 0.05),
        b = post(s, roof, z1, width - 0.11),
        c = post(s, roof - 0.04, z2, width - 0.09)
      const d = post(s, floor + 0.06, z3, width + 0.06),
        e = post(s, floor + 0.02, z1, width + 0.07)
      const l = post(s, sill, z0, width + 0.07),
        m = post(s, sill - 0.04, z3, width + 0.12)
      face([b, c, d, e], 'pilot', 1, true, s === 1 ? reverse : plain)
      face([b, e, a], 'glass', 0.9)
      face([a, d, m, l], 'shadow', 0.99)
      face([a, e, d], 'base', 0.92)
      edge(b, c)
      edge(a, b)
      edge(c, d)
      edge(a, d)
      rod(b, e, 0.036, 'ink')
      if (!enemy) {
        rod(e, [e[0], e[1], e[2] + 0.32], 0.034, 'accent')
        const x = s * (width + 0.11)
        box([x, floor - 0.085, z2 - 0.2], [0.08, 0.048, 0.26], 'steel')
        for (const j of [0.07, 0.78]) box([x, floor - 0.14, z1 + j], [0.086, 0.079, 0.097], 'ink')
        line([x, floor - 0.14, z1 + 0.04], [x, floor - 0.15, z2 - 0.34])
      }
      cap.push([a, b, c, d, l, m])
    }
    const [a, b, c, d, l, m] = cap[0],
      [A, B, C, D, L, M] = cap[1]
    face([B, b, a, A], 'glass')
    face([b, B, C, c], 'base')
    face([c, C, D, d], 'shadow')
    face([a, A, L, l], 'base')
    face([d, D, M, m], 'base')
    edge(a, A)
    edge(b, B)
    edge(c, C)
    if (!enemy) {
      rod([-0.19, a[1] + 0.01, z0 - 0.046], [0.22, roof - 0.23, z1 - 0.244], 0.02, 'ink')
      rod([0.16, roof - 0.28, z1 - 0.298], [0.35, roof - 0.11, z1 - 0.142], 0.028, 'ink')
      box(
        [0, roof + 0.014, (z1 + z2) / 2],
        [(width - 0.17) * 2, 0.053, z2 - z1 - 0.06],
        'shadow',
        'ink',
        'ink',
        'glass',
      )
    }
  }
  cab(-5.83, -4.96, -3.98, -3.45, 2.02, 2.98, 0.601, 1.69)
  cab(-4.12, -3.28, -1.84, -1.38, 2.43, 3.51, 0.673, 1.8)
  // Nose sensor turret with two separate optical heads
  tube([0, 1.34, -6.64], [0, 2.1, -6.64], 0.415, 'shadow', 12, 0.415, 'ink', 'ink')
  tube([-0.43, 1.61, -6.68], [0.43, 1.61, -6.68], 0.399, 'shadow', 12, 0.399, 'shield', 'shield')
  box([0, 1.655, -6.957], [0.73, 0.4, 0.18], 'ink', 'rubber', 'black')
  for (const s of both) {
    const x = 0.176 * s
    tube(
      [x, 1.66, -7.116],
      [x, 1.66, -7.03],
      s > 0 ? 0.14 : 0.119,
      'steel',
      12,
      s > 0 ? 0.14 : 0.119,
      s > 0 ? 'lens' : 'navy',
    )
    tube([x - 0.04, 1.702, -7.128], [x - 0.04, 1.702, -7.115], 0.031, 'lamp', 7)
  }
  tube([-0.276, 2.044, -6.66], [0.276, 2.044, -6.66], 0.262, 'base', 10, 0.262, 'ink', 'ink')
  box([0, 2.082, -6.857], [0.396, 0.231, 0.16], 'rubber', 'ink', 'navy')
  box([-0.052, 2.116, -6.946], [0.208, 0.068, 0.022], 'lens')
  rod([0, 1.22, -5.32], [0, 1.5, -6.83], 0.105, 'shadow')
  // Optical countermeasures, side sponsons, boarding steps and suspension
  for (const s of both) {
    shell(
      s * 0.772,
      [
        [-5.21, 1.39, 1.62, 0.117],
        [-4.71, 1.266, 1.77, 0.233],
        [-2.16, 1.146, 1.814, 0.33],
        [-1.07, 1.29, 1.95, 0.261],
      ],
      ['accent', 'skin', 'vent'],
    )
    box([s * 0.645, 1.654, -5.64], [0.153, 0.244, 0.381], 'base', 'shield', 'ink')
    box([s * 0.505, 1.927, -5.975], [0.195, 0.211, 0.27], 'shadow', 'base', s < 0 ? 'lamp' : 'lens')
    if (!enemy) {
      rod([s * 0.549, 1.927, -6.06], [s * 0.62, 1.91, -6.935], 0.026, 'ink')
      for (const z of [-4.75, -3.25]) {
        rod([s * 0.884, 1.235, z], [s * 1.152, 1.057, z], 0.027, 'ink')
        rod([s * 0.884, 1.215, z + 0.62], [s * 1.152, 1.057, z + 0.62], 0.027, 'ink')
        rod([s * 1.152, 1.057, z], [s * 1.152, 1.057, z + 0.62], 0.04, 'steel')
      }
    }
    const axle = [s * 1.303, 0.394, -2.63]
    rod([s * 0.62, 1.5, -3.1], axle, 0.116, 'shadow')
    rod([s * 0.73, 1.28, -1.49], axle, 0.097, 'ink')
    rod([s * 0.943, 1.355, -2.384], axle, 0.072, 'steel')
    rod([s * 0.943, 1.355, -2.384], [s * 1.156, 0.819, -2.522], 0.102, 'base')
    tube([s * 1.254, 0.394, -2.63], [s * 1.542, 0.394, -2.63], 0.4, 'rubber', 18, 0.4, 'ink', 'rubber')
    tube([s * 1.542, 0.394, -2.63], [s * 1.57, 0.394, -2.63], 0.222, 'steel', 14, 0.215, 'ink', 'wheel')
    // T700 nacelles, round inlet cuffs and cut back black heat suppressors
    const x = s * 1.139,
      y = 2.633
    shell(
      x,
      [
        [-1.387, 2.146, 3.122, 0.467],
        [-0.98, 2.069, 3.208, 0.572],
        [1, 2.122, 3.178, 0.542],
        [1.55, 2.198, 3.024, 0.49],
        [2.156, 2.365, 2.945, 0.463],
      ],
      ['base', 'skin', 'vent', 'shadow'],
      'ink',
    )
    tube([x, y, -1.53], [x, y, -1.16], 0.462, 'shadow', 14, 0.501, 'steel')
    tube([x, y, -1.604], [x, y, -1.513], 0.46, 'base', 14, 0.455, 'light')
    tube([x, y, -1.62], [x, y, -1.59], 0.413, 'rubber', 14, 0.412, 'fan')
    tube([x, y, -1.69], [x, y, -1.625], 0.059, 'steel', 9, 0.142, 'ink')
    box([x, 2.644, 2.145], [0.822, 0.503, 0.45], 'ink', 'track', 'black', 'vent')
    box([x, 2.684, 2.378], [0.72, 0.304, 0.041], 'black')
    for (const k of [-1, 0, 1])
      box([x + k * 0.19, 2.683, 2.402], [0.048, 0.285, 0.082], 'track', 'ink', 'steel')
    if (!enemy) {
      box([x, 3.204, -0.275], [0.51, 0.11, 0.75], 'base', 'shadow', 'ink', 'vent')
      rod([x + s * 0.475, 2.94, -0.945], [x + s * 0.445, 2.925, 0.9], 0.021, 'light')
      box([x + s * 0.579, 2.611, -0.78], [0.078, 0.155, 0.248], 'shadow', 'red')
      for (let k = 0; k < 4; k++) box([x + s * 0.53, 2.379, 0.23 + k * 0.132], [0.073, 0.102, 0.064], 'ink')
    }
    // Tapered stub wings and hardpoints
    const profile = [
      [0.69, -1.156],
      [2.994, -0.647],
      [3.01, 0.556],
      [0.738, 0.768],
    ]
    const foil = (h) => profile.map(([X, z]) => [X * s, h - X * 0.064, z])
    slab(foil(1.901), foil(2.082), ['base', 'accent', 'shadow', 'ink'], 'wing')
    box([2.971 * s, 1.824, -0.075], [0.137, 0.214, 1.271], 'accent', 'shadow', s === 1 ? 'lens' : 'red')
    for (const u of [1.556, 2.508]) box([u * s, 1.662, -0.071], [0.198, 0.431, 1.063], 'shadow', 'shield')
    // Inboard 19-shot rocket pod
    const pod = (z) => [1.556 * s, 1.206, z]
    tube(pod(-1.421), pod(0.84), 0.369, 'shadow', 14, 0.369, 'ink', 'track')
    tube(pod(-1.4), pod(-1.241), 0.38, 'accent', 14)
    tube(pod(0.36), pod(0.452), 0.38, 'ink', 14)
    tube(pod(-1.505), pod(-1.419), 0.357, 'steel', 14, 0.369, 'track')
    for (let i = 0; i < (enemy ? 7 : 19); i++) {
      const th = ((i - 1) * tau) / (i > 6 ? 12 : 6),
        r = !i ? 0 : i <= 6 ? 0.125 : 0.249
      const hole = [1.556 * s + Math.cos(th) * r, 1.206 + Math.sin(th) * r, -1.524]
      tube(hole, [hole[0], hole[1], -1.5], 0.049, 'steel', 6, 0.056, 'black', 'ink', false)
    }
    // Outboard four-rail missile rack
    box([2.508 * s, 1.445, 0.015], [0.657, 0.119, 1.15], 'ink', 'track')
    box([2.508 * s, 1.225, -0.03], [0.076, 0.451, 1.035], 'ink')
    for (const k of both)
      for (const h of [1.014, 1.329]) {
        const u = 2.508 * s + 0.186 * k,
          p = (z) => [u, h, z],
          a = enemy ? 6 : 9
        tube(p(-1.31), p(0.836), 0.102, 'rocket', a, 0.102, 'ink', 'black', false)
        tube(p(-1.6), p(-1.303), 0.036, 'ink', a, 0.101, 'lens', 'ink', false)
        if (!enemy) {
          line([u + 0.096 * s, h, -1.303], [u + 0.096 * s, h, 0.836])
          for (const e of both) {
            face(
              [
                [u, h, 0.347],
                [u + e * 0.17, h, 0.576],
                [u + e * 0.17, h, 0.85],
                [u, h, 0.793],
              ],
              'base',
            )
            face(
              [
                [u, h, 0.347],
                [u, h + e * 0.156, 0.576],
                [u, h + e * 0.156, 0.85],
                [u, h, 0.793],
              ],
              'paper',
            )
          }
        }
      }
  }
  // Chin mounting and tailwheel
  tube([0, 0.815, -4.32], [0, 1.15, -4.32], 0.299, 'ink', 12)
  box([0, 1.798, 5.338], [0.32, 0.376, 1.26], 'shadow')
  for (const s of both) {
    rod([s * 0.116, 1.894, 5.153], [s * 0.046, 0.606, 6.443], 0.072, 'ink')
    rod([s * 0.142, 1.978, 6.46], [s * 0.046, 0.606, 6.443], 0.058, 'steel')
    rod([s * 0.046, 0.606, 6.443], [s * 0.095, 0.269, 6.687], 0.052, 'base')
  }
  tube([-0.101, 0.268, 6.687], [0.101, 0.268, 6.687], 0.272, 'rubber', 13, 0.272, 'rubber', 'rubber')
  tube([-0.132, 0.268, 6.687], [0.132, 0.268, 6.687], 0.153, 'shadow', 12, 0.153, 'wheel', 'wheel')
  // Stabilator with black trim and warning stripes
  for (const s of both) {
    const stabilizer = (y) => [
      [0.06 * s, y, 6.943],
      [1.681 * s, y - 0.112, 6.606],
      [1.63 * s, y - 0.116, 7.423],
      [0.08 * s, y, 7.86],
    ]
    slab(stabilizer(2.016), stabilizer(2.119), ['shadow', 'accent', 'base', 'shadow'], 'wing')
  }
  slab(
    [
      [-0.228, 2.06, 5.98],
      [0.228, 2.06, 5.98],
      [0.229, 2.06, 7.579],
      [-0.229, 2.06, 7.579],
    ],
    [
      [-0.089, 4.093, 7.272],
      [0.089, 4.093, 7.272],
      [0.089, 4.093, 8.19],
      [-0.089, 4.093, 8.19],
    ],
    ['shadow', 'badge', 'accent', 'badge'],
  )
  box([0, 4.108, 7.732], [0.208, 0.118, 0.968], 'accent')
  box([0, 4.209, 7.952], [0.118, 0.137, 0.141], 'red')
  rod([-0.388, 3.429, 7.552], [0.418, 3.429, 7.552], 0.17, 'ink')
  rod([0, 2.461, 4.033], [0, 2.91, 4.1], 0.051, 'shadow')
  rod([0, 2.44, 3.915], [0, 2.91, 4.1], 0.051, 'base')
  rod([0, 2.777, 1.76], [0, 3.18, 2.106], 0.042, 'ink')
  // Rotor mast and Longbow radar
  const mast = (y) => [0, y, -1.05]
  for (const [y, Y, r, c] of [
    [3.416, 3.717, 0.33, 'shadow'],
    [3.707, 3.838, 0.467, 'track'],
    [3.806, 4.601, 0.181, 'steel'],
    [4.055, 4.271, 0.293, 'ink'],
    [4.42, 4.62, 0.329, 'shadow'],
    [4.626, 4.85, 0.783, 'rubber'],
  ]) {
    tube(mast(y), mast(Y), r, c, 16)
  }
  tube(mast(4.5), mast(4.63), 0.31, 'track', 16, 0.781)
  tube(mast(4.842), mast(4.98), 0.779, 'track', 16, 0.492, 'ink', 'steel')
  for (const s of both) {
    rod([s * 0.492, 3.334, -0.68], [s * 0.145, 3.854, -1.037], 0.062, 'steel')
    rod([s * 0.33, 3.254, -1.372], [s * 0.16, 3.839, -1.119], 0.062, 'steel')
  }
  finish()
  // Blades use a single spanwise UV island so safety stripes stay on tips.
  function blade(theta, r, scale, vertical) {
    const point = (x, y, z) => {
      const X = x * Math.cos(theta) - z * Math.sin(theta),
        Z = z * Math.cos(theta) + x * Math.sin(theta)
      return vertical ? [y, Z, X] : [X, y, Z]
    }
    const root = 0.74 * scale,
      tip = r,
      width = 0.265 * scale
    const shell = (h) => [
      point(root, h, -width * 0.76),
      point(tip, h - 0.153 * scale, -width * 0.54),
      point(tip - 0.086 * scale, h - 0.13 * scale, width * 1.27),
      point(root, h, width * 0.85),
    ]
    const lo = shell(-0.031 * scale),
      hi = shell(0.042 * scale)
    face(lo, 'blade', 0.72)
    face(hi, 'blade')
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4
      face([lo[j], lo[k], hi[k], hi[j]], j === 1 ? 'gold' : 'ink', 0.91, false)
    }
    rod([0, 0, 0], point(1.245 * scale, 0, 0), 0.109 * scale, 'steel')
    tube(point(0.648 * scale, 0, 0), point(0.903 * scale, 0, 0), 0.147 * scale, 'ink', 7)
    if (!vertical) {
      rod(point(0.159, -0.249, 0), point(0.678, 0.019, 0.101), 0.037, 'steel')
      rod(point(0.171, 0.096, 0), point(0.902, 0.06, -0.055), 0.046, 'ink')
    }
  }
  const rotor = pivot(group, 'rotor', mast(4.09))
  for (let i = 0; i < 4; i++) blade((tau * i) / 4, 7.32, 1, false)
  finish(rotor)
  const tail = pivot(group, 'tail', [-0.413, 3.429, 7.552])
  for (const a of [0, 1.07, Math.PI, Math.PI + 1.07]) blade(a, 1.113, 0.334, true)
  tube([-0.127, 0, 0], [0.126, 0, 0], 0.118, 'steel', 9, 0.118, 'accent')
  finish(tail)
  const base = pivot(group, 'turret', [0, 0.86, -4.32])
  const gun = pivot(base, 'elevation', [0, 0, 0])
  const bore = pivot(gun, 'recoil', [0, 0, 0])
  tube([-0.24, 0, 0], [0.24, 0, 0], 0.177, 'shadow', 9, 0.177, 'shield', 'shield')
  box([0, -0.031, -0.125], [0.289, 0.211, 0.655], 'track', 'vent')
  rod([0, 0, -0.254], [0, 0, -0.675], 0.102, 'ink')
  rod([0, 0, -0.497], [0, 0, -1.721], 0.066, 'track')
  tube([0, 0, -1.73], [0, 0, -1.569], 0.092, 'steel', 9, 0.092, 'black')
  rod([-0.111, 0.084, -0.23], [-0.063, 0.087, -0.934], 0.033, 'ink')
  finish(bore)
  pivot(bore, 'muzzle', [0, 0, -1.73])
}
const parts = new WeakMap()
export function createVehicle(kind, variant = 0, enemy = false) {
  const id = enemy ? 0 : Math.max(0, Math.min(2, Number(variant) || 0))
  const key = kind + id + (enemy ? '-opfor' : '')
  if (!prototypes.has(key)) {
    const w = workshop(kind, id, enemy)
    if (kind === 'heli') apache(w, enemy)
    else tank(w, enemy)
    prototypes.set(key, w.group)
  }
  const group = prototypes.get(key).clone()
  group.name = kind
  animateVehicle(group, {})
  return group
}
function bindings(group) {
  if (!parts.has(group)) {
    const nodes = { wheels: [] }
    group.traverse((child) => {
      if (child.name === 'wheel') nodes.wheels.push(child)
      else if (child.name) nodes[child.name] = child
    })
    parts.set(group, nodes)
  }
  return parts.get(group)
}
export function vehicleMuzzle(group, out = new T.Vector3()) {
  return bindings(group).muzzle.getWorldPosition(out)
}
export function animateVehicle(
  group,
  { time = 0, spin = 1, turret = 0, elevation = 0, travel = 0, recoil = 0 } = {},
) {
  const n = bindings(group)
  if (n.rotor) {
    n.rotor.rotation.y = 0.28 + time * 30.2 * spin
    n.tail.rotation.x = 0.5 - time * 113 * spin
  } else for (const wheel of n.wheels) wheel.rotation.x = -travel / wheel.userData.radius
  n.turret.rotation.y = -turret
  n.elevation.rotation.x = elevation
  n.recoil.position.z = recoil * (n.rotor ? 0.069 : 0.31)
}

function tank(w, enemy) {
  const { group, face, line, box, tube, rod, finish, slab } = w
  function plan(y, p) {
    return p.map(([x, z]) => [x, y, z])
  }
  function ring(y, x, z0, z1, bevel = 0.15) {
    return plan(y, [
      [-x + bevel, z0],
      [x - bevel, z0],
      [x, z0 + bevel],
      [x, z1 - bevel],
      [x - bevel, z1],
      [-x + bevel, z1],
      [-x, z1 - bevel],
      [-x, z0 + bevel],
    ])
  }
  // Continuous track shoes with grouser pads, solid sidewalls and armored idlers.
  for (const s of both) {
    const x = s * 1.331
    const path = [
      [0.009, -2.528],
      [0.009, 2.528],
      [0.442, 3.39],
      [0.651, 3.56],
      [0.934, 3.564],
      [1.239, 3.21],
      [1.239, -3.21],
      [0.934, -3.564],
      [0.651, -3.56],
      [0.442, -3.39],
    ]
    for (let i = 0; i < path.length; i++) {
      const [a, b] = path[i],
        [c, d] = path[(i + 1) % path.length]
      const len = Math.hypot(c - a, d - b)
      const edge = (x, p, h) => [
        x,
        a + (c - a) * p + ((d - b) * h) / len,
        b + (d - b) * p - ((c - a) * h) / len,
      ]
      const track = (p, q, h, k, width, col) => {
        const l = x - width,
          r = x + width
        const u = [edge(l, p, h), edge(r, p, h), edge(r, q, h), edge(l, q, h)]
        const v = [edge(l, p, k), edge(r, p, k), edge(r, q, k), edge(l, q, k)]
        face(u, col, 0.88, false)
        face(v, 'rubber', 0.61, false)
        for (let j = 0; j < 4; j++)
          face([u[j], u[(j + 1) % 4], v[(j + 1) % 4], v[j]], j % 2 ? col : 'ink', 0.75, false)
      }
      track(0, 1, 0, 0.114, 0.34, 'rubber')
      if (!enemy && a < 1.2) {
        const count = Math.ceil(len / 0.199)
        for (let j = 0; j < count; j++) {
          const p = j / count,
            q = (j + 0.87) / count
          track(p, q, -0.015, 0.088, 0.365, 'track')
          line(edge(x - 0.353, p, -0.016), edge(x + 0.353, p, -0.016))
          if (i > 0)
            face(
              [
                edge(x - 0.24, p + 0.1 / count, -0.018),
                edge(x + 0.24, p + 0.1 / count, -0.018),
                edge(x + 0.24, p + 0.75 / count, -0.018),
                edge(x - 0.24, p + 0.75 / count, -0.018),
              ],
              'rubber',
              0.9,
              false,
            )
        }
      }
    }
    box([x, 0.846, 0], [0.38, 0.764, 6.435], 'ink')
    for (let j = -3; j <= 3; j++) {
      const z = j * 0.824
      tube(
        [x - 0.267, 0.519, z],
        [x + 0.267, 0.519, z],
        0.405,
        'rubber',
        enemy ? 10 : 16,
        0.405,
        'rubber',
        'rubber',
      )
      if (enemy)
        tube([x, 0.519, z], [x + s * 0.284, 0.519, z], 0.334, 'shadow', 10, 0.334, 'base', 'wheel', false)
    }
    for (const j of both) {
      tube(
        [x - 0.241, 0.861, j * 3.142],
        [x + 0.241, 0.861, j * 3.142],
        0.322,
        'shadow',
        12,
        0.322,
        'ink',
        'ink',
      )
      tube([x, 0.861, j * 3.142], [x + s * 0.274, 0.861, j * 3.142], 0.269, 'steel', 12, 0.269, 'ink', 'wheel')
    }
  }
  // Welded tub, steep lower glacis, deck and sloping forward armor
  slab(
    ring(0.339, 0.96, -2.911, 3.174),
    ring(1.068, 1.329, -3.777, 3.509),
    ['shield', 'shadow', 'shadow', 'shadow', 'skin', 'shadow', 'shadow', 'shadow'],
    'shadow',
  )
  slab(
    ring(1.05, 1.753, -3.777, 3.591, 0.363),
    ring(1.546, 1.639, -2.366, 3.499, 0.195),
    ['base', 'light', 'base', 'shadow', 'vent', 'shadow', 'base', 'light'],
    'base',
  )
  const slope = (x, p, h = 0) => [x, 1.05 + 0.496 * p + h, -3.777 + 1.411 * p]
  for (let j = -2; j <= 2; j++) {
    const x = j * 0.534
    const tile = (p, q, h) => [
      slope(x - 0.259, p, h),
      slope(x + 0.259, p, h),
      slope(x + 0.259, q, h),
      slope(x - 0.259, q, h),
    ]
    slab(tile(0.016, 0.918, 0), tile(0.074, 0.953, 0.071), 'shadow', j === 0 ? 'wing' : 'shield')
    if (!enemy) {
      rod(slope(x - 0.208, 0.173, 0.08), slope(x - 0.208, 0.173, 0.132), 0.023, 'ink')
      rod(slope(x + 0.208, 0.173, 0.08), slope(x + 0.208, 0.173, 0.132), 0.023, 'ink')
      rod(slope(x - 0.208, 0.173, 0.132), slope(x + 0.208, 0.173, 0.132), 0.022, 'steel')
    }
  }
  box([0, 1.049, -3.748], [2.765, 0.106, 0.112], 'shadow')
  box([0, 0.772, -3.472], [0.623, 0.218, 0.087], 'ink', 'ink', 'unit')
  box([0, 1.559, -2.126], [0.866, 0.099, 0.438], 'base', 'shadow', 'shadow', 'shield')
  box([0, 1.661, -2.171], [0.576, 0.154, 0.223], 'shadow', 'ink', 'navy')
  box([0, 1.686, -2.296], [0.463, 0.036, 0.033], 'lens')
  for (const s of both) {
    // Top run hidden behind skirt and slabbed side armor
    box([s * 1.509, 1.349, 0.079], [0.558, 0.518, 6.88], 'shadow', 'shadow', 'base', 'base')
    box([s * 1.712, 0.944, 0.17], [0.139, 0.395, 6.477], 'rubber', 'track')
    for (let j = 0; j < 7; j++) {
      const z = -2.773 + j * 0.927
      const x = s * 1.792
      box([x, 1.202, z], [0.185, 0.654, 0.901], 'base', j === 4 ? 'badge' : 'shield', 'shadow', 'light')
      if (!enemy) {
        for (const k of both) {
          box([x, 1.536, z + k * 0.253], [0.245, 0.096, 0.081], 'track')
          box([x + s * 0.095, 0.891, z + k * 0.301], [0.031, 0.056, 0.09], 'shadow')
        }
        box([x + s * 0.101, 1.481, z], [0.036, 0.066, 0.313], 'ink')
      }
    }
    box([1.445 * s, 1.259, -3.431], [0.602, 0.292, 0.369], 'shadow', 'shield', 'track')
    for (const j of both) {
      const x = 1.445 * s + 0.129 * j
      tube([x, 1.26, -3.659], [x, 1.26, -3.585], 0.104, 'ink', 8, 0.116, j === s ? 'gold' : 'lamp')
      rod([x, 1.296, -3.682], [x, 1.296, -3.654], 0.026, 'paper')
    }
    rod([1.148 * s, 1.45, -3.534], [1.743 * s, 1.45, -3.534], 0.028, 'ink')
    for (const j of [1.148, 1.743]) rod([j * s, 1.45, -3.534], [j * s, 1.22, -3.68], 0.028, 'ink')
    box([1.521 * s, 1.237, 3.552], [0.454, 0.287, 0.158], 'shadow', 'track', 'ink')
    box([1.521 * s, 1.254, 3.642], [0.334, 0.142, 0.058], 'red', 'ink', 'red')
    // Shackle, towing cable anchors and grille covers
    for (const i of both) {
      const a = [s * 0.892, 0.791, 3.577 * i],
        b = [s * 0.88, 0.728, 3.748 * i],
        c = [s * 0.69, 0.728, 3.748 * i],
        d = [s * 0.673, 0.791, 3.577 * i]
      rod(a, b, 0.043, 'steel')
      rod(b, c, 0.043, 'steel')
      rod(c, d, 0.043, 'steel')
      box([s * 0.782, 0.824, 3.508 * i], [0.351, 0.21, 0.154], 'shadow')
    }
    for (let j = 0; j < 3; j++) {
      box([s * 0.651, 1.582, 2.14 + 0.512 * j], [1.204, 0.131, 0.464], 'shadow', 'base', 'shadow', 'vent')
    }
    box([1.516 * s, 1.589, 2.641], [0.381, 0.105, 1.447], 'base', 'shadow', 'base', 'shield')
    if (!enemy) {
      rod([s * 1.478, 1.692, 2.125], [s * 1.537, 1.692, 3.17], 0.039, 'track')
      tube([s * 1.539, 1.557, 3.184], [s * 1.539, 1.709, 3.184], 0.088, 'ink', 8)
    }
  }
  box([0, 1.1, 3.601], [1.287, 0.122, 0.146], 'shadow')
  tube([0, 1.492, -0.09], [0, 1.766, -0.09], 1.142, 'rubber', 20)
  finish()
  // Pair road wheel hubs across each axle, animate just their painted faces.
  if (!enemy) {
    for (let j = -3; j <= 3; j++) {
      const wheel = pivot(group, 'wheel', [0, 0.519, j * 0.824])
      wheel.userData.radius = 0.405
      for (const s of both) {
        tube([s * 1.572, 0, 0], [s * 1.617, 0, 0], 0.346, 'shadow', 16, 0.338, 'ink', 'wheel', false)
        tube([s * 1.615, 0, 0], [s * 1.653, 0, 0], 0.089, 'base', 8, 0.081, 'ink', 'light', false)
      }
      finish(wheel)
    }
  }
  const turret = pivot(group, 'turret', [0, 1.56, -0.09])
  const hull = (y, A, B, C, D, E, F) =>
    plan(y, [
      [-A, B],
      [A, B],
      [C, D],
      [C, E],
      [C - 0.297, F],
      [-C + 0.297, F],
      [-C, E],
      [-C, D],
    ])
  slab(
    hull(0.121, 0.585, -1.714, 1.356, -0.85, 1.505, 1.972),
    hull(0.475, 0.626, -1.94, 1.622, -0.817, 1.591, 2.154),
    ['shadow', 'shadow', 'shadow', 'base', 'vent', 'base', 'shadow', 'shadow'],
    'base',
  )
  slab(
    hull(0.469, 0.626, -1.94, 1.622, -0.817, 1.591, 2.154),
    hull(1.103, 0.593, -1.127, 1.289, -0.507, 1.455, 1.853),
    ['base', 'shield', 'unit', 'accent', 'skin', 'accent', 'unit', 'shield'],
    'light',
  )
  // Sloping cheek armor and auxiliary smoke launchers
  for (const s of both) {
    const plate = (h, x0, x1, z0, z1) =>
      plan(h, [
        [0.358 * s, z0],
        [x0 * s, z0],
        [x1 * s, z1],
        [x1 * s, z1 + 0.458],
        [0.374 * s, z1 + 0.092],
      ])
    slab(
      plate(0.374, 0.746, 1.509, -1.952, -1.054),
      plate(0.581, 0.765, 1.662, -2.018, -1.019),
      ['base', 'shadow', 'ink', 'shadow', 'shadow'],
      'base',
    )
    slab(
      plate(0.58, 0.765, 1.662, -2.018, -1.019),
      plate(1.121, 0.778, 1.369, -1.387, -0.644),
      ['base', 'shield', 'base', 'base', 'shadow'],
      'base',
    )
    box([s * 0.787, 1.134, -0.835], [0.567, 0.08, 0.573], 'shadow', 'base', 'ink', 'shield')
    for (let j = 0; j < 3; j++) {
      const lower = [1.391 * s, 0.778, -0.82 + 0.212 * j],
        upper = [1.722 * s, 1.064, -1.044 + 0.212 * j]
      tube(lower, upper, 0.096, 'shadow', 8, 0.098, 'ink', 'black')
    }
    if (!enemy) {
      rod([s * 1.124, 1.162, 0.218], [s * 1.124, 1.162, 1.334], 0.029, 'track')
      for (const z of [0.218, 0.727, 1.334]) rod([s * 1.124, 1.066, z], [s * 1.124, 1.162, z], 0.03, 'track')
    }
    box([s * 1.272, 0.773, 1.779], [0.448, 0.502, 0.594], 'shadow', 'shield', 'shield', 'light')
    // Tapered whip aerials attached to the rear turret corners
    tube([s * 0.942, 1.072, 1.441], [s * 0.942, 1.336, 1.441], 0.082, 'track', 8, 0.055)
    tube(
      [s * 0.942, 1.336, 1.441],
      [s * 0.969, s < 0 ? 2.536 : 2.221, 1.619],
      0.018,
      'ink',
      5,
      0.012,
      'ink',
      'ink',
      false,
    )
  }
  box([0, 0.738, 2.06], [2.141, 0.438, 0.409], 'base', 'shadow', 'unit', 'shield')
  for (const i of [-0.91, -0.529, 0.529, 0.91]) box([i, 0.734, 2.271], [0.041, 0.468, 0.058], 'track')
  // Circular hatches, vision blocks, rangefinder and top machine gun
  for (const s of both) {
    const x = s * 0.567,
      z = s < 0 ? 0.447 : 0.624
    tube([x, 1.1, z], [x, 1.249, z], 0.484, 'shadow', 16, 0.462, 'shadow', 'base')
    tube([x, 1.23, z], [x, 1.334, z], 0.425, 'base', 16, 0.422, 'shadow', 'shield')
    for (let k = -1; k <= 1; k++) {
      box(
        [x + k * 0.189, 1.313, z - 0.369 + 0.046 * Math.abs(k)],
        [0.157, 0.147, 0.159],
        'shadow',
        'ink',
        'navy',
      )
      box([x + k * 0.189, 1.341, z - 0.455 + 0.046 * Math.abs(k)], [0.108, 0.024, 0.031], 'lens')
    }
    rod([x - 0.12, 1.39, z + 0.114], [x + 0.12, 1.39, z + 0.114], 0.026, 'ink')
    for (const i of both) rod([x + 0.12 * i, 1.39, z + 0.114], [x + 0.12 * i, 1.32, z + 0.114], 0.027, 'ink')
  }
  box([0.683, 1.254, -0.397], [0.618, 0.376, 0.513], 'shadow', 'shield', 'ink', 'base')
  box([0.683, 1.293, -0.669], [0.454, 0.157, 0.048], 'navy')
  box([0.62, 1.326, -0.695], [0.276, 0.048, 0.013], 'lens')
  tube([-0.712, 1.083, -0.174], [-0.712, 1.575, -0.174], 0.135, 'track', 9, 0.091)
  box([-0.712, 1.579, -0.256], [0.154, 0.208, 0.759], 'ink', 'track')
  box([-0.917, 1.523, -0.212], [0.238, 0.274, 0.393], 'shadow', 'shield')
  rod([-0.712, 1.605, -0.573], [-0.712, 1.605, -1.645], 0.042, 'ink')
  tube([-0.712, 1.605, -1.69], [-0.712, 1.605, -1.522], 0.064, 'steel', 8, 0.064, 'black')
  box([-0.712, 1.728, -0.499], [0.082, 0.104, 0.17], 'track')
  finish(turret)
  const elevation = pivot(turret, 'elevation', [0, 0.65, -1.52])
  tube([-0.417, 0, 0], [0.417, 0, 0], 0.393, 'shadow', 12, 0.393, 'shield', 'shield')
  box([0, 0.006, -0.311], [0.756, 0.594, 0.542], 'shadow', 'shield', 'track', 'base')
  tube([0, 0, -0.735], [0, 0, -0.444], 0.265, 'shadow', 12, 0.328, 'ink')
  finish(elevation)
  const bore = pivot(elevation, 'recoil', [0, 0, 0])
  function segment(d1, d2, r, c, r2 = r, end = c) {
    tube([0, 0, -d2], [0, 0, -d1], r, c, 12, r2, end, 'shadow')
  }
  segment(0.21, 4.182, 0.109, 'track')
  segment(0.422, 1.251, 0.158, 'base', 0.207)
  segment(1.22, 1.306, 0.181, 'shadow')
  segment(1.271, 1.78, 0.153, 'base')
  segment(1.449, 1.571, 0.159, 'accent')
  segment(1.745, 2.384, 0.218, 'shadow', 0.216)
  segment(1.812, 2.29, 0.224, 'base')
  segment(2.382, 3.882, 0.139, 'base', 0.15)
  segment(3.393, 3.552, 0.145, 'accent')
  segment(3.603, 3.661, 0.145, 'ink')
  segment(3.847, 4.182, 0.167, 'shadow', 0.169, 'steel')
  segment(4.18, 4.19, 0.112, 'ink', 0.111, 'black')
  line([-0.113, 0.081, -2.398], [-0.114, 0.081, -3.849])
  line([0.113, 0.081, -2.398], [0.114, 0.081, -3.849])
  finish(bore)
  pivot(bore, 'muzzle', [0, 0, -4.19])
}
