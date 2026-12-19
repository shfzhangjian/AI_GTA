// Original PCM synthesis, cached by sound. All filtering, distance cues and
// playback use browser audio nodes. No sample downloads or audio permissions.
const rate = 24000,
  TAU = Math.PI * 2,
  sin = Math.sin,
  exp = Math.exp
const random = () => Math.random() * 2 - 1
const ramp = (x) => Math.max(0, Math.min(1, x))
const env = (t, attack, decay) => (t < 0 ? 0 : ramp(t / attack) * exp(-t / decay))
const pulse = (x) => exp(-x * x)
const tail = (x) => ramp(x / 0.025)

function sample(ctx, length, fill, channels = 1, loop = false) {
  const n = Math.floor(rate * length),
    fade = loop ? Math.floor(rate * 0.09) : 0
  const out = ctx.createBuffer(channels, n, rate)
  for (let ch = 0; ch < channels; ch++) {
    const a = out.getChannelData(ch)
    for (let i = 0; i < n; i++) a[i] = fill(i / rate, ch) * (loop ? 1 : tail((n - i) / rate))
    // Crossfade the start with an extension of the last cycle so the two
    // sides of the loop boundary are consecutive samples of the same signal.
    for (let i = 0; i < fade; i++) {
      const f = 0.5 - 0.5 * Math.cos((Math.PI * i) / fade)
      a[i] = f * a[i] + (1 - f) * fill((n + i) / rate, ch)
    }
  }
  return out
}

// Correlated bands of noise at different time scales.
function noise() {
  let low = 0,
    mid = 0,
    air = 0
  return {
    step() {
      const n = random()
      low += 0.038 * (n - low)
      mid += 0.19 * (n - mid)
      air += 0.65 * (n - air)
    },
    get bass() {
      return low * 6.5
    },
    get body() {
      return (mid - low) * 3.6
    },
    get grit() {
      return (air - mid) * 1.85
    },
  }
}

function wind(ctx) {
  const n = noise()
  return sample(
    ctx,
    9,
    (t, c) => {
      n.step()
      const gust =
        0.65 + 0.18 * sin((TAU * t) / 4.5) + 0.15 * sin((TAU * t) / 3 + c * 0.7) + 0.09 * sin((TAU * t) / 1.5)
      return gust * (0.37 * n.bass + 0.069 * n.body + 0.012 * n.grit)
    },
    2,
    true,
  )
}

const isFoot = (kind) => kind === 'rifle' || kind === 'engineer' || kind === 'at'

// A boot strike, the toe scuff and a little equipment movement. Single
// strikes avoid a running loop when the player is standing still.
function footfall(ctx, heavy = false) {
  const n = noise()
  return sample(ctx, heavy ? 0.52 : 0.31, (t) => {
    n.step()
    const heel = (0.29 * n.bass + 0.084 * n.body) * env(t, 0.006, heavy ? 0.114 : 0.043)
    const toe = (0.14 * n.body + 0.069 * n.grit) * env(t - 0.046, 0.011, 0.055)
    const cloth = 0.034 * n.grit * pulse((t - 0.13) / 0.052)
    return heel + toe + cloth
  })
}

// Motor and road noise are separate layers. Track shoes need to stop
// clattering when a tank is idling, while the engine can still be heard.
function motor(ctx, kind, motion) {
  const n = noise(),
    tank = kind === 'tank',
    rocket = kind === 'rocket'
  const hz = tank ? 48 : rocket ? 37 : 56
  return sample(
    ctx,
    2,
    (t) => {
      n.step()
      if (kind === 'heli') {
        const beat = t * TAU * 16,
          thump = (0.5 + 0.5 * sin(beat)) ** 5,
          sway = 0.89 + 0.11 * sin(beat * 0.25)
        if (motion) return 0.29 * n.bass + 0.17 * n.body + 0.022 * sin(TAU * 535 * t)
        return (
          (0.145 * n.bass + 0.065 * n.body + 0.14 * sin(beat * 4) + 0.06 * sin(beat * 8)) *
            (0.28 + 1.66 * thump) *
            sway +
          0.064 * sin(beat * 3) +
          0.028 * sin(beat * 16 + 0.5 * sin(beat)) +
          0.015 * n.grit
        )
      }
      if (kind === 'jet') {
        const spool = TAU * t
        if (motion) return 0.32 * n.bass + 0.18 * n.body + 0.049 * n.grit + 0.052 * sin(spool * 94)
        return (
          0.2 * n.bass +
          0.081 * n.body +
          0.05 * sin(spool * 81) +
          0.024 * sin(399 * spool + 0.34 * sin(spool * 6)) +
          0.011 * sin(681 * spool) +
          0.016 * n.grit
        )
      }
      if (motion) {
        if (!tank) return 0.27 * n.bass + 0.091 * n.body + 0.012 * n.grit
        const clack = (0.5 + 0.5 * sin(TAU * 22 * t)) ** 7
        return (
          0.23 * n.bass + 0.082 * n.body + clack * (0.31 * n.body + 0.14 * n.grit + 0.067 * sin(TAU * 795 * t))
        )
      }
      const p = TAU * hz * t + 0.09 * sin(6 * TAU * t) + 0.045 * sin(19 * TAU * t)
      const compression = (0.6 + 0.4 * sin(p)) ** 2
      return (
        (0.15 * sin(p) + 0.073 * sin(2 * p - 0.43) + 0.045 * sin(3 * p) + 0.03 * sin(4 * p + 0.2)) *
          (0.91 + 0.09 * sin(p * 0.25)) +
        (0.11 * n.bass + 0.048 * n.body + 0.017 * n.grit) * (0.69 + 0.8 * compression)
      )
    },
    1,
    true,
  )
}

