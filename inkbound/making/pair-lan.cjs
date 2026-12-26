// node making/pair-lan.cjs
// Headless LAN host test. Exercise the same queued input, 60 Hz server ticks,
// and 30 Hz serialized snapshots as lan.cjs. No client or prebuilt HTML needed.
'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { engine } = require('../lan.cjs');

const ms = (n) => Math.round(n * 1000);
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function run({ lead = 1, side = 1, respond = true } = {}) {
  const { api, ctx } = engine();
  vm.runInContext('Math.random=randomSeed(291)', ctx);
  const ids = [api.join({ weapon: 2 }), api.join({ weapon: 2 })];
  assert.deepEqual(ids, [1, 2]);
  const g = vm.runInContext('G', ctx);
  const mate = 3 - lead;
  const guard = g.team[lead - 1].p,
    wing = g.team[mate - 1].p;
  const foe = g.foes.find((f) => f.kind === 'walker' && f.arm);
  assert.ok(foe, 'seed must supply an armed walker');
  // The centre post is at (0,-134). Offset the formation to keep both lanes
  // clear. Only the other foes are on cooldown. Players and companions retain
  // normal attack timers, with no spawn invulnerability masking a failed block.
  g.spawn = 12;
  for (const f of g.foes) if (f !== foe) f.cold = 12;
  for (const seat of g.team) seat.p.inv = 0;
  Object.assign(foe, { x: 0, y: -72, arm: 2, heading: Math.PI / 2 });
  Object.assign(guard, { x: 0, y: 32, heading: -Math.PI / 2, aim: -Math.PI / 2 });
  Object.assign(wing, {
    x: side * 90,
    y: -72,
    heading: side === 1 ? Math.PI : 0,
    aim: side === 1 ? Math.PI : 0,
  });
  assert.equal(distance(guard, foe), 104);
  assert.equal(distance(wing, foe), 90);
  const hp = guard.hp;
  let packet,
    offer,
    committed,
    contact,
    pressed,
    guardCount = 0,
    clock = -1;
  let sentF = false;
  const beats = [],
    sequence = [],
    wire = [],
    inputs = [];
  const describe = (event, more = {}) => sequence.push({ ms: ms(g.time), event, ...more });
  const action = (id, key) => {
    const p = id === lead ? guard : wing;
    if (key) {
      inputs.push([id, key]);
      describe('P' + id + ' ' + key);
    }
    api.input(id, {
      key,
      fp: true,
      lock: foe.uid,
      yaw: Math.atan2(foe.y - p.y, foe.x - p.x) + Math.PI / 2,
    });
  };
  try {
    for (let tick = 1; tick <= 600; tick++) {
      // The wing can react only to an offer it has actually received.
      const open = packet?.cross;
      const press = respond && !sentF && open?.wing === mate && packet.time - open.since >= 0.11;
      action(lead, tick === 1 ? 'pair' : undefined);
      action(mate, press ? 'strike' : undefined);
      if (press) {
        pressed = g.time;
        sentF = true;
      }
      const oldHP = foe.hp;
      api.step(1 / 60);
      const r = g.exchangePair,
        cross = g.cross;
      if (r) {
        assert.equal(r.uid, foe.uid, 'wrong pair target');
        assert.equal(r.pid, lead, 'pair assigned to wrong player');
        assert.ok(Number.isFinite(r.u) && r.u >= 0 && r.u <= 1, 'invalid pair phase');
        assert.ok(r.beat + r.u >= clock - 1e-6, 'pair phase moved backwards');
        clock = r.beat + r.u;
        if (beats.at(-1) !== r.beat) {
          beats.push(r.beat);
          describe('beat ' + r.beat, { held: r.held });
        }
        if (r.marks.length > guardCount) {
          for (const mark of r.marks.slice(guardCount)) {
            const { kind, loc, gap } = mark;
            describe(kind, { xyz: loc && [loc.x, loc.y, loc.z], gap });
            assert.equal(kind, 'block', 'the front player failed to catch a weapon');
            assert.equal(r.held, true);
            assert.ok(loc && [loc.x, loc.y, loc.z, gap].every(Number.isFinite), 'missing guard contact');
            assert.ok(Math.abs(gap) < 0.03, 'guard contact outside capsule tolerance');
          }
          guardCount = r.marks.length;
        }
      }
      if (cross) {
        assert.deepEqual([cross.guard, cross.wing, cross.uid], [lead, mate, foe.uid]);
        if (offer == null) {
          offer = cross.since;
          describe('offer', { guardCount, gap: +distance(wing, foe).toFixed(2) });
          assert.equal(guardCount, 2, 'wing invited before or after second guard');
          assert.equal(guard.block.blocks, 2);
          assert.equal(guard.block.parries, 1);
          assert.equal(guard.hp, hp);
          assert.equal(foe.hp, foe.maxhp, 'foe was already hit before the offer');
        }
        if (cross.committed != null && committed == null) {
          committed = cross.committed;
          describe('commit', { pass: wing.tech?.pass });
          assert.ok(sentF, 'assist started without F');
          assert.equal(wing.tech?.pass, foe.uid);
          assert.equal(wing.tech.kind, 'thrust');
        }
        if (cross.hit != null && contact == null) {
          const point = wing.tech?.contact;
          contact = { time: cross.hit, damage: oldHP - foe.hp, xyz: [cross.x, cross.y, cross.z] };
          describe('hit', contact);
          assert.ok(contact.damage > 0, 'F reported a hit without damage');
          assert.ok(point && contact.xyz.every(Number.isFinite), 'missing physical contact');
          assert.ok(
            Math.hypot(point.x - cross.x, point.y - cross.y, point.z - cross.z) < 1e-6,
            'contact mismatch',
          );
        } else if (cross.hit != null) assert.equal(cross.hit, contact.time, 'second hit from one F');
      }
      if (tick % 2 === 0) {
        packet = JSON.parse(api.snapshot());
        const pair = packet.exchangePair;
        if (r) {
          assert.ok(pair, 'LAN snapshot omitted exchangePair');
          assert.deepEqual(
            [pair.pid, pair.uid, pair.beat, pair.marks.length],
            [lead, foe.uid, r.beat, r.marks.length],
          );
          assert.ok(Math.abs(pair.u - r.u) < 0.00051, 'wire phase differs from host');
        }
        if (pair) {
          const player = packet.party.find((seat) => seat.id === lead).p;
          const target = packet.foes.find((f) => f.uid === foe.uid);
          if (target) {
            assert.equal(player.paired?.kind, 'paired');
            assert.equal(target.paired?.kind, 'paired');
          }
          assert.ok(pair.marks.every((m) => m.kind === 'block'));
        }
        if (cross)
          assert.deepEqual(
            [packet.cross?.guard, packet.cross?.wing, packet.cross?.uid],
            [lead, mate, foe.uid],
          );
        wire.push({
          beat: pair?.beat,
          marks: pair?.marks.length,
          offer: packet.cross?.since,
          commit: packet.cross?.committed,
          hit: packet.cross?.hit,
        });
      }
      if (tick === 10 && !beats.length) throw Error('pair input not consumed by host');
      if (offer != null && g.time - offer > 1.22 && !g.cross) break;
    }
    assert.ok(offer != null, 'no offer after second guard');
    assert.deepEqual(
      inputs,
      respond
        ? [
            [lead, 'pair'],
            [mate, 'strike'],
          ]
        : [[lead, 'pair']],
    );
    assert.deepEqual(beats.slice(0, 2), [0, 1]);
    assert.ok(
      wire.some((f) => f.marks === 1) && wire.some((f) => f.marks === 2),
      'missing guard snapshots',
    );
    assert.ok(
      wire.some((f) => f.offer != null),
      'offer not broadcast',
    );
    assert.equal(guard.hp, hp, 'front guard took damage');
    if (respond) {
      assert.ok(
        pressed > offer && committed >= pressed && contact?.time > committed,
        'F did not produce a contact',
      );
      assert.ok(
        wire.some((f) => f.commit != null && f.hit == null),
        'lost wind-up',
      );
      assert.ok(
        wire.some((f) => Math.abs(f.hit - contact.time) < 0.00051),
        'hit not broadcast',
      );
    } else {
      assert.equal(committed, undefined);
      assert.equal(contact, undefined);
      assert.ok(!wire.some((f) => f.commit != null || f.hit != null), 'automatic wing response');
    }
    assert.ok(
      !g.cross && !g.exchangePair && !packet.cross && !packet.exchangePair,
      'expired sequence left stale state',
    );
    console.log(
      JSON.stringify({ lead, mate, side, respond, uid: foe.uid, packets: wire.length, sequence }, (_, v) =>
        typeof v === 'number' ? +v.toFixed(4) : v,
      ),
    );
  } catch (error) {
    console.error(
      JSON.stringify({
        lead,
        mate,
        side,
        respond,
        inputs,
        sequence,
        wire: wire.slice(-4),
        message: packet?.message,
        guardHP: guard.hp,
        enemyHP: foe.hp,
        wingGap: distance(wing, foe),
        wingTech: wing.tech?.kind,
        clock: g.time,
      }),
    );
    throw error;
  }
}
run();
run({ lead: 2, side: -1 });
run({ respond: false });
console.log('Pair LAN tests passed.');
