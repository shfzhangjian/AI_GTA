'use strict';
// Run with node tests/playthrough.cjs. The driver only supplies normal control masks.
// All movement, damage, item collection, revives and checkpoints go through Sim.tick.
const assert = require('node:assert/strict');
global.window = {};
require('../sim.js');
const { chapters, create, keys: K, retry, tick } = window.Sim;

// Approximate a landing at running speed, ignoring enemy hits and lift motion.
function canLand(g, p) {
  return g.pl.some(tile => {
    if (tile.broken || tile.y < p.y) return false;
    const t = (Math.sqrt(p.vy ** 2 + 2 * 895 * (tile.y - p.y)) - p.vy) / 895;
    const x = p.x + 163 * t;
    return x >= tile.x - 2 && x < tile.x + tile.w;
  });
}

function play(g, p, previous) {
  if (p.down) return 0;
  const wasJumping = previous & K.jump;
  let mask = K.shoot;
  if (g.boss) {
    const b = g.boss, dx = b.x - p.x, reach = Math.abs(dx);
    const toward = dx > 0 ? K.right : K.left;
    if (p.dir * dx < 0 || reach > 72) mask |= toward;
    if (reach < 84 && p.y >= b.y - b.h - 12 && p.y < b.y + 55) mask |= K.slash;
    if (p.charge >= 100 && reach < 400) mask |= K.burst;
    if (b.warn && b.mode === 'beam' && b.warn < .32 && Math.abs(p.x - b.tx) < 40) mask |= K.dash | toward;
    if (b.warn && ['wave', 'rush', 'dive'].includes(b.mode) && b.warn < .26 && p.ground) mask |= K.jump;
    if (!p.ground && p.vy < 0 && wasJumping) mask |= K.jump;
    return mask;
  }

  mask |= K.right;
  if (p.ground) {
    const ahead = p.x + 23;
    const floor = g.pl.some(t => !t.broken && ahead >= t.x && ahead <= t.x + t.w && Math.abs(p.y - t.y) < 3);
    const danger = g.hz.some(h => (h.active || h.warn) && h.x > p.x - 5 && h.x - p.x < 42 && h.y + h.h >= p.y - 1);
    if (!floor || danger) mask |= K.jump;
  } else if (p.vy < -45 && wasJumping) {
    mask |= K.jump;
  } else if (p.vy > 0 && !wasJumping && !canLand(g, p)) {
    if (p.jumps < 2) mask |= K.jump;
    else if (p.vy < 120 && !p.dashCD) mask |= K.dash;
  }
  if (g.es.some(e => Math.abs(e.x - p.x) < 58 && e.x - p.x > -10 && Math.abs(e.y - p.y) < 33)) mask |= K.slash;
  return mask;
}

// Reconsider each player's controls every 100 ms, keeping them pressed in between.
function drive(g, controls = play, stop = () => false) {
  let masks = [0, 0];
  for (let frame = 0; frame < 60 * 120 && !g.outcome && !stop(g); frame++) {
    if (frame % 6 === 0) masks = g.ps.map((p, id) => controls(g, p, masks[id]));
    tick(g, masks);
    assert.ok(Number.isFinite(g.cam) && g.cam >= 0 && g.cam <= g.arena);
    for (const p of g.ps) {
      assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y));
      assert.ok(p.hp >= 0 && p.hp <= p.maxHp);
    }
  }
  return g;
}

function checkClear(g) {
  const label = chapters[g.stage][0] + ' ' + g.ps.length + 'P';
  assert.equal(g.outcome, 'clear', label + ' at x=' + Math.round(g.ps[0].x));
  assert.ok(g.cp.active && g.boss && g.boss.hp === 0, label);
  assert.equal(g.events.filter(e => e.type === 'victory').length, 1, label);
  assert.ok(g.ps.some(p => p.hp > 0), label);
}

assert.equal(chapters.length, 12);
for (const players of [1, 2]) {
  for (let i = 0; i < chapters.length; i++) {
    const g = drive(create(i, players, 1));
    checkClear(g);
    assert.ok(g.events.some(e => e.type === 'checkpoint'));
    assert.ok(g.events.some(e => e.type === 'boss'));
    console.log(players + 'P', chapters[i][0], '✓', g.clock.toFixed(1) + 's', 'HP', g.ps.map(p => p.hp).join('/'));
  }
}

// Let go of jump and fire at three different points. Recover via the real retry API.
for (const where of ['start', 'checkpoint', 'boss']) {
  const lost = drive(create(0), (g, p, previous) => {
    const fail = where === 'start' || (where === 'checkpoint' ? g.cp.active : !!g.boss);
    return fail ? K.right : play(g, p, previous);
  });
  assert.equal(lost.outcome, 'dead');
  const again = retry(lost);
  assert.equal(again.cp.active, where !== 'start');
  assert.equal(!!again.boss, where === 'boss');
  assert.equal(again.deaths, lost.deaths);
  assert.equal(again.shards, lost.shards);
  checkClear(drive(again));
}

// Hold position by the first gap while the second player repeatedly falls in.
// Proximity should revive them at full health before the five-second timer expires.
const team = create(0, 2);
const gap = team.pl.filter(t => t.type === 'ground').find((t, i, a) => a[i + 1]?.x > t.x + t.w);
const waitAt = gap.x + gap.w - 49;
const rescue = (g, p, prev) => p.id ? K.right : p.x >= waitAt ? K.shoot : play(g, p, prev);
drive(team, rescue, g => g.ps[1].down > 0);
assert.ok(team.ps[1].down > 0 && !team.outcome);
const downAt = team.clock;
drive(team, rescue, g => !g.ps[1].down);
assert.ok(team.clock - downAt < 1.5);
assert.equal(team.ps[1].hp, team.ps[1].maxHp);
console.log('✓ 24 clears, 3 retry paths, 1 teammate revival');
