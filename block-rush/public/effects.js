// Original, hand-pixelled sprites. One character per pixel, facing right.
const inks = {
  '#': '#101637', X: '#23204b', x: '#403f74', u: '#7385b4', U: '#bacfeb',
  W: '#fffdec', Y: '#fff68c', y: '#ffcd26', o: '#ff7a15', t: '#a83a17',
  r: '#9b123e', R: '#f02539', a: '#ff5948', A: '#ff9980',
  b: '#143783', B: '#2459d9', k: '#2796fb', c: '#3ddcff', C: '#b4faff',
  p: '#5a21a2', P: '#8b45ef', v: '#bd83ff', V: '#e4c0ff',
}
const sprites = {
  car: [
    '.............############',
    '...........##AWWWWWWaaaaa##',
    '########..#aR#######RRR#######',
    '#AAAaaa###aR#ccWWCb##RR#cWWcbb##',
    '#RRRrr##aRR#bcWWCbb##Rr#bCWWcbbb##',
    '.####x#aRR##bWWCbbb##Rr##bCWWccbbb###',
    '....##ARRR###########################a###',
    '..##aWWWWWWWWWWWWWaaaaaAAAAAAAWWWWWWWWWWa##',
    '.#aRRRRRRRRRRRRRRRRRRRRRRRRRRRaaRRRRRRRRYWa#',
    '#rRRRR#####RRRrrrRRRRRWWWWRRRRRRR#####RRRYYY#',
    '#YYRR##XXX##RRRRRRRRRWWWWRRRRRRR##XXX##RRaRR#',
    '#aaR##XuuuX##RRRRRRRWWWWRRRRRRR##XuuuX##RRRR#',
    '#rrr#XuWWUuX#rrrrrrWWWWrrrrrrrr#XuWWUuX#rrro#',
    '.#rr#XuU#xuX#rrrrrUUUUrrrrrrrrr#XuU#xuX#rrr#',
    '.####XuxxxuX####################XuxxxuX######',
    '.....#XuuuX#....................#XuuuX#',
    '......#XXX#......................#XXX#',
    '.......###........................###',
  ],
  jet: [
    '...........########',
    '..........#WCCWWkkB##',
    '..######...#CckkWkBBB##',
    '..#WCCkB#...#WckkWkBBBB##',
    '..#WkBBBb#...#WckkWkBBBBb########',
    '..#YyYkBBb#...#CckkWkBbb#CWWWWYYy##',
    '..#kkkYyBBb#####WckkWWW#CWWYyyYYYYo##',
    '.##kbBBBbCCWWWWWWWWWWW#CYyyyooyyooott###',
    '#uu#BWCCWkcccccccWCCW################WWW###',
    '#XX#BWWkkkBBBBBkkkWCCCCCCCCCCCCCCCCCCCCCCWW##',
    '#Yy#BBkkkkkkkkkkkkkkWWWWWWWWWWWWWWWWWWWWWWWWW#',
    '#YY#bBBBBBBB################UUUUUUUUUUUUUUUU##',
    '#xx#bBbBBBB#WWWWWCCCCcckkB#bbbbbbbbbbbb#####',
    '#uu#bbbbb##WCCkkkkkkkBBB##xxxxxxxxx####',
    '.##bbbb##WCckkkWWkkBBB##bbbbbb#####',
    '..#bB##WCckkkWWkkkBB##########',
    '.#b##WCckkkWWkkkBB##',
    '.###WCCkkWWkkkBB##',
    '..#WCckWWkkkBb##',
    '.#WCCWWkkkBb##',
    '#WCCckkkBb##',
    '##########',
  ],
  ninja: [
    '..................########',
    '................##vVVvvPPP##',
    '...............#vVvPPPpppppp#',
    '..............#vVPPPppppXXXXp#',
    '..#####.......#vPPPppXXXXXXXX#',
    '.#aAaRR##....#vPPPpXXXXX######',
    '#RRRrraRR##..#vPPpXXX###WYyoo#',
    '#rr##rrrRRR###vPpXX##WYy##y#o#',
    '#r#..##rraRRR#PppX#WWYyy##y#o#',
    '.#....##rrrRR###########yyyo#',
    '.....#aRR#####aRRRaaaaX#####',
    '....#RR##..#vP#raaaaRRRRRR##.....#####',
    '...#rr#..##vPPp#rrrrrrr###......#WYYy#',
    '..#rr#..#vPPpX###PpppX#...######VvPPp#',
    '..###..#ppp##u#X#PPpXX####vVVPP#vPppX#',
    '......#X###uU#XX#pXXXXXvVvPPppp#pppX#',
    '......#Yyo##XXX#yyyoo#PpppppXXX#XXX##',
    '......#yo#..###vvPPppp#XXX#########',
    '.......##....#PPppXXXX####',
    '............#PPpXXX#####',
    '..........##PppXX##',
    '........##v#XXX##',
    '.......#vPP####',
    '......#PPpX#',
    '.....#PppX#',
    '.....#Xxx#',
    '......###',
  ],
  star: [
    '............##',
    '...........#YY#',
    '...#.......#WY#.......#',
    '..#W#.....#WWYy#.....#W#',
    '...#......#WYyy#......#',
    '.........#WWYyyy#',
    '.........#WYYyyy#',
    '...######WYYyyyyy######',
    '###WWWWWYYYyyyyyyyyyyyy###',
    '#WYYYYYYyyyyyyyyyyyyyyyyy#',
    '.#YYyyyyyyyyYYyyyyyyyyyo#',
    '..#yyyyyyyyWWYYyyyyyyyo#',
    '...#yyyyyyWWWWYYyyyyyo#',
    '....#yyyyyyWWYYyyyyyo#',
    '.....#yyyyyyYYyyyyyo#',
    '......#yyyyyyyyyyyo#',
    '......#yyyyyyyyyyyo#',
    '.....#yyyyyyyyyyyyyo#',
    '.....#yyyyyyoooyyyyo#',
    '.....#yyyyo####ooyyo#',
    '....#yyyo##....##oyyo#',
    '....#yo##........##oo#',
    '....###............###',
  ],
}
const tiles = new Map()

