// Local, monophonic input. The capture graph ends at the analyser, never the speakers.
(() => {
  'use strict';
  const floor = .0015;

  class Tracker {
    constructor(sampleRate) {
      // Downsample *after* filtering. Two periods of low E fit into this window.
      this.step = Math.max(1, Math.round(sampleRate / 12000));
      this.rate = sampleRate / this.step;
      this.minLag = Math.floor(this.rate / 710);
      this.maxLag = Math.ceil(this.rate / 77);
      this.span = Math.ceil(this.rate * .018);
      this.samples = new Float32Array(this.span + this.maxLag + 1);
      this.difference = new Float32Array(this.maxLag + 2);
      this.lastOnset = this.attack = this.lastValid = this.breakTime = -Infinity;
      this.lastMeter = -Infinity;
      this.candidate = this.held = null;
      this.count = 0;
    }

    // YIN cumulative mean normalized difference. Compare the most recent 18 ms
    // with progressively older samples to keep the cost and detection lag low.
    pitch() {
      const x = this.samples, d = this.difference;
      let sum = 0;
      for (let lag = 1; lag < d.length; lag++) {
        let diff = 0;
        for (let i = 0; i < this.span; i++) {
          const delta = x[i] - x[i + lag];
          diff += delta * delta;
        }
        sum += diff;
        d[lag] = sum ? lag * diff / sum : 1;
      }
      let best = 1, period = 0;
      for (let i = this.minLag; i <= this.maxLag; i++) {
        const l = d[i - 1], m = d[i], r = d[i + 1];
        if (m > l || m >= r || m > .27) continue;
        // Parabolic interpolation keeps high notes accurate between sample lags.
        const offset = .5 * (l - r) / (l + r - 2 * m);
        const error = Math.max(0, m + .25 * (r - l) * offset);
        // A strong second harmonic can make the first dip appear an octave high.
        // Use a later dip only if the fit is substantially better.
        if (error + .025 < best * .62) {
          period = i + offset;
          best = error;
        }
      }
      if (!period || best > .21) return null;
      const midi = 69 + 12 * Math.log2(this.rate / (440 * period));
      return midi >= 39.5 && midi < 76.5 ? {midi, confidence: 1 - best} : null;
    }

    update(frame, now, callbacks) {
      const x = this.samples, width = Math.round(this.rate * .014);
      let energy = 0, previous = 0, edge = 0, oldEdge = 0;
      for (let i = 0, j = frame.length - 1; i < x.length; i++, j -= this.step) {
        x[i] = frame[j];
        const power = x[i] * x[i];
        const change = i ? (x[i] - x[i - 1]) ** 2 : 0;
        if (i < width) {
          energy += power;
          edge += change;
        } else if (i < width * 2) {
          previous += power;
          oldEdge += change;
        }
      }
      const rms = Math.sqrt(energy / width);
      const pitch = rms >= floor ? this.pitch() : null;
      if (now - this.lastMeter >= .03) {
        this.lastMeter = now;
        callbacks.onMeter?.(Math.min(1, Math.sqrt(rms * 8)), pitch?.midi ?? null);
      }

      // Detect fresh pick attacks even if the previous note is still decaying.
      // A short lockout rejects the transient itself and suppresses double hits.
      // A re-pluck can reset the phase without any significant volume increase.
      if (!pitch || pitch.confidence < .92) this.breakTime = now;
      const resumed = pitch && pitch.confidence > .96 && this.held !== null &&
        this.breakTime > this.lastOnset + .07 && now - this.breakTime <= .044;
      if (rms >= floor && now - this.lastOnset > .08 && now - this.attack > .08 &&
          (resumed || energy > previous * 2.25 || (edge > oldEdge * 4 && energy > previous * 1.15))) {
        this.attack = (resumed ? this.breakTime : now) - .012;
        this.count = 0;
      }
      if (!pitch) {
        this.count = 0;
        if (now - this.lastValid > .068) this.held = null;
        return;
      }
      this.lastValid = now;
      const note = Math.round(pitch.midi);
      if (note !== this.candidate || !this.count) {
        this.candidate = note;
        this.since = now;
        this.count = 1;
        return;
      }
      this.count++;
      if (now - this.lastOnset < .088) return;
      const picked = this.attack > this.lastOnset && now - this.attack < .09;
      if (!picked && this.held === note) return;
      if (picked && now - this.attack < .032) return;
      // Require extra stability for legato changes to reject vibrato at a boundary.
      if (!picked && this.held !== null &&
          (this.count < 3 || Math.abs(pitch.midi - this.held) < .65)) return;
      this.held = note;
      this.lastOnset = Math.max(0, picked ? this.attack : this.since - .025);
      callbacks.onNote?.(note, pitch.confidence, this.lastOnset);
    }
  }

  class GuitarMic {
    constructor(ctx, callbacks = {}) {
      this.ctx = ctx;
      this.callbacks = callbacks;
      this.session = null;
    }

    async start() {
      this.stop();
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('当前浏览器无法启用麦克风，请使用 HTTPS 或 localhost 打开');
      }
      const session = this.session = {};
      const ctx = this.ctx;
      const end = () => {
        if (this.session !== session) return;
        this.stop();
        this.callbacks.onEnd?.();
      };
      session.end = end;
      window.addEventListener('pagehide', end);
      try {
        if (ctx.state === 'suspended') await ctx.resume();
        if (this.session !== session) return false;
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {channelCount: 1, echoCancellation: false, autoGainControl: false, noiseSuppression: false},
          video: false
        });
        // Permission prompts can outlive a closed dialog or a new listening session.
        if (this.session !== session) {
          stream.getTracks().forEach(track => track.stop());
          return false;
        }
        session.stream = stream;
        const tracks = stream.getAudioTracks();
        if (!tracks.some(track => track.readyState === 'live')) throw new Error('没有可用的音频输入');
        tracks.forEach(track => track.addEventListener('ended', end));
        const input = session.input = ctx.createMediaStreamSource(stream);
        const high = ctx.createBiquadFilter(), low = ctx.createBiquadFilter();
        high.type = 'highpass';
        high.frequency.value = 65;
        low.type = 'lowpass';
        low.frequency.value = 2100;
        const analyser = ctx.createAnalyser();
        input.connect(high).connect(low).connect(analyser);
        const tracker = new Tracker(ctx.sampleRate);
        analyser.fftSize = 2 ** Math.ceil(Math.log2(tracker.samples.length * tracker.step));
        const frame = new Float32Array(analyser.fftSize);
        let previous = -Infinity;
        session.timer = setInterval(() => {
          const now = ctx.currentTime;
          if (this.session !== session || now - previous < .008) return;
          previous = now;
          analyser.getFloatTimeDomainData(frame);
          tracker.update(frame, now, this.callbacks);
        }, 12);
        return true;
      } catch (error) {
        if (this.session !== session) return false;
        this.stop();
        throw error;
      }
    }

    stop() {
      const session = this.session;
      if (!session) return;
      this.session = null;
      window.removeEventListener('pagehide', session.end);
      clearInterval(session.timer);
      session.input?.disconnect();
      session.stream?.getTracks().forEach(track => {
        track.removeEventListener('ended', session.end);
        track.stop();
      });
    }
  }
  window.GuitarMic = GuitarMic;
})();
