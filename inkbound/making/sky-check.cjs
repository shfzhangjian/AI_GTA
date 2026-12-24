// Simulate the transfer from a landed pin into the four realm-specific
// launches, airborne contacts, shared finish and ground impact at 60 Hz.
'use strict';
const vm = require('node:vm'),
  assert = require('node:assert/strict');
const { api, ctx } = require('../lan.cjs').engine();
const direct = process.argv.includes('--direct');
const meter = require('./crown-contact.cjs')(ctx);
const { begin, altitude } = vm.runInContext(
  '({begin:(f)=>Crown.boundBreak(G,f,1,2),altitude:r=>Crown.altitude(r,G.time)})',
  ctx,
);
// A hold tracks one material point of the shaft, including the unarmed
// guardian's wrist. Only the attacker/defender pair is allowed to convert it.
const gripGap = vm.runInContext(
  `(f, s) => {
 const [a,b] = Snared.shaft(f, Duel.motion(f));
 return Math.hypot(...Ink3.D(s.anchor,Ink3.blend(a,b,s.grip)));
}`,
  ctx,
);
let bindFrames = 0,
  timeoutReleases = 0,
  maxGripGap = 0;
let cases = 0,
  frames = 0,
  hits = 0,
  airborne = 0,
  errors = 0,
  collisions = 0,
  highest = 0;
for (const realm of [0, 1, 2, 3])
  for (const n of [2, 3, 4])
    for (const shift of [0, 1, 2, 3])
      for (const lethal of [false, true]) {
        meter.reset();
        for (let i = 0; i < n; i++) api.join({ trial: true, realm, weapon: (i + shift) % 4, pet: i % 3 });
        const g = meter.get(),
          f = g.boss;
        const out = { samples: {}, frames: 0 };
        let pin = null,
          margin = null;
        function wait(done, label = 'start') {
          for (let i = 0; i < 750; i++) {
            if (done()) return;
            api.step(1 / 60);
            if (f.bind) {
              const s = g.team[0].p.silk;
              assert(s?.bossBind && f.bind.pid === 1);
              pin ??= s.grip;
              assert.equal(pin, s.grip);
              if (f.bind.t > 0) maxGripGap = Math.max(maxGripGap, gripGap(f, s));
              if (f.bind.point) margin = f.bind.margin;
              meter.observe(out, true, true);
              bindFrames++;
            }
          }
          throw Error(label + ' unresolved setup at ' + g.time);
        }
        meter.setup(310);
        wait(() => !g.bossShot);
        if (lethal) {
          meter.damage(0.47);
          wait(() => !g.bossShot);
        }
        meter.setup(direct ? 130 : 100);
        const hp = f.hp;
        if (direct) assert(begin(f));
        else {
          api.input(1, { key: 'mantle', fp: true, lock: f.uid });
          wait(() => f.bind, 'cast');
          wait(() => f.bind.t > 0.36, 'tighten');
          api.input(2, { key: 'relay', fp: true, lock: f.uid });
          wait(() => g.bossShot, 'assist');
          assert(g.bossShot.bound && g.bossShot.binder === 1 && g.bossShot.breaker === 2);
          assert(margin !== null && margin >= -0.1 && margin < 0.81);
          assert(!f.bind && !g.team[0].p.silk && !g.team[1].p.airAction?.breach);
        }

        const stages = [],
          air = [],
          failures = [];
        let stamp = -1;
        for (let i = 0; i < 950 && g.bossShot; i++) {
          api.step(1 / 60);
          const r = g.bossShot;
          if (!r || g.time === stamp) continue;
          stamp = g.time;
          assert(r.bound);
          if (stages.at(-1) !== r.kind) stages.push(r.kind);
          const z = altitude(r);
          highest = Math.max(highest, z);
          if (r.kind === 'fall' && r.sent) assert(z <= 0.001);
          if (r.kind === 'chain' && r.index > 0 && r.points.length && r.points[0].t === g.time) {
            air.push([r.index, z, g.team[r.pid - 1].p.form.z]);
          }
          if (i % 10 === 0) JSON.parse(api.snapshot());
          meter.observe(out, true);
        }
        const contacts = meter.hits();
        for (const a of contacts) if (a.bodyGap > 0.001 || a.contactGap > 0.001) failures.push(['gap', a]);
        if (contacts.length !== 4 + n) failures.push(['hits', contacts.map((x) => [x.pid, x.turn])]);
        if (air.length !== 3 || air.some(([index, z, a]) => z < 25 || a < 20)) failures.push(['air', air]);
        if (stages.join() !== 'break,chain,finish,fall' || g.bossShot) failures.push(['stages', stages]);
        if (lethal ? f.hp > 0 : !(f.hp > hp * 0.51 && f.hp < hp)) failures.push(['hp', hp, f.hp]);
        for (const [key, sample] of Object.entries(out.samples))
          if (sample.pierced) {
            collisions += sample.pierced;
            failures.push([
              key,
              sample.pid,
              sample.target,
              +sample.t.toFixed(3),
              +sample.worst.toFixed(2),
              sample.pierced,
            ]);
          }
        if (failures.length) {
          errors++;
          console.log(realm, n, shift, lethal, JSON.stringify(failures));
        }
        cases++;
        hits += contacts.length;
        frames += out.frames;
        airborne += air.length;
        for (let i = n; i >= 1; i--) api.leave(i);
      }
// With no second input the cloth must unwind rather than invent a hit.
if (!direct)
  for (const realm of [0, 1, 2, 3]) {
    meter.reset();
    for (const weapon of [2, 3]) api.join({ trial: true, realm, weapon });
    const g = meter.get(),
      f = g.boss,
      arm = f.arm;
    meter.setup(310);
    for (let i = 0; i < 300 && g.bossShot; i++) api.step(1 / 60);
    meter.setup(100);
    api.input(1, { key: 'mantle', fp: true, lock: f.uid });
    for (let i = 0; i < 120 && !f.bind; i++) api.step(1 / 60);
    assert(f.bind);
    const hp = f.hp;
    for (let i = 0; i < 300 && f.bind; i++) api.step(1 / 60);
    assert(!f.bind && !f.rite && !g.team[0].p.silk && !g.team[0].p.airAction && f.bindCD > g.time);
    assert.equal(f.hp, hp);
    assert.equal(f.arm, arm);
    assert.equal(meter.hits().length, 0);
    timeoutReleases++;
    api.leave(2);
    api.leave(1);
  }
console.log({
  cases,
  frames,
  bindFrames,
  timeoutReleases,
  maxGripGap,
  hits,
  airborne,
  highest,
  collisions,
  errors,
});
assert(maxGripGap < 0.001);
assert.equal(errors, 0);
