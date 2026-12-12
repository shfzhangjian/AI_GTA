// All three scores use 32 four-beat bars. Times in the score are sixteenths.
// Chord voicings are MIDI pitch numbers, starting with the bass note.
import {tracks} from './rhythm.js';
const HARMONY = [
  [
    [40, 55, 59, 62, 66], [36, 55, 59, 62, 64], [31, 55, 59, 62, 69], [38, 54, 57, 62, 64],
    [40, 55, 59, 62, 66], [33, 55, 57, 60, 64], [36, 55, 59, 62, 64], [35, 54, 57, 59, 63]
  ],
  [
    [38, 54, 57, 61, 64], [37, 52, 56, 59, 64], [30, 52, 57, 61, 68], [40, 56, 59, 61, 64],
    [38, 54, 57, 61, 64], [33, 52, 57, 61, 64], [35, 54, 57, 61, 62], [37, 53, 56, 59, 61]
  ],
  [
    [38, 53, 57, 62, 64], [34, 53, 57, 58, 62], [31, 53, 55, 58, 62], [33, 52, 55, 57, 61],
    [38, 53, 57, 62, 65], [34, 53, 57, 58, 62], [36, 52, 55, 60, 64], [33, 52, 55, 57, 61]
  ]
];

// Each phrase contains [onset, pitch, duration] triplets. The B sections
// answer the same motif on a different harmony.
const HOOK = [
  [
    [0,71,2, 3,74,1, 4,76,3, 8,79,1, 10,76,2, 13,74,2],
    [0,71,3, 4,67,2, 7,69,1, 8,71,2, 11,74,1, 14,76,2],
    [0,79,3, 4,78,2, 7,74,3, 11,71,1, 14,69,2],
    [0,69,3, 4,66,2, 7,69,1, 8,74,4, 14,69,1],
    [0,71,2, 3,74,1, 4,76,3, 8,79,1, 10,83,2, 13,81,2],
    [0,79,2, 3,76,3, 7,72,1, 8,71,2, 12,69,3],
    [0,67,2, 3,71,2, 6,74,2, 8,76,3, 12,74,1, 14,71,1],
    [0,69,2, 3,71,1, 4,75,3, 8,78,2, 11,75,1, 14,71,2]
  ],
  [
    [0,78,5, 6,76,2, 9,73,4, 14,69,2],
    [0,68,5, 7,71,2, 10,73,5],
    [0,69,3, 4,73,2, 7,76,5, 14,73,2],
    [0,71,6, 9,68,3, 13,64,2],
    [0,66,4, 6,69,3, 10,73,2, 13,76,3],
    [0,80,5, 7,76,4, 13,73,2],
    [0,78,3, 4,76,1, 6,74,4, 11,73,1, 13,71,2],
    [0,68,4, 6,71,2, 9,73,6]
  ],
  [
    [0,74,2, 3,74,1, 4,77,2, 6,76,1, 8,74,2, 11,69,2, 14,72,1],
    [0,70,2, 3,70,1, 4,74,3, 8,77,2, 11,76,1, 13,74,2],
    [0,79,3, 4,77,2, 7,74,2, 10,70,3, 14,67,2],
    [0,69,4, 6,73,2, 8,76,2, 11,79,2, 14,81,1],
    [0,81,2, 3,81,1, 4,77,2, 6,76,1, 8,74,2, 11,69,2, 14,72,1],
    [0,70,2, 3,70,1, 4,74,3, 8,77,2, 11,81,1, 13,82,2],
    [0,84,3, 4,79,2, 7,76,3, 11,72,2, 14,76,2],
    [0,73,2, 3,73,1, 4,76,2, 7,79,2, 10,81,2, 13,73,2]
  ]
];

const TAU = 2 * Math.PI;
const hz = n => 440 * Math.pow(2, (n - 69) / 12);
const clamp = x => Math.max(0, Math.min(1, x));

