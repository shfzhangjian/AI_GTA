import { height, obstacles } from './terrain.js'
import * as T from 'three'
import { rand, paint, sheet, wash, line, cross, poly, tooth, pigment } from './paper.js'
// Texture sources are shared across sorties. Disposal frees the GPU copy.
const cache = new Map()
function cached(key, fn) {
  if (!cache.has(key)) cache.set(key, fn())
  return cache.get(key).clone()
}
const ink = '#2d4864',
  cream = '#fff7d7',
  navy = '#1e3855'
function facade(front, tank) {
  const g = sheet(1536, 640),
    r = rand(141)
  const rect = (x, y, w, h, c) => {
    g.fillStyle = c
    g.fillRect(x, y, w, h)
  }
  wash(
    g,
    front
      ? tank
        ? ['#72989b', '#38677b', '#557d86']
        : ['#54aabd', '#1d78a2', '#458bb1']
      : ['#8fb7c6', '#345d9c', '#245691'],
  )
  for (let x = 0; x < 1536; x += 12) {
    line(g, '#173c6e', x, 0, x + 3 * r(), 640, 3, 0.25 + r() * 0.4)
    line(g, cream, x + 3, 0, x + 2, 640, 3, r() * 0.52)
  }
  if (front) {
    rect(116, 99, 1306, 550, navy)
    rect(124, 124, 1276, 516, '#23486b')
    for (let x = 190; x < 1390; x += 142) {
      line(g, navy, x, 158, x - 220, 390, 15)
      line(g, '#56738e', x, 158, x - 220, 390, 2)
      line(g, navy, x, 158, x, 640, 12)
    }
    for (let x = 114; x < 1434; x += 24) line(g, x % 48 ? '#102955' : '#273452', x, 154, x + 2, 640, 16, 0.25)
    for (const [start, end] of [
      [92, 588],
      [985, 1449],
    ]) {
      rect(start, 115, end - start, 526, tank ? '#365e79' : '#2174a4')
      for (let x = start; x < end; x += 11) {
        line(g, navy, x, 115, x + 2, 640, 3, 0.28 + r() * 0.42)
        line(g, '#cfdcea', x + 4 + r() * 2, 115, x + 5, 640, 2, 0.23 + r() * 0.39)
      }
      for (const x of [start, end - 7]) {
        rect(x - 3, 109, 10, 531, ink)
        rect(x - 1, 109, 5, 531, '#b8d2d5')
        for (let y = 380; y < 640; y += 22) line(g, cream, x, y, x + 1, y + 14, 6)
      }
      rect(start + 8, 142, end - start - 14, 85, ink)
      for (let x = start + 14; x < end - 28; x += 37) {
        for (let y = 149; y < 226; y += 39) {
          rect(x, y, 32, 33, r() < 0.75 ? '#90c4d9' : '#dee7d8')
          line(g, cream, x + 1, y + 19, x + 19, y + 1, 3, 0.55)
          line(g, ink, x + 4, y + 32, x + 31, y + 6, 2, 0.33)
        }
      }
      rect(start, 230, end - start, 7, cream)
      rect(start, 239, end - start, 4, navy)
      rect(start, 585, end - start, 27, ink)
      rect(start, 584, end - start, 3, cream)
    }
    g.font = 'bold 188px Arial'
    g.fillStyle = cream
    g.fillText(tank ? '12' : '04', 234, 435)
    rect(253, 458, 189, 6, cream)
    rect(179, 387, 42, 8, cream)
    rect(474, 387, 42, 8, cream)
    rect(1286, 462, 93, 178, navy)
    rect(1295, 468, 76, 166, '#5591b1')
    rect(1303, 478, 60, 56, ink)
    rect(1310, 482, 48, 48, '#bae3df')
    rect(112, 84, 1311, 29, navy)
    rect(96, 74, 1340, 13, cream)
    for (let x = 76; x <= 1460; x += 114) {
      line(g, ink, x, 31, x + 54, 71, 4)
      line(g, ink, x + 54, 71, x + 114, 31, 4)
      line(g, cream, x, 28, x + 54, 68, 2)
    }
  } else {
    for (let j = 50; j < 1510; j += 165) {
      rect(j, 129, 148, 117, navy)
      for (let x = j + 7; x < j + 142; x += 35) {
        for (let y = 137; y < 241; y += 34) rect(x, y, 29, 29, r() < 0.75 ? '#bddfe1' : '#95bacd')
      }
      rect(j + 150, 0, 6, 640, ink)
      rect(j + 157, 0, 5, 640, '#b5c6cf')
    }
  }
  rect(0, 0, 1536, 25, ink)
  rect(0, 6, 1536, 9, cream)
  rect(0, 618, 1536, 22, ink)
  cross(g, -0.56, 5600, 174, 1.07, 281)
  cross(g, 0.62, 3100, 78, 0.64, 631)
  tooth(g, 1.2)
  return paint(g)
}
function airportApron() {
  const g = sheet(1536),
    r = rand(662)
  g.fillStyle = '#e6e4d4'
  g.fillRect(0, 0, 1536, 1536)
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      let x = i * 384,
        y = j * 384
      g.fillStyle = ['#d3d4ce', '#dcded4', '#f0e7d9', '#dedfda', '#e4decc'][Math.floor(5 * r())]
      g.fillRect(x, y, 384, 384)
      line(g, '#fffdf1', x + 4, y, x + 3, y + 384, 3, 0.8)
      line(g, '#fffdf1', x, y + 3, x + 384, y + 2, 4, 0.8)
      line(g, '#384b5c', x, y, x + 1, y + 384, 3, 0.74)
      line(g, '#384b5c', x, y, x + 384, y + 1, 3, 0.69)
      for (let k = 0; k < 12; k++) {
        let u = x + r() * 338,
          v = y + r() * 360
        line(g, '#244464', u, v, u + r() * 93, v - 10 - r() * 21, r() * 3, 0.16)
      }
      if (r() > 0.52)
        poly(
          g,
          [x + 2, y + 32, x + 34, y + 39, x + 52, y + 79, x + 97, y + 98, x + 124, y + 136],
          null,
          '#435369',
          1,
        )
    }
  }
  cross(g, -0.38, 12000, 132, 0.91, 91)
  cross(g, 0.61, 4100, 112, 0.68, 81)
  tooth(g, 1.48)
  return paint(g, true)
}
export function buildings(root, map, kind, menu) {
  const f = new T.Group()
  root.add(f)
  const tank = kind === 'tank',
    r = rand(1231 + map)
  if (menu) f.rotation.y = -2.239
  const [dun, olive, scarlet, kraft, slate] = ['#d5b273', '#819057', '#a74a34', '#b68b58', '#52677e'].map(
    (c) => cached(c, () => pigment(c)),
  )
  const [blue, yellow, white, red] = ['#6f9fc3', '#ffbc19', '#fdf5dc', '#e0533e'].map((c) =>
    cached(c, () => pigment(c)),
  )
  const front = menu && cached('front' + kind, () => facade(true, tank)),
    side = menu && cached('side', () => facade(false))
  const mats = new Map()
  function m(o) {
    if (o.isMaterial) return o
    if (!mats.has(o)) mats.set(o, new T.MeshBasicMaterial(o.isTexture ? { map: o } : { color: o }))
    return mats.get(o)
  }
  function box(obj, x, y, z, w, h, d, c, wire = true) {
    const geom = new T.BoxGeometry(w, h, d)
    const mesh = new T.Mesh(geom, Array.isArray(c) ? c.map(m) : m(c))
    obj.add(mesh)
    mesh.position.set(x, y, z)
    if (wire) {
      const edges = new T.LineSegments(
        new T.EdgesGeometry(geom),
        new T.LineBasicMaterial({ color: '#263856', transparent: true, opacity: 0.92 }),
      )
      mesh.add(edges)
    }
    return mesh
  }
  function ground(obj, x, z, w, l, color, y = 0.04) {
    const plane = new T.Mesh(new T.PlaneGeometry(w, l), m(color))
    obj.add(plane)
    plane.position.set(x, y, z)
    plane.rotation.x = -Math.PI / 2
    return plane
  }
  function hangar(x, z, rot, size = 1) {
    const b = new T.Group()
    b.position.set(x, 0, z)
    b.rotation.y = rot
    b.scale.setScalar(size)
    f.add(b)
    box(b, 0, 4, -10, 20, 8, 20, [side, side, blue, ink, front, side])
    box(b, 0, 7.93, -10, 20.9, 0.32, 20.9, white)
    box(b, 0, 7.72, -10, 20.5, 0.17, 20.5, navy)
    for (let sign of [1, -1]) {
      const roof = box(b, sign * 5.1, 8.87, -10, 10.69, 0.29, 21, blue)
      roof.rotation.z = sign * -0.176
      box(roof, 0, 0, 10.54, 10.77, 0.31, 0.08, white)
      box(roof, 0, -0.14, 10.6, 10.77, 0.06, 0.08, ink, false)
      box(b, sign * 9.85, 3.92, 0.07, 0.17, 7.73, 0.31, white)
    }
    const gg = new T.BufferGeometry()
    gg.setAttribute('position', new T.Float32BufferAttribute([-10, 8, 0.1, 10, 8, 0.1, 0, 9.88, 0.1], 3))
    gg.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2))
    b.add(new T.Mesh(gg, m(blue)))
    for (let j = -5; j <= 5; j++) box(b, j * 0.45, 8.49, 0.17, 0.28, 0.74 - 0.031 * Math.abs(j), 0.1, navy)
    ground(b, 0, 1, 20, 2, '#8f9eac', 0.022)
    threshold(b)
    if (menu) {
      const antenna = box(b, 4.7, 10.52, -9, 0.083, 4.8, 0.083, ink)
      box(antenna, 0, 2.44, 0, 0.17, 0.23, 0.16, red)
      box(antenna, 0, 1.3, 0, 1.48, 0.05, 0.06, ink)
      box(antenna, 0, 1.8, 0, 1.23, 0.05, 0.06, ink)
    }
  }
  function controlTower(x, z, s) {
    const b = new T.Group()
    f.add(b)
    b.position.set(x, 0, z)
    b.scale.setScalar(s)
    box(b, 0, 5, 0, 3, 10, 3, white)
    box(b, 0, 7.9, 0, 3.06, 0.87, 3.06, red)
    box(b, 0, 9.95, 0, 5, 0.54, 5, blue)
    box(b, 0, 11.26, 0, 4.4, 2.21, 4.4, '#5485a4')
    box(b, 0, 12.47, 0, 5.1, 0.33, 5.1, white)
    box(b, 0, 12.81, 0, 3.92, 0.36, 3.84, red)
    for (let j = -2; j <= 2; j++) {
      box(b, j * 1.07, 11.27, 2.21, 0.085, 2.25, 0.083, ink)
      box(b, -2.21, 11.27, j * 1.07, 0.083, 2.25, 0.085, ink)
    }
    for (let j = 0; j < 4; j++) box(b, 0.6, 1.44 + j * 1.61, 1.53, 1, 0.68, 0.05, ink)
    box(b, 0.7, 14.44, 0, 0.11, 3.2, 0.11, ink)
    box(b, 0.7, 16.11, 0, 0.19, 0.29, 0.19, red)
    box(b, -1, 13.94, 0, 0.1, 2.4, 0.1, ink)
  }
  function sock(x, z, sz) {
    const b = new T.Group()
    f.add(b)
    b.position.set(x, 0, z)
    b.scale.setScalar(sz)
    box(b, 0, 2.59, 0, 0.077, 5.18, 0.077, ink)
    box(b, 0, 0.19, 0, 0.5, 0.39, 0.51, white)
    box(b, 0, 5.19, 0, 0.148, 0.14, 0.148, red)
    for (let j = 0; j < 5; j++) {
      const radius = 0.388 - j * 0.042
      const p = new T.Mesh(
        new T.CylinderGeometry(radius - 0.042, radius, 0.51, 13, 1, true),
        m(j % 2 ? white : red),
      )
      p.rotation.z = Math.PI * 0.55
      p.position.set(-0.43 - j * 0.5, 4.73 - j * 0.083, 0)
      b.add(p)
    }
    box(b, -0.183, 4.75, 0, 0.088, 0.81, 0.09, red)
  }
  // A painted hazard stripe across the door sill and a raised unit pennant.
  function threshold(b) {
    for (let i = 0; i < 22; i++) {
      const stripe = box(b, -9.45 + i * 0.89, 0.072, 0.58, 0.46, 0.032, 0.74, yellow, false)
      stripe.rotation.y = -0.48
    }
  }
  function crate(parent, x, y, z, s) {
    const c = new T.Group()
    parent.add(c)
    c.position.set(x, y, z)
    c.scale.setScalar(s)
    c.rotation.y = (r() - 0.5) * 0.23
    box(c, 0, 0.54, 0, 1.72, 1.08, 1.24, kraft)
    for (const sign of [-1, 1]) {
      box(c, 0.72 * sign, 0.55, 0, 0.135, 1.13, 1.32, dun)
      box(c, 0, 0.54 + 0.45 * sign, 0.635, 1.37, 0.12, 0.056, dun)
      box(c, 0, 0.54, 0.648, 1.32, 0.108, 0.051, dun).rotation.z = 0.51 * sign
    }
    box(c, 0, 0.62, 0.7, 0.35, 0.24, 0.013, white, false)
  }
  function sacks(parent, x, z, rows = 3, count = 5, radius = 0.65) {
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < count; i++) {
        const sack = new T.Mesh(new T.SphereGeometry(radius, 7, 5), m((i + j) % 3 ? dun : kraft))
        sack.position.set(
          x + (i - (count - 1) / 2 + (j % 2) * 0.4) * radius * 1.87,
          0.29 + j * radius * 0.71,
          z + r() * 0.14,
        )
        sack.scale.set(1.14, 0.54 + r() * 0.11, 0.65)
        sack.rotation.z = 0.11 * (r() - 0.5)
        sack.rotation.y = 0.27 * (r() - 0.5)
        parent.add(sack)
        if (menu) {
          const points = []
          for (let i = 0; i < 15; i++)
            for (const a of [(i * 2 * Math.PI) / 15, ((i + 1) * 2 * Math.PI) / 15])
              points.push(new T.Vector3(1.028 * radius * Math.cos(a), 1.024 * radius * Math.sin(a), 0.067))
          const rim = new T.LineSegments(
            new T.BufferGeometry().setFromPoints(points),
            new T.LineBasicMaterial({ color: '#534b3c' }),
          )
          sack.add(rim)
        }
      }
  }
  function pennant(parent, x, z, sz) {
    const b = new T.Group()
    parent.add(b)
    b.position.set(x, 0, z)
    b.scale.setScalar(sz)
    box(b, 0, 3.5, 0, 0.075, 7, 0.075, cream)
    box(b, 0, 7.07, 0, 0.147, 0.14, 0.147, yellow)
    for (let i = 0; i < 6; i++) {
      const t = i * 0.418
      box(
        b,
        t + 0.22,
        6.13 + 0.126 * Math.sin(t * 3),
        0.14 * Math.sin(2 * t),
        0.436,
        1.26,
        0.07,
        i === 1 ? white : red,
        false,
      )
    }
    box(b, 0.14, 6.16, 0.24, 0.14, 1.21, 0.018, white, false)
    box(b, 1.51, 6.16, 0.184, 0.49, 0.13, 0.043, yellow, false)
    box(b, 1.51, 6.16, 0.183, 0.13, 0.49, 0.041, yellow, false)
    return b
  }
  function garage(x, z, rot, sz) {
    const b = new T.Group()
    f.add(b)
    b.position.set(x, 0, z)
    b.rotation.y = rot
    b.scale.setScalar(sz)
    box(b, 0, 1.7, 0, 9, 3.4, 6, white)
    box(b, 0, 3.48, 0, 9.35, 0.32, 6.35, red)
    box(b, 0, 2.31, 3.04, 7.8, 0.78, 0.09, slate)
    for (let k = -4; k <= 4; k++) box(b, k * 0.85, 2.32, 3.1, 0.086, 0.78, 0.08, white, false)
    box(b, -2, 1.04, 3.1, 1.2, 2.1, 0.1, blue)
  }
  function hut(b, map, i) {
    box(b, 0, 2.32, 0, 9.35, 6.71, 8.4, i % 2 ? dun : white)
    box(b, 0, 0.15, 0, 9.61, 0.68, 8.54, slate)
    const roof = map === 2 ? white : i % 2 ? scarlet : blue
    for (const s of [-1, 1]) {
      box(b, 2.48 * s, 6.91, 0, 5.91, 0.27, 9.38, roof).rotation.z = -0.52 * s
      box(b, 0, 1.64, 4.22 * s, 1.5, 2.9, 0.13, kraft)
      for (const q of [-1, 1]) {
        box(b, q * 2.73, 2.41, s * 4.21, 1.73, 1.98, 0.15, slate)
        box(b, q * 2.73, 2.39, s * 4.31, 1.86, 0.12, 0.08, cream, false)
        box(b, q * 2.73, 2.41, s * 4.31, 0.11, 2, 0.07, cream, false)
        box(b, q * 4.72, 2.41, s * 1.82, 0.13, 1.8, 1.9, slate)
      }
    }
    const geom = new T.CylinderGeometry(1, 1, 8.4, 3)
    geom.rotateX(Math.PI * 0.5)
    const peak = new T.Mesh(geom, m(white))
    peak.scale.set(5.48, 1.9, 1)
    peak.position.y = 6.44
    b.add(peak)
    box(b, -2.63, 7.17, -1.72, 0.94, 3.03, 0.93, scarlet)
    box(b, -2.63, 8.71, -1.72, 1.16, 0.24, 1.17, white)
  }
  if (menu) {
    const concrete = cached('concrete', airportApron)
    concrete.repeat.set(4, 4)
    ground(f, 0, 0, 69, 67, concrete, 0.003)
    hangar(tank ? 8.1 : 10.22, tank ? -21 : -24, tank ? -0.61 : -0.53, tank ? 0.76 : 1.04)
    ground(f, 2.9, -9.91, 5.1, 1.44, '#9da2a7', 0.018)
    ground(f, -4.3, -9.19, 4.65, 1.03, '#9da2a7', 0.018)
    ground(f, 7.1, -7.97, 4.8, 1.12, '#9da2a7', 0.018)
    controlTower(-7.38, -48, 0.62)
    garage(-15.6, -34, 0.09, 0.89)
    garage(-25, -34, 0.13, 1.04)
    if (tank) pennant(f, -6.15, -11, 0.69)
    else sock(-6.18, -12, 1.23)
    for (let j = 0; j < 3; j++) {
      crate(f, 1.14 + j * 1.66, 0, -9.94 - j * 0.23, 0.93)
      if (j === 1) crate(f, 2.74, 1.05, -10.24, 0.81)
    }
    sacks(f, -4.37, -9, 3, 4, 0.51)
    sacks(f, 7, -7.7, 2, 4, 0.52)
    for (let j = 0; j < 6; j++) box(f, -13.32 + j * 0.74, 0.42, -8, 0.71, 0.83, 0.44, j % 2 ? white : red)
    if (tank) {
      // Paired tread prints, individual shoe pads on the hardstand.
      for (const side of [-1, 1]) {
        for (let j = -38; j < 58; j++) {
          const shoe = ground(
            f,
            side * 1.33 + 0.03 * Math.cos(j * 0.45),
            j * 0.28,
            0.55,
            0.178,
            '#b2b1a7',
            0.011,
          )
          shoe.rotation.z = side * 0.12
        }
        ground(f, side * 3.41, -0.5, 0.14, 9, yellow, 0.017)
        for (let j = 0; j < 2; j++) ground(f, side * 2.96, j ? 4 : -5, 0.92, 0.12, yellow, 0.017)
      }
      ground(f, 0, 4.7, 14, 0.103, white, 0.015)
    } else {
      const ring = new T.Mesh(new T.RingGeometry(7.19, 7.54, 96), m(yellow))
      ring.rotation.x = -Math.PI / 2
      ring.position.y = 0.014
      f.add(ring)
      for (const side of [-1, 1]) {
        ground(f, side * 2.12, 0, 1.03, 7.92, white, 0.015)
        ground(f, 0, side * 8.1, 18.1, 0.15, yellow, 0.012)
        ground(f, side * 9, 0, 0.15, 16.2, yellow, 0.012)
      }
      ground(f, 0, 0, 3.2, 1.16, white, 0.015)
    }
  } else {
    // The operational base leaves the central route open for convoy traffic.
    const concrete = cached('concrete', airportApron)
    concrete.repeat.set(2, 2)
    ground(f, 0, 0, 42, 38, concrete, 0.008)
    for (const sign of [-1, 1]) {
      ground(f, sign * 9.12, 0, 0.16, 38, yellow, 0.015)
      if (!tank) ground(f, sign * 2.04, 0, 1.2, 8.4, white, 0.016)
      for (let j = 0; j < 9; j++) ground(f, sign * 6.54, j * 4 - 16, 0.15, 2.26, white, 0.022)
    }
    if (!tank) {
      ground(f, 0, 0, 3.1, 1.12, white, 0.016)
      const ring = new T.Mesh(new T.RingGeometry(7.08, 7.42, 66), m(yellow))
      ring.rotation.x = -Math.PI / 2
      ring.position.y = 0.014
      f.add(ring)
    }
    for (const [i, o] of obstacles(map).entries()) {
      const b = new T.Group()
      f.add(b)
      b.position.set(o.x, height(map, o.x, o.z), o.z)
      b.rotation.y = r() * 0.45
      const style = i % 6
      if (style < 2) hut(b, map, i)
      else if (style === 2) {
        box(b, 0, 1.55, 0, 7.31, 4.6, 5.4, olive)
        box(b, 0, 4.11, 0, 8.14, 1.07, 6.19, slate)
        box(b, 0, 2.97, 0, 7.52, 0.76, 5.62, ink)
        box(b, 0, 1.26, 2.91, 2.05, 2.53, 0.26, kraft)
        if (i % 3 === 2) pennant(b, 1.3, 0, 0.79).position.y = 4.68
      } else if (style === 3) {
        box(b, 0, 0.52, -1.5, 8.8, 2.6, 2.8, kraft)
        sacks(b, 0, 0.19, 3, 6, 0.82)
        crate(b, -2.02, 0, 1.43, 1.12)
      } else {
        const parts = map === 1 ? 3 : 2
        for (let j = 0; j < parts; j++) {
          const radius = o.r * (1 - j * 0.215)
          const geom = new T.CylinderGeometry(
            radius * (map === 1 ? 0.93 : 0.57),
            radius,
            o.h / parts + 0.53,
            7,
            1,
          )
          const rock = new T.Mesh(
            geom,
            m(map === 1 ? (j === 1 ? scarlet : kraft) : map === 2 && j === parts - 1 ? white : slate),
          )
          rock.position.y = ((j + 0.5) * o.h) / parts - 0.22
          rock.rotation.y = j * 0.19
          b.add(rock)
          const rim = new T.LineSegments(new T.EdgesGeometry(geom), new T.LineBasicMaterial({ color: navy }))
          rock.add(rim)
        }
      }
    }
  }
  // Static airfield geometry is batched into a single draw per pigment.
  // This keeps the close-up hangar detail cheap even on the runway.
  f.updateMatrixWorld()
  const batches = new Map(),
    outline = new T.LineBasicMaterial({ color: '#283951', transparent: true, opacity: 0.9 })
  const v = new T.Vector3()
  f.traverse((obj) => {
    if (!obj.geometry || obj.isInstancedMesh) return
    const {
      index,
      attributes: { position, uv },
      groups,
    } = obj.geometry
    const collect = (mat, start, count) => {
      if (!batches.has(mat)) batches.set(mat, { positions: [], uvs: [] })
      const { positions, uvs } = batches.get(mat)
      for (let k = start; k < start + count; k++) {
        const i = index ? index.getX(k) : k
        v.fromBufferAttribute(position, i).applyMatrix4(obj.matrixWorld)
        positions.push(v.x, v.y, v.z)
        if (uv) uvs.push(uv.getX(i), uv.getY(i))
      }
    }
    if (Array.isArray(obj.material))
      for (const part of groups) collect(obj.material[part.materialIndex], part.start, part.count)
    else collect(obj.isLineSegments ? outline : obj.material, 0, (index || position).count)
  })
  const edge = f.children.find((m) => m.isInstancedMesh)
  if (edge) root.attach(edge)
  root.remove(f)
  for (const [mat, { positions, uvs }] of batches) {
    const geom = new T.BufferGeometry()
    geom.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    if (uvs.length) geom.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
    root.add(mat === outline ? new T.LineSegments(geom, mat) : new T.Mesh(geom, mat))
  }
}
