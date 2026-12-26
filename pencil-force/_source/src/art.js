// Handmade letters, laid down in two passes of pencil and then traced in ink.
const seed = (v) => () => (v = (Math.imul(v, 1664525) + 1013904223) >>> 0) / 4294967296
const canvas = (w, h) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d')
}
const letters = {
  F: [46, 'M0 0L43 1L42 16L17 16L17 29L39 29L38 45L17 45L17 70L1 70Z'],
  R: [
    50,
    'M0 70L1 2Q49 -7 47 22Q47 36 35 40L50 70L30 70L19 45L17 45L17 69Z M17 16L17 31Q31 31 30 22Q30 14 17 16Z',
  ],
  O: [53, 'M27 0Q52 -2 51 35Q52 71 26 70Q0 71 1 35Q0 0 27 0ZM26 15C15 15 14 55 26 55C37 55 36 15 26 15Z'],
  T: [51, 'M0 1L49 0L49 17L33 17L34 70L16 69L17 17L0 17Z'],
  A: [54, 'M-1 70L15 0L38 0L54 69L36 69L34 57L19 57L17 70Z M21 43L31 43L26 17Z'],
  M: [63, 'M1 70L1 0L22 1L31 28L42 0L61 0L62 70L46 70L45 26L35 52L26 52L17 24L17 69Z'],
  P: [49, 'M0 70L1 2Q49 -6 46 23Q45 43 17 44L17 69Z M17 16L17 31Q31 31 30 22Q30 14 17 16Z'],
  E: [45, 'M1 0L42 1L41 15L18 15L18 28L37 27L37 40L18 41L17 54L42 53L41 69L0 70Z'],
  N: [54, 'M1 70L0 1L17 0L34 38L33 0L49 0L50 69L34 70L16 32L17 70Z'],
  C: [48, 'M45 6L39 20Q18 7 18 37Q18 61 40 49L45 63Q36 72 20 69C-9 63 -6 6 18 1Q33 -3 45 6Z'],
  I: [22, 'M2 0L19 1L18 69L1 70Z'],
  L: [45, 'M0 0L17 0L17 54L41 53L41 70L1 69Z'],
  S: [
    48,
    'M44 5L39 19C25 12 11 16 22 25C37 32 51 37 43 57Q33 78 0 65L5 49C20 59 39 52 21 43C8 37 -6 30 3 11Q14 -7 44 5Z',
  ],
  K: [51, 'M0 70L1 0L17 0L17 28L31 0L49 1L30 34L50 70L31 70L17 41L17 70Z'],
  Y: [53, 'M1 1L18 0L27 26L35 0L52 1L34 43L33 69L16 70L17 43Z'],
}
function hatch(c, path, w, h, color, contour, r, texture = 1) {
  c.save()
  c.fillStyle = color
  c.fill(path, 'evenodd')
  c.clip(path, 'evenodd')
  for (let i = 0; i < w * h * 0.33 * texture; i++) {
    let x = r() * (w + 30) - 18,
      y = r() * (h + 24) - 12,
      t = r() * 16 + 4
    c.lineWidth = 0.2 + r() * 1.25
    c.strokeStyle = i % 4 ? '#fffde7' : contour
    c.globalAlpha = 0.04 + r() ** 3 * 0.49
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + t, y - t * (0.55 + r() * 0.48))
    c.stroke()
  }
  c.restore()
  c.lineWidth = 1.9
  c.strokeStyle = contour
  c.stroke(path)
  c.save()
  c.translate(0.7, -0.65)
  c.globalAlpha = 0.68
  c.lineWidth = 0.85
  c.stroke(path)
  c.restore()
}
export function art(heli) {
  const root = document.documentElement.style,
    r = seed(60)
  const logo = document.querySelector('#logo')
  logo.width = 1040
  logo.height = 540
  let c = logo.getContext('2d')
  c.scale(3, 3)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.translate(33, 30)
  c.transform(1, -0.092, -0.19, 1, 0, 0)
  for (let line = 0; line < 2; line++) {
    c.save()
    if (line) {
      c.translate(9, 75)
      c.scale(1.055, 0.94)
    }
    for (let ch of line ? 'FORCE' : 'PENCIL') {
      const [w, d] = letters[ch],
        path = new Path2D(d)
      let ink = line ? '#851f26' : '#113866'
      c.save()
      c.rotate((r() - 0.4) * 0.065)
      c.translate(0, r() * 4)
      c.strokeStyle = '#fffdf3'
      c.lineWidth = 7
      c.stroke(path)
      c.fillStyle = ink
      for (let i = 0; i <= 6; i++) {
        c.translate(-0.52, 0.7)
        c.fill(path, 'evenodd')
      }
      c.translate(3.64, -4.9)
      hatch(c, path, w, 74, line ? '#e53023' : '#125fc0', ink, r)
      c.restore()
      c.translate(w + 4, 0)
    }
    c.restore()
  }
  c.scale(1.64, 1)
  c.strokeStyle = '#ba2c21'
  for (let i = 0; i < 4; i++) {
    c.lineWidth = 0.8 + r() * 1.6
    c.beginPath()
    c.moveTo(6 + 10 * r(), 153 + r() * 4)
    c.quadraticCurveTo(67, 150, 154 + 17 * r(), 153 + 4 * r())
    c.stroke()
  }
  const t = canvas(320, 320),
    d = t.createImageData(320, 320)
  for (let i = 0; i < d.data.length; i += 4) {
    const v = Math.round(118 + (r() + r() - 1) * 117)
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v
    d.data[i + 3] = 255
  }
  t.putImageData(d, 0, 0)
  root.setProperty('--grain', 'url(' + t.canvas.toDataURL() + ')')
  c = canvas(660, 210)
  c.scale(2, 2)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.translate(10, 10)
  const path = new Path2D('M3 5Q161 0 309 4L306 91Q127 87 1 91Z')
  c.save()
  c.translate(-1.3, 4)
  c.fillStyle = '#7d261e'
  c.fill(path)
  c.restore()
  hatch(c, path, 320, 95, '#eb3224', '#90201f', r, 0.62)
  for (let i = 0; i < 115; i++) {
    const x = r() * 316,
      y = i % 2 ? r() * 4 + 89 : r() * 5
    c.lineWidth = r() * 2 + 0.14
    c.strokeStyle = i % 3 ? '#be2b21' : '#ea3227'
    c.beginPath()
    c.moveTo(x - 3, y + 3)
    c.lineTo(x + r() * 11, y - r() * 5)
    c.stroke()
  }
  root.setProperty('--button', 'url(' + c.canvas.toDataURL() + ')')
  // The grain on the color bars is a tile, avoiding noise animation.
  c = canvas(376, 54)
  c.scale(2, 2)
  for (let i = 0; i < 2400; i++) {
    let x = r() * 212 - 12,
      y = r() * 32
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + r() * 14, y - 12)
    c.strokeStyle = i % 4 ? '#fff' : '#051836'
    c.globalAlpha = r() * 0.52
    c.lineWidth = r() * 1.2
    c.stroke()
  }
  root.setProperty('--hatch', 'url(' + c.canvas.toDataURL() + ')')
}
export function edges(menu) {
  const e = document.getElementById('edges'),
    w = (e.width = innerWidth),
    h = (e.height = innerHeight)
  const c = e.getContext('2d'),
    r = seed(14)
  // Irregular gaps between the ends of adjacent diagonal strokes.
  const size = Math.min(w, h),
    pad = size * (menu ? 0.023 : 0.012),
    ink = '#fffdf4'
  for (let s = 0; s < 4; s++) {
    c.save()
    c.translate(s === 1 || s === 2 ? w : 0, s >= 2 ? h : 0)
    c.rotate((s * Math.PI) / 2)
    const length = s % 2 ? h : w
    c.strokeStyle = ink
    c.lineCap = 'round'
    for (let x = -100; x < length + 100; x += 0.9) {
      const end = pad * (0.79 + 0.23 * Math.sin(0.054 * x) + 0.13 * Math.cos(0.095 * x) + r() ** 3 * 1.5)
      c.globalAlpha = 0.4 + r() * 0.58
      c.lineWidth = 0.8 + r() * 3.5
      c.beginPath()
      c.moveTo(x, -6)
      c.lineTo(x + end * 0.75, end)
      c.stroke()
    }
    c.restore()
  }
  if (menu) {
    const el = document.getElementById('brand').getBoundingClientRect()
    const max = el.right + 20
    c.fillStyle = ink
    let g = c.createRadialGradient(0, 0, max * 0.5, 0, 0, max * 1.5)
    g.addColorStop(0, ink)
    g.addColorStop(0.4, '#fffdf4dc')
    g.addColorStop(1, '#fffdf400')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 1400; i++) {
      let x = r() * max * 1.3,
        y = r() * el.height * 1.85
      if ((x / max) ** 2 + (y / el.height / 1.6) ** 2 > 1.4) continue
      c.lineWidth = r() * 5
      c.strokeStyle = 'rgba(255,253,244,' + (0.07 + r() * 0.28) + ')'
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x - 90, y + 62)
      c.stroke()
    }
  }
}
const paths = {
  left: 'M30 5L10 20L30 35 27 24 39 23 39 16 27 16Z',
  right: 'M10 5L30 20L10 35 13 24 1 23 1 16 13 16Z',
  keyboard: 'M2 10L37 9 38 31 2 32Z M7 15h2m4 0h2m4 0h2m4 0h2m4 0h1M7 20h2m4 0h2m4 0h2m4 0h2m4 0h1M12 26h16',
  gear: 'M17 3h6l1 5 4 2 5-2 3 6-4 4v5l4 4-4 6-5-2-4 2-1 5h-6l-1-5-4-2-5 2-3-6 4-4v-5l-4-4 3-6 5 2 5-2Z M26 20a6 6 0 1 0-12 0 6 6 0 0 0 12 0',
  speed: 'M4 29a17 17 0 1 1 32 0H4 M18 24l10-10-6 12zm-9-5 2 1m4-8 1 3m5-4v3m9 6 2-1',
  turn: 'M6 27c0-26 27-25 28-10C36 32 14 32 8 17 M17 20 7 15 8 25 M4 33q20 3 30-4',
  shield: 'M20 3Q26 9 35 9Q36 29 20 37Q3 28 5 9Q13 8 20 3Z M20 10v20Q29 24 29 14Z',
  rotor:
    'M2 3H27 M14 3V8 M18 9L6 11L2 17L4 21H17L24 16L37 13L39 4L35 5L32 9L22 10Z M10 21V25H20 M19 21V25 M8 25H24',
  armor: 'M4 15H35L31 22H9Z M8 15L13 7H24L28 15 M9 10H1',
  plane: 'M3 20 14 17 20 4 25 4 23 16 35 13Q49 16 35 20L23 23 25 36 20 36 14 24 4 25 0 30 0 15Z',
  pin: 'M20 37Q2 18 10 9A13 13 0 0 1 31 10Q37 20 20 37 M25 16a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
  star: 'M20 3L25 14 38 15 28 24 31 37 20 30 8 37 11 23 2 15 15 14Z',
}
export function icon(i, fill = 'none') {
  return (
    '<svg aria-hidden="true" viewBox="0 0 40 40" fill="' +
    fill +
    '" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><path d="' +
    paths[i] +
    '"/></svg>'
  )
}
export function stars(n) {
  return (
    '<span class="stars" aria-label="' +
    n +
    ' 星">' +
    [0, 1, 2].map((i) => icon('star', i < n ? '#ffca1f' : 'none')).join('') +
    '</span>'
  )
}
