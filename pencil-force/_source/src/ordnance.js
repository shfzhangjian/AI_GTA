import { Box3, Ray } from 'three'
import { V, Y, G, clip, wrap, approach, forward, orientation } from './physics.js'
import { height } from './terrain.js'

const muzzleSpeed = { shell: 1120, gun: 806, mg: 870, missile: 115 }
const box = new Box3(),
  ray = new Ray(),
  point = V(),
  test = V()
export const center = (u) => u.pos.clone().addScaledVector(Y, u.type === 'tank' ? 1.48 : 1.82)
const occludes = (s, p) => {
  for (const o of s.cover) {
    if (
      p.y < o.top &&
      Math.abs(p.x - o.x) < o.r &&
      Math.abs(p.z - o.z) < o.r &&
      (p.x - o.x) ** 2 + (p.z - o.z) ** 2 < o.r ** 2
    )
      return true
  }
  return false
}
export function visible(s, a, b) {
  const n = Math.ceil(a.distanceTo(b) / 5)
  for (let i = 1; i < n; i++) {
    test.lerpVectors(a, b, i / n)
    if (test.y < height(s.map, test.x, test.z) || occludes(s, test)) return false
  }
  return true
}
export function decoy(s, u) {
  if (u.cooldown > 0 || u.decoys <= 0) {
    if (u === s.player) s.say(!u.decoys ? '防御弹药已用完' : '防御系统冷却中', 1.2)
    return
  }
  u.decoys--
  const heli = u.type === 'heli'
  u.cooldown = heli ? 2.4 : 9
  u.cover = heli ? 1.35 : 5.2
  s.event(heli ? 'flare' : 'smoke', u, center(u))
  for (const shot of s.shots) {
    if (shot.target !== u) continue
    shot.target = null
    shot.vel.addScaledVector(Y, 48).addScaledVector(forward(u.yaw + Math.PI / 2), 66)
  }
  if (u === s.player) s.say(heli ? '已投放诱饵弹' : '烟幕掩护', 1.25)
}
function spawn(s, u, kind, pos, dir, target) {
  const velocity = dir.clone().multiplyScalar(muzzleSpeed[kind]).add(u.vel)
  if (u !== s.player) {
    const error =
      (u.team ? [0.021, 0.012, 0.005][s.difficulty] : 0.007) *
      Math.max(0.5, 130 / Math.max(1, pos.distanceTo(target.pos)))
    velocity.addScaledVector(Y, (s.random() - 0.5) * error * muzzleSpeed[kind])
    velocity.addScaledVector(forward(u.yaw + Math.PI / 2), (s.random() - 0.5) * error * muzzleSpeed[kind])
  }
  s.shots.push({
    id: s.next++,
    kind,
    pos,
    prev: pos.clone(),
    vel: velocity,
    age: 0,
    team: u.team,
    owner: u,
    target: kind === 'missile' ? target : null,
  })
  s.event('fire', u, pos, kind)
  if (kind === 'shell' || kind === 'gun') u.recoil = 1
}

