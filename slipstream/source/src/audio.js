// Synthesised locally so even the first flight needs no audio asset downloads.
const clamp = value => Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0
const level = 0.59

function gain(ctx, value, output) {
  const node = ctx.createGain()
  node.gain.value = value
  node.connect(output)
  return node
}

function filter(ctx, type, hz, q, output) {
  const node = ctx.createBiquadFilter()
  node.type = type
  node.frequency.value = hz
  node.Q.value = q
  node.connect(output)
  return node
}

function pan(ctx, position, output) {
  if (!ctx.createStereoPanner) return output
  const panner = ctx.createStereoPanner()
  panner.pan.value = position
  panner.connect(output)
  return panner
}

export class Sound {
  constructor() {
    this.muted = false
    this.cooldowns = new Map()
  }

  // Call directly from a user gesture, including the first tap on iOS.
  unlock() {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext
    if (!Audio) return
    if (!this.ctx || this.ctx.state === 'closed') {
      let ctx
      try { ctx = new Audio({ latencyHint: 'interactive' }) } catch { return }
      this.ctx = ctx
      const limiter = ctx.createDynamicsCompressor()
      limiter.threshold.value = -15
      limiter.knee.value = 9
      limiter.ratio.value = 5
      limiter.attack.value = 0.003
      limiter.release.value = 0.16
      limiter.connect(ctx.destination)
      this.master = gain(ctx, this.muted ? 0 : level, limiter)

      // The three-blade pulse and its harmonics ride over the lower motor hum.
      const series = Float32Array.of(0, 0.56, 0.18, 0.78, 0.15, 0.07, 0.26, 0.05, 0.02, 0.07)
      this.wave = ctx.createPeriodicWave(new Float32Array(series.length), series)
      this.noise = ctx.createBuffer(2, Math.round(ctx.sampleRate * 2.7), ctx.sampleRate)
      for (let ch = 0; ch < 2; ch++) {
        const data = this.noise.getChannelData(ch)
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      }
    }
    if (this.ctx.state !== 'running') return this.ctx.resume().catch(() => {})
  }

  mute(value) {
    this.muted = !!value
    if (!this.ctx) return
    this.master.gain.setTargetAtTime(this.muted ? 0 : level, this.ctx.currentTime, 0.009)
    if (this.muted) this.stop()
  }

  startMotors() {
    const ctx = this.ctx
    const bus = gain(ctx, 0, this.master)
    const mechanical = gain(ctx, 0, bus)
    const sources = []
    const rotors = [0.981, 1.013, 1.027, 0.994].map((ratio, i) => {
      const motor = ctx.createOscillator()
      motor.setPeriodicWave(this.wave)
      motor.frequency.value = 61
      motor.connect(pan(ctx, i % 2 ? 0.38 : -0.38, mechanical))
      // Slightly different speed drift keeps the beat patterns from locking.
      const drift = ctx.createOscillator()
      drift.frequency.value = 3.1 + i * 0.47
      drift.connect(gain(ctx, 8, motor.detune))
      sources.push(motor, drift)
      return { frequency: motor.frequency, ratio }
    })
    const air = ctx.createBufferSource()
    air.buffer = this.noise
    air.loop = true
    const wash = gain(ctx, 0, bus)
    const wind = gain(ctx, 0, bus)
    const blades = filter(ctx, 'bandpass', 500, 0.85, wash)
    const gust = filter(ctx, 'lowpass', 320, 0.15, wind)
    const turbulence = ctx.createOscillator()
    turbulence.frequency.value = 0.71
    turbulence.connect(gain(ctx, 170, gust.detune))
    air.connect(blades)
    air.connect(filter(ctx, 'highpass', 73, 0.35, gust))
    sources.push(air, turbulence)
    for (const source of sources) source.start()
    bus.gain.setTargetAtTime(1, ctx.currentTime, 0.06)
    this.flight = { sources, bus, rotors, mechanical, wash, wind, blades, gust, updated: -1 }
  }