function sprite(kind) {
  if (tiles.has(kind)) return tiles.get(kind)
  const rows = sprites[kind] || sprites.star
  const w = Math.max(...rows.map(row => row.length)), h = rows.length
  const tile = typeof document === 'undefined' ? new OffscreenCanvas(w, h) : document.createElement('canvas')
  tile.width = w
  tile.height = h
  const ctx = tile.getContext('2d')
  rows.forEach((row, y) => [...row].forEach((pixel, x) => {
    if (pixel !== '.') {
      ctx.fillStyle = inks[pixel]
      ctx.fillRect(x, y, 1, 1)
    }
  }))
  tiles.set(kind, tile)
  return tile
}

export function drawSprite(ctx, kind, x, y, w, h) {
  const tile = sprite(kind)
  const scale = Math.min(w / tile.width, h / tile.height)
  const dw = tile.width * scale, dh = tile.height * scale
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(tile, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh)
  ctx.restore()
}

const clamp = (v, low = 0, high = 1) => Math.max(low, Math.min(high, v))
const accents = ['', 'RaoYW', 'BkcCW', 'pPvVW', 'ooyYW']

function box(ctx, ink, x, y, width, height) {
  ctx.fillStyle = inks[ink]
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height))
}

function glint(ctx, x, y, r, color) {
  box(ctx, color, x - r, y - 1, r * 2, 2)
  box(ctx, color, x - 1, y - r, 2, r * 2)
  box(ctx, 'W', x - 2, y - 2, 4, 4)
}

// One pixel-staircase curl. Two overlapping arcs trace the tip of the kick.
function sweep(ctx, x, y, progress) {
  const a = Math.sin(progress * Math.PI)
  for (let layer = 0; layer < 2; layer++) {
    const r = 34 + layer * 8
    for (let j = -10; j <= 10; j++) {
      const b = 1 - Math.abs(j) / 10
      const edge = Math.round(x - r * (1 - Math.sqrt(1 - j * j / 100)))
      const w = Math.ceil(a * (layer ? 5 : 13) * b)
      if (w < 1) continue
      const top = y + r * j / 10
      box(ctx, layer ? 'v' : 'P', edge - w, top, w, 5)
      box(ctx, layer ? 'V' : 'W', edge - Math.ceil(w / 2), top, Math.ceil(w / 2), 5)
    }
  }
}

