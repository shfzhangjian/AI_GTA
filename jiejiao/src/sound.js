// 《赶早集》 — plucked strings, bamboo pipes and clappers in D major.
// One character per eighth note. Dots leave space for the answering phrase.
const tune = [
  '356.5.32', '1.2.3..2', '356.53.5', '2...2.12',
  '3.55.653', '6.81.8.6', '5.326.32', '1......2',
  '3568.8.6', '5.3..3.5', '269.8656', '5...53.2',
  '3.56.89.', 'a.983.56', '5.32.1.2', '1.......',
  '6...3.56', '..5653.2', '3..21.23', '5....3.5',
  '6..585.6', '9.8..65.', '35.32.12', '3...5...',
  '8.6865.3', '5...233.', '6.8.9.86', '5.3.2.12',
  '356.5.32', '1.2.3..5', '6.5.32.3', '1.......'
]
const notes = {1:62, 2:64, 3:66, 5:69, 6:71, 8:74, 9:76, a:78}
// Bass, two chord tones for the offbeat strum.
const chords = { D:[38,57,66], G:[43,59,62], A:[45,61,64], B:[47,62,66] }
const form = 'DDGABGADDBGAAGADBGDAGADDDBGAAGAD'
const outputLevel = .65
const hz = m => 440 * Math.pow(2, (m - 69) / 12)
const clamp = x => Math.max(0, Math.min(1, x))
const cooldown = { skid:.6, horn:.36, siren:1.15, bump:.17, hit:.23, boost:.34, pickup:.28 }
// Idle, rev range, gear spacing in m/s, volume, horn fundamental, roughness.
const cars = {
  trike:[17,43,10,.22,391,.95], micro:[51,110,0,.13,466,0],
  sedan:[31,87,14,.21,329,.23], medic:[26,72,12,.21,370,.47],
  tow:[20,48,10,.25,246,.82], van:[23,61,11,.22,293,.63]
}

export class Sound {
  constructor() {
    this.muted = false
    this.last = Object.create(null)
    this.vehicle = 'trike'
    this.mode = ''
    this.prevSpeed = 0
    this.throttle = 0
    this.step = 0
  }

  unlock() {
    if (!this.ctx) {
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext
      if (!AC) return
      try { this.ctx = new AC({latencyHint:'interactive'}) }
      catch { return }
      this.setup()
    }
    if (this.ctx.state === 'suspended' || this.ctx.state === 'interrupted')
      this.ctx.resume().catch(() => {})
  }

  bus(out, level) {
    const gain = this.ctx.createGain()
    gain.gain.value = level
    gain.connect(out)
    return gain
  }

  setup() {
    const c = this.ctx
    const limiter = c.createDynamicsCompressor()
    limiter.threshold.value = -8
    limiter.knee.value = 5
    limiter.attack.value = .002
    limiter.release.value = .14
    limiter.ratio.value = 12
    limiter.connect(c.destination)
    this.master = this.bus(limiter, this.muted ? 0 : outputLevel)
    this.ui = this.bus(this.master, .85)
    this.fx = this.bus(this.master, .8)
    this.motor = this.bus(this.master, 0)
    this.duck = this.bus(this.master, 1)
    this.music = this.bus(this.duck, 0)
    this.left = this.pan(this.music, -.26)
    this.right = this.pan(this.music, .26)
    // A pair of quiet, asymmetric reflections gives the instruments some depth.
    for (const [delay, pan] of [[.082,.45],[.124,-.45]]) {
      const tap = c.createDelay()
      tap.delayTime.value = delay
      this.music.connect(tap).connect(this.bus(this.pan(this.duck, pan), .10))
    }
    this.waves = {}
    for (const [name, partials] of Object.entries({
      pluck:[0,1,.48,.17,.10,.14,.04,.06],
      flute:[0,1,.24,.08,.02,.035],
      brass:[0,.64,1,.51,.25,.1,.08],
      bass:[0,1,.51,.32,.12,.04],
    })) this.waves[name] = c.createPeriodicWave(new Float32Array(partials.length), new Float32Array(partials))
    this.noise = c.createBuffer(1, Math.round(1.81*c.sampleRate), c.sampleRate)
    const channel = this.noise.getChannelData(0)
    for (let i=0; i<channel.length; i++) channel[i] = Math.random()*2-1
    this.road = this.loop(this.noise, 'lowpass', 1000)
    this.tire = this.loop(this.noise, 'bandpass', 1100, 7)
    this.engines = {}
  }

