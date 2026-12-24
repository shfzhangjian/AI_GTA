// node making/four-rebuff.cjs
// Four-client LAN simulation. Seeds choose the counters. No action is injected
// into Crown or Rebuff, and hits are checked before the next physics tick.
'use strict';
const { engine } = require('../lan.cjs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { api, ctx } = engine();

function fixture() {
  function place(waiting) {
    const f = G.boss;
    const radius = waiting ? 320 : 28 * Clash.scale(f) + 5;
    // Clear incidental interference. The four slots are separated so any
    // horizontal displacement after contact must come from the launch.
    for (const { id, p, buddy } of G.team) {
      const phi = (TAU * (id - 1)) / G.team.length;
      Object.assign(p, at(f, phi, radius), { inv: 0, fire: 99, heading: phi + PI, aim: phi + PI });
      buddy.fire = 99;
    }
    G.shots = [];
    G.hazards = [];
    G.bursts = [];
    for (const o of G.props) if (dist(o, f) < 466) o.broken = true;
    Object.assign(f, { cd: 9, speed: 0, readCD: 99, breath: 99 });
  }
  // Observe the exact launch tick: check the toe's posed point against the
  // pre-launch capsules, before movePlayer integrates the first airborne step.
  const contacts = [];
  const step = Rebuff.step;
  Rebuff.step = (g, f, row, time, dt) => {
    const old = row.points.length;
    const before = g.team.map(({ p }) => ({ x: p.x, y: p.y, boxes: Clash.hurtboxes(p) }));
    step(g, f, row, time, dt);
    for (const q of row.points.slice(old)) {
      const p = before[q.pid - 1];
      const toe = Regalia.kickPoint(f);
      let gap = null,
        error = null;
      if (toe) {
        const tip = [toe.x, toe.z, toe.y];
        const loc = [q.x, q.z, q.y];
        const near = p.boxes
          .map(([a, b, r]) => {
            const test = Clash.nearest(tip, tip, a, b);
            return { gap: test.gap - r - 4.4 * Clash.scale(f), center: test.y };
          })
          .sort((a, b) => a.gap - b.gap)[0];
        const expected = Ink3.blend(tip, near.center, 0.46);
        gap = near.gap;
        error = hypot(...Ink3.D(loc, expected));
      }
      contacts.push({ id: q.pid, x: p.x, y: p.y, time, gap, error });
    }
  };
  return {
    place,
    world: () => G,
    seed(n) {
      Math.random = randomSeed(n);
      contacts.length = 0;
    },
    contacts,
  };
}
const meter = vm.runInContext('(' + fixture.toString() + ')()', ctx);
const stats = {
  rounds: 0,
  single: 0,
  double: 0,
  blast: 0,
  contacts: 0,
  dashes: 0,
  jumps: 0,
  landings: 0,
  maxDrift: 0,
};
const distances = { kick: new Set(), blast: new Set() };

function trial(realm, seed, escape) {
  meter.seed(2376);
  for (let weapon = 0; weapon < 4; weapon++) api.join({ trial: true, realm, weapon });
  const g = meter.world(),
    boss = g.boss;
  const label = 'R' + realm + ' seed ' + seed + ' ' + (escape || 'stand');
  function until(check, stage, observe = () => {}) {
    for (let frame = 0; frame < 440; frame++) {
      if (check()) return;
      api.step(1 / 60);
      observe();
    }
    assert.fail(label + ' timeout at ' + stage);
  }
  meter.place(true);
  until(() => !boss.rite, 'arrival');
  meter.place(false);
  meter.seed((seed + realm * 11) * 17743);
  api.input(1, { key: 'strike', val: Math.PI });
  until(() => boss.rite?.kind === 'repulse', 'counter');
  const r = boss.rite;
  const kind = r.blast ? 'blast' : r.targets.length === 2 ? 'double' : 'single';
  const tracked = new Map();
  assert.equal(new Set(r.targets.map((q) => q.id)).size, r.targets.length, label + ' duplicate targets');
  assert.equal(r.targets.length, { single: 1, double: 2, blast: 4 }[kind], label + ' target count');
  if (escape) assert.equal(kind, escape === 'jump' ? 'blast' : 'double', label + ' unexpected replay');
  const avoid = escape && r.targets[0];
  let input = false,
    cleared = false;
  until(
    () => !boss.rite && !g.team.some(({ p }) => p.airAction?.repulsed),
    'recovery',
    () => {
      const t = g.time - r.since;
      if (avoid) {
        const p = g.team[avoid.id - 1].p;
        const angle = ((avoid.id - 1) * Math.PI) / 2;
        if (!input && t >= avoid.when - (escape === 'dash' ? 0.118 : 0.208)) {
          api.input(avoid.id, { key: escape, x: Math.cos(angle), y: Math.sin(angle) });
          input = true;
        }
        if (Math.abs(t - avoid.when) < 0.025 && (escape === 'dash' ? p.dash > 0 : p.form.z > 26))
          cleared = true;
      }
      for (const { p, id } of g.team) {
        const a = p.airAction;
        if (!a?.repulsed) continue;
        const q = r.targets.find((v) => v.id === id);
        assert.ok(q, label + ' launched a non-target');
        const f = p.form;
        assert.ok(Number.isFinite(f.z + f.vz + p.x + p.y) && f.z >= 0, label + ' impossible pose');
        assert.equal(a.range, q.range, label + ' range resampled');
        assert.equal(a.flight, q.flight, label + ' flight resampled');
        const state = tracked.get(id) || { apex: 0, landed: false, travel: 0 };
        assert.ok(a.travel >= state.travel && a.travel <= q.range + 0.0001, label + ' flight reversed');
        if (a.landed) {
          assert.equal(f.z, 0, label + ' ground contact');
          state.landed = true;
        }
        state.apex = Math.max(state.apex, f.z);
        state.travel = a.travel;
        tracked.set(id, state);
      }
    },
  );
  if (escape) {
    assert.ok(input && cleared, label + ' failed to evade on cue');
    assert.ok(!tracked.has(avoid.id), label + ' launch despite evasion');
    stats[escape === 'dash' ? 'dashes' : 'jumps']++;
  } else stats[kind]++;
  const expected = r.targets.filter((q) => q.id !== avoid?.id);
  assert.equal(meter.contacts.length, expected.length, label + ' missing or extra hits');
  assert.equal(tracked.size, expected.length, label + ' missing flight');
  for (const q of expected) {
    const point = meter.contacts.find((v) => v.id === q.id);
    const state = tracked.get(q.id);
    const p = g.team[q.id - 1].p;
    assert.ok(point && state && state.landed, label + ' missing recovery P' + q.id);
    assert.ok(Math.abs(point.time - q.when) < 0.06, label + ' off-time contact');
    if (!r.blast) {
      assert.ok(point.gap !== null && point.gap <= 0.00001, label + ' toe missed the player');
      assert.ok(point.error <= 0.00001, label + ' incorrect point of impact');
      stats.contacts++;
    }
    const [lo, hi] = r.blast ? [156, 344] : [103, 262];
    assert.ok(q.range >= lo && q.range <= hi, label + ' range out of bounds');
    distances[r.blast ? 'blast' : 'kick'].add(q.range.toFixed(3));
    assert.ok(state.apex > 20, label + ' no visible lift');
    assert.ok(
      !p.airAction && p.form.z === 0 && p.form.air === 0 && p.form.vz === 0,
      label + ' still airborne',
    );
    const drift = Math.abs(Math.hypot(p.x - point.x, p.y - point.y) - q.range);
    assert.ok(drift < 0.001, label + ' landing drift ' + drift);
    stats.maxDrift = Math.max(stats.maxDrift, drift);
    stats.landings++;
  }
  stats.rounds++;
  for (let id = 4; id; id--) api.leave(id);
  return kind;
}

for (let realm = 0; realm < 4; realm++) {
  const found = new Map();
  for (let seed = 1; seed <= 32 && found.size < 3; seed++) {
    const kind = trial(realm, seed, null);
    found.set(kind, seed);
  }
  assert.equal(found.size, 3, 'Missing counter in realm ' + realm);
  // Repeat identical sequences with a last-moment roll and a timed jump.
  trial(realm, found.get('double'), 'dash');
  trial(realm, found.get('blast'), 'jump');
}
for (const [kind, values] of Object.entries(distances))
  assert.ok(values.size >= 4, kind + ' launch distances never vary');
console.log({ ...stats, uniqueKickRanges: distances.kick.size, uniqueBlastRanges: distances.blast.size });
