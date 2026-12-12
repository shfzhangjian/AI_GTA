// Three original scores. Each section contains four chords and four bars.
// Melody notation: one eighth note per character, 1 = tonic, a = tenth,
// "-" extends the previous note, "." rests. The gameplay chart is read from
// the same score the synthesizer plays.
const scores = [
  {
    title: '云端序曲',
    bpm: 108,
    key: 60,
    swing: 0,
    sections: [
      ['intro', '1465', '5- 3- 23 5-', '6- -5 4- 3-', '1- 35 6- 8-', '7- -6 5- ..'],
      ['verse', '1345', '35 8- -5 3-', '2- 35 7- 5-', '46 8- -6 4-', '57 9- 87 5-'],
      ['lift', '6245', '68 a- -8 6-', '4- 62 4- -6', '5- 68 a- 98', '7- -5 79 b-'],
      ['boss', '4536', 'a- 89 a8 6-', '9- 75 79 5-', '78 9- a9 75', '68 a- -c a-'],
      ['chorus', '2511', 'b- a8 69 b-', '9- 7- 59 7-', '85 35 8- -9', 'a- -9 8- ..'],
      ['bridge', '4325', '6- 8- b- a-', '9- 7- 5- -3', '4- 6- 98 6-', '7- -6 5- .5'],
      ['lift', '6245', '68 a- -8 6-', '46 9- -8 6-', '58 a- b- 98', '79 b- 97 59'],
      ['boss', '4536', 'a- 89 a8 6-', '9- 75 79 5-', '78 9- a9 75', '68 a- -c a-'],
      ['final', '2511', 'b- a8 69 b-', '9- 7- 59 7-', '85 35 8a c-', '8- -- -- ..'],
    ],
  },
  {
    title: '果冻派对',
    bpm: 122,
    key: 63,
    swing: 0.06,
    sections: [
      ['intro', '1625', '5. 58 .a 85', '6- .3 6- .8', '49 .9 86 4.', '57 .9 7- .2'],
      ['verse', '1345', '3. 35 .3 58', '7- 5. 2. 35', '4. 46 .4 68', '7- .5 9- .5'],
      ['lift', '2345', '64 .6 9. 86', '75 .7 a. 97', '86 .8 b. a8', '97 .5 79 .b'],
      ['boss', '4516', 'c. cb .a 86', '9- 79 .b 97', 'a. a8 .5 58', '6- .3 68 .a'],
      ['chorus', '4325', 'b. 86 .8 ab', 'a. 75 .7 9a', '9. 64 .6 89', '75 .2 5- .7'],
      ['bridge', '6415', '6- -. 86 .3', '4- -. 64 .1', '35 .8 5- 3.', '2- .5 7. 95'],
      ['verse', '2536', '4. 46 .9 64', '5- .2 5. 79', '7. 75 .a 75', '6- .3 6. 8a'],
      ['lift', '2536', '9. 98 .6 49', '7. 75 .2 57', '5. 57 .a 97', '68 .a ca .8'],
      ['boss', '4516', 'c. cb .a 86', '9- 79 .b 97', 'a. a8 .5 58', '6- .3 68 .a'],
      ['final', '4511', 'b. ba .8 6b', '97 .9 b. 97', '58 .a ca 85', '8- .. 1. ..'],
    ],
  },
  {
    title: '星夜疾驰',
    bpm: 140,
    key: 57,
    swing: 0,
    sections: [
      ['intro', '6415', '6- 86 -3 56', '4- 64 -1 34', '5- 85 -3 58', '7- 95 -2 57'],
      ['verse', '6425', 'a- -8 6- 38', '6- 45 68 -a', '9- -8 64 26', '7- 5- 79 -5'],
      ['verse', '6415', '68 a- 86 35', '46 8- 64 13', '58 a- c8 53', '57 9- b9 75'],
      ['lift', '2345', '46 9- 86 9-', '57 a- 97 a-', '68 b- a8 b-', '79 b- 97 59'],
      ['boss', '4563', 'c- cb a8 6a', 'b- ba 97 5b', 'ca 8a c- -8', '79 ab a9 75'],
      ['chorus', '4516', '68 ac ba 86', '79 bd b9 75', '8a ec a8 58', 'a- c- 86 -3'],
      ['bridge', '3425', '5- -3 27 -5', '6- -4 38 -6', '9- -8 64 -6', '7- -9 57 95'],
      ['verse', '6415', '68 a- ca 86', '46 8- ba 86', '58 a- ec 85', '57 9- db 97'],
      ['lift', '2345', '49 6b 98 69', '5a 7c a9 7a', '6b 8c ba 8b', '79 bd b9 7b'],
      ['boss', '4563', 'c- cb a8 6a', 'b- ba 97 5b', 'ca 8a c- -8', '79 ab a9 75'],
      ['final', '4566', '68 ac ba 86', '79 bd b9 75', '68 ac ec a8', '6- -- -- ..'],
    ],
  },
];

