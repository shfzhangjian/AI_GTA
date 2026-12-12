// Screen-space rigid ball, segmented rails and two driven, tapered flippers.
// The integration step keeps a maximum-speed shot below 1/2 radius per step.
const H = 1 / 360
const G = 1220
const REST = 24 * Math.PI / 180
const TRAVEL = 55 * Math.PI / 180
const MAX_SPEED = 2120
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const angleAt = (side, t) => (side === 1 ? 0 : Math.PI) +
  side * (REST - TRAVEL * (t < 0.8 ? t / 0.9 : 1 - (1 - t) ** 2 / 0.36))

function segments(layout) {
  const list = []
  layout.walls.forEach(({ points, kind, r }, index) => {
    const radius = r + layout.ballR
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i - 1], [u, endY] = points[i]
      // Blend the ramp into the thicker flipper hub. The unadjusted curves
      // leave a shallow pocket that can catch the ball as a cradle releases.
      const v = endY - (kind === 'ramp' && i === points.length - 1 ? 4 : 0)
      const dx = u - x, dy = v - y
      if (!dx && !dy) continue
      list.push({
        x, y, dx, dy, radius, index, kind,
        active: kind === 'sling' && i === 1,
        inv: 1 / (dx * dx + dy * dy),
        x0: Math.min(x, u) - radius, x1: Math.max(x, u) + radius,
        y0: Math.min(y, v) - radius, y1: Math.max(y, v) + radius
      })
    }
  })
  return list
}

export class Physics {
  constructor(layout, callback = () => {}) {
    this.layout = layout
    this.emit = callback
    this.rails = segments(layout)
    this.targets = []
    for (const type of ['bumper', 'peg']) {
      layout[type + 's'].forEach(({x, y, r}, index) => {
        this.targets.push({x, y, radius: r + layout.ballR, type, index})
      })
    }
    this.collected = layout.gems.map(() => false)
    this.flippers = layout.flippers.map(f => ({...f}))
    this.ball = {}
    this.reset()
  }

  reset() {
    Object.assign(this.ball, { x: 660, y: 914, vx: 0, vy: 0 })
    this.flippers.forEach(f => {
      f.t = 0
      f.angle = angleAt(f.side, 0)
      f.omega = 0
    })
    this.time = 0
    this.accum = 0
    this.nextKnock = this.nextNudge = 0
    this.slingHeat = this.lastSling = 0
    this.nextSling = this.layout.walls.map(() => 0)
    for (const t of this.targets) t.ready = 0
    this.gemInside = this.layout.gems.map(() => false)
    this.refill()
    this.active = false
    this.shield = false
    this.drained = false
    this.anchorX = 660
    this.anchorY = 914
    this.anchorTime = 0
  }

  refill() {
    this.collected.fill(false)
  }

  launch(power = 1) {
    if (this.active || this.drained) return false
    const b = this.ball
    b.vy = -1535 - clamp(power, 0, 1) * 566
    this.active = true
    this.shield = true
    this.shieldUntil = this.time + 4.5
    this.anchorTime = this.time
    return true
  }

  nudge() {
    const b = this.ball
    if (!this.active || this.time < this.nextNudge || b.x > 626 || b.y > 982) return false
    this.nextNudge = this.time + 0.85
    b.vx += (Math.random() < 0.5 ? -1 : 1) * 210
    b.vy -= 285
    return true
  }

  step(dt, left, right) {
    this.accum += clamp(dt, 0, 1 / 30)
    while (this.accum + 1e-12 >= H) {
      this.accum -= H
      this.time += H
      for (const f of this.flippers) {
        f.t = clamp(f.t + ((f.side === 1 ? left : right) ? H / 0.078 : -H / 0.122), 0, 1)
        const next = angleAt(f.side, f.t)
        f.omega = (next - f.angle) / H
        f.angle = next
      }
      if (this.active) this.integrate()
    }
  }

  hit(type, index, speed) {
    this.emit(type, { x: this.ball.x, y: this.ball.y, index, power: clamp(speed / 1260, 0, 1) })
  }

  knock(index, speed) {
    if (speed < 165 || this.time < this.nextKnock) return
    this.nextKnock = this.time + 0.058
    this.hit('wall', index, speed)
  }

  rail(s) {
    const b = this.ball
    if (b.x < s.x0 || b.x > s.x1 || b.y < s.y0 || b.y > s.y1) return
    const px = b.x - s.x, py = b.y - s.y
    const t = clamp((px * s.dx + py * s.dy) * s.inv, 0, 1)
    const dx = px - t * s.dx, dy = py - t * s.dy, d2 = dx * dx + dy * dy
    if (d2 >= s.radius * s.radius) return
    const d = Math.sqrt(d2)
    const nx = d ? dx / d : 0, ny = d ? dy / d : -1
    b.x += nx * (s.radius - d + 0.001)
    b.y += ny * (s.radius - d + 0.001)
    const approach = -(b.vx * nx + b.vy * ny)
    if (approach <= 0) return
    // A shared solenoid cool-down prevents a stable orbit between the slings.
    const heat = Math.max(0, this.slingHeat - (this.time - this.lastSling))
    const kick = s.active && this.time >= this.nextSling[s.index] && heat < 2.6
    const bounce = s.kind === 'ramp' ? 0.33 : s.kind === 'outer' ? 0.57 : 0.74
    const out = kick ? Math.max(642 + Math.sin(this.time * 11.43) * 67, approach * 0.95) : (approach < 32 ? 0 : approach * bounce)
    b.vx += (out + approach) * nx
    b.vy += (out + approach) * ny
    if (kick) {
      this.lastSling = this.time
      this.slingHeat = heat + 1.3
      this.nextSling[s.index] = this.time + 0.12
      this.hit('sling', s.index, out)
    } else {
      this.knock(s.index, approach)
    }
  }

