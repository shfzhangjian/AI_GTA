// Shared height field. Positions are metres in a right handed, Y-up world.
const { sin, cos, pow, abs, floor, imul, max, min } = Math
const unit = (n) => min(1, max(0, n))
export function smooth(a, b, n) {
  const f = unit((n - a) / (b - a))
  return f * f * (3 - 2 * f)
}
function point(ix, iz) {
  let n = imul(ix, 73856093) ^ imul(iz, 19349663) ^ 68216137
  n = imul(n ^ (n >>> 15), 0x45d9f3b)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}
export function noise(x, z) {
  const i = floor(x),
    j = floor(z)
  x -= i
  z -= j
  x *= x * (3 - 2 * x)
  z *= z * (3 - 2 * z)
  return (
    (point(i, j) * (1 - x) + point(i + 1, j) * x) * (1 - z) +
    (point(i, j + 1) * (1 - x) + point(i + 1, j + 1) * x) * z
  )
}

// Track, firing solutions and scenery share this continuous height field.
// A flat 120 metre staging area gives way to the shallow grades of the road.
export function height(map, x, z) {
  const side = abs(x),
    d = max(side, abs(z))
  if (d <= 60) return 0
  const patch = noise((x + 370) / 167, z / 172)
  const grain = noise(x / 39, z / 49)
  const fold = noise(x / 329 + map, z / 277)
  const field = smooth(0, 174, side)
  let h = ((fold - 0.5) * 24 + (patch - 0.5) * 12 + (grain - 0.5) * 1.7) * (0.37 + 0.63 * field)
  if (map === 1) h += smooth(110, 790, side) * (7 + 10 * noise(x / 225, z / 206))
  if (map === 2) h += smooth(50, 998, side) * (13 + 22 * noise(x / 243, z / 310))
  if (d < 1500) return h * smooth(60, 148, d)
  // High ridges clothe the distant horizon outside the playable 3 km square.
  const ridges = pow(1 - abs(2 * noise(x / 534, z / 412) - 1), 2)
  const mountain =
    map === 1
      ? 169 + 255 * smooth(0.32, 0.57, fold) + grain * 14 + patch * 47
      : map === 2
        ? 240 + 395 * fold + 510 * ridges + grain * 69
        : 75 + 128 * fold + 96 * ridges + 32 * patch
  if (map === 0 && x < -1500) return h - (h + 52) * smooth(1502, 1850, side)
  const foothill = 1500 + 308 * noise(x / 378, z / 464)
  return h + smooth(foothill, foothill + 532 + 186 * fold, d) * mountain
}
const storage = new Map()
export function obstacles(map) {
  if (storage.has(map)) return storage.get(map)
  let seed = 2601 + map
  const random = () => (seed = (imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const data = []
  for (let i = 0; i < 108; i++) {
    let x, z, r, h
    const style = i % 6
    do {
      x = (i % 2 ? 1 : -1) * (88 + random() ** 1.68 * 1268)
      z = (random() - 0.5) * 2780
      r = style < 2 ? 6.4 : style === 2 ? 4.5 : style === 3 ? 5.3 : 4 + random() * 7
      h = style < 2 ? 8.8 : style === 2 ? 4.8 : style === 3 ? 2.28 : r * (map === 1 ? 2.5 : 0.94)
    } while (data.some((o) => (o.x - x) ** 2 + (o.z - z) ** 2 < (r + o.r + 32) ** 2))
    data.push({ x, z, r, h })
  }
  storage.set(map, data)
  return data
}