// One-shot kit. Analytic pitch envelopes keep the kick and snare in phase
// every time the player doubles a beat. Noise is seeded for repeatable mixes.
function makeKit(ctx) {
  let seed = 754323;
  const noise = () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2147483648 - 1);
  function sample(duration, synth) {
    const rate = 44100, length = Math.ceil(duration * rate);
    const audio = ctx.createBuffer(1, length, rate), data = audio.getChannelData(0);
    let lo = 0, mid = 0, hi = 0;
    for (let i = 0; i < length; i++) {
      const x = noise();
      lo += (x - lo) * .07;
      mid += (x - mid) * .38;
      hi += (x - hi) * .7;
      data[i] = synth(i / rate, hi - lo, (x - mid) * 1.25) * Math.min(1, (length - i) / 250);
    }
    return audio;
  }
  const sin = Math.sin, exp = Math.exp;
  return {
    kick: sample(.48, (t, n) => {
      const phase = TAU * (48*t + 3.2*(1-exp(-32*t)) + 1.8*(1-exp(-240*t)));
      return Math.tanh(1.9*sin(phase)*exp(-8.9*t) + .55*n*exp(-205*t));
    }),
    snare: sample(.33, (t,n,h) => {
      const membrane = sin(TAU*(184*t + 1.4*(1-exp(-72*t)))) + .45*sin(TAU*334*t);
      return Math.tanh(.86*membrane*exp(-21*t) + (1.6*n + .55*h)*exp(-14*t));
    }),
    clap: sample(.36, (t,n) => Math.tanh(1.7*n*(t < .032 ? exp(-140*(t%.011)) : .7*exp(-14*(t-.032))))),
    hat: sample(.095, (t,n,h) => (h + .14*n)*exp(-55*t)),
    open: sample(.32, (t,n,h) => (h+.25*n)*exp(-12*t)*Math.min(1, t*800)),
    shaker: sample(.15, (t,n,h) => (n + .55*h)*sin(Math.PI*Math.min(t/.14, 1))**2),
    cymbal: sample(1.92, (t,n,h) => (h+.35*n+.09*sin(TAU*8324*t))*exp(-3*t)),
    air: sample(2.4, (t,n,h) => (n+.42*h)*Math.pow(t/2.4, 2.4)),
    click: sample(.11, (t,n) => (sin(TAU*1280*t)+.17*n)*exp(-42*t))
  };
}

// Oscillator, relative frequency, level and detuning in cents. A separate
// filter envelope gives each instrument its articulation.
const PATCHES = {
  rubber: { osc: [['sine',1,.69,0],['sawtooth',1,.66,0],['square',2,.19,4]], filter:[1650,260,.095,2], env:[.004,.09,.65,.054] },
  sub:    { osc: [['sine',1,.91,0],['sawtooth',1,.48,-4],['triangle',2,.3,3]], filter:[580,180,.19,1], env:[.009,.16,.79,.085] },
  grit:   { osc: [['sine',1,.82,0],['sawtooth',1,.74,-7],['sawtooth',2,.64,7]], filter:[2700,230,.126,3], env:[.003,.1,.73,.046] },
  brass:  { osc: [['sawtooth',1,.56,-8],['sawtooth',1,.53,7],['square',.5,.12,0]], filter:[3900,710,.14,3], env:[.006,.12,.36,.092] },
  velvet: { osc: [['sawtooth',1,.48,-8],['sawtooth',1,.5,7],['triangle',.5,.32,4]], filter:[1450,790,.7,0], env:[.16,.5,.72,.34] },
  bell:   { osc: [['sine',1,.85,0],['sine',3,.25,3],['triangle',2,.24,-7]], filter:[5200,1100,.18,0], env:[.004,.25,.23,.26] },
  lead:   { osc: [['sawtooth',1,.57,-6],['square',1,.33,4],['triangle',2,.36,4]], filter:[4820,1740,.2,2], env:[.007,.14,.68,.078], bend:-52 },
  flute:  { osc: [['triangle',1,.7,-3],['sine',1,.35,7],['sawtooth',2,.23,2]], filter:[2400,1460,.27,1], env:[.04,.19,.76,.18], bend:-70 },
  razor:  { osc: [['sawtooth',1,.62,-11],['sawtooth',1,.6,10],['square',1,.25,1]], filter:[5500,2150,.16,2], env:[.004,.081,.66,.074], bend:62 },
};

function gain(ctx, to, value = 1) {
  const node = ctx.createGain();
  node.gain.value = value;
  node.connect(to);
  return node;
}

