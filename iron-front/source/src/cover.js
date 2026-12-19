// Shared neutral cover layout and rules. The renderer and LAN simulation use
// these same axis-aligned dimensions, doors and damage thresholds.
import { mineSites } from './customMaps.js'
import { visibleTo } from './fog.js'

const sizes = {
  house: { w: 10, d: 8, h: 5.4, max: 490, capacity: 6, floor: 0.23 },
  trench: { w: 13, d: 4.4, h: 1.35, max: 315, capacity: 6, floor: 0.05 },
}
const sq = (v) => v * v
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))

// Two accessible positions just ahead of each side's infantry, plus two
// flank positions around each supply site. Keep custom resource sites clear.
export function coverSites(m, road = null) {
  const shift = m.shift ?? 0,
    half = (m.size ?? 350) / 2
  const result = []
  const mines = mineSites(m)
  const reserved = [...m.sites.map(([x, z]) => ({ x, z, r: 21 })), ...mines.map(([x, z]) => ({ x, z, r: 19 }))]
  const nearBase = (x, z) =>
    [
      [m.home, 1],
      [m.away, -1],
    ].some(
      ([base, s]) =>
        Math.hypot(x - base, z - (110 + shift) * s) < 50 ||
        Math.hypot(x - base, z - (74 + shift) * s) < 31 ||
        Math.hypot(x - base + 35 * s, z - (121 + shift) * s) < 25,
    )
  const place = (kind, candidates, front) => {
    const row = sizes[kind],
      r = Math.hypot(row.w, row.d) / 2
    const available = []
    for (const [x, z] of candidates) {
      if (Math.max(Math.abs(x), Math.abs(z)) > half - 17 || (!front && nearBase(x, z))) continue
      if (reserved.some((q) => sq(q.x - x) + sq(q.z - z) < q.r * q.r)) continue
      available.push({ x, z })
    }
    if (!available.length) return
    const { x, z } = available.find((p) => !road || road(p.x, p.z) >= 6.5) || available[0]
    result.push({ ...row, id: result.length + 1, kind, x, z, r, hp: row.max })
    reserved.push({ x, z, r: 20 })
  }
  for (const s of [1, -1]) {
    const home = s === 1 ? m.home : m.away
    for (const kind of ['house', 'trench']) {
      const dir = s * (kind === 'house' ? -1 : 1)
      const candidates = []
      for (const [offset, z] of [
        [14, 54],
        [15, 54],
        [13, 54],
        [15, 57],
        [16, 58],
        [18, 56],
        [19, 55],
        [20, 58],
        [21, 58],
        [12, 49],
        [13, 46],
        [12, 45],
        [20, 61],
        [21, 61],
        [23, 54],
        [23, 49],
        [28, 58],
        [30, 49],
        [32, 55],
        [33, 60],
        [40, 48],
      ]) {
        candidates.push([home + dir * offset, (z + shift) * s])
      }
      place(kind, candidates, true)
    }
  }
  for (const [x, z] of m.sites) {
    for (const side of [-1, 1]) {
      const candidates = []
      for (const [dx, dz] of [
        [-17, 17],
        [18, 17],
        [-21, 12],
        [20, 14],
        [-12, 22],
        [13, 23],
        [-17, 30],
        [22, 30],
        [29, 18],
        [-29, 18],
      ]) {
        candidates.push([x + dx * side, z + dz * side])
      }
      place(side < 0 ? 'house' : 'trench', candidates, false)
    }
  }
  // Provide cover on the extended approach roads between each base and the center.
  for (const sign of [-1, 1]) {
    const base = sign > 0 ? m.home : m.away
    const [x, z] = m.sites[1]
    for (let k = 1; k <= (half >= 500 ? 2 : half >= 300 ? 1 : 0); k++) {
      const t = k / (half >= 500 ? 3 : 2)
      const cx = Math.round(base + (x + 12 - base) * t),
        cz = Math.round((66 + shift) * sign * (1 - t) + z * t)
      for (const side of [-1, 1])
        place(
          side * sign === 1 ? 'house' : 'trench',
          [18, 25, 33, 40].map((d) => [cx + side * d, cz + side * 8]),
          false,
        )
    }
  }
  return result
}

