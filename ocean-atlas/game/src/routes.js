// Port markers represent coastal anchorages, including the sea approaches to
// river ports. Goods and risk are game balance values shared across eras.
export const ports = [
  ['guangzhou', '广州', '华南', 113.63, 22.68, 'silk', 'tea', 'low'],
  ['manila', '马尼拉', '吕宋岛', 120.93, 14.57, 'silver', 'wood', 'low'],
  ['nagasaki', '长崎', '九州', 129.75, 32.69, 'silver', 'porcelain', 'low'],
  ['malacca', '马六甲', '马来半岛', 102.22, 2.17, 'spice', 'cotton', 'medium'],
  ['batavia', '巴达维亚', '爪哇岛', 106.83, -6.08, 'spice', 'coffee', 'medium'],
  ['calcutta', '加尔各答', '孟加拉湾', 88.1, 21.64, 'cotton', 'tea', 'medium'],
  ['colombo', '科伦坡', '锡兰岛', 79.82, 6.95, 'tea', 'spice', 'low'],
  ['goa', '果阿', '印度西岸', 73.78, 15.41, 'cotton', 'spice', 'medium'],
  ['muscat', '马斯喀特', '阿曼湾', 58.58, 23.64, 'coffee', 'cotton', 'medium'],
  ['aden', '亚丁', '亚丁湾', 44.97, 12.76, 'coffee', 'spice', 'high'],
  ['zanzibar', '桑给巴尔', '东非', 39.17, -6.16, 'spice', 'wood', 'high'],
  ['cape', '开普敦', '南非', 18.42, -33.88, 'wood', 'silver', 'medium'],
  ['accra', '阿克拉', '几内亚湾', -0.18, 5.51, 'coffee', 'wood', 'high'],
  ['dakar', '达喀尔', '西非', -17.44, 14.66, 'cotton', 'coffee', 'medium'],
  ['alexandria', '亚历山大', '埃及', 29.86, 31.2, 'cotton', 'coffee', 'medium'],
  ['venice', '威尼斯', '亚得里亚海', 12.44, 45.41, 'silk', 'porcelain', 'low'],
  ['lisbon', '里斯本', '伊比利亚', -9.18, 38.68, 'wood', 'silver', 'low'],
  ['london', '伦敦', '英格兰', 0.68, 51.5, 'cotton', 'wood', 'low'],
  ['amsterdam', '阿姆斯特丹', '北海', 4.55, 52.46, 'porcelain', 'cotton', 'low'],
  ['reykjavik', '雷克雅未克', '冰岛', -21.95, 64.16, 'wood', 'silver', 'medium'],
  ['boston', '波士顿', '新英格兰', -71.02, 42.35, 'wood', 'cotton', 'low'],
  ['havana', '哈瓦那', '古巴岛', -82.36, 23.18, 'coffee', 'wood', 'high'],
  ['cartagena', '卡塔赫纳', '加勒比海', -75.55, 10.38, 'silver', 'coffee', 'high'],
  ['rio', '里约热内卢', '巴西', -43.15, -22.91, 'coffee', 'cotton', 'medium'],
  ['buenos', '布宜诺斯艾利斯', '拉普拉塔河', -58.34, -34.59, 'wood', 'silver', 'medium'],
  ['valparaiso', '瓦尔帕莱索', '智利', -71.64, -33.02, 'silver', 'wood', 'medium'],
  ['lima', '利马', '秘鲁', -77.17, -12.05, 'silver', 'cotton', 'medium'],
  ['acapulco', '阿卡普尔科', '墨西哥', -99.89, 16.83, 'silver', 'coffee', 'high'],
  ['sf', '旧金山', '加利福尼亚', -122.48, 37.81, 'wood', 'silver', 'low'],
  ['honolulu', '檀香山', '夏威夷', -157.87, 21.3, 'wood', 'coffee', 'low'],
  ['sydney', '悉尼', '澳洲东岸', 151.29, -33.84, 'cotton', 'wood', 'low'],
  ['auckland', '奥克兰', '新西兰', 174.84, -36.81, 'wood', 'cotton', 'medium'],
].map(([id, name, region, lon, lat, primary, secondary, risk]) => ({
  id,
  name,
  region,
  lon,
  lat,
  goods: [primary, secondary],
  risk,
}))

