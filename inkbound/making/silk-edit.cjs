// Cuts only, in 30 Hz frame units. The eight exchanges come from the same
// play session. The opening stays intact and the game runs at its own speed.
'use strict';
const fs = require('node:fs'),
  assert = require('node:assert/strict');
const { frames, audio, events, metrics } = JSON.parse(fs.readFileSync('making/silk-run.json'));
const intro = 354,
  folder = 'making/silk-film';
const clips = [
  [14, 156],
  [206, 327],
  [382, 500],
  [553, 685],
  [740, 825],
  [852, 958],
  [1014, 1149],
  [1197, 1354],
];
fs.mkdirSync(folder, { recursive: true });
const cues = [],
  cuts = [];
let next = 0;
function clip(a, b, bout) {
  assert.ok(a >= 0 && b > a && b <= frames);
  if (bout >= 0) {
    const shot = events.filter((r) => r[1] === bout && r[0] + intro >= a && r[0] + intro < b);
    for (const stage of ['catch', 'throw', 'fly'])
      assert.ok(
        shot.some((r) => r[2] === stage),
        'cut lost ' + stage,
      );
  }
  cuts.push({ bout, from: a, toExclusive: b, start: next, seconds: next / 30 });
  for (const [t, ...cue] of audio) {
    const tick = Math.round(t * 30);
    if (tick >= a && tick < b) cues.push([(next + tick - a) / 30, ...cue]);
  }
  const jpg = (i) => 'frame_' + String(i).padStart(4, '0') + '.jpg';
  for (let i = a; i < b; i++) {
    const source = 'making/silk-takes/' + jpg(i),
      out = folder + '/' + jpg(next++);
    fs.copyFileSync(source, out, fs.constants.COPYFILE_FICLONE);
  }
}
clip(0, intro, -1);
clips.forEach(([a, b], i) => clip(a + intro, b + intro, i));
assert.equal(next, 1350);
assert.equal(cuts[1].start, intro);
assert.ok(cues.length > 50 && cues.every(([time]) => time >= 0 && time < 45));
for (const [i, , , t, grip, shaft, other, foe] of metrics) {
  assert.ok(grip < 1e-5, 'knot at ' + i);
  assert.ok(Math.min(shaft, other, foe) >= -1e-4, 'shaft clearance at ' + i);
}
fs.writeFileSync('making/silk-cues.json', JSON.stringify(cues));
fs.writeFileSync('making/silk-edit.json', JSON.stringify({ fps: 30, frames: next, cuts }, null, 2));
console.log(
  'Frames',
  next,
  'sound events',
  cues.length,
  'contact samples',
  metrics.length,
  'cut points',
  cuts.map((x) => x.seconds.toFixed(2)).join(' '),
);