function rush(ctx, kind, t, mid, size) {
  if (t < 0 || t > 1) return
  const isCar = kind === 'car', isJet = kind === 'jet'
  const x = Math.round(t * 470 - 70)
  const y = Math.round(mid + (isCar ? 0 : (isJet ? 9 : 14) * Math.cos(Math.PI * t * 2)))
  const tile = sprite(kind)
  const w = tile.width * size, h = tile.height * size
  const back = x - w / 2, front = x + w / 2
  const palette = accents[isCar ? 1 : isJet ? 2 : 3]

  ctx.save()
  for (let i = 0; i < 9; i++) {
    const len = (30 + (i * 31) % 97) * Math.sin(t * Math.PI)
    const offset = Math.sin(98 * t + i * 17) * 11
    ctx.globalAlpha = 0.2 + i * 0.062
    box(ctx, palette[i % 4], x - w * 0.31 + offset, y + (i - 4) * h * 0.103, -len, 2 + i % 3)
  }
  ctx.globalAlpha = 1
  if (isCar || isJet) {
    const fireY = isJet ? y : y + h / 4
    const flame = isJet ? 'BkcCW' : 'RoYWW'
    for (let i = 0; i < 4; i++) {
      const len = (4 - i) * (12 + 6 * Math.sin(t * 91 + i * 3))
      box(ctx, flame[i], back + 4, fireY - 8 + i * 2, -len, 16 - i * 4)
      box(ctx, flame[i], back - len / 2 + (i % 2 ? 3 : 6), fireY + (i % 2 ? 9 : -11), -len / 2, 2)
    }
    if (isJet) {
      // Paired pulses overtake the fighter rather than travelling with it.
      for (let i = -1; i <= 1; i += 2) {
        for (let k = 0; k < 2; k++) {
          const dx = (t * 6 + k * 0.5) % 1 * 238
          const ox = front - 16 + dx, oy = y + i * (12 + dx * 0.04)
          box(ctx, 'B', ox, oy - 4, 28, 8)
          box(ctx, 'c', ox + 2, oy - 3, 26, 6)
          box(ctx, 'W', ox + 6, oy - 1, 22, 2)
          glint(ctx, ox + 24, oy, 6, 'C')
        }
      }
    } else {
      const ground = y + h / 2
      box(ctx, 'r', back - 34, ground, w + 41, 3)
      box(ctx, 'Y', back - 22, ground, w + 26, 1)
      glint(ctx, front - 2, y + 1, 9 + Math.sin(t * 54) * 3, 'Y')
    }
  } else {
    for (let j = 3; j > 0; j--) {
      ctx.globalAlpha = 0.42 - j * 0.1
      ctx.drawImage(tile, back - 16 * j, y - h / 2 + 5 * j, w, h)
    }
    ctx.globalAlpha = 1
    sweep(ctx, front + 14, y, t)
    glint(ctx, front + 4, y - 2, 10, 'V')
  }
  ctx.drawImage(tile, back, y - h / 2, w, h)
  ctx.restore()
}

function burst(ctx, y, t) {
  if (t < 0 || t > 1) return
  const radius = 94 * (1 - (1 - t) ** 2)
  ctx.save()
  ctx.translate(150, y)
  for (let i = 0; i < 16; i++) {
    ctx.rotate(Math.PI / 8)
    ctx.globalAlpha = 1 - t
    box(ctx, i % 2 ? 'Y' : 'o', radius, -3, radius * 0.48, 6)
    box(ctx, 'W', radius, -1, radius * 0.45, 2)
  }
  ctx.restore()
  const w = 64 * Math.sin(t * Math.PI)
  drawSprite(ctx, 'star', 150 - w / 2, y - w / 2, w, w)
}