const scale = [0, 2, 4, 5, 7, 9, 11];
const voicings = [[], [-2, 1, 2, 3], [-1, 1, 2, 4], [-2, 0, 2, 3], [-1, 1, 4, 5], [-2, 0, 2, 4], [-1, 1, 3, 5]];

function arrange({ title, bpm, key, swing, sections }, style) {
  const events = [],
    pattern = [],
    bosses = [];
  function pitch(n) {
    return key + scale[(((n - 1) % 7) + 7) % 7] + 12 * Math.floor((n - 1) / 7);
  }
  const eighth = (i) => i / 2 + (i % 2) * swing;
  sections.forEach(([part, harmony, ...bars], section) => {
    const hook = part === 'boss' || part === 'chorus' || part === 'final';
    if (part === 'boss') bosses.push(section * 16);
    bars.forEach((score, bar) => {
      const start = section * 16 + bar * 4;
      const final = part === 'final' && bar === 3;
      const quiet = part === 'bridge' || (part === 'intro' && bar < 2);
      const lifting = part === 'lift';
      const root = Number(harmony[bar]);
      const chord = voicings[root].map(pitch);
      const add = (at, instrument, note, length, level, pan = 0) =>
        events.push({ beat: start + at, instrument, note, length, level, pan });
      const drum = (at, name, level, pan) => add(at, name, null, 0, level, pan);

      const melody = score.replace(/ /g, '');
      for (let i = 0; i < 8; i++) {
        if (melody[i] === '-' || melody[i] === '.') continue;
        const note = pitch(parseInt(melody[i], 16));
        const at = eighth(i);
        let next = i + 1;
        while (melody[next] === '-') next++;
        const duration = eighth(next) - at;
        const accent = i === 0 || i === 4 || duration > 1;
        const level = (accent ? 0.205 : 0.17) * (hook ? 1.1 : 1);
        pattern.push({ beat: start + at, note, accent });
        add(at, ['celesta', 'marimba', 'neon'][style], note, duration * 0.89, level);
        if ((hook && i % 2 === 0) || (accent && quiet) || (final && i === 0))
          add(at, 'crystal', note + 12, duration, 0.075, -0.2);
      }

      // Alternating electric piano chords, syncopated stabs and held pads.
      const stabs =
        quiet || final
          ? [0]
          : [
              [0, 1.5, 2.5],
              [0, eighth(3), eighth(5), eighth(7)],
              [0, 1.5, 3],
            ][style];
      stabs.forEach((at, n) =>
        chord.forEach((note, i) => {
          const duration = final ? 2.7 : quiet ? 3.4 : style === 1 ? 0.32 : n ? 0.5 : 1.1;
          add(at + 0.012 * i, 'keys', note, duration, n ? 0.053 : 0.064, i % 2 ? 0.45 : -0.45);
          if (!n && (hook || lifting || quiet)) add(at, 'pad', note, final ? 2.5 : 3.7, 0.038, (i - 1.5) * 0.4);
        }),
      );

      let low = pitch(root - 14);
      if (low < 34) low += 12;
      const bass =
        quiet || final
          ? [[0, 0, final ? 2.5 : 1.7]]
          : [
              [
                [0, 0, 1.2],
                [1.5, 7, 0.36],
                [2, 0, 0.8],
                [3.5, 12, 0.38],
              ],
              [
                [0, 0, 0.7],
                [1, 12, 0.35],
                [eighth(3), 0, 0.35],
                [eighth(5), 7, 0.4],
                [3, 12, 0.3],
                [eighth(7), 7, 0.25],
              ],
              [
                [0, 0, 0.38],
                [0.5, 0, 0.42],
                [1.5, 12, 0.4],
                [2, 0, 0.38],
                [2.5, 0, 0.42],
                [3.5, 7, 0.39],
              ],
            ][style];
      bass.forEach(([at, interval, len]) => add(at, 'bass', low + interval, len, interval ? 0.182 : 0.224));

      if (!bar && (hook || lifting)) drum(0, 'crash', 0.105, -0.35);
      if (final) {
        drum(0, 'kick', 0.4);
        drum(0, 'crash', 0.135, 0.25);
        return;
      }
      if (hook || lifting || style === 2) {
        for (let i = 1; i < 8; i += 2) {
          const n = chord[([2, 3, 1, 3][(i - 1) / 2] + bar) % 4];
          add(eighth(i), 'crystal', n + 12, 0.34, hook ? 0.067 : 0.046, i % 4 === 1 ? -0.53 : 0.53);
        }
      }
      if (part === 'intro' && bar === 0) return;
      const kicks = quiet
        ? [0]
        : hook || (style === 2 && !lifting)
          ? [0, 1, 2, 3]
          : [
              [0, 2, 2.5],
              [0, eighth(3), 2, eighth(5)],
              [0, 2.5],
            ][style];
      kicks.forEach((at) => drum(at, 'kick', at % 1 ? 0.285 : 0.412));
      const fill = bar === 3 && (hook || lifting || part === 'intro');
      for (let i = 0; i < 8; i++) {
        const at = eighth(i);
        if (quiet && i % 2 === 0) continue;
        drum(at, hook && i % 2 ? 'open' : 'hat', i % 2 ? 0.075 : 0.038, 0.33);
        if (!quiet && (i === 2 || i === 6)) {
          drum(at, 'snare', 0.231);
          if (hook || style === 1) drum(at + 0.018, 'clap', 0.155, -0.15);
        }
        if (style === 1 && (i === 3 || i === 7)) drum(at, 'tick', 0.105, -0.52);
      }
      if (fill) {
        drum(3.5, 'snare', 0.13, -0.15);
        drum(3.75, 'snare', 0.174, 0.15);
        if (lifting) drum(2, 'rise', 0.125);
      }
    });
  });
  events.sort((a, b) => a.beat - b.beat);
  return { info: { title, bpm, pattern, beats: sections.length * 16, bosses }, events };
}

