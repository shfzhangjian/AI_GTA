// Transparent inventory miniatures. Flat colour layers keep repeated icons independent.
const navy = '#102c45'
const ink = '#32202b'
const svg = (drawing) =>
  `<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" focusable="false">${drawing}</svg>`
const shape = (fill, d, stroke = 'none', width = 3.4) =>
  `<path fill="${fill}" stroke="${stroke}" stroke-width="${width}" d="${d}"/>`
const line = (stroke, d, width = 2.5) => shape('none', d, stroke, width)
const group = (transform, paths) => `<g transform="${transform}">${paths}</g>`
const spark = (x, y, s) =>
  group(`translate(${x} ${y}) scale(${s})`, shape('#fffde3', 'M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10'))
const flipper =
  shape('#10718c', 'M-7 51L-15 3Q-9-1 0 3Q10-1 15 3L8 51Q0 60-7 51Z', navy, 3.9) +
  shape('#1dcbb9', 'M-13 4L-9 26L0 42L11 18L13 4L0 7Z') +
  shape('#84f7d7', 'M-12 5L0 8L11 5L-2 22L-1 13L-8 19Z') +
  shape('#ffc439', 'M-13 4L-9 4L-5 35L-8 40Z M10 4L13 4L9 37L6 31Z') +
  line('#09698a', 'M0 11V32M-6 15L-3 28M6 15L3 28', 2) +
  line('#fff5ac', 'M-12 5L-10 16M11 6L10 13', 2)
const lens =
  shape('#1979ae', 'M0 2Q-1-1 4-2L19-2Q24-2 22 4L18 13Q16 18 7 17Q1 16 0 10Z', navy, 3.3) +
  shape('#38d9ef', 'M2 6L10 0H20Q20 9 12 14L6 14Q2 13 2 6Z') +
  shape('#c2ffff', 'M2 3L5 0H10L2 9Z M3 11L14 0H17L5 13Z') +
  line('#e7fffa', 'M9 15L14 14L17 11', 1.7)
const mask =
  shape(
    '#203c55',
    'M9 46Q7 37 17 36L26 36Q42 33 58 36L69 36Q78 36 78 45L77 60Q74 74 57 76L50 74L44 79L36 74Q12 81 9 60Z',
    navy,
    4,
  ) +
  shape(
    '#ff8224',
    'M11 44Q11 37 21 37H67Q76 37 75 46L73 58Q71 72 57 72Q50 72 47 65L44 59L39 66Q36 72 27 72Q15 72 13 61Z',
    navy,
    2.8,
  ) +
  shape('#ffcf37', 'M13 47Q12 39 22 39H65Q74 39 73 48L67 60L52 56L44 50L33 55L16 58Z') +
  line('#fff6a4', 'M15 45Q16 40 24 40L55 40M61 40H67', 2.8) +
  group('translate(17 46)', lens) +
  group('translate(70 46) scale(-1 1)', lens) +
  shape('#426079', 'M35 70L42 57L46 57L52 70L45 76Z', navy, 2.8) +
  shape('#7b9ab1', 'M38 69L43 60L44 72Z') +
  shape('#ffac2f', 'M6 47H12L14 59H7Z M75 46H81V58H74Z', navy, 2.7) +
  line('#ffeb80', 'M20 66Q26 70 32 67M56 67L62 67', 2.1)
export const gearIcon = svg(
  group('translate(17 19) rotate(-27)', flipper) +
    group('translate(55 5) rotate(17)', flipper) +
    line(navy, 'M85 19L81 65Q80 87 60 84L54 80', 12.6) +
    line('#1594a7', 'M85 19L81 65Q80 87 60 84L54 80', 6.1) +
    line('#77f5f0', 'M84 23L81 47M77 74Q74 81 66 81', 2.2) +
    shape('#ff8327', 'M79 10L91 11L90 26L78 25Z', navy, 3.2) +
    line('#ffdf65', 'M81 15L89 16M81 20L85 20', 2.5) +
    group('rotate(-6 43 58)', mask) +
    shape('#385471', 'M48 79L52 74L61 80L59 87L52 86Z', navy, 3) +
    line('#82a7b8', 'M52 78L57 81', 2) +
    spark(25, 48, 0.86) +
    spark(72, 32, 0.53),
)

const glass =
  shape('#1585b5', 'M17 33L20 22L31 19L39 12L50 19L47 33L39 42L25 43Z', navy, 3.7) +
  shape('#44dfea', 'M21 26L34 20L39 14L45 19L35 33L23 35Z') +
  shape('#afffff', 'M21 25L31 21L39 15L33 28L25 33Z') +
  line('#f3ffff', 'M24 26L30 23M42 21L37 28', 2.7)
const rubber =
  shape('#233247', 'M45 29Q49 10 66 12Q84 15 81 33L73 46L51 44ZM55 29Q60 17 69 25Q75 32 65 37L57 37Z', ink, 3.6) +
  line('#566d83', 'M49 25Q55 11 68 16L74 20M78 26L78 30', 3.1) +
  line('#0e202f', 'M54 17L58 21M66 14L65 20M75 19L72 23', 2.2)
const box =
  shape('#b34d22', 'M8 31L58 42L88 28L84 66L58 84L12 70Z', ink, 4) +
  shape('#ed7d30', 'M10 33L57 44L56 81L14 68Z') +
  shape('#ffac42', 'M11 33L53 43L23 61L13 57Z') +
  line('#914022', 'M12 45L57 57L86 42M13 57L57 70L85 54M58 43L57 81', 2.7) +
  line('#ffdb71', 'M15 48L29 52M15 61L26 64M43 56L54 59M39 68L52 72M61 58L70 53', 2.2) +
  line('#77381e', 'M28 43L36 45M32 57L40 60M29 69L36 72M77 44L83 41', 2.1) +
  shape('#ffbd4c', 'M7 30L57 41L88 27L88 36L58 50L8 39Z', ink, 3.3) +
  line('#fff097', 'M11 33L53 43M61 43L79 34', 2.5) +
  shape('#fcf5d8', 'M16 32L24 34L27 74L18 72Z M43 38L52 40L51 82L42 80Z', ink, 2.4) +
  shape('#bfd2d0', 'M18 43L22 44L24 71L20 70Z M44 49L48 50L47 79L44 78Z') +
  shape('#d2e5da', 'M71 35L80 31L77 72L69 78Z', ink, 2.6) +
  shape('#7c9ba8', 'M73 45L78 43L76 70L72 73Z') +
  line('#5a6369', 'M20 38L20 39M47 44L47 45M75 37L75 38', 3)
export const salvageIcon = svg(
  shape('#ffc057', 'M8 30L40 18L88 27L57 45Z', ink, 3.7) +
    shape('#683120', 'M14 31L41 23L82 28L57 43Z') +
    rubber +
    glass +
    box +
    shape('#219ec5', 'M4 67Q14 73 22 70Q30 80 44 76Q55 83 66 79Q79 68 92 70Q81 83 62 87Q37 92 14 80Z', navy, 2.8) +
    line('#8afbf0', 'M9 71Q17 75 22 73Q30 82 43 79Q54 87 68 81L83 74', 3) +
    line('#fffce3', 'M12 72L18 73M47 81L55 83M73 78L81 74', 2.3) +
    spark(38, 17, 0.78) +
    spark(82, 58, 0.68),
)
