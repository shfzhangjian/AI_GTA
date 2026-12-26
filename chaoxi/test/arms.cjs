'use strict';
const assert = require('node:assert/strict');
const esbuild = require('esbuild');
function load(name) {
  const bundled = esbuild.buildSync({
    entryPoints: [require.resolve('../src/' + name + '.js')],
    bundle: true,
    format: 'cjs',
    target: 'es2022',
    write: false,
  }).outputFiles[0].text;
  const tmp = { exports: {} };
  new Function('module', bundled)(tmp);
  return tmp.exports;
}
const { create, layout, players, tick, move, canPlace, muzzleBlocked } =
  load('sim');
const { weapons } = load('arms');
const close = (a, b) => assert(Math.abs(a - b) < 1e-6, a + ' != ' + b);
const foot = (x, z) => ({ x, z, yaw: 0, hp: 100, type: 'hero' });
const wall = { x: 0, z: 0, w: 15, d: 0.02, h: 4, type: 'house' };
{
  const map = { blocks: [wall] },
    a = foot(0, 11);
  move(a, 4, -30, map);
  close(a.x, 4);
  close(a.z, 0.44);
  assert(canPlace(map, a, a.x, a.z));
  assert(!canPlace(map, a, 2, 0));
  close(muzzleBlocked(map, a, 0), 1);
  close(muzzleBlocked(map, a, Math.PI), 0);
  move(a, 0, 0.5, map);
  const partial = muzzleBlocked(map, a, 0);
  assert(partial > 0 && partial < 1);
  move(a, 0, 1.1, map);
  close(muzzleBlocked(map, a, 0), 0);
}
for (const [vehicle, hw, hd] of [
  ['hago', 1.15, 2.26],
  ['truck', 1.24, 2.98],
  ['dingyuan', 1.06, 5.1],
  ['cruiser', 0.89, 5.1],
]) {
  const a = { ...foot(0, 16), vehicle, heading: 0, yaw: Math.PI / 2 };
  const map = {
    blocks: [wall],
    sea: ['dingyuan', 'cruiser'].includes(vehicle),
    units: [a],
  };
  move(a, 0, -40, map);
  close(a.z, hd + 0.01);
  assert(canPlace(map, a, 0, hw + 0.02, Math.PI / 2));
  assert(!canPlace(map, a, 0, hw + 0.02, 0));
  a.heading = Math.PI / 4;
  a.z = 16;
  move(a, 0, -40, map);
  close(a.z, (hw + hd) * Math.SQRT1_2 + 0.01);
}
{
  const a = foot(0, 14);
  const truck = {
    ...foot(0, 0),
    type: 'parked',
    vehicle: 'truck',
    heading: Math.PI / 2,
  };
  const map = { blocks: [], units: [a, truck] };
  move(a, 0, -60, map);
  close(a.z, 1.24 + 0.43);
  assert(muzzleBlocked(map, a, 0) > 0.7);
  assert(!canPlace(map, a, 2.9, 0));
  truck.hp = 0;
  move(a, 0, -5, map);
  assert(a.z < 0);
  const soldier = foot(0, -11);
  map.units.push(soldier);
  move(a, 0, -30, map);
  close(a.z, soldier.z + 0.86);
}
{
  const a = { ...foot(0, 20), vehicle: 'hago', heading: 0 };
  const map = { blocks: [], units: [a, foot(0, 0)] };
  move(a, 0, -50, map);
  close(a.z, 2.26 + 0.43);
  const bridge = layout({ id: 'bridge', terrain: 'river', date: '1938-01' });
  const p = foot(0, 0);
  move(p, 21, 0, bridge);
  assert(p.x > 4 && p.x < 4.9);
  const tree = bridge.blocks.find((b) => b.kind === 'tree');
  assert(tree && !canPlace(bridge, p, tree.x, tree.z));
}

