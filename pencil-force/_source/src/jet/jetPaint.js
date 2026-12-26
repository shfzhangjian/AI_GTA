// Aircraft liveries are drawn on paper once. Regions below are kept in model
// coordinates so that every brass rivet and pencil stroke stays with its panel.
import * as T from 'three'
export const regions = {
  fus: [6, 6, 1380, 340],
  glass: [6, 360, 630, 230],
  duct: [656, 360, 700, 230],
  wing: [6, 610, 810, 1000],
  fin: [840, 610, 650, 500],
  fore: [840, 1130, 490, 460],
  nozzle: [1410, 6, 610, 320],
  aft: [1510, 350, 520, 685],
  missile: [1350, 1130, 680, 200],
}
const palette = [
  'ink',
  'navy',
  'trim',
  'paper',
  'base',
  'metal',
  'tire',
  'orange',
  'red',
  'bright',
  'main',
  'nose',
  'dark',
  'cyan',
  'lamp',
  'shadow',
]
palette.forEach((name, i) => (regions[name] = [6 + (i % 8) * 255, 1638 + Math.floor(i / 8) * 201, 240, 188]))
const liveries = [
  ['#e0ebf0', '#52617c', '#bbcbd6', 'J', '10C'],
  ['#7493b2', '#414e63', '#d3e0e7', 'J', '35'],
  ['#647280', '#39435b', '#abbac1', 'J', '20'],
  ['#c33327', '#565461', '#aeb4bc', 'I', '13'],
  ['#a32d26', '#514955', '#9d9b95', 'P', '40'],
  ['#773443', '#8d3431', '#b9c5c9', 'S', '08'],
  ['#e94334', '#ffc133', '#43404f', 'A', '00'],
]
let tooth
function graphite() {
  if (tooth) return tooth
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d')
  let seed = 12345
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < 7300; i++) {
      const x = rnd() * 672 - 80,
        y = rnd() * 672 - 80,
        d = rnd() * 75 + 8,
        k = [-0.35, -0.6, 0.85][pass] + rnd() * 0.26
      g.lineWidth = 0.45 + rnd() * 1.6
      g.globalAlpha = (0.015 + rnd() * 0.11) * (pass === 2 ? 0.68 : 1)
      g.strokeStyle = rnd() < 0.6 ? '#fffaf4' : '#1b2744'
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x + d, y + d * k)
      g.stroke()
    }
  }
  const image = g.getImageData(0, 0, 512, 512),
    pix = image.data
  for (let i = 0; i < pix.length; i += 4) {
    const amount = rnd() ** 6 * 0.38,
      tone = rnd() > 0.32 ? 255 : 27
    const cur = (pix[i + 3] / 255) * (1 - amount)
    for (let j = 0; j < 3; j++) pix[i + j] = (pix[i + j] * cur + tone * amount) / (cur + amount)
    pix[i + 3] = (cur + amount) * 255
  }
  g.putImageData(image, 0, 0)
  return (tooth = c)
}