function shards(rows, combo) {
  const bits = []
  const palette = accents[rows.length]
  for (const row of rows) {
    for (let i = 0; i < 21 + Math.min(combo, 6); i++) {
      const x = Math.random() * 300
      bits.push({
        x, y: row * 30 + 5 + Math.random() * 20,
        vx: Math.random() * 104 - 52,
        vy: -Math.random() * 104 - 24,
        ink: palette[i % 4],
        size: 3 + Math.floor(Math.random() * 6),
        flash: i % 4 === 0,
        delay: x + Math.random() * 70,
        ttl: 300 + Math.random() * 220,
      })
    }
  }
  return bits
}

function renderClear(ctx, event, age) {
  const { rows, mid, particles } = event
  const n = rows.length
  const palette = accents[n]
  ctx.save()
  for (const row of rows) {
    const y = row * 30 + 15
    // Brief initial signal on every cleared row, including separated ones.
    const power = clamp(1 - age / 250)
    if (power > 0) {
      ctx.globalAlpha = 0.85 * power
      box(ctx, palette[1], 0, y - 15, 300, 30)
      box(ctx, 'W', 0, y - 13 * power, 300, 26 * power)
    }
    for (let j = 0; j < 10; j++) {
      const p = clamp(1 - (age - 54 - j * 37) / 275)
      if (p > 0 && p < 1) {
        ctx.globalAlpha = p * 0.72
        box(ctx, palette[0], j * 30, y - 12, 30, 24)
        box(ctx, palette[2], j * 30, y - 4, 30, 8)
        box(ctx, palette[4], j * 30, y - 1, 30, 2)
      }
    }
  }
  ctx.globalAlpha = 1
  for (const bit of particles) {
    const p = (age - bit.delay) / bit.ttl
    if (p < 0 || p > 1) continue
    const x = bit.x + bit.vx * p
    const y = bit.y + (bit.vy + 99 * p) * p
    const size = bit.size * (1 - p * p)
    ctx.globalAlpha = clamp((1 - p) * 2)
    if (bit.flash) glint(ctx, x, y, size, bit.ink)
    else {
      box(ctx, bit.ink, x, y, size, size)
      box(ctx, 'W', x, y, size * 0.6, size * 0.4)
    }
  }
  ctx.restore()
  if (n === 4) {
    const center = clamp(mid, 74, 532)
    burst(ctx, center, age / 350)
    rush(ctx, 'jet', age / 570, center - 42, 2)
    rush(ctx, 'ninja', (age - 116) / 590, center + 10, 2)
    rush(ctx, 'car', (age - 237) / 590, center + 46, 2)
  } else if (n === 3) rush(ctx, 'ninja', age / 685, clamp(mid, 44, 567), 2.5)
  else if (n === 2) rush(ctx, 'jet', age / 635, clamp(mid, 36, 566), 2.5)
  else rush(ctx, 'car', age / 580, clamp(mid, 24, 575), 2.5)
}

export class Effects {
  constructor() {
    this.live = []
  }

  reset() {
    this.live.length = 0
  }

  clear(rows, combo = 1, audible = true) {
    if (!rows?.length) return
    const lines = rows.slice(0, 4)
    const mid = (Math.min(...lines) + Math.max(...lines) + 1) * 15
    this.live.push({ rows: lines, mid, particles: shards(lines, combo), start: performance.now() })
    if (this.live.length > 3) this.live.shift()
    if (audible) sound.clear(lines.length, combo)
  }

  draw(ctx, now = performance.now()) {
    if (!this.live.length) return
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, 0, 300, 600)
    ctx.clip()
    ctx.imageSmoothingEnabled = false
    for (let i = 0; i < this.live.length;) {
      const age = now - this.live[i].start
      if (age >= 900) this.live.splice(i, 1)
      else {
        if (age >= 0) renderClear(ctx, this.live[i], age)
        i++
      }
    }
    ctx.restore()
  }
}

