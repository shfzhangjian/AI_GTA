// Node 18+ host regression. Four bosses × three party sizes × three species
// rotations. --stun checks the non-lethal opening instead of the execution.
// The fixture moves players and lowers boss health, never pet coordinates,
// weapon poses or attack results. All joins and U inputs use the real host.
'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { engine } = require('../lan.cjs');
const { api, ctx } = engine();
const meter = require('./crown-contact.cjs')(ctx);
const stun = process.argv.includes('--stun');

// Everything is expressed in the same [X, height, Z] frame as the rigs.
// Check the body and head together, not a ground circle. Fur, wing tips,
// tassels and individual toes are not part of this measurement.
function measure() {
  const { I, frame, pt, blend, zero } = Ink3;
  const g = G,
    f = g.boss,
    m = Duel.motion(f);
  const colliders = Clash.body(f, g.p, m);
  const target = colliders.slice();
  if (f.arm && m?.weight > 0.48) {
    const palm = frame(I, colliders.at(-1)[1], PI / 2 - Clash.facing(f, g.p), 0, 0, Clash.scale(f));
    const shaft = Clash.shaftFrame(palm, zero, m, f.arm);
    colliders.push([
      pt(shaft, [0, -Arms.butt[f.arm], 0]),
      pt(shaft, [0, Arms.reach(f.arm), 0]),
      3.2 * Clash.scale(f),
    ]);
  }
  for (const { p } of g.team) {
    const a = Acro.pose(p) || Duel.guardPose(p) || Technique.state(p);
    colliders.push(...Clash.hurtboxes(p, a));
    if (!a || a.leg || a.weight < 0.47) continue;
    const root = frame(I, [p.x, p.form.z, p.y], PI / 2 - p.heading, 0, 0, 1.08);
    const pole = Technique.weapon(a, p.form.z);
    const wrist = pt(root, pole.wrist),
      tip = pt(root, pole.tip);
    colliders.push([blend(wrist, tip, -(Arms.butt[p.weapon] + (a.slide || 0)) / pole.length), tip, 4.1]);
  }
  let clearance = Infinity,
    miss = -Infinity,
    hits = 0;
  for (const { buddy: b, pet: id } of g.team) {
    const k = Companions.size(g);
    const lo = [b.x - 10 * k * cos(b.h), b.z + 14 * k, b.y - 10 * k * sin(b.h)];
    const hi = [b.x + 14 * k * cos(b.h), b.z + 25 * k, b.y + 14 * k * sin(b.h)];
    const radius = k * (id === 2 ? 24 : 15);
    for (const [a, c, width] of colliders)
      clearance = min(clearance, Clash.nearest(lo, hi, a, c).gap - radius - width);
    colliders.push([lo, hi, radius]);
    const shot = b.link?.bolt;
    if (shot?.stop === g.time) {
      hits++;
      const distances = target.map(([a, c, width]) => Clash.nearest(shot.tip, shot.tip, a, c).gap - width);
      miss = max(miss, min(...distances));
    }
  }
  Companions.drawAssist(g);
  return { clearance, miss, hits };
}
const sample = vm.runInContext('(' + measure.toString() + ')', ctx);
const controls = ['墨团', '青岚', '金翎'];
const results = {
  mode: stun ? 'stun' : 'execute',
  cases: 0,
  frames: 0,
  petHits: [0, 0, 0],
  impacts: 0,
  worstMiss: -Infinity,
  closest: Infinity,
  maxTravel: 0,
};
function test(n, realm, shift) {
  meter.reset();
  for (let i = 0; i < n; i++) api.join({ trial: true, realm, pet: (i + shift) % 3, weapon: (i + shift) % 4 });
  const g = meter.get();
  const positions = () => g.team.map(({ buddy: b }) => [b.x, b.y, b.z]);
  let last = positions(),
    previous;
  function step() {
    api.step(1 / 60);
    if (previous === g.time) return;
    previous = g.time;
    const r = g.bossShot;
    if (r?.shared && r.members.length) {
      const { clearance, miss, hits } = sample();
      results.frames++;
      results.impacts += hits;
      results.closest = Math.min(results.closest, clearance);
      results.worstMiss = Math.max(results.worstMiss, miss);
      const key = [n, realm, shift, r.kind, g.time - r.since].join('/');
      assert.ok(clearance >= -0.01, key + ' pet capsule clearance ' + clearance);
      assert.ok(!hits || miss <= 0.01, key + ' bolt missed boss by ' + miss);
      for (const [i, { buddy: b }] of g.team.entries()) {
        const d = Math.hypot(b.x - last[i][0], b.y - last[i][1], b.z - last[i][2]);
        assert.ok(d < 18, key + ' discontinuity ' + d);
        results.maxTravel = Math.max(results.maxTravel, d);
        assert.ok(
          Object.values(b.pose)
            .filter((k) => typeof k === 'number')
            .every(Number.isFinite),
          key + ' invalid pose',
        );
      }
    }
    last = positions();
  }
  function wait(predicate, label) {
    for (let i = 0; i < 930; i++) {
      if (predicate()) return;
      step();
    }
    throw Error(label + ' timeout');
  }
  meter.setup(310);
  wait(() => !g.bossShot, 'entry');
  if (!stun) {
    meter.damage(0.47);
    wait(() => !g.bossShot, 'transformation');
  }
  meter.setup(130);
  meter.damage(stun ? 0.67 : 0.22);
  wait(() => g.bossShot?.kind === 'break', 'break');
  for (const s of g.team) api.input(s.id, { key: 'relay', fp: true, lock: g.boss.uid });
  wait(() => g.bossShot?.kind !== 'break', 'formation');
  wait(() => !g.bossShot || g.won, 'resolve');
  const contact = meter.hits();
  assert.equal(g.won, !stun);
  for (const { buddy: b, id, pet } of g.team) {
    const expected = contact.filter((h) => h.pid === id).length;
    assert.ok(expected >= 2);
    assert.equal(b.assists, expected, controls[pet] + ' should follow confirmed player contacts');
    results.petHits[pet] += b.assists;
  }
  results.cases++;
  for (let id = n; id; id--) api.leave(id);
}
for (const n of [2, 3, 4])
  for (let realm = 0; realm < 4; realm++) for (let shift = 0; shift < 3; shift++) test(n, realm, shift);
assert.equal(
  results.impacts,
  results.petHits.reduce((sum, v) => sum + v, 0),
);
console.log(results);
