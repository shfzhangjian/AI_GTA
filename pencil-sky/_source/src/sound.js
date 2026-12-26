// Short procedural cockpit cues, turbulent jet exhaust and wind noise.
let ctx,
  bus,
  noise,
  engine,
  wind,
  whine,
  whineGain,
  lastAlert = 0
function filter(src, freq, kind, level) {
  const f = ctx.createBiquadFilter(),
    g = ctx.createGain()
  f.type = kind
  f.frequency.value = freq
  f.Q.value = 0.82
  g.gain.value = level
  src.connect(f).connect(g).connect(bus)
  return { f, g }
}
function source() {
  const src = ctx.createBufferSource()
  src.buffer = noise
  return src
}
function boot() {
  if (ctx) return
  if (!window.AudioContext) return
  ctx = new AudioContext()
  bus = ctx.createGain()
  bus.gain.value = 0
  bus.connect(ctx.destination)
  noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
  const array = noise.getChannelData(0)
  for (let i = 0; i < array.length; i++) array[i] = Math.random() * 2 - 1
  for (let i = 0; i < 2; i++) {
    const s = source()
    s.loop = true
    if (i) wind = filter(s, 1720, 'bandpass', 0.03)
    else engine = filter(s, 180, 'lowpass', 0.1)
    s.start(0, i * 0.8)
  }
  whine = ctx.createOscillator()
  whine.frequency.value = 310
  whineGain = ctx.createGain()
  whineGain.gain.value = 0
  whine.connect(whineGain).connect(bus)
  whine.start()
}
function cue(hz, end, duration, volume, kind = 'sine') {
  const src = ctx.createOscillator(),
    g = ctx.createGain(),
    t = ctx.currentTime
  src.type = kind
  src.frequency.value = hz
  src.frequency.exponentialRampToValueAtTime(end, t + duration)
  g.gain.value = 0.00001
  g.gain.exponentialRampToValueAtTime(volume, t + 0.007)
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  src.connect(g).connect(bus)
  src.start()
  src.stop(t + duration)
}
function rush(freq, end, duration, level) {
  const src = source(),
    { g, f } = filter(src, freq, 'lowpass', level),
    t = ctx.currentTime
  f.frequency.exponentialRampToValueAtTime(end, t + duration)
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration)
  src.start(0, Math.random())
  src.stop(t + duration)
}
export function sound(type, volume) {
  if (type !== 'start') return
  boot()
  if (!ctx) return
  ctx.resume()
  bus.gain.value = volume / 100
  lastAlert = 0
  cue(307, 640, 0.18, 0.087)
}
export function tickSound(sim, volume, events = []) {
  if (!ctx) return
  const now = ctx.currentTime
  bus.gain.setTargetAtTime(volume / 100, now, 0.04)
  if (!sim || !volume) return
  const p = sim.player
  engine.f.frequency.setTargetAtTime(138 + 174 * p.throttle, now, 0.14)
  engine.g.gain.setTargetAtTime(0.63 + 0.94 * p.throttle + (p.ab ? 0.85 : 0), now, 0.1)
  wind.g.gain.setTargetAtTime(0.017 + p.speed * 0.00046 + (p.ab ? 0.092 : 0), now, 0.13)
  whine.frequency.setTargetAtTime(245 + 692 * p.throttle + p.speed * 0.27, now, 0.17)
  whineGain.gain.setTargetAtTime(0.009 + 0.008 * p.throttle, now, 0.14)
  if ((sim.incoming || p.stall) && now > lastAlert) {
    cue(sim.incoming ? 1130 : 520, sim.incoming ? 1130 : 390, 0.18, 0.124, 'triangle')
    lastAlert = now + (sim.incoming ? 0.32 : 0.66)
  }
  for (const e of events) {
    const v = 1 / (1 + p.pos.distanceTo(e.pos) / 900)
    if (e.type === 'gun') {
      rush(1105, 80, 0.14, 0.89 * v)
      cue(129, 48, 0.14, 0.21 * v)
    }
    if (e.type === 'launch') rush(3800, 160, 0.97, 1.15 * v)
    if (e.type === 'lock') cue(1380, 1380, 0.28, 0.16)
    if (e.type === 'ring') cue(580, 1290, 0.23, 0.155)
    if (e.type === 'pop') {
      cue(340, 71, 0.22, 0.29)
      rush(1990, 367, 0.11, 0.44)
    }
    if (e.type === 'flare') rush(5180, 490, 0.53, 0.38 * v)
    if (e.type === 'explosion' || e.type === 'hurt' || e.type === 'hit') {
      rush(1790, 60, 1.64, 1.55 * v)
      cue(101, 39, 0.77, 0.29 * v)
    }
    if (e.type === 'touchdown') rush(740, 122, 0.96, 1.14)
  }
}
