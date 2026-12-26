// Hand-inked mission stamps. Warm and cool pencils sit on their own layers
// so the vehicle's silhouette stays legible even at the smallest menu size.
import { kind, active } from './config.js'
import { sheet, rand, poly, cross, tooth, line } from './paper.js'

const palette = [
  ['#116fcb', '#4fbeec', '#ffe99d', '#516e94', '#4c9c4a', '#a6c642'],
  ['#603891', '#ed5259', '#ffcf52', '#742e5a', '#2e4267', '#df635a'],
  ['#006aa7', '#81d8f2', '#ffefd1', '#cc4034', '#9c272b', '#e47e33'],
  ['#134587', '#628fbe', '#b2d8f2', '#31609a', '#283c6e', '#e4f7ff'],
  ['#8658c1', '#ff8986', '#ffe993', '#bd3658', '#743669', '#cb5852'],
  ['#231a53', '#493b8d', '#8e83d7', '#413d72', '#303457', '#667884'],
  ['#6b67c9', '#ffa5a4', '#ffea95', '#7e76ab', '#42548a', '#ffe8db'],
]
const cream = '#fff9dc',
  ink = '#172541'

export function thumbnail(index) {
  const g = sheet(360, 198),
    r = rand(151 + index * 809)
  const [zenith, middle, horizon, far, shadow, ground] = palette[index]
  const loop = Math.PI * 2
  function oval(x, y, a, b, fill, stroke, w = 2) {
    g.fillStyle = fill
    g.beginPath()
    g.ellipse(x, y, a, b, 0, 0, loop)
    g.fill()
    if (stroke) {
      g.strokeStyle = stroke
      g.lineWidth = w
      g.stroke()
    }
  }
  const shape = (fill, points, w = 3) => poly(g, points, fill, ink, w)
  const pen = (color, w, ...coords) => poly(g, coords, null, color, w)
  const wash = g.createLinearGradient(0, 0, 0, 158)
  wash.addColorStop(0, zenith)
  wash.addColorStop(0.58, middle)
  wash.addColorStop(1, horizon)
  g.fillStyle = wash
  g.fillRect(0, 0, 360, 198)
  const dawn = [1, 4, 6].includes(index),
    storm = [3, 5].includes(index)
  if (dawn) {
    const x = [0, 84, 0, 0, 268, 0, 133][index],
      y = [0, 79, 0, 0, 69, 0, 98][index]
    oval(x, y, 52, 52, '#ffd05677')
    oval(x, y, 37, 37, '#ffec74')
    oval(x, y, 30, 30, '#fffae2')
    for (let i = 0; i < 13; i++)
      line(g, '#ffef96', x - 97 + r() * 40, y + 7 + i * 4, x + r() * 98, y + 5 + i * 4, 2, 0.65)
  }
  for (let i = 0; i < (storm ? 12 : 5); i++) {
    const x = (r() - 0.17) * 385,
      y = r() * (storm ? 84 : 75)
    const b = storm ? '#282659' : cream
    g.globalAlpha = storm ? 0.53 : 0.83
    for (let j = 0; j < 5; j++) {
      const rad = (0.3 + r()) * (storm ? 28 : 16)
      oval(x + j * 22, y - rad * 0.54, rad + 11, rad, b)
    }
    line(g, b, x - 58, y + 9, x + 149, y + 3, 4, 0.82)
    line(g, b, x - 22, y + 15, x + 119, y + 9, 2, 0.76)
  }
  if (index === 5) {
    const bolt = [269, 0, 221, 58, 254, 51, 196, 134, 233, 66, 203, 73, 246, 0]
    poly(g, bolt, cream, '#dff6ff', 2)
    pen('#ffffff', 2, 221, 57, 201, 48, 188, 59, 147, 30)
    pen('#ffffff', 2, 240, 69, 258, 66, 270, 81)
    for (let i = 0; i < 122; i++) {
      const x = r() * 387,
        y = r() * 166
      line(g, '#c9deff', x, y, x - 11, y + 20, 2, 0.5)
    }
  }
  function ridge(base, relief, color, n) {
    const p = [-4, 202]
    for (let j = 0; j <= n; j++) p.push((j * 365) / n, base - relief * (0.13 + r() * 0.82))
    p.push(365, 206)
    poly(g, p, color)
  }
  if (index === 2 || index === 4) {
    ridge(150, 73, far, 14)
    const buttress = (x, y, w, h) => {
      const x1 = x + w
      poly(g, [x - 15, y + h, x, y + 8, x + w * 0.27, y, x1, y + 6, x1 + 5, y + h], ground, shadow, 2)
      poly(g, [x - 16, y + h, x, y + 7, x + w * 0.27, y, x + w * 0.31, y + 31, x + w * 0.45, y + h], shadow)
      for (let j = 0; j < 8; j++)
        line(g, j % 2 ? horizon : shadow, x - 1, y + 8 + j * 11, x1, y + 6 + j * 11, 2, 0.48)
    }
    buttress(-8, 52, 62, 137)
    buttress(64, 79, 32, 111)
    buttress(285, index === 2 ? 33 : 104, 52, 155)
    buttress(326, 83, 55, 117)
    poly(g, [0, 148, 360, 135, 360, 207, 0, 207], ground)
    poly(g, [202, 143, 139, 160, 279, 197, 177, 201, 127, 163, 160, 150], index === 2 ? '#76e3e1' : '#ffc394')
    poly(g, [0, 168, 77, 178, 90, 203, 0, 203], shadow)
  } else if (index === 3 || index === 6) {
    for (let j = 0; j < 6; j++) {
      const x = [32, 157, 262, 95, 311, 211][j],
        y = [80, 48, 39, 83, 69, 89][j] + r() * 15
      const ice = index === 6 ? '#fff3dc' : '#f0fbff'
      poly(g, [x - 94, 177, x - 46, y + 48, x - 31, y + 42, x, y, x + 45, y + 43, x + 96, 182], far)
      poly(
        g,
        [x - 94, 177, x - 42, y + 45, x - 29, y + 40, x, y, x - 8, y + 39, x + 12, y + 80, x - 26, y + 48],
        ice,
      )
      poly(g, [x, y, x + 26, y + 33, x + 40, y + 41, x + 72, y + 97, x + 28, y + 61, x + 14, y + 49], shadow)
      pen(ice, 3, x - 27, y + 41, x - 36, y + 64, x - 61, y + 98)
    }
    ridge(192, 43, ground, 12)
    for (let i = 0; i < 32; i++) {
      const x = r() * 370,
        y = 147 + r() * 61,
        h = r() * 42 + 15
      poly(g, [x - h * 0.21, y + h, x, y, x + h * 0.22, y + h], shadow)
    }
  } else {
    ridge(159, 55, far, 19)
    ridge(171, 39, shadow, 15)
    poly(g, [0, 157, 360, 150, 360, 205, 0, 205], ground)
    for (let i = 0; i < 48; i++) {
      const x = r() * 360,
        y = 156 + r() * 47
      line(g, i % 3 ? horizon : shadow, x, y, x + r() * 66, y - r() * 7, 1 + r() * 4, 0.63)
    }
    if (index === 0) {
      poly(g, [12, 202, 140, 145, 155, 145, 122, 202], '#e5c281')
      line(g, ink, 286, 61, 286, 158, 4)
      poly(g, [286, 61, 344, 72, 333, 87, 286, 79], '#f13427', ink, 2)
      line(g, cream, 303, 64, 302, 81, 8)
      poly(g, [208, 147, 208, 131, 247, 115, 288, 131, 288, 150], '#508cbc', ink, 2)
      poly(g, [222, 150, 222, 134, 251, 134, 251, 150], ink)
      line(g, cream, 205, 130, 247, 114, 4)
    }
  }
  cross(g, -0.53, 1307, 61, 1.18, 599 + index)
  cross(g, 0.36, 420, 39, 0.92, 300 + index)
  function flash(x, y, s) {
    g.save()
    g.translate(x, y)
    g.scale(s, s)
    poly(g, [0, 0, -37, -20, -19, -3, -52, 4, -21, 7, -31, 24], '#ff8030', '#a8381c', 2)
    poly(g, [0, 0, -24, -9, -8, 0, -29, 5, -15, 8, -22, 13], cream)
    g.restore()
  }
  function star(x, y, s) {
    const points = []
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI * 0.5 + i * Math.PI * 0.2,
        mag = i % 2 ? s * 0.45 : s
      points.push(x + Math.cos(a) * mag, y + Math.sin(a) * mag)
    }
    poly(g, points, cream)
  }
  const shooting = index !== 0 && index !== 6
  g.save()
  if (kind === 'heli') {
    g.translate(182, 107)
    g.rotate([-0.078, -0.16, 0.081, 0.054, -0.122, -0.21, 0.056][index])
    g.scale(0.89, 0.89)
    const skin = storm ? '#a5bd78' : '#778749'
    // Four blades, a stepped tandem canopy, high tail and wing pylons.
    line(g, ink, 120, -36, 143, -5, 5)
    line(g, ink, 115, -12, 152, -31, 5)
    shape(skin, [4, -5, 119, -22, 133, -51, 147, -52, 147, -19, 126, -4, 7, 21])
    line(g, ink, -16, -44, -16, -14, 8)
    shape(ink, [-149, -48, -13, -49, 119, -44, 108, -41, -18, -44, -152, -43], 1)
    line(g, '#efc95d', -145, -46, -128, -46, 3)
    shape(
      skin,
      [
        -124, 10, -108, -7, -71, -17, -56, -33, -24, -34, -15, -25, 30, -25, 51, -10, 13, 24, -45, 35, -107,
        29, -128, 21,
      ],
    )
    shape('#457994', [-107, -4, -76, -16, -58, 4, -93, 11])
    shape('#3b6987', [-69, -17, -54, -30, -33, -30, -24, -9, -49, 1])
    line(g, '#e2fdff', -99, -3, -77, -11, 5)
    line(g, '#d5f0ff', -62, -17, -47, -26, 4)
    shape('#505e3f', [-124, 16, -64, 19, -14, 9, 47, -9, 20, 21, -53, 35, -104, 27])
    shape('#9a9d62', [-15, -20, 36, -25, 48, -10, 19, 5, -16, -2])
    oval(32, -13, 9, 7, ink)
    pen(ink, 6, -74, 22, -78, 43)
    oval(-78, 44, 9, 8, ink)
    oval(-78, 44, 4, 4, '#a7b4b5')
    line(g, ink, 101, -1, 102, 18, 4)
    oval(103, 19, 5, 5, ink)
    shape('#35442c', [-27, 9, 10, 4, 33, 25, -15, 29])
    shape('#718354', [-68, 21, -28, 17, -20, 33, -55, 43])
    oval(-59, 32, 13, 11, ink)
    oval(-62, 30, 6, 4, '#959880')
    star(-4, -9, 11)
    pen(ink, 6, -127, 23, -136, 35, -155, 35)
    if (shooting) flash(-151, 35, 0.7)
  } else if (kind === 'tank') {
    g.translate(197, 127)
    g.rotate([-0.04, 0.09, -0.109, 0.04, 0.14, -0.12, -0.078][index])
    g.scale(0.89, 0.89)
    const skin = index === 3 ? '#bdcee0' : '#859956'
    oval(4, 57, 118, 11, '#27334a7a')
    shape(ink, [-106, 9, 102, -3, 102, 20, 81, 52, -70, 62, -104, 38])
    for (let j = 0; j < 6; j++) {
      const x = -73 + j * 30,
        y = 38 - j * 1.8
      oval(x, y, 15, 16, '#8d9869', ink, 3)
      oval(x, y, 7, 8, '#333d36')
    }
    shape(skin, [-119, 2, -83, -27, 82, -41, 115, -11, 108, 12, -79, 23])
    shape('#384a35', [-89, 1, 113, -12, 108, 12, -78, 23])
    shape('#c8c280', [-119, 2, -89, 1, -78, 23, -112, 20])
    shape(skin, [-61, -21, -48, -65, -10, -77, 38, -72, 56, -38, 37, -22])
    shape('#516435', [23, -68, 38, -72, 56, -38, 37, -22, 21, -24])
    line(g, ink, 21, -69, 25, -111, 3)
    shape('#7d9153', [-67, -58, -163, -73, -169, -59, -66, -42])
    shape('#536c40', [-35, -77, -30, -85, 7, -85, 12, -74])
    shape('#586b43', [-71, -60, -46, -62, -37, -35, -64, -32])
    line(g, '#d7cf85', -162, -67, -73, -54, 4)
    oval(-165, -66, 5, 9, ink)
    line(g, '#e2db9b', -92, -7, 71, -19, 4)
    star(-7, -49, 20)
    if (shooting) flash(-164, -66, 0.69)
  } else {
    g.translate(178, 93)
    g.rotate([0.27, -0.14, 0.35, -0.28, 0.22, -0.21, 0.26][index])
    g.scale(1.09, 1.09)
    for (let i = 0; i < 3; i++) line(g, cream, 76, 3 + i * 9, 257, 8 + i * 7, 3 + i, 0.87)
    const outer = ['#647280', '#7493b2', '#b8ccdc'][active - 2] || '#8198ae'
    const inner = ['#abbac1', '#d3e0e7', '#e0ebf0'][active - 2] || '#ccd7e0'
    shape(outer, [-13, -14, 45, -63, 70, -61, 42, -8])
    if (active !== 4) shape(outer, [34, -9, 63, -56, 87, -56, 74, -6])
    shape(outer, [52, -9, 99, -62, 122, -60, 107, 0])
    shape(inner, [-132, 9, -66, -9, -33, -18, 76, -10, 112, 2, 101, 16, -48, 24, -114, 21])
    shape('#2579a2', [-76, -7, -53, -27, -28, -29, -9, -15])
    line(g, '#fffede', -64, -11, -44, -23, 6)
    shape('#254b88', [-132, 9, -97, 1, -106, 22, -126, 18])
    shape(inner, [-29, 9, 15, 5, 73, 65, 40, 69])
    shape('#e44b30', [35, 56, 67, 57, 73, 65, 40, 69])
    if (active !== 3) shape(outer, [-65, 13, -31, 15, -19, 37, -37, 37])
    shape('#304161', [86, 0, 111, 1, 105, 17, 88, 18])
    oval(93, -33, 11, 10, '#bf2924')
    star(93, -33, 7)
    if (shooting) flash(-127, 15, 0.6)
  }
  g.restore()
  cross(g, -0.5, 470, 40, 0.95, index + 71)
  tooth(g, 1.52)
  return g.canvas
}
