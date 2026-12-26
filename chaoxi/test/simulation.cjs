'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const esbuild = require('esbuild');
const code = esbuild.buildSync({
  entryPoints: [require.resolve('../src/sim.js')],
  bundle: true,
  format: 'cjs',
  target: 'es2022',
  write: false,
}).outputFiles[0].text;
const api = {};
const local = { exports: api };
new Function('module', code)(local);
Object.assign(api, local.exports);
const cases = new Function(
  'window',
  fs.readFileSync(require.resolve('../data/campaigns.js'), 'utf8') +
    '\nreturn window.CAMPAIGNS',
)({});
function simulate(c, rule = 'story', play = 'idle', n = 1, dt = 0.05) {
  const s = api.create(c, rule),
    map = api.layout(c),
    ids = ['p1', 'p2', 'p3', 'p4'].slice(0, n);
  api.players(s, ids);
  while (!s.done && s.t < s.duration + 1) {
    let inputs = {};
    for (let u of s.units.filter((v) => v.user)) {
      const e = s.units.find((v) => v.type === 'escort');
      const q = e ? { x: 0, z: e.z - 5 } : s.go;
      const actions = {
        seq: Math.floor(s.t * 2) + 1,
        build: rule === 'tower' && s.t > 1,
        heal: u.hp < 75,
      };
      if (play === 'aim') {
        const enemy = s.units
          .filter((v) => v.team && v.hp > 0)
          .sort((a, b) => api.dist(a, u) - api.dist(b, u))[0];
        inputs[u.user] = {
          ...actions,
          fps: true,
          z: u.z > q.z ? -1 : 0,
          yaw: enemy ? Math.atan2(enemy.x - u.x, u.z - enemy.z) : 0,
          fire: !!enemy && api.dist(enemy, u) < (s.sea ? 45 : 38),
        };
      } else
        inputs[u.user] =
          play === 'active'
            ? { ...actions, to: q }
            : play === 'fps'
              ? { fps: true }
              : {};
    }
    api.tick(s, c, map, inputs, dt);
  }
  return s;
}
function brief() {
  let out = [];
  for (const [id, rule] of [
    ['yalu', 'story'],
    ['shanghai', 'story'],
    ['xifeng', 'story'],
    ['nanjing', 'story'],
    ['shanghai', 'tower'],
    ['yalu', 'tower'],
    ['yalu', 'free'],
    ['shanghai', 'free'],
  ])
    for (let play of ['idle', 'active', 'fps']) {
      let s = simulate(
        cases.find((x) => x.id === id),
        rule,
        play,
      );
      out.push(
        [
          id,
          rule,
          play,
          s.done,
          Math.round(s.t),
          s.defeated,
          Math.round(s.base),
          Math.round(s.score),
          ...s.units.filter((v) => v.user).map((v) => Math.round(v.hp)),
        ].join(' '),
      );
    }
  return out.join('\n');
}
if (process.argv.includes('--brief')) console.log(brief());
const failures = [];
for (const c of cases) {
  for (const play of ['active', 'idle']) {
    const s = simulate(c, 'story', play);
    if (s.done !== (play === 'active' ? 'win' : 'lose'))
      failures.push([c.id, play, s.done, s.base, s.score]);
  }
}
console.log('Story tests', cases.length, 'active and idle. Failures', failures);
assert.deepEqual(failures, []);

