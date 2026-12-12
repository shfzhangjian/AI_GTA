// All timings below use the audio clock, including the soundtrack's look-ahead.
const clamp = (n) => Math.min(1, Math.max(0, n || 0))
const pitch = (midi) => 440 * 2 ** ((midi - 69) / 12)
const stepTime = 60 / 126 / 4
const chords = [
  [30, 57, 61, 68],
  [26, 54, 57, 61],
  [33, 57, 61, 64],
  [28, 56, 59, 66],
  [30, 57, 61, 64],
  [26, 54, 61, 64],
  [35, 54, 57, 62],
  [28, 57, 59, 66],
]
// Sixteenth-note positions and MIDI pitches for the plucked melody.
const phrases = [
  { 2: 73, 6: 76, 11: 78, 14: 76 },
  { 4: 73, 10: 69 },
  { 2: 71, 5: 73, 10: 76 },
  { 0: 71, 7: 68, 12: 69 },
  { 2: 73, 6: 76, 10: 78, 13: 81 },
  { 4: 78, 10: 76, 14: 73 },
  { 2: 71, 6: 69, 11: 66 },
  { 0: 68, 7: 71, 14: 76 },
]

function bus(ctx, output, level) {
  const node = ctx.createGain()
  node.gain.value = level
  node.connect(output)
  return node
}

function noiseBuffer(ctx, granular) {
  const buffer = ctx.createBuffer(2, ctx.sampleRate * 4, ctx.sampleRate)
  const density = 185 / ctx.sampleRate
  const decay = Math.exp(-220 / ctx.sampleRate)
  for (let channel = 0; channel < 2; channel++) {
    const samples = buffer.getChannelData(channel)
    let volume = 0
    for (let i = 0; i < samples.length; i++) {
      // Individual ice grains with short, irregular tails.
      if (granular) volume = Math.random() < density ? 0.5 + Math.random() * 0.5 : volume * decay
      samples[i] = (2 * Math.random() - 1) * (granular ? volume : 1)
    }
  }
  return buffer
}

export class SkiAudio {
  constructor() {
    this.sound = true
    this.music = false
    this.playing = false
    this.step = 0
    this.nextBeat = 0
    this.nextCrack = 0
    this.nextMix = 0
  }

