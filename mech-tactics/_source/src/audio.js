// Small stereo samples are synthesized on first use and reused on later turns.
const RATE = 32000
const duration = {
  hover: .06, button: .12, select: .2, move: .6, transform: 1.65,
  attack: .45, hit: .3, destroy: .95, turn: .35, win: .82, lose: .82
}
const variants = new Set(['move', 'transform', 'attack'])
// Motor pitch and travel time of each of four mechanical assemblies.
const rigs = {
  bastion: { pitch: .86, travel: [.44, .34, .37, .24] },
  falcon: { pitch: 1.42, travel: [.26, .46, .39, .28] },
  lancer: { pitch: 1.1, travel: [.35, .24, .29, .51] },
  viper: { pitch: 1.58, travel: [.2, .21, .55, .43] },
  atlas: { pitch: .69, travel: [.5, .4, .31, .18] },
  mantis: { pitch: 1.24, travel: [.39, .19, .58, .23] }
}

function synth(ctx, name, type, form) {
  const length = Math.ceil((duration[name] + .065) * RATE)
  const sample = ctx.createBuffer(2, length, RATE)
  const left = sample.getChannelData(0), right = sample.getChannelData(1)
  const falcon = type === 'falcon', lancer = type === 'lancer'
  const viper = type === 'viper', atlas = type === 'atlas', mantis = type === 'mantis'
  const { pitch, travel } = rigs[type] || rigs.bastion

  // A swept oscillator or a moving band of noise between two one-pole filters.
  function voice(noise, time, seconds, start, end, gain, rise, pan) {
    const offset = Math.floor(time * RATE)
    const n = Math.min(length - offset, Math.ceil(seconds * RATE))
    const step = (end / start) ** (1 / n)
    const attack = Math.ceil(rise * RATE)
    const decay = .003 ** (1 / Math.max(1, n - attack))
    let freq = start * 2 * Math.PI / RATE
    let phase = 0, fast = 0, slow = 0
    for (let i = 0; i < n; i++) {
      let v
      if (noise) {
        const k = Math.min(.94, freq)
        fast += k * (Math.random() * 2 - 1 - fast)
        slow += .24 * k * (fast - slow)
        v = (fast - slow) / Math.sqrt(k)
      } else {
        phase += freq
        v = Math.sin(phase)
      }
      freq *= step
      v *= gain * Math.min(1, i / attack)
      if (i >= attack) gain *= decay
      left[offset + i] += v * (1 - pan)
      right[offset + i] += v * (1 + pan)
    }
  }
  const tone = (t, len, from, to, vol, rise = .002, pan = 0) =>
    voice(false, t, len, from, to, vol, rise, pan)
  const hiss = (t, len, from, to, vol, rise = .002, pan = 0) =>
    voice(true, t, len, from, to, vol, rise, pan)

  function clack(t, p, level, pan = 0) {
    hiss(t, .054, 4700, 760, .13 * level, .001, pan)
    tone(t, .047, 1720 * p, 1380 * p, .056 * level, .001, pan)
    tone(t + .006, .091, 524 * p, 480 * p, .066 * level, .001, pan)
    tone(t + .009, .115, 169 * p, 70 * p, .105 * level)
  }
  function blast(t, len, p, level) {
    hiss(t, .086, 4750, 680, .22 * level, .001)
    hiss(t + .006, len, 840 * p, 70, .21 * level, .009)
    tone(t, len * .45, 178 * p, 48 * p, .21 * level)
    tone(t + .025, len * .89, 86 * p, 38 * p, .15 * level, .008)
  }

  switch (name) {
    case 'hover':
      tone(0, .045, 1420, 1200, .036)
      break
    case 'button':
      clack(0, 1.4, .36)
      break
    case 'select':
      clack(0, 1.02, .52)
      tone(.028, .146, 620, 1060, .065, .009)
      break
    case 'move':
      if (!form) {
        const steps = atlas ? 2 : viper ? 4 : 3
        for (let i = 0; i < steps; i++) {
          const t = .018 + i * (.564 / steps)
          const pan = i % 2 ? .24 : -.24
          hiss(t, .156, 1250, 550, .065, .035, pan)
          clack(t + .04, pitch, atlas ? .83 : viper ? .43 : .54, pan)
          tone(t + .04, atlas ? .26 : .16, 101 * pitch, 44, atlas ? .208 : .145)
          if (atlas) hiss(t + .05, .205, 340, 80, .134)
          if (mantis) tone(t + .025, .126, 225, 680, .05, .033, -pan)
        }
      } else if (viper) {
        for (const [t, len] of [[0, .27], [.21, .37]]) {
          tone(t, len, 95, 310, .107, len * .52)
          tone(t, len, 289, 945, .047, len * .53)
          hiss(t, len, 470, 2450, .115, len * .47)
        }
      } else if (atlas) {
        hiss(0, .532, 460, 85, .202, .066)
        for (let i = 0; i < 10; i++) tone(.047 * i, .103, 103, 43, .109)
        blast(.392, .21, .8, .49)
      } else if (mantis) {
        for (let i = 0; i < 4; i++) {
          const pan = i % 2 ? .34 : -.34
          for (let j = 0; j < 3; j++)
            clack(i * .137 + j * .026, 1.11 + j * .18, .43 - j * .08, pan)
        }
      } else if (falcon) {
        hiss(0, .58, 420, 3700, .19, .178)
        tone(.006, .54, 275, 96, .077, .135)
      } else {
        hiss(0, .58, 190, 520, .14, .126)
        for (let i = 0; i < (lancer ? 4 : 8); i++)
          clack(i * (lancer ? .125 : .063), pitch, lancer ? .52 : .35, i % 2 ? .24 : -.24)
      }
      break
    case 'transform': {
      // Form is the destination. Reverse the order and motor sweeps on return.
      const stages = form ? travel : [...travel].reverse()
      let t = .035
      clack(0, 1.15 * pitch, .9)
      hiss(.025, .43, 3000, 690, .113, .032)
      for (const [i, len] of stages.entries()) {
        const part = form ? i : 3 - i
        const p = pitch * [1, 1.38, .85, 1.12][part]
        const pan = part % 2 ? .19 : -.19
        const a = (form ? 128 : 305) * p, b = (form ? 305 : 128) * p
        tone(t, len, a, b, .088, len * .44, pan)
        tone(t, len, a * 3.07, b * 3.07, .031, len * .45, pan)
        hiss(t, len, 710 * p, 2470 * p, .124, len * .56, pan)
        if (viper && part >= 2) tone(t, len, a * .4, b * .65, .099, len * .6, -pan)
        if (atlas) {
          hiss(t, len, 390, 75, .14, len * .46)
          tone(t + len - .027, .207, 122, 41, .143)
        }
        if (mantis && !(part % 2)) {
          for (let j = 0; j < 3; j++) clack(t + len * (.31 + j * .19), p, .46, -pan)
        }
        t += len
        clack(t - .056, p * 1.41, .49, -pan)
        clack(t, p, .97, pan)
      }
      hiss(t, .215, 1370, 380, .13, .012)
      tone(t + .036, .18, 124, 48, .22)
      clack(t + .045, .78, 1.12)
      break
    }
    case 'attack':
      if (viper && !form) {
        for (const [t, pan] of [[0, -.4], [.115, .4]]) {
          blast(t, .198, 1.65, .79)
          clack(t + .013, 1.61, .8, pan)
          hiss(t, .09, 4100, 1180, .126, .002, pan)
        }
      } else if (viper) {
        blast(0, .334, .99, 1.08)
        for (let i = 0; i < 6; i++) hiss(.009 * i, .115, 3150, 920, .11, .001, i % 2 ? .41 : -.41)
        clack(.207, 1.1, .83)
        clack(.284, .9, .69)
      } else if (atlas && !form) {
        hiss(0, .22, 1500, 220, .184, .067)
        blast(.116, .371, .77, 1.07)
        tone(.117, .368, 335, 243, .142)
        tone(.122, .359, 81, 37, .214)
      } else if (atlas) {
        tone(0, .4, 146, 938, .111, .144)
        hiss(0, .405, 760, 3320, .177, .11)
        for (let i = 0; i < 12; i++) clack(.041 * i - i * i * .0013, .71 + .064 * i, .63)
        blast(.213, .262, .88, .73)
      } else if (mantis && !form) {
        for (const [t, pan] of [[0, -.34], [.128, .34]]) {
          hiss(t, .235, 2820, 340, .174, .042, pan)
          tone(t, .25, 1590, 116, .099, .035, pan)
          tone(t + .035, .222, 237, 960, .092, .035, -pan)
        }
        clack(.218, 1.74, .67)
      } else if (mantis) {
        for (let i = 0; i < 5; i++) {
          const t = i * .066, pan = i % 2 ? .24 : -.24
          tone(t, .162, 1290, 134, .113, .003, pan)
          tone(t, .157, 403, 83, .096, .006, pan)
          hiss(t, .083, 3040, 890, .096)
        }
      } else if (falcon && !form) {
        hiss(0, .318, 5700, 370, .23, .065)
        tone(.008, .29, 960, 80, .127, .06)
        tone(.012, .267, 1870, 130, .047, .05)
      } else if (falcon) {
        for (const [t, pan] of [[0, -.3], [.106, .3]]) {
          clack(t, 1.28, .7, pan)
          hiss(t, .316, 650, 3610, .186, .028, pan)
          tone(t, .25, 880, 140, .081, .02, pan)
        }
      } else if (!lancer && !form) {
        for (let i = 0; i < 3; i++) blast(.09 * i, .174, 1.23, .67)
      } else if (lancer && !form) {
        tone(0, .23, 1150, 64, .168)
        tone(0, .262, 690, 84, .116)
        blast(.013, .315, 1.3, .81)
      } else {
        clack(0, .85, .9)
        if (lancer) tone(0, .165, 130, 1290, .1, .081)
        blast(lancer ? .092 : .038, .373, lancer ? 1.09 : .84, 1.22)
      }
      break
    case 'hit':
      clack(0, .73, 1.23)
      hiss(.018, .24, 1680, 187, .167)
      clack(.058, 1.58, .36, .24)
      break
    case 'destroy':
      blast(0, .81, .87, 1.2)
      blast(.173, .68, .72, .77)
      for (let i = 0; i < 7; i++) clack(.24 + .087 * i, 1 + .17 * i, .57 - .065 * i, i % 2 ? .34 : -.34)
      break
    case 'turn':
      hiss(0, .334, 560, 2750, .106, .085)
      tone(.01, .288, 323, 622, .076, .069)
      clack(.136, 1.4, .54)
      break
    case 'win':
    case 'lose': {
      const success = name === 'win'
      hiss(0, .758, success ? 530 : 1920, success ? 2860 : 240, .155, .195)
      tone(0, .644, success ? 224 : 368, success ? 843 : 56, .115, .112)
      if (success) clack(.32, 1.18, .86)
      else blast(.217, .548, .76, .58)
      break
    }
  }

  // A pair of quiet early reflections gives the metal impacts a little space.
  for (let i = length - 1; i >= 0; i--) {
    left[i] = .68 * Math.tanh(left[i] + (i >= 997 ? .127 * right[i - 997] : 0))
    right[i] = .68 * Math.tanh(right[i] + (i >= 1487 ? .116 * left[i - 1487] : 0))
  }
  return sample
}

