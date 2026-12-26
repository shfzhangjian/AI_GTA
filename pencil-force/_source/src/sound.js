// One synthesis graph for live play and offline replay. Mechanical sounds
// are seamless PCM loops built from individual pressure pulses. Changing
// playback rate continuously with speed preserves the phase of the engine.
const tau = Math.PI * 2
const clamp = (v) => Math.min(1, Math.max(0, v))
function mechanical(ctx, mode) {
  const sr = ctx.sampleRate
  const rotor = mode === 'rotor',
    track = mode === 'track'
  const rpm = rotor ? 288 : track ? 600 : 540
  const cycles = rotor ? 20 : track ? 36 : 28
  const count = Math.round((sr * cycles * 60) / rpm)
  const data = ctx.createBuffer(2, count, sr)
  const left = data.getChannelData(0),
    right = data.getChannelData(1)
  const beat = cycles * (rotor ? 4 : track ? 1 : 6)
  const rate = (beat * sr) / count
  // Each revolution is slightly different. Phase-wrap the decaying impulse
  // tails into the next cycle so a loop never clicks at the buffer boundary.
  for (let n = 0; n < beat; n++) {
    const first = Math.round((count * n) / beat)
    const intensity = 0.78 + Math.random() * 0.22
    let low = 0,
      high = 0
    const tmax = rotor ? 0.152 : track ? 0.091 : 0.071
    for (let j = 0; j < tmax * sr; j++) {
      const t = j / sr
      const r = Math.random() * 2 - 1
      low += (r - low) * 0.1
      high += (r - high) * 0.37
      let sample
      if (rotor) {
        // Four blade tips and a slower repeating load on the hub
        const wave = Math.sin(tau * (78 * t + 0.48 * (1 - Math.exp(-t * 333))))
        const slap = Math.sin(tau * 134 * t) * Math.exp(-t * 86)
        sample =
          (0.317 * wave * Math.exp(-t * 39) +
            0.24 * slap +
            0.67 * low * Math.exp(-t * 56) +
            0.13 * (r - high) * Math.exp(-t * 164)) *
          (n % 4 === 0 ? 1.31 : 0.81)
      } else if (track) {
        // Pin, guide tooth and shoe impacting the ground
        const steel = 0.38 * Math.sin(t * 5634) + 0.38 * Math.sin(t * 14233) + 0.21 * Math.sin(t * 2947)
        sample =
          (steel * 0.56 + (r - low)) * Math.exp(-t * 111) + Math.sin(t * 1073) * 0.33 * Math.exp(-t * 68)
      } else {
        const wave = Math.sin(tau * rate * t) + 0.38 * Math.sin(tau * 2 * rate * t)
        sample =
          (0.36 * wave * Math.exp(-t * 43) +
            0.38 * low * Math.exp(-t * 67) +
            0.073 * (high - low) * Math.exp(-t * 142)) *
          (n % 3 === 2 ? 1.28 : 0.77)
      }
      sample *= intensity * (1 - Math.exp(-t * 1670))
      const i = (first + j) % count
      left[i] += sample * (n % 2 ? 0.95 : 1)
      right[(i + (track ? 61 : rotor ? 13 : 9)) % count] += sample * (n % 2 ? 1 : 0.95)
    }
  }
  return data
}

