// Adaptive mix. Original recordings supplied by Sound, split at authored cue boundaries.
import { clamp, dist } from './sim';
let ac,
  bus,
  comp,
  noise,
  fx,
  music,
  muted = false,
  theme = -1,
  requested = 0,
  part = null,
  amb = null,
  ambKind = '',
  combatUntil = 0,
  nextStep = 0,
  prevReload = false;
let arsenal, engine;
let musicBus,
  musicLevel = 0.8;
try {
  let stored = Number(localStorage.chaoMusic);
  if (Number.isFinite(stored)) musicLevel = clamp(stored, 0, 1);
} catch {}
export function musicVolume(n) {
  if (n !== undefined) {
    musicLevel = clamp(n, 0, 1);
    if (musicBus)
      musicBus.gain.setTargetAtTime(musicLevel, ac.currentTime, 0.04);
    try {
      localStorage.chaoMusic = String(musicLevel);
    } catch {}
  }
  return Math.round(musicLevel * 100);
}
const levels = [1.22, 0.46, 1.07, 0.48],
  starts = [0.07, 26.98, 53.97, 80.98];
function gain(dest, v) {
  let n = ac.createGain();
  n.gain.value = v;
  n.connect(dest);
  return n;
}
function unlock() {
  if (!window.AudioContext) return;
  if (ac) {
    if (ac.state === 'suspended') ac.resume();
    return;
  }
  ac = new AudioContext();
  comp = ac.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.knee.value = 8;
  comp.ratio.value = 5;
  comp.attack.value = 0.004;
  comp.release.value = 0.23;
  comp.connect(ac.destination);
  bus = gain(comp, muted ? 0 : 0.87);
  musicBus = gain(bus, musicLevel);
  noise = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
  let b = noise.getChannelData(0);
  for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1;
  for (let key of ['ost', 'foley', 'drive'])
    ac.decodeAudioData(
      Uint8Array.from(atob(FILES[key]), (c) => c.charCodeAt(0)).buffer,
    )
      .then((x) => {
        if (key === 'ost') {
          music = x;
          cue(requested);
        } else if (key === 'drive') arsenal = x;
        else fx = x;
      })
      .catch(() => console.warn('音频载入失败', key));
}
export function muteSound(m) {
  muted = m;
  if (ac) bus.gain.setTargetAtTime(m ? 0 : 0.87, ac.currentTime, 0.055);
}
function fade(n) {
  if (!n) return;
  let t = ac.currentTime;
  n.g.gain.cancelScheduledValues(t);
  n.g.gain.setTargetAtTime(0, t, 0.28);
  n.source.stop(t + 1.75);
}
function cue(i) {
  requested = i;
  if (!music || theme === i) return;
  theme = i;
  fade(part);
  const source = ac.createBufferSource(),
    g = gain(musicBus, 0);
  source.buffer = music;
  source.loop = true;
  source.loopStart = starts[i];
  source.loopEnd = i === 3 ? music.duration : starts[i + 1];
  source.connect(g);
  source.start(0, starts[i]);
  g.gain.setTargetAtTime(levels[i], ac.currentTime, 0.44);
  part = { g, source };
}
function bed(type) {
  if (type === ambKind || !ac) return;
  ambKind = type;
  fade(amb);
  amb = null;
  if (!type) return;
  const source = ac.createBufferSource(),
    g = gain(bus, 0),
    filter = ac.createBiquadFilter();
  source.buffer = noise;
  source.loop = true;
  filter.type = 'lowpass';
  filter.frequency.value = type === 'sea' ? 660 : 315;
  filter.Q.value = 0.4;
  source.connect(filter);
  filter.connect(g);
  source.start();
  g.gain.setTargetAtTime(type === 'sea' ? 0.13 : 0.065, ac.currentTime, 0.55);
  amb = { g, source, filter };
}
const samples = {
  fire: [0.028, 1.05, 1.55],
  bolt: [3, 0.98, 3],
  cannon: [4.985, 3.54, 1.58],
  boom: [9.49, 2.67, 1.5],
  water: [13.98, 1.42, 1.22],
  ping: [17.45, 0.41, 1.45],
  grit: [19.45, 1.7, 1.6],
};
function one(k, volume, pan = 0, rate = 1, delay = 0, cut = 19000) {
  if (!fx || muted || volume < 0.002) return;
  const [at, len, g] = samples[k],
    src = ac.createBufferSource(),
    p = ac.createStereoPanner(),
    f = ac.createBiquadFilter();
  src.buffer = fx;
  src.playbackRate.value = rate * (0.965 + Math.random() * 0.07);
  f.type = 'lowpass';
  f.frequency.value = cut;
  p.pan.value = clamp(pan, -1, 1);
  src.connect(f);
  f.connect(p);
  p.connect(gain(bus, g * volume));
  src.start(ac.currentTime + delay, at, len);
}
function burst(hz, v, d, delay = 0) {
  if (!ac || muted) return;
  const x = ac.createBufferSource(),
    f = ac.createBiquadFilter(),
    g = gain(bus, v),
    t = ac.currentTime + delay;
  x.buffer = noise;
  f.type = 'lowpass';
  f.frequency.setValueAtTime(hz, t);
  f.frequency.exponentialRampToValueAtTime(85, t + d);
  g.gain.setValueAtTime(v, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  x.connect(f);
  f.connect(g);
  x.start(t, Math.random(), d);
}
// Each sound has an original close transient, casing or breech sounds and a separate exterior report.
const reports = {
  rifle: [0.004, 0.24, 1.3, 1.08, 8300, 1.3, 0.88, 1.56, 0.17],
  hanyang: [3.026, 1.2, 4.8, 0.88, 4610, 0.88, 0.91, 1.21, 0.224],
  arisaka: [6.024, 0.93, 3.5, 1.17, 10300, 1.19, 0.82, 1.74, 0.19],
  zb26: [9.001, 0.15, 1.83, 1.31, 7800, 1.46, 0.59, 0, 0],
  krupp: [11.995, 2.21, 1.02, 0.79, 710, 0.86, 0.79, 0, 0],
  cruiser: [14.994, 0.237, 1.2, 1.22, 1280, 1.08, 0.71, 0, 0],
  hago: [17.994, 0.243, 1.6, 0.69, 1980, 1.4, 0.62, 0, 0],
};
function mechanical(at, len, level, pan, rate, delay, cut) {
  if (!arsenal || level < 0.001) return;
  const x = ac.createBufferSource(),
    f = ac.createBiquadFilter(),
    p = ac.createStereoPanner(),
    g = gain(bus, level);
  const t = ac.currentTime + delay;
  x.buffer = arsenal;
  x.playbackRate.value = rate;
  f.type = 'lowpass';
  f.frequency.value = cut;
  p.pan.value = clamp(pan, -1, 1);
  g.gain.setValueAtTime(level, t + (len / rate) * 0.8);
  g.gain.linearRampToValueAtTime(0, t + len / rate);
  x.connect(f);
  f.connect(p);
  p.connect(g);
  x.start(t, at, len);
}
function motor(hero, paused = false) {
  const type = hero?.vehicle;
  if (!arsenal || !ac) return;
  if (type !== engine?.key) {
    fade(engine);
    engine = null;
    if (!type) return;
    const ship = ['dingyuan', 'cruiser'].includes(type),
      source = ac.createBufferSource(),
      filter = ac.createBiquadFilter(),
      g = gain(bus, 0);
    source.buffer = arsenal;
    source.loop = true;
    source.loopStart = ship ? 28.24 : 24.48;
    source.loopEnd = ship ? 31.81 : 27.77;
    filter.type = 'lowpass';
    filter.frequency.value = ship ? 412 : type === 'hago' ? 1260 : 900;
    source.connect(filter);
    filter.connect(g);
    source.start(0, source.loopStart);
    engine = { key: type, source, g };
  }
  if (!type || !engine) return;
  const rate = Math.min(1, Math.abs(hero.drive || 0) / 7);
  engine.source.playbackRate.setTargetAtTime(
    { dingyuan: 0.55, cruiser: 0.71, hago: 0.85, truck: 1.16 }[type] +
      rate * 0.53,
    ac.currentTime,
    0.125,
  );
  engine.g.gain.setTargetAtTime(
    paused ? 0.038 : hero.bridge ? 0.13 : 0.29 + rate * 0.19,
    ac.currentTime,
    0.15,
  );
}
export function sfx(
  k = 'tick',
  vol = 0.32,
  pan = 0,
  d = 0,
  own = false,
  weapon = '',
) {
  unlock();
  if (!ac || muted) return;
  if (k === 'tick') {
    burst(1900, vol * 0.22, 0.072);
    return;
  }
  const amount = vol / (1 + d * 0.043),
    cut = clamp(20800 / (1 + d * 0.11), 1200, 19000);
  if (k === 'fire' || k === 'cannon') {
    const big = k === 'cannon';
    const [at, len, level, rate, hz, body, amp, bolt, delay] =
      reports[weapon] || reports[big ? 'krupp' : 'rifle'];
    mechanical(
      at,
      len,
      level * amount,
      pan,
      rate * (0.99 + Math.random() * 0.02),
      0,
      cut,
    );
    one(k, amount * amp, pan, body, 0, cut);
    burst(
      hz,
      amount * (big ? 0.52 : 0.46),
      big ? 0.23 : weapon === 'zb26' ? 0.042 : 0.076,
    );
    one(
      big ? 'boom' : 'fire',
      amount * (weapon === 'zb26' ? 0.1 : 0.26),
      -pan,
      rate * 0.76,
      big ? 0.137 : 0.059,
      2600,
    );
    if (own && bolt) one('bolt', 0.65, 0.12, bolt, delay);
  } else if (k === 'water') {
    one('water', amount, pan);
    burst(7200, 0.11 * amount, 0.95, 0.09);
  } else if (k === 'boom') {
    one('boom', amount, pan, 0.89);
    one('cannon', amount * 0.66, pan, 0.77, 0.02);
    one('grit', amount * 0.65, pan, 0.93, 0.21);
  } else one(k, amount, pan, 1, 0, cut);
}
let nextMarch = 0;
export function menuMix() {
  nextMarch = 0;
  motor(null);
  combatUntil = nextStep = 0;
  prevReload = false;
  cue(0);
  bed('');
}
export function score(s, hero, view, intro, paused) {
  if (!ac || !hero || s.done || s.m === 'record') {
    menuMix();
    return;
  }
  motor(hero, paused);
  bed(s.sea ? 'sea' : 'land');
  if (amb)
    amb.filter.frequency.setTargetAtTime(
      s.sea
        ? 570 + Math.sin(s.t * 1.05) * 260
        : 310 + Math.cos(s.t * 0.5) * 125,
      ac.currentTime,
      0.08,
    );
  if (
    !intro &&
    (s.shots.length ||
      s.base < 60 ||
      hero.hp / hero.max < 0.38 ||
      s.units.some(
        (a) => a.team !== hero.team && a.hp > 0 && dist(a, hero) < 18,
      ))
  )
    combatUntil = s.t + 8;
  cue(!intro && s.t < combatUntil ? 3 : s.sea ? 1 : 2);
  if (part)
    part.g.gain.setTargetAtTime(
      levels[theme] * (paused ? 0.24 : intro ? 1.26 : 1),
      ac.currentTime,
      0.36,
    );
  if (paused || intro) return;
  if (!hero.vehicle && !s.sea && view.fps && hero.moving && s.t > nextStep) {
    nextStep = s.t + (view.sprint ? 0.29 : 0.415);
    burst(409, 0.27, 0.14);
    one('grit', 0.079, Math.sin(s.t * 7) * 0.4, 1.45, 0, 3200);
  }
  if (s.m === 'charge' && s.t > nextMarch) {
    nextMarch = s.t + 0.13 + Math.random() * 0.12;
    burst(230 + Math.random() * 190, 0.15, 0.11);
    one(
      'grit',
      0.055,
      Math.random() * 1.6 - 0.8,
      1.2 + Math.random() * 0.55,
      0.03,
      2300,
    );
  }
  if (hero.reload > 0 && !prevReload) {
    const vehicle = !!hero.vehicle,
      mg = hero.weapon === 'zb26',
      length = hero.reloadDuration || hero.reload;
    one('bolt', 0.79, 0.2, vehicle ? 0.6 : mg ? 0.84 : 1, 0.14);
    mechanical(
      21,
      0.42,
      1.45,
      -0.21,
      vehicle ? 0.58 : mg ? 0.86 : 1.2,
      length * 0.47,
      8500,
    );
    one('bolt', 0.7, 0.1, vehicle ? 0.76 : 1.47, length * 0.78);
  }
  prevReload = hero.reload > 0;
}