// Junctions use the same pair object everywhere they occur. Only explicit
// junctions connect lanes, so two ships can cross without sharing a waypoint.
const harbors = new Map(ports.map((p) => [p.id, [p.lon, p.lat]]))
const graph = new Map()
const rad = Math.PI / 180
const nmPerRadian = 6371.0088 / 1.852

function angle([lon1, lat1], [lon2, lat2]) {
  const a =
    Math.sin(((lat2 - lat1) * rad) / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(((lon2 - lon1) * rad) / 2) ** 2
  return 2 * Math.asin(Math.min(1, Math.sqrt(a)))
}

function connect(minEra, ...path) {
  let prev
  for (const ref of path) {
    const point = typeof ref === 'string' ? harbors.get(ref) : ref
    if (!point) throw new Error('Unknown port ' + ref)
    if (!graph.has(point)) graph.set(point, [])
    if (prev) {
      const length = angle(prev, point)
      graph.get(prev).push({ next: point, length, minEra })
      graph.get(point).push({ next: prev, length, minEra })
    }
    prev = point
  }
}
const lane = (...path) => connect(0, ...path)

// Pearl River, Taiwan Strait, Luzon Strait and South China Sea.
const pearl = [113.92, 21.73],
  formosa = [118.8, 23.9],
  bashi = [121.2, 20.55]
const kyushu = [129.3, 31.8],
  luzon = [119.69, 14.4],
  pratas = [117.4, 19.9]
const natuna = [109.5, 6.8],
  spratly = [113.2, 10.65],
  mindoro = [120.39, 12.8]
lane(
  'guangzhou',
  [113.72, 22.32],
  pearl,
  [116.1, 22.25],
  formosa,
  [120.4, 25.6],
  [122.2, 27.2],
  kyushu,
  'nagasaki'
)
lane(pearl, pratas, [119.4, 17.2], luzon, [120.49, 14.39], 'manila')
lane(pearl, bashi, [123, 21.5], [124.89, 25.5], kyushu)
lane(formosa, [119.53, 21.65], bashi, [119.4, 19.1], [119.25, 16.8], luzon)
lane(pratas, bashi)
lane(formosa, [119.5, 19.85], [119.22, 17.3], luzon)
lane(pearl, [112.1, 16.4], [110.8, 12], natuna)
lane(pearl, spratly, natuna)
lane(luzon, spratly)
lane(luzon, mindoro, [118.8, 12.5], spratly)
lane(bashi, [118.6, 17], spratly)
lane(formosa, pratas, spratly)

// Singapore and Malacca Straits, Karimata Strait, Sunda Strait and Java Sea.
const singapore = [104.9, 1.49],
  riau = [105.23, 2.2],
  karimata = [108.5, -2.94]
const java = [108.35, -4.93],
  jakarta = [106.65, -5.85],
  sunda = [104.8, -6.85]
const penang = [98.45, 5.4],
  sumatra = [94.7, 6.28],
  southJava = [111.5, -11.2]
lane(natuna, riau, singapore, [104.23, 1.24], [103.86, 1.17], [103.48, 1.19], [103.14, 1.43], 'malacca')
lane('malacca', [101.17, 2.61], [100.46, 3.03], penang, sumatra)
lane(riau, [106.7, 0.5], karimata, java, jakarta, 'batavia')
lane(natuna, [108.32, 2.9], karimata)
lane(spratly, [108.77, 4.4], karimata)
lane(java, [106.97, -5.77], 'batavia')
lane(jakarta, [105.92, -5.74], [105.65, -5.96], sunda, southJava)

// Bay of Bengal and Indian Ocean. Keep clear of Sri Lanka and the Andamans.
const bengal = [88.15, 20.7],
  dondra = [80.49, 5.52],
  ceylon = [79.47, 6.36]
const laccadive = [74.66, 8.79],
  oman = [60.22, 22.85],
  aden = [45.38, 12.23]
const horn = [51.88, 12.5],
  socotra = [54.5, 10.7],
  pemba = [40.28, -5.01]
const maldives = [73.24, -1.38],
  seychelles = [53, -6.4]
lane('calcutta', bengal, [93.08, 14.82], [94.9, 14.99], penang)
lane(sumatra, [91.73, 11.12], bengal, [82.78, 10.6], [82.32, 6.43], dondra)
lane(sumatra, dondra, ceylon, 'colombo')
lane(ceylon, laccadive, 'goa')
lane('colombo', laccadive, [66.7, 16.55], oman, 'muscat')
lane('goa', oman, [59.04, 18.25], horn, aden, 'aden')
lane('goa', horn)
lane(laccadive, [68.63, 8.1], horn)
lane('colombo', [72.47, 7.66], horn)
lane(laccadive, [71.24, 7.79], socotra)
lane(oman, [59.64, 17.8], socotra, horn)
lane('goa', seychelles, pemba, [39.78, -5.62], [39.12, -5.61], [39.09, -6.1], 'zanzibar')
lane(socotra, [50.9, 5.1], [45.54, 0.68], pemba)
lane(dondra, maldives, seychelles)
lane(sumatra, maldives)
lane(sunda, [93.8, -8.35], seychelles)
lane(sunda, [98.58, -4.38], dondra)
lane(sunda, [98.12, -3.68], [94.58, 2.13], sumatra)
lane(ceylon, maldives)
lane('colombo', [73.9, 3.6], seychelles)

// Eastern and southern Africa. Branches pass on either side of Madagascar.
const comoros = [42.9, -11.36],
  mozambique = [42, -16.26],
  natal = [34.28, -30.2]
const agulhas = [20.4, -35.35],
  goodHope = [17.9, -34.77],
  table = [18.21, -33.87]
const reunion = [57.03, -23.6],
  southMadagascar = [45.7, -26.75]
lane('zanzibar', [39.58, -6.8], [40.64, -9.3], comoros)
lane(pemba, comoros, mozambique, [39.4, -23.5], natal, [27.26, -34.29], agulhas, goodHope, table, 'cape')
lane(seychelles, comoros)
lane(maldives, reunion, southMadagascar, agulhas)
lane(sunda, reunion)
lane(sumatra, reunion)
lane(southJava, southMadagascar)

// The Red Sea approach remains navigable before steam. Only the canal edge
// opens with era 1. The same rule applies to Panama in era 2.
const suez = [32.56, 29.87],
  said = [32.34, 31.41],
  crete = [23.41, 34.25]
const otranto = [19.15, 39.88],
  sicily = [12.25, 36.57],
  gibraltar = [-5.73, 35.96]
const sagres = [-9.45, 36.86],
  tagus = [-9.58, 38.63]
lane(
  aden,
  [43.41, 12.58],
  [42.42, 14.44],
  [40.41, 18.69],
  [34.88, 26.9],
  [34.1, 27.54],
  [33.42, 28.17],
  [32.89, 28.95],
  [32.55, 29.59],
  suez
)
connect(1, suez, [32.5, 30.29], [32.34, 30.58], said)
lane(said, [31.1, 31.9], 'alexandria', crete)
lane(said, crete, [20.3, 36], [19.4, 38.62], otranto)
lane(otranto, [17.8, 41.55], [14.5, 43.8], 'venice')
lane(otranto, [17.82, 37.5], [15.46, 35.59], [13.9, 35.55], sicily)
lane(
  crete,
  [15.1, 35.3],
  sicily,
  [11.14, 37.17],
  [9.32, 37.89],
  [4.6, 37.63],
  [-1.09, 36.57],
  [-4.69, 36.0],
  gibraltar
)
lane(gibraltar, [-6.85, 36.06], sagres, tagus, 'lisbon')

// European Atlantic coast, North Sea, West Africa and Cape Verde.
const finisterre = [-9.86, 43.27],
  ushant = [-5.74, 48.76],
  dover = [1.45, 51.03]
const ireland = [-11.55, 51.1],
  iceland = [-23.84, 63.38],
  skerry = [-6.98, 49.42]
const canary = [-17.96, 27.18],
  verde = [-17.96, 14.49],
  liberia = [-8.22, 3.49]
const guinea = [-2.7, 4.16],
  benguela = [11.05, -23.52],
  thames = [1.76, 51.4]
lane(tagus, [-9.79, 40], finisterre, ushant, [-2.62, 49.94], [0.1, 50.49], dover)
lane(dover, thames, 'london')
lane('amsterdam', [3.16, 51.79], thames)
lane('amsterdam', [3, 51.72], dover)
lane(ushant, skerry, ireland, [-12.95, 55.25], iceland, [-22.68, 64.25], 'reykjavik')
lane(iceland, [-13.2, 56.55], finisterre)
const orkney = [1.25, 55.1]
lane(thames, [2.21, 53.39], orkney, [-2.91, 59.56], [-8.3, 60.68], iceland)
lane('amsterdam', [4.09, 53.17], orkney)
lane(tagus, canary, verde, [-17.57, 14.42], 'dakar')
lane(sagres, [-12.77, 32.85], [-14.84, 27.58], [-16.72, 25.84], [-17.82, 21.19], verde)
lane(verde, [-15.49, 9.1], liberia, guinea, 'accra')
lane(guinea, benguela, table)
lane(verde, [-6.7, -10.35], table)
lane(liberia, [6.75, -18.81], table)

// Western Atlantic. Separate passages through the Antilles and Bahamas.
const mass = [-70.06, 42.29],
  banks = [-57.86, 41.85],
  hatteras = [-74.04, 34.87]
const bahamas = [-78.73, 27.82],
  florida = [-80.52, 24.14],
  cuba = [-82.45, 23.48]
const windward = [-74.12, 19.95],
  bahia = [-74.94, 17.5],
  antilles = [-60.52, 14.78]
const caribe = [-76.55, 11.26],
  colon = [-79.93, 9.44],
  recife = [-34.1, -7.5]
lane('boston', [-70.79, 42.34], mass, banks, ireland)
lane(banks, [-49, 47.1], iceland)
lane(banks, skerry)
lane(
  mass,
  [-69.38, 41.67],
  [-69.7, 40.61],
  hatteras,
  bahamas,
  [-79.7, 26.43],
  [-79.96, 25.04],
  florida,
  cuba,
  'havana'
)
lane(mass, [-68.56, 41.25], finisterre)
lane(mass, [-68.56, 41.25], tagus)
lane(tagus, [-63.35, 27.78], bahamas)
lane(canary, [-65.73, 25.32], bahamas)
lane(verde, [-25.6, 13.16], antilles)
lane(tagus, antilles)
lane(mass, [-69.21, 41.45], antilles)
lane(mass, [-69.21, 41.45], [-55, 16], [-35.14, -4.14], recife)
lane(
  mass,
  [-69.38, 41.67],
  [-69.83, 40.4],
  [-71.2, 22.35],
  [-72.1, 20.55],
  windward,
  bahia,
  caribe,
  'cartagena'
)
lane(antilles, [-61.3, 14.98], [-65.96, 14.8], [-73.1, 13.1], caribe)
lane(antilles, [-61.31, 14.94], [-66.82, 15.22], bahia)
lane(
  'cartagena',
  [-79.31, 9.87],
  colon,
  [-81.96, 14.78],
  [-85.29, 19.4],
  [-85.32, 22.08],
  [-83.35, 23.33],
  cuba
)
lane(colon, caribe)
lane(antilles, [-58.49, 9.22], [-49.15, 2.9], [-35.14, -4.14], recife)
lane(verde, recife)
lane(canary, recife)
lane(guinea, recife)

// South America. Round Cape Horn in either direction until Panama opens.
const janeiro = [-43.08, -23.28],
  plata = [-55.18, -35.29]
const hornWest = [-76.5, -56.81],
  hornEast = [-66.48, -56.54]
const chile = [-75.8, -40.3],
  peru = [-77.83, -12.51]
const balboa = [-79.55, 8.91],
  panama = [-79.6, 6.79],
  cocos = [-87.84, 9.51]
lane(recife, [-36.18, -14.85], [-39.27, -20.38], [-41.69, -23.31], janeiro, 'rio')
lane(janeiro, [-47.63, -28.86], [-53.63, -35.32], plata, [-57.26, -35.01], 'buenos')
lane(
  plata,
  [-61.04, -43.05],
  [-64.64, -53.13],
  [-63.35, -55.2],
  hornEast,
  hornWest,
  [-76.98, -51.35],
  chile
)
lane(janeiro, table)
lane(plata, goodHope)
lane(hornEast, goodHope)
lane(chile, [-74.3, -34.51], 'valparaiso')
lane('valparaiso', [-72.43, -27.55], [-73.84, -17.24], peru, 'lima')
lane(peru, [-82, -4.54], [-81.43, 2.97], panama, [-79.45, 8.46], balboa)
connect(2, colon, [-79.93, 9.24], [-79.72, 9.13], balboa)
lane(panama, [-80.55, 6.88], [-82.64, 7.04], cocos, [-96, 14.42], 'acapulco')
lane(peru, [-82.7, -4.45], cocos)
lane(chile, [-85.07, -20.31], cocos)
lane(chile, [-85.6, -16.2], 'acapulco')

// North and central Pacific. The interpolation follows minor great-circle
// arcs, including across the date line. No artificial map edge at 180°.
const baja = [-111.42, 21.82],
  golden = [-123.3, 37.39]
const oahu = [-158.04, 20.96],
  hawaii = [-155.8, 18.1],
  japan = [141.83, 33.5]
const northPacific = [158.25, 42.21],
  mariana = [140.2, 18.58],
  ryukyu = [131.84, 27.29]
lane('acapulco', [-104.83, 17.86], baja, [-115.59, 26.8], [-121.8, 34.35], golden, 'sf')
lane(golden, [-142, 45.4], northPacific, japan)
lane(golden, [-156.89, 21.73], [-157.51, 21.14], 'honolulu', oahu, [178.8, 24.46], japan)
lane(oahu, [-158.5, 19.6], hawaii, baja)
lane(hawaii, 'acapulco')
lane(hawaii, cocos)
lane(hawaii, peru)
lane(baja, [-89.59, -6.02], peru)
lane(baja, [-100.7, -4.1], chile)
lane(hawaii, 'valparaiso')
lane(oahu, [175.2, 22.8], ryukyu)
lane(oahu, [174.2, 18.53], mariana)
lane(mariana, [150.14, 27.36], northPacific)
lane(kyushu, [129.71, 29.28], [133.68, 30.77], japan)
lane(kyushu, [129.32, 29.69], ryukyu, japan)
lane(bashi, [125.38, 20.37], ryukyu)
lane(bashi, [124.68, 20.25], mariana)

// Australasian passages via northern New Guinea, Torres Strait, the Coral
// Sea and the Great Australian Bight. Pacific approaches to New Zealand.
const papua = [147.39, 0.88],
  solomon = [154.01, -4.15],
  coral = [155.6, -18.6]
const brisbane = [154.82, -27.25],
  sydney = [151.7, -33.86],
  northCape = [173.31, -33.97]
const hauraki = [175.12, -36.47],
  fiji = [176.71, -19.6],
  tasman = [151.63, -39.87]
const leeuwin = [114.04, -35.46],
  bight = [133.69, -37.85],
  timor = [127.62, -10.73]
const flores = [119.08, -6.42],
  arafura = [138.76, -10.02],
  torres = [142.55, -10.36]
lane(
  bashi,
  [126.34, 17.93],
  [135.2, 8.82],
  papua,
  [153.27, -2.82],
  solomon,
  [153.47, -6.83],
  [154.23, -9.42],
  coral
)
lane(ryukyu, [136.05, 14.02], papua)
lane(mariana, papua)
lane(oahu, [177.7, -13.9], [176.16, -16.91], fiji, northCape, [174.83, -35.27], hauraki, 'auckland')
lane(fiji, brisbane)
const tonga = [-175.25, -20.06]
lane(sydney, [172.88, -26.23], tonga, [-148.15, 12.76], golden)
lane(hauraki, tonga)
lane(fiji, [175.06, -35.43], hauraki)
lane(coral, brisbane, [153.88, -31.75], sydney, 'sydney')
lane(brisbane, northCape)
lane(sydney, northCape)
lane(hauraki, [176.54, -36.14], [179.05, -37.52], 'valparaiso')
lane(fiji, peru)
lane(java, [113.14, -5.19], flores, [123.11, -7.15], [126.22, -7.45], [130.37, -8.3], arafura)
lane(arafura, [141.94, -10.22], torres, [143.54, -10.42], [146.47, -14.32], coral)
lane(arafura, timor, [115.21, -18.7], [111.95, -22.81], leeuwin)
lane(southJava, leeuwin, bight, [141.72, -39.03], [145.26, -39.52], [148.58, -39.51], tasman, sydney)
// Mindoro and Sibutu passages connect Manila to the southbound lanes.
const celebes = [121.86, 3.72],
  banda = [127.41, -6.66]
lane(mindoro, [120.67, 12.13], [120.42, 10.1], [119.47, 6.52], [119.56, 4.82], celebes)
lane(celebes, [119.59, 2.09], [118.03, -2.55], flores)
lane(
  celebes,
  [125.88, 2.48],
  [126.65, -2.13],
  [127.5, -3.28],
  banda,
  [130.1, -6.27],
  [132.38, -6.47],
  [133.67, -8.45],
  arafura
)
lane(banda, [128.67, -7.54], [128.48, -9.39], timor)
lane(reunion, leeuwin)
lane(agulhas, [72.08, -41.5], leeuwin)
lane(agulhas, [81.17, -47.16], [148.59, -44.8], tasman)
lane(tasman, [163.62, -49.32], [175.71, -49.62], hornWest)

// Dijkstra per source and canal state. Trees are shared between queries for
// destination cards and map overlays, while returned point arrays are fresh.
const trees = new Map()
function shortest(start, era) {
  const key = start + ':' + era
  if (trees.has(key)) return trees.get(key)
  const origin = harbors.get(start)
  const best = new Map([[origin, { length: 0 }]])
  const queue = new Set([origin])
  while (queue.size) {
    let current
    for (const point of queue) {
      if (!current || best.get(point).length < best.get(current).length) current = point
    }
    queue.delete(current)
    for (const { next, length, minEra } of graph.get(current)) {
      if (minEra > era) continue
      const candidate = best.get(current).length + length
      if (!best.has(next) || candidate < best.get(next).length) {
        best.set(next, { length: candidate, previous: current })
        queue.add(next)
      }
    }
  }
  trees.set(key, best)
  return best
}

function unit([lon, lat]) {
  return [
    Math.cos(lon * rad) * Math.cos(lat * rad),
    Math.sin(lon * rad) * Math.cos(lat * rad),
    Math.sin(lat * rad),
  ]
}
function appendArc(out, destination) {
  const start = out[out.length - 1]
  const theta = angle(start, destination)
  const count = Math.ceil(theta / rad)
  if (count > 1) {
    const a = unit(start),
      b = unit(destination)
    for (let i = 1; i < count; i++) {
      const u = Math.sin(theta * (1 - i / count)),
        v = Math.sin((theta * i) / count)
      const x = a[0] * u + b[0] * v,
        y = a[1] * u + b[1] * v,
        z = a[2] * u + b[2] * v
      out.push([Math.atan2(y, x) / rad, Math.atan2(z, Math.hypot(x, y)) / rad])
    }
  }
  out.push([...destination])
}

export function route(fromId, toId, era = 0) {
  if (!harbors.has(fromId) || !harbors.has(toId)) throw new RangeError('Unknown harbor')
  const best = shortest(fromId, era >= 2 ? 2 : era >= 1 ? 1 : 0)
  const end = harbors.get(toId)
  const path = []
  for (let p = end; p; p = best.get(p).previous) path.push(p)
  const points = [[...path.pop()]]
  while (path.length) appendArc(points, path.pop())
  return { points, nm: Math.round(best.get(end).length * nmPerRadian) }
}