  pan(out, value) {
    const node = this.ctx.createStereoPanner()
    node.pan.value = value
    node.connect(out)
    return node
  }

  mute(value) {
    this.muted = !!value
    if (this.master) this.master.gain.setTargetAtTime(value ? 0 : outputLevel, this.ctx.currentTime, .01)
  }

  loop(buffer, type, freq, q=.68) {
    const src = this.ctx.createBufferSource()
    const filter = this.ctx.createBiquadFilter()
    const volume = this.bus(this.motor, 0)
    src.buffer = buffer
    src.loop = true
    filter.type = type
    filter.frequency.value = freq
    filter.Q.value = q
    src.connect(filter).connect(volume)
    src.start()
    return {src, filter, volume:volume.gain}
  }

  // Accumulate overlapping, slightly irregular combustion pulses into a seamless loop.
  engineSample(vehicle) {
    const rate = 24000, size = rate/40
    const buffer = this.ctx.createBuffer(1, size*32, rate)
    const out = buffer.getChannelData(0)
    const rough = cars[vehicle][5]
    if (!rough) {
      for (let i=0; i<out.length; i++) {
        const a = 2*Math.PI*i/size
        out[i] = .54*Math.sin(a)+.19*Math.sin(2*a)+.055*Math.sin(4*a+.3*Math.sin(a/8))
      }
      return buffer
    }
    for (let k=0; k<32; k++) {
      const start = k*size + Math.floor(rough*size*.13*Math.random())
      const amp = .95 - rough*(k%2 ? .31 : 0) + Math.random()*.07
      let hiss = 0
      for (let j=0; j<size*3; j++) {
        const a = 2*Math.PI*j/size
        hiss = .78*hiss + .22*(Math.random()*2-1)
        const thrum = .68*Math.sin(1.12*a)+.36*Math.sin(2.23*a)
        const knock = .21*Math.sin(5.2*a)+.09*Math.sin(8.7*a)+hiss*1.45
        out[(j+start)%out.length] += amp*(Math.exp(-.3*a)*thrum + rough*Math.exp(-.51*a)*knock)
      }
    }
    return buffer
  }

  drive(dt, speed, vehicle, boost, drift, countdown) {
    const t = this.ctx.currentTime
    if (!this.engine || vehicle !== this.vehicle) {
      if (this.engine) {
        this.engine.volume.setTargetAtTime(0,t,.015)
        this.engine.src.stop(t+.1)
      }
      this.vehicle = vehicle
      this.engines[vehicle] ||= this.engineSample(vehicle)
      this.engine = this.loop(this.engines[vehicle], 'lowpass', 840)
      this.prevSpeed = speed
    }
    const [idle,range,gear,amp] = cars[vehicle]
    const v = clamp(speed/42)
    const load = clamp((speed-this.prevSpeed)/Math.max(.002,dt)/10 + .28)
    this.prevSpeed = speed
    this.throttle += (load-this.throttle)*(1-Math.exp(-dt*7))
    const rpm = gear ? .55*v + .45*((speed%gear)/gear) : v
    const wobble = .012*Math.sin(t*27) + .008*Math.sin(t*13)
    const rev = idle + range*(rpm + wobble + .08*this.throttle + (boost ? .14 : 0))
    this.engine.src.playbackRate.setTargetAtTime(rev/40,t,.095)
    this.engine.filter.frequency.setTargetAtTime(360+v*630+this.throttle*770,t,.085)
    this.engine.volume.setTargetAtTime(amp*(.51+.38*this.throttle+.1*v),t,.05)
    this.road.volume.setTargetAtTime(v*.17+(boost ? .12 : 0),t,.11)
    this.road.filter.frequency.setTargetAtTime(600+v*1800,t,.11)
    this.tire.volume.setTargetAtTime(drift ? .46*clamp(3*v) : 0,t,.04)
    this.tire.filter.frequency.setTargetAtTime(720+500*v+95*Math.sin(t*17),t,.022)
    this.motor.gain.setTargetAtTime(countdown ? .43 : .85,t,.055)
  }

