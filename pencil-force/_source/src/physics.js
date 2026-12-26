import { Vector3, Quaternion, Euler } from 'three'
import { height } from './terrain.js'

export const V = (x, y, z) => new Vector3(x, y, z)
export const clip = (x, a, b) => Math.max(a, Math.min(b, x))
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export const G = 9.81
export const approach = (a, b, d) => a + clip(b - a, -d, d)
export const planar = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const forward = (yaw) => V(Math.sin(yaw), 0, -Math.cos(yaw))
export const Y = V(0, 1, 0)
const euler = new Euler()
export const orientation = (u) => new Quaternion().setFromEuler(euler.set(u.pitch, -u.yaw, -u.roll, 'YXZ'))

export const SPECS = {
  // Full load. Speed is metres per second. Lift, mass and engine power use SI.
  heli: [
    {
      name: 'AH-64A',
      hp: 105,
      speed: 84,
      gun: 780,
      ammo: 6,
      decoys: 16,
      mass: 6510,
      lift: 112000,
      response: 1.28,
      reloadMax: 0.091,
    },
    {
      name: 'AH-64D',
      hp: 135,
      speed: 78,
      gun: 1000,
      ammo: 8,
      decoys: 22,
      mass: 7710,
      lift: 126000,
      response: 1,
      reloadMax: 0.094,
    },
    {
      name: 'AH-64E',
      hp: 172,
      speed: 71,
      gun: 1200,
      ammo: 12,
      decoys: 28,
      mass: 9020,
      lift: 141000,
      response: 0.83,
      reloadMax: 0.097,
    },
  ],
  tank: [
    {
      name: 'M4A1',
      hp: 158,
      speed: 23,
      gun: 32,
      ammo: 550,
      decoys: 5,
      mass: 41800,
      power: 962000,
      response: 1.25,
      reloadMax: 2.65,
    },
    {
      name: 'M4A2',
      hp: 211,
      speed: 20.4,
      gun: 40,
      ammo: 700,
      decoys: 7,
      mass: 53400,
      power: 1090000,
      response: 1,
      reloadMax: 3.08,
    },
    {
      name: 'M4A3',
      hp: 272,
      speed: 17.5,
      gun: 46,
      ammo: 850,
      decoys: 9,
      mass: 64200,
      power: 1130000,
      response: 0.8,
      reloadMax: 3.65,
    },
  ],
}

export function vehicle(s, type, team, x, z, yaw, variant, agl = 0) {
  const config = SPECS[type][variant]
  const pos = V(x, height(s.map, x, z) + agl, z)
  const u = {
    ...config,
    id: s.next++,
    type,
    team,
    variant,
    config,
    pos,
    prev: pos.clone(),
    vel: V(),
    yaw,
    prevYaw: yaw,
    pitch: 0,
    prevPitch: 0,
    roll: 0,
    prevRoll: 0,
    turret: 0,
    prevTurret: 0,
    elevation: 0,
    prevElevation: 0,
    speed: 0,
    agl,
    onGround: agl === 0,
    maxHp: config.hp,
    recoil: 0,
    reload: 0,
    altReload: 0,
    cooldown: 0,
    cover: 0,
    rotor: 0,
    track: 0,
    turnRate: 0,
    collective: 0,
    trim: pos.y,
    steering: {},
    thinkAt: 0,
    lock: 0,
    readyAt: s.time + 1.6,
    engagement: null,
    stationary: false,
    age: 0,
  }
  s.units.push(u)
  return u
}

