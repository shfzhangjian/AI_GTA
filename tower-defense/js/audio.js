/* ============ WebAudio 合成音效（零外部资产） ============ */
'use strict';

const Sfx = {
  ctx: null,
  master: null,
  muted: false,
  _last: {},

  init() {
    if (this.ctx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.35;
      this.master.connect(this.ctx.destination);
    } catch (e) { /* 无音频环境时静默 */ }
  },

  resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },

  setMuted(m) { this.muted = m; if (this.master) this.master.gain.value = m ? 0 : 0.35; },

  /** 同种音效节流，避免枪林弹雨时爆音 */
  _throttle(key, ms) {
    const now = performance.now();
    if (this._last[key] && now - this._last[key] < ms) return false;
    this._last[key] = now;
    return true;
  },

  _tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(1, slideTo), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.02);
  },

  _noise(dur, vol, lowpass) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const n = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = src;
    if (lowpass) {
      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = lowpass;
      src.connect(f); node = f;
    }
    node.connect(g); g.connect(this.master);
    src.start(t);
  },

  shootGun()   { if (this._throttle('gun', 45))  this._tone(880, 0.06, 'square', 0.05, 220); },
  shootCannon(){ if (this._throttle('can', 90))  { this._tone(120, 0.18, 'sawtooth', 0.18, 40); this._noise(0.12, 0.12, 900); } },
  shootSniper(){ if (this._throttle('sniper', 120)) this._tone(1400, 0.1, 'sawtooth', 0.1, 180); },
  shootFrost(){ if (this._throttle('frost', 90)) this._tone(1600, 0.12, 'sine', 0.07, 700); },
  shootTesla() { if (this._throttle('tesla', 90)) { this._tone(200, 0.09, 'square', 0.08, 1200); this._noise(0.08, 0.06, 3000); } },
  explode()    { if (this._throttle('ex', 70)) { this._noise(0.35, 0.3, 500); this._tone(70, 0.3, 'sine', 0.22, 30); } },
  hit()        { if (this._throttle('hit', 40)) this._tone(300, 0.04, 'triangle', 0.05, 150); },
  coin()       { if (this._throttle('coin', 60)) { this._tone(1200, 0.07, 'square', 0.05); setTimeout(() => this._tone(1600, 0.09, 'square', 0.05), 60); } },
  place()      { this._tone(500, 0.09, 'triangle', 0.15, 900); },
  upgrade()    { this._tone(600, 0.08, 'square', 0.1); setTimeout(() => this._tone(900, 0.08, 'square', 0.1), 80); setTimeout(() => this._tone(1300, 0.14, 'square', 0.1), 160); },
  sell()       { this._tone(700, 0.1, 'sine', 0.12, 250); },
  error()      { this._tone(180, 0.14, 'square', 0.1, 120); },
  leak()       { this._tone(220, 0.4, 'sawtooth', 0.18, 60); this._noise(0.25, 0.1, 400); },
  waveStart()  { this._tone(330, 0.12, 'square', 0.1); setTimeout(() => this._tone(440, 0.12, 'square', 0.1), 120); setTimeout(() => this._tone(550, 0.2, 'square', 0.1), 240); },
  win()        { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this._tone(f, 0.25, 'square', 0.12), i * 140)); },
  lose()       { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => this._tone(f, 0.3, 'sawtooth', 0.12), i * 180)); },
};
