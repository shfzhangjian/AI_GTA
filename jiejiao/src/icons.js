// Inline SVG, no external fonts or IDs so the same item can appear in several slots.
const navy = '#102544'
const pale = '#fff5d4'
const yellow = '#ffca26'
const orange = '#ff821d'
const red = '#fa4137'
const blue = '#2099f5'
const cyan = '#43e9f6'
const stroke = (d, color = navy, weight = 3.4) =>
  '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + weight + '"/>'
const solid = (d, color, weight = 3.4) =>
  '<path d="' + d + '" fill="' + color + '" stroke-width="' + weight + '"/>'
const spot = (x, y, r, color, weight = 0) =>
  '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + color + '" stroke-width="' + weight + '"/>'
const shine = (d, w = 3.3) => stroke(d, '#fff', w)
const sparkle = (x, y, size, color = yellow) => {
  const r = size * 0.29
  return '<g transform="translate(' + x + ' ' + y + ')">' +
    solid('M0 -'+size+' L'+r+' -'+r+' '+size+' 0 '+r+' '+r+' 0 '+size+' -'+r+' '+r+' -'+size+' 0 -'+r+' -'+r+'Z',color,2.2) + '</g>'
}
const turn = (angle, children) => '<g transform="rotate(' + angle + ' 48 48)">' + children + '</g>'
const art = {
  soda: turn(19,
    solid('M39 12H57L59 31Q72 39 70 51L68 80Q67 87 60 87H36Q29 87 28 80L26 51Q24 39 37 31Z', '#ffe771') +
    solid('M29 46Q38 41 48 45T68 43L66 78Q66 84 59 84H37Q30 84 30 77Z', '#ff8c14', 0) +
    solid('M59 31L57 14H51L53 35Q60 40 59 56L57 78Q56 82 51 85H60Q65 85 66 79L68 49Q69 40 59 31', '#ef4c18', 0) +
    solid('M26 49Q47 41 70 47L68 70Q48 65 28 73Z', '#fff4bf', 2.6) +
    solid('M38 8Q48 5 58 8L60 16Q48 19 36 16Z', red) +
    stroke('M43 10V14M49 10V14M55 10V14','#a51729',2.3) +
    spot(48,58,10.8,orange,2.4) +
    solid('M48 48Q40 49 38 40Q48 39 48 48M49 48Q49 40 58 41Q56 48 49 48', '#70d35a', 2.1) +
    shine('M42 23L41 30M34 37L32 42M34 76V79M42 57Q42 54 45 53') +
    spot(39,64,1.3,'#fff') +
    spot(61,75,1.8,pale) +
    spot(56,39,1.5,pale)) +
    spot(25,19,5,'#fff4b2',2.6) + spot(15,31,3,'#ffb22c',2.2) +
    sparkle(77,62,8) + sparkle(35,32,7,'#ffffff'),

  rind: turn(-14,
    solid('M7 31Q12 28 19 32L79 42Q86 42 89 35Q85 69 61 78Q22 92 7 31Z','#15ad6d') +
    solid('M20 45Q38 82 66 72Q81 66 87 45Q80 77 53 79Q28 82 14 47Z','#007d56',0) +
    solid('M8 30Q14 23 24 24Q24 39 38 36Q43 48 56 42Q66 50 73 36Q82 37 83 29L89 35Q83 64 57 68Q26 71 8 30Z','#baf075',3) +
    solid('M13 29Q18 26 22 26Q24 39 37 38Q44 49 56 44Q67 52 74 38Q82 38 84 34Q80 55 58 59Q33 62 13 29Z','#ff5d52',0) +
    stroke('M21 54L29 64M36 68L43 76M53 71L56 77M68 67L68 72','#94ed71',3.4) +
    shine('M18 33L22 39M27 44Q48 63 71 50',2.8) +
    solid('M35 42Q41 49 36 49Q32 49 35 42M68 44Q69 50 65 51Q61 50 68 44',navy,0)) +
    solid('M26 12Q38 23 30 28Q20 29 26 12Z',red,2.7) +
    solid('M52 9Q55 21 49 21Q43 18 52 9Z',navy,1.9) + sparkle(13,64,6),

  shoe: stroke('M8 38H26M5 51H16M16 24H41','#fff',7) +
    stroke('M8 38H26M5 51H16M16 24H41',navy,3.3) +
    turn(44,
      solid('M24 26Q24 7 47 5Q70 4 72 25L70 72Q71 90 52 91Q33 91 32 76L29 54Q23 43 24 26Z','#de2d34') +
      solid('M24 25Q24 6 45 4Q66 4 68 23L65 67Q65 84 49 84Q32 84 31 70L29 55Q23 43 24 25Z','#ff7955') +
      solid('M30 26Q30 9 46 10Q62 10 62 25L59 67Q59 78 49 78Q38 78 37 68L35 53Z','#b72535',0) +
      stroke('M43 57H55M43 63H54M44 69H53','#ff735b',2.8) +
      solid('M20 32Q21 17 44 17Q70 15 72 31L70 52Q48 41 25 54Q19 45 20 32Z',red) +
      solid('M61 21Q69 24 70 33L68 49L60 47Q65 26 61 21Z','#bb1e3b',0) +
      solid('M22 38Q43 25 70 34L70 40Q45 31 23 44Z',pale,0) +
      shine('M27 30Q29 25 40 23M35 69L36 74M50 10L54 11')) +
    sparkle(76,68,8),

  dance: turn(-10,
    solid('M32 31V17Q32 11 40 11H55Q63 11 63 17V31H56V20Q56 18 53 18H42Q39 18 39 21V31Z','#7995b9') +
    solid('M20 27L32 22H66L76 28V77L67 85H25Q20 85 20 79Z','#374c75') +
    solid('M20 30Q20 26 25 26H62Q68 26 68 31V80Q68 85 62 85H26Q20 85 20 80Z','#586b8d') +
    solid('M25 31H62V46H25Z','#17233f',1.5) +
    spot(32,38.5,4,red) +
    stroke('M42 41V37M47 41V35M52 41V38M57 41V34',cyan,2.5) +
    spot(44,64,17.8,'#19284c',2.2) + spot(44,64,14.7,orange) +
    spot(44,64,10.2,'#ea462c',2.1) + spot(44,64,5.8,yellow,2.1) +
    shine('M32 62Q33 55 39 53M24 32V38M33 15H44',2.6)) +
    solid('M69 20L88 15V34C88 42 75 42 76 35Q77 30 83 30V23L74 25V38C74 46 61 46 62 39Q63 34 69 34Z',yellow,2.6) +
    stroke('M11 54L6 49M12 64L5 65M85 56L90 49M85 67L92 70',navy,4) +
    sparkle(13,24,6,'#f5f8ff'),

  bubble: spot(46,49,39,'#56dfee',3.6) +
    spot(45,45,34,'#bef9fa') +
    solid('M12 58Q33 91 58 78Q75 71 82 51Q78 80 54 85Q25 90 12 58Z','#5e9ce9',0) +
    solid('M32 44Q23 40 29 29Q35 17 46 17Q59 17 64 30Q69 40 60 44L74 59L65 65L59 58L63 74Q47 79 28 74L32 57L25 64L17 58Z',yellow,3.2) +
    solid('M30 71Q52 74 55 48L59 56L56 55L61 73Q47 77 30 73Z',orange,0) +
    solid('M33 37Q35 23 46 24Q58 25 59 37Q56 42 46 45Q36 43 33 37Z','#c95a20',2.8) +
    stroke('M46 45V74M33 44L40 50L46 46L52 50L60 44',navy,2.2) +
    spot(50,56,1.8,navy) + spot(50,64,1.8,navy) +
    shine('M15 39Q18 24 33 18M16 48L16 49M61 78Q70 74 74 67',4) +
    spot(80,16,9,'#88f5ff',2.8) + spot(78,13,2.9,'#fff') +
    sparkle(17,75,8,'#fff'),

  rush: solid('M38 36L6 29Q6 37 12 41L7 43Q9 52 17 54L13 57Q18 66 31 63Z',pale) +
    stroke('M13 41L23 43M17 54L24 55',navy,2.5) +
    turn(9,
      solid('M31 36L43 28H74L84 34V77L71 83H31Z',orange) +
      solid('M33 45H71V83H33Q29 83 29 78V49Z',yellow) +
      solid('M26 37Q26 33 31 33H70L86 30V45L70 49H26Z',yellow) +
      solid('M70 35L86 30V45L70 49Z','#fb6a20',2.5) +
      stroke('M30 71H70M74 69L83 66','#f27e1a',3.2) +
      solid('M52 47L39 64H48L44 77L63 56H53L59 47Z',red,2.2) +
      shine('M33 39H43M35 54V62')) +
    solid('M59 7Q43 7 43 23Q46 39 62 37Q77 35 75 20Q73 6 59 7Z','#fff') +
    stroke('M59 12V22L66 25',red,3.8) +
    stroke('M32 19L38 15M75 8L81 13',navy,4.4),

  spring: turn(10,
    solid('M17 75L28 70H75L83 78L79 85H21Q15 85 17 75Z','#708baf') +
    solid('M19 74L74 72L81 78H19Z','#b7dbe7',2.2) +
    stroke('M31 38L65 49L32 56L66 64L35 73',navy,10.5) +
    stroke('M31 38L65 49L32 56L66 64L35 73','#90adc9',5) +
    stroke('M32 53L65 49M34 70L66 64','#daffff',3) +
    solid('M22 26H76L78 48H68L64 35H35L30 48H19Z','#e4412c') +
    solid('M15 20L28 10H70L81 18V30L68 34H15Z',orange) +
    solid('M15 20L28 10H70L81 18L68 22Z',yellow,2.6) +
    solid('M68 22L81 18V30L68 34Z','#d43e2f',2.6) +
    shine('M31 15H48M21 26H33M25 80H37',2.8)) +
    stroke('M9 57L13 51L17 57M13 54V67M77 57L83 50L89 57M83 52V67',navy,3.3) +
    sparkle(15,21,6),

  flour: turn(-11,
    solid('M35 25L29 11L39 13L46 6L53 12L64 8L57 24Q74 39 77 62L82 78Q82 86 71 84Q50 92 22 84Q11 85 15 75L20 58Q22 37 35 25Z',pale) +
    solid('M52 25Q66 41 66 66Q66 78 19 81Q51 90 72 82Q81 84 80 78L75 64Q73 43 57 25Z','#e6b977',0) +
    solid('M19 55Q43 63 74 54L77 67Q48 75 17 67Z',blue,2.5) +
    spot(46,55,16.2,yellow,2.6) +
    stroke('M46 66V45M39 50L46 55L53 50M39 57L46 62L53 57',navy,2.6) +
    stroke('M33 23Q42 26 58 23',navy,8) +
    stroke('M33 23Q42 26 58 23',red,4) +
    stroke('M38 29L34 36M51 27L54 33', '#b88244',2.8) +
    shine('M27 49L30 42M33 19L36 20')) +
    solid('M68 84Q57 84 57 76Q57 68 66 68Q64 58 74 57Q84 56 85 68Q94 68 92 77Q91 84 82 84Z','#fff',2.7) +
    spot(81,49,4,'#fff',2.3) + spot(71,43,2.5,'#fff',1.9),

  box: turn(-8,
    solid('M9 22L69 12L86 26V72L67 86L9 78Z','#1955aa',3.7) +
    solid('M9 22L29 10L84 16L67 30Z','#75ecff') +
    solid('M9 22L67 30V86L9 78Z',blue) +
    solid('M12 26L63 33V77L12 72Z','#35c4fa',0) +
    solid('M34 25L50 13L63 14L48 27V36L34 34Z',yellow,2.2) +
    solid('M73 27L81 20V32L73 38Z',orange,2.1) +
    stroke('M26 46Q27 36 39 37Q52 38 52 48Q52 53 43 56Q38 57 38 62',navy,13) +
    stroke('M26 46Q27 36 39 37Q52 38 52 48Q52 53 43 56Q38 57 38 62',yellow,7.2) +
    spot(38,72,5.4,yellow,2.7) +
    shine('M15 30V51M19 30L26 31M30 42L33 40',3)) +
    sparkle(76,13,10) + sparkle(77,78,7,'#fff')
}

export function itemIcon(key) {
  const body = Object.hasOwn(art, key) ? art[key] : art.box
  return '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 96 96" width="100%" height="100%" fill="none" stroke="' +
    navy + '" stroke-linejoin="round" stroke-linecap="round">' + body + '</svg>'
}
