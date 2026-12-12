export const tau = Math.PI * 2,
  { sin, cos, hypot, min, max, abs } = Math
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export function random(seed) {
  return (a = 0, b = 1) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return a + (seed / 4294967296) * (b - a)
  }
}
function smooth(a, b, v) {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const merge = (a, b, k) => max(a, b) + k * 0.25 * clamp(1 - abs(a - b) / k) ** 2
export const isles = [
  [-26, 2, 30, 38],
  [-15, -27, 21, 17],
  [3, -35, 11, 9],
  [56, -37, 11, 8],
  [40, 21, 9, 8],
  [-48, 51, 10, 9],
  [-53, -49, 7, 10],
]
export function terrain(x, z) {
  let d = -200
  for (let [a, b, w, h] of isles) d = merge(d, (1 - hypot((x - a) / w, (z - b) / h)) * min(w, h), 5)
  d += 0.54 * sin(z * 0.44 + x * 0.12) + 0.46 * sin(x * 0.53 - z * 0.19) + 0.2 * sin(1.32 * x + 0.48 * z)
  const m =
    0.5 * sin(x * 0.68 + z * 0.26) * cos(z * 0.45 - x * 0.11) +
    0.29 * sin(z * 1.12 + x * 0.54) +
    0.16 * cos(z * 1.29 - x * 1.4)
  if (d < 0)
    return (
      max(-14.5, -0.176 * -d - 0.53 * max(-d - 2, 0) * smooth(1, 10, -d)) +
      (1.5 * m + 1.25 * sin(x * 0.31) * cos(z * 0.27)) * smooth(2, 11, -d)
    )
  return 0.154 * d + 0.055 * m + smooth(6, 19, d) * (3.3 + 2.4 * sin(x * 0.21) * cos(z * 0.16) + m * 1.13)
}
export const obstacles = [],
  scenery = [],
  resources = [],
  schools = []
const rng = random(93818),
  pick = (a) => a[Math.floor(rng(0, a.length))]
function item(name, x, z, s = 1, r = rng(0, tau), oy = 0, tilt = 0) {
  const y = terrain(x, z) + oy
  scenery.push({ name, x, y, z, s, r, tilt })
  const radius = { Palm: 0.28, PalmTall: 0.32, Cliff: 1.84, Rock: 0.65, Banana: 0.18 }[name]
  if (radius && s * radius > 0.16 && y + s > 0.1)
    obstacles.push([x, z, radius * s, y + (name === 'Rock' ? 1.05 : 6) * s])
}
function grove(x, z, r, s = 1) {
  item('Palm', x, z, s, r)
  for (let i = 0; i < 6; i++)
    item(pick(['Bush', 'Fern', 'Grass', 'Grass', 'Flower']), x + rng(-1, 1), z + rng(-1, 1), rng(0.65, 1.05))
}
// Shoreline and the two headlands
grove(-4.05, -2, -0.12, 0.94)
grove(-4.9, -9, 1, 0.83)
grove(-2.15, -16, 0.4, 0.91)
grove(1, -21, 0.35, 1.02)
grove(8, -30, 0.15, 1)
for (let [x, z, s] of [
  [-6, -4, 1.35],
  [-3.72, -0.75, 0.75],
  [-4.08, -2.9, 1.1],
  [-3.2, -11.5, 0.98],
  [2, -24, 1.1],
  [8.8, -27.5, 1.65],
  [10.6, -27.5, 1.25],
  [11, -28.7, 2.05],
  [2, -17, 0.47],
  [2.63, -17.7, 0.9],
  [4.28, -18.55, 0.64],
  [3.5, -19.44, 0.38],
  [6.52, -12.4, 1.22],
  [7.4, -13, 0.92],
])
  item('Rock', x, z, s)
for (let [x, z, s] of [
  [-17, -19, 2.6],
  [-14, -22, 2.9],
  [-10, -27, 2.2],
  [-9, -23, 1.25],
  [-8, -15, 1.41],
  [-17, 14, 2.35],
  [-36, -11, 2.33],
  [-39, 10, 2.4],
  [-8, -33, 2.56],
  [-2, -36, 2.13],
  [1, -35, 1.4],
  [54, -38, 2.05],
  [58, -38, 1.72],
  [50, -37, 1.6],
  [40, 22, 1.6],
  [-48, 52, 1.8],
  [-53, -49, 1.73],
]) {
  item('Cliff', x, z, s, undefined, -0.42 * s)
  for (let i = 0; i < 7; i++) {
    let a = rng(0, tau),
      u = x + s * 2.05 * sin(a),
      v = z + s * 2.05 * cos(a)
    if (terrain(u, v) > 0.4) item(pick(['Banana', 'Rock', 'Bush', 'PalmTall']), u, v, rng(0.7, 1.36))
  }
}
for (let i = 0; i < 1200; i++) {
  let x = rng(-58, 55),
    z = rng(-57, 59),
    y = terrain(x, z)
  if (y < 0.93 || (x > -5.4 && x < 8 && z > -22 && z < 6)) continue
  let n = pick(['PalmTall', 'Palm', 'Palm', 'Banana', 'Banana', 'Bush', 'Bush', 'Rock', 'Fern'])
  item(n, x, z, rng(0.65, 1.26))
  for (let j = 0; j < 3; j++)
    item(
      pick(['Bush', 'Fern', 'Grass', 'Grass', 'Grass', 'Flower']),
      x + rng(-1.7, 1.7),
      z + rng(-1.7, 1.7),
      rng(0.66, 1.32),
    )
}
for (let i = 0; i < 78; i++) {
  let z = rng(-22, 3),
    x = rng(-7.7, -3.6) + max(0, -z - 12) * 0.43
  item(pick(['Bush', 'Fern', 'Grass', 'Grass', 'Flower', 'Flower', 'Banana']), x, z, rng(0.6, 1.2))
}
for (let i = 0; i < 1600; i++) {
  let x = rng(-59, 57),
    z = rng(-54, 60),
    y = terrain(x, z)
  if (y > -0.1 && y < 1.5) item('Pebbles', x, z, rng(0.34, 1.16))
  if (y < -0.28 && y > -2.35) item('Starfish', x, z, rng(0.65, 1.2))
}
for (let i = 0; i < 85; i++) {
  let x = rng(-4.5, 5),
    z = rng(-22, 5)
  if (hypot(x, z) < 1.05) continue
  item('Pebbles', x, z, rng(0.22, 0.76))
}
for (let [x, z] of [
  [3, -2.4],
  [3.8, -2.63],
  [2.4, -7],
  [3.6, 0.92],
  [2.95, -10.4],
])
  item('Starfish', x, z, 0.75)
item('Wreck', 23, -33, 0.92, -0.48, -terrain(23, -33) - 0.64, -0.205)
for (let i = 0; i < 10; i++) {
  let x = 23 + sin(i) * rng(3, 8),
    z = -33 + cos(i) * rng(3, 7)
  item('Rock', x, z, rng(1.2, 3))
}
export function addResource(name, x, z) {
  resources.push({ name, x, y: terrain(x, z), z, s: 1, r: rng(-0.64, 0.64) })
}
for (let [x, z] of [
  [-1.68, -3.37],
  [0.65, -8.2],
  [-1, -12.54],
  [3.45, -21.2],
  [-2, 5],
  [0.26, 10],
])
  addResource('Wood', x, z)
for (let [x, z] of [
  [1.26, -4.73],
  [-2.75, -6.54],
  [0.83, -13.3],
  [3.1, -18.85],
  [-0.75, 6],
])
  addResource('Stone', x, z)
for (let [x, z] of [
  [-2.67, -2.22],
  [-2.1, -9.7],
  [-1.1, -16.7],
  [-4, 9],
])
  addResource('Coconut', x, z)
for (let i = 0; i < 1250; i++) {
  const x = rng(-56, 57),
    z = rng(-55, 60),
    y = terrain(x, z)
  if (y > 0.19 && y < 1.51 && (x < -6 || x > 6 || z > 6 || z < -22))
    addResource(pick(['Wood', 'Wood', 'Stone', 'Coconut']), x, z)
}
for (let [x, z] of [
  [11, -5],
  [14, -10],
  [12, 2],
  [16, -2],
  [12, -16],
  [17, -20],
  [10, 7],
])
  addResource('Oyster', x, z)
for (let i = -7; i < 510; i++) {
  let x = i < 0 ? resources[resources.length + i].x + 1 : rng(-66, 68),
    z = i < 0 ? resources[resources.length + i].z - 1 : rng(-68, 65),
    y = terrain(x, z)
  if (y > -2.5 || y < -13.8) continue
  if (i >= 0 && rng() < 0.16) addResource('Oyster', x, z)
  item('Rock', x, z, rng(0.68, 2.29), undefined, -0.19)
  for (let j = 0; j < 6; j++) {
    let u = x + rng(-1.86, 1.86),
      v = z + rng(-1.96, 1.96)
    if (terrain(u, v) < -1.85)
      item(
        pick(['Coral', 'Fan', 'Tube', 'Kelp', 'Kelp', 'Starfish', 'Coral']),
        u,
        v,
        rng(0.66, 1.35),
        undefined,
        -0.16,
      )
  }
}
for (let [name, x, z, n] of [
  ['Turtle', 12, -5, 1],
  ['Tang', 12, -8, 8],
  ['Clownfish', 12, -2, 6],
  ['Manta', 21, -9, 1],
  ['Butterflyfish', 15, -14, 7],
  ['Jellyfish', 17, 3, 3],
  ['Shark', 25, 3, 1],
  ['Turtle', 17, -17, 2],
]) {
  schools.push({ name, x, z, n })
}
for (let i = 0; i < 128; i++) {
  let x = rng(-64, 65),
    z = rng(-62, 67)
  if (terrain(x, z) < -4.6) {
    let name = pick(['Turtle', 'Manta', 'Tang', 'Butterflyfish', 'Clownfish', 'Jellyfish', 'Shark'])
    schools.push({ name, x, z, n: name.endsWith('fish') || name === 'Tang' ? 7 : name === 'Jellyfish' ? 3 : 1 })
  }
}

// The surface cache is separate from indexed beach resources, so existing saves keep their pickup IDs.
export const salvage = { name: 'Cargo', x: 19, y: 0.08, z: -26, r: -0.28 }

// Additional pickups are appended, keeping the original save-file indices stable.
for (let [x, z] of [
  [-3.45, -5.65],
  [-3.82, -12.2],
  [-3.34, 3.1],
  [-2.8, 11],
  [-6.77, 17],
  [48, -33],
  [37, 17],
  [-45, 46],
  [-50, -44],
]) {
  item('Bamboo', x, z, 1.07)
}
for (let [x, z] of [
  [-1.4, -5.44],
  [-1.19, -10.78],
  [-1.72, 2.67],
  [0.68, 8.02],
  [-3.2, 14.5],
  [-1, -18.12],
  [48, -33],
  [48, -36],
  [35.2, 17],
  [34, 20],
  [-43, 46],
  [-42, 49],
  [-49, -45],
  [-50, -43],
]) {
  addResource('BambooBundle', x, z)
}
