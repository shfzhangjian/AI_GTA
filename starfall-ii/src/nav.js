import obstacles from './obstacles.json' with { type: 'json' }
import { clamp } from './data.js'
export { obstacles }
export const d = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const point = (x, z) => ({ x, z })
export const vec = (a, b) => {
  let s = d(a, b) || 1
  return point((b.x - a.x) / s, (b.z - a.z) / s)
}
export const along = (a, v, n) => point(a.x + n * v.x, a.z + n * v.z)
export const face = (a, b) => Math.atan2(b.x - a.x, b.z - a.z)
export const dir = (a) => point(Math.sin(a), Math.cos(a))
const w = 95,
  key = (x, z) => Math.round(x) + 47 + (Math.round(z) + 47) * w
const cells = Array.from({ length: w * w }, () => []),
  wall = new Uint8Array(w * w)
for (let o of obstacles) {
  let [x, z, r] = o
  for (let i = Math.max(-47, Math.floor(x - r - 2)); i <= Math.min(47, x + r + 2); i++)
    for (let j = Math.max(-47, Math.floor(z - r - 2)); j <= Math.min(47, z + r + 2); j++) {
      let k = key(i, j)
      cells[k].push(o)
      if (Math.hypot(x - i, z - j) < r + 0.66) wall[k] = 1
    }
}
const from = (k) => point((k % w) - 47, Math.floor(k / w) - 47)
export function move(a, x, z) {
  a.x = clamp(x, -46.9, 46.9)
  a.z = clamp(z, -46.9, 46.9)
  if (a.bridge) {
    let err = a.x + a.z - clamp(a.x + a.z, -11.68, 11.68)
    a.x -= err * 0.5
    a.z -= err * 0.5
    let diag = a.x - a.z - clamp(a.x - a.z, -91.5, 91.5)
    a.x -= diag * 0.5
    a.z += diag * 0.5
    return
  }
  for (let [u, v, r] of cells[key(a.x, a.z)] || []) {
    let dx = a.x - u,
      dz = a.z - v,
      l = Math.sqrt(dx * dx + dz * dz)
    if (l === 0) {
      a.x = u + r + 0.36
      a.z = v
    } else if (l < r + 0.36) {
      a.x = u + (dx * (r + 0.36)) / l
      a.z = v + (dz * (r + 0.36)) / l
    }
  }
  a.x = clamp(a.x, -46.9, 46.9)
  a.z = clamp(a.z, -46.9, 46.9)
}
export function clear(a, b) {
  if (a.bridge || b.bridge) return true
  const dx = b.x - a.x,
    dz = b.z - a.z,
    len2 = dx * dx + dz * dz
  if (len2 < 1e-8) return true
  // Look up local discs then test the segment itself. A segment may leave
  // a rock's clearance margin, but must never cut through the rock.
  const n = Math.ceil(Math.sqrt(len2) / 1.3)
  for (let i = 0; i <= n; i++) {
    for (const [x, z, r] of cells[key(a.x + (dx * i) / n, a.z + (dz * i) / n)] || []) {
      const sx = x - a.x,
        sz = z - a.z
      const t = clamp((sx * dx + sz * dz) / len2, 0, 1)
      if (t > 0 && (sx - t * dx) ** 2 + (sz - t * dz) ** 2 < (r + 0.36 - 1e-6) ** 2) return false
    }
  }
  return true
}

// Reuse scratch storage across searches. Paths themselves are copied out.
const nodes = w * w,
  prev = new Int32Array(nodes),
  costs = new Float64Array(nodes)
const scores = new Float64Array(nodes),
  heap = new Int32Array(nodes),
  places = new Int32Array(nodes)
const neighbors = [1, -1, w, -w, w + 1, w - 1, -w + 1, -w - 1]
let size = 0
function put(v) {
  let i = places[v] < 0 ? size++ : places[v]
  while (i > 0) {
    const j = (i - 1) >> 1
    if (scores[heap[j]] <= scores[v]) break
    heap[i] = heap[j]
    places[heap[i]] = i
    i = j
  }
  heap[i] = v
  places[v] = i
}
function take() {
  const first = heap[0],
    last = heap[--size]
  if (size) {
    let i = 0
    while (2 * i + 1 < size) {
      let j = 2 * i + 1
      if (j + 1 < size && scores[heap[j + 1]] < scores[heap[j]]) j++
      if (scores[heap[j]] >= scores[last]) break
      heap[i] = heap[j]
      places[heap[i]] = i
      i = j
    }
    heap[i] = last
    places[last] = i
  }
  places[first] = -2
  return first
}
export function path(a, b) {
  const dest = { x: b.x, z: b.z, bridge: a.bridge }
  move(dest, b.x, b.z)
  if (clear(a, dest)) return [dest]
  const start = key(a.x, a.z)
  let goal = key(dest.x, dest.z)
  if (wall[goal]) {
    let best = Infinity
    for (let x = -3; x <= 3; x++)
      for (let z = -3; z <= 3; z++) {
        const k = key(dest.x + x, dest.z + z)
        if (k < 0 || k >= nodes || wall[k]) continue
        const q = from(k),
          length = d(q, dest)
        if (length < best && clear(q, dest)) {
          goal = k
          best = length
        }
      }
  }
  const gx = goal % w,
    gz = Math.floor(goal / w)
  const estimate = (k) => {
    const x = Math.abs((k % w) - gx),
      z = Math.abs(Math.floor(k / w) - gz)
    return Math.max(x, z) + 0.41421356 * Math.min(x, z)
  }
  costs.fill(Infinity)
  places.fill(-1)
  size = 0
  let closest = start,
    best = Infinity
  costs[start] = 0
  scores[start] = estimate(start)
  put(start)
  while (size) {
    const k = take(),
      h = estimate(k)
    if (h < best) {
      best = h
      closest = k
    }
    if (k === goal) break
    for (const off of neighbors) {
      const j = k + off
      if (j < 0 || j >= nodes || wall[j] || places[j] === -2) continue
      const x = (j % w) - (k % w)
      if (Math.abs(x) > 1) continue
      const corner = x !== 0 && Math.abs(off) > 1
      if (corner && (wall[k + x] || wall[j - x])) continue
      const cost = costs[k] + (corner ? Math.SQRT2 : 1)
      if (cost >= costs[j]) continue
      if (k === start && !clear(a, from(j))) continue
      costs[j] = cost
      prev[j] = k
      scores[j] = cost + estimate(j)
      put(j)
    }
  }
  const steps = [],
    result = []
  for (let i = closest; i !== start; i = prev[i]) steps.push(from(i))
  while (steps.length) {
    if (clear(a, dest)) break
    let i = 0
    while (i < steps.length - 1 && !clear(a, steps[i])) i++
    a = steps[i]
    result.push(a)
    steps.length = i
  }
  if (clear(a, dest)) result.push(dest)
  return result
}
