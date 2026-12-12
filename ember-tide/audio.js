// Ember Tide · an original 16-step score and synthesized effects.
(() => {
  'use strict';

  const settings = { muted: false, music: true, sfx: true };
  const waves = {}, last = Object.create(null);
  const freq = midi => 440 * 2 ** ((midi - 69) / 12);
  let ctx, music, musicGate, fx, noise, track, timer, next, step;
  let scene = 'home', stage = 0, shot = 0;
  const active = () => ctx && !document.hidden && !settings.muted;

  function gainNode(out, amount) {
    const node = ctx.createGain();
    node.gain.value = amount;
    node.connect(out);
    return node;
  }
  function fade(node, amount, time = .018) {
    const param = node.gain, now = ctx.currentTime;
    param.cancelScheduledValues(now);
    param.setTargetAtTime(amount, now, time);
  }
  function setup() {
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -11;
    limiter.knee.value = 12;
    limiter.ratio.value = 6;
    limiter.attack.value = .004;
    limiter.release.value = .15;
    limiter.connect(ctx.destination);
    musicGate = gainNode(limiter, active() && settings.music ? 1 : 0);
    music = gainNode(musicGate, .8);
    fx = gainNode(limiter, active() && settings.sfx ? .91 : 0);

    // A low-passed, single-tap echo leaves room for the next attack.
    const delay = ctx.createDelay(), filter = ctx.createBiquadFilter();
    delay.delayTime.value = .307;
    filter.type = 'lowpass';
    filter.frequency.value = 1780;
    music.connect(delay);
    delay.connect(filter);
    filter.connect(gainNode(musicGate, .15));

    // Short harmonic series give the pulse voices a softer edge than raw squares.
    for (const [name, harmonics] of Object.entries({
      cloud: [1, .22, .105, .043, .018],
      bass: [1, .42, .31, .16, .07, .05, .08, .02],
      lead: [1, .08, .265, 0, .117, 0, .04, .035],
      glass: [1, .36, .025, .08, 0, 0, .021],
      brass: [1, .61, .36, .27, .175, .10, .08, .056, .033, .025]
    })) {
      waves[name] = ctx.createPeriodicWave(new Float32Array(harmonics.length + 1), Float32Array.of(0, ...harmonics));
    }
    noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  function envelope(source, out, start, duration, level, attack, pan, body) {
    const amp = ctx.createGain(), end = start + duration;
    const peak = start + Math.min(duration * .42, attack);
    amp.gain.setValueAtTime(0, start);
    amp.gain.linearRampToValueAtTime(level, peak);
    amp.gain.linearRampToValueAtTime(level * (body > .4 ? .79 : .42), peak + (end - peak) * body);
    amp.gain.exponentialRampToValueAtTime(.00005, end);
    source.connect(amp);
    if (pan && ctx.createStereoPanner) {
      const balance = ctx.createStereoPanner();
      balance.pan.value = pan;
      amp.connect(balance);
      balance.connect(out);
    } else amp.connect(out);
  }
  function tone(out, voice, hz, t, dur, vol, attack = .006, glide = 0, pan = 0, body = .27) {
    const osc = ctx.createOscillator();
    if (waves[voice]) osc.setPeriodicWave(waves[voice]);
    else osc.type = voice;
    osc.frequency.setValueAtTime(hz, t);
    if (glide) osc.frequency.exponentialRampToValueAtTime(glide, t + dur * .8);
    envelope(osc, out, t, dur, vol, attack, pan, body);
    osc.start(t);
    osc.stop(t + dur + .006);
  }
  function air(out, t, dur, level, hz, glide, attack = .003, pan = 0) {
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    src.buffer = noise;
    filter.type = 'bandpass';
    filter.Q.value = .78;
    filter.frequency.setValueAtTime(hz, t);
    filter.frequency.exponentialRampToValueAtTime(glide, t + dur * .84);
    src.connect(filter);
    envelope(filter, out, t, dur, level, attack, pan, .28);
    src.start(t, Math.random() * .28);
    src.stop(t + dur + .005);
  }

  // D minor is the harbour theme. The key, tempo and arrangement shift with each beacon.
  const roots = [50, 53, 48, 52, 50, 47, 52, 49, 54, 48, 55, 50];
  const tempos = [110, 118, 112, 105, 114, 126, 116, 124, 108, 129, 121, 132];
  const chords = {
    i:  [0, 3, 7, 14],  VI: [-4, 3, 7, 12], III: [3, 7, 12, 14],
    VII:[-2, 2, 5, 12], iv: [5, 8, 12, 15],  v:  [-5, 2, 5, 10],
    V:  [-5, 1, 4, 7],  II: [1, 5, 8, 12]
  };
  const progressions = [
    ['i', 'VI', 'III', 'VII', 'iv', 'VI', 'VII', 'v'],
    ['VI', 'VII', 'i', 'III', 'VI', 'iv', 'v', 'i'],
    ['i', 'v', 'VI', 'VII', 'i', 'III', 'iv', 'V'],
    ['iv', 'VII', 'III', 'VI', 'iv', 'i', 'VI', 'v']
  ];
  const battle = ['i', 'i', 'VI', 'V', 'i', 'II', 'iv', 'V'];
  // [sixteenth, pitch relative to tonic, held sixteenths]. Two calls and their replies.
  const melody = [
    [[0, 7, 3], [4, 12, 5], [10, 14, 2], [12, 15, 4]],
    [[0, 12, 6], [8, 7, 3], [12, 3, 4]],
    [[2, 7, 3], [6, 10, 2], [8, 12, 5], [14, 7, 2]],
    [[0, 5, 6], [8, 2, 3], [12, 5, 3]],
    [[0, 8, 6], [6, 7, 2], [8, 5, 4], [13, 3, 2]],
    [[0, 7, 3], [4, 12, 4], [10, 15, 3], [14, 19, 2]],
    [[0, 17, 5], [6, 14, 2], [8, 10, 5]],
    [[0, 7, 6], [8, 5, 3], [12, 2, 2]]
  ];
  const pulse = [[0, 2, 1, 3, 2, 1, 2, 3], [2, 1, 3, 2, 0, 3, 1, 2], [1, 0, 2, 3, 2, 1, 3, 2]];
  const key = () => scene === 'home' ? 50 : roots[stage];

  function phrase(t, pos, unit) {
    const home = scene === 'home', boss = scene === 'boss', rest = scene === 'pause';
    const root = key(), beat = pos % 16, bar = Math.floor(pos / 16) % 16, index = bar % 8;
    const progression = boss ? battle : progressions[home ? 0 : stage % 4];
    const chord = chords[progression[index]];
    const note = (wave, offset, beats, vol, attack = .008, pan = 0, hold = .45, detune = 1) =>
      tone(track, wave, freq(root + offset) * detune, t, unit * beats, vol, attack, 0, pan, hold);

    if (scene === 'clear' || scene === 'dead') {
      const won = scene === 'clear';
      const tune = won ? [0, 7, 12, 16, 19] : [7, 3, 0, -5, -12];
      if (pos === 0) {
        for (const n of [0, won ? 4 : 3, 7]) note('cloud', n, 23, .07, .16);
        note('bass', -12, 17, .12, .03);
      }
      if (pos % 2 === 0 && pos <= 8) note('glass', tune[pos / 2], pos === 8 ? 15 : 5, .115);
      return;
    }

    if (!beat) {
      chord.forEach((pitch, i) => {
        note('cloud', pitch, 19, (boss ? .04 : .051) * (i === 3 ? .62 : 1), home || rest ? .41 : .16, (i - 1.5) * .31, .67, i % 2 ? 1.0018 : .999);
      });
      if (home || rest) {
        note('cloud', chord[0] - 12, 18, .125, .18, 0, .62);
        air(track, t, 2.6, .038, 590, 1180, .89, bar % 2 ? -.53 : .53);
      }
    }
    if (rest) return;

    // Alternating upper voices and quiet counter-melodies leave gaps for effects.
    if (boss) {
      if ([0, 3, 6, 10, 12].includes(beat)) {
        const pitch = chord[beat === 3 || beat === 10 ? 1 : beat === 6 ? 2 : 0];
        note('brass', pitch + (index % 2 ? 12 : 0), beat === 12 ? 4 : 2.7, .102);
      }
    } else if (bar < 8 || index % 2 === 0) {
      const tune = melody[index];
      for (const [at, pitch, length] of tune) {
        if (beat !== at) continue;
        // Match sustained notes to the alternate harmony of this chapter.
        const match = chord.flatMap(n => [n, n + 12, n + 24]).reduce((a, b) => Math.abs(a - pitch) <= Math.abs(b - pitch) ? a : b);
        const offset = (home || stage % 4 === 0 || length < 3) ? pitch : match;
        note(home || stage % 3 === 0 ? 'glass' : 'lead', offset + 12, length + 1.8, home ? .096 : .087, .019, -.1, .48);
      }
    }

    if (beat % 2 === 0 && (!home || beat % 4 === 2 || bar >= 8)) {
      const pick = pulse[(home ? 0 : stage + (bar >= 8 ? 1 : 0)) % 3][beat / 2];
      note('glass', chord[pick] + 12, home ? 4.5 : 2.7, beat % 4 ? .051 : .028, .004, beat % 4 ? .49 : -.45, .17);
    }
    if (home) return;
    if ((boss && beat % 2 === 0) || (!boss && [0, 3, 6, 8, 12, 14].includes(beat))) {
      const pitch = (boss && index < 2 ? 0 : chord[0]) - 12 + (beat === 14 || beat === 6 ? 12 : 0);
      note('bass', pitch, boss || beat % 4 ? 1.9 : 3.3, .166, .004);
    }
    if ([0, 8, boss ? 6 : 10].includes(beat) || (boss && beat === 14)) {
      tone(track, 'sine', 146, t, .19, .255, .002, 39);
    }
    if (beat === 4 || beat === 12 || (index === 7 && beat === 15)) {
      air(track, t, .17, .13, 2800, 1250);
      tone(track, 'triangle', 198, t, .116, .085, .003, 111);
    }
    if (beat % 2 === 0 || boss && beat % 4 === 3) {
      air(track, t, beat === 14 ? .105 : .049, beat % 4 ? .038 : .022, 8700, 5400, .002, .24);
    }
  }

  function schedule() {
    if (!track || ctx.state !== 'running') return;
    const bpm = { home: 82, pause: 70, dead: 68, clear: 107, play: tempos[stage], boss: tempos[stage] + 23 }[scene];
    const unit = 15 / bpm, now = ctx.currentTime;
    // Never replay missed bars after the browser throttles a tab.
    if (next < now) next = now + .01;
    while (next < now + .14) {
      if ((scene === 'clear' || scene === 'dead') && step > 8) {
        clearInterval(timer);
        return;
      }
      phrase(next, step++, unit);
      next += unit;
    }
  }

  function resetMusic() {
    clearInterval(timer);
    if (ctx) fade(musicGate, active() && settings.music ? 1 : 0);
    if (track) {
      const old = track;
      fade(old, 0, .043);
      setTimeout(() => old.disconnect(), 360);
      track = null;
    }
    if (!active() || !settings.music) return;
    track = gainNode(music, 0);
    fade(track, scene === 'pause' ? .48 : 1, .044);
    next = ctx.currentTime + .018;
    step = 0;
    schedule();
    timer = setInterval(schedule, 45);
  }

  // Limit duplicate co-op impacts and rapid-fire transients.
  const cooldown = { fire: .078, spark: .101, slash: .085, slice: .075, hit: .1, enemyFire: .118, select: .062, explode: .068 };
  function play(type, n = 0) {
    if (!active() || !settings.sfx) return;
    const t = ctx.currentTime + .004;
    if (t - last[type] < (cooldown[type] || .045)) return;
    last[type] = t;
    const beep = (wave, hz, end, dur, vol, lag = 0, pan = 0) =>
      tone(fx, wave, hz, t + lag, dur, vol, .003, end, pan);
    const rings = (notes, spacing, duration, level) =>
      notes.forEach((pitch, i) => beep('glass', freq(key() + pitch), 0, duration, level, i * spacing));
    const dust = (dur, level, startHz, endHz, attack = .002, pan = 0) =>
      air(fx, t, dur, level, startHz, endHz, attack, pan);
    switch (type) {
      case 'select': beep('glass', 620, 780, .081, .091); break;
      case 'confirm': rings([12, 19, 24], .054, .205, .118); break;
      case 'back': rings([17, 12], .059, .147, .107); break;
      case 'jump':
        beep('triangle', n === 2 ? 379 : 226, n === 2 ? 904 : 579, .18, .119);
        dust(.112, .048, 730, 2190);
        break;
      case 'fire':
        beep('cloud', [645, 587, 620, 553][shot++ % 4], 155, .08, .074);
        dust(.055, .059, 2600, 900);
        break;
      case 'spark': beep('triangle', 972, 480, .055, .057); dust(.051, .057, 3290, 1640); break;
      case 'dash': dust(.265, .234, 479, 2880, .022, n * .26); beep('sine', 242, 88, .234, .129); break;
      case 'slash': dust(.221, .257, 4380, 719, .038, n * .27); beep('triangle', 490, 130, .14, .079); break;
      case 'slice': dust(.127, .257, 3200, 440); beep('brass', 179, 61, .149, .133); break;
      case 'parry': rings([24, 31], .028, .247, .145); dust(.134, .17, 4510, 1410); break;
      case 'enemyFire': beep('lead', 248, 435, .147, .096); break;
      case 'hit': beep('brass', 199, 51, .281, .217); dust(.194, .236, 1200, 318); break;
      case 'explode': dust(.419, .349, 1120, 127); beep('bass', 117, 35, .308, .186); break;
      case 'slam': dust(.478, .33, 730, 146); beep('bass', 133, 32, .564, .277); break;
      case 'burst':
        beep('cloud', 191, 1680, .34, .148);
        beep('bass', 176, 41, .71, .245, .15);
        dust(.744, .375, 4400, 117, .126);
        rings([12, 19, 24, 31], .063, .42, .091);
        break;
      case 'shard': rings([19, 26, 31], .051, .346, .122); break;
      case 'heal': rings([7, 12, 16, 19], .063, .312, .119); break;
      case 'checkpoint': rings([0, 7, 15, 19, 24], .104, .522, .122); break;
      case 'boss':
        beep('brass', 146, 73, .91, .188);
        beep('brass', 110, 55, .864, .173, .226);
        dust(.84, .188, 1960, 146, .079);
        break;
      case 'warn': beep('lead', 354, 421, .125, .137); beep('lead', 354, 523, .169, .147, .155); break;
      case 'victory':
        if (track && scene === 'boss') fade(track, .06, .09);
        dust(.76, .258, 1940, 129);
        beep('bass', 126, 36, .626, .19);
        rings([0, 7, 12, 15, 19, 24], .149, .923, .145);
        break;
    }
  }

  window.Sound = {
    unlock() {
      if (!ctx) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        try {
          ctx = new Audio({ latencyHint: 'interactive' });
          setup();
          resetMusic();
        } catch {
          ctx = null;
          return;
        }
      }
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
    },
    set(values) {
      const old = { ...settings };
      for (const k in settings) if (typeof values[k] === 'boolean') settings[k] = values[k];
      if (!ctx) return;
      if (old.sfx !== settings.sfx || old.muted !== settings.muted) fade(fx, !settings.muted && settings.sfx ? .91 : 0);
      if (old.music !== settings.music || old.muted !== settings.muted) resetMusic();
    },
    scene(name, index = stage) {
      const value = Number.isInteger(index) && index >= 0 && index < 12 ? index : 0;
      if (scene === name && stage === value) return;
      if (!['home', 'play', 'pause', 'boss', 'clear', 'dead'].includes(name)) return;
      scene = name;
      stage = value;
      resetMusic();
    },
    play
  };
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    fade(fx, active() && settings.sfx ? .91 : 0);
    resetMusic();
  });
})();
