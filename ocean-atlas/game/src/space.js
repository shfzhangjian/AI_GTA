// A deterministic field of dust with a subtle, oblique band of fractal nebulae.
export function starField(canvas, w, h, dpr) {
  canvas.width = w * dpr
  canvas.height = h * dpr
  const ctx = canvas.getContext('2d')
  ctx.scale(dpr, dpr)
  let s = 27118
  const random = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
  const table = new Float32Array(65536).map(random)
  const noise = (x, y) => {
    const i = Math.floor(x),
      j = Math.floor(y),
      k = (i + j * 256) & 65535
    let u = x - i,
      v = y - j
    u *= u * (3 - 2 * u)
    v *= v * (3 - 2 * v)
    return (
      (table[k] * (1 - u) + table[(k + 1) & 65535] * u) * (1 - v) +
      (table[(k + 256) & 65535] * (1 - u) + table[(k + 257) & 65535] * u) * v
    )
  }
  const tile = document.createElement('canvas'),
    cw = (tile.width = Math.ceil(w / 2)),
    ch = (tile.height = Math.ceil(h / 2))
  const mini = tile.getContext('2d'),
    b = mini.createImageData(cw, ch)
  for (let y = 0; y < ch; y++)
    for (let x = 0; x < cw; x++) {
      let sum = 0
      for (let k = 1; k < 192; k *= 2)
        sum += Math.pow(k, -0.48) * noise((x * k) / 120 + 17, (y * k) / 120 + 3)
      const haze = Math.exp(-Math.pow((y / ch + (x / cw) * 0.72 - 0.89 + 0.25 * (sum - 1.45)) * 4, 2))
      const t = Math.max(0, sum - 0.68) ** 2 * (0.85 + haze * 5.1),
        idx = (x + y * cw) * 4
      b.data[idx] = 2 + t * 0.77
      b.data[idx + 1] = 7 + t * 2.23
      b.data[idx + 2] = 16 + t * 4.12
      b.data[idx + 3] = 255
    }
  mini.putImageData(b, 0, 0)
  ctx.drawImage(tile, 0, 0, w, h)
  for (let i = 0; i < w * h * 0.0024; i++) {
    const x = random() * w,
      y = random() * h,
      bright = random() ** 4,
      r = random() * 0.4 + 0.24 + bright * 0.46
    ctx.fillStyle =
      'rgba(' + (random() < 0.81 ? '185,218,254' : '255,223,171') + ',' + (0.15 + bright * 0.78) + ')'
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
    if (bright > 0.935) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 7)
      g.addColorStop(0, '#cceeffee')
      g.addColorStop(0.16, '#83c9ff66')
      g.addColorStop(1, '#2667f100')
      ctx.fillStyle = g
      ctx.fillRect(x - r * 7, y - r * 7, r * 14, r * 14)
      if (bright > 0.976) {
        ctx.fillStyle = '#bee3ff88'
        ctx.fillRect(x - 4, y, 8, 0.45)
        ctx.fillRect(x, y - 4, 0.45, 8)
      }
    }
  }
}