const expected = {
  rifle: [5, 2],
  hanyang: [5, 2.35],
  arisaka: [5, 2.16],
  zb26: [20, 3.1],
  krupp: [1, 2.9],
  cruiser: [1, 1.65],
  hago: [1, 2.3],
};
const vehicleOf = { krupp: 'dingyuan', cruiser: 'cruiser', hago: 'hago' };
function fixture(key) {
  const spec = weapons[key];
  const c = {
    id: 'trial',
    mode: 'hold',
    terrain: spec.kind === 'naval' ? 'sea' : 'plain',
    date: '1938-01',
  };
  const map = layout(c),
    s = create(c, 'free', 1, true);
  players(s, ['p']);
  const a = s.units.find((b) => b.user);
  Object.assign(a, {
    x: 0,
    z: 10,
    yaw: 0,
    heading: 0,
    weapon: key,
    vehicle: vehicleOf[key] || '',
    cool: 0,
    ammo: spec.capacity,
  });
  s.units = [a];
  map.blocks = [wall];
  map.cover = [];
  const advance = (fire) =>
    tick(
      s,
      c,
      map,
      { p: { fps: true, aim: true, yaw: 0, pitch: 0, fire } },
      0.01,
    );
  return { s, a, map, c, advance };
}
for (const [key, [capacity, reload]] of Object.entries(expected)) {
  const spec = weapons[key],
    { s, a, advance } = fixture(key);
  assert.equal(spec.capacity, capacity);
  assert.equal(spec.reload, reload);
  assert.equal(spec.automatic, key === 'zb26');
  advance(true);
  assert.equal(s.shots[0]?.weapon, key);
  assert.equal(s.rounds.length, key === 'krupp' ? 2 : 1);
  for (const round of s.rounds) {
    assert.equal(round.weapon, key);
    assert.equal(round.kind, spec.kind);
    close(Math.hypot(round.vx, round.vy, round.vz), spec.speed);
    close(round.damage, spec.damage);
  }
  if (key === 'krupp') assert(s.rounds[1].x > s.rounds[0].x);
  assert.equal(a.ammo, capacity - 1);
  close(a.cool, spec.interval);
  for (let i = 0; i < 15; i++) advance(false);
  assert.equal(s.impacts.length, spec.barrels);
  assert(s.impacts.every((o) => o.weapon === key && o.surface === 'wood'));
  if (capacity > 1) {
    let previous = s.shots[0].t;
    for (let i = 0; i < 500 && a.ammo; i++) {
      const n = a.ammo;
      advance(true);
      if (a.ammo === n) continue;
      const elapsed = s.t - previous;
      assert(elapsed + 1e-6 >= spec.interval, key + ' fired too early');
      previous = s.t;
    }
  }
  assert.equal(a.ammo, 0, key);
  assert(a.reload > 0 && a.reload <= reload);
  const serial = s.serial;
  for (let i = 0; i < 350 && a.reload > 0; i++) advance(false);
  assert.equal(s.serial, serial);
  assert.equal(a.ammo, capacity, key);
}
for (const vehicle of ['truck', 'hago', '']) {
  const { s, a, map, advance } = fixture('rifle');
  const b = {
    ...foot(0, 5),
    id: ++s.next,
    vehicle,
    type: vehicle ? 'parked' : 'target',
    team: vehicle ? a.team : 1,
    hp: 10,
    max: 10,
    cool: 0,
  };
  s.units.push(b);
  advance(true);
  advance(false);
  advance(false);
  const hit = s.impacts[0];
  assert.equal(hit?.surface, vehicle ? 'metal' : 'wood');
  assert.equal(hit?.target, vehicle ? null : b.id);
  assert.equal(hit?.killed, !vehicle);
  assert.equal(s.defeated, vehicle ? 0 : 1);
  assert.equal(canPlace(map, a, b.x, b.z), !vehicle);
}
{
  const { s, a, c, map } = fixture('hago');
  Object.assign(a, { drive: 0, steer: 0, driver: true });
  const drive = (steer = 0) =>
    tick(s, c, map, { p: { fps: true, throttle: 1, steer } }, 0.04);
  for (let i = 0; i < 80; i++) drive();
  close(a.z, 2.27);
  for (let i = 0; i < 20; i++) {
    drive(1);
    assert(canPlace(map, a, a.x, a.z, a.heading));
  }
  close(a.heading, 0);
  for (let i = 0; i < 40; i++) {
    tick(s, c, map, { p: { fps: true, throttle: -1, steer: 1 } }, 0.04);
    assert(canPlace(map, a, a.x, a.z, a.heading));
  }
  assert(a.z > 2.5 && a.heading > 0.2);
}
for (const vehicle of ['truck', 'hago']) {
  const { s, a, c, map } = fixture('hago');
  Object.assign(a, {
    vehicle,
    weapon: vehicle,
    gun: 'hanyang',
    role: 'chinese',
    hp: 125,
    max: vehicle === 'hago' ? 310 : 180,
    drive: 0,
    steer: 0,
    driver: true,
  });
  const enter = (seq) =>
    tick(s, c, map, { p: { fps: true, seq, enter: true } }, 0.04);
  map.blocks = [-1.7, 1.7].map((x) => ({ ...wall, x, z: 10, w: 0.2, d: 15 }));
  enter(1);
  assert.equal(a.vehicle, vehicle);
  assert.equal(s.units.length, 1);
  assert.match(a.notice, /空间不足/);
  // With the left side free, the blocked right exit must be rejected.
  map.blocks.shift();
  enter(2);
  assert.equal(a.vehicle, '');
  assert.equal(a.weapon, 'hanyang');
  assert(a.x < 0 && canPlace(map, a, a.x, a.z));
  assert.equal(s.units.filter((u) => u.type === 'parked').length, 1);
  const parked = s.units.find((u) => u.type === 'parked');
  assert.equal(parked.hp, 125);
  assert.equal(parked.vehicle, vehicle);
  a.hp = 112;
  a.ammo = 3;
  enter(3);
  assert.equal(a.vehicle, vehicle);
  assert.equal(a.hp, 125);
  assert(a.driver);
  assert.equal(s.units.length, 1);
  close(a.x, parked.x);
  close(a.z, parked.z);
  enter(4);
  assert.equal(a.hp, 112);
  assert.equal(a.ammo, 3);
  assert.equal(s.units.length, 2);
}

