'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const esbuild = require('esbuild');
const tmp = { exports: {} };
new Function(
  'module',
  esbuild.buildSync({
    entryPoints: [require.resolve('../src/sim.js')],
    bundle: true,
    format: 'cjs',
    target: 'es2022',
    write: false,
  }).outputFiles[0].text,
)(tmp);
const { create, players, tick, layout } = tmp.exports;

// Every fixture uses the production tick and public inputs. No direct calls to collision internals.
const idle = { fps: true },
  fire = { fps: true, fire: true, aim: true, yaw: 0, pitch: 0 };
function scene(terrain = 'plain', distance = 28) {
  const c = { id: 'flight', mode: 'hold', terrain, date: '1938-01-01' };
  const s = create(c, 'free', 1, true),
    map = layout(c);
  const ids = ['a', 'b'];
  players(s, ids);
  s.units = s.units.filter((u) => u.user);
  const [a, b] = s.units;
  Object.assign(a, { x: 0, z: 14, cool: 0 });
  Object.assign(b, { x: 0, z: 14 - distance });
  const advance = (v = idle, w = idle, dt = 0.02) =>
    tick(s, c, map, { a: v, b: w, d: idle }, dt);
  const settle = (limit = 80) => {
    for (let i = 0; i < limit && s.rounds.length; i++) advance();
  };
  return { s, map, a, b, c, advance, settle };
}
{
  const { s, b, advance, settle } = scene();
  advance(fire);
  assert.equal(s.shots.length, 1);
  assert.equal(s.rounds.length, 1);
  assert.equal(s.impacts.length, 0);
  const launch = { ...s.rounds[0] };
  advance();
  assert.equal(b.hp, b.max);
  assert(s.rounds[0].z < launch.z);
  assert(s.rounds[0].vy < launch.vy);
  assert(s.rounds[0].y < launch.y + launch.vy * 0.02);
  settle();
  assert(b.hp < b.max);
  const hit = s.impacts[0];
  assert.equal(hit.shot, launch.key);
  assert.equal(hit.zone, 'head');
  assert.equal(hit.surface, 'body');
  assert.equal(hit.target, b.id);
  assert(!hit.killed);
  assert(hit.t > launch.t);
  assert.equal(s.rounds.length, 0);
  for (let i = 0; i < 25; i++) advance(idle, idle, 0.05);
  assert.equal(s.impacts.length, 0);
  assert.equal(s.shots.length, 0);
}
{
  const { s, b, advance, settle } = scene();
  // The former angular aim assist could pick this unit even though the shot passes beside it.
  b.x = 0.72;
  advance(fire);
  settle();
  assert.equal(s.impacts.length, 0);
  assert.equal(b.hp, b.max);
}
{
  const { s, map, b, advance, settle } = scene();
  // The obstacle is much thinner than one simulation step.
  map.blocks = [{ x: 0, z: 6, w: 6, d: 0.035, h: 2, type: 'house' }];
  advance(fire);
  settle();
  assert.equal(b.hp, b.max);
  assert.equal(s.impacts.length, 1);
  assert.equal(s.impacts[0].surface, 'wood');
  assert.equal(s.impacts[0].target, null);
  assert(Math.abs(s.impacts[0].z - 6.0175) < 1e-6);
  assert(s.impacts[0].nz > 0.999);
}
{
  const { s, map, b, advance, settle } = scene();
  map.cover = [
    {
      x: 0,
      z: 3,
      y: 1,
      w: 3,
      h: 1,
      d: 0.08,
      surface: 'metal',
      yaw: Math.PI / 4,
    },
  ];
  advance(fire);
  settle();
  assert.equal(s.impacts[0].surface, 'metal');
  assert.equal(b.hp, b.max);
  assert(
    Math.abs(
      Math.hypot(s.impacts[0].nx, s.impacts[0].ny, s.impacts[0].nz) - 1,
    ) < 1e-6,
  );
}
{
  const { s, map, b, advance, settle } = scene();
  // Same low parapet: the standing shot clears it, but the lower shot cannot.
  map.blocks = [{ x: 0, z: 4, w: 4, d: 0.3, h: 0.9, type: 'bag' }];
  advance({ ...fire, pitch: -0.09 });
  settle();
  assert.equal(s.impacts[0].surface, 'earth');
  assert.equal(b.hp, b.max);
  for (let i = 0; i < 14; i++) advance(idle, idle, 0.04);
  advance(fire);
  settle();
  assert.equal(s.impacts.at(-1).surface, 'body');
}
{
  const { s, b, advance } = scene('plain', 7.75);
  // At both endpoints the target is outside the head volume; it crosses the path mid-tick.
  b.x = -0.225;
  advance(fire);
  advance(idle, { fps: true, x: 1, sprint: true }, 0.05);
  assert(b.x > 0.2);
  assert.equal(s.impacts[0].target, b.id);
}
{
  const { s, b, advance, settle } = scene('river');
  b.x = 10;
  advance({ ...fire, pitch: -0.096, yaw: 0.62 });
  settle();
  assert.equal(s.impacts[0].surface, 'water');
  assert.equal(s.impacts[0].ny, 1);
}
{
  const { s, advance, settle } = scene();
  advance({ ...fire, pitch: -0.25 });
  settle();
  assert.equal(s.impacts[0].surface, 'earth');
  assert(Math.abs(s.impacts[0].y) < 1e-5);
}
{
  const { s, b, advance, settle } = scene('sea', 35);
  const nearby = { ...b, id: ++s.next, user: 'd', x: 2 };
  s.units.push(nearby);
  b.hp = 1;
  advance({ ...fire, pitch: -0.023 });
  assert.equal(s.rounds[0].kind, 'naval');
  assert.equal(s.shots[0].kind, 'naval');
  assert.equal(s.impacts.length, 0);
  for (let i = 0; i < 12; i++) advance();
  assert.equal(b.hp, 1);
  settle();
  assert.equal(s.impacts[0].surface, 'metal');
  assert.equal(s.impacts[0].target, b.id);
  assert.equal(s.impacts[0].killed, true);
  assert(s.impacts[0].splash.includes(nearby.id));
  assert(nearby.hp < nearby.max);
  assert.equal(s.defeated, 1);
}
{
  const { s, b, advance, settle } = scene('sea', 35);
  advance({ ...fire, pitch: -0.17 });
  settle();
  assert.equal(s.impacts[0].surface, 'water');
  assert.equal(b.hp, b.max);
}
{
  const { s, b, a, advance, settle } = scene('plain', 17);
  b.type = 'tank';
  b.user = null;
  b.cool = 0;
  const near = { ...a, user: 'd', id: ++s.next, x: 1.2 };
  s.units.push(near);
  advance();
  assert.equal(s.shots[0].kind, 'tank');
  settle();
  assert.equal(s.impacts[0].kind, 'tank');
  assert.equal(s.impacts[0].target, a.id);
  assert.equal(s.impacts[0].team, 1);
  assert(near.hp < near.max && near.hp > a.hp);
}
{
  const hip = scene(),
    aimed = scene();
  hip.advance({ ...fire, aim: false });
  aimed.advance(fire);
  assert(Math.abs(hip.s.shots[0].yaw) > Math.abs(aimed.s.shots[0].yaw));
  assert(Math.abs(hip.s.shots[0].pitch) > Math.abs(aimed.s.shots[0].pitch));
}
console.log(
  'Flight delay, drop, aim spread, moving hits, cover, water, naval/tank splash, kill and event expiry passed.',
);
let peak = 0,
  stats;
for (const terrain of ['sea', 'city']) {
  const c = {
    id: 'test-' + terrain,
    mode: 'hold',
    terrain,
    date: '1938-01-01',
  };
  const s = create(c, 'tower'),
    map = layout(c),
    ids = ['a', 'b', 'c', 'd'];
  players(s, ids);
  for (let i = 0; i < 2250 && !s.done; i++) {
    let v = {};
    ids.forEach((p, j) => {
      v[p] = {
        seq: i + 1,
        build: i % 13 === 0,
        to: {
          x: 22 * Math.sin(i * 0.01 + j),
          z: 15 + 12 * Math.cos(i * 0.01 + j),
        },
      };
    });
    tick(s, c, map, v, 0.04);
    if (i % 2 === 0) {
      const size = Buffer.byteLength(
        JSON.stringify({
          id: '0'.repeat(16),
          token: '0'.repeat(48),
          type: 'state',
          data: { s, intro: 0, paused: false },
        }),
      );
      if (size > peak) {
        peak = size;
        stats = [
          terrain,
          s.t,
          s.units.length,
          s.rounds.length,
          s.shots.length,
          s.impacts.length,
        ];
      }
    }
  }
}
console.log('Max payload', peak, stats);
assert(peak < 64 * 1024);
