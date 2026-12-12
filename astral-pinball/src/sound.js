// Original score. Each row is a chord voicing, a melody on an eighth-note grid
// (holes let notes ring), and an answering phrase for the second pass.
const worlds = [
  {
    bpm: 84, beats: 8, root: 62, scale: [0, 2, 4, 7, 9],
    bars: [
      [[55, 62, 66, 69], [74,,, 76, 78,,, 81], [81,,, 78, 76,,, 74]],
      [[57, 64, 69, 73], [76,,,,,, 73, 74],    [73,,, 69,,,, 64]],
      [[59, 62, 66, 73], [78,,, 74, 71],       [71,, 74,, 78,, 81]],
      [[54, 61, 64, 69], [69,,,,, 66, 69],     [76,,, 73, 69]],
      [[55, 62, 66, 71], [71,, 69,, 74,, 76],  [74,, 71,, 67,,, 69]],
      [[50, 57, 64, 66], [78,,, 76, 74],       [69,,,, 66,, 64]],
      [[52, 59, 62, 66], [71,,, 74,, 71,, 69], [67,,, 71, 74,, 76]],
      [[57, 64, 69, 74], [76,,,,,, 69, 73],    [74,,,,,, 69]]
    ]
  },
  {
    bpm: 70, beats: 6, root: 65, scale: [0, 3, 5, 7, 10],
    bars: [
      [[53, 60, 63, 68], [72,,, 68,, 65], [77,,, 75,, 72]],
      [[49, 56, 60, 65], [65,,,, 63],     [68,,,, 65]],
      [[56, 63, 67, 72], [60,, 63, 67],   [63,, 67, 72]],
      [[51, 58, 65, 67], [70],            [70,,, 67]],
      [[53, 60, 63, 68], [68,, 70, 72],   [65,, 68, 72]],
      [[49, 56, 60, 65], [77,,, 72],      [80,,, 77]],
      [[58, 61, 65, 68], [73,,, 70,, 68], [73,,, 70]],
      [[48, 55, 63, 67], [67,,,, 63],     [67,,, 63]]
    ]
  },
  {
    bpm: 106, beats: 8, root: 60, scale: [0, 3, 5, 7, 10],
    bars: [
      [[48, 55, 62, 63], [67,,, 63,,, 67],    [72,, 70,, 67,,, 63]],
      [[56, 60, 63, 67], [68,, 67,, 63],      [68,,, 67,, 63]],
      [[51, 58, 63, 67], [70,,, 67,, 63,, 65],[70,, 72,, 75,, 70]],
      [[53, 60, 63, 68], [65,,,, 60],         [72,,, 68, 65]],
      [[48, 55, 62, 63], [72,,, 70,,, 67],    [60,, 63,, 67,, 72]],
      [[56, 60, 63, 67], [75,,, 72,, 67],     [75,,,, 72,, 68]],
      [[58, 62, 65, 70], [70,, 65,, 62,, 65], [70,,, 65, 62]],
      [[55, 62, 65, 70], [67,,,,,, 63, 62],   [67,,, 65,, 62]]
    ]
  }
];

const gaps = { wall: .053, bumper: .052, flip: .029, sling: .055, gem: .052, blast: .19, nudge: .12 };
const hz = note => 440 * 2 ** ((note - 69) / 12);
const rand = () => 2 * Math.random() - 1;

export class Sound {
  constructor() {
    this.scene = 0;
    this.muted = this.paused = this.charging = this.active = false;
    this.last = Object.create(null);
  }