export function weapons(s, u, c, t, dt) {
  const player = u === s.player,
    heli = u.type === 'heli'
  const shell = c.alt && !heli ? 'mg' : heli ? 'gun' : 'shell'
  const q = orientation(u)
  const pivot = V(0, heli ? 0.86 : 2.21, heli ? -4.32 : -0.09)
    .applyQuaternion(q)
    .add(u.pos)
  const goal = c.aim?.isVector3 ? c.aim.clone() : t ? center(t) : V(0, 0, -520).applyQuaternion(q).add(pivot)
  const line = goal.clone().sub(pivot)
  const length = line.length()
  const eta = length / muzzleSpeed[shell]
  if (t && !c.aim) line.addScaledVector(t.vel, eta)
  line.addScaledVector(u.vel, -eta)
  line.y += G * eta * eta * 0.5
  const local = line.clone().applyQuaternion(q.clone().invert())
  const maxYaw = heli ? 1.89 : Math.PI
  const heading = clip(Math.atan2(local.x, -local.z), -maxYaw, maxYaw)
  const elevation = clip(
    Math.atan2(local.y, Math.hypot(local.x, local.z)),
    heli ? -1.05 : -0.23,
    heli ? 0.29 : 0.47,
  )
  const rate = (heli ? 2.65 : 0.96) * u.config.response
  u.turret += clip(wrap(heading - u.turret), -rate * dt, rate * dt)
  u.elevation = approach(u.elevation, elevation, (heli ? 2.2 : 0.65) * dt)
  const barrel = forward(u.turret).multiplyScalar(Math.cos(u.elevation))
  barrel.y = Math.sin(u.elevation)
  barrel.applyQuaternion(q)
  const bore = pivot.clone()
  if (!heli) bore.addScaledVector(forward(u.turret).applyQuaternion(q), 1.52)
  const muzzle = bore.addScaledVector(barrel, heli ? 1.73 : 4.19 - u.recoil * 0.31)
  const aligned = barrel.dot(line.clone().normalize()) > Math.cos(clip(1.15 / length, 0.0018, 0.028))
  let reason = ''
  if (heli) {
    const seeker = t ? center(t).sub(pivot) : null
    const range = seeker?.length() || 0
    if (!u.ammo) reason = '导弹用完了'
    else if (!t) reason = '没有目标'
    else if (range > 1250) reason = '太远'
    else if (range < 27) reason = '太近'
    else if (seeker.dot(forward(u.yaw)) < 0.55 * range) reason = '机头对准目标'
    else if (t.cover > 0) reason = '目标受干扰'
    else if (!visible(s, pivot, center(t))) reason = '地形遮挡'
    else if (u.altReload > 0) reason = '导弹装填中'
    const before = u.lock
    u.lock = reason ? 0 : Math.min(1, u.lock + dt / 0.94)
    if (u.lock === 1 && before < 1) s.event('lock', u)
  }
  if (player) {
    s.aim = goal
    s.lead = t ? line.clone().add(pivot) : null
    s.lock = u.lock
    s.lockReason = reason || (u.lock === 1 ? '已锁定' : '锁定中')
    s.bore = barrel
      .clone()
      .multiplyScalar(Math.max(0, length - pivot.distanceTo(muzzle)))
      .add(muzzle)
  }
  if (player && !heli && c.fire && t && !c.aim && u.reload <= 0) {
    // With automatic targeting, accept a quick click while the turret is slewing.
    // Manual point fire remains immediate, including unaimed suppressive shots.
    u.queued = t
    u.queueUntil = s.time + 1.1
  }
  if (u.queued && (u.queued !== t || s.time > u.queueUntil || c.aim)) u.queued = null
  if ((c.fire || u.queued) && u.reload <= 0 && (aligned || (player && (heli || c.aim || !t)))) {
    u.queued = null
    if (u.gun > 0) {
      spawn(s, u, heli ? 'gun' : 'shell', muzzle, barrel, t)
      u.gun--
      u.reload = u.reloadMax
    } else if (player && !s.message) s.say('主武器弹药用完了', 1)
  }
  if (c.alt && heli && u.lock === 1 && t) {
    const rail = V(u.ammo % 2 ? 2.25 : -2.25, 1.6, -1.92)
      .applyQuaternion(q)
      .add(u.pos)
    spawn(s, u, 'missile', rail, center(t).sub(rail).normalize(), t)
    u.ammo--
    u.lock = 0
    u.altReload = 2.5
    if (player) s.say('导弹已发射', 1)
  } else if (c.alt && !heli && u.altReload <= 0 && u.ammo > 0 && (player || aligned)) {
    spawn(s, u, 'mg', muzzle.clone().addScaledVector(forward(u.yaw + u.turret + Math.PI / 2), 0.28), barrel, t)
    u.ammo--
    u.altReload = 0.079
  } else if (c.alt && player && !s.message && !c.assist) {
    if (heli) s.say(s.lockReason, 0.65)
    else if (!u.ammo) s.say('机枪弹药用完了', 1)
  }
}

