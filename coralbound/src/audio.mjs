// The surf, air, embers and underwater rumble share a looping stereo noise table.
// All sources are generated locally, and AudioContext is created only on a gesture.
const random = (lo, hi) => lo + Math.random() * (hi - lo)
const clamp = (n) => Math.max(0, Math.min(1, n))
const connect = (...chain) => chain.slice(1).reduce((prev, node) => prev.connect(node), chain[0])

export class Soundscape {
  start() {
    try {
      if (!this.ctx) {
        const Context = globalThis.AudioContext || globalThis.webkitAudioContext
        if (!Context) return
        const c = new Context()
        this.master = c.createGain()
        this.master.gain.value = 0
        this.master.connect(c.destination)
        this.noise = c.createBuffer(2, c.sampleRate * 3, c.sampleRate)
        for (let ch = 0; ch < 2; ch++) {
          const data = this.noise.getChannelData(ch)
          for (let i = 0; i < data.length; i++) data[i] = random(-1, 1)
        }
        this.ctx = c
        this.land = c.createGain()
        this.land.connect(this.master)
        this.surf = this._loop(410, 0.83, this.land)
        this.foam = this._loop(2050, 1.11, this.land)
        this.air = this._loop(870, 0.97, this.land)
        this.embers = this._loop(1140, 1.36, this.land)
        this.sea = this._loop(164, 0.69, this.master)
        this.next = { bird: 5, step: 0, bubble: 0, pop: 0, mix: 0 }
        this.mute(!!this.muted)
      }
      if (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted') {
        this.ctx.resume()?.catch(() => {})
      }
    } catch {
      this.ctx?.close()?.catch(() => {})
      this.ctx = null
    }
  }

  mute(value) {
    this.muted = !!value
    if (this.ctx) this.master.gain.setTargetAtTime(this.muted ? 0 : 0.57, this.ctx.currentTime, 0.035)
  }

  _noiseSource(hz, rate = 1) {
    const c = this.ctx,
      src = c.createBufferSource(),
      eq = c.createBiquadFilter()
    src.buffer = this.noise
    src.loop = true
    src.playbackRate.value = rate
    eq.type = 'bandpass'
    eq.frequency.value = hz
    eq.Q.value = 0.76
    src.connect(eq)
    return { src, eq }
  }

  _loop(hz, rate, output) {
    const { src, eq } = this._noiseSource(hz, rate)
    const amp = this.ctx.createGain()
    amp.gain.value = 0
    connect(eq, amp, output)
    src.start(0, random(0, 3))
    return amp.gain
  }

  // A short noise sweep or pitched note. A smooth attack and release avoid clicks.
  _hit(kind, from, to, length, level, delay = 0, attack = 0.009, bus = this.master) {
    const c = this.ctx,
      t = c.currentTime + delay,
      amp = c.createGain()
    let src, pitch
    if (kind === 'noise') {
      const layer = this._noiseSource(from)
      src = layer.src
      pitch = layer.eq.frequency
      layer.eq.connect(amp)
      src.start(t, random(0, 3))
    } else {
      src = c.createOscillator()
      src.type = kind
      pitch = src.frequency
      src.connect(amp)
      src.start(t)
    }
    pitch.setValueAtTime(from, t)
    pitch.exponentialRampToValueAtTime(to, t + length)
    amp.gain.setValueAtTime(0, t)
    amp.gain.linearRampToValueAtTime(level, t + attack)
    amp.gain.exponentialRampToValueAtTime(0.0001, t + length)
    amp.connect(bus)
    src.stop(t + length + 0.01)
  }

  _bubbles(n, level) {
    for (let i = 0; i < n; i++) {
      const f = random(280, 850)
      this._hit('sine', f, f * 2.15, random(0.07, 0.17), level * random(0.45, 1), i * random(0.04, 0.1))
    }
  }

  _gull(delay) {
    const c = this.ctx,
      t = c.currentTime + delay,
      base = random(960, 1140)
    const note = c.createOscillator(),
      amp = c.createGain()
    note.type = 'triangle'
    note.frequency.setValueAtTime(base * 0.67, t)
    for (const [dt, ratio] of [
      [0.076, 1.14],
      [0.16, 1.04],
      [0.23, 1.08],
      [0.36, 0.96],
      [0.51, 0.61],
    ]) {
      note.frequency.exponentialRampToValueAtTime(base * ratio, t + dt)
    }
    amp.gain.setValueAtTime(0, t)
    amp.gain.linearRampToValueAtTime(0.014, t + 0.078)
    amp.gain.linearRampToValueAtTime(0, t + 0.5)
    connect(note, amp, this.land)
    note.start(t)
    note.stop(t + 0.52)
  }

