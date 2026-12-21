/* =====================================================================
   05_audio.js : Web Audio synthesis — guns, engines, wind, specials, UI
   Everything is synthesized; no audio files.
   ===================================================================== */
const AudioEng = {
  ctx: null, master: null, comp: null, sfxBus: null, engBus: null, noiseBuf: null, muted: false, ready: false,
  gunTake: {}, _engT: 0, loops: {}, lastShot: 0, voices: 0, maxVoices: 46,

  init() {
    if (this.ctx) { this.resume(); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const c = this.ctx = new AC();
      this.master = c.createGain(); this.master.gain.value = this.muted ? 0 : 0.72;
      this.comp = c.createDynamicsCompressor(); this.comp.threshold.value = -15; this.comp.knee.value = 18; this.comp.ratio.value = 7; this.comp.attack.value = 0.004; this.comp.release.value = 0.22;
      this.master.connect(this.comp); this.comp.connect(c.destination);
      this.sfxBus = c.createGain(); this.sfxBus.gain.value = 0.9; this.sfxBus.connect(this.master);
      this.engBus = c.createGain(); this.engBus.gain.value = 0.85; this.engBus.connect(this.master);
      // white noise buffer (2 s)
      const len = c.sampleRate * 2; const buf = c.createBuffer(1, len, c.sampleRate); const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
      this.buildLoops();
      this.ready = true;
    } catch (e) { console.warn('Audio unavailable', e); }
  },
  resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => { }); },
  setMuted(m) { this.muted = m; if (this.master && this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.72, this.ctx.currentTime, 0.03); },

  buildLoops() {
    const c = this.ctx;
    // engine: two oscillators -> lowpass -> gain (AM by prop lfo) ; whine osc
    const eg = c.createGain(); eg.gain.value = 0; eg.connect(this.engBus);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 460; lp.Q.value = 0.7; lp.connect(eg);
    const oa = c.createOscillator(); oa.type = 'sawtooth'; oa.frequency.value = 60; const ga = c.createGain(); ga.gain.value = 0.55; oa.connect(ga); ga.connect(lp); oa.start();
    const ob = c.createOscillator(); ob.type = 'triangle'; ob.frequency.value = 121; const gb = c.createGain(); gb.gain.value = 0.5; ob.connect(gb); gb.connect(lp); ob.start();
    const lfo = c.createOscillator(); lfo.type = 'sawtooth'; lfo.frequency.value = 16; const lg = c.createGain(); lg.gain.value = 0.09; lfo.connect(lg); lg.connect(eg.gain); lfo.start();
    const wh = c.createOscillator(); wh.type = 'triangle'; wh.frequency.value = 480; const wg = c.createGain(); wg.gain.value = 0; wh.connect(wg); wg.connect(this.engBus); wh.start();
    this.loops.engine = { eg, lp, oa, ob, lfo, lg, wh, wg };
    // wind noise
    const wsrc = c.createBufferSource(); wsrc.buffer = this.noiseBuf; wsrc.loop = true;
    const wbp = c.createBiquadFilter(); wbp.type = 'bandpass'; wbp.frequency.value = 700; wbp.Q.value = 0.55;
    const wgn = c.createGain(); wgn.gain.value = 0; wsrc.connect(wbp); wbp.connect(wgn); wgn.connect(this.engBus); wsrc.start();
    this.loops.wind = { src: wsrc, bp: wbp, gain: wgn };
    // gatling motor
    const gm = c.createOscillator(); gm.type = 'sawtooth'; gm.frequency.value = 74;
    const gmf = c.createBiquadFilter(); gmf.type = 'lowpass'; gmf.frequency.value = 900;
    const gmg = c.createGain(); gmg.gain.value = 0; gm.connect(gmf); gmf.connect(gmg); gmg.connect(this.sfxBus); gm.start();
    const gmn = c.createBufferSource(); gmn.buffer = this.noiseBuf; gmn.loop = true; const gmnf = c.createBiquadFilter(); gmnf.type = 'bandpass'; gmnf.frequency.value = 1800; gmnf.Q.value = 0.9;
    const gmng = c.createGain(); gmng.gain.value = 0; gmn.connect(gmnf); gmnf.connect(gmng); gmng.connect(gmg); gmn.start();
    this.loops.gatling = { osc: gm, gain: gmg, nGain: gmng };
    // flame loop
    const fsrc = c.createBufferSource(); fsrc.buffer = this.noiseBuf; fsrc.loop = true;
    const fbp = c.createBiquadFilter(); fbp.type = 'bandpass'; fbp.frequency.value = 420; fbp.Q.value = 0.6;
    const fg = c.createGain(); fg.gain.value = 0; fsrc.connect(fbp); fbp.connect(fg); fg.connect(this.sfxBus); fsrc.start();
    this.loops.flame = { src: fsrc, bp: fbp, gain: fg };
  },

  panNode(pan) {
    const c = this.ctx; const p = c.createStereoPanner ? c.createStereoPanner() : null;
    if (p) { p.pan.value = clamp(pan || 0, -1, 1); return p; }
    return c.createGain();
  },
  tone(o) {
    const c = this.ctx; if (!c) return;
    const t0 = c.currentTime + (o.delay || 0); const dur = o.dur || 0.1; const gain = o.gain ?? 0.1;
    const osc = c.createOscillator(); osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(Math.max(1, o.f0), t0);
    if (o.f1) osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.f1), t0 + dur);
    const g = c.createGain(); const att = o.attack ?? 0.004;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + att);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); const pan = this.panNode(o.pan); g.connect(pan); pan.connect(this.sfxBus);
    osc.start(t0); osc.stop(t0 + dur + 0.04);
  },
  noise(o) {
    const c = this.ctx; if (!c) return;
    const t0 = c.currentTime + (o.delay || 0); const dur = o.dur || 0.1; const gain = o.gain ?? 0.1;
    const src = c.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
    const f = c.createBiquadFilter(); f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(Math.max(20, o.f0 || 1500), t0);
    if (o.f1) f.frequency.exponentialRampToValueAtTime(Math.max(20, o.f1), t0 + dur);
    f.Q.value = o.q ?? 0.9;
    const g = c.createGain(); const att = o.attack ?? 0.004;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + att);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); const pan = this.panNode(o.pan); g.connect(pan); pan.connect(this.sfxBus);
    src.start(t0, Math.random() * 1.6); src.stop(t0 + dur + 0.05);
  },

  /* -------- primary guns -------- */
  playGun(planeId, opts = {}) {
    const c = this.ctx; if (!c || this.muted) return;
    const take = (opts.take ?? 0) % 6;
    const det = [0.94, 1.06, 0.985, 1.03, 0.91, 1.09][take];
    const bri = [0.9, 1.12, 1.0, 0.86, 1.16, 0.96][take];
    const pan = clamp(opts.pan || 0, -0.85, 0.85);
    const mods = opts.mods || {};
    const heavy = mods.t1 === 'heavy' ? 1 : 0, belt = mods.t1 === 'belt' ? 1 : 0, scatter = mods.t1 === 'scatter' ? 1 : 0;
    const arc = mods.t2 === 'arc', frost = mods.t2 === 'frost';
    const panJ = (take - 2.5) * 0.06;
    if (planeId === 'yellowjacket') {
      this.tone({ f0: 210 * det, f1: 72 * det, dur: 0.055, type: 'sine', gain: 0.34 + heavy * 0.12, pan });
      this.noise({ type: 'bandpass', f0: 3300 * bri * (1 + belt * 0.12), f1: 1800, q: 0.9, dur: 0.032, gain: 0.34, pan: pan + panJ });
      this.tone({ f0: 980 * det, f1: 320, dur: 0.04, type: 'triangle', gain: 0.07, pan: pan + panJ, delay: 0.022 });
      this.noise({ type: 'highpass', f0: 4600, q: 0.7, dur: 0.022, gain: 0.045, pan: pan + rand(-0.3, 0.3), delay: 0.055 + rand(0, 0.05) });
      this.noise({ type: 'lowpass', f0: 1300, f1: 500, q: 0.5, dur: 0.2, gain: 0.07, pan, delay: 0.06 });
      this.noise({ type: 'lowpass', f0: 800, f1: 350, q: 0.4, dur: 0.22, gain: 0.035, pan: -pan, delay: 0.15 });
    } else if (planeId === 'tusk') {
      this.tone({ f0: 96 * det * (1 - heavy * 0.1), f1: 27, dur: 0.24 + heavy * 0.06, type: 'sine', gain: 0.92 + heavy * 0.16, pan });
      this.noise({ type: 'bandpass', f0: 1250 * bri, f1: 420, q: 0.8, dur: 0.095, gain: 0.6, pan: pan + panJ });
      this.tone({ f0: 270 * det, f1: 108, dur: 0.11, type: 'square', gain: 0.1, pan: pan + panJ, delay: 0.05 });
      this.noise({ type: 'highpass', f0: 3600, q: 0.6, dur: 0.035, gain: 0.05, pan: pan + rand(-0.4, 0.4), delay: 0.1 + rand(0, 0.06) });
      this.noise({ type: 'lowpass', f0: 900, f1: 300, q: 0.5, dur: 0.46, gain: 0.2, pan, delay: 0.1 });
      this.noise({ type: 'lowpass', f0: 600, f1: 200, q: 0.4, dur: 0.42, gain: 0.1, pan: -pan, delay: 0.25 });
    } else {
      // RED JACKAL twin heavy machine guns
      this.tone({ f0: 138 * det * (1 - heavy * 0.08), f1: 42, dur: 0.11 + heavy * 0.03, type: 'sine', gain: 0.68 + heavy * 0.14, pan });
      this.noise({ type: 'bandpass', f0: 2500 * bri * (1 + belt * 0.12), f1: 1400, q: 0.85, dur: 0.046, gain: 0.48 + scatter * 0.08, pan: pan + panJ });
      this.tone({ f0: 690 * det, f1: 185, dur: 0.062, type: 'triangle', gain: 0.115, pan: pan + panJ, delay: 0.042 });
      this.noise({ type: 'highpass', f0: 4300, q: 0.8, dur: 0.024, gain: 0.055, pan: pan + rand(-0.45, 0.45), delay: 0.075 + rand(0, 0.05) });
      this.noise({ type: 'highpass', f0: 5000, q: 0.8, dur: 0.02, gain: 0.04, pan: pan + rand(-0.55, 0.55), delay: 0.12 + rand(0, 0.08) });
      if (belt || scatter) this.noise({ type: 'highpass', f0: 5200, q: 0.8, dur: 0.02, gain: 0.035, pan: pan + rand(-0.5, 0.5), delay: 0.16 + rand(0, 0.06) });
      this.noise({ type: 'lowpass', f0: 1050, f1: 420, q: 0.45, dur: 0.34, gain: 0.16, pan, delay: 0.085 });
      this.noise({ type: 'lowpass', f0: 720, f1: 300, q: 0.4, dur: 0.32, gain: 0.075, pan: -pan, delay: 0.19 });
    }
    if (arc) this.tone({ f0: 1900, f1: 2700, dur: 0.05, type: 'sine', gain: 0.028, pan, delay: 0.01 });
    if (frost) this.tone({ f0: 2600, f1: 1600, dur: 0.07, type: 'sine', gain: 0.022, pan, delay: 0.01 });
  },
  nextTake(planeId) { this.gunTake[planeId] = ((this.gunTake[planeId] || 0) + 1) % 6; return this.gunTake[planeId]; },

  /* -------- continuous engine / wind / gatling / flame loops -------- */
  setEngine(state) {
    const c = this.ctx; if (!c || !this.loops.engine) return;
    const t = c.currentTime; const L = this.loops;
    const plane = PLANES[state.plane] || PLANES.jackal, e = plane.engine;
    const sn = clamp01(state.speedNorm || 0), boost = state.boosting ? 1 : 0;
    const active = state.active ? 1 : 0;
    const titleK = state.title ? 0.45 : 1;
    const firing = state.firing ? 1 : 0;
    const base = e.base + (e.top - e.base) * sn + boost * 14;
    L.engine.oa.type = e.wave; L.engine.ob.type = e.wave === 'square' ? 'triangle' : 'sawtooth';
    L.engine.oa.frequency.setTargetAtTime(base, t, 0.08);
    L.engine.ob.frequency.setTargetAtTime(base * 2.02, t, 0.08);
    L.engine.lfo.frequency.setTargetAtTime(e.prop * (0.55 + sn * 0.8 + boost * 0.25), t, 0.1);
    L.engine.lp.frequency.setTargetAtTime(380 + sn * 360 + boost * 260, t, 0.12);
    const eg = e.gain * active * titleK * (1 - firing * 0.34) * (0.78 + sn * 0.35 + boost * 0.2);
    L.engine.eg.gain.setTargetAtTime(eg, t, 0.08);
    L.engine.lg.gain.setTargetAtTime(e.gain * 0.55 * active, t, 0.1);
    L.engine.wg.gain.setTargetAtTime(e.whine * (0.014 + sn * 0.018 + boost * 0.04) * active, t, 0.1);
    L.engine.wh.frequency.setTargetAtTime(360 + sn * 520 + boost * 280, t, 0.1);
    L.wind.gain.gain.setTargetAtTime((0.012 + sn * 0.045 + boost * 0.05) * active * titleK, t, 0.12);
    L.wind.bp.frequency.setTargetAtTime(480 + sn * 1100 + boost * 500, t, 0.12);
    // gatling motor only for yellowjacket
    const gatOn = state.plane === 'yellowjacket' && firing;
    const gatSpeed = 78 + sn * 20 + (state.gatSpin || 0) * 34;
    L.gatling.osc.frequency.setTargetAtTime(gatSpeed, t, 0.06);
    L.gatling.gain.gain.setTargetAtTime(gatOn ? 0.16 : 0, t, gatOn ? 0.04 : 0.22);
    L.gatling.nGain.gain.setTargetAtTime(gatOn ? 0.1 : 0, t, 0.05);
    // flame loop
    if (state.flame !== undefined) {
      L.flame.gain.gain.setTargetAtTime(state.flame ? 0.28 : 0, t, state.flame ? 0.06 : 0.12);
      L.flame.bp.frequency.setTargetAtTime(380 + Math.random() * 140, t, 0.08);
    }
  },

  /* -------- specials and one-shots -------- */
  rocketLaunch(pan = 0) {
    this.noise({ type: 'bandpass', f0: 900, f1: 2600, q: 0.8, dur: 0.38, gain: 0.34, pan, attack: 0.01 });
    this.tone({ f0: 150, f1: 60, dur: 0.22, type: 'sawtooth', gain: 0.22, pan });
    this.noise({ type: 'highpass', f0: 2800, dur: 0.14, gain: 0.12, pan, delay: 0.02 });
  },
  teslaZap(pan = 0, chains = 1) {
    for (let i = 0; i < 3 + chains; i++) {
      this.tone({ f0: rand(900, 2600), f1: rand(180, 500), dur: rand(0.08, 0.18), type: 'sawtooth', gain: 0.12, pan, delay: i * 0.035 });
      this.noise({ type: 'highpass', f0: rand(2400, 5200), dur: rand(0.05, 0.11), gain: 0.2, pan, delay: i * 0.04 });
    }
    this.tone({ f0: 80, f1: 40, dur: 0.3, type: 'sine', gain: 0.35, pan });
  },
  flameStart() { this.noise({ type: 'bandpass', f0: 220, f1: 700, q: 0.6, dur: 0.45, gain: 0.36, attack: 0.05 }); },
  flameStop() { this.noise({ type: 'lowpass', f0: 900, f1: 200, q: 0.5, dur: 0.35, gain: 0.12 }); },
  harpoonFire(pan = 0) {
    this.tone({ f0: 240, f1: 900, dur: 0.28, type: 'sawtooth', gain: 0.22, pan });
    this.noise({ type: 'bandpass', f0: 1400, f1: 3600, q: 1.2, dur: 0.2, gain: 0.24, pan });
    this.tone({ f0: 120, f1: 60, dur: 0.18, type: 'square', gain: 0.16, pan });
  },
  harpoonLatch(pan = 0) {
    this.tone({ f0: 620, f1: 180, dur: 0.12, type: 'square', gain: 0.2, pan });
    this.noise({ type: 'bandpass', f0: 2000, f1: 700, q: 2, dur: 0.16, gain: 0.24, pan });
  },
  explosion(size = 1, pan = 0, vol = 1) {
    const g = clamp(vol, 0.12, 1.2) * clamp(size, 0.5, 1.7);
    this.tone({ f0: 110 / Math.sqrt(size), f1: 26, dur: 0.48 + size * 0.15, type: 'sine', gain: 0.8 * g, pan });
    this.noise({ type: 'lowpass', f0: 2200, f1: 180, q: 0.5, dur: 0.55 + size * 0.2, gain: 0.62 * g, pan, attack: 0.006 });
    this.noise({ type: 'bandpass', f0: 900, f1: 300, q: 0.7, dur: 0.28, gain: 0.3 * g, pan: -pan, delay: 0.05 });
  },
  hitTick(pan = 0) { this.tone({ f0: 1300, f1: 700, dur: 0.035, type: 'square', gain: 0.055, pan }); },
  graze(pan = 0) { this.noise({ type: 'highpass', f0: 3200, f1: 5200, q: 0.8, dur: 0.14, gain: 0.12, pan }); },
  ricochet(pan = 0) {
    this.tone({ f0: rand(1500, 2300), f1: rand(600, 900), dur: 0.22, type: 'triangle', gain: 0.1, pan });
    this.noise({ type: 'bandpass', f0: 4200, f1: 2200, q: 3, dur: 0.1, gain: 0.09, pan });
  },
  flyby(pan = 0) {
    this.noise({ type: 'bandpass', f0: 500, f1: 1500, q: 0.7, dur: 0.65, gain: 0.3, pan, attack: 0.16 });
    this.tone({ f0: 170, f1: 90, dur: 0.5, type: 'sawtooth', gain: 0.09, pan, attack: 0.12 });
  },
  breakApart(pan = 0) {
    this.noise({ type: 'bandpass', f0: 1600, f1: 320, q: 2.2, dur: 0.5, gain: 0.32, pan });
    this.tone({ f0: 190, f1: 52, dur: 0.46, type: 'square', gain: 0.18, pan });
    this.noise({ type: 'highpass', f0: 2800, dur: 0.22, gain: 0.2, pan, delay: 0.03 });
  },
  shieldHit(pan = 0) {
    this.tone({ f0: 760, f1: 1240, dur: 0.16, type: 'sine', gain: 0.14, pan });
    this.tone({ f0: 1520, f1: 980, dur: 0.22, type: 'triangle', gain: 0.08, pan, delay: 0.02 });
  },
  flare(pan = 0) { this.noise({ type: 'highpass', f0: 2000, f1: 4500, q: 0.6, dur: 0.35, gain: 0.18, pan }); this.tone({ f0: 900, f1: 1500, dur: 0.25, type: 'sine', gain: 0.06, pan }); },
  stun(pan = 0) { this.tone({ f0: 1400, f1: 300, dur: 0.35, type: 'sawtooth', gain: 0.09, pan }); },
  gateChime(clean = false, pan = 0) {
    const base = clean ? 880 : 660;
    [1, 1.25, 1.5].forEach((m, i) => this.tone({ f0: base * m, dur: 0.26, type: 'triangle', gain: clean ? 0.16 : 0.11, pan, delay: i * 0.065 }));
    if (clean) this.noise({ type: 'highpass', f0: 5200, dur: 0.18, gain: 0.08, pan, delay: 0.03 });
  },
  upgradeChime() { [523, 659, 784, 1046].forEach((f, i) => this.tone({ f0: f, dur: 0.24, type: 'triangle', gain: 0.14, delay: i * 0.08 })); },
  victory() { [392, 523, 659, 784, 1046, 1318].forEach((f, i) => { this.tone({ f0: f, dur: 0.42, type: 'sawtooth', gain: 0.1, delay: i * 0.13 }); this.tone({ f0: f * 2, dur: 0.36, type: 'triangle', gain: 0.07, delay: i * 0.13 }); }); },
  defeat() { [330, 262, 196, 147].forEach((f, i) => { this.tone({ f0: f, f1: f * 0.82, dur: 0.5, type: 'sawtooth', gain: 0.12, delay: i * 0.19 }); }); },
  countdownBeep(final = false) { this.tone({ f0: final ? 880 : 520, dur: final ? 0.42 : 0.16, type: 'square', gain: 0.1 }); if (final) this.tone({ f0: 1320, dur: 0.5, type: 'triangle', gain: 0.08, delay: 0.02 }); },
  warningBeep() { this.tone({ f0: 760, f1: 560, dur: 0.14, type: 'square', gain: 0.07 }); },
  uiClick() { this.tone({ f0: 620, f1: 880, dur: 0.06, type: 'triangle', gain: 0.08 }); },
  uiConfirm() { this.tone({ f0: 520, dur: 0.08, type: 'triangle', gain: 0.09 }); this.tone({ f0: 780, dur: 0.12, type: 'triangle', gain: 0.09, delay: 0.07 }); },
  overheat() { this.noise({ type: 'highpass', f0: 1800, dur: 0.5, gain: 0.16 }); this.tone({ f0: 240, f1: 90, dur: 0.4, type: 'sawtooth', gain: 0.12 }); },
  thunder(pan = 0) { this.noise({ type: 'lowpass', f0: 240, f1: 70, q: 0.4, dur: 2.2, gain: 0.42, pan, attack: 0.12, delay: 0.15 }); this.noise({ type: 'lowpass', f0: 110, f1: 50, q: 0.4, dur: 2.8, gain: 0.3, pan: -pan, attack: 0.4, delay: 0.5 }); },
  pickup() { this.tone({ f0: 660, f1: 990, dur: 0.18, type: 'triangle', gain: 0.12 }); }
};

function audioPan(worldPos, playerPos, playerRight) {
  if (!playerPos || !playerRight) return 0;
  const dx = worldPos.x - playerPos.x, dy = worldPos.y - playerPos.y, dz = worldPos.z - playerPos.z;
  const d = Math.hypot(dx, dy, dz) || 1;
  return clamp((dx * playerRight.x + dy * playerRight.y + dz * playerRight.z) / d * 0.85, -0.8, 0.8);
}
function audioVol(worldPos, playerPos, ref = 220) {
  if (!playerPos) return 1;
  const d = worldPos.distanceTo(playerPos);
  return clamp(ref / (ref + d * 0.8), 0.12, 1);
}
