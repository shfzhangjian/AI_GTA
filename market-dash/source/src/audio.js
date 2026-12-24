// One playback graph for the whole split-screen game. Rendered MP3s are
// decoded once. No requests are required in the standalone HTML build.
const muteKey = 'marketDash-muted'
const assets = new Map()
let ctx, master, mix, bed, music, requested, game, paused = false, silent = false
let theme = 'christmas'
try { silent = localStorage.getItem(muteKey) === '1' } catch {}

function buffer(name) {
  if (!assets.has(name)) {
    const url = globalThis.MARKET_AUDIO?.[name] || '/audio/' + name + '.mp3'
    const task = fetch(url).then(r => {
      if (!r.ok) throw Error('Unavailable audio')
      return r.arrayBuffer()
    }).then(data => ctx.decodeAudioData(data)).catch(() => null)
    assets.set(name, task)
  }
  return assets.get(name)
}

function fade(node, value, time = .06) {
  node.gain.setTargetAtTime(value, ctx.currentTime, time)
}

function source(data, volume, {loop = false, pan = 0, rate = 1, dest = mix} = {}) {
  const sound = ctx.createBufferSource()
  const level = ctx.createGain()
  sound.buffer = data
  sound.loop = loop
  sound.playbackRate.value = rate
  level.gain.value = volume
  sound.connect(level)
  if (pan && ctx.createStereoPanner) {
    const stereo = ctx.createStereoPanner()
    stereo.pan.value = pan
    level.connect(stereo).connect(dest)
  } else level.connect(dest)
  return {sound, level}
}

function release(track, time = .03) {
  if (!track) return
  fade(track.level, 0, time)
  track.sound.stop(ctx.currentTime + 5 * time)
}

export function changeTheme(name) {
  theme = ['spring','daily','christmas'].includes(name) ? name : 'christmas'
  if (!ctx || requested === theme) return
  const request = requested = theme
  buffer(request).then(data => {
    if (requested !== request || music?.name === request) return
    release(music, .14)
    music = null
    if (!data) return
    music = {...source(data, 0, {loop:true, dest:bed}), name:request}
    music.sound.start()
    fade(music.level, game ? .28 : .45, .2)
  }).catch(() => {})
}

export function unlock(name = theme) {
  try {
    if (!ctx) {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext
      if (!Audio) return
      ctx = new Audio()
      master = ctx.createGain()
      master.gain.value = silent ? 0 : 1
      mix = ctx.createDynamicsCompressor()
      mix.threshold.value = -6
      mix.knee.value = 5
      mix.ratio.value = 6
      bed = ctx.createGain()
      bed.connect(mix).connect(master).connect(ctx.destination)
      // Warm the short cues while the player chooses a cart.
      for (const cue of ['ding','scan','pick','fall','welcome','sale','thanks','careful']) buffer(cue)
      if (game) enter(game)
    }
    if (!paused && ctx.state !== 'running') ctx.resume().catch(() => {})
    changeTheme(name)
  } catch {
    // Game controls also work in browsers without Web Audio.
  }
}

export function muted() { return silent }

export function toggleMute() {
  silent = !silent
  try { localStorage.setItem(muteKey, silent ? '1' : '0') } catch {}
  if (!silent && !ctx) unlock()
  if (master) fade(master, silent ? 0 : 1, .014)
  return silent
}

export function pauseSound(value) {
  paused = !!value
  if (ctx) (paused ? ctx.suspend() : ctx.resume()).catch(() => {})
}

// Every cue belongs to a particular round, including asynchronous loads
// and future starts. Leaving a round also cancels its pending checkout cues.
function cue(round, name, volume, options = {}) {
  if (!ctx || (silent && !options.loop)) return
  const due = ctx.currentTime + (options.delay || 0)
  buffer(name).then(data => {
    if (!data || game !== round || (silent && !options.loop)) return
    let start = Math.max(ctx.currentTime, due)
    if (options.voice) {
      // The PA and nearby staff share one voice channel. Use context time
      // so thank-you lines can finish even after the shopping timer stops.
      start = Math.max(start, round.nextVoice)
      if (name === 'sale' && (round.paid || start + data.duration > round.saleEnd)) return
      if (name === 'careful' && start > due + 1.25) return
      round.nextVoice = start + data.duration + .22
      bed.gain.setTargetAtTime(.42, Math.max(ctx.currentTime, start - .08), .035)
      bed.gain.setTargetAtTime(1, start + data.duration, .18)
    }
    const track = source(data, volume, options)
    round.active.add(track)
    track.sound.onended = () => round.active.delete(track)
    track.sound.start(start, options.offset || 0)
    options.ready?.(track)
  }).catch(() => {})
}

