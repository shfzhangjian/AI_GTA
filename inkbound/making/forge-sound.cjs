// Align the existing in-game Sound recordings to the event log from the renderer.
// Keep the existing score regions intact. Mixed-in foley comes from the same
// mono, 32 kHz Sound recordings the game plays on its live Web Audio bus.
const fs = require('node:fs');
const key = process.argv[2];
if (!['forge','armed','pair'].includes(key)) throw Error('Use forge, pair or armed');
const rate = 48000,
  count = 1350,
  duration = count / 30,
  frames = count * 1600;
const folder = 'making/audio-source/';
function read(length) {
  const file = fs
    .readdirSync(folder)
    .find((f) => f.startsWith('music-' + length + 's-') && f.endsWith('.wav'));
  const wav = fs.readFileSync(folder + file);
  if (
    wav.readUInt32LE(24) !== rate ||
    wav.readUInt16LE(22) !== 2 ||
    wav.readUInt16LE(34) !== 16 ||
    wav.length !== 44 + length * rate * 4 ||
    wav.toString('utf8', 36, 40) !== 'data'
  )
    throw Error('Stereo PCM expected: ' + file);
  return wav;
}
const score = read(96),
  fx = Buffer.concat([read(12).subarray(44), read(14).subarray(44)]);
const bed = new Float32Array(frames * 2),
  effects = new Float32Array(frames * 2);
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => {
  x = clamp(x);
  return x * x * (3 - 2 * x);
};
function excerpt(at, start, end, attack, release, gain) {
  const off = Math.round((start - at) * rate);
  for (let i = Math.round(at * rate); i < Math.round(end * rate); i++) {
    const t = i / rate,
      k = gain * ease((t - at) / attack) * ease((end - t) / release);
    for (let c = 0; c < 2; c++) bed[i * 2 + c] += (score.readInt16LE(44 + (i + off) * 4 + c * 2) * k) / 32768;
  }
}
// Keep the opening's native recording, then the game's exploration, duel
// and victory regions. Keep the music rolling across the action cuts.
const duel = duration - 24,
  win = duration - 1.25;
excerpt(0, 0, 11.91, 0.024, 0.25, 0.79);
excerpt(11.69, 23.97, duel + 0.12, 0.2, 0.31, 0.66);
excerpt(duel - 0.2, 63.8, win + 0.16, 0.26, 0.32, 0.74);
excerpt(win - 0.18, 94.38, duration, 0.19, 0.25, 0.75);
const events = JSON.parse(fs.readFileSync('making/' + key + '-cues.json'));
// The game's self-contained WAV bank is also the recording master. Keep the
// original events' density curve independent of the added mechanical layer.
const legacy = events.filter(([, name]) => !name.startsWith('forge/'));
const source = fs.readFileSync('src/forge-fx.js', 'utf8');
const data = source.match(/const wavs = (\{[\s\S]*?\});/);
if (!data) throw Error('Missing in-game foley bank');
const bank = JSON.parse(data[1]);
for (const key of Object.keys(bank)) bank[key] = bank[key].map(encoded => {
  const wav = Buffer.from(encoded, 'base64');
  if (wav.readUInt16LE(20) !== 1 || wav.readUInt16LE(22) !== 1 || wav.readUInt32LE(24) !== 32000 ||
      wav.readUInt16LE(34) !== 16 || wav.toString('ascii', 36, 40) !== 'data' ||
      wav.readUInt32LE(40) + 44 !== wav.length) throw Error('Invalid PCM foley ' + key);
  return wav.subarray(44);
});
const levels = {step: 1.24, servo: 1.53, sweep: 1.26, hit: 1.19, heavy: 1.18};
const byType = {};
function foley(t, name, gain, speed, variant) {
  const wav = bank[name]?.[variant];
  if (!wav || ![t,gain,speed].every(Number.isFinite) || !(speed > 0) || t < 0 || t >= duration)
    throw Error('Invalid foley event ' + JSON.stringify({t, name, gain, speed, variant}));
  byType[name] = (byType[name] || 0) + 1;
  const from = Math.round(t * rate), step = 32000 * speed / rate;
  const total = wav.length / 2, level = gain * levels[name] / 32768;
  for (let i=0; i*step<total && from+i<frames; i++) {
    const pos = i * step, j = Math.floor(pos), frac = pos - j;
    const a = wav.readInt16LE(2*j), b = j+1 < total ? wav.readInt16LE(2*j+2) : 0;
    const value = (a + (b - a)*frac) * level;
    effects[(from+i)*2] += value;
    effects[(from+i)*2+1] += value;
  }
}
const weights = {
  click: 0.65,
  whip: 1.92,
  hit: 3.4,
  cat: 3.2,
  ping: 4.1,
  swish: 3.32,
  crack: 1.83,
  sweep: 1.27,
  kick: 1.55,
  quake: 1.88,
  landKick: 1.12,
  splitWood: 1.37,
  splat: 0.96,
};
for (const [t, name, volume, speed, offset, len, level] of events) {
  if (name.startsWith('forge/')) {
    foley(t, name.slice(6), volume, speed, offset);
    continue;
  }
  const at = Math.round(t * rate),
    inpoint = Math.round(offset * rate),
    duration = (len * rate) / speed;
  const density = legacy.reduce((d, v) => d + (Math.abs(t - v[0]) < 0.38 ? 1 : 0), 0);
  const scale =
    name === 'quake' || (name === 'ping' && volume > 0.8)
      ? 1
      : Math.min(1, Math.sqrt(9 / Math.max(1, density)));
  const trim = name === 'ping' && volume < 0.2 ? 0.53 : name === 'quake' && t === 7 ? 0.44 : 1;
  const gain = level * volume * (weights[name] || 1.55) * scale * trim;
  for (let i = 0; i < duration && i + at < frames; i++) {
    const f = inpoint + i * speed,
      pos = Math.floor(f),
      u = f - pos;
    const env = gain * Math.min(1, (duration - i) / 460, (i + 1) / 36);
    for (let c = 0; c < 2; c++) {
      const index = pos * 4 + c * 2;
      effects[(at + i) * 2 + c] +=
        ((fx.readInt16LE(index) * (1 - u) + fx.readInt16LE(index + 4) * u) * env) / 32768;
    }
  }
}
const out = Buffer.alloc(44 + 4 * frames);
score.copy(out, 0, 0, 44);
out.writeUInt32LE(out.length - 8, 4);
out.writeUInt32LE(out.length - 44, 40);
let hot = 0,
  duck = 0,
  peak = 0;
const master = Number(process.argv[3] || 1);
for (let i = 0; i < frames; i++) {
  const level = Math.max(Math.abs(effects[i * 2]), Math.abs(effects[i * 2 + 1]));
  duck = Math.max(duck * 0.999845, Math.min(0.23, level * 0.3));
  for (let c = 0; c < 2; c++) {
    const j = i * 2 + c;
    let y = master * (effects[j] + bed[j] * (1 - duck)) * ease((frames - i) / rate / 0.28);
    if (Math.abs(y) > 0.64) {
      hot++;
      y = Math.sign(y) * (0.64 + 0.178 * Math.tanh((Math.abs(y) - 0.64) / 0.178));
    }
    peak = Math.max(peak, Math.abs(y));
    out.writeInt16LE(Math.round(y * 32767), 44 + 2 * j);
  }
}
fs.writeFileSync('making/' + key + '-mix.wav', out);
console.log('Motion foley:', byType);
console.log(
  key,
  events.length,
  'events',
  20 * Math.log10(peak),
  'dB peak',
  (100 * hot) / (frames * 2),
  '% limited',
);