export class GameAudio {
  enabled = true
  samples = new Map()
  active = new Set()
  lastHover = -1

  unlock() {
    if (!this.enabled) return
    const Context = globalThis.AudioContext || globalThis.webkitAudioContext
    if (!Context) return
    try {
      this.ctx ??= new Context()
      if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {})
    } catch {
      // Gameplay is still available when the browser blocks audio.
    }
  }

  setEnabled(enabled) {
    if (this.enabled === !!enabled) return
    this.enabled = !!enabled
    if (this.enabled) return this.unlock()
    for (const source of this.active) source.stop()
    this.active.clear()
  }

  play(name, type = 'bastion', form = 0, rate = 1) {
    const ctx = this.ctx
    if (!this.enabled || !ctx || !Object.hasOwn(duration, name)) return
    if (name === 'hover') {
      if (ctx.currentTime - this.lastHover < .085) return
      this.lastHover = ctx.currentTime
    }
    const key = variants.has(name) ? name + type + Number(!!form) : name
    if (!this.samples.has(key)) this.samples.set(key, synth(ctx, name, type, form))
    const source = ctx.createBufferSource()
    source.buffer = this.samples.get(key)
    source.playbackRate.value = Number.isFinite(rate) && rate > 0 ? rate : 1
    if (name === 'hit') source.playbackRate.value *= .978 + Math.random() * .044
    source.connect(ctx.destination)
    this.active.add(source)
    source.onended = () => this.active.delete(source)
    source.start()
  }
}