  target(t) {
    const b = this.ball
    const dx = b.x - t.x, dy = b.y - t.y, d2 = dx * dx + dy * dy
    if (d2 >= t.radius * t.radius) return
    const d = Math.sqrt(d2)
    const nx = d ? dx / d : 0, ny = d ? dy / d : -1
    b.x = t.x + nx * (t.radius + 0.001)
    b.y = t.y + ny * (t.radius + 0.001)
    const approach = -(b.vx * nx + b.vy * ny)
    if (approach <= 0) return
    const charged = this.time >= t.ready
    const impulse = t.type === 'bumper' ? 780 : 485
    const out = charged ? Math.max(impulse, approach * 0.95) : approach * 0.69
    // A small tangential impulse from the rubber breaks symmetric bounce loops.
    const tangent = charged ? Math.sin(this.time * 9.3 + t.index) * 51 : 0
    b.vx += (out + approach) * nx - tangent * ny
    b.vy += (out + approach) * ny + tangent * nx
    if (charged) {
      t.ready = this.time + 0.105
      this.hit(t.type, t.index, out)
    }
  }

  paddle(f, index) {
    const b = this.ball
    const px = b.x - f.x, py = b.y - f.y
    const ux = Math.cos(f.angle), uy = Math.sin(f.angle)
    // Minimize distance minus local radius along the tapered capsule.
    const slope = (f.r - f.tip) / f.length
    const normalDist = Math.abs(px * uy - py * ux)
    const station = clamp(px * ux + py * uy - slope * normalDist / Math.sqrt(1 - slope ** 2), 0, f.length)
    const radius = f.r + this.layout.ballR - slope * station
    const dx = px - ux * station, dy = py - uy * station
    const d2 = dx * dx + dy * dy
    if (d2 >= radius * radius) return
    const d = Math.sqrt(d2)
    const nx = d ? dx / d : 0, ny = d ? dy / d : -1
    b.x += nx * (radius - d + 0.001)
    b.y += ny * (radius - d + 0.001)
    // Relative closing speed at the contact point of the rotating paddle.
    const normalSpeed = f.omega * station * (ux * ny - uy * nx)
    const approach = normalSpeed - (b.vx * nx + b.vy * ny)
    if (approach <= 0) return
    const restitution = normalSpeed > 100 ? 0.45 : 0.32
    const push = approach * (1 + (approach > 36 ? restitution : 0))
    b.vx += nx * push
    b.vy += ny * push
    this.knock(-1 - index, approach)
  }

  integrate() {
    const b = this.ball
    b.vx *= 1 - 0.053 * H
    b.vy = b.vy * (1 - 0.053 * H) + G * H
    b.x += b.vx * H
    b.y += b.vy * H

    for (const s of this.rails) this.rail(s)
    for (const t of this.targets) this.target(t)
    if (b.y > 790) {
      for (let i = 0; i < this.flippers.length; i++) this.paddle(this.flippers[i], i)
    }
    // A return through the launch lane hits the spring again.
    if (b.x > 627 && b.y >= 914 && b.vy > 0) {
      b.y = 914
      b.vy = -1900
      this.knock(1, 850)
    }
    if (this.time >= this.shieldUntil) this.shield = false
    if (this.shield && b.y >= 969 && b.vy > 0 && b.x < 627) {
      this.shield = false
      // Keep the save off-axis so the lowest bumper cannot simply send it
      // straight back down the center.
      b.vx = (b.x < 328 ? 75 : -75) + clamp((328 - b.x) * 1.3 - b.vx * 0.078, -110, 110)
      b.vy = -1350
      this.hit('save', -1, 1350)
    }
    if (b.y > 1050) {
      this.drained = true
      this.active = false
      this.hit('drain', -1, b.vy)
      return
    }
    const speed = Math.hypot(b.vx, b.vy)
    if (speed > MAX_SPEED) {
      b.vx *= MAX_SPEED / speed
      b.vy *= MAX_SPEED / speed
    }

    for (let i = 0; i < this.layout.gems.length; i++) {
      const g = this.layout.gems[i]
      const inside = (g.x - b.x) ** 2 + (g.y - b.y) ** 2 < (this.layout.ballR + 15) ** 2
      const entered = inside && !this.gemInside[i]
      this.gemInside[i] = inside
      if (entered && !this.collected[i]) {
        this.collected[i] = true
        this.hit('gem', i, speed)
      }
    }

    // A player can cradle the ball indefinitely. Elsewhere, free it if wedged.
    if ((b.x - this.anchorX) ** 2 + (b.y - this.anchorY) ** 2 > 68 ** 2 ||
        (b.y > 834 && this.flippers.some(f => f.t === 1 && Math.abs(f.x - b.x) < 154))) {
      this.anchorX = b.x
      this.anchorY = b.y
      this.anchorTime = this.time
    } else if (this.time - this.anchorTime > 1.35) {
      b.vx = (328 > b.x ? 1 : -1) * 290
      b.vy = -510
      this.anchorTime = this.time
    }
  }
}