export function motion(s, u, c, dt) {
  u.prev.copy(u.pos)
  u.prevYaw = u.yaw
  u.prevPitch = u.pitch
  u.prevRoll = u.roll
  u.prevTurret = u.turret
  u.prevElevation = u.elevation
  for (const key of ['reload', 'altReload', 'cooldown', 'cover']) u[key] = Math.max(0, u[key] - dt)
  u.recoil *= Math.exp(-dt * 8)
  u.age += dt
  if (u.type === 'heli') rotorcraft(s, u, c, dt)
  else tracks(s, u, c, dt)
  // The same solid scenery blocks tracks, low rotors and projectiles.
  const radius = u.type === 'heli' ? 4.8 : 2.4
  const p = u.pos
  for (const o of s.cover) {
    if (p.y >= o.top + 0.2 || Math.abs(p.x - o.x) > radius + o.r || Math.abs(p.z - o.z) > radius + o.r)
      continue
    const d = Math.hypot(p.x - o.x, p.z - o.z)
    if (d < radius + o.r) {
      const impact = (radius + o.r) / (d || 0.01)
      p.x = o.x + (p.x - o.x) * impact
      p.z = o.z + (p.z - o.z) * impact
      if (u.type === 'heli' && u.speed > 8) s.damage(u, u.speed * 1.05, null, '碰撞障碍物')
      u.speed = 0
      u.vel.x = 0
      u.vel.z = 0
    }
  }
  for (const t of s.units) {
    if (t === u || t.hp <= 0 || Math.abs(p.y - t.pos.y) > 3.5) continue
    const d = planar(p, t.pos)
    if (d > 0 && d < 6.7) {
      const k = (6.7 - d) / d
      p.x += (p.x - t.pos.x) * k
      p.z += (p.z - t.pos.z) * k
      u.speed = 0
      u.vel.x = 0
      u.vel.z = 0
    }
  }
  if (Math.max(Math.abs(p.x), Math.abs(p.z)) > 1450) {
    p.x = clip(p.x, -1450, 1450)
    p.z = clip(p.z, -1450, 1450)
    u.vel.x = 0
    u.vel.z = 0
    u.speed = 0
    if (u === s.player && !s.message) s.say('已到地图边缘 · 请调头')
  }
  if (u.type === 'tank') p.y = height(s.map, p.x, p.z)
}

// Velocity-command SAS. The pilot requests a ground speed. Cyclic tilts
// the rotor disc, and acceleration comes only from lift, drag and gravity.
function rotorcraft(s, u, c, dt) {
  const f = u.config,
    p = u.pos,
    v = u.vel
  const turn = c.turn || 0
  const factor = f.response
  u.turnRate = approach(u.turnRate, turn * 1.06 * factor, 2.8 * factor * dt)
  u.yaw += u.turnRate * dt
  const nose = forward(u.yaw),
    right = forward(u.yaw + Math.PI / 2)
  const fore = v.dot(nose),
    side = v.dot(right)
  const top = f.speed
  const forwardRequest = c.brake ? 0 : (c.forward || 0) * top * ((c.forward || 0) < 0 ? 0.46 : 1)
  const sideRequest = c.brake ? 0 : (c.strafe || 0) * top * 0.37
  const k = c.brake ? 1.9 : 0.92
  const cyclicPitch = clip(((fore - forwardRequest) * k) / G, -0.47, 0.42)
  const cyclicRoll = clip(((sideRequest - side) * k) / G + 0.12 * turn, -0.56, 0.56)
  const blend = 1 - Math.exp(-dt * 4.6 * factor)
  u.pitch += ((u.onGround ? 0 : cyclicPitch) - u.pitch) * blend
  u.roll += ((u.onGround ? 0 : cyclicRoll) - u.roll) * blend
  u.rotor += dt * 30.25
  const liftInput = c.lift || 0
  // Capture the predicted stopping height on collective release so the hover
  // servo does not undo a climb after the pilot has let go of the key.
  if (Math.abs(liftInput) > 0.005) u.trim = p.y + (v.y * Math.abs(v.y)) / 10.4
  const verticalRequest =
    liftInput > 0
      ? liftInput * 12
      : liftInput < 0
        ? liftInput * (u.agl < 10 ? 3.1 : 8)
        : clip((u.trim - p.y) * 1.4, -5, 5)
  if (u.onGround && liftInput <= 0) {
    u.trim = p.y
    u.collective = 0
    u.speed = 0
    v.set(0, 0, 0)
    return
  }
  // Ground cushion, translational lift and air density affect available rotor thrust.
  const rotorAxis = Y.clone().applyQuaternion(orientation(u))
  const groundEffect = 1 + 0.14 * Math.exp(-u.agl / 4.2)
  const translational = 1 + 0.07 * clip((u.speed - 4) / 16, 0, 1)
  const available = (f.lift / f.mass) * groundEffect * translational * Math.exp(-p.y / 8200)
  const climbAccel = clip((verticalRequest - v.y) * 2.65, -6, 6)
  const demand = (G + climbAccel) / (available * Math.max(0.58, rotorAxis.y))
  u.collective += (clip(demand, 0, 1) - u.collective) * (1 - Math.exp(-dt * 8))
  v.addScaledVector(rotorAxis, u.collective * available * dt)
  v.y -= G * dt
  const drag = 0.004 + (4.85 * u.speed) / (top * top)
  v.x *= 1 - drag * dt
  v.z *= 1 - drag * dt
  u.speed = Math.hypot(v.x, v.z)
  p.addScaledVector(v, dt)
  const floor = height(s.map, p.x, p.z)
  if (p.y > 285) {
    p.y = 285
    v.y = Math.min(0, v.y)
    u.trim = 285
  }
  u.agl = p.y - floor
  if (u.agl <= 0) {
    if (!u.onGround) {
      s.event('touchdown', u)
      const excess = Math.max(0, -v.y - 4.8) + 0.35 * Math.max(0, u.speed - 8)
      if (excess > 0) s.damage(u, Math.ceil(excess * 24), null, '重着陆')
    }
    u.agl = 0
    u.onGround = true
    p.y = floor
    u.trim = floor
    v.set(0, 0, 0)
    u.speed = 0
  } else u.onGround = false
}