// The prime impulse, barrel resonance, ejection and reflected report vary
// with weapon size. Rockets have a separate, rising exhaust envelope.
const ordnance = {
  //              pitch, tail, strength, fuel burn in seconds
  tank: [70, 0.31, 1.0, 0],
  ifv: [148, 0.105, 0.54, 0],
  sentry: [112, 0.145, 0.69, 0],
  bunker: [172, 0.092, 0.46, 0],
  sam: [83, 0.27, 0.81, 0.66],
  rifle: [232, 0.065, 0.445, 0],
  engineer: [286, 0.047, 0.365, 0],
  at: [107, 0.201, 0.66, 0.43],
  rocket: [56, 0.365, 0.98, 0.88],
  missile: [43, 0.74, 1.16, 1.42],
  heli: [101, 0.175, 0.61, 0.45],
  jet: [83, 0.27, 0.81, 0.66],
}
function report(ctx, event, kind) {
  if (event === 'destroy' && isFoot(kind)) return footfall(ctx, true)
  const n = noise()
  const [pitch, decay, strength, burn] = ordnance[kind] || ordnance.tank
  const loss = event === 'destroy',
    strike = event === 'impact',
    launch = event === 'fire' && burn > 0
  const f = loss ? 48 : strike ? pitch * 0.83 : pitch
  const d = loss ? 0.55 : strike ? decay * 1.15 : decay
  const gain = loss ? 1.07 : strength * (strike ? 0.8 : 1)
  const seconds = launch ? burn + 0.24 : d * 4 + 0.23
  const main = sample(ctx, seconds, (t) => {
    n.step()
    const body = n.bass * 0.53 + n.body * 0.224
    const snap = n.body * 0.41 + n.grit * 0.35
    if (kind === 'rifle' || kind === 'engineer') {
      if (strike) {
        return 0.32 * snap * env(t, 0.001, 0.011) + 0.093 * body * env(t, 0.004, 0.053)
      }
      const shot = (0.49 * n.body + 0.28 * n.grit) * env(t, 0.0007, d * 0.24)
      const ring = (0.37 * sin(TAU * f * t) + body) * env(t, 0.0025, d)
      const bolt = (0.16 * n.grit + 0.17 * n.body) * (env(t - d, 0.001, 0.016) + env(t - d - 0.022, 0.001, 0.011))
      return gain * Math.tanh(shot + ring + bolt)
    }
    const burst = sin(TAU * f * (t + 0.023 * (1 - exp(-t / 0.016))))
    const shock = (0.37 * burst + 0.108 * sin(TAU * (f * 1.61) * t)) * env(t, 0.002, d * 0.62)
    if (launch) {
      const hiss = env(t - 0.02, 0.12, burn * 0.58) * ramp((burn - t) / 0.2)
      const whine = 0.04 * sin(TAU * (196 * t + 139 * t * t))
      return (
        gain *
        (shock * 0.48 +
          snap * env(t, 0.001, 0.051) * 0.76 +
          (0.45 * n.bass + 0.41 * n.body + 0.165 * n.grit + whine) * hiss)
      )
    }
    const front = env(t, 0.0015, d * 0.124) * (strike ? 0.69 : 0.93)
    let y = shock + body * env(t, 0.005, d) + snap * front
    if (loss) {
      y += body * (0.6 * env(t - 0.19, 0.006, 0.27) + 0.34 * env(t - 0.53, 0.009, 0.42))
      y += n.grit * (0.21 * env(t - 0.36, 0.004, 0.054) + 0.063 * env(t - 0.69, 0.008, 0.16))
    } else if (strike) {
      y +=
        (0.064 * sin(998 * TAU * t) + 0.028 * sin(1276 * TAU * t) + 0.22 * n.grit) * env(t - 0.022, 0.002, 0.061)
      y += 0.16 * n.body * pulse((t - 0.13) / 0.04)
    } else {
      const mechanism = t - d * 0.93
      y +=
        (0.21 * n.body + 0.11 * n.grit + 0.061 * sin(297 * TAU * t)) *
        (env(mechanism, 0.002, 0.036) + env(mechanism - 0.048, 0.001, 0.021))
    }
    return gain * Math.tanh(y * 1.18) * 0.91
  })
  // Independent stereo reflections leave a wider tail behind a centered attack.
  const echo = ctx.createBuffer(2, main.length, rate)
  const dry = main.getChannelData(0)
  for (let c = 0; c < 2; c++) {
    const out = echo.getChannelData(c)
    const a = Math.floor(rate * (0.088 + c * 0.017)),
      b = Math.floor(rate * (0.184 - c * 0.027))
    let reflected = 0
    for (let i = 0; i < out.length; i++) {
      const x = (i > a ? 0.16 * dry[i - a] : 0) + (i > b ? 0.095 * dry[i - b] : 0)
      reflected += 0.17 * (x - reflected)
      out[i] = dry[i] + reflected * tail((out.length - i) / rate)
    }
  }
  return echo
}

