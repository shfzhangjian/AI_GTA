'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const esbuild = require('esbuild');
const bundle = esbuild.buildSync({
  entryPoints: [require.resolve('../src/sim.js')],
  bundle: true,
  format: 'cjs',
  target: 'es2022',
  write: false,
}).outputFiles[0].text;
const tmp = { exports: {} };
new Function('module', bundle)(tmp);
const { create, layout, players, deploy, tick, canPlace } = tmp.exports;
const data = {};
new Function(
  'window',
  fs.readFileSync(require.resolve('../data/campaigns.js'), 'utf8'),
)(data);
let peak = 0;
function scenario(id, count = 1, kit = {}) {
  const c = data.CAMPAIGNS.find((v) => v.id === id);
  const s = create(c, 'charge'),
    map = layout(c);
  const ids = ['p1', 'p2', 'p3', 'p4'].slice(0, count);
  players(s, ids);
  deploy(s, c, map, kit);
  const hero = s.units.find((a) => a.user);
  assert.equal(s.units.filter((a) => !a.team && !a.user).length, 30);
  assert.equal(s.units.filter((a) => a.team).length, 26);
  assert(s.units.every((a) => a.assault));
  assert.equal(hero.yaw, 0);
  assert.equal(hero.z, 30);
  const step = (input = { fps: true }, dt = 0.05) => {
    const prev = s.score;
    tick(s, c, map, Object.fromEntries(ids.map((u) => [u, input])), dt);
    assert(s.score >= prev && s.score <= 100);
    for (const a of s.units)
      if (a.hp > 0) {
        assert(
          canPlace(map, a, a.x, a.z, a.heading),
          id + ' collision at ' + s.t + ' unit ' + a.id,
        );
        if (map.river && Math.abs(a.z) < 4.5) assert(Math.abs(a.x) < 5);
      }
    const packet = {
      id: '0'.repeat(16),
      token: '0'.repeat(48),
      type: 'state',
      data: { s, intro: 0, paused: false },
    };
    peak = Math.max(peak, Buffer.byteLength(JSON.stringify(packet)));
    assert(peak < 64 * 1024, 'oversized snapshot ' + peak);
  };
  return { s, step, hero };
}
for (const id of ['shanghai', 'sihang', 'xuzhou']) {
  const { s, step, hero } = scenario(id);
  const start = new Map(s.units.map((a) => [a.id, a.z]));
  let firstShot = 0,
    atSix = 0,
    atTwelve = 0;
  const hits = new Set();
  for (let frame = 1; frame <= 260; frame++) {
    step();
    if (frame === 20) {
      const front = s.units.filter(
        (a) =>
          !a.team &&
          !a.user &&
          a.moving &&
          a.z < hero.z &&
          a.z < start.get(a.id) - 3,
      );
      assert(front.filter((a) => a.x < 0).length >= 11);
      assert(front.filter((a) => a.x > 0).length >= 11);
    }
    if (s.serial && !firstShot) firstShot = s.t;
    if (frame === 120) atSix = s.serial;
    if (frame === 240) atTwelve = s.serial;
    for (const hit of s.impacts) if (hit.target) hits.add(hit.team);
  }
  assert(firstShot >= 3 && firstShot <= 5);
  assert(atTwelve - atSix >= 130);
  assert.equal(hits.size, 2);
  assert(s.defeated > 0 && s.wave >= 2);
  assert(s.units.some((a) => a.id > hero.id && a.team && a.moving));
  assert(s.units.some((a) => a.id > hero.id && !a.team && a.moving));
  assert.equal(s.done, '');
  console.log(
    id,
    'first contact',
    firstShot.toFixed(2),
    'shots 6–12s',
    atTwelve - atSix,
  );
}
for (const [id, count, kit, input] of [
  ['sihang', 1, {}, { fps: true, z: -1, yaw: 0, fire: true }],
  ['xuzhou', 4, { vehicle: 'hago' }, { to: { x: 0, z: -24 }, seq: 1 }],
]) {
  const { s, step, hero } = scenario(id, count, kit);
  if (kit.vehicle) assert.equal(hero.vehicle, kit.vehicle);
  for (let i = 0; !s.done && i < 600; i++) step(input);
  assert.equal(s.done, 'win', id);
  assert.equal(s.score, 100);
}
{
  // Four players holding the trigger while the front ranks exchange volleys.
  const { s, step, hero } = scenario('shanghai', 4, { gun: 'zb26' });
  assert.equal(hero.weapon, 'zb26');
  for (let i = 0; i < 410; i++) step({ fps: true, fire: true, yaw: 0 }, 1 / 30);
  assert.equal(s.done, '');
  assert(s.serial > 350);
}
console.log(
  'Charge formations, collisions, reinforcements and victory passed. Peak packet bytes',
  peak,
);