function enter(round) {
  if (music) fade(music.level, .28, .18)
  cue(round, 'market', 0, {loop:true, dest:bed, ready:track => {
    round.ambience = track
    fade(track.level, .20, .19)
  }})
  cue(round, 'welcome', .64, {voice:true, delay:.23})
}

export function playMarket() {
  if (game) stopMarket()
  if (paused) pauseSound(false)
  game = {active:new Set(), riders:[], nextVoice:0, nextWarning:0, nextThanks:0}
  if (ctx) enter(game)
}

export function stopMarket() {
  if (paused) pauseSound(false)
  if (!game) return
  for (const track of game.active) release(track)
  game = null
  if (bed) {
    bed.gain.cancelScheduledValues(ctx.currentTime)
    fade(bed, 1)
  }
  if (music) fade(music.level, .45, .19)
}

function playerPan(count, n) {
  if (count === 1 || (count === 3 && n === 2)) return 0
  if (count === 2 && globalThis.innerWidth / globalThis.innerHeight < 1.32) return 0
  return n % 2 ? .44 : -.44
}

function movement(round, p, count, dt) {
  const pan = playerPan(count, p.n)
  let rider = round.riders[p.n]
  if (!rider) {
    rider = round.riders[p.n] = {floor:0, speed:0}
    cue(round, 'roll', 0, {dest:bed, loop:true, pan, offset:.72*p.n, ready:t => {rider.track = t}})
  }
  if (p.floor !== rider.floor) {
    rider.floor = p.floor
    cue(round, 'ding', .25, {pan})
  }
  if (!rider.track) return
  const goal = p.finish || p.choice != null ? 0 : Math.min(1, p.speed / 4.6)
  rider.speed += (goal - rider.speed) * (1 - Math.exp(-18*dt))
  if (rider.speed < .001) rider.speed = 0
  if (rider.last === rider.speed) return
  rider.last = rider.speed
  const rate = p.cart === 'max' ? .65 : p.cart === 'swift' ? .87 : .77
  rider.track.sound.playbackRate.setTargetAtTime(rate + .5*rider.speed, ctx.currentTime, .045)
  fade(rider.track.level, .134*Math.sqrt(rider.speed/count), .035)
}

export function tickSound(run, dt) {
  const round = game
  if (!round || !ctx || paused) return
  const count = run.players.length
  for (const p of run.players) movement(round, p, count, dt)
  if (!round.saleChecked && run.time > 2.4 && !run.done) {
    round.saleChecked = true
    const ends = run.levels.flat().reduce((last,o) => o.s?.sale > 0 ? Math.max(last,o.s.seconds) : last, 0)
    round.saleEnd = ctx.currentTime + ends - run.time
    if (ends > run.time) cue(round, 'sale', .60, {voice:true})
  }
  for (const {type, p, item} of run.events) {
    const pan = playerPan(count, p.n)
    if (type === 'take') {
      const soft = ['chips','bread','biscuit','donut'].includes(item?.id)
      const rate = p.cart === 'max' ? 1.03 : p.cart === 'swift' ? 1.26 : 1.16
      cue(round, 'pick', soft ? .26 : .32, {rate, pan})
    } else if (type === 'fall') {
      cue(round, 'fall', .35, {delay:.555, pan, rate:item?.id === 'melon' ? .83 : 1})
      if (run.time >= round.nextWarning) {
        round.nextWarning = run.time + 6
        cue(round, 'careful', .62, {delay:.19, pan, voice:true})
      }
    } else if (type === 'pay') {
      // Match the first and last items crossing the register's scanner.
      round.paid = true
      cue(round, 'scan', .22, {delay:.72, pan})
      if (p.bag.length > 1) cue(round, 'scan', .19, {delay:.72+.68*(1-1/p.bag.length), pan})
      if (run.time >= round.nextThanks) {
        round.nextThanks = run.time + 2.4
        cue(round, 'thanks', .63, {delay:1.33, pan, voice:true})
      }
      if (run.done && round.ambience) fade(round.ambience.level, .105, .4)
    }
  }
}