const ui = {
  select: [620],
  order: [470, 705],
  buy: [588, 784],
  build: [392, 494, 588],
  error: [312, 207],
  warn: [554, 415, 554],
  mode: [330, 495],
  hit: [1050, 827],
  win: [196, 294, 370, 392, 494, 588],
  lost: [220, 196, 165, 147, 110],
}
function cue(ctx, event) {
  const melody = ui[event],
    end = event === 'win' || event === 'lost'
  const stride = end ? 0.173 : event === 'warn' ? 0.13 : event === 'hit' ? 0.022 : 0.061
  const sustain = end ? 0.41 : event === 'warn' ? 0.115 : event === 'hit' ? 0.037 : 0.049
  const n = noise()
  return sample(ctx, melody.length * stride + 4 * sustain, (t) => {
    n.step()
    let a = (n.grit * 0.08 + n.body * 0.13) * env(t, 0.0009, 0.018)
    for (let i = 0; i < melody.length; i++) {
      const dt = t - i * stride
      if (dt <= 0) continue
      const p = TAU * dt * melody[i]
      const key = sin(p) + 0.18 * sin(2 * p) + 0.06 * sin(3.01 * p)
      a += key * env(dt, end ? 0.026 : 0.004, sustain) * (end ? 0.13 : 0.21)
      if (end) a += (0.16 * sin(0.5 * p) + 0.067 * sin(1.502 * p)) * env(dt, 0.05, 0.47)
    }
    return a
  })
}
function gain(ctx, target, value) {
  const node = ctx.createGain()
  node.gain.value = value
  node.connect(target)
  return node
}