export const coverStage = (c) => (c.hp <= 0 ? 3 : c.hp <= c.max * 0.35 ? 2 : c.hp <= c.max * 0.7 ? 1 : 0)
export const coverDistance = (p, c) =>
  Math.hypot(Math.max(0, Math.abs(p.x - c.x) - c.w / 2), Math.max(0, Math.abs(p.z - c.z) - c.d / 2))
export function nearbyCover(g, u, reach = 4) {
  let best = null
  for (const c of g.covers) {
    if (c.hp <= 0) continue
    const d = coverDistance(u, c)
    if (d <= reach) {
      best = c
      reach = d
    }
  }
  return best
}

const byId = (g, id) => id && g.covers.find((c) => c.id === id && c.hp > 0)
const valid = (g, u) => u.team === g.side && u.hp > 0 && u.def.foot && !u.alt
const cross = (p, c) => (c.kind === 'house' ? p.x - c.x : p.z - c.z)
const along = (p, c) => (c.kind === 'house' ? p.z - c.z : p.x - c.x)
const length = (c) => (c.kind === 'house' ? c.d / 2 : c.w / 2)
const aligned = (c, a, b) => (c.kind === 'house' ? { x: c.x + a, z: c.z + b } : { x: c.x + b, z: c.z + a })
const sideOf = (u, c) => Math.sign(along(u, c)) || (u.team ? -1 : 1)

function slotPoint(c, i) {
  if (c.kind === 'trench') return { x: c.x + (i - 2.5) * 1.68, z: c.z + (i % 2 ? 0.32 : -0.32) }
  const [x, z] = [
    [-3.1, -2.64],
    [3.1, -2.64],
    [-3.1, 2.64],
    [3.1, 2.64],
    [-1.32, 0],
    [1.32, 0],
  ][i]
  return { x: c.x + x, z: c.z + z }
}
function freeSlot(g, u, c) {
  const taken = g.units.filter((v) => v !== u && v.hp > 0 && (v.coverId === c.id || v.enterId === c.id))
  if (taken.some((v) => v.team !== u.team) || taken.length >= c.capacity) return -1
  for (let i = 0; i < c.capacity; i++) if (!taken.some((v) => v.slot === i)) return i
  return -1
}
function resetOrders(u) {
  u.target = null
  u.enterId = u.attackCoverId = 0
  u.capture = null
  u.hold = u.assault = false
  u.path = []
  u.speed = 0
  u.reroute = 0
}

function exit(g, u, c, forced = false) {
  const sign = sideOf(u, c)
  let p
  // Fan units out near the gate so a group can depart together without stacking.
  for (const offset of [0, 1.42, -1.42, 2.84, -2.84, 4.26, -4.26]) {
    p = aligned(c, offset, sign * (length(c) + 1.43 + Math.abs(offset) * 0.2))
    if (!g.units.some((v) => v !== u && !v.def.air && !v.def.building && v.hp > 0 && distance(v, p) < u.r + v.r))
      break
  }
  Object.assign(u, p)
  u.coverId = 0
  u.slot = -1
  resetOrders(u)
  if (forced) u.hold = true
  g.resolve(u)
}

