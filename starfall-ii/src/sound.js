/*
 * 星海乐谱 · Original score and instruments.
 * Eight steps per measure. Motifs use MIDI note numbers, 0 denotes a rest.
 * D major pentatonic for the atrium, B minor pentatonic in the valley.
 * Four-bar phrases alternate a plucked melody and a breathy flute.
 */
const atrium = [
  [74, 0, 76, 78, 81, 0, 0, 78],
  [76, 0, 74, 0, 71, 0, 69, 0],
  [66, 69, 71, 0, 74, 0, 76, 0],
  [74, 0, 0, 0, 0, 0, 69, 71],
  [74, 0, 0, 78, 76, 0, 74, 0],
  [81, 0, 0, 83, 81, 78, 0, 76],
  [78, 0, 74, 0, 71, 69, 0, 71],
  [74, 0, 0, 0, 0, 0, 0, 0],
  [81, 0, 83, 81, 78, 76, 0, 74],
  [76, 0, 0, 69, 71, 0, 0, 0],
  [74, 0, 76, 0, 78, 0, 81, 83],
  [86, 0, 0, 0, 83, 81, 0, 0],
  [78, 0, 81, 0, 76, 0, 74, 0],
  [71, 0, 0, 69, 66, 0, 69, 0],
  [71, 0, 74, 76, 78, 76, 0, 69],
  [74, 0, 0, 0, 0, 0, 0, 0],
]
const valley = [
  [71, 0, 0, 74, 76, 0, 78, 0],
  [81, 0, 78, 76, 74, 0, 0, 0],
  [71, 0, 66, 0, 69, 71, 74, 0],
  [76, 0, 0, 0, 0, 0, 78, 81],
  [83, 0, 0, 81, 78, 0, 76, 0],
  [74, 76, 78, 0, 74, 0, 0, 0],
  [71, 0, 69, 0, 66, 0, 69, 0],
  [71, 0, 0, 0, 0, 0, 0, 0],
  [66, 0, 69, 71, 0, 74, 0, 76],
  [78, 0, 0, 74, 76, 0, 0, 0],
  [81, 0, 78, 76, 78, 0, 0, 81],
  [83, 0, 0, 0, 0, 0, 81, 0],
  [78, 0, 74, 76, 78, 0, 74, 0],
  [76, 0, 71, 69, 71, 0, 0, 0],
  [66, 0, 69, 71, 74, 0, 76, 0],
  [71, 0, 0, 0, 0, 0, 0, 0],
]
const chords = {
  D: [38, 45, 50, 54, 57, 62],
  G: [43, 50, 54, 59, 62, 66],
  B: [35, 42, 47, 50, 54, 59],
  A: [33, 40, 45, 52, 57, 59],
  E: [40, 47, 52, 55, 59, 64],
  F: [42, 49, 54, 57, 61, 66],
}
const hz = (n) => 440 * 2 ** ((n - 69) / 12)
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const tau = Math.PI * 2
const gaps = {
  click: 0.037,
  select: 0.065,
  attack: 0.085,
  ranged: 0.085,
  hit: 0.058,
  hurt: 0.1,
  kill: 0.2,
  level: 0.2,
  buy: 0.09,
}
const library = {
  silk: [1, 0.38, 0.16, 0.07, 0.034, 0.028, 0.011],
  breath: [1, 0.16, 0.094, 0.048, 0.005, 0.013],
  wood: [1, 0.45, 0.17, 0.27, 0.084, 0.14, 0.043, 0.057, 0.018, 0.024],
  brass: [1, 0.51, 0.36, 0.16, 0.13, 0.061, 0.03, 0.021],
  reed: [1, 0.18, 0.14, 0.105, 0.08, 0.048, 0.024, 0.026, 0.009],
}
export class Sound {
  constructor() {
    this.enabled = true
    this.fighting = false
    this.paused = false
    this.ctx = null
    this.last = new Map()
  }
  unlock() {
    if (!this.enabled) return
    if (!this.ctx) {
      const Audio = window.AudioContext || window.webkitAudioContext
      if (!Audio) return
      try {
        this.init(new Audio({ latencyHint: 'interactive' }))
      } catch (e) {
        console.warn('音频初始化未完成', e)
        return
      }
    }
    if (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted')
      this.ctx.resume().catch(() => {})
    this.tick()
  }
  init(c) {
    this.ctx = c
    const gain = (value, out) => {
      const node = c.createGain()
      node.gain.value = value
      if (out) node.connect(out)
      return node
    }
    const limit = c.createDynamicsCompressor()
    limit.threshold.value = -14
    limit.knee.value = 13
    limit.ratio.value = 6.5
    limit.attack.value = 0.004
    limit.release.value = 0.21
    limit.connect(c.destination)
    this.master = gain(0.84, limit)
    this.music = gain(this.paused ? 0 : 0.61, this.master)
    this.fx = gain(0.82, this.master)
    this.ambient = gain(1)
    const verb = c.createConvolver(),
      damp = c.createBiquadFilter()
    damp.type = 'lowpass'
    damp.frequency.value = 5200
    // Stereo impulse response, decorrelated reflections of a stone chamber.
    const sr = c.sampleRate,
      len = Math.round(sr * 1.52),
      impulse = c.createBuffer(2, len, sr)
    let seed = 1371
    const rng = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 2147483648 - 1
    }
    for (let side = 0; side < 2; side++) {
      const channel = impulse.getChannelData(side)
      for (let i = 0; i < len; i++) {
        const u = i / len
        channel[i] = rng() * (1 - u) ** 3 * clamp((u - 0.016) * 64, 0, 1)
      }
    }
    verb.buffer = impulse
    this.ambient.connect(damp)
    damp.connect(verb)
    verb.connect(gain(0.235, this.master))
    this.music.connect(this.ambient)
    this.fx.connect(gain(0.46, this.ambient))
    this.noise = c.createBuffer(1, Math.ceil(sr * 2), sr)
    const samples = this.noise.getChannelData(0)
    for (let i = 0; i < samples.length; i++) samples[i] = rng()
    this.waves = {}
    for (let [name, part] of Object.entries(library)) {
      const coeff = new Float32Array([0, ...part])
      this.waves[name] = c.createPeriodicWave(new Float32Array(coeff.length), coeff)
    }
    // Short immutable source samples per string register. Higher partials fade faster.
    this.strings = new Map()
    this.reset()
  }
  reset() {
    if (!this.ctx) return
    this.step = 0
    this.when = this.ctx.currentTime + 0.048
    this.hold = 0
    if (this.band) {
      const old = this.band
      old.gain.setTargetAtTime(0, this.ctx.currentTime, 0.089)
      setTimeout(() => old.disconnect(), 1200)
    }
    this.band = this.ctx.createGain()
    this.band.connect(this.music)
  }
  toggle() {
    this.enabled = !this.enabled
    if (this.enabled) this.unlock()
    if (this.ctx) this.master.gain.setTargetAtTime(this.enabled ? 0.84 : 0, this.ctx.currentTime, 0.034)
    return this.enabled
  }
  battle(b) {
    b = !!b
    if (this.fighting !== b) {
      this.fighting = b
      this.reset()
    }
  }
  pause(b) {
    this.paused = !!b
    if (!this.ctx) return
    this.music.gain.cancelScheduledValues(this.ctx.currentTime)
    this.music.gain.setTargetAtTime(this.paused ? 0 : 0.61, this.ctx.currentTime, 0.065)
    if (!this.paused) this.when = this.ctx.currentTime + 0.034
  }
  tick() {
    const c = this.ctx
    if (!c || !this.enabled || this.paused || c.state === 'closed' || c.currentTime < this.hold) return
    const now = c.currentTime
    const dt = 30 / (this.fighting ? 108 : 76)
    if (this.when < now - 0.09) this.when = now + 0.012
    while (this.when < now + 0.236) {
      this.score(this.step++, this.when, dt)
      this.when += dt
    }
  }
  // Separate amplitude envelopes, pan and lifetime for every sounding voice.
  voice(node, to, at, dur, volume, pan, attack = 0.006, release = 0) {
    const c = this.ctx,
      gain = c.createGain(),
      amp = gain.gain
    const peak = at + Math.min(dur * 0.5, attack)
    amp.setValueAtTime(0, at)
    amp.linearRampToValueAtTime(volume, peak)
    if (release > 0) amp.setValueAtTime(volume * 0.81, Math.max(peak, at + dur - release))
    amp.exponentialRampToValueAtTime(0.00006, at + dur)
    amp.linearRampToValueAtTime(0, at + dur + 0.016)
    node.connect(gain)
    if (pan && c.createStereoPanner) {
      const p = c.createStereoPanner()
      p.pan.value = clamp(pan, -1, 1)
      gain.connect(p)
      p.connect(to)
    } else gain.connect(to)
  }
  tone(at, f, d, v, wave = 'sine', to = this.fx, pan = 0, end = f, attack = 0.005, release = 0) {
    const osc = this.ctx.createOscillator()
    if (this.waves[wave]) osc.setPeriodicWave(this.waves[wave])
    else osc.type = wave
    osc.frequency.setValueAtTime(f, at)
    if (f !== end) osc.frequency.exponentialRampToValueAtTime(end, at + d * 0.78)
    this.voice(osc, to, at, d, v, pan, attack, release)
    osc.start(at)
    osc.stop(at + d + 0.021)
    return osc
  }
  air(at, f, end, d, v, q = 0.88, pan = 0, attack = 0.008, to = this.fx, type = 'bandpass') {
    const c = this.ctx,
      source = c.createBufferSource(),
      filter = c.createBiquadFilter()
    source.buffer = this.noise
    filter.type = type
    filter.Q.value = q
    filter.frequency.setValueAtTime(f, at)
    filter.frequency.exponentialRampToValueAtTime(end, at + d)
    source.connect(filter)
    this.voice(filter, to, at, d, v, pan, attack)
    source.start(at, Math.random() * 0.38)
    source.stop(at + d + 0.021)
  }
  string(at, n, v, pan = 0, to = this.band, muted = false) {
    const c = this.ctx,
      k = 3 * Math.round(n / 3)
    if (!this.strings.has(k)) {
      const sr = 24000,
        buf = c.createBuffer(1, sr * 2, sr),
        samples = buf.getChannelData(0),
        f = hz(k)
      const parts = [1, 0.51, 0.38, 0.19, 0.073, 0.14, 0.065, 0.039, 0.069, 0.029, 0.019]
      for (let h = 0; h < parts.length; h++) {
        if (f * (h + 1) > 9200) continue
        const b = (tau * f * (h + 1) * (1 + h * h * 0.000081)) / sr,
          a = Math.exp(-(2.44 + 0.72 * h + 0.098 * h * h) / sr)
        let gain = parts[h] * 0.53
        for (let i = 0; i < samples.length && gain > 0.0003; i++) {
          samples[i] += Math.sin(b * i + 0.4 * h) * gain
          gain *= a
        }
      }
      for (let i = 0; i < samples.length; i++)
        samples[i] *= Math.min(1, i / 64, (samples.length - 1 - i) / 790)
      this.strings.set(k, buf)
    }
    const note = c.createBufferSource(),
      rate = 2 ** ((n - k) / 12)
    note.buffer = this.strings.get(k)
    note.playbackRate.setValueAtTime(rate * 1.012, at)
    note.playbackRate.exponentialRampToValueAtTime(rate, at + 0.056)
    const d = muted ? 0.36 : 1.8 / rate
    this.voice(note, to, at, d, v, pan, 0.003, muted ? 0.26 : 0.57)
    note.start(at)
    note.stop(at + d + 0.02)
  }
  flute(at, n, d, v) {
    const pitch = hz(n)
    const osc = this.tone(at, pitch, d + 0.27, v, 'breath', this.band, 0.13, pitch, 0.058, 0.287)
    osc.detune.setValueAtTime(-27, at)
    osc.detune.linearRampToValueAtTime(0, at + 0.107)
    for (let x = 0.11; x < d + 0.25; x += 0.022)
      osc.detune.linearRampToValueAtTime(Math.sin(x * 33) * Math.min(12, x * 22), at + x)
    this.air(at, pitch * 2.9, pitch * 2.2, d + 0.144, v * 0.31, 1.75, 0.18, 0.025, this.band)
  }
  drum(t, f, v, to = this.fx, d = 0.44, pan = 0) {
    const o = this.tone(t, f * 1.97, d, v, 'silk', to, pan, f * 0.94)
    o.frequency.exponentialRampToValueAtTime(f, t + 0.064)
    this.tone(t, f * 3.2, d * 0.52, v * 0.39, 'sine', to, pan, f * 1.62)
    this.air(t, 1380, 245, 0.122, v * 0.71, 0.81, pan, 0.003, to)
  }
  bell(t, f, v, d = 0.93, pan = 0, to = this.fx) {
    for (const [k, a, b] of [
      [1, 1, 1],
      [2.011, 0.31, 0.76],
      [3.197, 0.17, 0.33],
      [4.103, 0.067, 0.24],
    ])
      this.tone(t, f * k, d * b, v * a, 'sine', to, pan)
  }
  score(step, t, dt) {
    const fight = this.fighting,
      bar = Math.floor(step / 8),
      s = step % 8
    const line = bar % 16,
      section = Math.floor(bar / 16) % 4
    const key = (fight ? 'BGDABGEFBGDABGFB' : 'DGBADGADBGDAGBAD')[line]
    const chord = chords[key]
    const thin = section === 2 || (bar % 8 === 7 && s >= 4)
    const reprise = section === 3
    if (!s) {
      const hold = dt * 8 + 0.72
      for (const [i, x] of [0, 2, 3].entries()) {
        this.tone(
          t,
          hz(chord[x]),
          hold,
          [0.089, 0.047, 0.033][i],
          'silk',
          this.band,
          [-0.13, 0.26, -0.34][i],
          hz(chord[x]) * (i === 1 ? 1.002 : 0.999),
          0.42,
          0.98,
        )
      }
      if (!fight && !line) this.bell(t + 0.046, hz(86), 0.024, 2.13, 0.56, this.band)
    }
    const profile = bar % 2 === 0 ? [1, 3, 4, 3, 5, 3, 4, 2] : [1, 4, 3, 5, 2, 4, 3, 4]
    if (!thin || s % 4 === 0) {
      if (fight || s % 2 === 0 || s === 7) {
        const accent = s % 4 === 0
        this.string(
          t + (s % 2 ? 0.014 : 0.003),
          chord[profile[s]],
          accent ? 0.051 : 0.034,
          s % 3 ? -0.39 : 0.33,
          this.band,
          fight && !accent,
        )
      }
    }
    const row = (fight ? valley : atrium)[line]
    const n = row[s]
    if (n && (!thin || s % 4 === 0)) {
      let length = 1
      while (s + length < 8 && !row[s + length]) length++
      const flute = (Math.floor(bar / 4) + section) % 2
      if (flute && !thin) {
        // Grace note from the preceding pentatonic degree.
        const grace = !fight && length >= 2 && s === 0 && (bar % 4 === 0 || bar % 4 === 2)
        if (grace) {
          const prior = [2, 9].includes(n % 12) ? 3 : 2
          this.tone(t, hz(n - prior), 0.134, 0.04, 'breath', this.band, 0.14, hz(n - 1), 0.03, 0.065)
        }
        this.flute(t + (grace ? 0.063 : 0.013), n, dt * length * 0.82, fight ? 0.057 : 0.073)
      } else this.string(t + 0.008, n - (thin ? 12 : 0), fight ? 0.074 : 0.085, 0.12)
      if (reprise && s % 4 === 0) this.string(t + 0.041, n - 12, 0.064, -0.27)
      if (!fight && !thin && length > 2 && s < 5 && bar % 2 === 0)
        this.string(t + dt * 1.31, n, 0.028, 0.53)
    }
    if (fight) {
      const strong = s === 0 || s === 4
      if (strong || (!thin && s === 3 && bar % 2))
        this.drum(t, strong ? 75 : 109, strong ? 0.135 : 0.075, this.band, strong ? 0.55 : 0.26, -0.14)
      if (s === 6 && !thin) {
        this.drum(t, 137, 0.066, this.band, 0.28, 0.41)
        if (bar % 4 === 3) this.drum(t + dt * 0.69, 161, 0.046, this.band, 0.237, 0.32)
      }
      if (!thin && (s === 2 || s === 5 || s === 7))
        this.air(t, 4096, 2590, 0.094, 0.043, 1.14, 0.32, 0.003, this.band)
      if (!s && bar % 8 === 0) this.air(t, 7195, 2160, 1.16, 0.058, 0.87, -0.33, 0.021, this.band)
    } else if (s === 0 && bar % 4 === 0) {
      this.drum(t, 66, 0.073, this.band, 0.97)
    }
  }
  play(key) {
    if (!this.ctx || !this.enabled) return
    const t = this.ctx.currentTime + 0.005
    if (t - (this.last.get(key) ?? -1) < (gaps[key] ?? 0.061)) return
    this.last.set(key, t)
    if (!this.paused && ['kill', 'start', 'sun', 'storm', 'quake', 'blades', 'rain', 'ice'].includes(key)) {
      const g = this.music.gain
      g.cancelScheduledValues(t)
      g.setTargetAtTime(0.34, t, 0.051)
      g.setTargetAtTime(0.61, t + 0.37, 0.31)
    }
    const j = 0.973 + Math.random() * 0.054
    const bell = (n, v = 0.076, d = 0.78, dt = 0, p = 0) => this.bell(t + dt, hz(n), v, d, p)
    const chime = (seq, spacing = 0.078, vol = 0.078, delay = 0) =>
      seq.forEach((n, i) =>
        bell(n, vol / (1 + i * 0.13), 0.95, delay + i * spacing, (i % 2 ? 1 : -1) * 0.22),
      )
    const metal = (dt = 0, vol = 0.08, f = 1070) => {
      this.tone(t + dt, j * f, 0.201, vol, 'brass', this.fx, 0.07, j * f * 0.73)
      this.tone(t + dt, j * f * 1.618, 0.331, vol * 0.38, 'sine', this.fx, -0.12)
      this.air(t + dt, 4680, 701, 0.135, vol * 1.36)
    }
    const sweep = (dt, d = 0.28, v = 0.17, p = 0, reverse = false) => {
      this.air(t + dt, reverse ? 364 : 2840, reverse ? 5080 : 252, d, v, 1.05, p, 0.34 * d)
      this.air(t + dt, 818, 144, d * 1.21, v * 1.4, 0.83, -p, 0.29 * d)
    }
    const boom = (dt = 0, v = 0.24, f = 57) => {
      this.drum(t + dt, f, v, this.fx, 0.79)
      this.air(t + dt, 1980, 154, 0.86, v * 0.72, 0.71, 0.06, 0.009, this.fx, 'lowpass')
      this.tone(t + dt, f * 1.25, 0.729, v * 0.53, 'sine', this.fx, 0.02, 29)
    }
    const arc = (dt = 0, vol = 0.134) => {
      for (let i = 0; i < 5; i++) {
        const p = (i % 2 ? 1 : -1) * 0.28,
          x = t + dt + i * 0.036
        this.air(x, 7130 / (1 + i * 0.21), 618, 0.112, vol, 1.2, p, 0.003)
        this.tone(x, (1911 * j) / (1 + i * 0.23), 0.113, vol * 0.26, 'wood', this.fx, -p, 96)
      }
    }
    switch (key) {
      case 'click':
        this.string(t, 74, 0.088, 0.03, this.fx, true)
        break
      case 'select':
        this.string(t, 71, 0.123, -0.21, this.fx)
        bell(81, 0.047, 0.71, 0.061, 0.16)
        break
      case 'start':
        this.drum(t, 75, 0.24, this.fx, 0.782)
        chime([62, 69, 74, 78, 81], 0.078, 0.087)
        sweep(0.035, 0.46, 0.131, 0, true)
        break
      case 'victory':
      case 'defeat': {
        const win = key === 'victory'
        this.reset()
        this.hold = t + 3.72
        this.when = t + 3.72
        const seq = win ? [62, 66, 69, 74, 78, 81, 83, 81, 86] : [71, 69, 66, 62, 59]
        this.drum(t, win ? 79 : 63, 0.19, this.fx, 0.93)
        seq.forEach((n, i) => {
          let u = i * (win ? 0.159 : 0.313) + (i === seq.length - 1 ? 0.29 : 0)
          this.string(t + u, n, 0.154, 0.2, this.fx)
          this.tone(
            t + u,
            hz(n - 12),
            i === seq.length - 1 ? 2.1 : 0.82,
            0.118,
            win ? 'brass' : 'silk',
            this.fx,
            -0.23,
            hz(n - 12),
            0.09,
            0.58,
          )
          if (win && i > 3) bell(n, 0.058, 1.53, u + 0.063)
        })
        if (win) boom(1.567, 0.174, 73)
        break
      }
      case 'parry':
        metal(0,.068,1690);this.air(t,5350,1690,.12,.084);break
      case 'crush':
        boom(.011,.245,69);metal(.01,.11,675);this.air(t,5900,439,.17,.18);break
      case 'strike-sun':
        metal(0,.074,782);this.drum(t+.014,108*j,.23,this.fx,.3);sweep(.014,.09,.11,-.18);break
      case 'strike-jade':
        boom(.005,.185,52);metal(.02,.044,409);this.drum(t,178,.17,this.fx,.16);break
      case 'strike-moon':
        metal(0,.05,1520);sweep(.006,.105,.165,.28);this.drum(t+.012,141,.146,this.fx,.2);break
      case 'strike-frost':
        this.drum(t,188,.16,this.fx,.133);this.air(t,4700,1130,.104,.106)
        bell(96,.042,.35,.014);bell(102,.024,.25,.033,-.33);break
      case 'strike-storm':
        arc(0,.056);this.drum(t+.004,119,.172,this.fx,.21);break
      case 'strike-ember':
        this.air(t,3550,247,.17,.179);boom(.012,.211,82);break
      case 'hit':
        this.drum(t, 139 * j, 0.209, this.fx, 0.212)
        metal(0, 0.051, 742)
        break
      case 'hurt':
        this.drum(t, 84 * j, 0.223, this.fx, 0.35)
        this.air(t, 480, 127, 0.25, 0.119)
        break
      case 'kill':
        this.drum(t, 113, 0.156)
        metal(0, 0.049, 1014)
        chime([74, 81, 86], 0.091, 0.082)
        break
      case 'buy':
        chime([88, 93], 0.081, 0.059)
        break
      case 'level':
        chime([69, 71, 74, 78, 81], 0.074, 0.068)
        break
      case 'attack':
        sweep(0, 0.181, 0.189, -0.14)
        metal(0.088, 0.049, 1230)
        break
      case 'ranged':
        sweep(0, 0.159, 0.175, 0.13, true)
        this.tone(t, 954 * j, 0.185, 0.105, 'silk', this.fx, 0, 281)
        break
      case 'dash':
        sweep(0, 0.26, 0.224, -0.29)
        metal(0.067, 0.087)
        break
      case 'spin':
        sweep(0, 0.31, 0.202, -0.53)
        sweep(0.278, 0.37, 0.21, 0.53)
        metal(0.302, 0.056)
        break
      case 'sun':
        sweep(0, 0.45, 0.23, 0, true)
        chime([62, 69, 74], 0.066)
        boom(0.374, 0.315, 66)
        metal(0.378, 0.055, 584)
        break
      case 'volley':
        for (let i = -2; i <= 2; i++)
          this.air(t + (i + 2) * 0.029, 5214, 1468, 0.26, 0.112, 1.38, i * 0.41, 0.024)
        chime([86, 81], 0.056, 0.046)
        break
      case 'wind':
        sweep(0, 0.49, 0.164, 0.28, true)
        chime([74, 76, 81], 0.082, 0.047)
        break
      case 'ice':
        this.air(t, 4472, 511, 1.26, 0.164, 1.4, -0.14, 0.26)
        chime([90, 86, 83, 81, 86, 83, 78], 0.123, 0.084)
        this.drum(t + 0.163, 87, 0.183)
        break
      case 'bolt':
        arc()
        arc(0.15, 0.091)
        break
      case 'ring':
        this.tone(t, 154, 0.511, 0.109, 'reed', this.fx, 0, 614)
        chime([78, 83, 86], 0.071)
        arc(0.215, 0.081)
        break
      case 'storm':
        arc(0, 0.116)
        for (let i = 0; i < 5; i++) {
          arc(0.19 + i * 0.424, 0.093)
          boom(0.21 + i * 0.42, i === 4 ? 0.224 : 0.136, 71 - i * 4)
        }
        break
      case 'hammer':
        this.drum(t, 132, 0.201)
        metal(0.042, 0.106, 642)
        boom(0.09, 0.187)
        break
      case 'shield':
        this.drum(t, 76, 0.14)
        bell(62, 0.127, 1.15)
        bell(69, 0.085, 1.04, 0.067)
        bell(74, 0.053, 1.15, 0.163)
        break
      case 'quake':
        boom(0.07, 0.315)
        sweep(0.067, 0.521, 0.237)
        this.drum(t + 0.237, 69, 0.149)
        metal(0.116, 0.048, 619)
        break
      case 'dagger':
        sweep(0, 0.19, 0.188, -0.56)
        sweep(0.133, 0.21, 0.19, 0.53)
        metal(0.055, 0.063, 1512)
        metal(0.205, 0.069, 1282)
        break
      case 'moon':
        sweep(0, 0.481, 0.162, -0.26, true)
        chime([83, 78, 74], 0.109, 0.074)
        break
      case 'blades':
        for (let i = 0; i < 5; i++) {
          sweep(i * 0.212, 0.243, 0.154, i % 2 ? 0.48 : -0.48)
          metal(i * 0.212 + 0.05, 0.044, 1580 - i * 122)
        }
        break
      case 'bomb':
        boom(0, 0.243, 81)
        metal(0.016, 0.045, 481)
        sweep(0.068, 0.287, 0.125, 0, true)
        break
      case 'rocket':
        this.air(t, 358, 4074, 0.425, 0.184, 0.68, 0.11, 0.091)
        this.tone(t, 95, 0.445, 0.11, 'brass', this.fx, -0.1, 494)
        break
      case 'rain':
        for (let i = 0; i < 7; i++) {
          const u = i * 0.295
          sweep(u, 0.173, 0.108, i % 2 ? 0.4 : -0.4)
          boom(u + 0.102, i === 6 ? 0.195 : 0.109, 65 + 18 * Math.sin(i * 2))
        }
        break
    }
  }
}