const arrangements = scores.map(arrange);
export const songs = arrangements.map((a) => a.info);

// Generate a small bank of reusable instrument samples. Pitches are shifted
// by the audio device, keeping the render loop free of synthesis work.
const tau = Math.PI * 2;
const { sin, exp } = Math;
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const bases = { celesta: 72, marimba: 72, neon: 72, crystal: 84, keys: 60, pad: 60, bass: 40, bell: 84 };
function instrument(context, name) {
  const rate = 32000;
  const f = tau * hz(bases[name] || 60);
  let seed = 38763;
  let previous = 0,
    smooth = 0;
  function noise() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2147483648 - 1;
  }
  function bright() {
    const sample = noise(),
      high = sample - previous;
    previous = sample;
    return high * 0.55;
  }
  function air() {
    smooth += (noise() - smooth) * 0.18;
    return smooth * 2.3;
  }
  function wave(length, attack, fn) {
    const buffer = context.createBuffer(1, Math.ceil(length * rate), rate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / rate;
      data[i] = fn(t, t * f) * Math.min(1, t / attack, (length - t) * 55);
    }
    return buffer;
  }
  switch (name) {
    case 'celesta':
      return wave(
        1.9,
        0.004,
        (t, x) =>
          (0.71 * sin(x) + 0.12 * sin(1.003 * x)) * exp(-2.7 * t) +
          0.24 * sin(2 * x) * exp(-5 * t) +
          0.23 * sin(4.01 * x) * exp(-16 * t) +
          0.09 * sin(6.83 * x) * exp(-31 * t),
      );
    case 'marimba':
      return wave(
        1.6,
        0.003,
        (t, x) =>
          0.9 * sin(x + exp(-70 * t)) * exp(-4.4 * t) +
          0.38 * sin(3.96 * x) * exp(-21 * t) +
          0.11 * sin(3 * x) * exp(-4 * t) +
          0.2 * sin(10.1 * x) * exp(-52 * t),
      );
    case 'neon':
      return wave(2.0, 0.008, (t, x) => {
        x += 0.31 * sin(t * 32) * Math.min(1, t * 3);
        return (
          (0.46 * sin(x) +
            0.165 * sin(x * 0.995) +
            0.165 * sin(x * 1.005) +
            0.18 * sin(2 * x) +
            0.155 * sin(3 * x) +
            0.07 * sin(5 * x)) *
          exp(-1.25 * t)
        );
      });
    case 'keys':
      return wave(
        2.9,
        0.006,
        (t, x) =>
          (0.66 * sin(x + 0.5 * exp(-10 * t) * sin(2 * x)) + 0.32 * sin(1.002 * x)) * exp(-2.6 * t) +
          0.23 * sin(2 * x) * exp(-5 * t) +
          0.15 * sin(4.003 * x) * exp(-17 * t),
      );
    case 'pad':
      return wave(
        3.65,
        0.15,
        (t, x) =>
          (0.47 * sin(x) +
            0.19 * sin(x * 0.994) +
            0.19 * sin(x * 1.006) +
            0.14 * sin(x * 2.002) +
            0.09 * sin(3 * x)) *
          exp(-0.5 * t),
      );
    case 'bass':
      return wave(1.85, 0.005, (t, x) => {
        x += 0.45 * (1 - exp(-68 * t));
        return (
          (0.71 * sin(x) + 0.28 * sin(2 * x) + 0.14 * sin(3 * x)) * exp(-1.1 * t) +
          0.135 * sin(5 * x) * exp(-19 * t)
        );
      });
    case 'crystal':
      return wave(1.0, 0.004, (t, x) => (0.8 * sin(x) + 0.21 * sin(2 * x) + 0.1 * sin(3 * x)) * exp(-8 * t));
    case 'bell':
      return wave(
        0.85,
        0.003,
        (t, x) =>
          (0.68 * sin(x) + 0.25 * sin(1.005 * x)) * exp(-7.4 * t) +
          0.36 * sin(2.002 * x) * exp(-12 * t) +
          0.21 * sin(3 * x) * exp(-22 * t),
      );
    case 'kick':
      return wave(
        0.53,
        0.001,
        (t) => sin(tau * (51 * t + 2.7 * (1 - exp(-67 * t)))) * exp(-10 * t) + 0.22 * bright() * exp(-130 * t),
      );
    case 'snare':
      return wave(
        0.32,
        0.001,
        (t) =>
          0.7 * sin(tau * (188 * t + 0.42 * (1 - exp(-80 * t)))) * exp(-23 * t) + 0.59 * noise() * exp(-16 * t),
      );
    case 'clap':
      return wave(
        0.26,
        0.001,
        (t) => (noise() + 0.4 * bright()) * (t < 0.033 ? exp(-160 * (t % 0.011)) : exp(-22 * (t - 0.033))),
      );
    case 'open':
    case 'hat':
    case 'crash': {
      const decay = { crash: 4.3, open: 17, hat: 57 }[name];
      return wave(
        6 / decay,
        0.001,
        (t) => (bright() + 0.15 * sin(tau * 6520 * t) * sin(tau * 927 * t)) * exp(-decay * t),
      );
    }
    case 'tick':
      return wave(0.14, 0.001, (t) => sin(tau * 880 * t + 0.7 * sin(tau * 1533 * t)) * exp(-45 * t));
    case 'rise':
      return wave(0.89, 0.25, (t) => (air() * 0.8 + bright() * t) * t);
    case 'jump':
      return wave(
        0.255,
        0.008,
        (t) => sin(tau * (250 * t + 1140 * t * t)) * exp(-11 * t) + 0.47 * air() * exp(-14 * t),
      );
    case 'hit':
      return wave(
        0.39,
        0.003,
        (t) => (0.87 * sin(tau * (55 * t + 7 * (1 - exp(-25 * t)))) + 0.62 * air()) * exp(-9 * t),
      );
    case 'boost':
      return wave(0.95, 0.17, (t) => (air() + 0.23 * sin(tau * (160 * t + 500 * t * t))) * exp(-4.6 * (t - 0.17)));
    case 'boss':
      return wave(0.72, 0.012, (t) => {
        const phase = tau * (182 * t - 62 * t * t);
        return (
          (sin(phase) + 0.4 * sin(2 * phase) + 0.22 * sin(3 * phase)) * (0.45 + 0.44 * sin(28 * t)) * exp(-1.6 * t)
        );
      });
    case 'click':
      return wave(0.12, 0.003, (t) => sin(tau * (550 * t + 970 * t * t)) * exp(-38 * t));
  }
}

