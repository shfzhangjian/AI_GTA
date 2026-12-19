import { layout } from './sizes.js'
import * as T from 'three'
import { coverSites } from './cover.js'
import { mineSites } from './customMaps.js'
export const MAPS = [
  [
    '松林隘口',
    'autumn',
    315,
    -40,
    50,
    [-104, 26],
    [-2, -10],
    [102, -23],
    '谷地公路穿过林区，两翼都有通往敌后的土路。',
  ],
  ['白脊山麓', 'alpine', 456, 42, -70, [-102, 5], [18, 30], [85, -52], '覆雪高地包围中央盆地，沿东线快速推进。'],
  ['赤砂荒原', 'dry', 907, -75, 90, [-113, -52], [-28, 7], [81, 44], '开阔的戈壁滩适合远距离火力支援。'],
  [
    '落枫高地',
    'autumn',
    152,
    81,
    46,
    [-96, 35],
    [-42, -27],
    [92, 2],
    '两座基地同处东坡，西侧林道连接两处补给站。',
  ],
  ['霜石峡谷', 'alpine', 271, -63, -75, [-108, -9], [14, -26], [106, 28], '西线狭长，空中编队可越过高地突袭。'],
  [
    '灼日盆地',
    'dry',
    611,
    0,
    0,
    [-107, -33],
    [0, 4],
    [116, -16],
    '中线直通敌方大本营，抢占两翼补给站可扩充兵力。',
  ],
].map(([name, biome, seed, home, away, a, b, c, desc], i) => ({
  name,
  biome,
  seed,
  home,
  away,
  sites: [a, b, c],
  desc,
  i,
}))
export const clamp = (x, l, h) => Math.max(l, Math.min(h, x))
export const smooth = (l, h, x) => {
  x = clamp((x - l) / (h - l), 0, 1)
  return x * x * (3 - 2 * x)
}
export function rng(s) {
  return () => ((s = Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
}
function noiseFn(seed) {
  const r = rng(seed),
    n = Float32Array.from({ length: 65536 }, () => r() * 2 - 1)
  return (x, z) => {
    let a = Math.floor(x),
      b = Math.floor(z),
      u = x - a,
      v = z - b
    u *= u * (3 - 2 * u)
    v *= v * (3 - 2 * v)
    const j = (a & 255) + ((b & 255) << 8),
      k = ((a + 1) & 255) + ((b & 255) << 8)
    return (1 - v) * (n[j] * (1 - u) + n[k] * u) + v * (n[(j + 256) & 65535] * (1 - u) + n[(k + 256) & 65535] * u)
  }
}
export function survey(template, requestedSize) {
  const dimensions = layout(template, requestedSize)
  const { m, size, half, scale, shift } = dimensions
  const minerals = mineSites(m)
  const {
      home: p,
      away: e,
      sites: [a, b, c],
      seed,
    } = m,
    n = noiseFn(seed)
  const ridge = m.biome === 'alpine' ? 1.4 : m.biome === 'dry' ? 0.7 : 1
  const points = [
    [
      [p, half + 46],
      [p, 130 + shift],
      [p, 66 + shift],
      [b[0] + 12, b[1]],
      [e, -69 - shift],
      [e, -119 - shift],
      [e, -half - 46],
    ],
    [[-half - 45, a[1] - 10], a, [b[0] + 12, b[1]], c, [half + 45, c[1] + 12]],
    [[p, 107 + shift], [a[0] - 5, 60 * scale], a, [a[0] + 2, -86 * scale], [e, -106 - shift]],
    [[p, 116 + shift], [c[0] + 12, 58 * scale], c, [c[0] - 9, -85 * scale], [e, -99 - shift]],
  ]
  const paths = points.map((arr) =>
    new T.CatmullRomCurve3(arr.map(([x, z]) => new T.Vector3(x, 0, z))).getSpacedPoints(Math.round(90 * scale)),
  )
  const maskSize = size + 150,
    origin = maskSize / 2,
    roadDist = new Float32Array(maskSize * maskSize).fill(100)
  for (let i = 0; i < paths.length; i++)
    for (let j = 1; j < paths[i].length; j++) {
      const a = paths[i][j - 1],
        b = paths[i][j],
        dx = b.x - a.x,
        dz = b.z - a.z,
        l = dx * dx + dz * dz
      for (let z = Math.floor(a.z) - 27; z < a.z + 27; z++)
        for (let x = Math.floor(a.x) - 27; x < a.x + 27; x++) {
          const t = clamp(((x - a.x) * dx + (z - a.z) * dz) / l, 0, 1)
          const d = Math.sqrt((x - a.x - dx * t) ** 2 + (z - a.z - dz * t) ** 2) - (i === 0 ? 6 : 3.6)
          const idx = (z + origin) * maskSize + x + origin
          if (roadDist[idx] > d) roadDist[idx] = d
        }
    }
  function road(x, z) {
    return Math.abs(x) > half + 70 || Math.abs(z) > half + 70
      ? 100
      : roadDist[(Math.round(z) + origin) * maskSize + Math.round(x) + origin]
  }
  function base(x, z) {
    return Math.min(
      Math.hypot((x - p) * 0.95, z - (110 + shift)) - 37,
      Math.hypot(x - e, z + (110 + shift)) - 37,
      Math.hypot((x - p) * 1.04, z - (83 + shift)) - 20,
      Math.hypot((x - e) * 1.04, z + (83 + shift)) - 20,
      Math.hypot(x - p + 35, z - (121 + shift)) - 13,
      Math.hypot(x - e - 35, z + (121 + shift)) - 13,
    )
  }
  const coverPlots = coverSites(m, road)
  function clearance(x, z) {
    let d = Math.min(road(x, z), base(x, z))
    for (const q of m.sites) d = Math.min(d, Math.hypot(x - q[0], z - q[1]) - 10)
    for (const q of minerals) d = Math.min(d, Math.hypot(x - q[0], z - q[1]) - 11)
    for (const c of coverPlots)
      d = Math.min(d, Math.max(Math.abs(c.x - x) - c.w * 0.5, Math.abs(c.z - z) - c.d * 0.5) - 2.2)
    return d
  }
  function relief(x, z) {
    let edge = Math.max(Math.abs(x), Math.abs(z))
    let high = smooth(half - 18, half + 125, edge)
    const foundation = base(x, z)
    const mix = smooth(0, 30, foundation),
      wild = smooth(-2, 16, road(x, z)) * smooth(0, 5, foundation)
    let broad = n(x * 0.015, z * 0.015),
      fine = n(x * 0.054, z * 0.054),
      minor = n(x * 0.13, z * 0.13)
    return (
      (broad * 4.7 + fine * 0.7 + minor * 0.14) * mix * ridge +
      wild * (0.15 * fine + minor * 0.08 + mix * ridge * (2.7 + 4.5 * n(x * 0.033, z * 0.033))) +
      high * (61 + 40 * broad + 23 * n(x * 0.027, z * 0.027) + 6 * fine + 2 * minor + 48 * n(x * 0.006, z * 0.006))
    )
  }
  const deposits = minerals.map(([x, z]) => [x, z, relief(x, z)])
  // Grade the plots before instancing the terrain, including both walk-in trench ramps.
  const pads = coverPlots.map((c) => ({ ...c, grade: relief(c.x, c.z) }))
  function heightAt(x, z) {
    const native = relief(x, z)
    for (const point of deposits) {
      const dx = x - point[0],
        dz = z - point[1]
      if (Math.abs(dx) > 13 || Math.abs(dz) > 13) continue
      const d = dx * dx + dz * dz
      if (d < 169) return point[2] + (native - point[2]) * smooth(5, 13, Math.sqrt(d))
    }
    for (const pad of pads) {
      const dx = Math.abs(x - pad.x),
        dz = Math.abs(z - pad.z)
      if (dx > 13 || dz > 11) continue
      const edge = Math.max(dx - pad.w * 0.5, dz - pad.d * 0.5)
      if (edge >= 6) continue
      const grade = pad.grade + (native - pad.grade) * smooth(1.45, 6, edge)
      if (pad.kind === 'trench') return grade - 0.8 * (1 - smooth(1.25, 2.55, dz)) * (1 - smooth(5.4, 7.8, dx))
      return grade
    }
    return native
  }
  for (const c of coverPlots) c.y = heightAt(c.x, c.z)
  return { ...dimensions, paths, base, clearance, road, heightAt, n, coverPlots }
}