export function enterCover(g, list, c) {
  if (!c || !g.covers.includes(c) || c.hp <= 0 || !visibleTo(g, g.side, c)) return false
  let count = 0
  for (const u of list) {
    if (!valid(g, u) || u.coverId === c.id || u.enterId === c.id) continue
    const slot = freeSlot(g, u, c)
    if (slot < 0) continue
    const old = byId(g, u.coverId)
    if (old) exit(g, u, old)
    resetOrders(u)
    u.slot = slot
    u.enterId = c.id
    u.entrySide = sideOf(u, c)
    planEntry(g, u, c)
    count++
  }
  if (!count) {
    g.events('note', '无法进驻  ·  请检查掩体空位和驻守部队')
    return false
  }
  g.running = true
  return true
}
function planEntry(g, u, c) {
  const s = u.entrySide,
    L = length(c)
  const staging = aligned(c, 0, s * (L + 4.8))
  const atDoor = s * along(u, c) >= L && s * along(u, c) < L + 1 && Math.abs(cross(u, c)) < 0.76
  if (!atDoor && (s * along(u, c) < L + 1 || Math.abs(cross(u, c)) > 2.2)) g.route(u, staging)
  else u.path = []
  if (!atDoor) u.path.push(aligned(c, 0, s * (L + 0.94)))
  u.path.push(aligned(c, 0, s * (L - 1.25)), slotPoint(c, u.slot))
  u.entryWatch = g.time + 3.5
  u.entryCheck = { x: u.x, z: u.z }
}
export function leaveCover(g, list) {
  let count = 0
  for (const u of list) {
    if (!valid(g, u)) continue
    const c = byId(g, u.coverId)
    if (c) exit(g, u, c)
    else if (u.enterId) resetOrders(u)
    else continue
    count++
  }
  if (count) g.running = true
  return count > 0
}
export function stepEntry(g, u, dt) {
  const c = byId(g, u.enterId)
  if (!c) {
    resetOrders(u)
    return
  }
  if (g.time > u.entryWatch && !u.coverId) {
    if (distance(u, u.entryCheck) < 0.9) {
      u.entrySide *= -1
      planEntry(g, u, c)
    }
    u.entryWatch = g.time + 3.5
    u.entryCheck = { x: u.x, z: u.z }
  }
  const path = u.path
  while (path.length && distance(u, path[0]) < (path.length > 3 ? 1.35 : 0.21)) path.shift()
  if (!path.length) {
    if (!u.coverId) {
      planEntry(g, u, c)
      return
    }
    u.enterId = 0
    u.hold = true
    u.speed = 0
    u.aim = u.yaw = u.team ? Math.PI : 0
    return
  }
  const p = path[0],
    d = distance(u, p)
  u.aim = u.yaw = Math.atan2(u.x - p.x, u.z - p.z)
  const stride = Math.min(d, dt * u.def.speed)
  u.speed = u.def.speed
  u.x += ((p.x - u.x) * stride) / d
  u.z += ((p.z - u.z) * stride) / d
  g.resolve(u)
}

export function orderBombard(g, list, c) {
  if (!c || !g.covers.includes(c) || c.hp <= 0 || !visibleTo(g, g.side, c)) return false
  let count = 0
  for (const u of list) {
    if (
      u.team !== g.side ||
      u.hp <= 0 ||
      u.def.building ||
      !u.def.damage ||
      (u.alt && u.def.foot) ||
      u.coverId === c.id
    )
      continue
    const old = byId(g, u.coverId)
    if (old) exit(g, u, old)
    resetOrders(u)
    u.attackCoverId = c.id
    u.assault = true
    if (distance(u, c) > u.def.range) g.route(u, c)
    count++
  }
  if (count) g.running = true
  return count > 0
}

// A soldier crosses the actual door or trench ramp. The rest of the
// perimeter stays solid, even for troops with an active entry command.
export function resolveCover(g, u, manual = false) {
  const occupied = byId(g, u.coverId)
  if (occupied) {
    const c = occupied,
      a = cross(u, c),
      b = along(u, c),
      lim = length(c)
    const house = c.kind === 'house'
    const open = !house || Math.abs(a) < 0.82
    if (open && Math.abs(b) > lim + 0.06) {
      u.coverId = 0
      u.slot = -1
    } else {
      Object.assign(
        u,
        aligned(
          c,
          clamp(a, house ? -4.36 : -1.19, house ? 4.36 : 1.19),
          open ? b : clamp(b, -lim + 0.64, lim - 0.64),
        ),
      )
      u.y = Math.max(c.y, g.w.heightAt(u.x, u.z)) + c.floor
      return
    }
  }
  for (const c of g.covers) {
    if (c.hp <= 0) continue
    const pad = u.def.foot ? 0.42 : u.r - 0.24
    const dx = u.x - c.x,
      dz = u.z - c.z
    const overX = c.w / 2 + pad - Math.abs(dx),
      overZ = c.d / 2 + pad - Math.abs(dz)
    if (overX <= 0 || overZ <= 0) continue
    if (u.def.foot && (manual || u.enterId === c.id)) {
      const open = Math.abs(cross(u, c)) < (c.kind === 'house' ? 0.82 : 1.18)
      if (open) {
        const next = u.enterId === c.id ? u.slot : freeSlot(g, u, c)
        if (next >= 0) {
          if (Math.abs(along(u, c)) <= length(c)) {
            u.slot = next
            u.coverId = c.id
            u.y = Math.max(c.y, g.w.heightAt(u.x, u.z)) + c.floor
            return
          }
          continue
        }
      }
    }
    if (overX < overZ) u.x += (Math.sign(dx) || 1) * overX
    else u.z += (Math.sign(dz) || 1) * overZ
  }
  u.y = g.w.heightAt(u.x, u.z)
}

