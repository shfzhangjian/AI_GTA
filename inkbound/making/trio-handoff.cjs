// Run all three seats from the coached drill through the same simulation
// as offline play. No ghost contacts, direct warps or bonus damage.
'use strict';
const { engine } = require('../lan.cjs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
function run(slot, arms, dt) {
  Math.random = randomSeed(101);
  Team.practice(true);
  const g = G,
    f = g.training.foe;
  const crew = g.team.map((s) => s.p);
  crew.forEach((p, i) => {
    p.weapon = arms[i];
  });
  const cases = [],
    low = {},
    events = [],
    last = new Map(),
    seen = new Set(),
    speeds = {};
  for (let i = 0; i < slot; i++) Relay.rotate();
  function measure(p, q, name) {
    const m = Technique.state(p);
    if (!m || m.weight < 0.8) return;
    const v = Technique.weapon(m, p.form.z);
    const base = Ink3.frame(Ink3.I, [p.x, p.form.z, p.y], PI / 2 - p.heading, 0, 0, 1.08);
    const palm = Ink3.pt(base, v.wrist),
      tip = Ink3.pt(base, v.tip),
      tail = Ink3.blend(palm, tip, -(Arms.butt[p.weapon] + (m.slide || 0)) / v.length);
    if (![...tip, ...palm, ...tail, ...(m.feet?.flat() || [])].every(Number.isFinite))
      throw Error('Nonfinite pose');
    if (name === 'self') {
      const prev = last.get(p.pid);
      if (prev) {
        const k = p.pid + '-' + p.weapon;
        const delta = hypot(...Ink3.D(tip, prev));
        if (!speeds[k] || speeds[k][0] < delta)
          speeds[k] = [
            +delta.toFixed(2),
            p.tech?.relayStep,
            +Technique.part(p).toFixed(3),
            +g.time.toFixed(2),
          ];
      }
      last.set(p.pid, tip);
    }
    for (const [i, [x, y, r]] of (name === 'victim'
      ? Clash.body(f, p, Duel.motion(f))
      : Clash.hurtboxes(q)
    ).entries()) {
      const near = Clash.nearest(tail, tip, x, y);
      const gap = near.gap - r;
      if (!low[name] || gap < low[name][0])
        low[name] = [
          +gap.toFixed(4),
          p.pid,
          p.weapon,
          i,
          +near.u.toFixed(2),
          p.tech?.relayStep,
          +Technique.part(p).toFixed(3),
          +g.time.toFixed(3),
        ];
    }
  }
  let cue = false;
  for (let i = 0; i < Math.ceil(3.7 / dt); i++) {
    if (i === Math.round(0.27 / dt)) Relay.request();
    if (slot && !cue && g.relay?.stage === (slot === 1 ? 'rise' : 'air') && g.time - g.relay.since > 0.193) {
      cue = true;
      Relay.request();
    }
    simulate(dt);
    for (const p of crew) {
      if (p.tech?.contact && !seen.has(p.tech)) {
        seen.add(p.tech);
        events.push([p.pid, p.tech.relayStep, +g.time.toFixed(3)]);
      }
      for (const q of crew) measure(p, q, p === q ? 'self' : 'ally');
      if (f.hp > 0) measure(p, f, 'victim');
    }
    if (g.relay && cases.at(-1) !== g.relay.stage) cases.push(g.relay.stage);
    if (cases.at(-1) === 'land' && !g.relay && !crew.some((p) => p.airAction)) break;
  }
  return { slot, arms, dt, events, low, speeds, stages: cases.join('/'), craters: g.craters.length };
}
for (let slot = 0; slot < 3; slot++) {
  const { ctx } = engine();
  ctx.structuredClone = structuredClone;
  vm.runInContext('const chosen=0;', ctx);
  const test = vm.runInContext('(' + run.toString() + ')', ctx);
  for (const hz of [30, 60, 120]) {
    const result = test(slot, [1, 2, 3], 1 / hz);
    assert.equal(result.stages, 'rise/air/smash/fall/land');
    assert.equal(result.events.length, 4);
    assert.equal(result.events.map((e) => e[0]).join(''), ['1223', '2113', '2331'][slot]);
    assert.equal(result.events.map((e) => e[1]).join(''), '1234');
    assert.equal(result.craters, 1);
    for (const who of ['self', 'ally', 'victim'])
      assert.ok(
        result.low[who][0] > 0,
        'Weapon centerline crossed ' + who + ' ' + JSON.stringify(result.low[who]),
      );
    const jump = Math.max(...Object.values(result.speeds).map((x) => x[0]));
    assert.ok(jump <= (hz === 30 ? 68 : 48), 'Excessive tip displacement ' + JSON.stringify(result.speeds));
    console.log(
      'Seat',
      slot + 1,
      hz + 'Hz',
      result.events.map((e) => e[0]).join(' → '),
      'minimum gap',
      Math.min(...Object.values(result.low).map((x) => x[0])),
      'biggest tip step',
      jump,
    );
  }
}