// Two independent buses let the player silence the score or the cues alone.
const hz = midi => 440 * 2 ** ((midi - 69) / 12)
const chords = [
  [35, 54, 57, 62], [31, 55, 59, 62], [38, 54, 57, 62], [33, 52, 57, 61],
  [35, 54, 57, 62], [31, 55, 59, 62], [40, 55, 59, 64], [33, 52, 57, 61],
]
// Sixteenth notes at 140 BPM. A zero means to leave space for the echo.
const lead = [
  [78, 0, 0, 78, 76, 0, 74, 0, 69, 0, 71, 0, 73, 0, 74, 0],
  [71, 0, 69, 0, 67, 0, 0, 74, 0, 0, 71, 0, 69, 0, 71, 0],
  [69, 0, 74, 0, 78, 0, 0, 81, 0, 0, 78, 0, 76, 0, 74, 0],
  [73, 0, 74, 0, 76, 0, 0, 73, 0, 0, 71, 0, 69, 0, 0, 0],
  [78, 0, 0, 78, 76, 0, 74, 0, 69, 0, 71, 0, 74, 0, 78, 0],
  [79, 0, 76, 0, 74, 0, 0, 76, 0, 0, 71, 0, 67, 71, 74, 0],
  [76, 0, 78, 0, 79, 0, 0, 83, 0, 0, 79, 0, 78, 0, 76, 0],
  [73, 0, 0, 69, 0, 0, 73, 0, 74, 0, 76, 0, 0, 0, 0, 0],
]
const beat = 60 / 140 / 4
const chimes = {
  hold:  [67, 74],
  go:    [71, 74, 78, 83],
  ko:    [79, 76, 84, 91],
  win:   [74, 78, 81, 86, 0, 81, 86, 90],
  lose:  [71, 69, 66, 62, 0, 59],
}