// Swept segment in target coordinates, preserving the thin side profile at high speed.
function intersects(a, b, u) {
  const tank = u.type === 'tank'
  const inv = orientation(u).invert()
  ray.origin.subVectors(a, u.pos).applyQuaternion(inv)
  ray.direction.subVectors(b, a).applyQuaternion(inv)
  const length = ray.direction.length()
  ray.direction.normalize()
  box.min.set(tank ? -1.9 : -1.5, 0.03, tank ? -3.55 : -4.15)
  box.max.set(tank ? 1.9 : 1.5, tank ? 2.95 : 3.6, tank ? 3.55 : 4.32)
  if (!ray.intersectBox(box, point) || point.distanceTo(ray.origin) > length) return false
  return true
}

function strike(s, b, t) {
  const player = b.owner === s.player
  const shell = b.kind === 'shell',
    missile = b.kind === 'missile'
  const tank = t.type === 'tank'
  const direction = b.vel.clone().normalize()
  const front = -direction.dot(forward(t.yaw))
  const plunging = direction.y < -0.22
  let damage = { shell: 127, missile: 155, gun: 12, mg: 4.25 }[b.kind]
  if (tank) {
    // Spaced glacis, weaker flank, rear plate and thin roof.
    if (plunging) damage *= 1.34
    else if (front > 0.73) damage *= shell ? 0.78 : missile ? 0.82 : b.kind === 'mg' ? 0.22 : 0.5
    else if (front < -0.53) damage *= 1.48
    if (
      !missile &&
      !plunging &&
      front > 0.73 &&
      (shell ? Math.abs(direction.y) < 0.05 && front < 0.78 : s.random() < 0.26)
    ) {
      s.event('ricochet', t, b.pos, b.kind)
      return
    }
  }
  if (shell) damage *= 1 + b.owner.variant * 0.11
  if (!player) damage *= b.team ? [0.195, 0.325, 0.52][s.difficulty] : 0.38
  if (!tank && shell && !player) damage *= 0.54
  if (!tank && missile && !player) damage *= 0.72
  if (!player && t.cover > 0) damage *= 0.22
  s.event('hit', t, b.pos, b.kind)
  s.damage(t, damage, b.owner, '遭敌方火力击毁')
}

function advance(s, b, dt) {
  b.prev.copy(b.pos)
  b.age += dt
  if (b.kind === 'missile') {
    const speed = Math.min(346, b.vel.length() + dt * 185)
    b.vel.normalize()
    if (b.target && b.target.hp > 0) {
      const goal = center(b.target)
      const time = goal.distanceTo(b.pos) / speed
      const lead = goal
        .addScaledVector(b.target.vel, time * 0.93)
        .sub(b.pos)
        .normalize()
      b.vel.lerp(lead, Math.min(1, dt * 14)).normalize()
    } else b.target = null
    b.vel.multiplyScalar(speed)
  } else b.vel.y -= G * dt
  b.pos.addScaledVector(b.vel, dt)
  for (const u of s.units) {
    if (u.team === b.team || u.hp <= 0 || Math.abs(u.pos.x - b.pos.x) > 21 || Math.abs(u.pos.z - b.pos.z) > 21)
      continue
    if (intersects(b.prev, b.pos, u)) {
      b.pos.copy(point).applyQuaternion(orientation(u)).add(u.pos)
      strike(s, b, u)
      if (b.kind === 'missile' || b.kind === 'shell') s.event('blast', b.owner, b.pos, b.kind)
      return false
    }
  }
  const samples = b.kind === 'shell' ? 3 : 2
  for (let n = 1; n <= samples; n++) {
    test.lerpVectors(b.prev, b.pos, n / samples)
    if (test.y <= height(s.map, test.x, test.z) || occludes(s, test)) {
      s.event(b.kind === 'shell' || b.kind === 'missile' ? 'blast' : 'hit', b.owner, test, b.kind)
      return false
    }
  }
  return b.age < (b.kind === 'missile' ? 6 : 2.1)
}
export function flight(s, dt) {
  s.shots = s.shots.filter((b) => advance(s, b, dt))
  s.incoming = s.shots.find((b) => b.target === s.player) || null
}
