import { Vector3 } from 'three'
import { height } from './terrain.js'

export const G = 9.80665,
  PI = Math.PI,
  GROUND = 21.8
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export const floorAt = (map, x, z) => Math.max(0, height(map, x, z))
export const V = (x, y, z) => new Vector3(x, y, z)
export function runway(x, z) {
  return Math.abs(x) < 40 && Math.abs(z - 8500) <= 1350
}
export const SPECS = [
  // SI units, full internal fuel. Thrust is rated dry sea-level thrust.
  {
    name: 'Quill',
    type: 'quill',
    mass: 7900,
    area: 35,
    thrust: 65500,
    induced: 0.089,
    cd: 0.021,
    rollRate: 3.8,
    response: 1.16,
    limit: 9,
    maxHp: 76,
    gun: 420,
    ir: 4,
    radar: 2,
    flares: 24,
  },
  {
    name: 'Compass',
    type: 'compass',
    mass: 11700,
    area: 48,
    thrust: 101000,
    induced: 0.106,
    cd: 0.02,
    rollRate: 3.05,
    response: 1,
    limit: 9,
    maxHp: 105,
    gun: 500,
    ir: 4,
    radar: 4,
    flares: 30,
  },
  {
    name: 'Ruler',
    type: 'ruler',
    mass: 17400,
    area: 66,
    thrust: 171000,
    induced: 0.138,
    cd: 0.018,
    rollRate: 2.05,
    response: 0.76,
    limit: 7.5,
    maxHp: 148,
    gun: 600,
    ir: 4,
    radar: 6,
    flares: 40,
  },
]
const variants = {
  ink: { name: 'Ink Blot', jet: 1, maxHp: 62, ir: 2, radar: 1, flares: 12 },
  bomber: {
    name: 'Paperweight',
    jet: 2,
    mass: 57000,
    area: 238,
    thrust: 288000,
    cd: 0.028,
    limit: 3.2,
    response: 0.53,
    rollRate: 1.1,
    maxHp: 116,
    gun: 900,
    ir: 0,
    radar: 0,
    flares: 16,
  },
  scout: { name: '侦察机', jet: 0, maxHp: 40, gun: 0, ir: 0, radar: 0, flares: 6 },
  ace: { name: '王牌', jet: 0, maxHp: 92, gun: 900, ir: 0, radar: 0, flares: 0 },
}
const approach = (a, b, v) => a + clamp(b - a, -v, v)
const direction = (a, heading, angle) =>
  a.set(Math.cos(angle) * Math.sin(heading), Math.sin(angle), -Math.cos(angle) * Math.cos(heading))