// Cross to an off-axis destination from behind buildings, then click directly on an obstacle.
for (const id of [
  'sihang',
  'taierzhuang',
  'lugou',
  'shanghai',
  'weihai',
  'bingtang',
]) {
  const c = cases.find((x) => x.id === id),
    map = api.layout(c),
    s = api.create(c, 'record');
  api.players(s, ['p']);
  const p = s.units[0];
  p.x = -42;
  p.z = 31;
  const dest = { x: map.port ? 28 : 42, z: -32 };
  const wall = map.blocks.find((b) =>
    ['warehouse', 'house', 'rock', 'bag'].includes(b.type),
  );
  for (const [i, to] of [dest, wall].entries()) {
    for (let j = 0; j < 900; j++) {
      api.tick(s, c, map, { p: { to, seq: i + 1 } }, 0.05);
      if (map.river && Math.abs(p.z) < 4.9)
        assert.ok(Math.abs(p.x) < 5.1, 'bridge ' + id);
      if (!p.to) break;
    }
    assert.ok(
      api.dist(p, to) < (i ? 7 : 0.01),
      id + ' failed path to ' + JSON.stringify(to),
    );
    for (const b of map.blocks)
      if (b.type !== 'trees') {
        assert.ok(
          Math.abs(p.x - b.x) >= b.w / 2 + 0.42 ||
            Math.abs(p.z - b.z) >= b.d / 2 + 0.42,
          id + ' blocked',
        );
      }
  }
}
for (const id of ['yalu', 'shanghai', 'taierzhuang', 'nanjing']) {
  const c = cases.find((x) => x.id === id);
  assert.equal(simulate(c, 'story', 'aim').done, 'win', id + ' FPS');
  for (const n of [2, 3, 4])
    assert.equal(
      simulate(c, 'story', 'active', n).done,
      'win',
      id + ' co-op ' + n,
    );
  for (const rule of ['tower', 'free', 'record']) {
    assert.equal(simulate(c, rule, 'active').done, 'win', id + ' ' + rule);
    if (rule !== 'record')
      assert.equal(
        simulate(c, rule, 'idle').done,
        'lose',
        id + ' idle ' + rule,
      );
  }
}
{
  const c = cases.find((x) => x.id === 'taierzhuang'),
    map = api.layout(c),
    s = api.create(c, 'free', 1, true);
  api.players(s, ['a', 'b', 'c', 'd']);
  api.players(s, ['b', 'c', 'd', 'e']);
  const heroes = s.units.filter((u) => u.user);
  assert.equal(heroes.filter((u) => u.team === 1).length, 2);
  const p = heroes.find((u) => u.user === 'e');
  s.units = [p];
  p.cool = 0;
  for (let i = 0; i < 2; i++) {
    api.tick(s, c, map, { e: { fps: true, fire: true, yaw: 0 } }, 0.05);
    assert.equal(p.ammo, 4);
    api.tick(s, c, map, { e: { fps: true, seq: i + 1, reload: true } }, 0.05);
    for (let j = 0; j < 30; j++)
      api.tick(s, c, map, { e: { fps: true } }, 0.05);
    assert.equal(p.ammo, 5);
  }
  p.hp = 0;
  p.dead = 5;
  p.to = { x: 1, z: 0 };
  for (let j = 0; j < 102; j++) api.tick(s, c, map, { e: { fps: true } }, 0.05);
  assert.equal(p.hp, p.max);
  assert.equal(p.to, null);
  assert.equal(p.ammo, 5);
}
console.log(
  'Navigation, alternate scenarios, 2–4 player co-op, FPS reload, respawn and PvP replacement passed',
);

{
  const c = cases[0],
    s = api.create(c, 'free', 1, true),
    map = api.layout(c);
  api.players(s, ['first', 'second']);
  api.tick(
    s,
    c,
    map,
    { first: { seq: 1, build: true }, second: { seq: 1, heal: true } },
    0.03,
  );
  assert.equal(
    s.units.filter((u) => u.team === 0 && u.type === 'ally').length,
    4,
  );
  assert.deepEqual(s.rank, [0, 1]);
  assert.ok(s.reserve[0] < 6 && s.reserve[1] < 11);
}
const records = new Function(
  'window',
  fs.readFileSync(require.resolve('../data/surrenders.js'), 'utf8') +
    '\n' +
    fs.readFileSync(require.resolve('../data/milestones.js'), 'utf8') +
    '\nreturn [...window.SURRENDERS,...window.MILESTONES]',
)({});
for (const rec of records) {
  assert.equal(rec.stops.length, 3);
  const s = simulate(rec, 'story', 'active');
  assert.equal(s.step, 3);
  assert.equal(s.done, 'win');
}
console.log(
  'Both free mode upgrades and',
  records.length,
  'archive missions passed.',
);
