// The refinery and haul trucks use the same weathered materials as the base.
import * as T from 'three'
import { Kit, base, guard, railHazard, fan, teams } from './bases.js'
const V = (x, y, z) => new T.Vector3(x, y, z)
const steel = 0x595d5b,
  rim = 0x969488,
  black = 0x22231f,
  rubber = 0x353432
const yellow = 0xdea02c,
  darkYellow = 0x9e6b2a,
  cab = 0x364e58,
  lamp = 0xffe8b3
const rock = [0x856343, 0xb37836, 0xe4a036, 0x755844, 0xdda33d, 0xffc54b, 0x564b3e, 0xe5a336]
const tau = Math.PI * 2
const cache = new Map()
function cached(id, create) {
  if (!cache.has(id)) cache.set(id, create())
  return cache.get(id).clone()
}

// Irregular ore fragments with a bright exposed vein over darker host stone.
function ore(k, x, y, z, r, h, color) {
  const a = k.rnd() * tau,
    n = 5
  const ring = (dy, scale, offset) =>
    Array.from({ length: n }, (_, i) => {
      const q = a + (tau * i) / n + offset
      return V(
        x + Math.cos(q) * r * scale * (0.79 + k.rnd() * 0.36),
        y + dy,
        z + Math.sin(q) * r * scale * (0.76 + k.rnd() * 0.36),
      )
    })
  const c = V(x, y + h * 0.27, z)
  const foot = ring(-0.23 * h, 1, 0),
    mid = ring(h * 0.38, 0.95, 0.15),
    upper = ring(h * 0.82, 0.48, 0.31)
  k.skin(foot, mid, c, color, 0, 0.36)
  k.skin(mid, upper, c, color, 0, 0.74)
  k.cap(upper, V(x, y + h, z), V(0, 1, 0), color, 1)
}

export function makeMine(mine, heightAt) {
  const k = new Kit(),
    pile = new Kit()
  const elevation = (x, z) => (heightAt?.(mine.x + x, mine.z + z) ?? mine.y) - mine.y
  // The depleted site retains the mineral seam and its survey stakes.
  for (let i = 0; i < 60; i++) {
    const q = (tau * i) / 60,
      r = 4.6 + k.rnd() * 0.46
    const pos = (a, d) => V(Math.cos(a) * d, elevation(Math.cos(a) * d, Math.sin(a) * d) + 0.08, Math.sin(a) * d)
    k.face(
      [V(0, 0.13, 0), pos(q, r), pos(q + tau / 60, r + 0.09)],
      V(0, 1, 0),
      i % 3 === 0 ? 0x79634c : 0x83694b,
      0,
      [0.65, 1, 1],
    )
  }
  for (let i = 0; i < 155; i++) {
    const a = k.rnd() * tau,
      r = 5.15 * Math.sqrt(k.rnd())
    const x = Math.sin(a) * r,
      z = Math.cos(a) * r,
      s = 0.08 + k.rnd() * 0.46
    ore(k, x, elevation(x, z) + 0.085, z, s, s * 0.55, rock[i % 3 === 0 ? 1 : 6])
  }
  for (let i = 0; i < 114; i++) {
    const a = k.rnd() * tau,
      r = Math.sqrt(k.rnd()) * 4.5
    const x = Math.sin(a) * r,
      z = Math.cos(a) * r,
      s = 0.19 + k.rnd() * 0.81
    ore(pile, x, 0.12 + 0.73 * (1 - r / 4.5), z, s, s * (0.48 + k.rnd() * 0.78), rock[i % rock.length])
  }
  for (let i = 0; i < 4; i++) {
    const a = (i * tau) / 4 + 0.77,
      x = 5.06 * Math.sin(a),
      z = 5.06 * Math.cos(a)
    const y = elevation(x, z)
    k.drum(x, y + 0.57, z, 0.106, 1.32, yellow, 6)
    for (const h of [0.34, 0.75, 1.17]) k.drum(x, y + h, z, 0.114, 0.174, black, 6)
    k.light(x, y + 1.34, z, 0.21, 0.19, 0.21, 0xffc446)
  }
  const root = k.finish(),
    reserves = pile.finish()
  root.add(reserves)
  root.position.set(mine.x, mine.y, mine.z)
  root.userData.updateMining = (m) => {
    reserves.visible = m.ore > 0
    reserves.scale.y = 0.19 + 0.81 * Math.sqrt(m.ore / m.max)
  }
  root.userData.updateMining(mine)
  return root
}