class Sound {
  constructor() {
    this._enabled = true
    this._music = false
    this.tick = this.tick.bind(this)
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => this.sync())
    }
  }

  get enabled() { return this._enabled }
  set enabled(value) {
    this._enabled = !!value
    this.sync()
  }
  get music() { return this._music }
  set music(value) {
    this._music = !!value
    this.sync()
  }

  unlock() {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext
    if (!Audio) return
    if (!this.ctx) {
      try {
        this.ctx = new Audio()
      } catch {
        return
      }
      const c = this.ctx
      this.sfx = c.createGain()
      this.bgm = c.createGain()
      this.sfx.connect(c.destination)
      this.bgm.connect(c.destination)
      this.noise = c.createBuffer(1, Math.floor(c.sampleRate / 4), c.sampleRate)
      const buffer = this.noise.getChannelData(0)
      for (let i = 0; i < buffer.length; i++) buffer[i] = Math.random() * 2 - 1
      this.step = 0
      this.sync()
    }
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {})
  }

  sync() {
    if (!this.ctx) return
    const visible = !globalThis.document?.hidden
    const now = this.ctx.currentTime
    this.sfx.gain.setTargetAtTime(visible && this.enabled ? 1 : 0, now, 0.008)
    this.bgm.gain.setTargetAtTime(visible && this.music ? 1 : 0, now, 0.018)
    if (this.music && visible) {
      if (this.timer === undefined) {
        this.next = now + 0.05
        this.tick()
        this.timer = setInterval(this.tick, 65)
      }
    } else {
      clearInterval(this.timer)
      this.timer = undefined
    }
  }

  voice(bus, at, shape, freq, length, volume, to = freq) {
    const c = this.ctx
    const gain = c.createGain()
    let source
    if (shape === 'noise') {
      source = c.createBufferSource()
      source.buffer = this.noise
    } else {
      source = c.createOscillator()
      source.type = shape
      source.frequency.setValueAtTime(freq, at)
      if (to !== freq) source.frequency.exponentialRampToValueAtTime(to, at + length)
    }
    source.connect(gain)
    gain.connect(bus)
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(volume, at + 0.005)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
    source.start(at)
    source.stop(at + length + 0.005)
  }

  tick() {
    // Schedule against audio time so an occasional slow game frame cannot bend the tempo.
    const now = this.ctx.currentTime
    this.next = Math.max(this.next, now)
    while (this.next < now + 0.17) {
      const t = this.next, bar = this.step >> 4, s = this.step % 16
      const [bass, low, mid, high] = chords[bar]
      const note = lead[bar][s]
      if (note) {
        this.voice(this.bgm, t, 'square', hz(note), 0.31, 0.023)
        this.voice(this.bgm, t + beat * 3, 'triangle', hz(note), 0.32, 0.016)
      }
      if (s % 4 === 2) {
        const arp = [low, mid, high, mid][s >> 2]
        this.voice(this.bgm, t, 'triangle', hz(arp + 12), 0.32, 0.043)
        this.voice(this.bgm, t, 'noise', 0, 0.049, 0.018)
      }
      if (s % 8 === 0) this.voice(this.bgm, t, 'sine', 147, 0.23, 0.13, 42)
      if (s % 8 === 4) this.voice(this.bgm, t, 'noise', 0, 0.15, 0.04)
      if ([0, 3, 6, 8, 11, 14].includes(s)) {
        const pitch = s === 6 || s === 14 ? bass + 12 : bass
        this.voice(this.bgm, t, 'triangle', hz(pitch), 0.42, 0.115)
      }
      this.step = (this.step + 1) % 128
      this.next += beat
    }
  }

  play(name) {
    if (!this.ctx || !this.enabled || globalThis.document?.hidden) return
    const t = this.ctx.currentTime
    if (name === 'move') {
      if (t - this.lastMove < 0.048) return
      this.lastMove = t
      this.voice(this.sfx, t, 'triangle', 294, 0.049, 0.08, 196)
    } else if (name === 'click') this.voice(this.sfx, t, 'square', 740, 0.085, 0.055, 987)
    else if (name === 'rotate') this.voice(this.sfx, t, 'triangle', 494, 0.095, 0.13, 880)
    else if (name === 'tick') this.voice(this.sfx, t, 'square', 494, 0.2, 0.068)
    else if (name === 'drop') {
      this.voice(this.sfx, t, 'triangle', 196, 0.16, 0.23, 42)
      this.voice(this.sfx, t, 'noise', 0, 0.078, 0.067)
    } else if (name === 'danger') {
      if (t - this.lastAlert < 0.55) return
      this.lastAlert = t
      for (const d of [0, 0.14]) this.voice(this.sfx, t + d, 'square', 370, 0.17, 0.048, 311)
    } else if (Object.hasOwn(chimes, name)) {
      const long = name === 'win' || name === 'lose'
      const notes = chimes[name]
      notes.forEach((note, i) => {
        if (!note) return
        const at = t + i * (long ? 0.126 : 0.06)
        const duration = i === notes.length - 1 ? 0.55 : 0.22
        this.voice(this.sfx, at, 'square', hz(note), duration, 0.06)
        this.voice(this.sfx, at, 'triangle', hz(note - 12), duration, 0.11)
      })
    }
  }

  clear(n, combo) {
    if (!this.ctx || !this.enabled || globalThis.document?.hidden) return
    const t = this.ctx.currentTime
    if (n === 1 || n === 4) {
      this.voice(this.sfx, t, 'sawtooth', 85, 0.45, 0.074, 380)
      this.voice(this.sfx, t + 0.16, 'triangle', 155, 0.43, 0.12, 79)
    }
    if (n === 2 || n === 4) {
      for (let i = 0; i < 4; i++) {
        this.voice(this.sfx, t + 0.09 * i, 'triangle', 1540, 0.145, 0.12, 240)
      }
    }
    if (n >= 3) {
      this.voice(this.sfx, t + 0.12, 'noise', 0, 0.24, 0.096)
      this.voice(this.sfx, t + 0.19, 'sine', 255, 0.4, 0.24, 44)
    }
    const rise = clamp(combo - 1, 0, 5)
    const notes = [74, 78, 81, 86, 90, 93, 98]
    for (let i = 0; i < n + 3; i++) {
      this.voice(this.sfx, t + i * 0.056, 'square', hz(notes[i] + rise), 0.26, 0.043)
    }
  }
}

export const sound = new Sound()