function orient(p) {
  const { yaw, pitch, roll } = p
  direction(p.forward, yaw, pitch)
  p.right.set(Math.cos(yaw), 0, Math.sin(yaw)).applyAxisAngle(p.forward, roll)
  p.up.crossVectors(p.right, p.forward)
  direction(p.vel, yaw, p.gamma).multiplyScalar(p.speed)
}
export function createPlane(sim, kind, pos, yaw, speed, team) {
  const alt = variants[kind],
    jet = alt ? alt.jet : kind,
    s = { ...SPECS[jet], ...alt }
  const p = {
    ...s,
    jet,
    type: alt ? kind : s.type,
    team,
    id: sim.next++,
    pos,
    prev: pos.clone(),
    vel: V(),
    forward: V(),
    right: V(),
    up: V(),
    speed,
    yaw,
    prevYaw: yaw,
    pitch: 0,
    prevPitch: 0,
    gamma: 0,
    roll: 0,
    prevRoll: 0,
    aoa: 0,
    throttle: speed ? 0.48 : 0,
    ab: false,
    g: 1,
    stall: false,
    gear: !speed,
    onGround: !speed,
    agl: pos.y - floorAt(sim.map, pos.x, pos.z),
    fuel: 1,
    hp: s.maxHp,
    triggerAt: 0,
    launchAt: sim.time + 3 + (sim.next % 4),
    flareAt: 0,
    lastHit: -5,
    gunFx: -1,
    guide: {},
    lastThink: -2,
  }
  orient(p)
  sim.planes.push(p)
  return p
}
// Guidance generates a load factor and bank angle, never changes velocity directly.
// The same force integration below handles a stick, the navigation aid, and all AI.
export function guidance(p, point, speed, avoid = true, map = 0) {
  const dx = point.x - p.pos.x,
    dz = point.z - p.pos.z,
    distance = Math.hypot(dx, dz)
  const heading = wrap(Math.atan2(dx, -dz) - p.yaw)
  let gamma = clamp(Math.atan2(point.y - p.pos.y, Math.max(110, distance)), -0.68, 0.72)
  let correction = 0
  if (avoid) {
    // Sample ahead along the actual flight path, not just at the commanded point.
    for (let i = 1; i <= 5; i++) {
      const t = i * 1.1
      const ground = floorAt(map, p.pos.x + p.vel.x * t, p.pos.z + p.vel.z * t)
      const safe = Math.atan2(ground + 110 - p.pos.y, p.speed * (t + 0.45))
      if (safe > gamma) {
        gamma = Math.min(1, safe)
        correction = Math.max(correction, safe - p.gamma)
      }
    }
  }
  const authority = clamp((p.speed - 55) / 62, 0.4, 1) * p.response
  const lateral = clamp((heading * 1.55 * p.speed * Math.cos(p.gamma)) / G, -p.limit, p.limit) * authority
  const vertical = Math.cos(p.gamma) + clamp(((gamma - p.gamma) * p.speed * (1.6 + correction)) / G, -3.7, 7)
  let bank = clamp(Math.atan2(lateral, Math.max(0.5, vertical)), -1.44, 1.44)
  if (correction > 0.14) bank *= 0.45
  const decel = p.speed - speed
  const cruise = 0.09 + 0.3 * (speed / 280) ** 2 + (p.gear ? 0.13 : 0) + 0.85 * Math.sin(gamma)
  return {
    load: vertical / Math.cos(bank),
    bank,
    throttle: clamp(cruise - decel * 0.055, 0, 1),
    brake: decel > 7 || (gamma < -0.1 && decel > 1),
    yaw: clamp(heading * 4, -1, 1),
  }
}
export function integrate(sim, p, dt, c) {
  p.prev.copy(p.pos)
  p.prevPitch = p.pitch
  p.prevYaw = p.yaw
  p.prevRoll = p.roll
  const speed = p.speed,
    alt = p.pos.y
  const guided = c.bank != null
  p.throttle = p.fuel > 0 ? clamp(guided ? c.throttle : p.throttle + (c.throttle || 0) * dt * 0.6, 0, 1) : 0
  p.ab = p.throttle > 0.88
  // Tropospheric approximation, dynamic pressure, thrust lapse and fuel burn.
  const rhoRatio = Math.exp(-Math.max(0, alt) / 9300)
  const qS = 0.5 * 1.225 * rhoRatio * speed * speed * p.area
  const weight = p.mass * G
  const thrust =
    p.thrust * (Math.min(1, p.throttle / 0.88) + Math.max(0, p.throttle - 0.88) * 4.6) * rhoRatio ** 0.69
  p.fuel = Math.max(0, p.fuel - dt * (p.throttle * 0.00082 + (p.ab ? 0.0021 : 0)))
  const rudder = c.yaw || 0,
    pull = c.pitch || 0
  const bank = guided ? c.bank : 1.46 * clamp(c.roll || 0, -1, 1)
  const desiredRoll = p.onGround ? 0 : bank
  p.roll = approach(p.roll, desiredRoll, dt * p.rollRate * Math.min(1, Math.abs(desiredRoll - p.roll) * 2.6))
  const cg = Math.cos(p.gamma),
    sg = Math.sin(p.gamma)
  const level = cg / Math.max(0.1, Math.cos(p.roll))
  const load = clamp(guided ? c.load : level + pull * (pull >= 0 ? p.limit : 4.5) * p.response, -3.5, p.limit)
  // Leading-edge devices: more maximum lift at low speeds. Lift falls past critical AoA.
  const cl0 = 0.14 + (p.gear ? 0.17 : 0)
  // Include the vertical thrust component in the trim solution. With wheels
  // extended, a rotation limiter stops a full-stick takeoff becoming a stall.
  const alphaTarget = clamp(
    (load * weight - qS * cl0) / Math.max(1, 4.55 * qS + thrust),
    -0.225,
    p.gear ? 0.256 : 0.365,
  )
  const rotating = p.onGround && speed >= 69 && (pull > 0.05 || (guided && c.load > 1.01))
  const alpha = p.onGround && !rotating ? 0 : alphaTarget
  p.aoa += (alpha - p.aoa) * (1 - Math.exp(-dt * 12 * p.response))
  const excess = Math.max(0, p.aoa - 0.286)
  const cl = cl0 + 4.55 * p.aoa - 10 * excess
  const lift = qS * cl
  const wave = 0.019 * clamp((speed - 285) / 95, 0, 1)
  const drag =
    qS * (p.cd + p.induced * cl * cl + wave + (p.gear ? 0.028 : 0) + (c.brake ? 0.105 : 0) + excess * 0.7)
  p.stall = !p.onGround && (excess > 0.014 || qS * 1.45 < weight * 0.9)
  const axial = (thrust * Math.cos(p.aoa) - drag) / p.mass - G * sg
  const normal = (lift + thrust * Math.sin(p.aoa)) / p.mass
  p.g = normal / G
  if (p.onGround) {
    p.g = 1
    p.speed = Math.max(0, speed + dt * (axial - (c.brake ? 6.8 : 0.32)))
    p.yaw += (rudder + (c.roll || 0)) * Math.min(speed * 0.048, 0.61) * dt
    if (rotating && normal > G * 1.03) {
      p.onGround = false
      p.gamma = 0.018
      p.pos.y += 0.02
    }
  } else {
    p.speed = Math.max(25, speed + axial * dt)
    // Resolve lift normal to the velocity vector. Banking redirects some lift
    // into centripetal acceleration, increasing induced drag at the same height.
    p.gamma = clamp(p.gamma + (dt * (normal * Math.cos(p.roll) - G * cg)) / Math.max(40, speed), -1.26, 1.18)
    p.yaw += dt * ((normal * Math.sin(p.roll)) / Math.max(40, speed * cg) + (guided ? 0 : rudder * 0.17))
  }
  p.pitch = clamp(p.gamma + p.aoa * Math.cos(p.roll), -1.4, 1.4)
  orient(p)
  p.pos.addScaledVector(p.vel, dt)
  p.agl = p.pos.y - floorAt(sim.map, p.pos.x, p.pos.z)
  if (p.agl <= 1.8001 || p.onGround) {
    const paved = runway(p.pos.x, p.pos.z)
    const badSink =
      p.vel.y < -8.8 || Math.abs(p.roll) > 0.3 || speed > 113 || Math.abs(Math.sin(p.yaw)) > 0.27
    if (!paved || !p.gear || (!p.onGround && badSink)) {
      sim.destroy(p, !paved ? '撞击地面' : !p.gear ? '起落架未放下' : '着陆过重或偏离跑道')
      return
    }
    if (!p.onGround) {
      sim.fx('touchdown', p)
      p.onGround = true
    }
    p.gamma = 0
    p.pos.y = GROUND
    p.agl = 1.8
  }
}
