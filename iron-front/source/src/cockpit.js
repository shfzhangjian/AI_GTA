import * as T from 'three'

// The cockpit pass uses a fixed 68° vertical field of view. Shapes are authored
// in a 1600×1000 design area, with a real depth for every point on each panel.
const scale = Math.tan((34 * Math.PI) / 180) / 500
const point = ([x, y, d]) => new T.Vector3((x - 800) * scale * d, (500 - y) * scale * d, -d)
const tau = Math.PI * 2
const clamp = (x, l, h) => Math.max(l, Math.min(x, h))
const carbon = 0x171c20,
  trim = 0x2c3235,
  metal = 0x414849,
  black = 0x090d10
const edge = 0x626963,
  bolt = 0x82847e,
  rubber = 0x101519,
  caution = 0xeea92b
const green = 0x6cdbad,
  ivory = 0xd9d8c9

function grain() {
  const n = 256,
    data = new Uint8Array(n * n * 4)
  let state = 729
  const random = () => (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296
  for (let i = 0; i < n * n; i++) {
    const v = 205 + random() * 49
    data.set([v, v, v, 255], i * 4)
  }
  for (let i = 0; i < 76; i++) {
    const start = Math.floor(random() * n * n),
      len = 2 + random() * 11
    for (let j = 0; j < len; j++) {
      const k = ((start + j) % (n * n)) * 4
      data[k] = data[k + 1] = data[k + 2] = 159 + random() * 36
    }
  }
  const map = new T.DataTexture(data, n, n)
  map.generateMipmaps = true
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.needsUpdate = true
  return map
}

// Combine the dashboard, coaming, fasteners, cable looms and canopy bows into one mesh.
class Trim {
  constructor() {
    this.pos = []
    this.normal = []
    this.col = []
    this.uv = []
    this.index = []
  }
  face(pts, col) {
    const start = this.pos.length / 3
    const a = point(pts[0]),
      n = point(pts[1]).sub(a).cross(point(pts[2]).sub(a)).normalize()
    const reverse = n.dot(a) > 0
    if (reverse) n.negate()
    const c = new T.Color(col)
    for (let i = 0; i < pts.length; i++) {
      const v = point(pts[i])
      this.pos.push(v.x, v.y, v.z)
      this.normal.push(n.x, n.y, n.z)
      this.col.push(c.r, c.g, c.b)
      this.uv.push(pts[i][0] / 257, pts[i][1] / 257)
      if (i > 1) this.index.push(start, start + i - (reverse ? 0 : 1), start + i - (reverse ? 1 : 0))
    }
  }
  rect(x, y, w, h, d, c) {
    this.face(
      [
        [x, y, d],
        [x + w, y, d],
        [x + w, y + h, d],
        [x, y + h, d],
      ],
      c,
    )
  }
  ring(a, b, cols) {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length
      this.face([a[i], a[j], b[j], b[i]], cols[i % cols.length])
    }
  }
  plate(x, y, w, h, d, c, bevel = 4, corner = 6) {
    const outline = (inset, depth) => {
      const a = x + inset,
        b = x + w - inset,
        u = y + inset,
        v = y + h - inset,
        k = Math.max(0.3, corner - inset * 0.38)
      return [
        [a + k, u, depth],
        [b - k, u, depth],
        [b, u + k, depth],
        [b, v - k, depth],
        [b - k, v, depth],
        [a + k, v, depth],
        [a, v - k, depth],
        [a, u + k, depth],
      ]
    }
    const inner = outline(bevel, d)
    this.face(inner, c)
    this.ring(outline(0, d + 0.011), inner, [edge, metal, trim, carbon, black, rubber, trim, metal])
  }
  disc(x, y, r, d, c, n = 12) {
    this.face(
      Array.from({ length: n }, (_, i) => [x + r * Math.cos((i * tau) / n), y + r * Math.sin((i * tau) / n), d]),
      c,
    )
  }
  screw(x, y, d, r = 4.5) {
    this.disc(x, y, r, d, rubber)
    this.disc(x, y - r * 0.07, r * 0.76, d - 0.003, bolt, 8)
    this.disc(x, y, r * 0.45, d - 0.004, trim, 6)
    this.rect(x - r * 0.45, y - 0.61, r * 0.91, 1.22, d - 0.005, black)
  }
  strip(a, b, w, col) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      k = (w * 0.5) / Math.hypot(dx, dy)
    this.face(
      [
        [a[0] - dy * k, a[1] + dx * k, a[2]],
        [b[0] - dy * k, b[1] + dx * k, b[2]],
        [b[0] + dy * k, b[1] - dx * k, b[2]],
        [a[0] + dy * k, a[1] - dx * k, a[2]],
      ],
      col,
    )
  }
  geometry() {
    const g = new T.BufferGeometry()
    for (const [name, values, n] of [
      ['position', this.pos, 3],
      ['normal', this.normal, 3],
      ['color', this.col, 3],
      ['uv', this.uv, 2],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(values, n))
    g.setIndex(this.index)
    return g
  }
}

