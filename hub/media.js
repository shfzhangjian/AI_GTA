// One active preview for both the full-screen home view and focused library tiles.
class HubMedia {
  constructor(motion, notify) {
    this.motion = motion
    this.notify = notify
    this.preview = document.querySelector('#preview')
    this.sound = document.querySelector('#sound')
    this.stage = document.querySelector('#footage')
    this.enabled = this.read('preview', !motion.matches && !navigator.connection?.saveData)
    this.audible = this.read('sound', true)
    this.syncButtons()
    this.sound.onclick = () => {
      this.audible = !this.audible
      this.save('sound', this.audible)
      this.syncButtons()
      if (this.audible) {
        this.unlock()
        this.chime('confirm')
      } else this.silence()
    }
    this.preview.onclick = () => {
      if (this.preview.classList.contains('failed')) {
        this.schedule(true)
        return
      }
      this.enabled = !this.enabled
      this.save('preview', this.enabled)
      this.syncButtons()
      this.chime(this.enabled ? 'confirm' : 'back')
      if (this.enabled) this.schedule(true)
      else this.stop()
    }
    // Audio contexts must be created or resumed by a user activation.
    for (const event of ['pointerdown','keydown','touchend']) {
      document.addEventListener(event, () => this.unlock(), {capture:true, passive:true})
    }
    const resume = () => {
      if (document.hidden) {
        this.stop(true)
        this.silence()
      } else this.schedule()
    }
    document.addEventListener('visibilitychange', resume)
    window.addEventListener('pagehide', () => {this.stop(true); this.silence()})
    window.addEventListener('pageshow', event => { if (event.persisted) this.schedule() })
    motion.addEventListener('change', () => {
      if (motion.matches) this.enabled = false
      else this.enabled = this.read('preview', !navigator.connection?.saveData)
      this.syncButtons()
      this.schedule()
    })
  }

  read(name, fallback) {
    try {
      const stored = localStorage.getItem('ai-gta:' + name + ':v1')
      if (stored !== null) return stored === 'true'
    } catch {}
    return fallback
  }

  save(name, value) {
    try { localStorage.setItem('ai-gta:' + name + ':v1', String(value)) } catch {}
  }

  syncButtons() {
    this.sound.setAttribute('aria-pressed', String(this.audible))
    this.sound.querySelector('use').setAttribute('href', this.audible ? '#sound-on' : '#sound-off')
    this.sound.title = this.audible ? '关闭界面音效' : '开启界面音效'
    this.preview.setAttribute('aria-pressed', String(this.enabled))
    this.preview.title = this.enabled ? '关闭自动预览' : '开启自动预览'
  }

  focus(game, target = this.stage) {
    this.source = game?.preview
    if (this.source && game.previewRev) this.source += '?v=' + encodeURIComponent(game.previewRev)
    this.target = target
    this.preview.hidden = !this.source || this.target !== this.stage
    this.schedule()
  }

  stop(immediate = false) {
    clearTimeout(this.timer)
    clearTimeout(this.guard)
    const old = this.video
    this.video = null
    if (this.preview.classList.contains('failed')) this.syncButtons()
    this.preview.classList.remove('waiting', 'playing', 'failed')
    this.preview.style.removeProperty('--elapsed')
    document.body.classList.remove('watching')
    if (!old) return
    old.pause()
    old.classList.remove('visible')
    const discard = () => {
      old.remove()
      old.removeAttribute('src')
      old.load()
    }
    if (immediate || this.motion.matches || !old.currentTime) discard()
    else setTimeout(discard, 250)
  }

  schedule(immediate = false) {
    this.stop()
    if (!this.enabled || !this.source || document.hidden || document.querySelector('dialog[open]')) return
    if (immediate) this.play(true)
    else {
      // Reset the progress ring even if two selections happen in one frame.
      if (!this.preview.hidden) void this.preview.offsetWidth
      this.preview.classList.add('waiting')
      this.timer = setTimeout(() => this.play(false), 3000)
    }
  }

