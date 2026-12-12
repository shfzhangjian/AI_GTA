// Miniatures for the pack and field guide. Each is drawn on a transparent 96-unit square.
const edge = '#281e25',
  blue = '#123047',
  shell = '#502952'
const path = (fill, d, stroke = 'none', width = 3) =>
  `<path fill="${fill}" d="${d}" stroke="${stroke}" stroke-width="${width}"/>`
const pen = (stroke, d, width = 2) => path('none', d, stroke, width)
const oval = (fill, cx, cy, rx, ry = rx, stroke = 'none', width = 3) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
const group = (t, b) => `<g transform="${t}">${b}</g>`
const grad = (id, ...colors) =>
  `<linearGradient id="ICONREF${id}" x2="0" y2="1">${colors.map((v, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${v}"/>`).join('')}</linearGradient>`
const g = (id) => 'url(#ICONREF' + id + ')'
const star = (x, y, r) =>
  group(`translate(${x} ${y}) scale(${r / 10})`, path('#fffbed', 'M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10'))
const log = (x, y, a, k) =>
  group(
    `translate(${x} ${y}) rotate(${a}) scale(${k})`,
    path(g('bark'), 'M0-15L53-15Q65-14 65 0Q65 15 53 15H0Z', edge, 3.7) +
      path('#844128', 'M11 4L36 3L30 7L61 4L52 14H5Z') +
      pen('#74371f', 'M17-1L29-3L41-1M36 8L49 7M40-9H53', 2.4) +
      pen('#ffce75', 'M6-12L24-12M26-12L49-12M12-5L22-6', 2.6) +
      oval('#ffdf96', 0, 0, 13, 15, '#452322', 3.5) +
      oval('#e59148', 0, 0, 9, 11) +
      oval('#ffc56c', 0, 0, 7, 9) +
      pen('#b66830', 'M0-1L-1 2L2 3Q6 1 3-4Q1-7-4-5M-10 8L-5 5', 2) +
      pen('#fff6b8', 'M-10-6Q-8-12-1-12', 2.6),
  )
function Wood() {
  return (
    '<defs>' +
    grad('bark', '#f09a46', '#cf6a30', '#823d23') +
    '</defs>' +
    log(21, 50, -33, 1.03) +
    log(39, 71, -27, 0.99) +
    group(
      'translate(60 53) rotate(-5)',
      path('#b96332', 'M-7 6L-10-10L2-12L7 0L1 4Z') +
        pen('#693021', 'M-7 3L-10-11M3-12L7 0', 2.4) +
        oval('#ffde94', -4, -12, 6.5, 3.7, '#6e321f', 2.4),
    )
  )
}
function Stone() {
  return (
    path('#667789', 'M7 52L15 31L34 17L59 19L77 39L76 62L57 72L26 71L9 65Z', blue, 4) +
    path('#edf2df', 'M9 51L16 32L34 19L58 20L46 34L25 38Z') +
    path('#bfced1', 'M9 52L24 37L47 33L39 56L17 63Z') +
    path('#99b1bc', 'M46 33L58 20L75 39L64 50L39 56Z') +
    path('#7f919e', 'M9 52L17 63L39 56L49 70L26 70L10 64Z') +
    path('#4e6176', 'M39 56L64 50L75 39L74 60L53 70L49 70Z') +
    pen('#fffce7', 'M17 32L34 19L55 20M22 39L32 37', 2.7) +
    pen('#78899a', 'M44 35L41 41L33 44M42 41L41 47', 2.1) +
    path('#5b6a80', 'M45 71L51 58L63 48L81 51L90 66L84 77L63 83L47 79Z', blue, 3.7) +
    path('#e7eedf', 'M51 60L63 50L79 52L70 60L57 65Z') +
    path('#99b0be', 'M47 71L52 60L58 65L70 60L66 74L51 77Z') +
    path('#7a8f9f', 'M70 60L79 52L88 66L66 74Z') +
    pen('#fffcd8', 'M57 55L63 50L72 51', 2.4) +
    path('#8498a4', 'M15 76L21 68L34 66L42 78L31 83L17 81Z', blue, 3.3) +
    path('#d4dedb', 'M18 75L23 69L33 68L27 76Z')
  )
}
function Coconut() {
  return (
    '<defs>' +
    grad('skin', '#e69249', '#a14f28', '#613127') +
    grad('milk', '#ffc888', '#fff2cd', '#fffcf1') +
    '</defs>' +
    path(g('skin'), 'M9 43Q8 22 23 16Q37 8 50 18Q66 28 61 48Q55 69 31 69Q10 65 9 43Z', edge, 4) +
    pen('#6e351f', 'M17 35Q13 44 19 52M24 26Q18 41 25 48M37 24Q34 32 35 42M50 32L51 41', 2.5) +
    pen('#ffbc6a', 'M12 38Q13 24 25 19M28 33L28 40M41 23L41 28', 2.4) +
    oval('#5a3024', 28, 25, 3.5, 3) +
    oval('#5a3024', 39, 20, 3.2, 2.7) +
    oval('#5a3024', 43, 30, 3, 3.4) +
    group(
      'rotate(-21 57 56)',
      path(g('skin'), 'M21 49L25 68Q30 85 57 86Q82 84 87 68L91 49Z', edge, 4) +
        path('#743723', 'M29 57L39 66L46 81L36 77Z M49 72L59 84L72 72L61 78Z M78 65L84 62L76 75Z') +
        pen('#de8f4b', 'M39 67L43 76M50 72L53 79M68 72L64 79', 2.6) +
        path(
          '#fffdeb',
          'M21 50Q19 35 39 29L56 26L69 28L74 32L81 32Q94 40 90 53Q85 69 56 70Q29 71 21 50Z',
          edge,
          3.7,
        ) +
        path(g('milk'), 'M31 50Q35 36 57 36Q81 36 81 49Q77 61 57 61Q34 61 31 50Z') +
        path('#e5a56a', 'M32 51Q35 34 57 35Q72 36 77 42Q65 39 56 41Q38 43 32 51Z') +
        pen('#fff', 'M37 56Q49 62 65 59', 3.1),
    ) +
    star(76, 26, 7.5)
  )
}
function Fish() {
  return (
    '<defs>' +
    grad('sea', '#196294', '#2cace0', '#69e0dc', '#eff8cf') +
    grad('fin', '#ffee78', '#ffa129', '#f3661b') +
    '</defs>' +
    group(
      'rotate(-18 48 48)',
      path(g('fin'), 'M29 35L31 20Q51 12 67 27L72 43L52 33Z', blue, 3.6) +
        pen('#fff6a0', 'M34 22L35 29M42 20L44 27M51 21L54 27', 2.4) +
        path(
          g('fin'),
          'M31 57L35 76L47 81L49 60Z M15 49Q6 35 8 25Q22 31 28 46L30 52Q22 70 6 73Q8 59 15 49Z',
          blue,
          3.6,
        ) +
        path(g('sea'), 'M23 44Q39 24 61 26Q78 27 89 47L84 50L88 54Q77 70 57 70Q36 69 23 56Z', blue, 3.9) +
        path('#e9ffce', 'M25 52Q50 69 82 56Q70 69 56 68Q39 67 25 55Z') +
        path('#12598b', 'M29 42Q43 28 59 28Q75 27 84 42Q70 36 62 39Q61 47 54 50L54 40L47 40L43 51L41 41Z') +
        path(g('fin'), 'M56 49L36 51Q45 63 58 57Z', blue, 2.7) +
        pen('#093e67', 'M62 44Q58 55 67 60', 2.6) +
        oval('#fff9db', 74, 43, 7, 7, blue, 2.5) +
        oval('#152535', 75, 43, 4) +
        oval('#fff', 76, 41, 1.6) +
        pen('#a9fffc', 'M36 37Q44 31 53 31M29 47L32 46', 2.6) +
        pen('#ffd134', 'M27 44L28 56', 3.8),
    )
  )
}
function Oyster() {
  return (
    '<defs>' +
    grad('lip', '#ffbeeb', '#dd7cc5', '#9756ae') +
    grad('pearl', '#ffffff', '#fff7e3', '#b2deeb', '#747fcd') +
    '</defs>' +
    path(
      g('lip'),
      'M37 60Q11 48 13 32Q11 24 21 20Q22 11 35 13Q44 3 56 12Q68 8 74 20Q87 24 83 35Q81 47 62 61Z',
      shell,
      4,
    ) +
    path('#824184', 'M36 58L20 30L41 49L31 19L47 43L48 13L54 46L67 18L61 48L79 29L68 53Z') +
    pen('#ffe0e8', 'M18 29L21 25M28 19L33 17M41 13L46 12M57 15L63 15M72 23L75 26', 3) +
    path(g('lip'), 'M8 56L19 46Q42 35 76 46L88 55L82 69L67 80L47 85L27 81L13 71Z', shell, 4) +
    path('#733b85', 'M11 56Q22 43 47 43Q73 42 85 55Q76 65 47 67Q19 65 11 56Z') +
    path('#ffaed7', 'M15 57Q24 54 31 48L42 56L54 53L68 48L81 58Q54 74 15 57Z') +
    oval(g('pearl'), 48, 45, 19, 19, shell, 3.3) +
    oval('#fff', 41, 38, 6, 5) +
    oval('#ffffff', 54, 34, 2.5) +
    pen('#ffe8db', 'M12 57Q24 66 44 67Q69 68 83 57', 3.8) +
    pen('#763878', 'M22 65L27 73M34 70L36 78M47 71L47 80M60 70L59 78M73 66L68 74', 3.1) +
    star(68, 24, 11) +
    star(25, 40, 6)
  )
}
const flame = () =>
  '<defs>' +
  grad('fire', '#ffce44', '#ff6120', '#fc3a22') +
  '</defs>' +
  path(
    g('fire'),
    'M37 69Q13 55 31 29Q29 42 37 42Q51 28 41 7Q62 16 61 36L68 28Q81 50 62 67Q50 75 37 69Z',
    '#652327',
    3.7,
  ) +
  path('#ffdf3b', 'M38 67Q28 62 32 46Q39 55 44 43Q53 36 52 24Q62 41 56 50L66 45Q66 67 49 69Z') +
  path('#fffad3', 'M40 68Q37 60 45 54L50 44L55 54L58 60L54 68Z') +
  path('#ffdb52', 'M21 31L18 23L22 18L26 25Z M64 18L66 9L70 13L70 18L66 22Z')
function Firepit() {
  return (
    '<defs>' +
    grad('bark', '#ffbd52', '#c06228', '#804026') +
    '</defs>' +
    flame() +
    group('translate(91 1) scale(-1 1)', log(23, 73, -22, 0.89)) +
    log(26, 74, -14, 0.89) +
    path(
      '#9ba8ad',
      'M5 71L11 60L21 60L27 74L18 80L8 79Z M70 77L75 65L85 66L91 76L81 83Z M46 81L55 71L65 72L73 82L62 88L51 88Z',
      blue,
      3.4,
    ) +
    path('#ffbd66', 'M9 69L12 62L20 62L14 69Z M51 81L56 73L64 74L60 79Z M74 74L77 67L84 68L81 73Z')
  )
}
const timber = (d, r = 5) => pen(edge, d, r + 4) + pen('#cb7541', d, r) + pen('#ffbe65', d, r * 0.26)
function Hut() {
  return (
    '<defs>' +
    grad('roof', '#fff192', '#ffbd42', '#b75522') +
    '</defs>' +
    path('#7b3f27', 'M8 68L41 16L88 60L85 76L39 86L10 80Z', edge, 3.8) +
    path('#47282a', 'M10 77L34 29L56 81L35 87Z') +
    path('#f8a23a', 'M12 78L35 32L25 60L29 64L15 79Z M34 32L58 79L49 82L37 58Z') +
    timber('M11 80L39 10M56 85L29 12M58 21L85 75', 5) +
    path(g('roof'), 'M4 67L31 18L62 13L92 59L85 59L88 65L74 64L75 69L64 67L64 72L52 74L33 26L14 70Z', edge, 3.6) +
    path('#a15423', 'M42 42L52 42L50 38L63 39L62 35L75 36L82 47L75 44L75 49L62 46L63 51L50 48L51 52L45 52Z') +
    path('#ffe15b', 'M32 20L62 15L76 36L65 33L65 37L53 35L54 40L43 37L36 26L27 43L22 41Z') +
    pen(
      '#fff4a1',
      'M37 21L58 18M16 55L21 45M42 27L46 33M51 23L56 31M62 22L66 28M54 52L58 61M67 50L71 58M77 51L82 59',
      2.8,
    ) +
    pen('#6c331d', 'M53 76L63 75M72 72L83 69M13 70L20 58', 2.8) +
    pen('#ffd876', 'M28 21L37 17M28 17L38 21', 3.2) +
    path('#18b7a4', 'M32 20Q44 5 55 8L51 12L61 11Q55 19 32 20Z', edge, 2.7) +
    path('#84ebaa', 'M34 19L47 11L44 16Z')
  )
}
function Still() {
  return (
    '<defs>' +
    grad('water', '#7affea', '#14b4d1', '#11669d') +
    grad('cask', '#edaa50', '#af5b32', '#803d26') +
    '</defs>' +
    timber('M12 9L10 76M80 13L84 77', 5) +
    path(g('water'), 'M8 19L51 12L86 22L76 41L48 49L15 37Z', blue, 3.7) +
    path('#1697a8', 'M11 20L51 14L84 22L48 36Z') +
    path('#49ede1', 'M12 20L50 14L66 18L43 24L47 32Z') +
    path('#0d6284', 'M53 38L79 25L74 39L49 47Z') +
    pen('#e1ffff', 'M12 20L47 35L82 23M19 29L33 37', 2.7) +
    pen('#ffefb3', 'M8 14L15 15M77 18L84 16', 3) +
    path(g('cask'), 'M22 60L25 80Q46 92 70 80L73 60Z', edge, 3.7) +
    pen('#73311d', 'M34 63L36 83M48 65L48 85M61 64L60 84', 2.5) +
    pen('#384759', 'M24 71Q46 81 71 71', 5) +
    pen('#bdc8c5', 'M24 70Q46 80 71 70', 2) +
    oval('#f8b15c', 47.5, 60, 26, 8.8, edge, 3.3) +
    oval('#24d3e8', 47.5, 61, 20, 5, blue, 2) +
    path(g('water'), 'M47 34C45 43 35 48 37 55A11 11 0 0 0 58 54C59 48 51 42 47 34Z', blue, 3.1) +
    pen('#fff9d8', 'M43 49Q39 55 45 57', 3) +
    star(66, 40, 7)
  )
}
function Beacon() {
  return (
    timber('M61 70L67 10M40 49L44 77', 4) +
    path('#ed4330', 'M67 9Q77 5 91 12L84 19L90 26L66 24Z', edge, 3) +
    path('#ff9962', 'M69 10L86 13L82 16L69 14Z') +
    timber('M49 48L19 83M36 48L66 83', 7) +
    pen('#6d3926', 'M28 72L57 72', 5) +
    pen('#e09c4b', 'M28 71L57 71', 2.7) +
    group('translate(6 2) scale(.75)', flame()) +
    path('#955028', 'M14 47Q39 53 70 46L61 59L48 64L31 63L20 58Z', edge, 3.8) +
    pen('#ffbf51', 'M18 50Q42 55 65 49', 3.5) +
    pen('#43252b', 'M26 53L31 61M39 55L39 62M53 54L51 60', 3) +
    pen('#ffdd85', 'M34 61L49 64M37 65L50 60', 3.7) +
    path('#ffbd25', 'M10 39L6 31L10 27L14 32Z M53 12L57 6L60 11L56 17Z')
  )
}
function BambooBundle() {
  let stems = ''
  for (const [x, y, h] of [
    [32, 20, 61],
    [60, 15, 62],
    [46, 9, 71],
  ]) {
    stems +=
      path('#78ae32', 'M' + x + ' ' + y + 'h14v' + h + 'h-14Z', edge, 3) +
      pen('#c6ed68', 'M' + (x + 4) + ' ' + y + 'v' + (h - 4), 4)
    for (let j = 17; j < h; j += 23)
      stems +=
        pen('#435321', 'M' + (x - 1) + ' ' + (y + j) + 'h16', 5) +
        pen('#d6e879', 'M' + (x - 1) + ' ' + (y + j - 2) + 'h16', 2)
    stems += oval('#efe88e', x + 7, y, 7, 4, edge, 2.5) + oval('#726133', x + 7, y, 3, 1.8)
  }
  return group(
    'rotate(38 48 48) translate(-5 0)',
    stems +
      path('#e0994e', 'M29 40Q55 48 77 40L76 50Q53 57 29 50Z', edge, 3) +
      pen('#ffcc7c', 'M31 43Q54 51 74 43', 2) +
      path('#8bc942', 'M45 50Q8 45 12 25Q30 25 45 50M42 50Q14 43 6 61Q26 64 42 50', edge, 2.5),
  )
}
function Raft() {
  let logs = ''
  for (let i = 0; i < 5; i++)
    logs +=
      timber('M' + (13 + 4 * i) + ' ' + (61 + 5 * i) + 'l54 -12', 7) +
      oval('#fad689', 13 + 4 * i, 61 + 5 * i, 4.6, 5, edge, 2)
  return (
    pen('#64dcd3', 'M13 74h9M49 86l27 -5M72 75l14 -3', 4) +
    logs +
    timber('M45 64V10', 4) +
    path('#ef783e', 'M46 8L69 12L46 20Z', edge, 2.7) +
    path('#fff1ba', 'M41 17L10 54L41 46Z M50 24Q76 25 84 54L50 48Z', edge, 3) +
    path('#f5984e', 'M32 31L18 47L37 42L37 26Z M54 32Q70 36 74 46L54 43Z')
  )
}
const artists = { BambooBundle, Raft, Wood, Stone, Coconut, Fish, Oyster, Firepit, Hut, Still, Beacon }
const templates = Object.fromEntries(Object.entries(artists).map(([key, draw]) => [key, draw()]))
let serial = 0
export function icon(name) {
  const drawing = Object.hasOwn(templates, name) ? templates[name] : ''
  return `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" focusable="false">${drawing.replaceAll('ICONREF', `cbic${++serial}_`)}</svg>`
}
