// This module is also used by the LAN host. Never carry untrusted map metadata into a match.
const climates = { autumn: '秋林', alpine: '雪岭', dry: '戈壁' }
export const mapBounds = { base: 102, siteX: 148, siteZ: 84, mineX: 158, mineZ: 148, seed: 999999999 }

export function mineSites(map) {
  if (map.mines) return map.mines.map(([x, z]) => [x, z])
  return [
    [map.home - 55, 75],
    [map.away + 55, -75],
    [-137, -23],
    [137, 23],
  ]
}

const within = (x, max) => Number.isInteger(x) && Math.abs(x) <= max
const validPoints = (list, count, x, z) =>
  Array.isArray(list) &&
  list.length === count &&
  Array.from(list).every((p) => Array.isArray(p) && p.length === 2 && within(p[0], x) && within(p[1], z))
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const nameOf = (s) =>
  typeof s === 'string'
    ? Array.from(
        s
          .replace(/[<>\x00-\x1f\x7f"&'`\\/\u202a-\u202e\u2066-\u2069]/g, '')
          .trim()
          .replace(/\s+/g, ' '),
      )
        .slice(0, 22)
        .join('')
    : ''

export function mapIssue(m) {
  if (!m || typeof m !== 'object' || !nameOf(m.name)) return '请填写战区名称'
  if (typeof m.biome !== 'string' || !Object.hasOwn(climates, m.biome)) return '请选择秋林、雪岭或戈壁'
  if (!within(m.seed, mapBounds.seed) || m.seed < 1) return '种子需为 1 至 999999999 的整数'
  if (!within(m.home, mapBounds.base) || !within(m.away, mapBounds.base))
    return '基地横坐标应在 −102 至 102 米之间'
  if (!validPoints(m.sites, 3, mapBounds.siteX, mapBounds.siteZ)) return '需要三个有效的补给站坐标'
  if (m.mines !== undefined && !validPoints(m.mines, 4, mapBounds.mineX, mapBounds.mineZ))
    return '需要四个有效的矿区坐标'
  const mines = mineSites(m)
  const spots = [...m.sites, ...mines]
  for (let i = 0; i < spots.length; i++) {
    const point = spots[i],
      label = i < 3 ? '补给站 ' + 'ABC'[i] : '矿区 ' + (i - 2)
    if (i > 0 && i < 3 && point[0] - spots[i - 1][0] < 20)
      return '补给站 A、B、C 需由西向东排列，横向至少相隔 20 米'
    for (let j = 0; j < i; j++) {
      const gap = i < 3 ? 34 : j < 3 ? 24 : 26
      if (distance(point, spots[j]) < gap) return label + ' 与相邻据点至少要相隔 ' + gap + ' 米'
    }
    for (const [x, sign] of [
      [m.home, 1],
      [m.away, -1],
    ]) {
      const dx = (point[0] - x) * sign,
        z = point[1] * sign
      if (
        Math.hypot(dx, z - 110) < 48 ||
        Math.hypot(dx, z - 76) < 31 ||
        Math.hypot(dx + 35, z - 121) < 24 ||
        Math.hypot(dx + 45, z - 113) < 19 ||
        Math.hypot(dx - 30, z - 101) < 20 ||
        Math.hypot(dx + 25, z - 90) < 19
      )
        return label + ' 离' + (sign === 1 ? '南' : '北') + '方基地过近'
    }
  }
  return ''
}
export function normalizeMap(input) {
  if (mapIssue(input)) return null
  const { biome, seed, home, away, sites } = input
  return {
    i: -1,
    name: nameOf(input.name),
    biome,
    seed,
    home,
    away,
    sites: sites.map(([x, z]) => [x, z]),
    mines: mineSites(input),
    desc: '自定义战区 · ' + climates[biome] + ' · 3 座补给站，4 处矿区。',
  }
}