  update(dt, { under, swimming, moving, fire = 0, night, storm = 0 }) {
    const c = this.ctx
    if (!c || this.muted || c.state !== 'running') return
    const t = c.currentTime,
      n = this.next
    if (t >= n.mix) {
      n.mix = t + 0.05
      const roll = (0.5 + 0.5 * Math.sin(t * 1.08 + 0.7 * Math.sin(0.54 * t))) ** 2
      const wash = (0.5 + 0.5 * Math.sin(t * 1.08 + 0.7 * Math.sin(0.54 * t) - 0.99)) ** 3
      this.land.gain.setTargetAtTime(under ? 0 : 1, t, 0.12)
      this.surf.setTargetAtTime((0.117 + 0.162 * roll) * (swimming ? 1.3 : 1) + 0.21 * storm, t, 0.19)
      this.foam.setTargetAtTime(0.011 + wash * 0.049 + 0.119 * storm, t, 0.13)
      this.air.setTargetAtTime(0.052 + storm * (0.12 + roll * 0.066) + 0.017 * Math.sin(t * 0.71), t, 0.33)
      this.embers.setTargetAtTime(clamp(fire) * 0.13, t, 0.13)
      this.sea.setTargetAtTime(under ? 0.36 + 0.063 * Math.sin(t * 1.91) : 0, t, 0.16)
    }
    if (under && t >= n.bubble) {
      this._bubbles(3, 0.021)
      n.bubble = t + random(1.6, 3.8)
    }
    if (!under && !night && storm < 0.12 && t >= n.bird) {
      this._gull(0)
      if (Math.random() < 0.6) this._gull(0.69)
      n.bird = t + random(21, 46)
    }
    if (!under && fire > 0.02 && t >= n.pop) {
      this._hit('noise', random(2600, 4800), 380, random(0.036, 0.1), 0.21 * clamp(fire), 0, 0.002)
      n.pop = t + random(0.08, 0.44)
    }
    if (moving && t >= n.step) {
      if (under || swimming) {
        this._hit('noise', under ? 320 : 1580, 175, 0.56, 0.15, 0, 0.075)
        if (!under) this._bubbles(2, 0.013)
        n.step = t + 0.65
      } else {
        this._hit('noise', random(240, 330), 105, 0.198, 0.46, 0, 0.018)
        this._hit('noise', random(1900, 2800), 650, 0.22, 0.125, 0.015, 0.035)
        n.step = t + 0.335
      }
    }
  }

  play(name) {
    if (!this.ctx || this.muted || this.ctx.state === 'closed') return
    const hit = (...args) => this._hit(...args)
    switch (name) {
      case 'thunder':
        hit('noise', 340, 53, 2.7, 0.72, 0.24, 0.09)
        hit('noise', 173, 65, 3.4, 0.52, 0.58, 0.23)
        break
      case 'bubble':
        this._bubbles(6, 0.057)
        hit('sine', 136, 498, 0.29, 0.055)
        break
      case 'toss':
        hit('noise', 1750, 380, 0.28, 0.21, 0, 0.06)
        break
      case 'clack':
        hit('noise', 930, 235, 0.19, 0.33)
        break
      case 'gather':
        hit('noise', 1300, 320, 0.15, 0.2)
        hit('sine', 659, 664, 0.31, 0.066)
        hit('sine', 988, 991, 0.4, 0.051, 0.07)
        break
      case 'build':
        for (const d of [0, 0.16, 0.29]) {
          hit('noise', 1420, 170, 0.24, 0.46, d, 0.004)
          hit('triangle', 215, 83, 0.175, 0.13, d, 0.003)
        }
        hit('sine', 784, 785, 0.58, 0.06, 0.34)
        break
      case 'eat':
        for (const d of [0, 0.135]) hit('noise', 3500, 590, 0.21, 0.19, d)
        hit('sine', 350, 738, 0.23, 0.058, 0.22)
        break
      case 'dive':
        hit('noise', 1900, 121, 0.87, 0.39, 0, 0.052)
        hit('sine', 176, 55, 0.75, 0.139, 0, 0.075)
        this._bubbles(8, 0.054)
        break
      case 'surface':
        hit('noise', 258, 2400, 0.87, 0.31, 0, 0.119)
        hit('noise', 2380, 532, 0.7, 0.18, 0.081, 0.075)
        this._bubbles(4, 0.041)
        break
      case 'error':
        hit('triangle', 269, 164, 0.24, 0.072)
        break
      case 'win':
        ;[392, 494, 587, 784, 988, 1175, 1568].forEach((f, i) => {
          hit('sine', f, f, 1.8, 0.085, i * 0.137, 0.025)
          hit('triangle', f / 2, f / 2, 1.56, 0.037, i * 0.137, 0.035)
        })
        break
      case 'click':
        hit('sine', 750, 563, 0.079, 0.055, 0, 0.003)
    }
  }
}
