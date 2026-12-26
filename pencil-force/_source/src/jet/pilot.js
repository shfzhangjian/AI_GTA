import { V, clamp, wrap, guidance, floorAt, PI } from './airframe.js'
import { flare, launch, fire, lead, visible, lockError } from './combat.js'
const rel = V(),
  aim = V()
const distance = (a, b) => a.pos.distanceTo(b.pos)
function findEnemy(sim, p) {
  let target = null,
    dist = Infinity
  for (const t of sim.planes) {
    if (t.team === p.team || t.hp <= 0) continue
    const coverWing = sim.mission === 1 && p.team && p.id % 2 === 0
    const d = distance(p, t) * (t === sim.player ? (coverWing ? 1.23 : 0.84) : 1)
    if (d < dist) {
      dist = d
      target = t
    }
  }
  return target
}
function defend(sim, p, threat, goal) {
  if (!threat) return false
  const distanceLeft = distance(threat, p)
  if (distanceLeft > 3000) return false
  if (distanceLeft < 1580 && sim.time > p.flareAt) {
    if (sim.rnd() < [0.18, 0.4, 0.64][sim.difficulty]) flare(sim, p)
    p.flareAt = sim.time + 2.65
  }
  if (p.type === 'bomber') return false
  goal.copy(p.pos).addScaledVector(p.right, p.id % 2 ? 1400 : -1400)
  goal.y = p.pos.y + (p.agl < 350 ? 600 : -130)
  return true
}
function think(sim, p) {
  const t = findEnemy(sim, p),
    goal = V()
  let speed = 204
  if (!t) {
    p.guide = guidance(
      p,
      goal.copy(sim.player.pos).addScaledVector(sim.player.right, 120),
      sim.player.speed,
      true,
      sim.map,
    )
    return
  }
  const d = distance(p, t),
    bomber = p.type === 'bomber',
    ace = p.type === 'ace',
    scout = p.type === 'scout'
  const ahead = p.forward.dot(rel.subVectors(t.pos, p.pos).normalize())
  const pursued = ahead < -0.35 && t.forward.dot(rel) < -0.6 && d < 2350
  if (bomber) {
    goal.set(p.lane || 0, 1050, 9800)
    speed = 149
  } else if (scout) {
    goal.set(1250 * Math.sin(sim.time * 0.15), 1600, -19800)
    speed = 215
    if (p.pos.z < -18700) sim.fail('侦察机飞出了峡谷')
  } else {
    goal.copy(t.pos).addScaledVector(t.vel, Math.min(4, d / 780))
    if (pursued) {
      const side = Math.sin(sim.time * 0.52 + p.id) > 0 ? 1 : -1
      goal
        .copy(p.pos)
        .addScaledVector(p.forward, 430)
        .addScaledVector(p.right, side * 950)
      goal.y = Math.max(p.pos.y + (p.agl < 370 ? 250 : Math.cos(sim.time) * 220), 340)
    }
    speed = d > 3200 ? 255 : d < 650 ? 153 : ace ? 188 : 199
  }
  const threat = sim.missiles.find((m) => m.target === p)
  const evasive = defend(sim, p, threat, goal)
  if (!scout && Math.max(Math.abs(p.pos.x), Math.abs(p.pos.z)) > 16500) goal.set(0, 1750, 0)
  p.guide = guidance(p, goal, speed, true, sim.map)
  if (evasive) p.guide.throttle = 0.56
  if (!ace && !bomber && !scout) {
    const skill = p.team ? [0.62, 0.8, 0.99][sim.difficulty] : 0.85
    p.guide.bank *= skill
    p.guide.load = clamp(p.guide.load, -2, p.limit * skill)
    const kind = d > 3200 && p.radar ? 'RADAR' : p.ir ? 'IR' : 'RADAR'
    const allowed = sim.time >= p.launchAt && d < [4200, 6800, 10000][sim.difficulty] && d > 530 && !evasive
    if (allowed && !lockError(sim, p, t, kind)) {
      if (p.lockTarget !== t || p.lockKind !== kind) {
        p.lockTarget = t
        p.lockKind = kind
        p.lockStart = sim.time
      }
      if (sim.time - p.lockStart > (kind === 'IR' ? 1 : 1.5)) {
        launch(sim, p, t, kind)
        p.lockTarget = null
      }
    } else p.lockTarget = null
  }
  p.burstTarget = null
  if (
    !scout &&
    d < (ace ? 1700 : 1350) &&
    (bomber ? ahead < -0.45 : ahead > (ace ? 0.91 : 0.975)) &&
    visible(sim.map, p.pos, t.pos)
  ) {
    const burstWindow = p.team ? [0.26, 0.42, 0.65][sim.difficulty] : 0.5
    if ((sim.time * 0.84 + p.id * 0.36) % 1 < burstWindow) p.burstTarget = t
  }
}
export function computerPilot(sim, p) {
  if (sim.time - p.lastThink > 0.074) {
    think(sim, p)
    p.lastThink = sim.time
  }
  if (p.burstTarget && p.burstTarget.hp > 0) {
    lead(p, p.burstTarget, aim).sub(p.pos).normalize()
    if (sim.time >= p.triggerAt) {
      fire(sim, p, aim, p.type === 'bomber')
      // Pilots fire measured bursts. Even on a steady lead, leave room for a break.
      p.triggerAt += p.team ? [0.057, 0.035, 0.013][sim.difficulty] : 0.035
    }
  }
  return p.guide
}
export function landing(sim) {
  const p = sim.player,
    { x, y, z } = p.pos,
    d = 7150 - z
  const aligned = Math.cos(p.yaw) < -0.885 && Math.abs(x) < Math.max(35, d * 0.18)
  const glideHeight = Math.max(22, 21.8 + Math.max(0, d + 166) * 0.064 + Math.max(0, d - 490) * 0.093)
  sim.approach = {
    distance: d,
    lateral: -x,
    glide: y - glideHeight,
    heading: PI,
    aligned,
    targetSpeed: Math.round(clamp(82 + d * 0.008, 82, 155) * 3.6),
  }
  if (d > 2700 && aligned && Math.abs(x) < 1200) sim.final = true
  if (d < -2400 && !p.onGround) sim.final = false
  if (!sim.final) {
    const step = V(0, 760, 2360)
    if (step.distanceTo(p.pos) < 1120) sim.final = true
    else return step
  }
  const ahead = clamp(p.speed * 3.1, 220, 530),
    look = d - ahead
  return V(
    0,
    Math.max(22, 21.8 + Math.max(0, look + 166) * 0.064 + Math.max(0, look - 490) * 0.093),
    z + ahead,
  )
}
export function assisted(sim) {
  const p = sim.player
  const returning = !!sim.approach
  if (p.onGround) {
    if (returning)
      return { bank: 0, load: 0, throttle: 0, brake: true, yaw: clamp(wrap(PI - p.yaw) * 3, -0.4, 0.4) }
    return { bank: 0, load: 2, throttle: 1, brake: false, yaw: clamp(wrap(-p.yaw) * 3, -1, 1) }
  }
  if (!returning && p.agl > 25) p.gear = false
  const ring = sim.rings[0],
    t = sim.target
  let goal = sim.waypoint?.clone(),
    speed = 170,
    avoid = true
  if (returning) {
    const d = sim.approach.distance
    speed = sim.final ? sim.approach.targetSpeed / 3.6 : 151
    if (sim.final) {
      p.gear = d < 2500
      avoid = false
      if ((d > 0 && Math.abs(p.pos.x) > Math.max(200, d * 0.45) && d < 1900) || (d < 1800 && p.agl > 450)) {
        sim.final = false
        sim.say('进近过高，重新对正跑道')
      }
    }
  } else if (ring) {
    speed = 161
    avoid = false
    if (goal.distanceTo(p.pos) < 118) {
      const next = sim.rings[1]?.pos || goal.clone().addScaledVector(ring.normal, 2000)
      goal.lerp(next, 0.28)
    }
  } else if (t) {
    const balloon = t.type === 'balloon'
    goal = balloon ? t.pos.clone() : lead(p, t)
    const d = distance(p, t)
    if (!balloon) goal.y -= clamp(p.aoa, -0.08, 0.055) * d * 0.9
    speed = balloon ? 162 : clamp((t.speed || 165) + (d > 1500 ? 113 : 12), 162, 345)
    if (balloon && d < 380 && goal.y - floorAt(sim.map, goal.x, goal.z) > 100) avoid = false
    if (p.agl < 55 && p.speed < 108) goal.y = Math.max(goal.y, p.pos.y + d * 0.14)
  }
  if (!goal) return { roll: 0, pitch: 0 }
  const c = guidance(p, goal, speed, avoid, sim.map)
  if (returning && sim.final && sim.approach.distance < 45) {
    c.throttle = 0
    c.brake = true
  }
  return c
}