// Segment-plane intersections rather than ray-marching: bullets can pass
// through aligned doorways or windows, but they stop at the opposite wall.
export function firstCoverHit(g, origin, end, { solid = false } = {}) {
  const dx = end.x - origin.x,
    dy = end.y - origin.y,
    dz = end.z - origin.z
  let best = 1.00001,
    hit = null
  for (const c of g.covers) {
    if (c.hp <= 0) continue
    const x = origin.x - c.x,
      y = origin.y - c.y,
      z = origin.z - c.z,
      w = c.w / 2,
      d = c.d / 2
    if (Math.min(x, x + dx) > w || Math.max(x, x + dx) < -w || Math.min(z, z + dz) > d || Math.max(z, z + dz) < -d)
      continue
    const house = c.kind === 'house'
    const contact = (t, face) => {
      if (t < 0.0001 || t >= best) return
      const a = x + t * dx,
        b = y + t * dy,
        q = z + t * dz
      if (Math.abs(a) > w + 0.001 || Math.abs(q) > d + 0.001 || b < -0.15 || b > c.h + 0.001) return
      if (house) {
        if (b > c.h - (1.6 * Math.abs(q)) / d + 0.001) return
        if (!solid && face !== 'roof') {
          if (face === 'z' && Math.abs(a) < 1.1 && b < 2.65) return
          if (
            b >= 1.2 &&
            b <= 2.4 &&
            (face === 'z' ? Math.abs(Math.abs(a) - 3.1) < 0.875 : Math.abs(Math.abs(q) - 1.9) < 0.825)
          )
            return
        }
      } else if (!solid && Math.abs(q) < 1.3799) return
      best = t
      hit = { x: c.x + a, y: c.y + b, z: c.z + q, coverId: c.id }
    }
    for (const s of [-1, 1]) {
      if (dx) contact((s * w - x) / dx, 'x')
      if (dz) contact((s * d - z) / dz, 'z')
      if (house) {
        const slope = (s * 1.6) / d
        const t = (c.h - y - z * slope) / (dy + dz * slope)
        if (Number.isFinite(t) && s * (z + t * dz) >= 0) contact(t, 'roof')
      } else if (dz) contact((s * 1.38 - z) / dz, 'z')
    }
    if (!house && dy) contact((c.h - y) / dy, 'roof')
  }
  return hit
}

export function protect(g, u, shot) {
  const c = byId(g, u.coverId)
  if (!c || shot.u.coverId === u.coverId) return 1
  if (shot.strategic) return c.kind === 'house' ? 0.12 : 0.14
  const direct = shot.u.def.splash < 1
  return (c.kind === 'house' ? (direct ? 0.27 : 0.45) : direct ? 0.32 : 0.54) * (1 + 0.12 * coverStage(c))
}

export function hitCovers(g, s) {
  const def = s.u.def,
    radius = def.splash || 0
  if (s.target && radius < 1) return false
  let hit = false,
    collapsed = false
  for (const c of g.covers) {
    if (c.hp <= 0) continue
    const dy = (s.y ?? c.y) - c.y
    const gap = Math.hypot(coverDistance(s, c), Math.max(-dy, 0, dy - c.h))
    const direct = s.coverId === c.id && gap < 0.5
    if (!direct && gap > radius) continue
    // Small arms can chip masonry, but explosive warheads are far more effective.
    const scale = radius < 1 ? 0.16 : 1
    const falloff = direct || gap < 0.18 ? 1 : Math.max(0, 1 - gap / radius)
    const damage = def.damage * scale * falloff * (s.empowered ? 2.65 : 1) * (s.manual ? 1.22 : 1)
    if (damage <= 0) continue
    hit = true
    c.hp = Math.max(0, c.hp - damage)
    if (c.hp > 0) continue
    collapsed = true
    for (const u of g.units) {
      if (u.coverId === c.id) exit(g, u, c, true)
      else if (u.enterId === c.id || u.attackCoverId === c.id) resetOrders(u)
    }
    g.events('collapse', c)
  }
  if (collapsed) g.grid.rebuild(g.units)
  return hit
}
