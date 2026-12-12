import { ports } from './islands.mjs'
import { terrain, obstacles, clamp, sin, cos, tau, hypot } from './world.mjs'
export const distance = (a, b) => hypot(a.x - b.x, a.z - b.z)
const reefs = obstacles.filter(([x, z, w, top]) => top > 0.04 && terrain(x, z) < 0.5)
// Resolve the bow against the shore and the exposed wreck. A raft needs shallow water to float.
export function navigable(x, z, clearance = 0) {
  if (Math.abs(x) > 73 || Math.abs(z) > 73 || terrain(x, z) > -0.18 - 0.135 * clearance) return false
  if (Math.abs(x - 23) < 7 + clearance && Math.abs(z + 33) < 4.2 + clearance) return false
  for (let [u, v, r] of reefs)
    if (Math.abs(x - u) < r + 1.15 + clearance && hypot(x - u, z - v) < r + 1.15 + clearance) return false
  return true
}
export function nearby(p, rmin, rmax, allowed, heading = 0) {
  for (let r = rmin; r <= rmax; r += 0.32) {
    for (let i = 0; i < 48; i++) {
      const a = heading + (tau * Math.ceil(i / 2) * (i % 2 ? 1 : -1)) / 48,
        x = p.x + sin(a) * r,
        z = p.z - cos(a) * r
      if (allowed(x, z)) return { x, z, a }
    }
  }
}
export function shore(p) {
  return nearby(
    p,
    1.82,
    6.4,
    (x, z) => terrain(x, z) > 0.027 && !obstacles.some(([u, v, w]) => hypot(x - u, z - v) < w + 0.42),
    p.a,
  )
}
export function islandAt(p) {
  if (terrain(p.x, p.z) < 0) return -1
  for (let i = 1; i < ports.length; i++) if (hypot(p.x - ports[i].cx, p.z - ports[i].cz) < 14) return i
  return 0
}
export const rewards = [null, ['BambooBundle', 4], ['Coconut', 3], ['Oyster', 2], ['Stone', 6]]
// Search one-metre water cells; simplify the result by retaining line-of-sight waypoints.
let seaGrid
const W = 147,
  index = ({ x, z }) => Math.round(x) + 73 + (Math.round(z) + 73) * W
const coord = (i) => ({ x: (i % W) - 73, z: Math.floor(i / W) - 73 })
export function segment(a, b) {
  const steps = Math.ceil(distance(a, b) * 3)
  for (let i = 1; i <= steps; i++) {
    let t = i / steps
    if (!navigable(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, Math.min(1, i / 4))) return false
  }
  return true
}
export function route(from, to) {
  if (!to) return []
  if (segment(from, to)) return [to]
  if (!seaGrid)
    seaGrid = Uint8Array.from({ length: W * W }, (_, i) => {
      const { x, z } = coord(i)
      return +navigable(x, z, 1)
    })
  const visited = new Int32Array(seaGrid.length).fill(-1),
    queue = [index(from)]
  visited[queue[0]] = queue[0]
  let end = -1
  for (let n = 0; n < queue.length; n++) {
    const id = queue[n],
      p = n ? coord(id) : from
    if (distance(p, to) < 2.5 && segment(p, to)) {
      end = id
      break
    }
    for (let k of [-1, 1, -W, W, 1 + W, 1 - W, -1 - W, -1 + W]) {
      const j = id + k
      if (!seaGrid[j] || visited[j] !== -1) continue
      const b = coord(j)
      if (distance(p, b) > 2.18 || !segment(p, b)) continue
      queue.push(j)
      visited[j] = id
    }
  }
  if (end < 0) return []
  const rev = [to]
  for (let i = end; i !== visited[i]; i = visited[i]) rev.push(coord(i))
  let result = [],
    start = from
  for (let i = rev.length - 1; i >= 0;) {
    let j = 0
    while (j < i && !segment(start, rev[j])) j++
    result.push(rev[j])
    start = rev[j]
    i = j - 1
  }
  return result
}
