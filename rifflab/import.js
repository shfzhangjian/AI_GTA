// Local audio to a playable, one-note-per-beat practice part. No uploads or model downloads.
(() => {
  "use strict";
  const names = "C C# D D# E F F# G G# A A# B".split(" ");
  const open = [64, 59, 55, 50, 45, 40];
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const maxIndex = a => a.reduce((best, x, i) => x > a[best] ? i : best, 0);

  // Reusable radix-2 transform with a Hann window and zero padding.
  function spectrum(size) {
    const real = new Float32Array(size), imag = new Float32Array(size);
    const roots = new Float32Array(size), reverse = new Uint16Array(size);
    const mag = new Float32Array(size / 2), win = new Float32Array(size);
    for (let i = 0; i < size; i++) {
      roots[i] = Math.cos(2 * Math.PI * i / size);
      reverse[i] = (reverse[i >> 1] >> 1) | ((i & 1) * size / 2);
    }
    let last = 0;
    return (audio, start, count) => {
      if (last !== count) {
        for (let i = 0; i < count; i++) win[i] = .5 - .5 * Math.cos(2 * Math.PI * i / count);
        last = count;
      }
      imag.fill(0);
      for (let i = 0; i < size; i++) real[reverse[i]] = i < count ? (audio[start+i] || 0) * win[i] : 0;
      for (let step = 1; step < size; step *= 2) {
        const stride = size / (2 * step);
        for (let base = 0; base < size; base += 2 * step) {
          for (let i = base, k = 0; i < base + step; i++, k += stride) {
            const j = i + step, c = roots[k], s = roots[k + size/4];
            const x = real[j] * c - imag[j] * s, y = real[j] * s + imag[j] * c;
            real[j] = real[i] - x; imag[j] = imag[i] - y;
            real[i] += x; imag[i] += y;
          }
        }
      }
      for (let i = 0; i < mag.length; i++) mag[i] = Math.sqrt(real[i]**2 + imag[i]**2);
      return mag;
    };
  }

  // Spectral flux peaks, with a local threshold so a quiet verse still gets a vote.
  function transients(flux) {
    const events = [];
    const peak = flux[maxIndex(flux)];
    for (let i = 0; i < flux.length; i++) {
      if (flux[i] < peak * .013 || flux[i] <= flux[i-1] || flux[i] < flux[i+1]) continue;
      let sum = 0;
      const a = Math.max(i-32, 0), b = Math.min(i+33, flux.length);
      for (let j = a; j < b; j++) sum += flux[j];
      const mean = sum / (b-a);
      if (flux[i] <= mean * 1.6) continue;
      const prev = events[events.length - 1];
      const weight = Math.sqrt(flux[i] / (mean + peak * .05));
      if (prev && i-prev.frame < 9) {
        if (prev.weight >= weight) continue;
        events.pop();
      }
      events.push({frame:i, weight, rise:flux[i]});
    }
    return events;
  }

  function beatGrid(events, frames, manual) {
    // A narrow pulse train supports interpolated autocorrelation and phase alignment.
    const train = new Float32Array(frames + 2);
    let total = 0;
    for (const {frame, weight} of events) {
      total += weight;
      for (let i = Math.max(0,frame-9); i <= frame+9 && i < frames; i++) {
        train[i] += weight * Math.exp(-.5 * ((i-frame) / 2.4)**2);
      }
    }
    // A sustained tone may only produce edges at the beginning and end.
    if (events.length < 2 || (events.length === 2 && events[1].frame-events[0].frame > 110)) {
      return {bpm:manual || 100, phase:0};
    }
    const bins = new Float64Array(48);
    function candidate(bpm) {
      const period = 6000 / bpm;
      let pairs = 0;
      bins.fill(0);
      for (const {frame, weight} of events) {
        bins[Math.round(frame / period * 48) % 48] += weight;
        for (let k = 1; k <= 8; k *= 2) {
          const i = frame + period * k;
          if (i >= frames) break;
          const r = i - Math.floor(i);
          pairs += weight * ((1-r) * train[Math.floor(i)] + r * train[Math.ceil(i)]) / Math.sqrt(k);
        }
      }
      let strength = 0, phase = 0;
      for (let i = 0; i < 48; i++) {
        let sum = 0;
        for (let k = -5; k <= 5; k++) sum += bins[(i+k+48)%48] * (6 - Math.abs(k))/6;
        if (sum > strength) { strength = sum; phase = i/48; }
      }
      // Reward matching *both* a large fraction of the events and most predicted beats.
      const coverage = strength / total * Math.sqrt(110/bpm);
      const prior = 1 - .13 * Math.log2(bpm/110)**2;
      return {bpm, phase, score:prior * (.13*pairs/total + coverage)};
    }
    let best = candidate(manual || 100);
    if (!manual) {
      for (let i = 120; i <= 372; i++) {
        const trial = candidate(i/2);
        if (trial.score > best.score) best = trial;
      }
      const coarse = best;
      for (let i = -24; i <= 24; i++) {
        const trial = candidate(Math.round(coarse.bpm*100 + i*2)/100);
        if (trial.score > best.score) best = trial;
      }
      if (best.score < coarse.score * 1.025) best = coarse;
      // Recheck the alternate beat division after refinement. For long tracks a
      // fraction of a BPM can move the coarser search off the beat entirely.
      if (best.bpm <= 93 || best.bpm >= 120) {
        const other = candidate(best.bpm <= 93 ? best.bpm*2 : best.bpm/2);
        if (other.score > best.score) best = other;
      }
      // Snap short recordings to a whole BPM only if this changes the end by < 1/24 beat.
      if (Math.abs(Math.round(best.bpm)-best.bpm) * frames < 250) best = candidate(Math.round(best.bpm));
      // Arpeggios often put a quiet eighth note between every accented beat.
      if (best.bpm >= 120 && events.length > 12) {
        const half = candidate(best.bpm/2);
        const accents = [0,0];
        for (const {frame,rise} of events) {
          const beat = frame*best.bpm/6000 - best.phase;
          if (Math.abs(beat-Math.round(beat)) < .16) accents[Math.abs(Math.round(beat)%2)] += rise;
        }
        if (half.score > .88*best.score && Math.max(...accents) > 1.7*Math.min(...accents)) best = half;
      }
    }
    // The spectral rise peaks roughly one analysis hop before the actual attack.
    const phase = best.phase + best.bpm / 6000;
    return {bpm:best.bpm, phase:(phase >= .94 || phase <= .05) ? 0 : phase};
  }

  function readPitch(mag, hzPerBin) {
    const tones = new Float32Array(113), chroma = new Float32Array(12);
    let energy = 0, peak = 0;
    for (let i = 2; i < mag.length-1 && i*hzPerBin < 3400; i++) {
      const a = mag[i-1], b = mag[i], c = mag[i+1];
      energy += b*b;
      if (b <= 0 || b < a || b <= c) continue;
      // Interpolate between bins for low notes whose semitones are only a few Hz apart.
      const offset = .5 * (a-c) / (a-2*b+c);
      const midi = 69 + 12 * Math.log2((i+offset) * hzPerBin / 440);
      const n = Math.round(midi);
      if (n < 28) continue;
      tones[n] = Math.max(tones[n], b * (1 - .6 * (midi-n)**2));
      peak = Math.max(peak,b);
    }
    let score = 0, midi = null;
    for (let n = 28; n <= 88; n++) {
      if (tones[n] < .08 * peak || tones[n] === 0) continue;
      const harmonics = .64*tones[n+12] + .45*tones[n+19] + .3*tones[n+24];
      const evidence = tones[n] + Math.min(1.5*tones[n], 1.35*harmonics);
      // Bass notes help identify a chord, but the learner usually wants the lead.
      const register = n < 40 ? .35 : n < 50 ? .65 : n > 76 ? .38 : 1.1;
      const weight = evidence * register;
      chroma[n%12] += evidence * (n < 40 ? 1.12 : n > 72 ? .28 : 1);
      if (weight > score) { score = weight; midi = n; }
    }
    // Reject broadband percussion. Fill those beats from the estimated chord later.
    if (score*score < energy * .028) { midi = null; chroma.fill(0); }
    if (midi !== null) {
      while (midi < 40) midi += 12;
      while (midi > 76) midi -= 12;
    }
    return {midi, chroma, energy:Math.sqrt(energy)};
  }

  function harmony(pulses, bars) {
    const total = new Float32Array(12);
    const byBar = Array.from({length:bars}, () => new Float32Array(12));
    for (const {beat, chroma, energy} of pulses) {
      if (!energy) continue;
      for (let i = 0; i < 12; i++) {
        const weight = chroma[i] / Math.sqrt(energy);
        total[i] += weight * (beat < 4 || beat >= (bars-1)*4 ? 2 : 1);
        byBar[Math.floor(beat/4)][i] += weight;
      }
    }
    const profiles = [[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88],
                      [6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17]];
    const keys = Array.from({length:24}, (_,i) => i);
    const key = maxIndex(keys.map(k => {
      const template = profiles[+(k>=12)], mean = template.reduce((s,x) => s+x, 0)/12;
      return total.reduce((s,x,i) => s + x*(template[(i+24-k)%12]-mean),0);
    }));
    const scale = key >= 12 ? [0,2,3,5,7,8,10] : [0,2,4,5,7,9,11];
    let prev = key;
    const chords = byBar.map((row,bar) => {
      const sum = row.reduce((s,x) => s+x,0);
      if (sum) prev = maxIndex(keys.map(k => {
        const triad = [k%12, (k + (k>=12 ? 3 : 4))%12, (k+7)%12];
        const fit = triad.every(n => scale.includes((n+24-key)%12));
        return (row[triad[0]] + .82*row[triad[1]] + .74*row[triad[2]]) / sum
          + .15*fit + .065*(k===key) + .02*(k===prev);
      }));
      return {beat:bar*4, name:names[prev%12]+(prev>=12 ? "m" : ""), root:prev%12};
    });
    return {key:names[key%12]+(key>=12 ? " minor" : " major"), chords};
  }

  // Choose a connected path across the neck instead of picking a string in isolation.
  function fingering(notes) {
    let choices = [];
    for (const note of notes) {
      const next = [];
      for (let s = 0; s < 6; s++) {
        const f = note.midi - open[s];
        if (f < 0 || f > 12) continue;
        let cost = choices.length ? Infinity : 0, from = null;
        for (const prev of choices) {
          const shift = prev.f && f ? Math.abs(prev.f-f) : 0;
          const c = prev.cost + Math.abs(prev.s-s)*.7 + shift*.23 + Math.max(0,shift-3);
          if (c < cost) { cost = c; from = prev; }
        }
        next.push({s, f, cost:cost+f*.08+Math.max(0,f-5)*.26, from});
      }
      choices = next;
    }
    let chosen = choices.reduce((a,b) => a.cost < b.cost ? a : b);
    for (let i = notes.length-1; i >= 0; i--) {
      notes[i].s = chosen.s; notes[i].f = chosen.f;
      delete notes[i].midi;
      chosen = chosen.from;
    }
    return notes;
  }

  window.analyseGuitarTrack = async function(buffer, title, {bpm:manual, onProgress, signal} = {}) {
    let time = performance.now();
    const checkpoint = async ratio => {
      if (signal?.aborted) throw new DOMException("已取消分析", "AbortError");
      if (performance.now()-time < 14 && ratio > 0 && ratio < 1) return;
      onProgress?.(ratio);
      if (ratio < 1) await new Promise(done => setTimeout(done, 0));
      if (signal?.aborted) throw new DOMException("已取消分析", "AbortError");
      time = performance.now();
    };
    await checkpoint(0);
    if (!buffer?.numberOfChannels || !(buffer.duration >= .35)) throw new Error("音频过短，请选择至少 0.35 秒的音乐");
    manual = Number(manual) || 0;
    if (manual && (manual < 30 || manual > 300)) throw new Error("请将速度设在 30 至 300 BPM 之间");
    const {duration, sampleRate} = buffer;
    const factor = Math.max(1, Math.round(sampleRate / 8800)), rate = sampleRate / factor;
    const left = buffer.getChannelData(0), right = buffer.getChannelData(Math.min(buffer.numberOfChannels-1,1));
    const mono = new Float32Array(Math.ceil(left.length / factor)), peaks = Array(1000).fill(0);
    let all = 0, sum = 0;
    for (let i = 0; i < left.length; i += 97) {
      all += left[i]**2 + right[i]**2; sum += (left[i]+right[i])**2;
    }
    const invert = sum < all*.05 ? -1 : 1; // protect stereo recordings with opposing polarities
    let maximum = 0;
    for (let i = 0, j = 0; i < mono.length; i++) {
      const end = Math.min(left.length, j+factor);
      let value = 0, peak = 0;
      for (; j < end; j++) {
        value += left[j] + invert*right[j];
        peak = Math.max(peak, Math.abs(left[j]), Math.abs(right[j]));
      }
      mono[i] = value / (2*factor);
      const bin = Math.floor(1000*i/mono.length);
      peaks[bin] = Math.max(peaks[bin], peak);
      maximum = Math.max(maximum,peak);
      if (!(i%65536)) await checkpoint(.17*i/mono.length);
    }
    if (!(maximum > .000001)) throw new Error("这段音频没有可识别的声音");
    for (let i = 0; i < peaks.length; i++) peaks[i] = (peaks[i]/maximum)**.72;
    const flux = new Float32Array(Math.ceil(duration*100)), shortFFT = spectrum(512);
    const previous = new Float32Array(256);
    for (let i = 0; i < flux.length; i++) {
      const mag = shortFFT(mono, Math.round(i*rate/100)-192, 384);
      let rise = 0;
      for (let j = 2; j < mag.length; j++) {
        const x = Math.sqrt(mag[j]);
        rise += Math.max(0,x-previous[j]);
        previous[j] = x;
      }
      flux[i] = rise;
      if (!(i%128)) await checkpoint(.17+.51*i/flux.length);
    }
    const {bpm, phase} = beatGrid(transients(flux), flux.length, manual);
    await checkpoint(.75);
    const pulses = [], beats = duration*bpm/60, bars = Math.ceil(beats/4);
    const longFFT = spectrum(2048), width = Math.min(2048,Math.round(rate*Math.min(.21,45/bpm)));
    let loudest = 0;
    for (let i = 0; i+phase < beats; i++) {
      const beat = Math.round((i+phase)*1000)/1000;
      if (beat >= beats) break;
      const start = Math.floor(beat*60/bpm*rate);
      // Look past the percussion transient for sustained pitches. Count the attack
      // energy separately so a short drum hit is distinguishable from a rest.
      const attackEnd = Math.min(mono.length, start + Math.round(.03*rate));
      const pitch = readPitch(longFFT(mono, attackEnd, width), rate/2048);
      let attack = 0;
      for (let j = start; j < attackEnd; j++) attack += mono[j]*mono[j];
      pitch.energy = Math.max(pitch.energy, Math.sqrt(attack*256));
      pulses.push({beat, ...pitch});
      loudest = Math.max(loudest, pitch.energy);
      if (!(i%24)) await checkpoint(.75+.22*i/beats);
    }
    const {key, chords} = harmony(pulses,bars);
    const notes = [];
    for (const {beat, midi, energy} of pulses) {
      if (energy <= loudest*.012 || beats-beat < .06) continue;
      const root = chords[Math.floor(beat/4)].root;
      notes.push({beat,midi:midi ?? 48+root,d:Math.min(.85,beats-beat),v:clamp(.55+.42*Math.sqrt(energy/loudest),.55,.97)});
    }
    if (!notes.length) throw new Error("未找到可跟弹的节拍，请换一首音乐试试");
    const sections = [];
    for (let bar = 0; bar < bars; bar += 8) sections.push({bar,name:bars<=8 ? "全曲" : "片段 "+(bar/8+1)});
    fingering(notes);
    await checkpoint(1);
    return {id:"local", title, subtitle:"本地音乐", genre:"Local", bpm, key, level:bpm<100 ? 1 : bpm<145 ? 2 : 3,
      tone:"clean", bars, sections, notes, chords:chords.map(({beat,name}) => ({beat,name})), backing:[], peaks, duration};
  };
})();
