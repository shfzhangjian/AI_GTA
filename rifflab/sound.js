// Local instrument rack. All "when" and "duration" values are AudioContext seconds.
(() => {
  'use strict';
  const tau = 2 * Math.PI;
  const clamp = value => Math.max(0, Math.min(1, value));
  const defaults = { master: .84, backing: .8, guide: .72, player: .91, click: .65 };
  const amps = {
    clean:  { drive: 1.15, mids: -2, cutoff: 5350, level: .635 },
    crunch: { drive: 3.55, mids:  2, cutoff: 4210, level: .236 },
    drive:  { drive: 10.5, mids:  4, cutoff: 3650, level: .162 }
  };

  function gain(ctx, value = 1) {
    const node = ctx.createGain();
    node.gain.value = value;
    return node;
  }

  function filter(ctx, type, freq, q = .72, db = 0) {
    const node = ctx.createBiquadFilter();
    node.type = type;
    node.frequency.value = Math.min(freq, ctx.sampleRate * .47);
    node.Q.value = q;
    node.gain.value = db;
    return node;
  }

  function shaper(ctx, fn) {
    const node = ctx.createWaveShaper();
    node.curve = Float32Array.from({ length: 4097 }, (_, i) => fn(i / 2048 - 1));
    node.oversample = '2x';
    return node;
  }

  // A damped string mode, computed with a two-sample recurrence. Higher modes die
  // away early, so the sustain warms naturally as the pick transient falls away.
  function partial(samples, rate, hz, amplitude, damping, phase) {
    const w = tau * hz / rate, r = Math.exp(-damping / rate);
    const a = 2 * r * Math.cos(w), b = r * r;
    const end = Math.min(samples.length, Math.ceil(5.8 * rate / damping));
    let prev = amplitude * Math.sin(phase - w) / r, now = amplitude * Math.sin(phase);
    for (let i = 0; i < end; i++) {
      samples[i] += now;
      const next = a * now - b * prev;
      prev = now;
      now = next;
    }
  }

  function stringSample(ctx, midi, string, bass, variation) {
    // Synthesise above the cabinet bandwidth. The browser resamples the result.
    const rate = 24000, f = 440 * 2 ** ((midi - 69) / 12);
    const buffer = ctx.createBuffer(1, 4 * rate, rate);
    const data = buffer.getChannelData(0);
    const pick = (bass ? .255 : .145) + variation * .029 + string * .005;
    const pickup = (bass ? .32 : .196) + .038 * variation;
    const stiffness = bass ? .000036 : .000066 - .000007 * string;
    let energy = 0;
    for (let n = 1; n <= 50 && n * f < 8700; n++) {
      // The plucking point and pickup each notch different harmonics.
      const natural = f * n * Math.sqrt(1 + stiffness * (n * n - 1));
      const shape = Math.sin(Math.PI * pick * n) * Math.sin(Math.PI * pickup * n);
      const strength = shape / n ** (bass ? 1.78 : 1.21);
      const decay = .86 + f * .0008 + .017 * n * n + (natural / 1250) ** 1.8;
      const phase = n * .76 + .12 * Math.sin(2.3 * n + variation);
      partial(data, rate, natural, strength, decay, phase);
      if (n <= 6) {
        // The second vibration plane creates a slow natural shimmer.
        partial(data, rate, natural * 1.00175, .23 * strength, decay * 1.2, phase + 1.1);
      }
      energy += strength * strength;
    }
    const scale = .36 / Math.sqrt(energy);
    let noise = 0;
    for (let i = 0; i < data.length; i++) {
      const t = i / rate;
      let attack = 0;
      if (t < .048) {
        const next = Math.random() * 2 - 1;
        attack = (next - noise) * (bass ? .055 : .18) * Math.exp(-t * 131);
        noise = next;
      }
      data[i] = (data[i] * scale + attack) * Math.min(1, t * 2100);
    }
    return buffer;
  }

  function percussion(ctx, type) {
    const rate = 44100;
    const lengths = { kick: .46, snare: .35, hat: .115, open: .49, crash: 1.7, tick: .068, accent: .085 };
    const buffer = ctx.createBuffer(1, Math.ceil(rate * lengths[type]), rate);
    const data = buffer.getChannelData(0);
    let low = 0, high = 0;
    for (let i = 0; i < data.length; i++) {
      const t = i / rate, white = Math.random() * 2 - 1;
      low += .15 * (white - low);
      high += .76 * (white - high);
      if (type === 'kick') {
        const phase = tau * (51 * t + 2.4 * (1 - Math.exp(-64 * t)));
        data[i] = .88 * Math.tanh(1.6 * Math.sin(phase)) * Math.exp(-13 * t)
          + .3 * white * Math.exp(-360 * t);
      } else if (type === 'snare') {
        const head = Math.sin(tau * (183 * t + .55 * (1 - Math.exp(-90 * t))));
        const rattle = (high - low) * (1 + .5 * Math.sin(tau * 43 * t) * Math.exp(-30 * t));
        data[i] = (.57 * head + .21 * Math.sin(tau * 327 * t)) * Math.exp(-26 * t)
          + .82 * rattle * Math.exp(-16 * t);
      } else if (type === 'tick' || type === 'accent') {
        const hz = type === 'tick' ? 975 : 1530;
        data[i] = (.65 * Math.sin(tau * hz * t) + .3 * Math.sin(tau * hz * 1.62 * t)) * Math.exp(-85 * t);
      } else {
        const decay = type === 'hat' ? 62 : type === 'open' ? 12 : 3.8;
        const metal = Math.sin(tau * 4874 * t) * Math.sin(tau * 2458 * t) * Math.sin(tau * 3680 * t);
        const wash = (type === 'crash' ? .29 : .17) * (high - low);
        data[i] = (2 * (white - high) + .19 * metal + wash) * Math.exp(-decay * t);
      }
      data[i] *= Math.min(1, 3400 * t);
    }
    return buffer;
  }

  class GuitarSound {
    constructor(context) {
      this.ctx = context;
      this.buffers = new Map();
      this.voices = new Set();
      this.strings = new Map();
      this.mix = { ...defaults };
      this.tone = 'crunch';
      this.buses = {};
      this.analyser = context.createAnalyser();
      this.analyser.fftSize = 1024;
      this.analyser.smoothingTimeConstant = .72;
      for (const [name, value] of Object.entries(defaults)) {
        this.buses[name] = gain(context, value * value);
      }
      const { master, backing, guide, player, click } = this.buses;
      for (const bus of [backing, guide, player, click]) bus.connect(master);
      this.backingInput = backing;
      // Preserve dynamics below the knee, keep even a six-string strum in range.
      const ceiling = shaper(context, value => {
        const x = 4 * Math.abs(value);
        return Math.sign(value) * (x <= .54 ? x : .54 + .25 * Math.tanh((x - .54) / .25));
      });
      master.connect(gain(context, .25)).connect(ceiling).connect(this.analyser).connect(context.destination);
      this.guitars = {};
      for (const name of ['player', 'guide', 'backing']) {
        this.guitars[name] = this.amp(name);
      }
      this.roundRobin = 0;
    }

    amp(bus) {
      const ctx = this.ctx, preset = amps[this.tone];
      const input = filter(ctx, 'highpass', 74);
      const mids = filter(ctx, 'peaking', 860, .68, preset.mids);
      const pre = gain(ctx, preset.drive / 6);
      const tubes = shaper(ctx, value => Math.tanh(6 * value + .16) - Math.tanh(.16));
      const cabinet = filter(ctx, 'lowpass', preset.cutoff);
      const volume = gain(ctx, preset.level);
      input.connect(mids).connect(pre).connect(tubes).connect(filter(ctx, 'highpass', 64))
        .connect(filter(ctx, 'peaking', 130, 1, 2)).connect(cabinet)
        .connect(filter(ctx, 'lowpass', 5800)).connect(volume)
        .connect(gain(ctx, bus === 'guide' ? 1.2 : 1)).connect(this.buses[bus]);
      // Short, dark stereo reflections keep the dry signal immediate.
      const room = filter(ctx, 'lowpass', 2850), wet = gain(ctx);
      volume.connect(room);
      wet.connect(this.buses[bus]);
      for (const [time, pan, level] of [[.018, -.7, .12], [.029, .75, .13], [.061, -.46, .08], [.087, .53, .06]]) {
        const delay = ctx.createDelay(.1), panner = ctx.createStereoPanner();
        delay.delayTime.value = time;
        panner.pan.value = pan;
        room.connect(delay).connect(gain(ctx, level)).connect(panner).connect(wet);
      }
      return { input, mids, pre, cabinet, volume, wet };
    }

    setTone(name) {
      if (!Object.hasOwn(amps, name)) return;
      this.tone = name;
      const preset = amps[name], now = this.ctx.currentTime;
      for (const amp of Object.values(this.guitars)) {
        amp.pre.gain.setTargetAtTime(preset.drive / 6, now, .007);
        amp.mids.gain.setTargetAtTime(preset.mids, now, .007);
        amp.cabinet.frequency.setTargetAtTime(preset.cutoff, now, .007);
        amp.volume.gain.setTargetAtTime(preset.level, now, .007);
      }
    }

    setMix(values) {
      for (const name of Object.keys(defaults)) {
        if (!Number.isFinite(values[name])) continue;
        const level = this.mix[name] = clamp(values[name]);
        const param = this.buses[name].gain;
        if (!this.ctx.currentTime) param.value = level * level;
        else param.setTargetAtTime(level * level, this.ctx.currentTime, .006);
      }
    }

    // Share plucks between repetitions. Only keep recent samples on long songs.
    cached(key, make) {
      if (!this.buffers.has(key)) {
        if (this.buffers.size >= 64) this.buffers.delete(this.buffers.keys().next().value);
        this.buffers.set(key, make());
      }
      return this.buffers.get(key);
    }

    voice(buffer, bus, when, level, duration, release, key, rate = 1) {
      if (!(level > 0)) return;
      const ctx = this.ctx, start = Math.max(ctx.currentTime, when);
      const source = ctx.createBufferSource(), envelope = gain(ctx, level);
      source.buffer = buffer;
      source.playbackRate.value = rate;
      source.connect(envelope).connect(bus);
      const voice = { source, envelope, start };
      if (key) {
        const prior = this.strings.get(key);
        if (prior && prior.start < start) this.damp(prior, start, .013);
        this.strings.set(key, voice);
      }
      this.voices.add(voice);
      source.onended = () => {
        source.disconnect();
        envelope.disconnect();
        this.voices.delete(voice);
        if (key && this.strings.get(key) === voice) this.strings.delete(key);
      };
      source.start(start);
      if (duration) {
        const end = start + Math.min(buffer.duration - release - .025, Math.max(.04, duration));
        source.detune.setValueAtTime(10, start);
        source.detune.setTargetAtTime(0, start, .024);
        if (key && key !== 'bass') {
          for (let t = start + .36; t < end + release; t += .045) {
            source.detune.setTargetAtTime(6 * Math.sin((t - start) * 31), t, .032);
          }
        }
        envelope.gain.setTargetAtTime(0, end, release / 6);
        source.stop(end + release);
      }
      return source;
    }

    damp(voice, when, fade) {
      const param = voice.envelope.gain;
      if (voice.start >= when) {
        param.cancelScheduledValues(when);
        param.setValueAtTime(0, when);
        voice.source.stop(when);
        return;
      }
      if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(when);
      else {
        const held = param.value;
        param.cancelScheduledValues(when);
        param.setValueAtTime(held, when);
      }
      param.linearRampToValueAtTime(0, when + fade);
      voice.source.stop(when + fade);
    }

    play(midi, when = this.ctx.currentTime, duration = .8, velocity = 1, bus = 'player', stringIndex = 0) {
      const variant = this.roundRobin++ % 2;
      const sample = this.cached([midi, stringIndex, variant].join('/'),
        () => stringSample(this.ctx, midi, stringIndex, false, variant));
      const key = bus === 'backing' ? undefined : bus + stringIndex;
      const volume = clamp(velocity) * (bus === 'backing' ? .58 : 1);
      return this.voice(sample, this.guitars[bus].input, when, volume, duration, .12, key);
    }

    bass(midi, when, duration, velocity = 1) {
      const sample = this.cached('bass' + midi, () => stringSample(this.ctx, midi, 5, true, 0));
      return this.voice(sample, this.buses.backing, when, .87 * clamp(velocity), duration, .093, 'bass');
    }

    drum(type, when, velocity = 1) {
      const level = { kick: .82, snare: .68, hat: .71, open: .52, crash: .45 }[type];
      if (!level) return;
      const sample = this.cached(type, () => percussion(this.ctx, type));
      const rate = 1 + (Math.random() - .5) * (type === 'kick' ? .02 : .085);
      const key = type === 'hat' || type === 'open' ? 'hat' : undefined;
      return this.voice(sample, this.buses.backing, when, level * clamp(velocity), 0, 0, key, rate);
    }

    click(when, isDownbeat) {
      const type = isDownbeat ? 'accent' : 'tick';
      const sample = this.cached(type, () => percussion(this.ctx, type));
      return this.voice(sample, this.buses.click, when, isDownbeat ? .92 : .7);
    }

    stop() {
      const now = this.ctx.currentTime;
      for (const voice of this.voices) this.damp(voice, now, .009);
      this.strings.clear();
      // Flush the longest reflection even if playback resumes immediately.
      for (const { wet } of Object.values(this.guitars)) {
        const volume = wet.gain.value;
        wet.gain.cancelScheduledValues(now);
        wet.gain.setValueAtTime(volume, now);
        wet.gain.linearRampToValueAtTime(0, now + .009);
        wet.gain.setValueAtTime(0, now + .1);
        wet.gain.linearRampToValueAtTime(1, now + .115);
      }
    }
  }

  window.GuitarSound = GuitarSound;
})();