  // All one-shots have finite sources and a short attack/release to avoid clicks.
  note(out, time, wave, freq, volume, life, end=freq, attack=.006, hold=0) {
    const src = this.ctx.createOscillator()
    if (this.waves[wave]) src.setPeriodicWave(this.waves[wave])
    else src.type = wave
    src.frequency.setValueAtTime(freq, time)
    if (end !== freq) src.frequency.exponentialRampToValueAtTime(end,time+life*.8)
    this.envelope(src,out,time,volume,life,attack,hold)
  }

  noiseHit(out, time, freq, volume, life, end=freq, attack=.005) {
    const src = this.ctx.createBufferSource()
    src.buffer = this.noise
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(freq,time)
    filter.frequency.exponentialRampToValueAtTime(end,time+life)
    src.connect(filter)
    this.envelope(src,out,time,volume,life,attack,0,filter)
  }

  envelope(src,out,time,volume,life,attack,hold,tail=src) {
    const g = this.bus(out,0)
    g.gain.setValueAtTime(0,time)
    g.gain.linearRampToValueAtTime(volume,time+attack)
    if (hold) g.gain.linearRampToValueAtTime(volume*.86,time+attack+hold)
    g.gain.exponentialRampToValueAtTime(.0001,time+life)
    tail.connect(g)
    if (src.buffer) src.start(time, Math.random()*.6)
    else src.start(time)
    src.stop(time+life+.005)
  }

  event(name) {
    if (!this.ctx || this.muted) return
    const t = this.ctx.currentTime+.004
    if (t < (this.last[name] || 0)) return
    this.last[name] = t + (cooldown[name] || .06)
    const v = .955+Math.random()*.09
    const fx = this.fx
    const run = (seq,spacing,level,life,wave='pluck') => seq.forEach((m,i) =>
      this.note(this.ui,t+i*spacing,wave,hz(m),level,life))
    let duck = 0
    switch (name) {
      case 'select':
        this.note(this.ui,t,'pluck',540*v,.145,.105,820*v)
        this.note(this.ui,t+.047,'sine',1080*v,.068,.14)
        break
      case 'tick': this.note(this.ui,t,'flute',523,.125,.185,523,.006,.06); break
      case 'go':
        this.note(this.ui,t,'flute',1046,.15,.52,1046,.008,.21)
        this.noiseHit(fx,t,5200,.16,.62,1800)
        duck=.32
        break
      case 'pickup': run([74,81,86],.061,.18,.34); duck=.18; break
      case 'boost':
        this.noiseHit(fx,t,390,.39,.84,4900,.12)
        this.note(fx,t,'bass',68*v,.21,.59,375*v,.04,.05)
        break
      case 'skid': this.noiseHit(fx,t,1900*v,.135,.32,670); break
      case 'land':
      case 'bump':
      case 'hit': {
        const hard = name === 'hit'
        this.note(fx,t,'bass',148*v,hard ? .35 : .25,.31,45)
        this.noiseHit(fx,t,hard?2250:1120,.31,.23,340)
        if (hard) {
          this.note(fx,t+.052,'brass',406*v,.14,.42,90,.008,.08)
          this.note(fx,t+.15,'pluck',1050*v,.095,.25,570)
          duck=.27
        }
        break
      }
      case 'horn': {
        const f = cars[this.vehicle][4]*v
        for (const i of [0,1]) {
          const when = t+i*.156
          const pitch = i ? f*.94 : f
          this.note(fx,when,'brass',pitch,.147,.142+i*.16,pitch*.966,.012,.061+i*.14)
          this.note(fx,when,'brass',pitch*1.21,.07,.142+i*.16,pitch*1.18,.012,.061+i*.14)
        }
        duck=.32
        break
      }
      case 'dance':
        run([74,74,69,71,69,66,62],.132,.158,.295,'brass')
        for(let i=0;i<4;i++){
          this.note(fx,t+.264*i,'bass',123,.27,.247,47)
          if(i%2) this.noiseHit(fx,t+.264*i,2460,.23,.24,1330)
        }
        duck=.99
        break
      case 'siren':
        for (let i=0;i<4;i++) {
          const f = i%2 ? 535 : 714
          this.note(fx,t+i*.24,'flute',f,.107,.29,f*.975,.03,.14)
        }
        duck=.7
        break
      case 'shield': run([66,73,78,81,85],.047,.126,.62,'sine'); break
      case 'throw':
        this.noiseHit(fx,t,3300*v,.27,.38,370,.045)
        this.note(fx,t,'flute',780*v,.115,.35,170,.01,.065)
        break
      case 'jump': this.note(fx,t,'flute',217*v,.135,.46,872*v,.015,.095); break
      case 'lap': run([69,74,78,81],.09,.18,.45); duck=.48; break
      case 'finish': run([74,71,69,66,62],.115,.195,.6,'flute'); duck=.77; break
      case 'win':
        run([62,66,69,74,78,81,86],.103,.21,.66,'brass')
        run([50,57,62,69],.206,.155,.82,'pluck')
        this.noiseHit(fx,t+.62,6400,.21,.94,2300)
        duck=1.17
        break
    }
    if (duck) {
      const gain = this.duck.gain
      gain.cancelScheduledValues(t)
      gain.setTargetAtTime(.41,t,.019)
      gain.setTargetAtTime(1,t+duck,.21)
    }
  }

