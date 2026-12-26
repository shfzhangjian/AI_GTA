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
export function river(z) {
  return (800 * sin(z / 2400) * cos(z / 3600) + 180 * sin(z / 1300)) * (1 - smooth(3000, 5900, z))
}
export function coast(x, z) {
  return (
    min(
      x + 2280 + 800 * sin(z / 2400) + 335 * sin(z / 800),
      z + 2350 + 600 * sin(x / 1500) + 240 * sin(x / 570),
    ) +
    220 * (noise(x / 340, z / 340) - 0.5)
  )
}
export function height(map, x, z) {
  const ax = abs(x),
    az = abs(z - 8500),
    field = max(ax - 560, az - 1730)
  if (field <= 0) return 20
  const warp = noise(x / 1400, z / 1400) - 0.5
  const grain = noise(x / 350, z / 350)
  const valley = abs(x - river(z))
  let h
  if (map === 1) {
    const side = valley + warp * 410 + grain * 85
    const cliff = smooth(520, 1310, side)
    const mesa = noise(x / 2800, z / 2800)
    h =
      8 +
      smooth(130, 500, valley) * (18 + 44 * grain + 63 * warp) +
      cliff * (690 + 460 * mesa + 360 * warp + 169 * grain) +
      smooth(1550, 4600, side) *
        smooth(0.28, 0.58, noise(x / 1820, z / 1620)) *
        (235 + 850 * mesa + 184 * grain)
  } else if (map === 2) {
    const v = abs(x - 1.25 * river(z))
    const crease = abs(noise(x / 2300 + warp * 0.31, z / 2000) * 2 - 1)
    const ridge = pow(1 - crease, 2.6)
    const fold = 1 - abs(noise(x / 920, z / 830) * 2 - 1)
    const lift = noise(x / 4270, z / 4840)
    h =
      76 +
      smooth(380, 2990, v) *
        (450 + ridge * (820 + 1570 * lift) + fold * fold * 520 + grain * 290 + warp * 630) +
      smooth(50, 620, v) * (80 + 140 * grain + 75 * warp) +
      182 * noise(x / 2780, z / 1400)
  } else {
    const d = coast(x, z)
    h =
      d < 0
        ? max(-120, d * 0.09)
        : d * 0.035 * (1 - smooth(120, 420, d)) +
          smooth(60, 1280, d) *
            (17 +
              pow(noise(x / 2300, z / 2150), 2.8) * (490 + 830 * smooth(3100, 7400, ax)) +
              49 * grain +
              50 * warp +
              42 * noise(x / 640, z / 700))
  }
  return 20 + (h - 20) * smooth(0, map === 0 ? 720 : 1380, field)
}