function canopy(b, heli) {
  const path = heli
    ? [
        [76, 838, 0.58],
        [98, 716, 0.638],
        [119, 601, 0.693],
        [156, 402, 0.789],
        [188, 230, 0.87],
        [207, 129, 0.935],
        [214, 85, 0.98],
        [247, 47, 1.04],
        [339, -47, 1.09],
      ]
    : Array.from({ length: 22 }, (_, i) => {
        const t = i / 21
        return [14 + 13 * Math.sin(5.4 * t) + 162 * t ** 3, 830 - t * 921, 0.577 + 0.491 * t]
      })
  for (const s of [-1, 1]) {
    const mirror = (x) => (s === -1 ? x : 1600 - x)
    const rail = (a, bias, depth) => [mirror(a[0] + bias * (heli ? 1 : 0.84)), a[1], a[2] + depth]
    const rim = [
      [-45, 0.026, black],
      [-39, 0.021, trim],
      [-35, 0.013, rubber],
      [-31, 0, metal],
      [-23, -0.016, carbon],
      [-14, -0.022, trim],
      [11, -0.022, metal],
      [19, -0.011, carbon],
      [22, -0.009, black],
      [28, -0.007, edge],
      [31, 0.006, trim],
      [35, 0.009, black],
      [43, 0.031, rubber],
      [46, 0.05],
    ]
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        p = path[i]
      for (let j = 1; j < rim.length; j++) {
        const [x, d, c] = rim[j - 1],
          [u, v] = rim[j]
        b.face([rail(a, x, d), rail(a, u, v), rail(p, u, v), rail(p, x, d)], c)
      }
      const steps = heli ? Math.ceil(Math.abs(p[1] - a[1]) / 88) : 1
      for (let j = 0; j < steps; j++) {
        if (!heli && i % 2 === 0) continue
        const t = (j + 0.5) / steps
        b.screw(
          mirror(a[0] * (1 - t) + p[0] * t - 2),
          a[1] * (1 - t) + p[1] * t,
          a[2] * (1 - t) + p[2] * t - 0.027,
          heli ? 5.9 : 4.2,
        )
      }
    }
    if (heli) {
      // Bracing ribs on the angular side glazing.
      for (const [x, y, d] of [
        [156, 402, 0.789],
        [103, 693, 0.633],
      ]) {
        const a = [mirror(x - 28), y, d + 0.02],
          p = [mirror(-41), y + 102, d - 0.09]
        b.strip(a, p, 36, black)
        b.strip([a[0], a[1], a[2] - 0.009], [p[0], p[1], p[2] - 0.009], 23, trim)
        b.strip([a[0], a[1] - 9, a[2] - 0.015], [p[0], p[1] - 9, p[2] - 0.015], 3, edge)
      }
      for (let i = 0; i < 5; i++) {
        const y = 485 + i * 13,
          x = 141 - i * 2.36,
          d = 0.711 - i * 0.007
        b.strip([mirror(x - 12), y - 3, d], [mirror(x + 12), y + 3, d], 6, i % 2 ? rubber : caution)
      }
    } else {
      // Thin braided hose and clips mounted inside the curved bow.
      for (let i = 1; i < 13; i++) {
        const a = path[i - 1],
          p = path[i]
        b.strip(rail(a, 18, -0.03), rail(p, 18, -0.03), 6, rubber)
        if (i % 3 === 0) b.strip(rail(a, 9, -0.033), rail(a, 28, -0.033), 7, metal)
      }
    }
    // Sill behind the main instrument panel.
    const sill = (x, y, d) => [mirror(x), y, d]
    b.face([sill(-65, 691, 1.298), sill(466, 893, 1.298), sill(466, 1100, 1.298), sill(-65, 1100, 1.298)], carbon)
    for (const [offset, w, c] of [
      [0, 19, black],
      [5, 6, metal],
      [12, 2, edge],
      [26, 17, rubber],
    ]) {
      b.strip(sill(-36, 697 + offset, 1.23 - offset * 0.001), sill(381, 856 + offset, 1.23 - offset * 0.001), w, c)
    }
    const anchor = mirror(path[0][0])
    b.plate(anchor - 54, 788, 108, 61, 0.549, trim, 5, 10)
    b.plate(anchor - 39, 798, 78, 34, 0.532, carbon, 3, 5)
    for (const dx of [-27, 27]) b.screw(anchor + dx, 815, 0.518, 6)
    b.rect(anchor - 10, 809, 20, 4, 0.512, caution)
    b.rect(anchor - 10, 817, 20, 4, 0.512, caution)
  }
}