// A dismounted crew must use its parked vehicle, including in the deployment zone.
{
  const { s, a, c, map } = fixture('hago');
  const data = {};
  new Function(
    'window',
    require('node:fs').readFileSync(
      require.resolve('../data/campaigns.js'),
      'utf8',
    ),
  )(data);
  Object.assign(
    c,
    data.CAMPAIGNS.find((v) => v.id === 'shanghai'),
  );
  Object.assign(a, {
    z: 30,
    role: 'chinese',
    gun: 'hanyang',
    drive: 0,
    steer: 0,
  });
  map.blocks = [];
  const kit = { role: 'chinese', gun: 'hanyang', vehicle: 'hago' };
  assert.equal(load('deploy').kitFor(c, kit, true).vehicle, 'hago');
  const send = (seq, action) =>
    tick(s, c, map, { p: { seq, fps: true, ...action } }, 0.04);
  send(1, { enter: true });
  assert.equal(a.vehicle, '');
  send(2, { kit });
  assert.equal(a.vehicle, '');
  assert.equal(s.units.filter((u) => u.type === 'parked').length, 1);
  send(3, { enter: true });
  assert.equal(a.vehicle, 'hago');
  assert.equal(s.units.length, 1);
}

// Four players simultaneously close in on the centre, turn and back away.
// Inspect all poses after every tick, including the frames when hulls touch.
for (const terrain of ['sea', 'plain']) {
  const sea = terrain === 'sea';
  const c = { id: 'traffic', mode: 'hold', terrain, date: '1939-01' };
  const map = layout(c),
    s = create(c, 'free', 1, true);
  const ids = ['a', 'b', 'c', 'd'];
  players(s, ids);
  s.units = s.units.filter((a) => a.user);
  const vehicles = sea
    ? ['dingyuan', 'cruiser', 'cruiser', 'dingyuan']
    : ['truck', 'hago', '', ''];
  map.blocks = [];
  map.cover = [];
  s.units.forEach((a, i) => {
    const h = i % 2 ? Math.PI : 0;
    Object.assign(a, {
      x: i < 2 ? -1.35 : 1.35,
      z: (i % 2 ? -1 : 1) * (sea ? 7.5 : 5.5),
      yaw: h,
      heading: h,
      vehicle: vehicles[i],
      driver: !!vehicles[i],
      steer: 0,
      drive: 0,
    });
  });
  for (let frame = 0; frame < 280; frame++) {
    const inputs = {};
    for (const [i, id] of ids.entries()) {
      const dir = i % 2 ? -1 : 1;
      const steer = (i < 2 ? 1 : -1) * dir;
      inputs[id] = {
        fps: true,
        throttle: frame < 120 || frame > 200 ? 1 : -1,
        steer: frame < 60 ? 0 : frame < 180 ? steer : -steer,
        x: frame > 30 ? -1 : 0,
        z: frame < 75 ? -dir : dir,
        sprint: true,
      };
    }
    tick(s, c, map, inputs, 0.04);
    for (const a of s.units)
      assert(
        canPlace(map, a, a.x, a.z, a.heading),
        terrain + ' frame ' + frame + ' player ' + a.user,
      );
    const radius = {
      dingyuan: 1.06,
      cruiser: 0.89,
      hago: 1.15,
      truck: 1.24,
      '': 0.43,
    };
    for (const a of s.units)
      for (const b of s.units)
        if (a.id < b.id) {
          const centreDist = Math.hypot(a.x - b.x, a.z - b.z);
          assert(centreDist + 1e-6 >= radius[a.vehicle] + radius[b.vehicle]);
        }
    if (frame === 55) {
      // Contact between opposing hulls must stop them on their original side.
      assert(s.units[0].z > 0 && s.units[1].z < 0);
    }
  }
}
console.log(
  'Verified seven weapons, volleys, reloads, targets, collision, dismount/re-entry and four-player land/sea traffic.',
);
