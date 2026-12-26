'use strict';
// Run the actual two-seat host with input packets. The second, separate
// test samples committed poses in an isolated world with no live combat.
// --full also enforces rendered centerline and continuity through blends.
// --verbose prints per-pose details including the phase of each minimum.
const { engine } = require('../lan.cjs');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const kinds = ['', 'sweep', 'thrust', 'short'];
const round = (n) => +n.toFixed(4);
const inspect = (ctx, fn, ...args) => vm.runInContext('(' + fn.toString() + ')', ctx)(...args);

function exchange(weapon, side, mode) {
  const { api, ctx } = engine();
  vm.runInContext('Math.random=randomSeed(291)', ctx);
  const a = api.join({ weapon: 1 }),
    b = api.join({ weapon });
  const g = vm.runInContext('G', ctx);
  const f = g.foes.find((q) => q.kind === 'walker' && !q.arm),
    guard = g.team[0].p,
    wing = g.team[1].p;
  const reach = [0, 74, 94, 53][weapon];
  const gap = reach + (mode === 'far' ? 48 : mode === 'outside' ? 103 : mode === 'blocked' ? 12 : 4);
  // A seeded walker still chooses its own attack. Suppress automatic
  // combat and spawning by setting their initial cooldowns only.
  g.spawn = 7;
  for (const q of g.foes) if (q !== f) q.cold = 7;
  for (const s of g.team) {
    s.p.fire = s.buddy.fire = 7;
    s.p.inv = 0;
  }
  Object.assign(f, { x: 0, y: -46, hp: 500, maxhp: 500 });
  Object.assign(guard, { x: 0, y: 0 });
  Object.assign(wing, { x: side * gap, y: -46 });
  const prop = g.props.find((o) => o.r === 17);
  if (mode === 'blocked') {
    const x = side * gap * 0.5,
      y = -46;
    for (const part of prop.parts) {
      part.p[0] += x - prop.x;
      part.p[2] += y - prop.y;
    }
    Object.assign(prop, { x, y });
  }
  let blockedAt,
    parriedAt,
    pressedAt,
    pass,
    offer,
    hit,
    committed,
    kind,
    damage,
    contacts = 0,
    contact;
  const hp0 = guard.hp;
  for (let i = 0; i < 250; i++) {
    const now = g.time;
    let first, second;
    if (blockedAt == null && f.art && !f.art.sent && f.art.wind - f.art.t <= 0.148) {
      first = 'block';
      blockedAt = now;
    }
    if (parriedAt != null && pressedAt == null && now - parriedAt >= 0.12 && mode !== 'idle') {
      if (mode === 'blocked') {
        const x = f.x - wing.x,
          y = f.y - wing.y;
        const u = ((prop.x - wing.x) * x + (prop.y - wing.y) * y) / (x * x + y * y);
        const off = Math.hypot(prop.x - wing.x - u * x, prop.y - wing.y - u * y);
        assert.ok(
          !prop.broken && prop.hp > 0 && u > 0 && u < 1 && off < prop.r,
          'Obstruction left the lane before F',
        );
      }
      const actual = Math.hypot(f.x - wing.x, f.y - wing.y);
      if (mode === 'far') assert.ok(actual > reach + 27 && actual < reach + 73);
      if (mode === 'ok' || mode === 'blocked') assert.ok(actual > 31 && actual < reach + 27);
      second = 'strike';
      pressedAt = now;
    }
    const hp = f.hp;
    api.input(a, { key: first, fp: true, yaw: 0, lock: f.uid });
    api.input(b, {
      key: second,
      fp: true,
      yaw: Math.atan2(f.y - wing.y, f.x - wing.x) + Math.PI / 2,
      lock: f.uid,
    });
    api.step(1 / 60);
    if (guard.block.parries && parriedAt == null) parriedAt = g.time;
    if (wing.tech) kind = wing.tech.kind;
    if (wing.tech?.pass) pass = wing.tech.pass;
    const r = g.cross;
    if (r) {
      offer ??= [r.guard, r.wing, r.uid];
      if (r.committed) committed = r.committed;
      if (r.hit && hit !== r.hit) {
        hit = r.hit;
        damage = hp - f.hp;
        contact = wing.tech?.contact;
        contacts++;
        assert.ok(contact && [r.x, r.y, r.z].every(Number.isFinite));
        assert.ok(Math.hypot(contact.x - r.x, contact.y - r.y, contact.z - r.z) < 1e-6);
      }
    }
    if (parriedAt != null && g.time - parriedAt > 0.9) break;
  }
  assert.equal(guard.hp, hp0, 'Precise block took damage');
  return {
    weapon,
    side,
    mode,
    uid: f.uid,
    guard: a,
    wing: b,
    blockedAt,
    parriedAt,
    offer,
    pressedAt,
    kind,
    pass,
    committed,
    hit,
    damage,
    contacts,
  };
}
function sample(weapon, sign, heavy, kind) {
  const p = G.p;
  const a = Technique.create(kind, sign, p.heading);
  if (heavy) a.heavy = true;
  Technique.commit(p, a, heavy ? 0.46 * Arms.speed[weapon] : 0.39);
  const { pt, frame, I, blend, D } = Ink3;
  const base = frame(I, [p.x, 0, p.y], PI / 2 - p.heading, 0, 0, 1.08);
  const low = {};
  let count = 0,
    captured = 0,
    stance = 0,
    drift = 0,
    prior = null,
    speed = 0,
    diff = 0,
    above = 0,
    spike = 0,
    displaySpike = 0,
    displaySpeed = 0,
    prevTip,
    fullTip,
    fullSpeed = 0,
    fullSpike = 0;
  // Run the unchanged fighter solve in a separate, headless VM. Discard
  // GPU drawing calls and retain the transform passed to shaft rendering.
  let mount;
  Ink3.fade = 0;
  Arms.rig = (pole, id, t, ext) => {
    mount = pole;
    return pt(pole, [0, Arms.reach(id, ext), 0]);
  };
  const name = ['torso', 'head', 'shinL', 'thighL', 'shinR', 'thighR'];
  for (let i = 1; i < 400; i++) {
    p.swing = p.swingTime * (1 - i / 400);
    const u = Technique.part(p);
    const m = Technique.state(p);
    if (!m?.captured) continue;
    captured++;
    const primary = m.weight >= 0.8;
    const v = Technique.weapon(m, p.form.z);
    const palm = pt(base, v.wrist),
      tip = pt(base, v.tip),
      tail = blend(palm, tip, -(Arms.butt[weapon] + (m.slide || 0)) / v.length);
    if (![...palm, ...tip, ...tail, ...m.feet.flat(), ...m.hip].every(Number.isFinite))
      throw Error('Nonfinite pose');
    if (primary && prior && hypot(...D(tip, prior)) > speed) {
      speed = hypot(...D(tip, prior));
      spike = u;
    }
    prior = primary ? tip : null;
    const bones = Clash.hurtboxes(p, m);
    const shorter = (k, gap, idx, fraction) => {
      if (low[k] && low[k].gap <= gap) return;
      low[k] = { gap: +gap.toFixed(4), u: +u.toFixed(4), bone: name[idx], along: +fraction.toFixed(3) };
    };
    if (primary)
      for (const [idx, [x, y, r]] of bones.entries()) {
        const near = Clash.nearest(tail, tip, x, y);
        const margin = near.gap - r;
        shorter(idx === 0 ? 'chest' : idx === 1 ? 'head' : 'legs', margin, idx, near.u);
        shorter('axis', margin, idx, near.u);
        if (idx === 2 || idx === 4) {
          const q = Clash.nearest(tail, tip, x, x);
          shorter('feet', q.gap - 4.3, idx, q.u);
        }
      }
    mount = null;
    const body = Rigs.fighter(base, {
      arm: weapon,
      form: p.form,
      tech: m,
      ext: Arms.deploy(p),
      entity: p,
      phase: p.phase,
      walk: p.walk,
      turn: -0.11,
      spin: Quill.spinOf(p),
      swing: u,
      move: wrap(p.heading - (p.strideDir ?? p.aim)),
      lower: 0.24,
      t: u * p.swingTime,
    });
    const oldEnd = pt(mount, [0, -Arms.butt[weapon], 0]);
    const point = body.nib;
    if (primary && prevTip && hypot(...D(point, prevTip)) > displaySpeed) {
      displaySpeed = hypot(...D(point, prevTip));
      displaySpike = u;
    }
    prevTip = primary ? point : null;
    if (fullTip && hypot(...D(point, fullTip)) > fullSpeed) {
      fullSpeed = hypot(...D(point, fullTip));
      fullSpike = u;
    }
    fullTip = point;
    if (![...oldEnd, ...point, ...body.face].every(Number.isFinite)) throw Error('Nonfinite rig');
    for (const [idx, [x, y, r]] of bones.entries()) {
      const q =
        idx === 1 ? Clash.nearest(oldEnd, point, body.face, body.face) : Clash.nearest(oldEnd, point, x, y);
      shorter(primary ? 'rig' : 'blend', q.gap - (idx === 1 ? 14.32 * 1.08 : r), idx, q.u);
    }
    if (!primary) continue;
    const front = Armed.eligible(a).planted;
    if (u >= 0.24 && u <= 0.66) {
      const foot = bones[front ? 4 : 2][0];
      const q = pt(base, m.feet[front]);
      drift = max(drift, hypot(...D(foot, q)));
      above = max(above, abs(foot[1] - 2.75 * 1.08));
      if (!stance) stance = foot;
      diff = max(diff, hypot(...D(foot, stance)));
    }
    count++;
  }
  return {
    weapon,
    sign,
    kind,
    heavy,
    hit: a.hit,
    duration: p.swingTime,
    captured,
    count,
    low,
    drift,
    diff,
    speed,
    above,
    spike,
    displaySpeed,
    displaySpike,
    fullSpeed,
    fullSpike,
  };
}