function dial(b, x, y, d, r) {
  b.disc(x, y, r + 5, d, black, 24)
  b.disc(x, y, r + 2, d - 0.004, metal, 20)
  b.disc(x, y, r, d - 0.008, carbon, 24)
  for (let i = 0; i < 16; i++) {
    const a = (i * tau) / 16
    b.strip(
      [x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4), d - 0.011],
      [x + Math.cos(a) * r, y + Math.sin(a) * r, d - 0.011],
      1.6,
      i % 4 ? edge : ivory,
    )
  }
  b.disc(x, y, r * 0.54, d - 0.016, trim, 10)
  b.strip([x - r * 0.17, y + r * 0.43, d - 0.021], [x + r * 0.247, y - r * 0.521, d - 0.021], 3, ivory)
}

function dash(b, heli) {
  const h = heli ? 15 : 0
  const shape = [
    [30, 955],
    [127, 890],
    [244, 830],
    [476, 802],
    [550, 812],
    [607, 772 + h],
    [993, 772 + h],
    [1050, 812],
    [1124, 802],
    [1356, 830],
    [1473, 890],
    [1570, 955],
  ]
  // Sloped anti-glare hood with a padded lip and visible returns.
  const cross = [
    [0, 1.077, trim],
    [3, 1.063, edge],
    [6, 1.049, trim],
    [21, 0.934, carbon],
    [27, 0.915, metal],
    [30, 0.908, rubber],
    [45, 0.901, black],
    [49, 0.913, carbon],
  ]
  for (let i = 1; i < shape.length; i++) {
    const [x, y] = shape[i - 1],
      [u, v] = shape[i]
    for (let j = 1; j < cross.length; j++) {
      const [o, d, c] = cross[j - 1],
        [p, f] = cross[j]
      b.face(
        [
          [x, y + o, d],
          [u, v + o, d],
          [u, v + p, f],
          [x, y + p, f],
        ],
        c,
      )
    }
    b.face(
      [
        [x, y + 49, 0.924],
        [u, v + 49, 0.924],
        [u, 1130, 0.741],
        [x, 1130, 0.741],
      ],
      carbon,
    )
  }
  for (const s of [-1, 1]) {
    const X = (x) => 800 + s * x
    for (let j = 0; j < 7; j++) {
      const x = 232 + j * 38
      b.screw(X(x), 848 + Math.abs(x - 320) * 0.096, 0.855, 4)
    }
    b.plate(X(536) - 60, 877, 120, 192, 0.771, trim)
    dial(b, X(529), 921, 0.741, 27)
    dial(b, X(536), 997, 0.744, 25)
    for (let i = 0; i < 3; i++) {
      b.plate(X(492) - 8, 924 + i * 24, 16, 17, 0.723, rubber, 2, 3)
      b.rect(X(492) - 3, 928 + i * 24, 6, 3, 0.719, i === 1 ? caution : green)
    }
    // Display bezels, side keys, switches, corner bolts and protected toggles.
    const sx = X(365)
    b.plate(sx - 115, 844, 230, 213, 0.809, black, 5, 9)
    b.plate(sx - 110, 848, 220, 207, 0.797, trim, 3, 8)
    b.plate(sx - 91, 860, 182, 154, 0.775, rubber, 4, 6)
    for (const side of [-1, 1]) {
      b.screw(sx + side * 98, 858, 0.774, 4.5)
      for (let i = 0; i < 5; i++) {
        b.plate(sx + side * 99 - 7, 879 + i * 24, 14, 17, 0.753, metal, 2, 2)
        b.rect(sx + side * 99 - 3, 885 + i * 24, 6, 1.8, 0.749, i === 0 ? green : bolt)
      }
    }
    for (let i = 0; i < 5; i++) {
      b.plate(sx - 62 + i * 26, 848, 20, 12, 0.774, metal, 2, 2)
      b.rect(sx - 56 + i * 26, 852, 8, 2, 0.771, i === 3 ? caution : edge)
    }
    const x = X(211)
    b.plate(x - 34, 844, 68, 196, 0.799, carbon)
    b.plate(x - 25, 857, 50, 52, 0.773, black, 3, 7)
    for (let i = 0; i < 3; i++) {
      b.rect(x - 16, 867 + i * 11, 32, 6, 0.764, i === 0 ? green : i === 1 ? 0x745d31 : 0x3c4942)
      for (const j of [-1, 1]) b.rect(x + j * 7 - 1, 867 + i * 11, 2, 6, 0.757, black)
    }
    dial(b, x, 943, 0.759, 18)
    b.plate(x - 23, 982, 46, 47, 0.741, s < 0 ? 0x782015 : metal)
    // Optical combiner feet.
    b.plate(X(159) - 30, 768 + h, 60, 43, 0.893, carbon)
    b.plate(X(159) - 17, 759 + h, 34, 34, 0.864, trim)
    b.screw(X(159), 776 + h, 0.849, 7)
    b.strip([X(163), 761 + h, 0.876], [X(176), 744 + h, 0.887], 7, black)
  }
  b.plate(625, 819, 350, 247, 0.796, rubber, 6, 13)
  b.plate(634, 824, 332, 232, 0.779, trim, 4, 9)
  b.plate(646, 832, 308, 172, 0.754, black, 6, 8)
  for (const x of [640, 960]) for (const y of [843, 914, 989]) b.screw(x, y, 0.744, 3.9)
  for (let i = 0; i < 12; i++) b.rect(687 + i * 19, 802 + h * 0.4, 12, 5, 0.882, black)
  if (heli) {
    for (let i = 0; i < 5; i++) b.plate(702 + i * 41, 808, 32, 13, 0.827, metal, 2, 2)
  }
}