function gain(context, level, output) {
  const node = context.createGain();
  node.gain.value = level;
  node.connect(output);
  return node;
}

// The game reads beat() from the audio clock, never from animation frames.
// Keep a short scheduling window ahead of the current beat, including when an
// audition wraps. On pause discard that window and re-seek precisely on resume.
export class Music {
  constructor() {
    this.cache = new Map();
    this.channel = [0.84, 0.86];
    this.index = 0;
    this.position = 0;
    this.running = false;
  }

  _unlock() {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return;
    if (!this.ctx) {
      const c = (this.ctx = new Audio());
      const master = c.createDynamicsCompressor();
      master.threshold.value = -10;
      master.knee.value = 7;
      master.ratio.value = 4;
      master.attack.value = 0.003;
      master.release.value = 0.17;
      // Leave a little peak headroom when a pickup and a boss effect coincide.
      master.connect(gain(c, 0.86, c.destination));
      this.buses = this.channel.map((v) => gain(c, v, master));
    }
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
  }

  setVolume(music, effects) {
    this.channel = [music, effects].map((v) => Math.max(0, Math.min(1, Number(v))));
    this.buses?.forEach((node, i) => node.gain.setTargetAtTime(this.channel[i], this.ctx.currentTime, 0.015));
  }

  _now() {
    return this.ctx ? this.ctx.currentTime : performance.now() / 1000;
  }
  beat() {
    return this.running ? (this._now() - this.origin) / this.step : this.position;
  }