const failed = [],
  rows = [];
const full = process.argv.includes('--full');
for (const weapon of [1, 2, 3]) {
  for (const side of [-1, 1])
    for (const mode of ['ok', 'idle', 'far', 'outside', 'blocked']) {
      const t = exchange(weapon, side, mode);
      try {
        assert.ok(t.parriedAt > t.blockedAt, 'missed guard');
        if (mode === 'outside') assert.equal(t.offer, undefined);
        else assert.deepEqual(t.offer, [t.guard, t.wing, t.uid]);
        if (mode !== 'idle') assert.ok(t.pressedAt > t.parriedAt);
        if (mode === 'ok') {
          assert.ok(t.pass === t.uid && t.kind === kinds[weapon], 'wing did not commit expected weapon');
          assert.ok(
            t.hit > t.committed && t.committed >= t.pressedAt && t.contacts === 1 && t.damage > 0,
            'missing contact',
          );
          console.log(
            'LAN',
            weapon,
            side,
            t.kind,
            'parry',
            round(t.parriedAt),
            'F',
            round(t.pressedAt),
            'hit',
            round(t.hit),
            'damage',
            t.damage,
          );
        } else {
          assert.ok(!t.pass && !t.committed && !t.hit, 'invalid assist');
        }
      } catch (e) {
        failed.push([e.message, t]);
      }
    }
  const { api, ctx } = engine();
  api.join({ weapon });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../src/rigs.js'), 'utf8'), ctx);
  for (const sign of [-1, 1])
    for (const [kind, heavy] of [
      [kinds[weapon], true],
      [kinds[weapon], false],
      ['riposte', false],
    ]) {
      const t = inspect(ctx, sample, weapon, sign, heavy, kind);
      rows.push(t);
      if (process.argv.includes('--verbose')) console.log(JSON.stringify(t));
      const radius = [0, 3.1, 2.37, 2.12][weapon];
      if (
        t.count < 160 ||
        t.low.axis.gap < radius ||
        t.low.feet.gap < radius ||
        t.low.rig.gap < radius ||
        t.speed > 6 ||
        t.displaySpeed > 6 ||
        t.diff > 0.4 ||
        t.above > 0.1
      )
        failed.push(['pose', t]);
      if (full && (t.low.blend.gap < [0, 3.1, 2.37, 2.12][t.weapon] || t.fullSpeed > 6))
        failed.push(['blend', t]);
    }
}
// Radius margins use the same capsule convention as Relay.clearance.
// Rendered gaps are measured to the weapon centerline, not a mesh proof.
console.table(
  [1, 2, 3].map((weapon) => {
    const batch = rows.filter((t) => t.weapon === weapon);
    const minGap = (k) => Math.min(...batch.map((t) => t.low[k].gap));
    const peak = (k) => round(Math.max(...batch.map((t) => t[k])));
    return {
      weapon,
      samples: batch.reduce((n, t) => n + t.count, 0),
      torso: minGap('chest'),
      head: minGap('head'),
      legs: minGap('legs'),
      feet: minGap('feet'),
      rig: minGap('rig'),
      plant: peak('diff'),
      lift: peak('above'),
      tip: peak('speed'),
      rigTip: peak('displaySpeed'),
      blend: minGap('blend'),
      fullTip: peak('fullSpeed'),
    };
  }),
);
const warn = rows.filter((t) => t.low.blend.gap < [0, 3.1, 2.37, 2.12][t.weapon] || t.fullSpeed > 6);
if (warn.length && !full)
  console.warn(
    'Transition warnings (weight < 0.8):',
    warn.length,
    'of',
    rows.length,
    'use --full --verbose for strict diagnostics',
  );
if (failed.length) {
  console.error(JSON.stringify(failed));
  process.exitCode = 1;
} else
  console.log(
    'Passed 30 two-seat cases and',
    rows.length,
    full ? 'complete pose sweeps' : 'primary pose sweeps (weight >= 0.8)',
  );