function combiner(heli) {
  const g = new T.Group(),
    y = heli ? 697 : 668,
    w = heli ? 165 : 187
  const glass = new Trim(),
    lip = new Trim()
  const pts = [
    [641, 783, 0.946],
    [800 - w, y + 31, 0.987],
    [828 - w, y, 1.011],
    [772 + w, y, 1.011],
    [800 + w, y + 31, 0.987],
    [959, 783, 0.946],
  ]
  glass.face(pts, 0x94ddc4)
  for (let i = 1; i < pts.length; i++) lip.strip(pts[i - 1], pts[i], i === 3 ? 1.2 : 2.5, 0xc8eae0)
  for (const [b, alpha] of [
    [glass, 0.038],
    [lip, 0.31],
  ]) {
    const mesh = new T.Mesh(
      b.geometry(),
      new T.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: alpha,
        depthWrite: false,
        toneMapped: false,
        side: T.DoubleSide,
      }),
    )
    g.add(mesh)
  }
  return g
}

// One texture upload refreshes all three displays. Values follow the simulated airframe.
function displays() {
  const canvas = document.createElement('canvas')
  canvas.width = 1536
  canvas.height = 320
  const g = canvas.getContext('2d', { alpha: false })
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.minFilter = T.LinearFilter
  texture.generateMipmaps = false
  const screen = new Trim()
  for (const [x, y, w, h, d, u, v] of [
    [351, 868, 168, 135, 0.763, 0, 0.25],
    [653, 839, 294, 157, 0.741, 0.25, 0.75],
    [1081, 868, 168, 135, 0.763, 0.75, 1],
  ]) {
    screen.rect(x, y, w, h, d, 0xffffff)
    screen.uv.splice(screen.uv.length - 8, 8, u, 1, v, 1, v, 0, u, 0)
  }
  const mesh = new T.Mesh(screen.geometry(), new T.MeshBasicMaterial({ map: texture, toneMapped: false }))
  const text = (v, x, y, size, c, align = 'center') => {
    g.textAlign = align
    g.fillStyle = c
    g.font = 'bold ' + size + 'px ui-monospace, Menlo, monospace'
    g.fillText(v, x, y)
  }
  function box(x, y, w, h, c) {
    g.fillStyle = c
    g.fillRect(x, y, w, h)
  }
  function line(x, y, u, v, c, l = 2) {
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(u, v)
    g.strokeStyle = c
    g.lineWidth = l
    g.stroke()
  }
  const pad = (v) => String(Math.round(v)).padStart(3, '0')
  function redraw(u, look, pitch) {
    const heli = u.kind === 'heli',
      light = heli ? '#a0ecad' : '#a2e9e7'
    const dim = heli ? '#4b8860' : '#548788',
      white = '#d5f2dc',
      amber = '#f2bf52'
    const altitude = Math.max(0, u.alt || 0),
      speed = Math.abs(u.speed || 0)
    const hdg = (360 - (Math.round((u.yaw * 360) / tau) % 360)) % 360
    const bearing = (360 - (Math.round((look * 360) / tau) % 360)) % 360
    const load = clamp(1 - u.cd / u.def.cycle, 0, 1),
      integrity = clamp(u.hp / u.def.hp, 0, 1)
    const background = g.createLinearGradient(0, 0, 0, 320)
    background.addColorStop(0, heli ? '#112821' : '#11252c')
    background.addColorStop(1, '#020b0c')
    box(0, 0, 1536, 320, background)
    // Combined heading and attitude indicator, with a banked moving horizon.
    g.save()
    g.translate(768, 0)
    g.beginPath()
    g.rect(-176, 52, 352, 257)
    g.clip()
    g.translate(0, 149)
    g.rotate(u.roll || 0)
    g.translate(0, clamp((u.pitch || 0) * 294, -140, 140))
    box(-410, -540, 820, 540, heli ? '#285457' : '#234b64')
    box(-410, 0, 820, 540, heli ? '#3e4328' : '#53432e')
    line(-400, 0, 400, 0, white, 4)
    for (let i = -6; i <= 6; i++) {
      if (!i) continue
      const y = i * 31,
        r = i % 2 ? 38 : 72
      line(-r, y, r, y, white, 2)
      if (!(i % 2)) text(-i * 5, r + 28, y + 8, 19, white)
    }
    g.restore()
    for (const s of [-1, 1]) {
      line(768 + s * 82, 149, 768 + s * 29, 149, amber, 8)
      line(768 + s * 29, 149, 768, 161, amber, 7)
      line(768 + s * 179, 48, 768 + s * 179, 312, dim, 3)
      for (let i = 0; i < 9; i++)
        line(768 + s * 178, 61 + i * 30, 768 + s * (i % 2 ? 162 : 151), 61 + i * 30, light, 2)
    }
    text('HDG  ' + pad(hdg) + '°', 768, 39, 34, white)
    text('KM/H', 483, 43, 28, light)
    text(pad(speed * 3.6), 483, 123, 64, white)
    text('AGL M', 1052, 43, 28, light)
    text(pad(altitude), 1052, 123, 64, white)
    line(404, 145, 564, 145, dim, 3)
    line(970, 145, 1134, 145, dim, 3)
    text(heli ? 'AH-27' : 'VX-11', 483, 195, 31, light)
    text('PITCH', 1052, 189, 28, light)
    text((u.pitch > 0 ? '+' : '') + Math.round(((u.pitch || 0) * 360) / tau) + '°', 1052, 241, 36, white)
    text('NAV', 483, 239, 28, dim)
    // Port display. Airspeed and line of sight.
    text('FLT', 22, 40, 29, light, 'left')
    text('LOS', 359, 40, 29, dim, 'right')
    line(21, 53, 362, 53, dim, 3)
    text('AZ', 24, 106, 31, light, 'left')
    text(pad(bearing) + '°', 358, 109, 49, white, 'right')
    text('EL', 24, 166, 31, light, 'left')
    text(Math.round((pitch * 360) / tau) + '°', 358, 167, 49, white, 'right')
    text('VEL', 24, 225, 28, light, 'left')
    for (let i = 0; i < 14; i++) box(116 + i * 17, 201, 12, 23, i / 14 < speed / u.def.speed ? light : '#254043')
    text('M/S  ' + speed.toFixed(1), 24, 282, 35, light, 'left')
    // Starboard display. Real weapon cycle, readiness and remaining hull integrity.
    text('WPN', 1175, 40, 29, light, 'left')
    text(heli ? 'RKT' : 'MSL', 1510, 40, 29, dim, 'right')
    line(1175, 53, 1510, 53, dim, 3)
    text(load >= 0.999 ? 'READY' : u.cd.toFixed(1) + ' S', 1344, 115, 52, load >= 0.999 ? light : amber)
    for (let i = 0; i < 18; i++)
      box(1176 + 18.8 * i, 142, 14, 20, i / 18 < load ? (load >= 0.999 ? light : amber) : '#26424a')
    text('HULL', 1176, 223, 31, light, 'left')
    text(Math.round(100 * integrity) + '%', 1510, 223, 39, integrity < 0.32 ? amber : white, 'right')
    box(1176, 251, 335, 16, '#24393c')
    box(1176, 251, 335 * integrity, 16, integrity < 0.32 ? amber : light)
    for (let i = 0; i < 320; i += 5) box(0, i, 1536, 1, '#00000025')
    texture.needsUpdate = true
  }
  return { mesh, texture, redraw }
}

