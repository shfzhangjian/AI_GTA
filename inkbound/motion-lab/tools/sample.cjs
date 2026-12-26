// Run with node motion-lab/tools/sample.cjs from the game checkout.
// The VM executes the original solver. Observe its post-IK draw commands
// before they enter WebGL, without editing or bundling any game files.
'use strict';
const { engine } = require('../../lan.cjs');
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const { ctx } = engine();

function recordDraws() {
  let upper;
  const chains = [], shoes = [];
  Ink3.emit = Ink3.solid = Quill.advance = () => {};
  Ink3.stick = (f, a, b, r, color, material, edge, shape) => {
    if (upper && a === upper.b) {
      chains.push([upper.a, a, b].map(v => Ink3.pt(f, v)));
      upper = null;
    } else if (shape === 'rod' && f === Ink3.I) {
      upper = { a, b };
    }
  };
  Ink3.ball = (f, center, radii) => {
    // The first shoe ellipsoid is emitted in its own yaw/pitch frame.
    if (radii[2] === 5.98 || radii[2] === 5.16) shoes.push(f);
  };
  return pose => {
    chains.length = shoes.length = 0;
    upper = null;
    const rig = Rigs.fighter(Ink3.I, pose);
    if (chains.length !== 4 || shoes.length !== 2) throw Error('Unexpected fighter draw order');
    const points = { pelvis: rig.spine[3], head: rig.face };
    for (const [i, side] of ['R', 'L'].entries()) {
      const [hip, knee, foot] = chains[i];
      const [shoulder, elbow, hand] = chains[i + 2];
      if (hypot(...Ink3.D(foot, shoes[i][3])) > 1e-6) throw Error('Ankle mismatch');
      const toe = Ink3.pt(shoes[i], [0, 0, 5.8]);
      for (const [name, p] of Object.entries({hip, knee, foot, toe, shoulder, elbow, hand}))
        points[name + side] = p;
    }
    // +Z forward in Ink3. Rotate +90° about Y and retain native units.
    return Object.fromEntries(Object.entries(points).map(([name, [x,y,z]]) =>
      [name, [z, y, -x].map(v => +v.toFixed(6))]));
  };
}
function sample() {
  const series = (fn) => Array.from({ length: 121 }, (_, i) => fn(i / 120));
  const hero = { arm: 0, turn: -0.11, lower: 0.24, close: false };
  // Pick a contiguous interval centered on a breathing crest, so the
  // breathing oscillator has equal end values without a loop crossfade.
  const time = (u, duration) => PI / (2 * 3.36) + (u - 0.5) * duration;
  const cycle = TAU / (2.4 + 12);
  const walk = series(u => draw({
    ...hero, t: time(u, cycle), walk: 1, phase: TAU * (u - 0.25),
  }));

  newGame(chosen);
  G.foes = []; G.props = [];
  Technique.kick();
  const player = G.p;
  if (player.tech.kind !== 'push' || player.tech.sign !== 1) throw Error('Expected the first front kick');
  const kick = series(u => {
    G.time = time(u, player.swingTime);
    player.swing = player.swingTime * (1 - u);
    return draw({ ...hero, t: G.time, swing: player.swing > 0 ? u : 0, tech: Technique.state(player) });
  });

  // Enter the normal first training exchange against a stationary player.
  // Duel.enemy applies lunge and hit detection. Only its local skeleton is
  // saved, including the guard-target fit and post-contact recoil.
  Duel.practice();
  const p = G.p, f = G.training.foe;
  // Choose an idle phase with matching raised-hand height at the two ends.
  f.x = p.x; f.y = p.y - 50; f.age = G.time = 2.8803;
  const advance = dt => {
    G.time += dt;
    Duel.enemy(G, f, dt, dist(f,p), angle(f,p));
  };
  advance(0);
  const a = f.art;
  if (a.kind !== 'jab' || a.sign !== -1 || f.arm) throw Error('Expected unarmed training jab');
  const duration = a.wind + a.rest;
  const punch = series(u => {
    const target = u * duration;
    // A render frame can straddle contact. Integrate precisely to that
    // event, then continue to the requested sample on the same time grid.
    if (a.t < a.wind && target > a.wind) advance(a.wind - a.t);
    if (target > a.t) advance(target - a.t);
    const cast = smooth(105, 32, dist(f,p)) * (0.53 + 0.47 * sin(G.time * 12));
    return draw({ kind: f.kind, tech: Duel.motion(f), t: G.time, cast, turn: cast * 0.5, close: false });
  });
  if (!a.touch) throw Error('Training jab failed to connect');
  return {walk, kick, punch};
}

const inject = js => vm.runInContext(js, ctx);
inject('const chosen = 0, draw = (' + recordDraws + ')();');
inject(fs.readFileSync(path.join(__dirname, '../../src/rigs.js'), 'utf8'));
const samples = inject('(' + sample + ')()');
function check(a, b, length) {
  assert.ok(Math.abs(Math.hypot(...a.map((x, i) => x - b[i])) - length) < 3e-6);
}
for (const [key, frames] of Object.entries(samples)) {
  for (const q of frames) {
    assert.equal(Object.keys(q).length, 16);
    for (const p of Object.values(q)) assert.ok(p.length === 3 && p.every(Number.isFinite));
    check(q.pelvis, q.head, 30.8);
    check(q.shoulderL, q.shoulderR, 6.62);
    for (const s of ['L','R']) {
      check(q['hip'+s], q['knee'+s], 15.9);
      check(q['knee'+s], q['foot'+s], 15.36);
      check(q['foot'+s], q['toe'+s], 5.8);
      check(q['shoulder'+s], q['elbow'+s], 12.35);
      check(q['elbow'+s], q['hand'+s], 11.62);
    }
  }
  const limb = key === 'punch' ? 'handR' : 'footL';
  const max = Math.max(...frames.map(q => q[limb][0]));
  const peak = frames.map((q, i) => i).filter(i => frames[i][limb][0] === max);
  console.log(key, frames.length, limb, 'peak', peak[0], 'to', peak.at(-1), frames[peak[0]][limb]);
}
assert.deepEqual(samples.walk[0], samples.walk.at(-1));
assert.deepEqual(samples.kick[0], samples.kick.at(-1));
const output = [
  '// Generated by tools/sample.cjs from Ink3 and Rigs.fighter. Local units, X forward, Y up, Z right.',
  '// hand = wrist, foot = ankle, toe = 5.8 along the shoe axis. Each clip includes both endpoints.',
  '// Walk 2π/14.4 s and K front kick 0.44 s use the brush stance. Training jab 0.77 s is unarmed.',
  'export const samples = {',
  ...Object.entries(samples).map(([name, frames]) =>
    '  ' + name + ': [\n' + frames.map(q => '    ' + JSON.stringify(q)).join(',\n') + '\n  ],'),
  '};', '',
].join('\n');
fs.writeFileSync(path.join(__dirname, '../src/source.js'), output);