function panTo(ctx, to, position) {
  if (!position) return to;
  const panner = ctx.createStereoPanner();
  panner.pan.value = position;
  panner.connect(to);
  return panner;
}

export class SoundEngine {
  constructor() {
    this.volume = .82;
    this.track = 0;
    this.taps = 0;
  }

  get now() { return this.ctx?.currentTime ?? 0; }

  static requestPlayback() {
    // WebKit manages its session separately from the containing app.
    try {
      const session = globalThis.navigator?.audioSession;
      if (session && session.type !== 'playback') session.type = 'playback';
    } catch (e) { console.warn('Web Audio session', e); }
  }

  async unlock() {
    SoundEngine.requestPlayback();
    const fresh = !this.ctx || this.ctx.state === 'closed';
    if (fresh) {
      this._init(new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }));
    }
    // Call resume while still in the button event. WebKit can keep this
    // promise pending on interruption, so always allow a subsequent retry.
    const ctx = this.ctx;
    if (ctx.state !== 'running') {
      let timeout;
      try {
        await Promise.race([ctx.resume(), new Promise((_, reject) => {
          timeout = setTimeout(() => reject(new Error('Audio resume timed out')), 1800);
        })]);
      } finally { clearTimeout(timeout); }
      if (ctx.state !== 'running') throw new Error('Audio context is ' + ctx.state);
    }
  }

  _init(ctx) {
      this.ctx = ctx;
      this.output = gain(ctx, ctx.destination, this.volume);
      // Memoryless soft ceiling. No compressor look-ahead or extra input lag.
      this.mix = ctx.createWaveShaper();
      this.mix.curve = Float32Array.from({length:4097}, (_, i) => .79*Math.tanh(1.72*(i/2048 - 1)));
      this.mix.connect(this.output);
      this.kit = makeKit(ctx);
  }

  setVolume(value) {
    this.volume = clamp(value);
    if (this.output) this.output.gain.setTargetAtTime(this.volume, this.now, .012);
  }

  select(index) {
    if (this.track !== index) {
      this.stop();
      this.track = index;
      this.taps = 0;
    }
  }

  get beat() { return 60 / tracks[this.track].bpm; }

  // Each transport has its own returns so restarting cannot leak old echoes.
  _bus() {
    if (this.bus) return;
    const ctx = this.ctx;
    this.bus = gain(ctx, this.mix, .56);
    this.duck = gain(ctx, this.bus);
    this.send = gain(ctx, this.duck);
    const delayL = ctx.createDelay(), delayR = ctx.createDelay();
    delayL.delayTime.value = this.beat * .75;
    delayR.delayTime.value = this.beat * .5;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 3400;
    this.send.connect(filter);
    filter.connect(delayL);
    delayL.connect(gain(ctx, panTo(ctx, this.duck, -.65), .23));
    delayL.connect(delayR);
    delayR.connect(gain(ctx, panTo(ctx, this.duck, .65), .13));
    delayR.connect(gain(ctx, filter, .28));
    this.feedback = delayR;
  }

  start(index, when = this.now, offsetSeconds = 0) {
    this.stop();
    this.select(index);
    this._bus();
    this.epoch = when - offsetSeconds;
    if (tracks[index].buffer) {
      this._file(tracks[index], when, offsetSeconds);
      return;
    }
    const step = this.beat / 4;
    let i = offsetSeconds > 0 ? Math.ceil(offsetSeconds / step - 1e-6) : -16;
    const schedule = () => {
      const now = this.now;
      while (i < 512 && this.epoch + i * step <= now + .65) {
        const t = this.epoch + i * step;
        if (t >= now - .045) {
          if (i < 0) {
            if (i % 4 === 0) this._drum('click', t, .45, i === -4 ? 1.5 : 1);
          } else this._step(i, t);
        }
        i++;
      }
      if (i >= 512) clearInterval(this.timer);
    };
    this.timer = setInterval(schedule, 40);
    schedule();
  }

  // Import the selected region on the same sample clock as the countdown,
  // hit sounds and note judgements. No HTML media timer or network stream.
  _file(song, when, elapsed) {
    const now = this.now;
    if (elapsed === 0) {
      for (let i = 4; i > 0; i--) {
        const time = when - this.beat*i;
        if (time >= now) this._drum('click', time, .45, i === 1 ? 1.5 : 1);
      }
    }
    const region = song.loopBeats * this.beat;
    const source = this.ctx.createBufferSource();
    source.buffer = song.buffer;
    source.loop = true;
    source.loopStart = song.offset;
    source.loopEnd = song.offset + region;
    source.connect(gain(this.ctx, this.bus, song.gain));
    const played = elapsed + Math.max(0, now - when);
    source.start(Math.max(now,when), song.offset + (played % region));
    this.fileSource = source;
  }

  // Two bars repeat, but the callback sees a continuous beat index so a
  // newly recorded pad can wait until the next pass before sounding.
  jam(index, when, getLane) {
    this.stop();
    this.select(index);
    this._bus();
    this.epoch = when;
    this.looping = true;
    const beat = this.beat;
    let i = 0;
    const schedule = () => {
      const now = this.now;
      while (when + i * beat <= now + .065) {
        const t = when + i * beat;
        const lane = getLane(i);
        const pos = i++ % 8;
        if (t < now - .08) continue;
        this._jamBeat(index, t, pos, lane);
      }
    };
    this.timer = setInterval(schedule, 16);
    schedule();
  }

  _jamBeat(index, t, pos, lane) {
    const beat = this.beat;
    const chord = HARMONY[index][pos < 4 ? 0 : 1];
    if (pos % 4 === 0) {
      for (let n=1; n<=4; n++) {
        this._note('velvet', t, chord[n], beat * 3.62, .063, n%2 ? -.43 : .43, this.duck);
      }
    }
    if (pos % 2 === 0) {
      this._drum('kick', t, .37, [1,.93,1.12][index]);
      this._note('sub', t, chord[0], beat * .78, .166, 0, this.duck);
    } else {
      this._drum('clap', t, .23, 1.23, -.13);
      this._drum('snare', t, .129, 1.11);
    }
    this._drum('hat', t + beat * .5, .096, pos%2 ? 1.16 : .91, .24);
    if (lane >= 0 && lane <= 3) this._playHit(lane, 1, t, chord);
  }

  // Pre-roll one cycle so pads and echoes that cross the loop boundary are
  // already audible at sample zero. Export is independent of the live mixer.
  static async renderJam(index, lanes) {
    const player = new SoundEngine();
    player.select(index);
    const rate = 48000, length = Math.round(8 * player.beat * rate);
    const ctx = new OfflineAudioContext(2, 2 * length, rate);
    player._init(ctx);
    player._bus();
    for (let n = 0; n < 16; n++)
      player._jamBeat(index, n * player.beat, n % 8, lanes[n % 8]);
    const render = await ctx.startRendering();
    return [0, 1].map(channel => render.getChannelData(channel).subarray(length));
  }

  stop() {
    clearInterval(this.timer);
    this.epoch = undefined;
    this.looping = false;
    if (this.fileSource) {
      this.fileSource.stop(this.now + .025);
      this.fileSource = null;
    }
    if (!this.bus) return;
    const {bus, feedback} = this;
    bus.gain.setTargetAtTime(0, this.now, .004);
    setTimeout(() => { bus.disconnect(); feedback.disconnect(); }, 32);
    this.bus = null;
  }

  _drum(name, t, volume, rate = 1, pan = 0) {
    const ctx = this.ctx, source = ctx.createBufferSource();
    source.buffer = this.kit[name];
    source.playbackRate.value = rate;
    source.connect(gain(ctx, panTo(ctx, this.bus, pan), volume));
    source.start(Math.max(t, 0));
  }

  _note(patch, t, pitch, duration, volume, pan = 0, dest = this.send) {
    const ctx = this.ctx, p = PATCHES[patch];
    const [attack, decay, sustain, release] = p.env;
    const amp = gain(ctx, panTo(ctx, dest, pan), 0);
    const end = t + duration;
    const envelope = amp.gain;
    envelope.setValueAtTime(0, t);
    envelope.linearRampToValueAtTime(volume, t + Math.min(attack, duration * .6));
    envelope.exponentialRampToValueAtTime(volume * sustain, t + Math.min(decay, duration));
    envelope.setValueAtTime(volume * sustain, end);
    envelope.exponentialRampToValueAtTime(.00001, end + release);
    const filter = ctx.createBiquadFilter();
    const [start, low, fall, q] = p.filter;
    filter.frequency.setValueAtTime(start, t);
    filter.frequency.exponentialRampToValueAtTime(low, t + fall);
    filter.Q.value = q;
    filter.connect(amp);
    for (const [wave, ratio, level, detune] of p.osc) {
      const osc = ctx.createOscillator();
      osc.type = wave;
      osc.frequency.value = hz(pitch) * ratio;
      osc.detune.setValueAtTime(detune + (p.bend || 0), t);
      if (p.bend) osc.detune.linearRampToValueAtTime(detune, t + .045);
      osc.connect(gain(ctx, filter, level));
      osc.start(t);
      osc.stop(end + release + .002);
    }
  }

  _step(i, t) {
    const track = this.track, bar = i >> 4, s = i % 16, unit = this.beat * .25;
    const part = bar % 8;
    const closing = bar === 31;
    const chord = HARMONY[track][closing ? (track === 1 ? 2 : 0) : part];
    const breakdown = bar >= 12 && bar < 16;
    const build = bar === 15;
    const drop = bar >= 16 && bar <= 23;
    const bright = drop || bar >= 28;
    const fill = bar % 4 === 3 && s >= 12 && !closing;
    if (closing && s > 12) return;
    if (track === 1 && (s & 1)) t += .13 * unit; // swung sixteenths

    const kick = track === 0 ? s%4 === 0
      : track === 1 ? [0,6,8].includes(s) || (bar%2 && s===11)
      : [0,6,10].includes(s) || (bar%2 ? s===3 : s===8);
    if ((kick && (!breakdown || s === 0 || (build && s < 12))) || (closing && s === 12)) {
      this._drum('kick', t, .91, [1,.93,1.12][track]);
      // Sidechain the music bus to the kick, leaving the live pads responsive.
      const a = this.duck.gain;
      a.setValueAtTime(1, t);
      a.linearRampToValueAtTime(track === 1 ? .55 : .26, t + .009);
      a.exponentialRampToValueAtTime(1, t + unit * (track === 2 ? 1.84 : 1.97));
    }
    if (s%8 === 4 && (!breakdown || build || s === 12)) {
      this._drum('snare', t, [.45,.49,.68][track], [1.05,.89,1.18][track]);
      this._drum('clap', t + .012, track === 0 ? .4 : .24, .94, -.14);
      this._drum('clap', t + .019, .16, 1.12, .29);
    }
    if (build && s%4 || fill && (s === 14 || s === 15)) {
      this._drum('snare', t, build ? .09 + .026*s : .23, .94 + .019*s, .25*Math.sin(s));
    }
    if (!breakdown && !(closing && s === 12)) {
      if (s%4 === 2) this._drum(track === 0 ? 'open' : 'hat', t, .185, track === 1 ? .86 : 1.1, .21);
      else if (s%2 === 0 || track === 2) this._drum('hat', t, s%2 ? .066 : .106, 1.14, -.2);
      if ((bright || track === 1) && s%2) this._drum('shaker', t, s%4 === 1 ? .048 : .085, 1.22, -.42);
      if (track === 2 && (s === 7 || (s === 13 && bar%2))) this._drum('snare', t, .136, 1.26, .3);
    }
    if (s === 0 && (bar%4 === 0 || closing)) this._drum('cymbal', t, .22, 1.04, .12);
    if (s === 0 && bar%4 === 3 && !closing) this._drum('air', t, build ? .45 : .23, 2.4/(16*unit), -.18);

    // The bass rhythm makes space for the kicks. Pickups alternate between
    // the root, its octave and a nearby tone from the current voicing.
    const bass = [
      [0,2,6,9,10,14,15], [0,3,6,8,11,14], [0,2,5,6,8,10,13,15]
    ][track];
    if ((bass.includes(s) && (!breakdown || s === 0)) || (closing && s === 12)) {
      const root = chord[0], high = [3,6,9,13,15].includes(s);
      const pitch = s === 14 && bar%2 === 0 ? root + 7 : root + (high ? 12 : 0);
      const next = bass.find(n => n > s) ?? 16;
      const len = (breakdown ? 7 : (next-s) * .83) * unit;
      this._note(['rubber','sub','grit'][track], t, pitch, len, high ? .275 : .397, 0, this.duck);
    }
    if (s === 0 && (track === 1 || breakdown || bright || bar < 4)) {
      for (let n=1; n<=4; n++) this._note('velvet', t, chord[n], unit * 14.7,
        track === 1 ? .095 : .071, n%2 ? -.45 : .45, this.duck);
    }
    const stab = [[0,3,6,10,14], [0,7,10], [0,3,6,11]][track].includes(s);
    if ((stab && !breakdown) || (closing && s === 12)) {
      for (let n=1; n<=4; n++) this._note(track === 1 ? 'bell' : 'brass', t+(n-1)*.004,
        chord[n], unit * (track === 1 ? 3.1 : 1.44), s === 3 ? .077 : .114, n%2 ? -.35 : .34);
    }
    if ((breakdown || track === 2 || bright) && !(s%2)) {
      const arp = chord[[1,3,2,4,2,3,4,3][s>>1]];
      this._note('bell', t, arp + (s >= 12 ? 24 : 12), unit * 1.13, breakdown ? .152 : .069, s%4 ? -.48 : .48);
    }
    if (closing) {
      if (s === 0 || s === 8 || s === 12) this._note('lead', t, chord[0]+36+(s===8 ? 7 : 0), unit*3.2, .2);
    } else if (!build) {
      const phrase = HOOK[track][part];
      for (let k=0; k<phrase.length; k+=3) {
        if (phrase[k] !== s) continue;
        const stripped = bar < 4 || breakdown || (bar >= 24 && bar < 28);
        if (stripped && s%2) continue;
        const pitch = phrase[k+1], len = phrase[k+2] * unit * .92;
        const patch = stripped ? 'bell' : ['lead','flute','razor'][track];
        this._note(patch, t, pitch, len, stripped ? .173 : .245, .024);
        if (bright) this._note('brass', t, pitch-12, len, .126, -.18);
      }
    }
  }

  hit(lane, strength = 1) {
    if (!this.ctx) return this.unlock().then(() => this.hit(lane, strength));
    if (strength <= 0) return;
    this._bus();
    const t = this.now;
    if (tracks[this.track].buffer) {
      // No fixed-pitch chords against an unknown musical key.
      this._drum(['kick','clap','open','cymbal'][lane], t, [.30,.21,.14,.09][lane]*strength, 1.2);
      return;
    }
    const bar = this.epoch == null ? Math.floor(this.taps++ / 4)
      : Math.floor(Math.max(0, t-this.epoch + this.beat*.24) / (4*this.beat));
    const part = this.looping ? bar%2 : bar === 31 ? (this.track === 1 ? 2 : 0) : bar%8;
    this._playHit(lane, strength, t, HARMONY[this.track][part]);
  }

  _playHit(lane, strength, t, chord) {
    const v = Math.min(1.3, strength);
    const step = this.beat/4;
    if (lane === 0) {
      this._drum('kick', t, .61*v, 1.22);
      this._note('rubber', t, chord[0]+12, step*1.7, .45*v, -.14, this.bus);
    } else if (lane === 1) {
      this._drum('snare', t, .63*v, 1.36);
      this._drum('clap', t+.017, .48*v, .88, .24);
      this._note('bell', t, chord[1]+12, .065, .24*v, .18, this.bus);
    } else if (lane === 2) {
      this._drum('open', t, .16*v, 1.6);
      for (let n=1; n<=4; n++) {
        this._note('bell', t+(n-1)*step*.48, chord[n]+12, step, .3*v, -.6+.24*n, this.bus);
      }
    } else if (lane === 3) {
      this._drum('cymbal', t, .21*v, 1.8, -.4);
      for (let n=1; n<=4; n++) {
        this._note('brass', t+(4-n)*.022, chord[n]+12, step*1.48, .21*v, -.88+.36*n, this.bus);
      }
    }
  }
}