export function makeCockpit() {
  const root = new T.Group()
  const paint = new T.MeshStandardMaterial({ map: grain(), vertexColors: true, roughness: 0.68, metalness: 0.25 })
  const frames = [false, true].map((heli) => {
    const b = new Trim()
    canopy(b, heli)
    dash(b, heli)
    const body = new T.Mesh(b.geometry(), paint)
    body.add(combiner(heli))
    root.add(body)
    return body
  })
  const d = displays()
  root.add(d.mesh)
  let last = null,
    age = 0,
    time = 0
  function update(driver, dt, look, pitch) {
    const heli = driver.kind === 'heli'
    frames[0].visible = !heli
    frames[1].visible = heli
    const aspect = window.innerWidth / Math.max(1, window.innerHeight)
    root.scale.x = aspect / 1.6
    age += dt
    time += dt
    const pan = Math.sin(look - driver.yaw)
    const vibration = (heli ? 0.0018 : 0.00078) * (1 + Math.abs(driver.speed || 0) / driver.def.speed)
    root.position.x = aspect * (pan * 0.008 + Math.cos(time * 24) * vibration * 0.37)
    root.position.y =
      Math.sin(time * 44) * vibration - 0.008 * clamp(pitch + 0.2, -0.7, 0.7) - 0.003 * (driver.kick || 0)
    root.rotation.z = (driver.roll || 0) * 0.022 + Math.sin(time * 19) * vibration * 0.28
    if (last !== driver || age >= 1 / 21) {
      d.redraw(driver, look, pitch)
      last = driver
      age = 0
    }
  }
  function dispose() {
    root.removeFromParent()
    root.traverse((o) => {
      o.geometry?.dispose()
      if (o.material && o.material !== paint) o.material.dispose()
    })
    d.texture.dispose()
    paint.map.dispose()
    paint.dispose()
  }
  return { root, update, dispose }
}
