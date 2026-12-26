import { clamp, V } from './airframe.js'
import { rand } from '../paper.js'
import { visible } from './combat.js'

const tau = Math.PI * 2
let history = [],
  trails = new Map(),
  lastHit = -2
export function resetEffects() {
  history = []
  trails.clear()
  lastHit = -2
}
const swatches = new Map()
// Individual dry-pencil drawings, stamped into the world at the actual simulated
// position of a burst. Seeded per swatch so lines never crawl between frames.
export function stamp(kind) {
  if (swatches.has(kind)) return swatches.get(kind)
  const c = document.createElement('canvas'),
    g = c.getContext('2d'),
    r = rand(kind.length * 7967)
  c.width = c.height = 192
  g.translate(96, 96)
  let pal = {
    explosion: ['#ac3627', '#f2641e', '#ffcc28', '#fff5ab'],
    hit: ['#be3d1d', '#fca921', '#ffe756', '#fffcec'],
    pop: ['#cd2929', '#fe5b30', '#ffd541', '#fff1ce'],
    smoke: ['#575669', '#7f8495', '#bbb8b0', '#dbd9c9'],
    mist: ['#a3adc3', '#e3ebea', '#fffcf1', '#fffde7'],
    flare: ['#d66222', '#ffba21', '#fff8a6', '#fffef7'],
  }[kind]
  const puff = kind === 'smoke' || kind === 'mist'
  for (let i = 0; i < 4; i++) {
    g.save()
    g.rotate(i * 2.04)
    g.strokeStyle = pal[0]
    g.lineWidth = 1.7
    g.fillStyle = pal[i]
    g.beginPath()
    for (let j = 0; j < 48; j++) {
      const a = (tau * j) / 48,
        rad =
          (puff
            ? (1 - 0.2 * Math.sin(a * 7) + r() * 0.14) * 0.75
            : j % 2
              ? 0.8 + r() * 0.34
              : 0.3 + r() * 0.16) *
          (81 - i * 17)
      g.lineTo(Math.cos(a) * rad, Math.sin(a) * rad)
    }
    g.closePath()
    g.fill()
    g.stroke()
    g.clip()
    for (let j = 0; j < 480; j++) {
      g.globalAlpha = 0.09 + r() * 0.52
      g.strokeStyle = j % 4 ? '#fffef0' : pal[0]
      g.lineWidth = 0.55 + r() * 1.9
      let x = r() * 200 - 116,
        y = r() * 195 - 90
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x + 28, y - 17 - r() * 6)
      g.stroke()
    }
    g.restore()
  }
  swatches.set(kind, c)
  return c
}
export function effects(ctx, sim, events, project, F, f) {
  const { time, player: p } = sim
  const screen = (kind, point, size, alpha, angle = 0) => {
    if (point.z < 2 || !point.on) return
    size = Math.min(innerHeight * 1.7, size)
    ctx.save()
    ctx.translate(point.x, point.y)
    ctx.rotate(angle)
    ctx.globalAlpha = clamp(alpha, 0, 1)
    ctx.drawImage(stamp(kind), -size / 2, -size / 2, size, size)
    ctx.restore()
  }
  for (const e of events) {
    if (e.type === 'hurt') lastHit = time
    if (['explosion', 'hit', 'pop', 'touchdown'].includes(e.type)) history.push({ ...e, time })
  }
  history = history.filter((e) => time - e.time < 2.4)
  const stroke = (a, b, w, col) => {
    if (a.z < 1 || b.z < 1) return
    ctx.strokeStyle = col
    ctx.lineWidth = w
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.lineTo(b.x, b.y)
    ctx.stroke()
  }
  function ribbon(id, at, kind, maxAge, thickness) {
    let list = trails.get(id)
    if (!list) {
      list = []
      trails.set(id, list)
    }
    const last = list.at(-1)
    if (last && time - last.t < 0.014) return
    const n = last && time - last.t < 0.32 ? Math.ceil((time - last.t) / 0.026) : 1
    for (let i = 1; i <= n; i++) {
      const pos = last ? V().lerpVectors(last.pos, at, i / n) : at.clone()
      const t = last ? last.t + ((time - last.t) * i) / n : time
      list.push({ pos, t, kind, maxAge, thickness })
    }
  }
  for (const a of sim.planes) {
    if (a.hp < a.maxHp * 0.48)
      ribbon(a.id + 'sm', a.pos.clone().addScaledVector(a.forward, -6), 'smoke', 2.2, 11)
    if (a.g > 4 || a.ab || a.pos.y > 2900) {
      for (let d of [-1, 1])
        ribbon(
          a.id + 'v' + d,
          a.pos
            .clone()
            .addScaledVector(a.right, d * (a.type === 'bomber' ? 14 : 5 + a.jet * 0.47))
            .addScaledVector(a.forward, -3.7),
          'vapor',
          0.75,
          0.114,
        )
    }
  }
  for (const m of sim.missiles) ribbon(m.id, m.pos, 'mist', 1.9, 1.44)
  for (const d of sim.flares) ribbon(d.id, d.pos, 'flare', 1.3, 0.76)
  for (let [id, list] of trails) {
    while (list.length && time - list[0].t > list[0].maxAge) list.shift()
    if (!list.length) {
      trails.delete(id)
      continue
    }
    if (!visible(sim.map, p.pos, list.at(-1).pos)) continue
    let a
    for (const item of list) {
      let k = (time - item.t) / item.maxAge,
        point = project(item.pos),
        w = clamp((F * item.thickness) / point.z, 1, 28)
      if (a && point.z > 1 && a.z > 1 && (point.on || a.on)) {
        const mist = item.kind === 'mist',
          vapor = item.kind === 'vapor'
        const dx = point.x - a.x,
          dy = point.y - a.y,
          len = Math.hypot(dx, dy)
        const rough = Math.sin(item.t * 81) * 0.17
        // A few parallel, broken strokes follow the world path. Avoid a broad
        // solid screen-space strip as the aircraft crosses a missile's wake.
        if (len > 0.2) {
          const t = Math.min(1, point.z / 14)
          const width = Math.max(0.85, Math.min(w * (mist ? 0.49 : 0.73), vapor ? 4 : 8)) * (1 + rough)
          ctx.globalAlpha = (1 - k) * (mist ? 0.38 : vapor ? 0.6 : 0.67) * t
          const col = item.kind === 'smoke' ? '#454856' : item.kind === 'flare' ? '#ffd130' : '#fffef3'
          stroke(a, point, width, col)
          for (let j = -1; j <= 1; j += 2) {
            const shift = ((j * 0.75 + rough) * width) / len
            const x = dy * shift,
              y = -dx * shift
            stroke(
              { x: a.x + x, y: a.y + y, z: a.z },
              { x: point.x + x * 0.6, y: point.y + y * 0.6, z: point.z },
              Math.max(0.54, width * 0.24),
              j < 0 ? '#b8c6da' : col,
            )
          }
          ctx.globalAlpha = 1
        }
      }
      if (item.kind === 'mist' || item.kind === 'smoke')
        screen(item.kind, point, w * (0.62 + 3.1 * k), 0.66 * (1 - k), item.t * 3)
      a = point
    }
  }
  for (let m of [...sim.missiles, ...sim.flares]) {
    if (!visible(sim.map, p.pos, m.pos)) continue
    const a = project(V().lerpVectors(m.prev, m.pos, f)),
      b = project(m.pos.clone().addScaledVector(m.vel, -0.009))
    stroke(a, b, 3.6, '#a8492c')
    stroke(a, b, 1.8, '#fff4ac')
    screen('flare', a, clamp((F * (m.kind ? 1.4 : 3.1)) / a.z, 6, m.kind ? 24 : 60), 1, m.id)
  }
  for (let b of sim.bullets) {
    const pt = V().lerpVectors(b.prev, b.pos, f)
    const a = project(pt)
    if (!a.on || a.z < 3 || !visible(sim.map, p.pos, pt)) continue
    const end = project(pt.addScaledVector(b.vel, -Math.min(0.022, b.age)))
    stroke(a, end, 3.65, b.team ? '#bd271f' : '#c66716')
    stroke(a, end, 1.8, b.team ? '#ffb167' : '#fff3a1')
  }
  for (let event of history) {
    const { pos, type } = event,
      t = time - event.time
    const a = project(pos),
      expl = type === 'explosion'
    if (a.z < 2 || !visible(sim.map, p.pos, pos)) continue
    const size = clamp(
      (F * (expl ? 105 : type === 'pop' ? 80 : type === 'hit' ? 16 : 7)) / a.z,
      7,
      innerHeight,
    )
    if (expl || type === 'touchdown') {
      for (let i = 0; i < 7; i++) {
        const q = project(
          pos.clone().add(V(Math.sin(i * 4) * t * 26, t * (10 + i * 4), Math.cos(i * 6) * t * 20)),
        )
        screen(
          type === 'touchdown' ? 'mist' : 'smoke',
          q,
          size * (0.24 + t * 0.54),
          0.83 - t * 0.4,
          i + t * 0.4,
        )
      }
    }
    if (t < 0.7 && type !== 'touchdown')
      screen(type, a, size * (0.58 + 1.5 * t), 1 - t / (type === 'hit' ? 0.19 : 0.7), (a.z % 1) * 0.04)
  }
  if (time - lastHit < 0.35) {
    ctx.fillStyle = 'rgba(200,35,20,' + (0.35 - time + lastHit) * 0.85 + ')'
    ctx.fillRect(0, 0, innerWidth, innerHeight)
  }
}