  fly(power, speed) {
    if (this.muted || !this.ctx || this.ctx.state === 'closed') return
    if (!this.flight) this.startMotors()
    const t = this.ctx.currentTime
    const f = this.flight
    if (t - f.updated < 1 / 40) return
    f.updated = t
    const thrust = Math.sqrt(clamp(power)), airspeed = clamp(speed)
    const hz = 69 + 107 * thrust + 13 * airspeed
    for (const rotor of f.rotors) {
      rotor.frequency.setTargetAtTime(rotor.ratio * hz, t, 0.065)
    }
    f.mechanical.gain.setTargetAtTime(0.018 + 0.036 * thrust, t, 0.07)
    f.blades.frequency.setTargetAtTime(hz * 3.5 + 120, t, 0.085)
    f.wash.gain.setTargetAtTime(0.046 + 0.141 * thrust, t, 0.085)
    f.gust.frequency.setTargetAtTime(280 + 935 * airspeed, t, 0.18)
    f.wind.gain.setTargetAtTime(0.015 + 0.39 * airspeed ** 1.5, t, 0.18)
  }

  stop() {
    if (!this.flight) return
    const { bus, sources } = this.flight
    this.flight = null
    const t = this.ctx.currentTime
    bus.gain.setTargetAtTime(0, t, 0.025)
    for (const source of sources) source.stop(t + 0.18)
    sources[0].onended = () => bus.disconnect()
  }

  fx(type) {
    if (!this.ctx || this.muted || this.ctx.state === 'closed') return
    const ctx = this.ctx, t = ctx.currentTime
    if ((this.cooldowns.get(type) || 0) > t) return
    this.cooldowns.set(type, t + (type === 'crash' ? 0.28 : 0.055))

    // One-shot voices share a soft attack and exponential tail to avoid clicks.
    const voice = (source, timbre, delay, length, amp, attack) => {
      const at = t + delay
      const env = gain(ctx, 0, this.master)
      env.gain.setValueAtTime(0, at)
      env.gain.linearRampToValueAtTime(amp, at + attack)
      env.gain.exponentialRampToValueAtTime(0.0001, at + length)
      timbre.connect(env)
      source.onended = () => env.disconnect()
      source.start(at)
      source.stop(at + length + 0.01)
    }
    const note = (from, to, delay, length, amp, type = 'sine') => {
      const oscillator = ctx.createOscillator()
      oscillator.type = type
      oscillator.frequency.setValueAtTime(from, t + delay)
      oscillator.frequency.exponentialRampToValueAtTime(to, t + delay + length)
      voice(oscillator, oscillator, delay, length, amp, 0.005)
    }
    const rush = (from, to, length, amp, attack = 0.005) => {
      const source = ctx.createBufferSource()
      source.buffer = this.noise
      const band = ctx.createBiquadFilter()
      band.type = 'bandpass'
      band.Q.value = 0.72
      band.frequency.setValueAtTime(from, t)
      band.frequency.exponentialRampToValueAtTime(to, t + length)
      source.connect(band)
      voice(source, band, 0, length, amp, attack)
    }
    switch (type) {
      case 'click':
        note(910, 370, 0, 0.075, 0.088)
        rush(3600, 920, 0.05, 0.13)
        break
      case 'ready':
        note(587, 587, 0, 0.24, 0.19)
        note(1175, 1175, 0, 0.12, 0.046)
        break
      case 'go':
        note(1175, 1175, 0, 0.6, 0.16)
        note(880, 880, 0.014, 0.5, 0.13)
        rush(260, 2100, 0.48, 0.3, 0.055)
        break
      case 'pass':
        rush(1700, 280, 0.36, 0.29, 0.054)
        note(740, 740, 0.015, 0.23, 0.135)
        note(1109, 1109, 0.085, 0.32, 0.12)
        break
      case 'crash':
        note(173, 39, 0, 0.34, 0.31, 'triangle')
        rush(2400, 160, 0.36, 0.59)
        note(285, 82, 0.062, 0.16, 0.115, 'triangle')
        break
      case 'boost':
        rush(310, 3550, 0.74, 0.34, 0.115)
        note(100, 310, 0, 0.52, 0.15, 'triangle')
        break
      case 'finish':
        for (const [i, hz] of [587, 740, 880, 1175, 1480].entries()) {
          note(hz, hz, i * 0.105, 0.86, 0.15)
          note(hz / 2, hz / 2, i * 0.105, 0.72, 0.07, 'triangle')
        }
        break
    }
  }

  dispose() {
    this.stop()
    this.cooldowns.clear()
    this.ctx?.close().catch(() => {})
    this.ctx = this.noise = this.wave = this.master = null
  }
}