  // Safe to repeat on each user gesture, including after a mobile interruption.
  unlock() {
    const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Context) return;
    if (!this.ctx) {
      try { this.ctx = new Context({ latencyHint: 'interactive' }); }
      catch { return; }
      this.setup();
    }
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
    this.sync();
  }

  setup() {
    const c = this.ctx;
    const limiter = c.createDynamicsCompressor();
    limiter.threshold.value = -11;
    limiter.knee.value = 8;
    limiter.ratio.value = 10;
    limiter.attack.value = .001;
    limiter.release.value = .18;
    limiter.connect(c.destination);
    this.out = this.bus(limiter, 0);
    this.fx = this.bus(this.out, .88);
    this.duck = this.bus(this.out, 1);
    const room = c.createConvolver();
    const samples = (n, d, impulse) => {
      const b = c.createBuffer(n, Math.ceil(c.sampleRate * d), c.sampleRate);
      for (let k = 0; k < n; k++) {
        const data = b.getChannelData(k);
        for (let i = 0; i < data.length; i++) {
          const t = i / c.sampleRate;
          data[i] = rand() * (impulse ? (t < .024 ? 0 : Math.exp(-5.6 * t)) : 1);
        }
      }
      return b;
    };
    this.noise = samples(1, 1.5, false);
    room.buffer = samples(2, 1.32, true);
    room.connect(this.out);
    this.fx.connect(this.bus(room, .15));
    this.duck.connect(this.bus(room, .42));
    // A muted harp, airy organ and hollow struck bronze.
    const wave = partials => c.createPeriodicWave(new Float32Array(partials.length), new Float32Array(partials));
    this.harp = wave([0, 1, .34, .13, .065, .032, .013]);
    this.pad = wave([0, 1, .18, .08, .018]);
    this.bronze = wave([0, 1, .46, .06, .14, .008, .04]);
  }

  bus(dest, gain) {
    const node = this.ctx.createGain();
    node.gain.value = gain;
    node.connect(dest);
    return node;
  }

  fade(bus, value, sec) {
    const p = bus.gain, t = this.ctx.currentTime;
    const now = p.value;
    p.cancelScheduledValues(t);
    p.setValueAtTime(now, t);
    p.linearRampToValueAtTime(value, t + sec);
  }

  setScene(index) {
    if (this.scene === index || !worlds[index]) return;
    this.scene = index;
    this.last = Object.create(null);
    this.charging = false;
    this.spring(false);
    this.beat = 0;
    if (this.active) this.startMusic();
  }

  mute(value) { this.muted = !!value; this.sync(); }
  pause(value) { this.paused = !!value; this.sync(); }
  charge(value) { this.charging = !!value; this.spring(this.charging && this.active); }

  sync() {
    const on = !!this.ctx && !this.paused && !this.muted;
    if (this.active === on) return;
    this.active = on;
    this.fade(this.out, on ? 1 : 0, on ? .025 : .042);
    this.spring(on && this.charging);
    if (on) this.startMusic();
    else clearInterval(this.clock);
  }

  startMusic() {
    clearInterval(this.clock);
    if (this.music) {
      const old = this.music;
      this.fade(old, 0, .32);
      setTimeout(() => old.disconnect(), 400);
    }
    this.music = this.bus(this.duck, 1);
    this.next = this.ctx.currentTime + .07;
    this.beat = this.beat || 0;
    const schedule = () => {
      const t = this.ctx.currentTime;
      // No backlog of missed notes after a stalled or backgrounded tab.
      if (this.next < t) this.next = t + .02;
      const step = 30 / worlds[this.scene].bpm;
      while (this.next < t + .16) {
        this.score(this.beat++, this.next, step);
        this.next += step;
      }
    };
    schedule();
    this.clock = setInterval(schedule, 60);
  }

  // The same envelope handles both resonant oscillators and filtered noise.
  voice(bus, t, shape, freq, d, amp, pan = 0, end = freq, rise = .003, sustain = 0) {
    const c = this.ctx;
    let src, tone;
    if (shape === 'bandpass' || shape === 'lowpass' || shape === 'highpass') {
      src = c.createBufferSource();
      src.buffer = this.noise;
      tone = c.createBiquadFilter();
      tone.type = shape;
      tone.Q.value = .72;
      src.connect(tone);
    } else {
      src = tone = c.createOscillator();
      if (typeof shape === 'string') src.type = shape;
      else src.setPeriodicWave(shape);
    }
    tone.frequency.setValueAtTime(freq, t);
    if (freq !== end) tone.frequency.exponentialRampToValueAtTime(end, t + d * .83);
    const envelope = c.createGain(), g = envelope.gain;
    tone.connect(envelope);
    if (pan && c.createStereoPanner) {
      const s = c.createStereoPanner();
      s.pan.value = pan;
      envelope.connect(s);
      s.connect(bus);
    } else envelope.connect(bus);
    g.setValueAtTime(0, t);
    g.linearRampToValueAtTime(amp, t + rise);
    if (sustain) {
      g.linearRampToValueAtTime(amp * .86, t + rise + sustain);
      g.linearRampToValueAtTime(0, t + d);
    } else {
      g.exponentialRampToValueAtTime(.00001, t + d);
    }
    src.start(t);
    src.stop(t + d + .008);
  }

  score(i, t, step) {
    const { beats, bars } = worlds[this.scene];
    const bar = Math.floor(i / beats), k = i % beats, second = (bar >> 3) % 2;
    const row = bars[bar % bars.length], chord = row[0], note = row[1 + second][k];
    const sea = this.scene === 1, fire = this.scene === 2;
    const v = (...args) => this.voice(this.music, t, ...args);
    if (!k) {
      chord.forEach((n, j) => {
        const f = hz(n);
        v(this.pad, f, step * (beats + 2), j ? .013 : .018, (j - 1.5) * .37, f * (j % 2 ? .997 : 1.003), .57, step * (beats - 4));
      });
      v(this.pad, hz(chord[0] - 12), step * (beats + 1), .042, 0, hz(chord[0] - 12), .09);
    }
    if (note) {
      const f = hz(note);
      const len = sea ? 3.1 : fire ? 1.55 : 2;
      v(fire ? this.bronze : this.harp, f, len, k ? .046 : .056, -.18, f * .999, sea ? .07 : .009);
      v('sine', f * 2.007, len * .64, .013, .24, f * 2.003, .006);
      v('sine', f * (fire ? 3.01 : 4.016), .44, .006, -.12);
    }
    if ((sea ? [1, 2, 4] : [1, 3, 4, 6]).includes(k)) {
      const n = chord[(k + bar) % 3 + 1] + (k === 4 ? 12 : 0);
      v(this.harp, hz(n), sea ? 1.6 : 1, .019, .42, hz(n), .016);
    }
    if (fire) {
      if (k === 0 || k === 5) v('sine', 115, .5, .076, 0, 43, .008);
      if (k === 4) v('bandpass', 1650, .29, .035, -.23, 620);
      if (k % 2) v('highpass', 6600, .088, .009, .3);
    }
  }

  // Sustained spring strain with a moving overtone. The release is independent
  // of the music clock so that very short launches also sound immediate.
  spring(on) {
    if (on === !!this.coil) return;
    if (!on) {
      this.fade(this.coil, 0, .035);
      this.winding.forEach(osc => osc.stop(this.ctx.currentTime + .045));
      this.coil = null;
      this.winding = null;
      return;
    }
    const c = this.ctx, t = c.currentTime, f = hz(worlds[this.scene].root - 12);
    this.coil = this.bus(this.fx, 0);
    this.coil.gain.linearRampToValueAtTime(.032, t + .18);
    this.coil.gain.linearRampToValueAtTime(.047, t + 1);
    this.coil.gain.linearRampToValueAtTime(.013, t + 1.65);
    this.winding = [1, 2.01].map((ratio, i) => {
      const osc = c.createOscillator();
      osc.setPeriodicWave(this.harp);
      osc.frequency.setValueAtTime(f * ratio * .7, t);
      osc.frequency.exponentialRampToValueAtTime(f * ratio * 2, t + 1);
      osc.connect(this.bus(this.coil, i ? .36 : 1));
      osc.start(t);
      return osc;
    });
    this.voice(this.fx, t, 'bandpass', 1200, .18, .13, .27, 500);
  }

  play(type, n = 1) {
    if (!this.active) return;
    const t = this.ctx.currentTime;
    if (t - this.last[type] < (gaps[type] || .07)) return;
    this.last[type] = t;
    const { root, scale } = worlds[this.scene];
    const pitch = i => hz(root + scale[i % 5] + Math.floor(i / 5) * 12);
    const vol = .25 + .75 * Math.min(1, Math.max(0, n));
    const pan = rand() * .26;
    const hit = (shape, f, d, amp, end = f, delay = 0, side = pan) =>
      this.voice(this.fx, t + delay, shape, f, d, amp * vol, side, end);
    const bell = (f, a, d, delay = 0, side = pan) => {
      hit(this.harp, f, d, a, f, delay, side);
      hit('sine', f * 2.009, d * .53, a * .28, f * 2, delay, -side);
      hit('sine', f * 4.109, d * .19, a * .1, f * 4, delay, side);
    };
    switch (type) {
      case 'click':
        hit('bandpass', 3500, .042, .085);
        hit('sine', 820, .105, .085, 620);
        break;
      case 'flip':
        hit('lowpass', 2900, .068, .28, 480);
        hit(this.bronze, 206 + rand() * 11, .091, .21, 76);
        hit('bandpass', 1800, .05, .14, 1220, .021);
        break;
      case 'launch':
        hit('sine', 255, .2, .31, 54);
        hit('bandpass', 900, .45, .34, 6700, 0, .31);
        hit(this.harp, 112, .49, .135, pitch(6), .03, .25);
        hit('sine', 1900, .2, .056, 600);
        break;
      case 'wall': {
        const f = 440 + rand() * 125;
        hit('bandpass', 2800, .045, .17, 1100);
        hit(this.bronze, f, .08, .106, f * .7);
        hit('sine', f * 3.7, .1, .034);
        break;
      }
      case 'bumper': {
        const i = Math.min(11, Math.max(0, Math.round(n) - 1));
        hit('sine', 260, .21, .31, 56);
        hit('bandpass', 2150, .076, .21, 1020);
        bell(pitch(i + 1), .165 - i * .004, .69);
        break;
      }
      case 'sling':
        hit('triangle', 130, .25, .225, 445);
        hit('sine', 400, .16, .123, 115);
        hit('bandpass', 1800, .152, .225, 5100);
        break;
      case 'gem':
        bell(pitch(6), .128, .92);
        bell(pitch(10), .117, 1.04, .076, -pan);
        break;
      case 'blast':
        this.fade(this.duck, .34, .03);
        this.duck.gain.setTargetAtTime(1, t + .27, .29);
        hit('sine', 155, .79, .52, 29, 0, 0);
        hit('lowpass', 5500, .78, .55, 110);
        hit('lowpass', 1100, 1.35, .61, 85, .068, -pan);
        hit('bandpass', 2100, .32, .22, 470, .095);
        for (let i = 0; i < 7; i++) {
          const f = pitch(7 + (i * 3) % 8);
          hit('sine', f, .57, .063, f * .93, .075 + i * .044, rand() * .88);
        }
        break;
      case 'nudge':
        hit('sine', 116, .3, .31, 42);
        hit('lowpass', 660, .36, .38, 180);
        break;
      case 'drain':
        hit(this.harp, pitch(2), .74, .145, pitch(0) / 3);
        hit('lowpass', 660, .43, .24, 115);
        break;
      case 'scene':
      case 'bonus':
      case 'over': {
        const notes = type === 'bonus' ? [0, 2, 3, 5, 7, 8, 10] :
          type === 'scene' ? [0, 3, 6, 8] : [5, 3, 1, 0];
        const step = type === 'over' ? .206 : .093;
        notes.forEach((v, i) => bell(pitch(v), .105, 1.44, i * step, .34 * (i % 2 ? -1 : 1)));
        hit(this.pad, pitch(0) / 2, 1.72, .115, pitch(0) / 2, (notes.length - 1) * step);
        break;
      }
    }
  }
}
