// Draw the canopy bow and flight deck only when the window changes size.
// All moving instruments are slaved to the current simulation frame.
import { sheet, poly, line, rand, cross } from './paper.js'
const ink = '#182940',
  dark = '#172732',
  ivory = '#fff9df',
  steel = '#728387',
  grey = '#42515e',
  light = '#ccdad2',
  yellow = '#ffce45',
  red = '#ed4932'
const tau = 2 * Math.PI
let cached
function circle(c, x, y, r, color, rim = ink, width = 2) {
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.fillStyle = color
  c.fill()
  if (rim) {
    c.lineWidth = width
    c.strokeStyle = rim
    c.stroke()
  }
}
function label(c, x, y, text, size, color = ivory, family = 'Kalam') {
  c.font = 'bold ' + size + 'px ' + family + ', sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = color
  c.fillText(text, x, y)
}
function screw(c, x, y, r = 6) {
  circle(c, x, y, r, steel, ink, 1.8)
  line(c, ink, x - r * 0.6, y + r * 0.4, x + r * 0.6, y - r * 0.4, 1.5)
  line(c, light, x - r * 0.5, y - 0.35 * r, x, y - r * 0.62, 1)
}
function housing(c, x, y, r) {
  c.save()
  c.translate(x, y)
  c.scale(r / 85, r / 85)
  const panel = [-72, -84, 71, -83, 84, -69, 86, 69, 73, 84, -69, 83, -85, 68, -84, -68]
  poly(c, panel, grey, ink, 3)
  for (const a of [-1, 1]) for (const b of [-1, 1]) screw(c, a * 68, b * 68, 5)
  circle(c, 0, 0, 80, light, ink, 3)
  circle(c, 0, 0, 77, steel, ink, 1)
  circle(c, 0, 0, 71, dark, ink, 4)
  c.restore()
}
function markings(c, x, y, r, name, unit, max, redline = false) {
  housing(c, x, y, r)
  c.save()
  c.translate(x, y)
  c.scale(r / 85, r / 85)
  for (let i = 0; i <= 50; i++) {
    const theta = (i / 50 - 0.5) * Math.PI * 1.5,
      dx = Math.sin(theta),
      dy = -Math.cos(theta),
      extent = i % 5 === 0 ? 55 : 62
    line(
      c,
      redline && (i > 43 || i < 7) ? red : ivory,
      dx * 67,
      dy * 67,
      dx * extent,
      dy * extent,
      i % 5 === 0 ? 2.2 : 1.2,
    )
    if (i % 10 === 5) label(c, dx * 45, dy * 45 + 1, String((max * i) / 50 - max * 0.5), 12)
  }
  label(c, 0, -22, name, 13, light)
  label(c, 0, 55, unit, 11, light)
  c.restore()
}
function dial(c, x, y, r, value, max) {
  c.save()
  c.translate(x, y)
  c.scale(r / 85, r / 85)
  c.save()
  c.rotate((Math.max(0, Math.min(1, 0.5 + value / max)) - 0.5) * Math.PI * 1.5)
  poly(c, [-3, 13, -1, -62, 1, -62, 4, 13], yellow, ink, 1)
  circle(c, 0, 0, 6, red, ivory, 1)
  c.restore()
  c.fillStyle = ink
  c.fillRect(-32, 18, 64, 24)
  label(c, 0, 32, Math.round(value), 20)
  c.restore()
}
function attitude(c, x, y, p) {
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.arc(0, 0, 77, 0, tau)
  c.clip()
  c.save()
  c.rotate(-p.roll)
  const dy = Math.max(-86, Math.min(86, p.pitch * 126))
  c.fillStyle = '#3982bd'
  c.fillRect(-100, -100, 200, 200)
  c.fillStyle = '#b26a3d'
  c.fillRect(-100, dy, 200, 190)
  line(c, ivory, -100, dy, 100, dy, 2)
  for (let i = -6; i <= 6; i++)
    if (i) {
      const r = i % 2 === 0 ? 25 : 12,
        y = dy + i * 11
      line(c, ivory, -r, y, r, y, 1.2)
    }
  poly(c, [-5, -73, 5, -73, 0, -62], ivory)
  c.restore()
  for (const s of [-1, 1]) {
    line(c, ink, 12 * s, 2, 49 * s, 2, 6)
    line(c, yellow, 12 * s, 1, 49 * s, 1, 4)
    line(c, yellow, 12 * s, 1, 12 * s, 8, 4)
  }
  circle(c, 0, 2, 3, yellow)
  c.restore()
}
function note(c) {
  c.save()
  c.translate(448, -144)
  c.scale(0.61, 0.61)
  c.rotate(-0.118)
  poly(c, [-110, -71, 112, -72, 113, 64, 81, 87, -106, 79], '#15243799')
  poly(c, [-114, -78, 107, -80, 105, 56, 75, 76, -113, 72], '#ffe781', '#735531', 1.8)
  poly(c, [105, 56, 75, 76, 80, 52], '#fff5b6', '#8e652d', 1.5)
  for (let i = 0; i < 4; i++) line(c, '#ba994d', -105, -36 + i * 30, 97, -34 + i * 30, 1, 0.56)
  c.save()
  c.translate(-4, -76)
  c.rotate(0.15)
  poly(
    c,
    [-57, -14, 57, -15, 53, -6, 57, 0, 54, 5, 55, 14, -56, 12, -52, 7, -57, -2, -54, -8],
    '#f6ebc6bd',
    '#a2926f8c',
    1,
  )
  c.restore()
  label(c, -2, -24, '低空悬停', 36, ink, 'Ma')
  label(c, 2, 20, '稳住！', 39, red, 'Ma')
  line(c, red, -74, 48, 61, 44, 3)
  line(c, red, -34, 52, 47, 49, 1.5)
  c.restore()
}
const mint = '#8fefba'
const degrees = (a) => String(((Math.round((180 * a) / Math.PI) % 360) + 360) % 360).padStart(3, '0')
function apache(c, width) {
  const edge = width / 2,
    s = Math.min(1, width / 1390)
  c.translate(edge, 900)
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    // Angular side windows and framing of the front crew station.
    const bow = [edge * 0.67, -910, edge * 0.85, -484, edge * 0.89, -221]
    const strut = (path, offset, col, w) => {
      for (let j = 0; j < path.length - 2; j += 2)
        line(c, col, path[j] + offset * s, path[j + 1], path[j + 2] + offset * s, path[j + 3], w * s)
    }
    strut(bow, -34, '#ffffee60', 5)
    strut(bow, -41, '#ffffee60', 2)
    strut(bow, 0, ink, 41)
    strut(bow, 0, grey, 34)
    strut(bow, -11, light, 4)
    strut(bow, 12, dark, 6)
    strut([edge * 0.85, -484, edge, -518], 0, dark, 27)
    strut([edge * 0.85, -484, edge, -518], 0, steel, 16)
    for (let i = 0; i < 6; i++) {
      const t = i / 5
      screw(c, edge * (0.67 + t * 0.18), -910 + 426 * t, 6 * s)
    }
    poly(c, [edge * 0.89, -267, edge, -355, edge, 25, edge * 0.53, 25, edge * 0.66, -141], grey, ink, 4)
    strut([edge, -333, edge * 0.88, -227, edge * 0.6, -123], 0, light, 5)
    for (let i = 0; i < 12; i++) {
      const x = edge * (0.91 + 0.006 * i)
      line(c, i % 2 ? ink : yellow, x, -228 + i * 9, x + 24 * s, -215 + i * 9, 8 * s)
    }
    c.restore()
  }
  c.scale(s, s)
  const W = edge / s
  const brow = [
    -W,
    6,
    -W,
    -87,
    -536,
    -185,
    -421,
    -207,
    -320,
    -231,
    -165,
    -232,
    -111,
    -275,
    116,
    -275,
    158,
    -232,
    323,
    -231,
    414,
    -210,
    534,
    -182,
    W,
    -87,
    W,
    6,
  ]
  poly(c, brow, dark, ink, 5)
  c.save()
  c.translate(0, 10)
  poly(c, brow, steel, ink, 2)
  c.translate(0, 12)
  poly(c, brow, grey, ink, 3)
  c.restore()
  for (const s of [-1, 1]) {
    for (const i of [154, 320, 472, 559]) screw(c, s * i, -20)
    for (let i = 0; i < 8; i++)
      line(c, dark, s * (379 + i * 12), -166 + i * 2.4, s * (386 + i * 12), -157 + i * 2.4, 5)
    // Recessed green-phosphor display, inset surround and push buttons.
    c.save()
    c.translate(s * 258, -114)
    poly(c, [-104, -93, 98, -94, 108, -82, 109, 83, 96, 93, -98, 93, -108, 83, -108, -82], grey, ink, 5)
    for (const side of [-1, 1])
      for (let j = -3; j <= 3; j++) {
        const xx = j * 23
        c.fillStyle = dark
        c.fillRect(xx - 8, side * 81 - 5, 17, 11)
        c.fillStyle = j === 0 && side === -1 ? yellow : steel
        c.fillRect(xx - 7, side * 81 - 5, 14, 8)
        c.fillStyle = dark
        c.fillRect(side * 98 - 4, j * 20 - 6, 9, 14)
        c.fillStyle = steel
        c.fillRect(side * 98 - 4, j * 20 - 6, 7, 11)
      }
    c.fillStyle = ink
    c.fillRect(-90, -71, 180, 142)
    c.fillStyle = '#102f2b'
    c.fillRect(-85, -67, 170, 134)
    for (let i = -60; i < 66; i += 6) line(c, '#8beba0', -85, i, 85, i, 1, 0.07)
    c.restore()
  }
  markings(c, -439, -106, 61, 'V/S', 'm/s', 40, true)
  housing(c, 0, -141, 105)
  note(c)
  for (let j = -6; j <= 6; j++) line(c, dark, 11 * j, -249, 11 * j + 5, -243, 5)
  for (let i = 0; i < 3; i++) {
    c.fillStyle = dark
    c.fillRect(388 + i * 58, -54, 49, 35)
    label(c, 412 + i * 58, -35, ['PWR', 'ENG', 'ARM'][i], 15, light)
    circle(c, 412 + i * 58, -11, 6, mint)
  }
}
function drawMFD(c, sim) {
  const p = sim.player
  attitude(c, 0, -141, p)
  dial(c, -439, -106, 61, p.vel.y, 40)
  c.save()
  c.translate(-258, -114)
  label(c, 0, -50, 'FLT   ·   ' + degrees(p.yaw) + '°', 17, mint)
  line(c, mint, -79, -40, 79, -40, 1)
  const speed = Math.hypot(p.vel.x, p.vel.z) * 3.6
  for (const [i, name, value, max] of [
    [0, 'KPH', speed, 310],
    [1, 'AGL', p.agl, 300],
    [2, 'ALT', p.pos.y, 400],
  ]) {
    const y = -20 + 32 * i
    label(c, -56, y, name, 15, mint)
    for (let k = 0; k < 11; k++)
      line(c, k < (value / max) * 11 ? mint : '#38665f', -32 + k * 5.7, y - 6, -32 + k * 5.7, y + 6, 4)
    label(c, 52, y, Math.round(value), 19, mint)
  }
  c.restore()
  c.save()
  c.translate(258, -114)
  label(c, 0, -52, 'WPN   ·   30 mm', 17, mint)
  line(c, mint, -79, -40, 79, -40, 1)
  for (const [i, name, value] of [
    [0, 'GUN', p.gun],
    [1, 'MSL', p.ammo],
    [2, 'FLR', p.decoys],
  ]) {
    const y = -22 + 30 * i
    label(c, -56, y, name, 15, mint)
    label(c, -11, y, value, 16, value ? mint : yellow)
  }
  circle(c, 46, 9, 29, '#092526', mint, 1)
  line(c, mint, 46, 9, 46 + 26 * Math.sin(p.turret), 9 - 26 * Math.cos(p.turret), 3)
  line(c, mint, 12, 9, 80, 9, 1, 0.5)
  line(c, mint, 46, -25, 46, 43, 1, 0.5)
  if (sim.target) {
    const off = Math.atan2(sim.target.pos.x - p.pos.x, p.pos.z - sim.target.pos.z) - p.yaw
    circle(c, 46 + 21 * Math.sin(off), 9 - 21 * Math.cos(off), 4, sim.lock === 1 ? red : yellow, null)
  }
  c.restore()
}
// Tank gunner's sight. Reticle measurements in milliradians are optically
// calibrated to the active camera FOV, including the zoomed view.
function scope(c, w, h, sim, camera) {
  const p = sim.player
  const d = Math.min(w, h),
    s = Math.min(1.15, d / 690)
  c.translate(w / 2, h / 2)
  const grad = c.createRadialGradient(0, 0, d * 0.29, 0, 0, Math.min(d * 0.92, Math.hypot(w, h) * 0.5))
  grad.addColorStop(0, '#17202100')
  grad.addColorStop(0.55, '#26333829')
  grad.addColorStop(0.7, '#111d21a2')
  grad.addColorStop(1, '#0b161bde')
  c.fillStyle = grad
  c.fillRect(-w / 2, -h / 2, w, h)
  const edge = d * 0.699
  c.strokeStyle = '#101923'
  c.lineWidth = 9 * s
  c.beginPath()
  c.arc(0, 0, edge, 0, tau)
  c.stroke()
  c.strokeStyle = '#8ba0a7'
  c.lineWidth = 1.7 * s
  c.beginPath()
  c.arc(0, 0, edge - 7 * s, 0, tau)
  c.stroke()
  c.scale(s, s)
  const darkInk = '#162325',
    amber = '#ffd76a'
  const fov = ((camera?.fov || 48) * Math.PI) / 180
  const unit = h / (2000 * Math.tan(fov / 2) * s)
  const interval = unit > 3.8 ? 5 : unit > 1.6 ? 10 : 20
  const step = unit * interval
  const count = Math.floor(291 / step)
  c.shadowColor = '#fffbcc'
  c.shadowBlur = 2
  for (const dir of [-1, 1]) {
    line(c, darkInk, dir * 33, 0, dir * 210, 0, 1.8)
    line(c, darkInk, dir * 210, 0, dir * 287, 0, 4)
    for (let i = Math.ceil(34 / step); i <= count; i++) {
      const x = dir * i * step,
        tick = i % 5 ? 5 : 10
      line(c, darkInk, x, -tick, x, tick, 1.6)
      if (i % 5 === 0) label(c, x, 23, i * interval, 14, darkInk)
    }
    line(c, darkInk, dir * 21, -16, dir * 8, -16, 2)
    line(c, darkInk, dir * 21, -16, dir * 21, -7, 2)
  }
  line(c, darkInk, 0, 25, 0, 150, 1.4)
  for (let i = 1; i < Math.ceil(148 / step); i++) {
    const y = step * i
    if (y < 26) continue
    const x = i % 2 ? 8 : 17
    line(c, darkInk, -x, y, x, y, 1.4)
    if (!(i % 2)) label(c, x + 19, y + 1, i * interval, 14, darkInk)
  }
  c.shadowBlur = 0
  const contact = sim.target?.pos || sim.aim
  const range = contact ? Math.round(contact.distanceTo(p.pos)) : 0
  const panel = (x, y, text, lit = false) => {
    c.fillStyle = '#162625c9'
    c.fillRect(x - 63, y - 15, 126, 30)
    label(c, x, y + 2, text, 17, lit ? amber : '#d7f9ce')
  }
  panel(-186, 93, degrees(p.yaw + p.turret) + '°  AZ')
  panel(186, 93, (range || '—') + ' m', true)
  panel(-186, 132, 'EL  ' + ((p.elevation * 180) / Math.PI).toFixed(1) + '°')
  panel(186, 132, p.reload > 0 ? p.reload.toFixed(1) + ' s  装填' : 'AP  ·  就绪', p.reload > 0)
  const ready = Math.max(0, Math.min(1, 1 - p.reload / p.config.reloadMax))
  for (let n = 0; n < 14; n++) line(c, n < 14 * ready ? amber : grey, 127 + 9 * n, 154, 127 + 9 * n, 159, 6)
}
function cachePanel(w, h, dpr) {
  const c = sheet(Math.round(w * dpr), Math.round(h * dpr))
  c.scale(c.canvas.height / 900, c.canvas.height / 900)
  apache(c, (w / h) * 900)
  const tile = sheet(384)
  cross(tile, -0.67, 1900, 88, 0.98, 1007)
  cross(tile, 0.81, 772, 75, 0.93, 1234)
  const r = rand(267)
  tile.fillStyle = '#fffeef40'
  for (let i = 0; i < 12800; i++) tile.fillRect(r() * 384, r() * 384, r() * 1.4, r() * 2)
  c.resetTransform()
  c.globalCompositeOperation = 'source-atop'
  c.globalAlpha = 0.57
  c.fillStyle = c.createPattern(tile.canvas, 'repeat')
  c.fillRect(0, 0, c.canvas.width, c.canvas.height)
  return { w, h, dpr, canvas: c.canvas, loaded: document.fonts.status }
}
export function instruments(ctx, w, h, sim, camera) {
  if (sim.player.type === 'tank') {
    ctx.save()
    scope(ctx, w, h, sim, camera)
    ctx.restore()
    return
  }
  const dpr = Math.min(2, Math.max(1, ctx.canvas.width / w))
  if (
    !cached ||
    cached.w !== w ||
    cached.h !== h ||
    cached.dpr !== dpr ||
    cached.loaded !== document.fonts.status
  )
    cached = cachePanel(w, h, dpr)
  ctx.save()
  ctx.drawImage(cached.canvas, 0, 0, w, h)
  const scale = Math.min(h / 900, w / 1390)
  ctx.translate(w / 2, h)
  ctx.scale(scale, scale)
  ctx.lineCap = 'round'
  drawMFD(ctx, sim)
  ctx.restore()
}