  unlock() {
    const Audio = window.AudioContext || window.webkitAudioContext
    if (!Audio) return
    if (!this.ctx) {
      let c
      try {
        c = new Audio({ latencyHint: 'interactive' })
      } catch {
        return
      } // The game remains playable if the device has no audio output.
      this.ctx = c
      const limiter = c.createDynamicsCompressor()
      limiter.threshold.value = -14
      limiter.knee.value = 12
      limiter.ratio.value = 4
      limiter.attack.value = 0.004
      limiter.release.value = 0.18
      limiter.connect(c.destination)
      this.fx = bus(c, limiter, this.sound ? 1 : 0)
      this.ambience = bus(c, this.fx, 0)
      this.score = bus(c, limiter, 0)
      this.white = noiseBuffer(c, false)
      this.grains = noiseBuffer(c, true)
      // Short alpine reflections, limited to the melodic sounds.
      const delay = c.createDelay(1)
      delay.delayTime.value = 3 * stepTime
      delay.connect(bus(c, this.score, 0.24))
      delay.connect(bus(c, delay, 0.24))
      this.keys = bus(c, this.score, 1)
      this.keys.connect(delay)
      this.wind = this.loop(this.white, 0.86, 'bandpass', 0.54)
      this.glide = this.loop(this.white, 1.04, 'bandpass', 0.92)
      this.edge = this.loop(this.grains, 1.12, 'bandpass', 0.78)
      this.rumble = this.loop(this.white, 0.61, 'lowpass', 1.5)
      this.powder = this.loop(this.white, 0.93, 'bandpass', 0.7)
      this.mix()
    }
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {})
  }

  configure({ sound = this.sound, music = this.music }) {
    this.sound = sound
    this.music = music
    if (this.ctx) this.mix()
  }

  mix() {
    const t = this.ctx.currentTime
    this.fx.gain.setTargetAtTime(this.sound ? 1 : 0, t, 0.018)
    this.ambience.gain.setTargetAtTime(this.playing ? 1 : 0, t, 0.05)
    this.score.gain.setTargetAtTime(this.playing && this.music ? 0.59 : 0, t, 0.06)
    this.nextMix = 0
  }

  loop(buffer, rate, type, q) {
    const c = this.ctx
    const source = c.createBufferSource()
    const filter = c.createBiquadFilter()
    source.buffer = buffer
    source.loop = true
    source.playbackRate.value = rate
    filter.type = type
    filter.Q.value = q
    source.connect(filter)
    const gain = bus(c, this.ambience, 0)
    filter.connect(gain)
    source.start(0, Math.random() * buffer.duration)
    return (hz, level, time, ease = 0.055) => {
      filter.frequency.setTargetAtTime(hz, time, ease)
      gain.gain.setTargetAtTime(level, time, ease)
    }
  }

  update({ playing, speed, turn, braking, air, danger }) {
    if (this.playing !== playing) {
      this.playing = playing
      if (this.ctx) this.mix()
    }
    if (!playing || !this.ctx || this.ctx.state !== 'running') return
    const t = this.ctx.currentTime
    if (this.music) {
      if (this.nextBeat < t) this.nextBeat = t + 0.01
      while (this.nextBeat < t + 0.18) {
        this.beat(this.step++, this.nextBeat)
        this.nextBeat += stepTime
      }
    }
    // Smooth control-rate changes in the audio thread, independent of display FPS.
    if (!this.sound || t < this.nextMix) return
    this.nextMix = t + 1 / 35
    const v = clamp(speed),
      edge = clamp(Math.abs(turn)),
      d = clamp(danger)
    const contact = air ? 0 : Math.sqrt(v)
    const gust = 0.87 + 0.14 * Math.sin(t * 1.7) + 0.09 * Math.sin(t * 4.1)
    const carve = braking ? 1.25 : edge
    this.wind(225 + 500 * v * gust, (0.034 + 0.127 * v + (air ? 0.065 : 0)) * gust, t, 0.12)
    this.glide(870 + v * 1970, contact * (0.05 + 0.06 * carve), t, 0.03)
    this.edge(950 + v * 790 + carve * 640, contact * (0.074 + 0.207 * carve), t, 0.03)
    this.rumble(81 + 94 * d * gust, d * (1.08 + 0.3 * Math.sin(t * 8.2)), t, 0.13)
    this.powder(260 + 930 * d, d ** 1.6 * 0.31 * gust, t, 0.11)
    if (d > 0.1 && t >= this.nextCrack) {
      this.nextCrack = t + (0.5 + Math.random()) * (1.2 - d)
      this.burst(this.ambience, t, 490 + Math.random() * 1200, 100, 0.4, 0.61 * d, true)
      this.burst(this.ambience, t + 0.035, 190, 66, 0.64, 0.78 * d)
    }
  }

  // One-shot voices stop at the end of their envelopes and have no retained references.
  voice(source, output, t, length, level, attack, offset = 0) {
    const env = bus(this.ctx, output, 0)
    env.gain.setValueAtTime(0, t)
    env.gain.linearRampToValueAtTime(level, t + attack)
    env.gain.exponentialRampToValueAtTime(0.00001, t + length)
    source.connect(env)
    source.start(t, offset)
    source.stop(t + length + 0.01)
  }

  tone(out, t, hz, end, length, level, type = 'sine', attack = 0.004) {
    const osc = this.ctx.createOscillator()
    osc.type = type
    osc.frequency.setValueAtTime(hz, t)
    if (hz !== end) osc.frequency.exponentialRampToValueAtTime(end, t + length * 0.55)
    this.voice(osc, out, t, length, level, attack)
  }

  burst(out, t, hz, end, length, level, granular = false, attack = 0.005) {
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.Q.value = 0.72
    filter.frequency.setValueAtTime(hz, t)
    filter.frequency.exponentialRampToValueAtTime(end, t + length * 0.66)
    filter.connect(out)
    const source = this.ctx.createBufferSource()
    source.buffer = granular ? this.grains : this.white
    this.voice(source, filter, t, length, level, attack, Math.random() * (4 - length))
  }

  chime(out, t, note, level, length) {
    const hz = pitch(note)
    this.tone(out, t, hz, hz, length, level, 'sine', 0.009)
    this.tone(out, t, hz * 2.004, hz * 2, length * 0.45, level * 0.31)
  }

  cue(name) {
    if (name === 'start') {
      this.step = 0
      this.nextBeat = 0
      this.nextCrack = 0
    }
    if (!this.ctx || !this.sound) return
    const t = this.ctx.currentTime
    const fx = this.fx
    const notes = (seq, spacing, volume, length) =>
      seq.forEach((note, i) => this.chime(fx, t + i * spacing, note, volume, length))
    switch (name) {
      case 'select':
        notes([81, 88], 0.033, 0.055, 0.21)
        break
      case 'start':
        notes([66, 73, 78], 0.064, 0.11, 0.52)
        break
      case 'pause':
        notes([78, 73], 0.067, 0.083, 0.3)
        break
      case 'tick':
        this.tone(fx, t, 740, 740, 0.31, 0.146, 'triangle', 0.012)
        this.burst(fx, t, 4300, 1400, 0.09, 0.14)
        break
      case 'go':
        notes([78, 85], 0.044, 0.17, 0.77)
        this.burst(fx, t, 330, 2600, 0.67, 0.28, false, 0.095)
        break
      case 'jump':
        this.burst(fx, t, 680, 2900, 0.62, 0.45, false, 0.093)
        this.burst(fx, t, 1400, 240, 0.26, 0.44, true)
        break
      case 'land':
        this.burst(fx, t, 340, 78, 0.53, 1.01)
        this.burst(fx, t, 1980, 520, 0.57, 0.61, true)
        this.tone(fx, t, 110, 48, 0.22, 0.16)
        break
      case 'hit':
        this.burst(fx, t, 2100, 94, 0.49, 0.83)
        this.burst(fx, t + 0.062, 1000, 150, 0.85, 0.78, true)
        this.tone(fx, t, 156, 42, 0.42, 0.3, 'triangle')
        break
      case 'gate':
        notes([81, 88], 0.078, 0.115, 0.62)
        break
      case 'miss':
        this.tone(fx, t, 310, 144, 0.51, 0.14, 'triangle')
        break
      case 'boost':
        this.burst(fx, t, 255, 3600, 1.02, 0.45, false, 0.21)
        notes([69, 76, 81], 0.055, 0.083, 0.67)
        break
      case 'avalanche':
        this.burst(fx, t, 1100, 88, 1.32, 0.48, true)
        this.burst(fx, t + 0.1, 188, 69, 2.25, 1.53, false, 0.13)
        this.tone(fx, t + 0.1, 76, 35, 1.39, 0.24, 'sine', 0.05)
        break
      case 'win':
        notes([69, 73, 76, 81, 85, 88], 0.106, 0.143, 1.36)
        this.chime(fx, t + 0.53, 69, 0.128, 2.4)
        break
      case 'lose':
        notes([66, 64, 61, 54], 0.175, 0.12, 1.45)
        break
    }
  }

  beat(step, t) {
    const bar = Math.floor(step / 16) % 8
    const i = step % 16
    const [root, ...pad] = chords[bar]
    const out = this.score
    if (i === 0) {
      for (const n of pad) this.tone(out, t, pitch(n), pitch(n), 2.73, 0.041, 'sine', 0.46)
    }
    if (i % 4 === 0) {
      this.tone(out, t, 114, 39, 0.39, 0.196)
      this.burst(out, t, 3200, 860, 0.063, 0.12)
    }
    if (i === 4 || i === 12) {
      this.burst(out, t, 1590, 880, 0.33, 0.239)
      this.burst(out, t + 0.019, 3600, 1670, 0.24, 0.101)
    }
    if (i % 4 === 2 || i === 15) {
      this.burst(out, t, 7200, 5000, i === 6 ? 0.32 : 0.151, i === 15 ? 0.046 : 0.098)
    }
    if ([0, 3, 6, 8, 10, 14].includes(i)) {
      const hz = pitch(root + (i === 6 || i === 14 ? 12 : 0))
      this.tone(out, t, hz, hz, 0.58, 0.15, 'triangle', 0.023)
    }
    const lead = phrases[bar][i]
    if (lead) this.chime(this.keys, t, lead, 0.062, 0.92)
  }
}