export class AudioFX {
  constructor() {
    this.muted = false
    this.paused = false
    this.cache = new Map()
    this.voices = []
    this.recent = new Map()
    this.speed = -1
  }
  unlock() {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext
    if (!Audio) return
    if (!this.ctx) {
      // Keep controls usable on devices that cannot allocate another context.
      try {
        this.ctx = new Audio()
      } catch {
        return
      }
      const c = this.ctx
      const limiter = c.createDynamicsCompressor()
      limiter.threshold.value = -10
      limiter.knee.value = 6
      limiter.ratio.value = 15
      limiter.attack.value = 0.003
      limiter.release.value = 0.2
      this.master = gain(c, c.destination, this.muted ? 0 : 0.84)
      limiter.connect(this.master)
      this.bus = limiter
      this.field = gain(c, limiter, this.paused ? 0 : 1)
      this.air = gain(c, this.field, 0.076)
      const source = c.createBufferSource()
      source.buffer = wind(c)
      source.loop = true
      source.connect(this.air)
      source.start()
    }
    if (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted') this.ctx.resume().catch(() => {})
  }
  mute(bool) {
    this.muted = !!bool
    if (this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.84, this.ctx.currentTime, 0.024)
  }
  get(key, make) {
    if (!this.cache.has(key)) this.cache.set(key, make())
    return this.cache.get(key)
  }
  update(driver, paused) {
    const c = this.ctx
    if (!c) {
      this.paused = !!paused
      return
    }
    const now = c.currentTime
    if (this.paused !== !!paused) {
      this.paused = !!paused
      this.field.gain.setTargetAtTime(paused ? 0 : 1, now, 0.063)
    }
    const kind = driver?.kind || null
    if (kind !== this.kind) {
      this.kind = kind
      this.speed = -1
      for (const { source, amp } of this.voices) {
        amp.gain.setTargetAtTime(0, now, 0.031)
        source.stop(now + 0.25)
      }
      this.voices = []
      this.nextStep = 0
      this.air.gain.setTargetAtTime(kind ? 0.052 : 0.076, now, 0.18)
      if (!kind || isFoot(kind)) return
      for (const moving of [false, true]) {
        const source = c.createBufferSource(),
          amp = gain(c, this.field, 0)
        source.buffer = this.get(kind + moving, () => motor(c, kind, moving))
        source.loop = true
        source.connect(amp)
        source.start()
        this.voices.push({ source, amp })
      }
    }
    if (!kind || paused) return
    const speed = ramp(Math.abs(driver.speed || 0) / (driver.def?.speed || 16))
    if (isFoot(kind)) {
      if (speed < 0.075 || driver.alt > 0 || this.muted) {
        this.nextStep = 0
        return
      }
      if (now >= this.nextStep) {
        const source = c.createBufferSource()
        source.buffer = this.get('footfall', () => footfall(c))
        source.playbackRate.value = 0.93 + 0.16 * speed + 0.09 * random()
        source.connect(gain(c, this.field, 0.23 + speed * 0.16))
        source.start()
        this.nextStep = now + 1 / (1.24 + 2.12 * speed) + 0.013 * random()
      }
      return
    }
    if (speed === this.speed || (speed !== 0 && Math.abs(this.speed - speed) < 0.008)) return
    this.speed = speed
    const heli = kind === 'heli',
      jet = kind === 'jet'
    const [engine, road] = this.voices
    engine.source.playbackRate.setTargetAtTime(1 + speed * (heli ? 0.075 : jet ? 0.57 : 1.11), now, 0.15)
    engine.amp.gain.setTargetAtTime(0.26 + 0.12 * speed, now, 0.12)
    road.source.playbackRate.setTargetAtTime(0.63 + speed * (jet || heli ? 0.67 : 1.81), now, 0.095)
    road.amp.gain.setTargetAtTime(0.214 * Math.sqrt(speed), now, 0.078)
  }
  flyby(distance, transport) {
    const c = this.ctx
    if (!c || this.paused || this.muted || distance > 240) return
    const jet = c.createBufferSource(),
      t = c.currentTime
    jet.buffer = this.get('jettrue', () => motor(c, 'jet', true))
    jet.loop = true
    jet.playbackRate.setValueAtTime(transport ? 0.94 : 1.53, t)
    jet.playbackRate.exponentialRampToValueAtTime(transport ? 0.72 : 0.88, t + 1.6)
    const amp = gain(c, this.field, 0.001)
    amp.gain.linearRampToValueAtTime(0.47 / (1 + distance / 60), t + (transport ? 0.26 : 1))
    amp.gain.exponentialRampToValueAtTime(0.001, t + 3.1)
    jet.connect(amp)
    jet.start()
    jet.stop(t + 3.15)
  }
  play(event, kind, distance = 0) {
    const c = this.ctx
    if (!c || this.muted) return
    const isUI = Object.hasOwn(ui, event)
    if (!isUI && (!['fire', 'impact', 'destroy'].includes(event) || this.paused)) return
    const now = c.currentTime,
      d = Math.max(0, distance || 0)
    const key = event === 'destroy' && isFoot(kind) ? 'fall' : isUI || event === 'destroy' ? event : event + kind
    // Limit clustered volleys but preserve the controlled vehicle's shots.
    const last = this.recent.get(key)
    if (last && now - last.t < (isUI ? 0.032 : d > 75 ? 0.095 : 0.032) && last.d <= d) return
    this.recent.set(key, { t: now, d })
    const source = c.createBufferSource()
    source.buffer = this.get(key, () => (isUI ? cue(c, event) : report(c, event, kind)))
    if (isUI) {
      source.connect(gain(c, this.bus, event === 'hit' ? 0.47 : 0.4))
    } else {
      const filter = c.createBiquadFilter()
      filter.type = 'lowpass'
      filter.Q.value = -1.8
      filter.frequency.value = 690 + 9800 / (1 + d * 0.046) ** 1.26
      source.playbackRate.value = 1 + 0.062 * random()
      source.connect(filter)
      filter.connect(gain(c, this.field, 0.71 / (1 + d / 43) ** 1.24))
    }
    source.start()
  }
}