  playStep(step, t, race, fast) {
    const bar = Math.floor(step/8)%32, i = step%8
    const [root, third, high] = chords[form[bar]]
    const m = notes[tune[bar][i]]
    const accent = i%2 ? .79 : 1
    if (m) {
      const pipe = race && bar%16 >= 8
      const pitch = hz(m)
      if (pipe) {
        this.note(this.right,t,'flute',pitch*.989,.084*accent,.39,pitch*1.007,.028,.10)
        this.noiseHit(this.right,t,pitch*3,.027,.15)
      } else {
        this.note(this.left,t,'pluck',pitch,.137*accent,.54)
        this.note(this.left,t+.003,'sine',pitch*2.012,.043*accent,.20)
        if (i===0 || (i===4 && bar%2)) this.note(this.right,t+.015,'pluck',pitch/2,.073,.49)
      }
    }
    if (i===0 || i===4 || (race && i===7 && bar%2===1))
      this.note(this.music,t,'bass',hz(root+(i===4?7:i===7?12:0)),.18*accent,.42)
    if (i===2 || i===6) {
      this.note(this.right,t,'pluck',hz(third),.074,.21)
      this.note(this.right,t+.014,'pluck',hz(high),.067,.215)
    }
    if (!race) return
    if (i===0 || i===4 || (i===3 && bar%4===1))
      this.note(this.music,t,'sine',112,.217,.23,39)
    if (i===2 || i===6) {
      this.noiseHit(this.music,t,2800,.15,.17,1200)
      this.note(this.left,t,'pluck',773,.111,.097,645)
    }
    if (i%2) this.noiseHit(this.right,t,7650,fast ? .081 : .046,.105)
    if (fast && (i===3 || i===7)) {
      this.noiseHit(this.left,t+.097,6600,.061,.078)
      this.note(this.right,t+.091,'pluck',i===3?505:380,.088,.077,330)
    }
    if (bar%8===7 && i>=5)
      this.note(this.music,t,'bass',260-(i-5)*38,.168,.26,93-(i-5)*9)
  }

  update(dt, {speed=0, vehicle='trike', boost=false, drift=false, mode='menu'}) {
    if (!this.ctx) return
    const t = this.ctx.currentTime
    const race = mode==='race'
    if (this.mode !== mode) {
      if (!(race && this.mode==='paused') && mode!=='paused') this.step = 0
      this.next = t+.028
      this.mode = mode
      const level = race ? .71 : mode==='menu' ? .49 : mode==='result' ? .43 : 0
      this.music.gain.setTargetAtTime(level,t,level ? .23 : .028)
      this.fx.gain.setTargetAtTime(mode==='paused' ? 0 : .8,t,.018)
      if (!race && mode!=='countdown') this.motor.gain.setTargetAtTime(0,t,.027)
    }
    if (this.muted || mode==='paused') return
    if (race || mode==='countdown')
      this.drive(Math.max(0,dt),Math.abs(speed),vehicle,boost,drift,!race)
    if (mode==='countdown') return
    // Look ahead on the audio clock, skipping stale notes after a backgrounded tab.
    if (this.next < t-.025) this.next = t+.004
    const length = 30/(race ? 137 : 106)
    while (this.next < t+.19) {
      this.playStep(this.step,this.next,race,speed>25 || boost)
      this.next += length * (this.step%2 ? .94 : 1.06)
      this.step = (this.step+1)%256
    }
  }
}