  start(index, preview = false) {
    this.stop();
    this.index = index;
    this.preview = preview;
    this.position = preview ? 0 : -4;
    this.step = 60 / songs[index].bpm;
    this.resume();
  }

  resume() {
    if (this.running || !this.step) return;
    this._unlock();
    this.origin = this._now() - this.position * this.step;
    this.running = true;
    if (!this.ctx) return;
    const c = this.ctx;
    this.out = gain(c, 1, this.buses[0]);
    // A dotted-eighth echo on the lead, with a high-frequency rolloff.
    this.echo = c.createDelay(1);
    this.echo.delayTime.value = 0.75 * this.step;
    const tone = c.createBiquadFilter();
    tone.frequency.value = 3600;
    this.echo.connect(tone);
    tone.connect(gain(c, 0.19, this.out));

    const { beats } = songs[this.index];
    this.cycle = this.preview ? Math.floor(this.position / beats) * beats : 0;
    this.cursor = 0;
    this.timer = setInterval(() => this._pump(), 75);
    this._pump();
  }

  pause() {
    if (!this.running) return;
    this.position = this.beat();
    this.running = false;
    clearInterval(this.timer);
    if (this.out) {
      const out = this.out;
      out.gain.setTargetAtTime(0, this.ctx.currentTime, 0.005);
      setTimeout(() => out.disconnect(), 60);
      this.out = this.echo = null;
    }
  }

