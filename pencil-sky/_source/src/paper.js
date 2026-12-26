import * as T from 'three'

export const rand =
  (s = 117) =>
  () =>
    (s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296
export function sheet(w, h = w) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d', { willReadFrequently: true })
}
export function paint(ctx, repeat = false) {
  const t = new T.CanvasTexture(ctx.canvas)
  t.colorSpace = T.SRGBColorSpace
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 4
  return t
}
export function line(g, c, x, y, u, v, w = 1, a = 1) {
  g.globalAlpha = a
  g.strokeStyle = c
  g.lineWidth = w
  g.lineCap = 'round'
  g.beginPath()
  g.moveTo(x, y)
  g.lineTo(u, v)
  g.stroke()
  g.globalAlpha = 1
}
export function wash(g, colors) {
  const gr = g.createLinearGradient(0, 0, 0, g.canvas.height)
  colors.forEach((value, i) => gr.addColorStop(i / (colors.length - 1), value))
  g.fillStyle = gr
  g.fillRect(0, 0, g.canvas.width, g.canvas.height)
}
export function poly(g, pts, color, stroke, width = 1) {
  g.beginPath()
  for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1])
  if (color) {
    g.closePath()
    g.fillStyle = color
    g.fill()
  }
  if (stroke) {
    g.strokeStyle = stroke
    g.lineWidth = width
    g.stroke()
  }
}
// A colored pencil drags and lifts, leaving little broken traces of pigment on the tooth.
export function tooth(g, power = 1, seed = 60) {
  const r = rand(seed),
    { width: w, height: h } = g.canvas
  const im = g.getImageData(0, 0, w, h),
    d = im.data
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue
    const n = (r() + r() - 1) * 32 * power
    const chip = r()
    const gap = chip > 0.75 ? (chip - 0.75) ** 2 * 9 * power : 0
    for (let j = i; j < i + 3; j++) d[j] = d[j] + n + gap * (253 - d[j])
  }
  g.putImageData(im, 0, 0)
}
export function cross(
  g,
  angle = -0.45,
  count = 1100,
  len = 110,
  alpha = 1,
  seed = 71,
  colors = ['#fffef6', '#fefbec', '#294970'],
  size = 1,
) {
  const r = rand(seed),
    w = g.canvas.width,
    h = g.canvas.height
  g.lineCap = 'round'
  for (let i = 0; i < count; i++) {
    const x = r() * w,
      y = r() * h,
      a = angle + 0.14 * (r() - 0.5) + 0.09 * Math.sin((6 * x) / w + (3 * y) / h),
      l = len * (0.15 + r())
    const u = Math.cos(a) * l,
      v = Math.sin(a) * l,
      c = colors[Math.floor(r() * colors.length)]
    g.globalAlpha = (0.038 + 0.19 * r()) * alpha
    g.lineWidth = (0.65 + r() * 1.85) * size
    g.strokeStyle = c
    g.beginPath()
    g.moveTo(x - u * 0.5, y - v * 0.5)
    g.quadraticCurveTo(x + (r() - 0.5) * 4, y + (r() - 0.5) * 4, x + u * 0.5, y + v * 0.5)
    if (r() < 0.33) g.lineTo(x - u * 0.38, y - v * 0.38 + 3)
    g.stroke()
  }
  g.globalAlpha = 1
}
export function pigment(base = '#e3e0cf', angle = -0.56, seed = 32) {
  const g = sheet(512)
  g.fillStyle = base
  g.fillRect(0, 0, 512, 512)
  cross(g, angle, 2400, 122, 1.16, seed)
  cross(g, angle + 1.17, 560, 65, 0.9, seed + 45)
  tooth(g, 1.1, seed)
  return paint(g, true)
}
export function cloud(seed, colors) {
  const r = rand(seed),
    g = sheet(768, 384)
  const [high, low, outline] = colors
  const lobes = []
  // Sample the envelope of overlapping ellipses. Reusable contour gives
  // irregular curls with a mix of sunlit crowns and blue hatching.
  function lobe(x, y, w, h) {
    lobes.push([x, y, w, h])
  }
  lobe(365, 261, 296, 56)
  for (let i = 0; i < 11; i++) {
    const x = 100 + i * 56 + r() * 33,
      f = 1 - Math.abs(x - 365) / 340
    lobe(x, 245 - r() * f * 92, 36 + r() * 58, 37 + r() * 76 * f)
  }
  lobe(290 + r() * 160, 157, 81 + r() * 54, 64 + r() * 65)
  let pts = [],
    bottom = []
  for (let x = 8; x < 760; x += 2) {
    let y0 = 999,
      y1 = 0
    for (const [cx, cy, w, h] of lobes) {
      const d = 1 - ((x - cx) / w) ** 2
      if (d < 0) continue
      const u = Math.sqrt(d) * h
      y0 = Math.min(y0, cy - u)
      y1 = Math.max(y1, cy + u * 0.72)
    }
    if (y0 > y1) continue
    const jiggle = Math.sin(x * 0.17) * 1.05 + Math.sin(x * 0.084) * 1.85 + (r() - 0.5) * 3
    pts.push(x, y0 + jiggle)
    bottom.unshift(x, y1 + jiggle)
  }
  const shape = pts.concat(bottom)
  poly(g, shape, high)
  g.save()
  g.clip()
  g.globalAlpha = 0.52
  const shade = [
    0, 242, 88, 223, 132, 244, 217, 230, 274, 256, 350, 248, 405, 259, 475, 206, 527, 226, 582, 191, 626, 220,
    728, 190, 770, 375, 0, 375,
  ]
  poly(g, shade, low)
  g.globalAlpha = 1
  g.save()
  g.clip()
  cross(g, -0.56, 1450, 103, 1.65, seed * 3, [outline, low, high])
  cross(g, 0.39, 800, 100, 1, seed * 2)
  g.restore()
  cross(g, -0.32, 730, 174, 0.78, seed)
  for (let i = 0; i < 4; i++) {
    const shift = r() * 5 + 1
    g.save()
    g.translate(1, -shift)
    g.globalAlpha = 0.22
    poly(g, bottom, null, outline, r() * 2 + 1)
    g.restore()
  }
  g.restore()
  for (let i = 0; i < pts.length - 8; i += 2) {
    if (r() < 0.7)
      line(g, outline, pts[i], pts[i + 1], pts[i + 4], pts[i + 5], 0.7 + 1.5 * r(), 0.14 + r() * 0.5)
    if (r() < 0.08) line(g, high, pts[i], pts[i + 1], pts[i] + 35, pts[i + 1] - 12, 1 + r() * 2, 0.55)
  }
  for (let i = 0; i < 69; i++) {
    const x = r() * 550 + 40,
      y = 273 + r() * 60
    line(g, r() < 0.9 ? high : outline, x, y, x + r() * 167, y - 5 + r() * 6, 1 + r() * 3, 0.65)
  }
  tooth(g, 0.68, seed + 6)
  return paint(g)
}
