// Draw the canopy bow and flight deck only when the window changes size.
// All moving instruments are slaved to the current simulation frame.
import { sheet, poly, line, rand, cross } from '../paper.js'
const ink = '#182940',
  dark = '#11223b',
  ivory = '#fff9df',
  steel = '#7992aa',
  grey = '#495e79',
  light = '#c0d6e0',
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
      redline && i > 43 ? red : ivory,
      dx * 67,
      dy * 67,
      dx * extent,
      dy * extent,
      i % 5 === 0 ? 2.2 : 1.2,
    )
    if (i % 10 === 5) label(c, dx * 45, dy * 45 + 1, '' + (max * i) / 50, 12)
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
  c.rotate((Math.max(0, Math.min(1, value / max)) - 0.5) * Math.PI * 1.5)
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
  c.translate(427, -116)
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
  label(c, -2, -24, '起落架——', 36, ink, 'Ma')
  label(c, 2, 20, '别忘了！', 39, red, 'Ma')
  line(c, red, -74, 48, 61, 44, 3)
  line(c, red, -34, 52, 47, 49, 1.5)
  c.restore()
}
function cockpitArt(c, W) {
  // W is the visible width in 900-line drawing coordinates.
  c.lineJoin = 'round'
  c.lineCap = 'round'
  const w = W / 2,
    scale = Math.min(1, W / 1170)
  c.translate(w, 0)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    const bow = []
    for (let i = 0; i <= 24; i++) {
      const t = i / 24
      bow.push([w * (0.785 + 0.199 * Math.sin(t * Math.PI * 0.86)), t * 851 - 13])
    }
    const curve = (offset, col, weight) => {
      for (let i = 1; i < bow.length; i++) {
        const [x, y] = bow[i - 1],
          [a, b] = bow[i]
        line(c, col, x + offset * scale, y, a + offset * scale, b, weight * scale)
      }
    }
    curve(-22, '#fffcec50', 4)
    curve(-32, '#fffcec77', 1.8)
    curve(0, ink, 36)
    curve(0, grey, 28)
    curve(-9, light, 4)
    curve(8, steel, 3)
    for (const i of [1, 2, 8, 9, 15, 16, 21]) {
      const [x, y] = bow[i]
      screw(c, x, y, 6 * scale)
    }
    poly(c, [w, 475, w * 0.965, 495, w * 0.925, 685, w * 0.64, 782, w * 0.18, 902, w, 910], grey, ink, 4)
    poly(c, [w, 564, w * 0.94, 690, w * 0.56, 824, w * 0.24, 910, w, 910], ink, ink, 4)
    for (let i = 0; i < 7; i++) {
      const px = w * (0.821 + i * 0.025)
      line(c, i % 2 ? dark : yellow, px, 783 - i * 11, px + w * 0.048, 783 - i * 11, 8 * scale)
    }
    c.restore()
  }
  c.translate(0, 900)
  c.scale(scale, scale)
  const edge = w / scale
  poly(
    c,
    [
      -edge,
      30,
      -edge,
      -71,
      -546,
      -192,
      -367,
      -225,
      -279,
      -247,
      -186,
      -247,
      -145,
      -276,
      149,
      -277,
      184,
      -251,
      286,
      -246,
      387,
      -224,
      552,
      -193,
      edge,
      -70,
      edge,
      30,
    ],
    ink,
    dark,
    6,
  )
  poly(
    c,
    [
      -edge,
      30,
      -edge,
      -60,
      -539,
      -185,
      -378,
      -212,
      -270,
      -235,
      -166,
      -235,
      -136,
      -263,
      138,
      -263,
      173,
      -235,
      273,
      -234,
      378,
      -211,
      536,
      -184,
      edge,
      -58,
      edge,
      30,
    ],
    steel,
    dark,
    4,
  )
  poly(
    c,
    [
      -edge,
      30,
      -edge,
      -49,
      -541,
      -166,
      -271,
      -207,
      -166,
      -207,
      -134,
      -240,
      141,
      -240,
      168,
      -208,
      283,
      -208,
      536,
      -165,
      edge,
      -50,
      edge,
      30,
    ],
    grey,
    ink,
    3,
  )
  line(c, light, -143, -259, 130, -260, 3)
  for (const s of [-1, 1]) {
    line(c, light, 181 * s, -231, 275 * s, -229, 2)
    line(c, light, 292 * s, -222, 531 * s, -183, 2)
    for (const x of [116, 282, 533]) screw(c, x * s, x === 116 ? -222 : x === 282 ? -196 : -146)
    for (const x of [155, 278, 362, 527]) screw(c, x * s, -18)
  }
  for (let i = -6; i <= 6; i++) line(c, dark, 13 * i, -257, 13 * i - 6, -248, 4)
  housing(c, 0, -133, 96)
  markings(c, -194, -114, 84, 'SPD', 'km/h', 2000, true)
  markings(c, 194, -114, 84, 'ALT', 'm', 10000)
  poly(c, [-526, -144, -320, -179, -306, -164, -308, -39, -524, -37], dark, ink, 3)
  label(c, -486, -120, 'THR', 17, light)
  label(c, -486, -86, 'FUEL', 16, light)
  label(c, -484, -53, 'GEAR', 16, light)
  for (let i = 0; i < 3; i++) circle(c, -423 + i * 28, -56, 9, grey, steel, 1)
  note(c)
}
function cachePanel(w, h, dpr) {
  const c = sheet(Math.round(w * dpr), Math.round(h * dpr))
  c.scale(c.canvas.height / 900, c.canvas.height / 900)
  cockpitArt(c, (w / h) * 900)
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
export function drawCockpit(ctx, w, h, sim, cam) {
  const p = sim.player,
    dpr = Math.min(2, Math.max(1, ctx.canvas.width / w))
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
  const scale = Math.min(h / 900, w / 1170)
  ctx.translate(w / 2, h)
  ctx.scale(scale, scale)
  ctx.lineCap = 'round'
  attitude(ctx, 0, -133, p)
  dial(ctx, -194, -114, 84, p.speed * 3.6, 2000)
  dial(ctx, 194, -114, 84, p.pos.y, 10000)
  for (const [v, y, color] of [
    [p.throttle, -123, p.ab ? '#ff803e' : '#75e9df'],
    [p.fuel, -89, p.fuel < 0.18 ? red : '#aee882'],
  ]) {
    for (let i = 0; i < 12; i++) {
      const x = -448 + i * 7.2
      line(ctx, i < v * 12 ? color : grey, x, y - 7, x, y + 7, 4)
    }
    label(ctx, -337, y + 3, Math.round(v * 100) + '%', 15)
  }
  for (let i = 0; i < 3; i++) circle(ctx, -423 + i * 28, -56, 6, p.gear ? '#94ef97' : grey, null)
  label(ctx, -337, -53, p.gear ? 'DN' : 'UP', 16)
  ctx.restore()
}
