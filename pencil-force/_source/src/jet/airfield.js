import * as T from 'three'
import { rand, paint, sheet, wash, line, cross, poly, tooth, pigment } from '../paper.js'
// Texture sources are shared across sorties. Disposal frees the GPU copy.
const cache = new Map()
function cached(key, fn) {
  if (!cache.has(key)) cache.set(key, fn())
  return cache.get(key).clone()
}
const ink = '#2d4864',
  cream = '#fff7d7',
  navy = '#1e3855'
function facade(front) {
  const g = sheet(1536, 640),
    r = rand(141)
  const rect = (x, y, w, h, c) => {
    g.fillStyle = c
    g.fillRect(x, y, w, h)
  }
  wash(g, front ? ['#4a97ca', '#1771b5', '#5394bf'] : ['#8fb7c6', '#345d9c', '#245691'])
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
      rect(start, 115, end - start, 526, '#226db2')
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
    g.font = 'bold 214px Arial'
    g.fillStyle = cream
    g.fillText('07', 225, 500)
    rect(253, 533, 189, 6, cream)
    rect(179, 435, 42, 8, cream)
    rect(474, 435, 42, 8, cream)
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
function runway() {
  const g = sheet(512, 2048),
    r = rand(66)
  g.fillStyle = '#8d969c'
  g.fillRect(0, 0, 512, 2048)
  for (let i = 0; i < 2048; i += 64) line(g, '#334862', 0, i, 512, i, 1, 0.4)
  for (let i = 0; i < 512; i += 64) line(g, '#334862', i, 0, i + 3, 2048, 1, 0.3)
  for (let i = 0; i < 2048; i += 256) line(g, '#fff9e3', 256, i, 256, i + 128, 9)
  for (let i of [12, 500]) line(g, '#fff9e3', i, 0, i, 2048, 8)
  for (let i = 0; i < 280; i++) {
    let x = 256 + (r() - 0.5) * 140,
      y = r() * 2048
    line(g, '#273548', x, y, x + 5 * r(), y + 360 * r(), 1 + r() * 3, 0.09)
  }
  cross(g, -0.5, 4800, 130, 0.91, 96)
  cross(g, 0.61, 2400, 117, 0.67, 85)
  tooth(g, 1.31)
  const t = paint(g, true)
  t.repeat.set(1, 9)
  return t
}
export function airport(root, menu) {
  const f = new T.Group()
  root.add(f)
  f.position.set(0, 20, menu ? 0 : 8500)
  if (menu) f.rotation.y = -2.159
  const [blue, yellow, white, red] = ['#6f9fc3', '#ffbc19', '#fdf5dc', '#e0533e'].map((c) =>
    cached(c, () => pigment(c)),
  )
  const front = cached('front', () => facade(true)),
    side = cached('side', () => facade(false))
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
    ground(b, 0, 1, 20, 2, '#8f9eac', 0.065)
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
  const concrete = cached('concrete', airportApron)
  if (menu) {
    concrete.repeat.set(6, 6)
    ground(f, 0, 0, 144, 144, concrete, 0.005)
    ground(f, 0, -8, 124, 0.21, yellow)
    ground(f, 0, -8.43, 124, 0.17, yellow)
    const stripe = ground(f, -1, 4, 70, 0.21, yellow)
    stripe.rotation.z = 0.14
    ground(f, -8.5, -1.46, 0.18, 13.1, yellow)
    for (let i = -4; i <= 4; i++) {
      ground(f, i * 1.18, 4.47 - 0.166 * i, 0.68, 0.082, white).rotation.z = 0.14
    }
    hangar(8.13, -18, -0.51, 1.01)
    controlTower(-9.75, -67, 0.84)
    sock(-5.35, -9, 1.25)
    for (let i = 0; i < 5; i++) {
      let x = -47 + 8 * i,
        y = i === 4 ? 1.3 : 1.74 + i * 0.1
      box(f, x, y, -49, 7.8, y * 2, 7, i % 3 === 2 ? blue : white)
      box(f, x, 2 * y, -49, 8.1, 0.31, 7.4, i % 3 === 2 ? red : blue)
      box(f, x, 2 * y - 0.78, -45.42, 6.5, 0.86, 0.11, '#4e7390')
      for (let j = -3; j < 4; j++) box(f, x + j, 2 * y - 0.78, -45.29, 0.061, 0.87, 0.11, cream, false)
      box(f, x + 2.4, 0.86, -45.32, 0.9, 1.71, 0.13, blue)
    }
    // A short run of checkerboards and low airfield fencing.
    for (let i = 0; i < 18; i++) {
      box(f, -12 + i, 0.85, -35, 0.061, 1.7, 0.06, ink)
      box(f, -12 + i, 1.32, -35, 1, 0.058, 0.05, ink, false)
      box(f, -12 + i, 0.72, -35, 1, 0.058, 0.05, ink, false)
    }
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 2; j++)
        box(f, -6.73 + i * 0.63, 1.62 + j * 0.63, -33, 0.623, 0.62, 0.07, (i + j) % 2 ? white : red, false)
    }
    for (let i = 0; i < 6; i++) {
      let x = 0.4 + i * 1.48
      box(f, x, 0.35, -11, 0.21, 0.7, 0.22, red)
      box(f, x, 0.42, -11, 0.22, 0.18, 0.23, white, false)
      box(f, x, 0.08, -11, 0.36, 0.15, 0.36, ink)
    }
  } else {
    ground(f, 0, 0, 80, 2700, cached('runway', runway), 0.12)
    concrete.repeat.set(12, 49)
    ground(f, 210, 0, 273, 1240, concrete, 0.08)
    for (let i = -1; i <= 1; i++) {
      ground(f, 67, i * 559, 60, 34, '#bab9b2', 0.09)
      ground(f, 119, i * 559, 166, 0.92, yellow, 0.16)
    }
    for (let sign of [-1, 1]) {
      for (let x = -31; x < 32; x += 5.2) ground(f, x, sign * 1290, 3, 81, white, 0.2)
      const g = sheet(256)
      g.font = '900 207px Arial'
      g.fillStyle = cream
      g.textAlign = 'center'
      g.fillText(sign === 1 ? '36' : '18', 128, 204)
      const tex = paint(g),
        mat = m(tex)
      mat.transparent = true
      mat.alphaTest = 0.25
      const name = ground(f, 0, sign * 1202, 33, 50, mat, 0.18)
      if (sign < 0) name.rotation.z = Math.PI
      for (let i = 0; i < 5; i++) ground(f, sign * 18, 900 - i * 440, 5, 35, white, 0.19)
      for (let j = 0; j < 3; j++) hangar(287, sign * (117 + j * 141), -Math.PI / 2, 4.7)
      sock(-69, sign * 1090, 2.9)
    }
    controlTower(150, 0, 3.6)
    const edge = new T.InstancedMesh(new T.BoxGeometry(1.37, 0.58, 1.31), m(yellow), 92)
    f.add(edge)
    for (let i = 0; i < 92; i++)
      edge.setMatrixAt(
        i,
        new T.Matrix4().makeTranslation(i % 2 ? -41 : 41, 0.3, -1350 + Math.floor(i / 2) * 60),
      )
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
