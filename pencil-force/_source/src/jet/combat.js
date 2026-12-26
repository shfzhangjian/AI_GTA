import { V, G, clamp, floorAt } from './airframe.js'
const MUZZLE = 1030
const aim = V(),
  delta = V(),
  impact = V(),
  line = V()
const rangeTo = (a, b) => a.pos.distanceTo(b.pos)
export function visible(map, a, b) {
  const n = Math.ceil(a.distanceTo(b) / 87)
  for (let i = 1; i < n; i++) {
    line.lerpVectors(a, b, i / n)
    if (line.y <= floorAt(map, line.x, line.z)) return false
  }
  return true
}
// Solve time to impact including launch velocity inherited from the gun platform.
export function lead(p, target, out = V(), speed = MUZZLE) {
  delta.subVectors(target.pos, p.pos)
  aim.subVectors(target.vel, p.vel)
  const a = speed * speed - aim.lengthSq(),
    b = delta.dot(aim)
  const t = a > 1 ? (b + Math.sqrt(b * b + a * delta.lengthSq())) / a : delta.length() / speed
  out.copy(target.pos).addScaledVector(aim, t)
  out.y += 0.5 * G * t * t
  return out
}
export function lockError(sim, p, t, weapon) {
  if (weapon === 'GUN') return '本次飞行仅限航炮'
  if (!p[weapon.toLowerCase()]) return '导弹用完了'
  if (!t || t.hp <= 0) return '没有目标'
  const ir = weapon === 'IR'
  delta.subVectors(t.pos, p.pos)
  const d = delta.length()
  if (d > (ir ? 5000 : 17000)) return '太远'
  if (d < (ir ? 155 : 300)) return '太近'
  if (p.forward.dot(delta) / d < (ir ? 0.81 : 0.73)) return '把机头对准目标'
  if (!visible(sim.map, p.pos, t.pos)) return '在山丘后面'
  return ''
}
export function track(sim, dt) {
  const p = sim.player,
    t = sim.target
  sim.lead = t ? lead(p, t, sim.lead || V()) : null
  const why = lockError(sim, p, t, sim.weapon)
  if (why) {
    sim.lock = 0
    sim.lockReason = why
    return
  }
  let duration = 1.5
  if (sim.weapon === 'IR') {
    // A target flying away exposes its nozzle. A head-on shot requires longer dwell.
    const aspect = t.forward ? t.forward.dot(delta.normalize()) : 1
    duration = (1.2 - 0.24 * aspect) / (t.ab ? 1.21 : 1)
  }
  if (sim.lock < 1) {
    sim.lock = Math.min(1, sim.lock + dt / duration)
    if (sim.lock === 1) sim.fx('lock', p)
  }
  sim.lockReason = sim.lock === 1 ? '已锁定' : '仍在锁定'
}
export function launch(sim, p, target, kind) {
  const pos = p.pos
    .clone()
    .addScaledVector(p.right, p[kind.toLowerCase()] % 2 ? 2.6 : -2.6)
    .addScaledVector(p.up, -0.75)
  sim.missiles.push({
    pos,
    prev: pos.clone(),
    vel: p.vel.clone().addScaledVector(p.forward, 85),
    team: p.team,
    id: sim.next++,
    kind,
    target,
    owner: p,
    age: 0,
    active: kind === 'IR',
    travel: 0,
    decoy: false,
  })
  p[kind.toLowerCase()]--
  p.launchAt = sim.time + (p === sim.player ? 0.62 : 6 + sim.rnd() * 4)
  sim.fx('launch', p)
}
export function flare(sim, p) {
  if (!p.flares || p.flareAt > sim.time) return false
  p.flareAt = sim.time + 0.6
  const pos = p.pos.clone().addScaledVector(p.forward, -5)
  const decoy = {
    pos,
    prev: pos.clone(),
    vel: p.vel
      .clone()
      .multiplyScalar(0.48)
      .addScaledVector(p.right, p.flares % 2 ? -44 : 44)
      .addScaledVector(p.up, -25),
    team: p.team,
    id: sim.next++,
    age: 0,
  }
  sim.flares.push(decoy)
  p.flares--
  sim.fx('flare', p)
  for (const m of sim.missiles) {
    if (m.target !== p || rangeTo(p, m) > 3600) continue
    const factor = (m.kind === 'IR' ? 1 : 0.67) * (p.ab ? 0.49 : 1) * (p === sim.player ? 1.28 : 0.58)
    if (sim.rnd() < 0.85 * factor) {
      m.target = decoy
      m.decoy = true
    }
  }
  return true
}
export function fire(sim, p, direction = p.forward, tail = false) {
  if (p.gun < 1 || p.triggerAt > sim.time + 1e-6) return
  p.triggerAt = sim.time + 0.025
  p.gun--
  const pos = p.pos.clone().addScaledVector(p.forward, tail ? -16 : 5)
  let dir = direction
  if (p === sim.player && sim.target && sim.lead) {
    // Light gun harmonisation within a narrow cone around the boresight.
    delta.subVectors(sim.lead, p.pos).normalize()
    if (p.forward.dot(delta) > Math.cos([0.11, 0.075, 0.036][sim.difficulty])) dir = delta
  }
  const spread = p === sim.player ? 2 : p.type === 'ace' ? 5 : 12
  const vel = p.vel
    .clone()
    .addScaledVector(dir, MUZZLE)
    .addScaledVector(p.right, (sim.rnd() - 0.5) * spread)
    .addScaledVector(p.up, (sim.rnd() - 0.5) * spread)
  sim.bullets.push({ id: sim.next++, pos, prev: pos.clone(), vel, age: 0, team: p.team, owner: p })
  if (sim.time - p.gunFx > 0.068) {
    sim.fx('gun', p)
    p.gunFx = sim.time
  }
}
function above(sim, p) {
  return p.pos.y > floorAt(sim.map, p.pos.x, p.pos.z)
}
// Closest separation along the entire step, in relative coordinates. Fast shots
// cannot skip through a small aircraft even if the frame rate drops.
function hit(a, b, r) {
  delta.subVectors(a.prev, b.prev)
  impact.subVectors(a.pos, b.pos).sub(delta)
  const t = clamp(-delta.dot(impact) / (impact.lengthSq() || 1), 0, 1)
  return delta.addScaledVector(impact, t).lengthSq() < r * r
}
function updateMissile(sim, m, dt) {
  m.age += dt
  m.prev.copy(m.pos)
  const target = m.target
  const radar = m.kind === 'RADAR'
  if (target) {
    const distance = rangeTo(target, m)
    if (radar && distance < 2500) m.active = true
    if (
      target.hp <= 0 ||
      (m.decoy && target.age > 2.3) ||
      (!m.active &&
        (m.owner.hp <= 0 ||
          m.owner.forward.dot(delta.subVectors(target.pos, m.owner.pos).normalize()) < 0.59 ||
          !visible(sim.map, m.owner.pos, target.pos)))
    ) {
      if (m.owner === sim.player && !m.active) sim.say('目标离开雷达照射范围', 1.3)
      m.target = null
    }
  }
  const speed = Math.min(radar ? 1120 : 835, m.vel.length() + dt * (radar ? 190 : 255))
  m.vel.normalize()
  if (m.target) {
    delta.subVectors(target.pos, m.pos)
    const d = delta.length()
    if (d > 30 && m.vel.dot(delta) / d < -0.3) m.target = null
    else {
      // Lead pursuit with a hard acceleration limit and finite seeker aperture.
      const eta = d / Math.max(220, speed - delta.dot(target.vel) / Math.max(1, d))
      delta.addScaledVector(target.vel, Math.min(8, eta) * 0.94).normalize()
      const angle = Math.acos(clamp(m.vel.dot(delta), -1, 1))
      const maxTurn = ((radar ? 31 : 43) * G * dt) / speed
      if (angle > 1e-5) m.vel.lerp(delta, Math.min(1, maxTurn / angle)).normalize()
    }
  }
  m.vel.multiplyScalar(speed)
  m.pos.addScaledVector(m.vel, dt)
  m.travel += speed * dt
  if (!above(sim, m)) {
    sim.fx('explosion', m)
    return false
  }
  if (m.target && hit(m, target, target.type === 'bomber' ? 31 : 20)) {
    if (!m.decoy) sim.damage(target, radar ? 123 : 92, m.owner, true)
    sim.fx('explosion', m)
    return false
  }
  return m.travel < (radar ? 20300 : 6900)
}
export function projectiles(sim, dt) {
  const targets = sim.balloons.length ? sim.balloons : sim.planes
  sim.bullets = sim.bullets.filter((b) => {
    b.age += dt
    b.prev.copy(b.pos)
    b.vel.y -= G * dt
    b.pos.addScaledVector(b.vel, dt)
    if (b.age > 2.5 || !above(sim, b)) return false
    for (const t of targets) {
      if (t.team === b.team || t.hp <= 0) continue
      const radius = t.radius || (t.type === 'bomber' ? 20 : t === sim.player ? 7 : 10)
      if (hit(b, t, radius)) {
        sim.damage(t, b.owner === sim.player ? 11 : 4, b.owner, false)
        return false
      }
    }
    return true
  })
  sim.flares = sim.flares.filter((f) => {
    f.age += dt
    f.prev.copy(f.pos)
    f.vel.multiplyScalar(1 - dt * 1.15)
    f.vel.y -= dt * G
    f.pos.addScaledVector(f.vel, dt)
    return f.age < 3 && above(sim, f)
  })
  sim.missiles = sim.missiles.filter((m) => updateMissile(sim, m, dt))
  sim.incoming = null
  for (const m of sim.missiles) {
    if (
      m.target === sim.player &&
      (!sim.incoming || rangeTo(m, sim.player) < rangeTo(sim.incoming, sim.player))
    )
      sim.incoming = m
  }
}
