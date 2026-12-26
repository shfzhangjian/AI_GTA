'use strict';
// node motion-lab/takes/build.cjs — local data only, no dependencies.
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict');
const load = (file) => fs.readFileSync(path.join(__dirname, file), 'utf8');
const ids = ['staff', 'spear', 'baton', 'draw'];
const takes = ids.map((id, i) => {
  const track = JSON.parse(load('../references/' + (id === 'draw' ? 'baton/draw.json' : id + '/track.json')));
  const qc = JSON.parse(
    load('../references/' + (id === 'draw' ? 'baton/draw-quality.json' : id + '/quality.json')),
  );
  const length = track.frames.length;
  assert.equal(length, [29, 23, 26, 32][i], id + ' phase labels need review');
  assert.equal(qc.usable ?? qc.validPoseCount, length - (qc.filled?.length || 0));
  assert.equal(Math.round(track.hit * (length - 1)), [18, 17, 13, 12][i]);
  assert.equal(track.hand, ['L', 'L', 'R', 'R'][i]);
  assert(/^https:\/\//.test(track.source));
  const names = [
    'pelvis',
    'head',
    ...['L', 'R'].flatMap((s) =>
      ['hip', 'knee', 'foot', 'toe', 'shoulder', 'elbow', 'hand'].map((k) => k + s),
    ),
  ];
  for (const f of track.frames)
    for (const key of names) assert(f[key].length === 3 && f[key].every(Number.isFinite));
  return { ...track, id, valid: qc.usable ?? qc.validPoseCount };
});
const html = load('viewer.html').replace('/*TAKES*/', JSON.stringify(takes).replaceAll('<', '\\u003c'));
assert(html.includes('const takes=[{'));
fs.writeFileSync(path.join(__dirname, 'index.html'), html);
console.log(
  'Built ' +
    Buffer.byteLength(html) +
    ' bytes · ' +
    takes.map((t) => t.id + ' ' + t.frames.length).join(', '),
);