export function createAudio(ctx) {
  const master = ctx.createGain()
  master.gain.value = 0
  const limiter = ctx.createDynamicsCompressor()
  limiter.threshold.value = -7
  limiter.knee.value = 5
  limiter.ratio.value = 12
  limiter.attack.value = 0.002
  limiter.release.value = 0.13
  const cutoff = ctx.createBiquadFilter()
  cutoff.type = 'highpass'
  cutoff.frequency.value = 24
  cutoff.Q.value = 0.35
  master.connect(cutoff).connect(limiter).connect(ctx.destination)
  const noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
  const data = noise.getChannelData(0)
  for (let j = 0; j < data.length; j++) data[j] = Math.random() * 2 - 1
  let nextAlert = 0,
    current = ''
  function voice(src, freq, type) {
    const g = ctx.createGain()
    g.gain.value = 0
    let f
    if (freq) {
      f = ctx.createBiquadFilter()
      f.type = type
      f.frequency.value = freq
      f.Q.value = 0.82
      src.connect(f).connect(g)
    } else src.connect(g)
    g.connect(master)
    return { src, f, g }
  }
  function buffer(data) {
    const src = ctx.createBufferSource()
    src.buffer = data
    return src
  }
  function layer(data, cutoff = 0, type = 'lowpass') {
    const src = buffer(data)
    src.loop = true
    const v = voice(src, cutoff, type)
    src.start(0, Math.random() * data.duration)
    return v
  }
  function motorTone(hz) {
    const src = ctx.createOscillator()
    src.frequency.value = hz
    const v = voice(src)
    src.start()
    return v
  }
  const air = layer(noise, 1720, 'bandpass'),
    engine = layer(noise, 165)
  const whine = motorTone(310),
    turbine = motorTone(1230)
  const mechanics = {}
  function loop(mode) {
    return (mechanics[mode] ??= layer(mechanical(ctx, mode)))
  }
  function drive(v, t, level, frequency, tau = 0.1) {
    v.g.gain.setTargetAtTime(level, t, tau)
    if (frequency !== undefined) {
      const parameter = v.f?.frequency || v.src.frequency || v.src.playbackRate
      parameter.setTargetAtTime(frequency, t, tau)
    }
  }
  function ambience(kind, p, t) {
    if (current !== kind) {
      for (const layer of Object.values(mechanics)) drive(layer, t, 0)
      drive(turbine, t, 0)
      current = kind
    }
    const speed = Math.abs(p.speed || 0)
    if (kind === 'heli') {
      const power = clamp(speed / 79),
        airborne = clamp((p.agl || 0) * 0.19)
      drive(
        loop('rotor'),
        t,
        0.47 + 0.156 * airborne + 0.091 * power,
        0.991 + 0.013 * airborne + 0.01 * power,
        0.17,
      )
      drive(engine, t, 0.654 + 0.629 * power, 192 + 161 * power)
      drive(air, t, 0.07 + 0.232 * power, 1280 + 830 * power)
      drive(whine, t, 0.018, 478 + 55 * airborne + 112 * power, 0.19)
      drive(turbine, t, 0.0063, 1287 + 130 * airborne + 232 * power, 0.21)
    } else if (kind === 'tank') {
      const power = clamp(speed / 21),
        rpm = 0.73 + power * 1.59
      drive(loop('diesel'), t, 0.354 + 0.137 * power, rpm, 0.19)
      drive(loop('track'), t, 0.235 * clamp(speed / 4.5), 0.39 + power * 3.14, 0.06)
      drive(engine, t, 0.813 + 0.827 * power, 136 + power * 143)
      drive(air, t, 0.012 + 0.104 * power, 1120 + 410 * power)
      drive(whine, t, 0.018 * power, 190 + power * 372, 0.18)
    } else {
      const throttle = clamp(p.throttle || 0)
      drive(engine, t, 0.63 + 0.94 * throttle + (p.ab ? 0.85 : 0), 138 + 174 * throttle)
      drive(air, t, 0.017 + speed * 0.00046 + (p.ab ? 0.092 : 0), 1720, 0.13)
      drive(whine, t, 0.009 + 0.008 * throttle, 245 + 692 * throttle + speed * 0.27, 0.17)
    }
  }
  function tone(t, hz, end, duration, volume, type = 'sine') {
    if (volume < 0.0005) return
    const src = ctx.createOscillator()
    src.type = type
    const { g } = voice(src)
    src.frequency.setValueAtTime(hz, t)
    src.frequency.exponentialRampToValueAtTime(end, t + duration)
    g.gain.setValueAtTime(0.00001, t)
    g.gain.exponentialRampToValueAtTime(volume, t + 0.006)
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    src.start(t)
    src.stop(t + duration)
  }
  function rush(t, hz, end, duration, level, type = 'lowpass') {
    if (level < 0.001) return
    const src = buffer(noise)
    const { g, f } = voice(src, hz, type)
    f.frequency.setValueAtTime(hz, t)
    f.frequency.exponentialRampToValueAtTime(end, t + duration)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(level, t + 0.002)
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    src.start(t, Math.random())
    src.stop(t + duration)
  }
  function event(type, kind, t, v, jet) {
    const shift = 0.953 + Math.random() * 0.094
    if (type === 'fire') {
      if (kind === 'missile') type = 'launch'
      else if (kind === 'shell') {
        // Supersonic crack, low pressure pulse, echo and breech return
        rush(t, 5800, 450, 0.273, 1.92 * v)
        tone(t, 153, 28, 0.865, 1.04 * v)
        rush(t + 0.017, 731, 78, 1.7, 2.66 * v)
        rush(t + 0.236, 1236, 88, 1.25, 0.783 * v)
        rush(t + 0.357, 2910, 715, 0.22, 0.57 * v, 'bandpass')
        tone(t + 0.364, 292, 93, 0.185, 0.202 * v, 'triangle')
        rush(t + 0.577, 2206, 344, 0.161, 0.45 * v)
      } else if (kind === 'mg') {
        rush(t, 3700, 430, 0.118, 0.974 * v)
        tone(t, 168 * shift, 81, 0.107, 0.198 * v)
        rush(t + 0.037, 2126, 472, 0.123, 0.297 * v, 'bandpass')
      } else {
        rush(t, 2181 * shift, 111, 0.213, 1.27 * v)
        tone(t, 167 * shift, 47, 0.246, 0.53 * v)
        rush(t + 0.021, 3800, 614, 0.096, 0.387 * v, 'bandpass')
      }
    }
    if (type === 'gun') {
      rush(t, 1105, 80, 0.14, 0.89 * v)
      tone(t, 129, 48, 0.14, 0.21 * v)
    }
    if (type === 'launch') rush(t, 3800, 160, 0.97, 1.15 * v)
    if (type === 'lock') tone(t, 1380, 1380, 0.28, 0.16)
    if (type === 'ring' || type === 'checkpoint') tone(t, 580, 1290, 0.23, 0.155)
    if (type === 'pop') {
      tone(t, 340, 71, 0.22, 0.29)
      rush(t, 1990, 367, 0.11, 0.44)
    }
    if (type === 'flare') rush(t, 5180, 490, 0.53, 0.38 * v)
    if (type === 'smoke') {
      tone(t, 207, 62, 0.325, 0.411 * v)
      rush(t, 3360, 492, 1.48, 0.54 * v)
    }
    if (type === 'ricochet') {
      tone(t, 2038 * shift, 477, 0.433, 0.159 * v, 'triangle')
      rush(t, 4232, 792, 0.159, 0.537 * v, 'bandpass')
    }
    if (type === 'explosion' || type === 'blast' || (jet && (type === 'hurt' || type === 'hit'))) {
      rush(t, 1790, 60, 1.64, 1.55 * v)
      tone(t, 101, 39, 0.77, 0.29 * v)
      if (!jet) rush(t + 0.029, 379, 95, 1.63, 1.677 * v)
    } else if (type === 'hurt' || type === 'hit') {
      const heavy = type === 'hurt' ? 1 : 0.44
      rush(t, 2455 * shift, 291, 0.238, 0.78 * heavy * v)
      tone(t, 221 * shift, 63, 0.247, 0.34 * heavy * v, 'triangle')
    }
    if (type === 'touchdown') rush(t, 740, 122, 0.96, 1.14)
  }
  function start(volume, t = ctx.currentTime) {
    master.gain.setTargetAtTime(clamp(volume / 100), t, 0.01)
    nextAlert = 0
    tone(t, 307, 640, 0.18, 0.087)
  }
  function tick(sim, volume, events = [], t = ctx.currentTime) {
    master.gain.setTargetAtTime(sim ? clamp(volume / 100) : 0, t, 0.04)
    if (!sim || !volume) return
    const p = sim.player,
      kind = sim.kind || 'jet'
    ambience(kind, p, t)
    if ((sim.incoming || p.stall) && t >= nextAlert) {
      tone(t, sim.incoming ? 1130 : 520, sim.incoming ? 1130 : 390, 0.18, 0.124, 'triangle')
      nextAlert = t + (sim.incoming ? 0.32 : 0.66)
    }
    for (const e of events) {
      const distance = e.distance ?? (e.pos && p.pos ? p.pos.distanceTo(e.pos) : 0)
      const v = 1 / (1 + Math.max(0, distance) / (kind === 'jet' ? 900 : 340))
      event(e.type, e.kind, t, v, kind === 'jet')
    }
  }
  return { tick, start }
}
let context, mixer
export function sound(type, volume) {
  if (type !== 'start' || !window.AudioContext) return
  if (!context) {
    context = new AudioContext()
    mixer = createAudio(context)
  }
  context.resume()
  mixer.start(volume)
}
export function tickSound(sim, volume, events = []) {
  mixer?.tick(sim, volume, events)
}
