// A short upward chirp with a rapidly damped tail models the resonant air
// pocket in a splash. Many overlapping grains become the fizz of broken water.
function foamBuffer(ctx, duration, count, splash = false) {
  const rate = 24000
  const samples = ctx.createBuffer(2, duration * rate, rate)
  const rand = Math.random
  const grains = Array.from({length: 96}, (_, i) => {
    const size = (i + rand()) / 96
    const hz = (splash ? 135 : 310) * 13 ** size
    const decay = 0.004 + 4 / hz
    const grain = new Float32Array(6 * decay * rate)
    for (let j = 0; j < grain.length; j++) {
      const dt = j / rate
      const u = dt / decay
      const phase = 2 * Math.PI * hz * dt * (1 + 0.026 * u)
      grain[j] = (1 - 0.64 * size) * Math.exp(-u) * Math.min(1, u * 9) *
        (Math.sin(phase) + (rand() - 0.5) * 0.55)
    }
    return grain
  })
  const left = samples.getChannelData(0)
  const right = samples.getChannelData(1)
  for (let i = 0; i < count; i++) {
    const grain = grains[Math.floor(rand() * grains.length)]
    const t = duration * (splash ? rand() ** 2 : rand())
    const amp = (0.2 + rand() ** 2) * (splash ? Math.exp(-t * 2) : 1)
    const pan = rand()
    let index = Math.floor(rate * t)
    for (let j = 0; j < grain.length; j++) {
      if (index === left.length) {
        if (splash) break
        index = 0
      }
      left[index] += grain[j] * amp * (1 - pan)
      right[index++] += grain[j] * amp * pan
    }
  }
  return samples
}

export function createSeaAudio() {
  let ctx, master, wet, air, surf, splash, froth
  let enabled = false, paused = false, submerged = false
  let lastCrossing = -Infinity, suspendTimer
  const smooth = (param, target, response) =>
    param.setTargetAtTime(target, ctx.currentTime, response)

  function init() {
    ctx = new AudioContext()
    const bus = output => {
      const node = ctx.createGain()
      node.gain.value = 0
      node.connect(output)
      return node
    }
    const limiter = ctx.createDynamicsCompressor()
    limiter.threshold.value = -10
    limiter.knee.value = 5
    limiter.ratio.value = 8
    limiter.connect(ctx.destination)
    master = bus(limiter)
    air = bus(master)
    wet = bus(master)
    const noise = ctx.createBuffer(1, 9 * 24000, 24000)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = 2 * Math.random() - 1

    function loop(buffer, output, speed) {
      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.loop = true
      source.playbackRate.value = speed
      source.connect(output)
      source.start(0, Math.random() * buffer.duration)
    }
    // Independent swells reach the left and right sides at different times.
    function layer(output, pan, speed, low, high) {
      const position = ctx.createStereoPanner()
      position.pan.value = pan
      position.connect(output)
      const volume = bus(position)
      const cut = ctx.createBiquadFilter()
      cut.type = 'highpass'
      cut.frequency.value = low
      const tone = ctx.createBiquadFilter()
      tone.type = 'lowpass'
      tone.frequency.value = high
      tone.Q.value = -2
      cut.connect(tone).connect(volume)
      loop(noise, cut, speed)
      return { gain: volume.gain, cutoff: tone.frequency }
    }
    surf = [-1, 1].map(side => ({
      roll: layer(air, side * 0.55, 0.88 + side * 0.06, 65, 440),
      hiss: layer(air, side * 0.83, 1.04 + side * 0.05, 480, 2900),
      deep: layer(wet, side * 0.42, 0.61 + side * 0.04, 34, 210)
    }))
    froth = bus(master)
    loop(foamBuffer(ctx, 13, 6400), froth, 1)
    splash = foamBuffer(ctx, 1.8, 1320, true)
  }

  // The short fade also keeps the output quiet during suspend/resume.
  function gate() {
    clearTimeout(suspendTimer)
    const active = enabled && !paused
    smooth(master.gain, active ? 0.455 : 0, active ? 0.21 : 0.04)
    if (!active) suspendTimer = setTimeout(() => ctx.suspend(), 320)
    if (active && ctx.state !== 'running') return ctx.resume()
  }

  async function setEnabled(value) {
    enabled = value
    if (enabled && !ctx) init()
    if (!ctx) return
    // Unlock from the click handler even if the animation is paused.
    if (enabled && paused) await ctx.resume()
    await gate()
  }

  function update(time, depth, isPaused, swell = 1) {
    const diving = depth > 0.035 || (submerged && depth >= -0.035)
    const crossed = diving !== submerged
    submerged = diving
    if (paused !== isPaused) {
      paused = isPaused
      if (ctx && enabled) gate()
    }
    if (!enabled || paused) return
    const now = ctx.currentTime
    if (crossed && now - lastCrossing > 0.66) {
      lastCrossing = now
      const burst = ctx.createBufferSource()
      burst.buffer = splash
      burst.playbackRate.value = (diving ? 0.81 : 1.17) + Math.random() * 0.12
      const level = ctx.createGain()
      level.gain.value = diving ? 0.093 : 0.059
      burst.connect(level).connect(master)
      burst.start()
    }

    const water = Math.min(1, Math.max(0, 0.5 + depth * 5))
    const power = 0.48 + 0.52 * swell
    smooth(air.gain, Math.sqrt(1 - water) * power, 0.055)
    smooth(wet.gain, Math.sqrt(water) * (1 - 0.04 * Math.max(0, depth)), 0.1)
    smooth(froth.gain, 0.032 * power * Math.exp(-Math.abs(depth) * 0.95), 0.12)
    surf.forEach(({ roll, hiss, deep }, i) => {
      const t = time + i * 0.81
      const pulse = 0.5 + 0.32 * Math.sin(1.52 * t + Math.sin(0.61 * t)) +
        0.18 * Math.sin(2.7 * t + i * 1.24)
      const foam = pulse ** 3 * (0.84 + 0.16 * Math.sin(7.3 * t))
      smooth(roll.gain, 0.31 + 0.24 * pulse, 0.25)
      smooth(roll.cutoff, 275 + 390 * pulse, 0.4)
      smooth(hiss.gain, 0.021 + 0.13 * foam, 0.17)
      smooth(hiss.cutoff, 2100 + 4200 * foam, 0.1)
      smooth(deep.gain, 0.58 + 0.14 * pulse, 0.4)
      smooth(deep.cutoff, 160 + 140 * pulse - 10 * depth, 0.28)
    })
  }
  return { setEnabled, update }
}