  play(manual) {
    const target = this.target
    if (!target?.isConnected || document.hidden || !this.enabled) return
    this.preview.classList.remove('waiting')
    const clip = document.createElement('video')
    const main = target === this.stage
    this.video = clip
    clip.className = 'reel'
    clip.defaultMuted = clip.muted = true
    clip.playsInline = clip.loop = true
    clip.disablePictureInPicture = true
    clip.disableRemotePlayback = true
    clip.setAttribute('aria-hidden', 'true')
    const fail = () => {
      if (this.video !== clip) return
      this.stop(true)
      if (main) {
        this.preview.classList.add('failed')
        this.preview.title = '重试实机预览'
        this.preview.setAttribute('aria-pressed', 'false')
      }
      if (manual) this.notify('暂时无法播放预览，可打开实录观看。')
    }
    const reveal = () => {
      if (this.video !== clip || clip.paused) return
      clearTimeout(this.guard)
      clip.classList.add('visible')
      if (main) {
        document.body.classList.add('watching')
        this.preview.classList.add('playing')
      }
    }
    clip.addEventListener('error', fail)
    clip.addEventListener('playing', () => {
      if (clip.requestVideoFrameCallback) clip.requestVideoFrameCallback(reveal)
      else reveal()
    }, {once:true})
    clip.addEventListener('loadedmetadata', () => {
      if (clip.videoWidth < clip.videoHeight) clip.classList.add('portrait')
    })
    if (main) clip.addEventListener('timeupdate', () => {
      if (this.video === clip && clip.duration) {
        this.preview.style.setProperty('--elapsed', String(clip.currentTime / clip.duration))
      }
    })
    // Keep the poster visible while slow connections fetch the first frame.
    this.guard = setTimeout(fail, 45000)
    target.append(clip)
    clip.src = this.source
    clip.play().catch(fail)
  }

  unlock() {
    const Audio = window.AudioContext || window.webkitAudioContext
    if (!this.audible || !Audio || document.hidden) return
    try {
      if (!this.audio) this.audio = new Audio({latencyHint:'interactive'})
      if (this.audio.state !== 'running') this.audio.resume().catch(() => {})
    } catch { /* Navigation always works without sound. */ }
  }

  silence() {
    const tail = this.tail
    if (!tail) return
    const now = this.audio.currentTime
    tail.gain.setTargetAtTime(0, now, .008)
    this.tail = null
  }

  // Original short glass-and-air tones, synthesized locally. Direction changes
  // the pitch contour and pan. Fade the old tail when paging rapidly.
  chime(kind, direction = 1) {
    const ctx = this.audio
    if (!this.audible || !ctx || document.hidden || ctx.state === 'closed') return
    const now = ctx.currentTime
    if (kind === 'step' && now - this.lastNote < .055) return
    this.lastNote = now
    this.silence()
    const bus = this.tail = ctx.createGain()
    bus.gain.value = .32
    if (ctx.createStereoPanner) {
      const pan = ctx.createStereoPanner()
      pan.pan.value = kind === 'step' ? .23 * direction : 0
      bus.connect(pan).connect(ctx.destination)
    } else bus.connect(ctx.destination)

    const voice = (start, end, gain, time, delay = 0) => {
      const wave = ctx.createOscillator(), volume = ctx.createGain()
      const t = now + delay
      wave.frequency.setValueAtTime(start, t)
      wave.frequency.exponentialRampToValueAtTime(end, t + time * .43)
      volume.gain.setValueAtTime(.0001, t)
      volume.gain.exponentialRampToValueAtTime(gain, t + .006)
      volume.gain.exponentialRampToValueAtTime(.0001, t + time)
      wave.connect(volume).connect(bus)
      wave.start(t)
      wave.stop(t + time + .01)
    }
    if (kind === 'step') {
      const pitch = direction > 0 ? 740 : 622
      voice(235, 120, .23, .125)
      voice(pitch * (direction > 0 ? .86 : 1.13), pitch, .2, .19)
      voice(pitch * 1.506, pitch * 1.5, .087, .255, .016)
      voice(2320, 1650, .03, .062)
    } else if (kind === 'confirm') {
      voice(206, 185, .15, .21)
      voice(552, 554.4, .22, .28)
      voice(830, 831, .16, .36, .046)
      voice(1109, 1108, .09, .39, .088)
    } else {
      voice(623, 554, .19, .18)
      voice(421, 370, .18, .24, .04)
    }
  }
}
