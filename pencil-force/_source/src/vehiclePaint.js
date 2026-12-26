// Painted UV sheets. A skin is generated once per type and deployment color;
// both sides use the same lettering, with the low-detail copies sharing the sheet.
import { rand, sheet, paint, tooth, cross, poly } from './paper.js'
const ink = '#192d43',
  ice = '#fff9df',
  black = '#101f35',
  yellow = '#ffc220',
  blue = '#124887',
  red = '#cb3929'
const skins = {
  heli: [
    ['#85924d', '#54683e', '#bfca69', '#ffc321', '#274569', '07'],
    ['#ddb46b', '#ab7142', '#f4d49d', '#ca3426', '#193655', '19'],
    ['#668fba', '#355384', '#bcd8e6', '#f69a23', '#143655', '31'],
  ],
  tank: [
    ['#e5b361', '#a97442', '#ffe19f', '#1960a6', '#ffe395', '04'],
    ['#819455', '#455d3d', '#c2ca78', '#ffbf15', '#31415e', '12'],
    ['#dae1ee', '#7191af', '#f9f5de', '#d63222', '#475c7a', '26'],
  ],
}
const rival = ['#a06160', '#743e4a', '#d49989', '#c92827', '#292f44', '13']
export const region = {
  skin: [8, 8, 1008, 412],
  unit: [1032, 8, 1008, 412],
  pilot: [8, 436, 496, 414],
  glass: [520, 436, 496, 414],
  vent: [1032, 436, 496, 414],
  badge: [1544, 436, 496, 414],
  wheel: [8, 866, 496, 496],
  shield: [520, 866, 496, 496],
  fan: [1032, 866, 496, 496],
  wing: [1544, 866, 496, 496],
  blade: [8, 1378, 1008, 190],
  rocket: [1032, 1378, 1008, 190],
}
const solids = [
  'base',
  'shadow',
  'light',
  'accent',
  'contrast',
  'steel',
  'ink',
  'rubber',
  'paper',
  'black',
  'lens',
  'red',
  'lamp',
  'navy',
  'gold',
  'track',
]
solids.forEach((name, i) => (region[name] = [8 + (i % 8) * 256, 1584 + Math.floor(i / 8) * 232, 240, 214]))
let textureTooth
function pigment() {
  if (!textureTooth) {
    const g = sheet(512)
    g.fillStyle = '#8d92a0'
    g.fillRect(0, 0, 512, 512)
    cross(g, -0.56, 6200, 121, 1.45, 19, [ice, '#fffaf7', '#091427', '#233655'], 1.06)
    cross(g, 0.72, 1390, 78, 1.25, 8, [ice, ink], 0.71)
    tooth(g, 1.05)
    textureTooth = g.canvas
  }
  return textureTooth
}
export function paintVehicle(kind, index, rivalMode = false) {
  const r = rand(33291),
    g = sheet(2048)
  const [base, shadow, light, accent, contrast, num] = rivalMode ? rival : skins[kind][index]
  const colors = [
    base,
    shadow,
    light,
    accent,
    contrast,
    '#8499b1',
    ink,
    '#242d3c',
    ice,
    black,
    '#52ced9',
    red,
    '#ffffc1',
    blue,
    yellow,
    '#485267',
  ]
  g.lineCap = 'round'
  g.lineJoin = 'round'
  g.fillStyle = shadow
  g.fillRect(0, 0, 2048, 2048)
  const fill = (c, x, y, w, h) => {
    g.fillStyle = c
    g.fillRect(x, y, w, h)
  }
  const polygon = (c, ...points) => poly(g, points, c)
  function line(c, size, ...points) {
    poly(g, points, null, c, size)
  }
  function round(c, x, y, rad, ring = null, weight = 4) {
    g.beginPath()
    g.arc(x, y, rad, 0, Math.PI * 2)
    g.fillStyle = c
    g.fill()
    if (ring) {
      g.lineWidth = weight
      g.strokeStyle = ring
      g.stroke()
    }
  }
  const screw = (x, y, z = 4) => {
    round(ink, x, y, z)
    round(ice, x - z * 0.29, y - z * 0.38, z * 0.5)
  }
  const bolts = (x, y, a, b, n = 14, z = 3.1) => {
    for (let j = 0; j <= n; j++) screw(x + ((a - x) * j) / n, y + ((b - y) * j) / n, z)
  }
  const label = (text, x, y, h, c = ice, font = 'Arial Black') => {
    g.fillStyle = c
    g.font = 'italic 900 ' + h + 'px "' + font + '", sans-serif'
    g.textAlign = 'center'
    g.fillText(text, x, y)
  }
  function seam(x, y, w, h) {
    g.strokeStyle = light
    g.lineWidth = 3
    g.strokeRect(x + 2, y + 2, w, h)
    g.strokeStyle = ink
    g.lineWidth = 2
    g.strokeRect(x, y, w, h)
    for (const a of [x + 9, x + w - 9]) for (const b of [y + 9, y + h - 9]) screw(a, b)
  }
  function band(x, width, slant = 0) {
    for (const [a, b, col] of [
      [0, 1, accent],
      [0.19, 0.42, contrast],
      [0.47, 0.5, ice],
    ]) {
      polygon(col, x + a * width, 0, x + b * width, 0, x + b * width + slant, 512, x + a * width + slant, 512)
    }
  }
  function hatch(x, y, w, h) {
    g.save()
    g.beginPath()
    g.rect(x, y, w, h)
    g.clip()
    for (let i = -h; i < w; i += 2 + r() * 5) {
      g.globalAlpha = r() * 0.32 + 0.05
      line(ink, 0.75 + r() * 2, x + i, y + h, x + i + h, y)
      if (r() > 0.4) line(ink, 1, x + i, y, x + i + h, y + h)
    }
    g.restore()
  }
  function mark(x, y, size) {
    g.save()
    g.translate(x, y)
    g.scale(size / 100, size / 100)
    round(ice, 0, 0, 99, ink, 4)
    round(rivalMode ? red : blue, 0, 0, 88)
    if (kind === 'tank') {
      polygon(ice, -75, -18, -24, -18, 0, -75, 24, -18, 75, -18, 35, 18, 47, 68, 0, 40, -47, 68, -35, 18)
      polygon(yellow, -26, 5, -8, 4, 0, -15, 7, 4, 24, 5, 9, 15, 13, 31, 0, 22, -13, 31, -10, 15)
    } else {
      polygon(ice, -74, 28, 62, -55, 28, 55, -8, 21, 34, -22, -26, 17)
      polygon(yellow, -13, 27, 22, -10, -16, 48)
    }
    g.restore()
  }
  function tile(name, c, draw) {
    const [x, y, w, h] = region[name]
    g.save()
    g.translate(x, y)
    g.beginPath()
    g.rect(-5, -5, w + 10, h + 10)
    g.clip()
    fill(c, -6, -6, w + 12, h + 12)
    draw?.(w, h)
    g.restore()
  }
  solids.forEach((n, i) =>
    tile(n, colors[i], (w, h) => {
      if ([1, 5, 6, 7, 9, 15].includes(i)) hatch(0, 0, w, h)
    }),
  )
  tile('skin', base, (w, h) => {
    polygon(shadow, -10, 321, 296, 380, 506, 324, 830, 354, w, 275, w, h + 10, -10, h + 10)
    polygon(light, -10, 0, 327, 18, 482, 56, 793, 3, 1040, 8, 1030, -10, -10, -10)
    for (let x of [16, 242, 458, 858, 990]) {
      line(ink, 2, x, 0, x + 3, 412)
      bolts(x + 12, 14, x + 16, 400, 12)
    }
    seam(54, 56, 148, 148)
    seam(271, 68, 155, 239)
    band(747, 84, -46)
    mark(594, 178, 81)
    label(num, 344, 232, 95)
    bolts(24, 394, 991, 394, 35)
    bolts(21, 17, 986, 17, 35)
    hatch(0, 353, w, h - 353)
    for (let i = 0; i < 5; i++) {
      fill(black, 896, 186 + i * 21, 77, 10)
      fill(light, 896, 196 + i * 21, 77, 2)
    }
    polygon(red, 98, 102, 157, 102, 129, 151)
    polygon(ice, 109, 111, 145, 111, 128, 141)
  })
  tile('unit', base, (w, h) => {
    polygon(light, 0, 0, w, 0, w, 39, 227, 77, 12, 45)
    polygon(shadow, 0, 349, 300, 319, w, 332, w, h, 0, h)
    band(738, 141, -65)
    seam(22, 34, 935, 344)
    bolts(33, 46, 942, 46, 32)
    bolts(31, 364, 942, 364, 35)
    line(ink, 2, 380, 0, 380, 410)
    line(ink, 2, 895, 0, 895, 410)
    const cx = kind === 'tank' ? 239 : 201,
      size = kind === 'tank' ? 209 : 247
    label(num, cx + 5, 299, size, ink)
    label(num, cx, 291, size, ice)
    label(kind === 'tank' ? 'M4' : 'AH-64', 533, 195, 97, ink)
    label('P E N C I L', 530, 266, 41, ice)
    hatch(0, 336, w, 76)
  })
  for (const pilot of [false, true])
    tile(pilot ? 'pilot' : 'glass', blue, (w, h) => {
      const gr = g.createLinearGradient(w * 0.26, 0, w * 0.46, h)
      ;['#235183', '#468ebb', '#80b1cd', '#1a3962', '#13233d'].forEach((c, i) => gr.addColorStop(i * 0.25, c))
      fill(gr, -4, -4, w + 8, h + 8)
      if (pilot) {
        polygon(black, 252, 410, 305, 90, 395, 56, 428, 110, 455, 410)
        polygon(ink, 121, 410, 144, 303, 182, 246, 262, 252, 319, 312, 347, 420)
        round(ink, 226, 180, 87)
        polygon('#7696ad', 142, 180, 172, 109, 225, 89, 275, 103, 309, 153, 306, 213, 243, 242, 176, 213)
        polygon('#b4cddd', 154, 149, 175, 109, 230, 92, 269, 105, 274, 121, 185, 150)
        polygon(black, 139, 157, 230, 145, 203, 218, 153, 218, 134, 187)
        polygon('#5bb6e5', 159, 166, 208, 160, 162, 185)
        round(ink, 253, 194, 34)
        round('#6c8faf', 253, 194, 23)
        line(black, 13, 254, 198, 221, 245, 155, 230)
        line('#537594', 19, 258, 268, 217, 389)
        line('#76a4c7', 6, 218, 320, 188, 355)
        polygon(black, 0, 415, 0, 292, 86, 306, 114, 410)
      }
      hatch(0, 298, w, 120)
      polygon('#ecffff67', 14, -8, 103, -8, -32, 298, -10, 78)
      polygon('#d4fbff92', 340, 0, 394, -6, 163, 420, 103, 417)
      polygon('#ffffff92', 415, 0, 428, 0, 204, 414, 184, 416)
      line(ice, 5, 16, 35, 332, 14)
      line('#95ecff', 4, 34, 49, 149, 42)
      seam(3, 3, w - 7, h - 7)
    })
  tile('vent', shadow, (w, h) => {
    seam(6, 6, w - 12, h - 12)
    fill(black, 26, 21, w - 52, h - 42)
    for (let i = 0; i < 13; i++) {
      let x = 34 + i * 34
      polygon(base, x, 32, x + 18, 32, x + 9, 380, x - 7, 380)
      line(light, 3, x + 18, 34, x + 10, 372)
    }
    line(ink, 10, 20, 184, w - 25, 184)
    line(light, 2, 20, 181, w - 25, 181)
  })
  tile('badge', base, (w, h) => {
    band(331, 97, 17)
    mark(180, 152, 100)
    label(num, 176, 350, 136, ink)
    line(ink, 3, 465, 20, 465, 414)
    bolts(450, 41, 452, 392)
    hatch(0, 370, w, h - 370)
  })
  tile('wheel', shadow, (w, h) => {
    round(base, 248, 248, 233, ink, 12)
    round(shadow, 248, 248, 189, light, 14)
    for (let i = 0; i < 10; i++) {
      g.save()
      g.translate(248, 248)
      g.rotate(Math.PI * i * 0.2)
      round(ink, 0, -154, 29)
      round(black, 0, -158, 24)
      polygon(base, 0, -82, 31, -103, 57, -188, 44, -110, 32, -65)
      g.restore()
    }
    round(base, 248, 248, 111, ink, 6)
    for (let i = 0; i < 8; i++) {
      let t = (i * Math.PI) / 4
      screw(248 + 86 * Math.cos(t), 248 + 86 * Math.sin(t), 12)
    }
    round(light, 248, 248, 56, ink, 4)
    round(shadow, 248, 248, 34)
  })
  tile('shield', base, (w, h) => {
    polygon(light, 0, 0, w, 0, w - 33, 28, 28, 36, 0, h)
    polygon(shadow, w - 20, 0, w, 0, w, h, 0, h, 42, h - 42, w - 35, h - 41)
    hatch(0, h - 41, w, 42)
    seam(29, 36, w - 58, h - 75)
    for (const x of [65, 431]) for (const y of [78, 413]) screw(x, y, 16)
    for (let i = 0; i < 4; i++) line(ink, 3, 114, 352 + i * 11, 207, 352 + i * 11)
    line(ink, 6, 362, 343, 380, 370, 342, 370, 362, 343)
  })
  tile('fan', black, () => {
    for (let i = 0; i < 16; i++) {
      g.save()
      g.translate(248, 248)
      g.rotate((Math.PI / 8) * i)
      polygon('#415568', -20, 36, 44, 200, 82, 225, 9, 75)
      line('#718498', 5, 68, 208, 15, 80)
      g.restore()
    }
    round(ink, 248, 248, 64, '#92a3ad')
    round('#8097a8', 248, 248, 42)
  })
  tile('wing', base, (w, h) => {
    fill(shadow, 0, h - 114, w, 114)
    hatch(0, h - 102, w, 102)
    seam(3, 3, w - 7, h - 7)
    band(367, 93)
    bolts(6, 21, w - 9, 21, 19)
    line(ink, 4, 0, 382, w, 382)
    mark(201, 196, 107)
  })
  tile('blade', '#394a5a', (w, h) => {
    fill('#8796a2', 0, 0, w, 37)
    fill(black, 0, h - 30, w, 30)
    fill(yellow, w - 92, -4, 99, h + 10)
    fill(ink, w - 82, 0, 16, h)
    fill(ice, w - 142, 0, 16, h)
    fill(base, 0, 0, 190, h)
    line(ice, 2, 0, 12, w, 12)
    for (let x = 82; x < 920; x += 140) line(black, 1, x, 0, x, h)
  })
  tile('rocket', '#d4d6c8', (w, h) => {
    fill('#919fa4', 0, 121, w, 69)
    fill(ink, 39, 0, 18, h)
    fill(yellow, 60, 0, 27, h)
    fill(red, 687, 0, 22, h)
    fill(black, 745, 0, 17, h)
    label('F-4', 435, 126, 72, ink)
  })
  g.globalCompositeOperation = 'overlay'
  g.globalAlpha = 0.95
  g.fillStyle = g.createPattern(pigment(), 'repeat')
  g.fillRect(0, 0, 2048, 2048)
  return paint(g)
}