// Differential tracks permit pivot turns at rest and limit yaw at speed.
// Longitudinal drive force is traction limited, then engine-power limited.
function tracks(s, u, c, dt) {
  const cfg = u.config,
    p = u.pos
  const throttle = c.forward || 0
  const targetRate = ((c.turn || 0) * cfg.response * 1.09) / (1 + Math.abs(u.speed) * 0.054)
  u.turnRate = approach(u.turnRate, targetRate, dt * 2.55 * cfg.response)
  u.yaw += u.turnRate * dt
  const f = forward(u.yaw),
    r = forward(u.yaw + Math.PI / 2)
  const ground = (v, d) => height(s.map, p.x + v.x * d, p.z + v.z * d)
  const slope = Math.atan2(ground(f, 2.75) - ground(f, -2.75), 5.5)
  const camber = Math.atan2(ground(r, -1.4) - ground(r, 1.4), 2.8)
  const mass = cfg.mass
  const drive = Math.min(mass * 4.75 * cfg.response, cfg.power / Math.max(3, Math.abs(u.speed)))
  const force = drive * throttle - mass * G * Math.sin(slope) - mass * u.speed * Math.abs(u.turnRate) * 0.22
  u.speed += (dt * force) / mass
  const brake = c.brake ? 10 : !throttle ? 3.45 : Math.sign(u.speed) !== Math.sign(throttle) ? 4 : 0.38
  u.speed = clip(approach(u.speed, 0, dt * brake), -cfg.speed * 0.52, cfg.speed)
  if (c.brake && Math.abs(u.speed) < 0.1) u.speed = 0
  const smooth = 1 - Math.exp(-dt * 9)
  u.pitch += (slope + 0.017 * throttle - u.pitch) * smooth
  u.roll += (camber - u.turnRate * u.speed * 0.0024 - u.roll) * smooth
  u.track += u.speed * dt
  u.vel.copy(f).multiplyScalar(u.speed)
  u.vel.y = u.speed * Math.sin(slope)
  p.addScaledVector(u.vel, dt)
}