  stop() {
    this.pause();
    this.position = 0;
    this.step = 0;
  }

  _pump() {
    const { events, info } = arrangements[this.index];
    const now = this._now();
    while (true) {
      if (this.cursor === events.length) {
        if (!this.preview) {
          clearInterval(this.timer);
          return;
        }
        this.cycle += info.beats;
        this.cursor = 0;
      }
      const e = events[this.cursor];
      const time = this.origin + (this.cycle + e.beat) * this.step;
      if (time > now + 0.66) return;
      this.cursor++;
      const held = e.length * this.step;
      if (time + Math.max(held, 0.065) < now) continue;
      this._play(e.instrument, time, e.note, held, e.level, e.pan, false);
    }
  }

  _play(name, time, note, held, level, pan, effect) {
    const c = this.ctx;
    if (!this.cache.has(name)) this.cache.set(name, instrument(c, name));
    const buffer = this.cache.get(name);
    const speed = bases[name] ? 2 ** ((note - bases[name]) / 12) : 1;
    const offset = Math.max(0, c.currentTime - time);
    if (offset * speed >= buffer.duration || (held && offset > held)) return;
    const source = c.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = speed;
    let bus = effect ? this.buses[1] : this.out;
    if (pan && c.createStereoPanner) {
      const stereo = c.createStereoPanner();
      stereo.pan.value = pan;
      stereo.connect(bus);
      bus = stereo;
    }
    const volume = gain(c, level, bus);
    if (!effect && ['celesta', 'marimba', 'neon'].includes(name)) volume.connect(this.echo);
    source.connect(volume);
    source.start(time + offset, offset * speed);
    if (held) {
      const release = name === 'bass' ? 0.018 : 0.049;
      volume.gain.setTargetAtTime(0, time + held, release);
      source.stop(time + held + release * 6);
    }
  }

  fx(type, note) {
    if (!this.channel[1]) return;
    this._unlock();
    if (!this.ctx) return;
    const now = this._now();
    const tonic = scores[this.index].key;
    const pitch = Number.isFinite(note) ? note : tonic + 7;
    const high = pitch < 76 ? pitch + 12 : pitch;
    const play = (id, level, n, delay = 0, pan = 0) => this._play(id, now + delay, n, 0, level, pan, true);
    switch (type) {
      case 'pickup':
        play('bell', 0.163, high);
        break;
      case 'balloon':
        play('jump', 0.105);
        play('bell', 0.174, high);
        play('bell', 0.112, high + 12, 0.108, 0.28);
        break;
      case 'candy':
        play('marimba', 0.195, pitch);
        play('bell', 0.145, high, 0.058, -0.3);
        play('bell', 0.082, high + 12, 0.134, 0.33);
        break;
      case 'boost':
        play('boost', 0.205);
        [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => play('bell', 0.135, tonic + n, i * 0.044));
        break;
      case 'finish':
        [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => play('celesta', 0.21, tonic + n, i * 0.084));
        [0, 4, 7, 12].forEach((n) => play('keys', 0.122, tonic + n, 0.504));
        play('crash', 0.1, null, 0.504);
        break;
      case 'count':
        play('tick', 0.23);
        break;
      case 'jump':
        play('jump', 0.173);
        break;
      case 'click':
        play('click', 0.133);
        break;
      case 'hit':
        play('hit', 0.31);
        break;
      case 'boss':
        play('boss', 0.219);
        break;
    }
  }
}