function truck(team) {
  const k = new Kit(),
    t = teams[team],
    paint = team ? t.paint : yellow,
    accent = team ? t.dark : darkYellow
  // Ladder chassis, axles, low skid plates and bumpers.
  k.block(0, 0.97, 0, 2.52, 0.76, 7.36, steel, 0.18, 0.12)
  k.block(0, 1.51, 0, 3.63, 0.28, 7.64, t.edge, 0.18, 0.053)
  k.block(0, 0.89, -3.73, 3.58, 0.46, 0.45, paint, 0.08, 0.04)
  railHazard(k, 0, 0.91, -3.96, 3.16, 0.28, -1, team ? t.band : yellow)
  k.block(0, 1.03, 3.7, 3.28, 0.36, 0.32, black)
  for (const z of [-2.39, 1.16, 2.85]) {
    k.rod(V(-1.54, 0.78, z), V(1.54, 0.78, z), 0.24, steel, 10)
    for (const s of [-1, 1]) {
      const axle = (a, b, r, c, n = 16) => k.rod(V(a * s, 0.8, z), V(b * s, 0.8, z), r, c, n)
      axle(1.07, 1.75, 0.77, rubber, 20)
      axle(1.75, 1.79, 0.68, black, 20)
      axle(1.79, 1.82, 0.464, accent, 16)
      axle(1.82, 1.86, 0.35, paint, 12)
      axle(1.86, 1.91, 0.17, steel, 8)
      for (let j = 0; j < 8; j++) {
        const a = (tau * j) / 8
        k.block(1.869 * s, 0.8 + 0.26 * Math.sin(a), z + 0.26 * Math.cos(a), 0.048, 0.055, 0.055, rim)
      }
      for (let j = 0; j < 20; j++) {
        const p = (u, d) =>
          V(s * u, 0.8 + 0.774 * Math.sin(((j + d) * tau) / 20), z + 0.774 * Math.cos(((j + d) * tau) / 20))
        k.rod(p(1.1, 0), p(1.73, 0.37), 0.046, black, 4)
      }
    }
  }
  for (const s of [-1, 1]) {
    k.block(s * 1.49, 1.44, -3.68, 0.69, 0.36, 0.26, black)
    k.light(s * 1.48, 1.48, -3.82, 0.507, 0.18, 0.057, lamp)
    k.light(s * 1.53, 1.35, 3.886, 0.39, 0.15, 0.068, 0xff4023)
    k.block(s * 1.54, 1.03, -0.56, 0.54, 0.63, 1.46, accent, 0.054, 0.031)
    for (let i = 0; i < 3; i++) k.block(s * 1.82, 0.82 + 0.21 * i, -0.56, 0.24, 0.045, 1.37, rim)
  }
  // Tall armored cab with angled roof, recessed glazing, guard rail, radiator.
  k.block(0, 1.96, -2.46, 3.58, 0.74, 2.53, paint, 0.17, 0.041)
  k.block(-0.72, 2.76, -2.48, 1.81, 1.33, 1.99, black, 0.13)
  k.block(-0.72, 2.85, -3.48, 1.61, 0.85, 0.068, cab, 0, 0, 1)
  k.block(-0.72, 2.85, -3.54, 0.058, 0.88, 0.07, t.edge)
  k.block(-1.648, 2.85, -2.48, 0.067, 0.86, 1.71, cab, 0, 0, 1)
  k.block(-1.702, 2.83, -2.16, 0.05, 0.9, 0.083, black)
  k.block(-0.72, 3.46, -2.48, 2.04, 0.18, 2.19, paint, 0.067, 0.042)
  k.block(-0.72, 3.55, -2.46, 1.23, 0.09, 1.31, t.dark, 0.074)
  k.mark(10, -0.72, 3.61, -2.46, 0.91, 0.97)
  k.drum(-1.48, 3.58, -1.67, 0.113, 0.16, steel, 8)
  k.light(-1.48, 3.72, -1.67, 0.173, 0.183, 0.173, 0xffa022)
  k.block(0, 1.94, -3.75, 1.92, 0.68, 0.078, black)
  for (let i = 0; i < 6; i++) k.block(0, 1.68 + i * 0.102, -3.798, 1.84, 0.045, 0.04, steel)
  k.block(0.96, 2.58, -2.15, 1.36, 0.54, 1.45, t.dark, 0.076)
  for (let j = 0; j < 7; j++) k.block(0.94, 2.856, -2.68 + 0.174 * j, 1.11, 0.06, 0.08, steel)
  k.drum(1.37, 2.93, -1.61, 0.131, 1.31, steel, 10)
  k.drum(1.37, 3.56, -1.61, 0.173, 0.23, black, 10)
  guard(k, 0.35, 2.29, -3.35, 1, 0, 1.32, 0.75, paint)
  // The open haul bed has its own visible, animated load of ore.
  k.block(0, 1.81, 1.38, 3.46, 0.31, 4.95, t.edge, 0.12)
  for (const s of [-1, 1]) {
    k.block(s * 1.67, 2.43, 1.36, 0.23, 1.33, 4.94, paint, 0.061)
    k.block(s * 1.67, 3.12, 1.36, 0.34, 0.123, 5.02, accent, 0.052)
    k.block(s * 1.81, 2.28, 1.36, 0.054, 0.19, 4.92, t.band)
    for (let z = -0.82; z < 3.82; z += 0.894) k.block(s * 1.81, 2.43, z, 0.155, 1.21, 0.112, t.dark)
    k.mark(10, s * 1.852, 2.76, 1.4, 0.64, 0.53, s === 1 ? 'right' : 'left')
  }
  k.block(0, 2.39, 3.8, 3.46, 1.28, 0.16, paint)
  k.block(0, 2.77, -1.13, 3.72, 1.89, 0.18, paint, 0.063)
  k.block(0, 3.71, -1.26, 3.76, 0.11, 0.43, t.dark)
  railHazard(k, 0, 2.51, 3.903, 3.21, 0.34, 1, t.band)
  for (let j = 0; j < 6; j++) k.block(-1.43 + j * 0.57, 2.0, 3.917, 0.34, 0.26, 0.12, steel)
  const root = k.finish(),
    fill = new Kit()
  for (let i = 0; i < 90; i++) {
    const x = (k.rnd() - 0.5) * 2.55,
      z = 1.32 + (k.rnd() - 0.5) * 4.12
    const r = 0.206 + k.rnd() * 0.28
    ore(fill, x, 0.79 - 0.18 * x * x + 0.17 * k.rnd(), z, r, 0.5 + k.rnd() * 0.35, rock[i % 8])
  }
  fill.block(0, 0.32, 1.36, 3.08, 0.64, 4.63, 0x815431, 0.13, 0.08)
  const cargo = fill.finish()
  cargo.name = 'cargo'
  cargo.position.y = 1.935
  cargo.visible = false
  root.add(cargo)
  return root
}

