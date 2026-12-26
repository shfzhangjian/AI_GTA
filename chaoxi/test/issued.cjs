'use strict';
const assert = require('node:assert/strict'),
  fs = require('node:fs');
const world = {};
for (const n of ['campaigns', 'surrenders', 'milestones'])
  new Function('window', fs.readFileSync('data/' + n + '.js', 'utf8'))(world);
const bundled = require('esbuild').buildSync({
  stdin: {
    contents:
      "export * from './src/arms';export * from './src/sim';export * from './src/deploy'",
    resolveDir: process.cwd(),
  },
  bundle: true,
  format: 'cjs',
  write: false,
}).outputFiles[0].text;
const out = { exports: {} };
new Function('module', bundled)(out);
const {
  weapons,
  kitFor,
  catalog,
  primary,
  mission,
  selectItem,
  deploy,
  create,
  players,
  tick,
  layout,
  canPlace,
} = out.exports;
let checked = 0,
  shots = 0,
  cases = 0;
for (const c of [
  ...world.CAMPAIGNS,
  ...world.SURRENDERS,
  ...world.MILESTONES,
]) {
  cases++;
  const entries = catalog(c);
  for (const e of entries.items) {
    if (e.kind === '建筑') continue;
    const kit = kitFor(c, selectItem(c, kitFor(c), e.key));
    assert(
      [kit.role, kit.gun, kit.vehicle, primary(kit)].includes(e.key),
      c.title + '/' + e.key,
    );
    for (const rule of c.mode === 'record'
      ? ['story', 'practice']
      : ['story']) {
      const area = mission(c, kit, rule),
        s = create(area, rule),
        map = layout(area);
      players(s, ['unit']);
      deploy(s, area, map, kit);
      const a = s.units.find((u) => u.user);
      assert.equal(a.role, kit.role);
      assert.equal(a.vehicle, kit.vehicle);
      assert.equal(a.weapon, primary(kit));
      assert(
        canPlace(map, a, a.x, a.z, a.heading),
        c.title + ' invalid spawn ' + e.key,
      );
      const gun = weapons[a.weapon];
      if (a.vehicle !== 'truck') assert(gun, c.title + ' missing weapon');
      tick(
        s,
        area,
        map,
        { unit: { fps: true, fire: true, yaw: 0, pitch: 0 } },
        0.025,
      );
      if (s.m === 'record' || !gun) assert.equal(s.shots.length, 0);
      else {
        assert.equal(
          s.shots[0]?.weapon,
          a.weapon,
          c.title + ' ' + e.key + ' live weapon',
        );
        assert.equal(a.ammo, gun.capacity - 1);
        shots++;
      }
    }
    checked++;
  }
}
console.log(
  'Verified',
  cases,
  'events,',
  checked,
  'role / vehicle / weapon selections,',
  shots,
  'live firing checks.',
);