export function paint(type) {
  const c = document.createElement('canvas')
  const res = type < 3 ? 1 : 0.5
  c.height = c.width = res * 2048
  const g = c.getContext('2d')
  g.scale(res, res)
  let state = 2138
  const rnd = () => ((state = (state * 16807) % 2147483647) - 1) / 2147483646
  const [main, nose, base, code, no] = liveries[type]
  const ink = '#172943',
    navy = ['#3374b2', '#425f84', '#374358'][type] || '#153e7a',
    trim = '#ffbe16',
    paper = '#fffdf1',
    red = '#d7382b',
    gray = '#627797'
  const colors = [
    ink,
    navy,
    trim,
    paper,
    base,
    '#778899',
    '#222838',
    '#ff7e28',
    red,
    '#ffe876',
    main,
    nose,
    '#101929',
    '#75d9fb',
    '#fffcee',
    '#3f5770',
  ]
  g.fillStyle = base
  g.fillRect(0, 0, 2048, 2048)
  g.lineCap = g.lineJoin = 'round'
  const rect = (col, x, y, w, h) => {
    g.fillStyle = col
    g.fillRect(x, y, w, h)
  }
  function path(points, closed = false) {
    g.beginPath()
    points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
    if (closed) g.closePath()
  }
  function polygon(col, ...points) {
    path(points, true)
    g.fillStyle = col
    g.fill()
  }
  function line(color, width, ...points) {
    g.strokeStyle = color
    g.lineWidth = width
    for (let i = 1; i < points.length; i++) {
      let [x, y] = points[i - 1],
        [a, b] = points[i]
      const n = Math.max(1, Math.ceil(Math.hypot(a - x, b - y) / 19))
      g.beginPath()
      g.moveTo(x, y)
      for (let j = 1; j < n; j++)
        g.lineTo(x + ((a - x) * j) / n + rnd() * 1.15 - 0.57, y + ((b - y) * j) / n + rnd() * 1.15 - 0.57)
      g.lineTo(a, b)
      g.stroke()
    }
  }
  const circle = (col, x, y, r) => {
    g.beginPath()
    g.arc(x, y, r, 0, 2 * Math.PI)
    g.fillStyle = col
    g.fill()
  }
  const lettering = (color, size, label, x, y) => {
    g.fillStyle = color
    g.font = 'italic 900 ' + size + 'px "Arial Black",Arial,sans-serif'
    g.fillText(label, x, y)
  }
  function roundel(x, y, r, stretch = 1) {
    g.save()
    g.translate(x, y)
    g.scale(r / 100, (r / 100) * stretch)
    if (type < 3) {
      rect(trim, -158, -20, 316, 40)
      rect(red, -152, -14, 304, 28)
      for (const [size, col] of [
        [110, trim],
        [90, red],
      ])
        polygon(
          col,
          ...Array.from({ length: 10 }, (_, i) => [
            Math.sin((i * Math.PI) / 5) * (i % 2 ? 0.46 : 1) * size,
            -Math.cos((i * Math.PI) / 5) * (i % 2 ? 0.46 : 1) * size,
          ]),
        )
      g.restore()
      return
    }
    circle(paper, 0, 0, 101)
    circle(type < 3 ? navy : red, 0, 0, 93)
    polygon(paper, [-75, 28], [55, -56], [23, 59], [-5, 22], [27, -28], [-26, 19])
    polygon(type < 3 ? trim : ink, [-14, 26], [17, -10], [-16, 49])
    g.restore()
  }
  function hatch(x, y, w, h, density = 1) {
    g.save()
    g.beginPath()
    g.rect(x, y, w, h)
    g.clip()
    for (let k = 0; k < 2; k++)
      for (let i = 0; i < w + h; i += 3 + rnd() * 6) {
        let a = x + i,
          b = a - h
        g.globalAlpha = (rnd() * 0.16 + 0.04) * density
        line(ink, rnd() * 2.2 + 0.5, [a, y + (k ? h : 0)], [b, y + (k ? 0 : h)])
      }
    g.restore()
  }
  function region(name, col, fn) {
    const [x, y, w, h] = regions[name]
    g.save()
    g.translate(x, y)
    g.beginPath()
    g.rect(-4, -4, w + 8, h + 8)
    g.clip()
    rect(col, -5, -5, w + 10, h + 10)
    if (fn) fn(w, h)
    g.restore()
  }
  palette.forEach((name, i) =>
    region(name, colors[i], (w, h) => {
      if (i === 0 || i === 5 || i === 6 || i === 12 || i === 15) hatch(0, 0, w, h)
    }),
  )
  region('fus', base, (w, h) => {
    rect(main, 164, 0, w, 45)
    polygon(main, [400, 63], [966, 143], [1360, 143], [1380, 73], [1280, 5], [400, 5])
    polygon(navy, [404, 68], [924, 139], [1360, 141], [1380, 151], [896, 150])
    rect(main, 184, 0, 59, h)
    rect(ink, 182, 0, 5, h)
    rect(ink, 242, 0, 2, h)
    rect(nose, -5, -5, 192, h + 10)
    rect(paper, 174, -5, 7, h + 10)
    for (const x of [164, 252, 303, 420, 550, 760, 888, 1085, 1190, 1300]) {
      line(ink, 1.8, [x, -2], [x, 72], [x + 9, 94], [x + 9, 202], [x, 240], [x, h])
      for (let i = 3; i < h; i += 15) circle(ink, x + (i > 86 && i < 237 ? 14 : 5), i, 1.3)
    }
    for (const y of [99, 216, 293])
      line(ink, 1.45, [10, y], [285, y], [329, y + 6], [1102, y + 6], [1125, y], [1380, y])
    hatch(-4, 186, w + 8, 155, 0.71)
    hatch(-4, 231, w + 8, 116, 0.84)
    line(paper, 5, [42, 104], [105, 92], [153, 92])
    line(paper, 2, [15, 99], [92, 80])
    lettering(type === 6 ? paper : ink, 53, no, 275, 197)
    roundel(485, 165, 42)
    polygon(ink, [370, 139], [409, 139], [389, 185])
    polygon(red, [374, 142], [405, 142], [389, 178])
    polygon(paper, [382, 147], [397, 147], [389, 166])
    rect(trim, 328, 125, 30, 9)
    polygon(trim, [358, 119], [371, 129], [358, 138])
    for (let j = 0; j < 7; j++) line(ink, 4, [564 + 8 * j, 163], [557 + 8 * j, 192])
    for (let j = 0; j < 11; j++) line(ink, 3, [1145 + 7 * j, 65], [1140 + 7 * j, 85])
    rect(red, 253, 177, 14, 5)
    rect(red, 253, 185, 14, 5)
    rect(ink, 435, 202, 36, 3)
    rect(ink, 448, 208, 23, 2)
  })
  region('glass', '#24497b', (w, h) => {
    polygon('#398dc4', [-5, 124], [-5, -5], [w + 5, -5], [w, 94], [411, 80], [173, 131])
    polygon('#70c6e8', [0, 96], [45, 0], [w, 0], [558, 61], [260, 46])
    polygon('#a8e5f6', [40, 75], [160, 0], [490, 0], [212, 35])
    polygon(
      '#142541',
      [0, 200],
      [2, 152],
      [200, 140],
      [232, 170],
      [355, 159],
      [372, 85],
      [472, 71],
      [489, 138],
      [630, 155],
      [636, 232],
      [0, 235],
    )
    circle('#172943', 329, 121, 49)
    circle('#788e9d', 326, 118, 40)
    polygon('#0e2547', [275, 111], [328, 112], [326, 138], [283, 139])
    line(paper, 3, [297, 101], [323, 88], [343, 95])
    polygon('#9de4ef', [177, 144], [270, 43], [326, 49], [201, 143])
    polygon(paper, [219, 161], [369, 26], [387, 25], [249, 147])
    line(paper, 5, [37, 112], [68, 82], [154, 54])
    line(paper, 3, [47, 116], [80, 90], [150, 67])
    for (const x of [8, 150, 531, 626]) {
      const dx = x > 300 ? 36 : -27
      line(ink, 19, [x, 0], [x + dx, 100], [x + dx * 1.18, 210])
      line(gray, 7, [x - 5, 0], [x - 5 + dx, 100], [x - 5 + dx * 1.18, 210])
      line(paper, 1.8, [x - 6, 0], [x - 6 + dx, 100], [x - 6 + dx * 1.18, 210])
    }
    rect(ink, 0, 200, w, 30)
    rect(gray, 0, 206, w, 8)
    hatch(0, 152, w, 78)
  })
  region('duct', base, (w, h) => {
    polygon(main, [0, 26], [382, 57], [710, 73], [710, 112], [454, 103], [230, 88], [0, 123])
    line(ink, 3, [0, 124], [230, 89], [454, 104], [710, 113])
    rect(main, 0, 0, 36, h)
    rect(ink, 34, 0, 3, h)
    hatch(0, 123, w, h, 1.2)
    for (const x of [80, 202, 339, 510, 651]) line(ink, 1.6, [x, 0], [x, 107], [x + 10, 119], [x + 10, h])
    for (let i = 0; i < 12; i++) line(ink, 4, [450 + i * 9, 55], [448 + i * 9, 79])
    for (let i = 0; i < 6; i++) line(ink, 5, [127 + i * 12, 88], [112 + i * 12, 122])
    lettering(ink, 19, 'P-FORCE', 249, 80)
    polygon(red, [43, 84], [65, 96], [43, 111])
  })
  region('wing', main, (w, h) => {
    polygon(base, [-5, 200], [w + 5, 674], [w + 5, h + 10], [0, h + 10])
    line(ink, 3, [0, 204], [w, 674])
    rect(navy, 680, -6, 43, h + 15)
    rect(paper, 724, -6, 12, h + 15)
    rect(main, 736, -6, 90, h + 15)
    rect(navy, 785, 0, 35, h + 5)
    polygon(main, [-5, 748], [w + 4, 651], [w + 4, 785], [0, 911])
    for (let x of [260, 527, 670]) {
      line(ink, 2, [x, 0], [x, 512], [x - 24, 535], [x - 24, h])
      for (let i = 0; i < h; i += 18) circle(ink, x + (i > 525 ? -19 : 6), i, 1.35)
    }
    for (const y of [205, 498, 748, 832]) line(ink, 2, [0, y], [w, y - 97])
    line(ink, 4, [138, 744], [638, 683], [681, 697], [790, 677])
    hatch(0, 728, 240, 144, 0.6)
    roundel(464, type === 0 || type === 5 ? 607 : 549, 86, 0.73)
    for (let i = 0; i < 3; i++) line(red, 4, [213 + i * 14, 457], [213 + i * 14, 563])
    for (let i = 0; i < 8; i++) line(ink, 4, [145 + i * 10, 338 + i * 4], [145 + i * 10, 378 + i * 4])
    for (let i = 0; i < 4; i++) line(ink, 3, [303 + i * 16, 652], [303 + i * 16, 675])
  })
  region('fin', main, (w, h) => {
    polygon(navy, [0, 0], [299, 0], [67, h], [0, h])
    polygon(navy, [0, 500], [w, 329], [w, 409], [0, 548])
    line(paper, 12, [0, 466], [w, 292])
    line(ink, 2, [0, 449], [w, 275])
    rect(navy, 0, 0, w, 52)
    rect(paper, 0, 52, w, 10)
    line(ink, 3, [544, 0], [567, 383], [607, 439], [608, h])
    for (let i = 0; i < 26; i++) circle(ink, 537 + i, 73 + i * 12, 2)
    hatch(0, 416, w, 90, 0.9)
    roundel(406, 178, 104)
    lettering(type === 1 || type === 6 ? paper : ink, 82, code + '-' + no, 220, 357)
  })
  for (const name of ['fore', 'aft'])
    region(name, base, (w, h) => {
      polygon(main, [0, -5], [w + 4, -5], [w + 4, h * 0.82], [0, h * 0.28])
      rect(navy, w - 84, -5, 35, h + 10)
      rect(main, w - 35, -5, 45, h + 10)
      line(ink, 3, [0, h * 0.28], [w, h * 0.82])
      line(ink, 3, [0, h * 0.68], [w, h * 0.74])
      line(ink, 2, [w * 0.49, 0], [w * 0.49, h])
    })
  region('nozzle', '#4d6074', (w, h) => {
    for (let i = 0; i < 11; i++) {
      const y = (i * h) / 11
      rect('#26334b', 0, y, w, 5)
      rect('#99aec3', 0, y + 6, w, 4)
      polygon('#8392a0', [115, y + 4], [374, y + 10], [347, y + 24], [115, y + 24])
    }
    hatch(400, 0, 203, h)
    for (let x of [25, 103, 391, 562]) rect(ink, x, 0, 10, h)
  })
  region('missile', paper, (w, h) => {
    rect(ink, 0, 0, 88, h)
    rect(main, 126, 0, 28, h)
    rect(navy, 462, 0, 23, h)
    rect(red, 578, 0, 15, h)
    for (let i = 0; i < 4; i++) rect(gray, 184, 72 + i * 16, 97, 5)
    hatch(0, 131, w, 69)
  })
  g.fillStyle = g.createPattern(graphite(), 'repeat')
  g.fillRect(0, 0, 2048, 2048)
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