export function makeMiner(team = 0) {
  const root = cached('truck' + team, () => truck(team)),
    cargo = root.getObjectByName('cargo')
  return {
    root,
    updateMining(u) {
      cargo.visible = u.cargo > 0
      cargo.scale.y = Math.min(1, 0.03 + (0.97 * (u.cargo || 0)) / 600)
    },
  }
}

function refinery(team) {
  const t = teams[team],
    k = new Kit()
  base(k, 14, 12, 0.81)
  k.block(0, 0.55, 0.92, 13.22, 0.66, 9.18, steel, 0.69, 0.11)
  // A low loading apron with guide rails, overhead gate and chevron strips.
  k.block(-2.67, 0.457, -4.46, 6.74, 0.42, 2.75, t.dark, 0.23)
  for (let j = 0; j < 14; j++) k.block(-5.47 + j * 0.43, 0.695, -4.55, 0.26, 0.07, 2.18, steel)
  for (const s of [-1, 1]) {
    const x = -2.67 + s * 3.12
    k.block(x, 1.07, -4.59, 0.216, 0.84, 2.25, t.band)
    k.block(x, 2.28, -3.62, 0.48, 4.07, 0.5, t.light, 0.061)
    k.light(x, 4.73, -3.64, 0.25, 0.34, 0.25, 0xff652a)
    k.light(x, 1.56, -5.48, 0.21, 0.19, 0.2, lamp)
  }
  k.block(-2.67, 4.36, -3.62, 6.99, 0.46, 0.62, steel, 0.061)
  railHazard(k, -2.67, 4.36, -3.943, 6.78, 0.35, -1, t.band)
  // Refining hall, ore hopper and a maintenance deck.
  k.block(-3.12, 2.27, 2.38, 6.42, 2.99, 5.19, t.paint, 0.36, 0.12)
  k.block(-3.12, 3.65, 2.38, 6.39, 0.35, 5.17, t.band, 0.32)
  k.block(-3.12, 3.97, 2.38, 6.72, 0.34, 5.55, t.edge, 0.45)
  for (let j = 0; j < 4; j++) {
    const x = -5.36 + 1.5 * j
    k.block(x, 2.32, 4.98, 1.29, 1.76, 0.11, black)
    for (let i = 0; i < 7; i++) k.block(x, 1.63 + i * 0.22, 5.06, 1.19, 0.105, 0.085, rim)
  }
  for (let j = 0; j < 4; j++) {
    const z = 0.56 + j * 1.16
    k.block(-6.36, 2.21, z, 0.15, 2.76, 0.23, t.light)
    k.block(-6.43, 2.79, z, 0.11, 0.31, 0.24, t.band)
  }
  guard(k, -6.26, 4.14, 0.35, 0, 1, 4.32, 0.79, t.band)
  guard(k, -6.27, 4.14, 4.88, 1, 0, 5.98, 0.79, t.band)
  fan(k, -4.91, 4.14, 3.44, 0.97)
  fan(k, -2.69, 4.14, 3.44, 0.97)
  k.mark(11, -0.88, 4.161, 3.31, 1.38, 1.69)
  const square = (x, y, z, w, d) => [
    V(x - w, y, z - d),
    V(x + w, y, z - d),
    V(x + w, y, z + d),
    V(x - w, y, z + d),
  ]
  const top = square(-3.59, 6.12, 0.81, 2.16, 1.32)
  k.skin(square(-3.59, 4.17, 0.81, 1.51, 0.84), top, V(-3.59, 5, 0.81), t.paint, 0, 0.46)
  k.block(-3.59, 6.08, 0.81, 4.51, 0.22, 2.85, t.dark, 0.09)
  k.block(-3.59, 6.21, 0.81, 4.22, 0.09, 2.59, black, 0.11)
  for (let i = 0; i < 53; i++) {
    const x = -3.59 + (k.rnd() - 0.5) * 3.58,
      z = 0.81 + (k.rnd() - 0.5) * 1.96
    ore(k, x, 6.26, z, 0.19 + k.rnd() * 0.42, 0.23 + k.rnd() * 0.42, rock[i % 8])
  }
  // Coarse stock pile feeding a trussed inclined conveyor.
  for (let i = 0; i < 56; i++) {
    const x = -2.67 + (k.rnd() - 0.5) * 4.31,
      z = -2.11 + (k.rnd() - 0.5) * 1.67
    ore(k, x, 0.99, z, 0.29 + k.rnd() * 0.42, 0.57 + k.rnd() * 0.89, rock[i % 8])
  }
  const line = (x, d, h = 0) => V(x, 1.29 + 5.27 * d + h, -3.2 + 3.64 * d)
  for (const s of [-1, 1]) {
    const x = -3.59 + s * 0.79
    for (const h of [0, 0.35]) k.rod(line(x, 0, h), line(x, 1, h), 0.079, t.band, 6)
    for (let j = 0; j < 10; j++) {
      const b = j / 10
      k.rod(line(x, b), line(x, b + 0.1, 0.35), 0.041, rim, 5)
      k.rod(line(x, b + 0.1), line(x, b + 0.1, 0.35), 0.041, steel, 5)
    }
  }
  k.face([line(-4.38, 0), line(-2.8, 0), line(-2.8, 1), line(-4.38, 1)], V(0, 1, -1), black)
  const belt = new Kit()
  for (let i = 0; i < 14; i++) {
    const q = i / 14
    belt.rod(line(-4.35, q, 0.09), line(-2.83, q, 0.09), 0.065, rim, 6)
    const p = line(-3.59, q, 0.13)
    ore(belt, p.x, p.y, p.z, 0.256, 0.37, rock[i % 8])
  }
  const moving = belt.finish()
  moving.name = 'conveyor'
  // Paired separators with ring girders, valves and connecting pipework.
  for (const z of [-2.78, 1.11]) {
    const x = 3.85
    k.drum(x, 1.17, z, 1.83, 1.36, t.edge, 18, 1.49)
    k.drum(x, 3.46, z, 1.5, 3.79, rim, 18)
    k.drum(x, 5.98, z, 1.53, 1.42, t.light, 18, 0.67)
    k.drum(x, 6.84, z, 0.67, 0.42, steel, 14)
    k.drum(x, 7.14, z, 0.42, 0.34, t.band, 14)
    for (const h of [1.72, 2.35, 4.21, 5.34])
      k.drum(x, h, z, 1.586, h === 4.21 ? 0.58 : 0.155, h === 4.21 ? t.band : t.edge, 18)
    for (let j = 0; j < 8; j++) {
      const a = (j * tau) / 8
      k.drum(x + 1.567 * Math.cos(a), 3.43, z + 1.567 * Math.sin(a), 0.055, 3.75, steel, 6)
    }
    k.rod(V(x, 7.2, z), V(x, 7.93, z), 0.21, steel, 9)
    k.rod(V(x, 7.93, z), V(1.43, 7.93, z), 0.21, steel, 9)
    k.drum(1.43, 4.51, z, 0.229, 6.95, rim, 10)
    k.drum(1.43, 7.95, z, 0.29, 0.54, steel, 10)
    k.light(1.43, 8.33, z, 0.15, 0.18, 0.15, 0xff5132)
  }
  k.block(3.68, 2.26, 3.94, 5.49, 2.76, 2.16, t.paint, 0.26)
  k.block(3.68, 3.66, 3.94, 5.69, 0.22, 2.38, t.light, 0.19)
  for (let i = 0; i < 4; i++) {
    k.block(1.83 + 1.23 * i, 2.72, 5.06, 1.03, 0.86, 0.15, black)
    k.block(1.83 + 1.23 * i, 2.72, 5.15, 0.92, 0.68, 0.05, cab, 0, 0, 1)
    k.light(1.83 + 1.23 * i, 2.99, 5.19, 0.73, 0.065, 0.02, lamp)
  }
  guard(k, 6.31, 0.89, -3.03, 0, 1, 6.25, 0.84, t.band)
  const root = k.finish()
  root.add(moving)
  return root
}

export function makeRefinery(team = 0) {
  const root = cached('refinery' + team, () => refinery(team)),
    belt = root.getObjectByName('conveyor')
  return {
    root,
    updateMining(u, time = 0) {
      if (u.work) return
      const step = ((time * 1.4) % 1) / 14
      belt.position.set(0, 5.27 * step, 3.64 * step)
    },
  }
}
