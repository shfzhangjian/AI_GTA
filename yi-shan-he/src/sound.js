let ctx,
  noise,
  enabled = true;
export function unlock() {
  if (!window.AudioContext) return;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") ctx.resume();
  if (!noise) {
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let k = 0; k < data.length; k++) data[k] = Math.random() * 2 - 1;
  }
}
export function toggle() {
  return (enabled = !enabled);
}
export function sound(name, t = 0) {
  if (!enabled || !ctx) return;
  const now = ctx.currentTime + 0.004;
  function tone(hz, end, dur, vol, time = 0, type = "sine", attack = 0.003) {
    const env = ctx.createGain(),
      start = now + time;
    let o, f;
    if (type === "noise") {
      o = ctx.createBufferSource();
      o.buffer = noise;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.value = 1.7;
      o.connect(filter).connect(env);
      f = filter.frequency;
    } else {
      o = ctx.createOscillator();
      o.type = type;
      o.connect(env);
      f = o.frequency;
    }
    f.setValueAtTime(hz, start);
    f.exponentialRampToValueAtTime(end, start + dur);
    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(vol, start + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    env.connect(ctx.destination);
    o.start(start);
    o.stop(start + dur);
  }
  if (name === "select" || name === "drop") {
    let a = name === "drop" ? 1 : 1.72;
    tone(733 * a, 488 * a, 0.104, 0.22);
    tone(190 * a, 114 * a, 0.14, 0.28);
    tone(2200, 1150, 0.07, 0.27, 0, "noise");
  }
  if (name === "slash") {
    tone(400, 4900, 0.34, 0.57, 0, "noise", 0.133);
    tone(125, 430, 0.27, 0.13, 0, "triangle", 0.1);
  }
  if (name === "impact" || name === "check") {
    tone(175, 39, 0.67, 0.53);
    tone(1750, 242, 0.38, 0.64, 0, "noise");
    let a = [723, 481, 1236][t];
    for (let k of [1, 1.48, 2.36, 3.1, 4.46])
      tone(a * k, a * k * 0.962, 1.54, 0.113 / k);
    if (t === 1)
      for (let i = 0; i < 9; i++)
        tone(580 + i * 328, 96, 0.43, 0.25, Math.random() * 0.48, "noise");
    if (t === 2)
      for (let i = 1; i < 8; i++)
        tone(1432 * i, 1428 * i, 0.46, 0.064, i * 0.044);
  }
  if (name === "win")
    for (let [i, n] of [294, 440, 587, 734, 880].entries())
      tone(n, n, 1.45, 0.15, 0.16 * i);
}
