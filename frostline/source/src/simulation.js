export const modes = [
  { name: '高山竞速', icon: 'race', tip: '穿过蓝色旗门加速，抢先冲过终点', action: '开始比赛' },
  { name: '雪崩逃生', icon: 'slide', tip: '保持加速，甩开身后逼近的雪崩', action: '开始逃生' },
  { name: '自由滑行', icon: 'jump', tip: '冲上跳台，腾空时按住方向键转体得分', action: '开始滑行' },
]
export const courses = [
  {
    name: '云顶雪峰',
    length: 1600,
    level: '初级',
    weather: 'sun',
    temp: '−6°C',
    slope: 0.225,
    width: 11,
    seed: 496,
  },
  {
    name: '暮光松谷',
    length: 2100,
    level: '中级',
    weather: 'sunset',
    temp: '−9°C',
    slope: 0.255,
    width: 10,
    seed: 120,
  },
  {
    name: '风暴山脊',
    length: 2600,
    level: '高级',
    weather: 'snow',
    temp: '−14°C',
    slope: 0.29,
    width: 9.4,
    seed: 431,
  },
]
export const clamp = (x, lo = 0, hi = 1) => Math.max(lo, Math.min(x, hi))
export const damp = (x, y, f, dt) => x + (y - x) * (1 - Math.exp(-f * dt))
export const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
export function rand(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export const timeString = (t) =>
  String(Math.floor(t / 60)).padStart(2, '0') +
  ':' +
  String(Math.floor(t % 60)).padStart(2, '0') +
  '.' +
  String(Math.floor(t * 100) % 100).padStart(2, '0')

export class Trail {
  constructor(id, mode) {
    Object.assign(this, courses[id])
    this.id = id
    const random = rand(this.seed)
    this.features = []
    const side = () => (random() > 0.5 ? 1 : -1)
    if (mode !== 2) {
      for (let s = 55, i = 0; s < this.length - 42; s += 110 - 5 * id, i++) {
        const x = i === 0 ? 0 : (i % 2 === 0 ? 1 : -1) * (2.7 + random() * 3.2)
        this.features.push({ kind: 'gate', x, s, r: 3.32 - id * 0.15 })
        if (i % 3 === 1 && s + 84 < this.length)
          this.features.push({ kind: 'ramp', x: x * 0.6, s: s + 44, r: 2.65 })
        if (i > 0 && s + 64 < this.length - 45) {
          const px = i % 3 === 1 ? -Math.sign(x) * (4 + random() * 2) : side() * random() * 5
          this.features.push({
            kind: i % 4 === 0 ? 'fir' : 'rock',
            x: px,
            s: s + 51,
            r: i % 4 === 0 ? 1.05 : 1.46,
          })
          if (id > 0 || mode === 1)
            this.features.push({
              kind: 'rock',
              x: -(Math.sign(px) || 1) * (5.7 + random() * 1.6),
              s: s + 32,
              r: 1.26,
            })
        }
      }
    } else {
      for (let s = 55, i = 0; s < this.length - 52; s += 92, i++) {
        const x = i === 0 ? 0 : side() * random() * 5.5
        this.features.push({ kind: 'ramp', s, x, r: 3.2 })
        this.features.push({ kind: 'rock', s: s + 5, x: -(Math.sign(x) || 1) * 6, r: 1.26 })
        if (i % 3 === 1) this.features.push({ kind: 'fir', s: s + 48, x: side() * 5.4, r: 1 })
      }
    }
    this.features.sort((a, b) => a.s - b.s)
    this.gates = this.features.filter((f) => f.kind === 'gate')
  }
  center(s) {
    const k = this.id
    return (
      (10 + 2 * k) * Math.sin(s * (0.016 + k * 0.0015) + k * 2) +
      5.2 * Math.sin(s * 0.029 + k) +
      18 * Math.sin(0.006 * s)
    )
  }
  height(s, x = 0) {
    const outside = Math.max(0, Math.abs(x) - this.width)
    const bank =
      Math.min(19, outside) *
      (0.26 + 0.22 * Math.sin(0.054 * s + Math.sign(x) * 2) + 0.078 * Math.sin(x * 0.62 + s * 0.37)) *
      Math.min(1, outside / 3)
    return (
      -this.slope * s +
      Math.sin(s * 0.044) * 0.78 +
      Math.cos(s * 0.087) * 0.21 +
      Math.sin(s * 0.019) * 1.42 +
      x * 0.02 * Math.sin(0.04 * s) +
      bank
    )
  }
}

export class Run {
  constructor(id, mode, emit = () => {}) {
    const trail = (this.trail = new Trail(id, mode))
    Object.assign(this, {
      mode,
      emit,
      time: 0,
      s: 0,
      x: 0,
      v: 0,
      vx: 0,
      turn: 0,
      tuck: 0,
      brake: 0,
      h: 0,
      vy: 0,
      airtime: 0,
      spin: 0,
      spinDir: 0,
      spinStart: 0,
      max: 0,
      boost: 0,
      stun: 0,
      hit: 0,
      gates: 0,
      jumps: 0,
      points: 0,
      combo: 0,
      distance: 44,
      ended: false,
      caught: false,
      featureIndex: 0,
      jumpBuffer: 0,
      cool: 0,
    })
    this.bots =
      mode === 0
        ? [-5.8, 3.1, 6.5].map((x, i) => ({
            x,
            start: x,
            v: 0,
            s: 0,
            vx: 0,
            turn: 0,
            finish: 0,
            pace: [26.6, 28.4, 24.7][i] + id * 1.08,
          }))
        : []
    this.gatesTotal = trail.gates.length
  }
  // Coast past the line without changing the measured distance, time or ranking.
  coast(dt) {
    if (!this.ended || this.caught) return
    for (const racer of [this, ...this.bots]) {
      racer.v *= Math.exp(-1.8 * dt)
      racer.rollout = (racer.rollout || 0) + racer.v * dt
      racer.vx *= Math.exp(-5 * dt)
      racer.turn *= Math.exp(-5 * dt)
    }
    this.tuck *= Math.exp(-5 * dt)
    this.brake = damp(this.brake, 1, 3, dt)
    this.h = Math.max(0, this.h - 5 * dt)
    this.spin = damp(this.spin, Math.round(this.spin / (Math.PI * 2)) * Math.PI * 2, 8, dt)
    this.boost = 0
  }
  get rank() {
    return this.bots.reduce((n, b) => n + (b.s > this.s || (b.finish && b.finish < this.time) ? 1 : 0), 1)
  }
  get danger() {
    return this.mode === 1 ? clamp(1 - this.distance / 64) : 0
  }
  launch(ramp) {
    this.vy = ramp ? 9.8 : 7.9
    this.h = ramp ? 1 : 0.015
    this.airtime = 0
    this.spinDir = this.spin = this.spinStart = this.jumpBuffer = 0
    this.emit('jump', ramp)
  }
  crash() {
    if (this.stun > 0) return
    this.v *= 0.44
    this.vx *= -0.35
    this.stun = 1.15
    this.boost = 0
    this.combo = 0
    this.hit++
    this.emit('hit')
  }
  step(dt, c) {
    if (this.ended) return
    const t = this.trail
    this.time += dt
    this.stun = Math.max(0, this.stun - dt)
    this.boost = Math.max(0, this.boost - dt)
    this.cool = Math.max(0, this.cool - dt)
    const off = Math.abs(this.x) > t.width - 0.25
    const grounded = this.h <= 0
    const input = c.turn || 0
    this.turn = damp(this.turn, input, 9.5, dt)
    this.tuck = damp(this.tuck, c.tuck && !c.brake ? 1 : 0, 6, dt)
    this.brake = damp(this.brake, c.brake && grounded ? 1 : 0, 9, dt)
    const target =
      21.3 +
      t.id * 0.6 +
      this.tuck * 6.8 -
      17 * this.brake +
      (this.boost > 0 ? 6.4 : 0) -
      Math.abs(this.turn) * 1.9
    const glide = clamp(target, 3, 37) * (off ? 0.58 : 1) * (this.stun > 0.57 ? 0.58 : 1)
    if (grounded) this.v = damp(this.v, glide, glide > this.v ? 0.66 : off || c.brake ? 2.75 : 0.72, dt)

    const power = (0.36 + 0.64 * clamp(this.v / 13)) * (this.stun > 0.85 ? 0.32 : 1)
    const rebound = off && !input && grounded ? -Math.sign(this.x) * 3.9 : 0
    this.vx = damp(this.vx, rebound + this.turn * power * (11.8 - 1.1 * this.tuck), grounded ? 5.9 : 1.3, dt)
    this.x += this.vx * dt
    const edge = t.width + 1.1
    if (Math.abs(this.x) > edge) {
      this.x = Math.sign(this.x) * edge
      if (Math.abs(this.vx) > 5.2) this.crash()
      this.vx = -Math.sign(this.x) * 2
    }
    this.s += this.v * dt
    if (c.jump) this.jumpBuffer = 0.13
    if (grounded && this.jumpBuffer > 0 && this.cool <= 0 && this.stun < 0.55 && this.v > 2)
      this.launch(false)
    this.jumpBuffer = Math.max(0, this.jumpBuffer - dt)
    if (this.h > 0) {
      this.airtime += dt
      this.vy -= 13.4 * dt
      this.h += this.vy * dt
      if (this.mode === 2 && !this.spinDir && Math.abs(input) > 0.5 && this.vy > 1) {
        this.spinDir = Math.sign(input)
        this.spinStart = this.airtime
      }
      if (this.spinDir) {
        const duration = this.airtime - this.spinStart
        const left = (this.vy + Math.sqrt(Math.max(0, this.vy ** 2 + 26.8 * this.h))) / 13.4
        this.spin = smooth(duration / (duration + Math.max(0, left))) * this.spinDir * 2 * Math.PI
      }
      if (this.h <= 0) {
        this.h = this.spinDir = this.spin = 0
        this.cool = 0.24
        this.jumps++
        let score = 0
        if (this.mode === 2) {
          this.combo = Math.min(this.combo + 1, 5)
          score = (Math.round(this.airtime * 10) * 10 + (Math.abs(this.lastSpin) > 3 ? 360 : 0)) * this.combo
          this.points += score
        }
        this.emit('land', { score, spin: Math.abs(this.lastSpin) > 3 })
      }
      this.lastSpin = this.spin
    }
    while (this.featureIndex < t.features.length && t.features[this.featureIndex].s <= this.s) {
      const f = t.features[this.featureIndex++]
      const inside = Math.abs(f.x - this.x) < f.r
      if (f.kind === 'gate') {
        if (inside) {
          this.gates++
          this.boost = 2.35
          this.v = Math.min(37, this.v + 5.1)
          this.emit('gate')
        } else this.emit('miss')
      } else if (f.kind === 'ramp') {
        if (inside && this.h < 0.8) this.launch(true)
      } else if (inside && (this.h < 1.65 || f.kind === 'fir')) this.crash()
    }
    this.max = Math.max(this.max, this.v)
    this.bots.forEach((b, i) => {
      const pace =
        b.pace + 0.95 * Math.sin(this.time * 0.87 + i * 3) + 0.42 * Math.sin(this.time * 0.33 + i * 2)
      b.v = damp(b.v, b.finish ? 0 : pace, b.finish ? 2.7 : 0.7 + i * 0.07, dt)
      b.s += b.v * dt
      if (b.s >= t.length && !b.finish) b.finish = this.time
      const first = t.gates.findIndex((g) => g.s > b.s)
      const next = t.gates[first],
        prev = first === -1 ? t.gates.at(-1) : t.gates[first - 1]
      const pct = smooth((b.s - (prev?.s || 0)) / ((next?.s || t.length) - (prev?.s || 0)))
      const lane = [-2.15, 0, 2.15][i]
      let path = (prev ? prev.x + lane : b.start) * (1 - pct) + ((next?.x || 0) + lane) * pct
      for (const f of t.features) {
        if (f.s > b.s + 28) break
        if (f.s < b.s - 20 || f.kind === 'gate') continue
        const dx = path - f.x
        path +=
          (Math.sign(dx) || 1) * Math.max(f.r + 0.58 - Math.abs(dx), 0) * smooth(1 - Math.abs(b.s - f.s) / 25)
      }
      const gap = clamp(1 - Math.abs(b.s - this.s) / 6)
      if (gap > 0)
        path += (Math.sign(b.x - this.x) || 1) * gap * clamp(1.65 - Math.abs(path - this.x), 0, 1.65)
      const old = b.x
      b.x = damp(b.x, clamp(path, -t.width + 0.5, t.width - 0.5), 7, dt)
      b.vx = (b.x - old) / dt
      b.turn = damp(b.turn, clamp(b.vx / 9, -1, 1), 7, dt)
    })
    if (this.mode === 1) {
      const chase = 23.5 + t.id * 1.24 + (this.s / t.length) * 4.9 + clamp((this.distance - 32) / 14) * 11
      this.distance += (this.v - chase * (1 - Math.exp(-this.time * 1.12))) * dt
      if (this.distance <= 0) this.caught = true
    }
    if (this.s >= t.length || this.caught) {
      this.s = Math.min(t.length, this.s)
      this.ended = true
    }
  }
}
