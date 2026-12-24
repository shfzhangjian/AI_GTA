'use strict';
const { engine } = require('../lan.cjs'),
  vm = require('node:vm'),
  assert = require('node:assert/strict');
function round(arms, kind = 'walker', mode = 'full', delay = 0.19, d = 84) {
  const { api, ctx } = engine(),
    evalGame = (code) => vm.runInContext(code, ctx);
  evalGame('Math.random=randomSeed(291)');
  arms.forEach((weapon) => api.join({ weapon }));
  const g = evalGame('G');
  Object.assign(g, { foes: [], spawn: 1000, props: [] });
  const f = evalGame(`spawn('${kind}',{x:0,y:-${d}})`);
  Object.assign(f, { seal: { x: 0, y: -d }, hp: 4000, maxhp: 4000, cold: 8, readCD: 100, breathe: 5 });
  if (mode === 'blocked') {
    Object.assign(f, {
      defense: { kind: 'guard', aim: Math.PI / 2, t: 0.1, duration: 1, side: 1 },
      poise: 100,
    });
  }
  let n = 0;
  for (const { p, buddy } of g.team) {
    p.fire = 99;
    p.inv = 99;
    buddy.fire = 99;
    if (n) Object.assign(p, { x: n === 1 ? -112 : 130, y: n === 1 ? -78 : -116 });
    n++;
  }
  const command = (id) => api.input(id, { key: 'relay', lock: f.uid, fp: true, yaw: 0 });
  const stages = [],
    contacts = [],
    tops = [0, 0, 0],
    gaps = [],
    swings = [];
  let sent = 0,
    reserved = 0,
    dropped = false;
  const capture = evalGame(`(p,f)=>{
    const a=p.tech,m=Technique.state(p);
    const arm=Technique.weapon(m,p.form.z);
    const local=Ink3.frame(Ink3.I,[p.x,p.form.z,p.y],PI/2-p.heading,0,0,1.08);
    const point=[a.contact.x,a.contact.z,a.contact.y];
    const gap=Clash.nearest(Ink3.pt(local,arm.wrist),Ink3.pt(local,arm.tip),point,point).gap;
    return [p.pid,a.relayStep,gap,a.contact.z,f.juggle.z,a.contact.u];
  }`);
  command(1);
  for (let i = 0; i < 390; i++) {
    const r = g.relay;
    if (mode === 'simultaneous' && !i) {
      command(2);
      command(3);
      sent = reserved = 1;
    }
    if (r?.stage === 'rise' && !sent && g.time - r.since > delay && mode !== 'miss') {
      command(2);
      sent = 1;
    }
    if (r?.stage === 'air' && mode === 'disconnect' && !dropped) {
      api.leave(2);
      dropped = true;
    }
    if (r?.stage === 'air' && !reserved && mode !== 'disconnect' && mode !== 'unfinished') {
      command(arms.length === 2 ? 1 : 3);
      reserved = 1;
    }
    if (mode === 'evade' && i === 8) f.x += 320;
    api.step(1 / 60);
    const current = g.relay;
    if (current && stages.at(-1) !== current.stage) stages.push(current.stage);
    for (const { p } of g.team) {
      tops[p.pid - 1] = Math.max(tops[p.pid - 1], p.form.z);
      if (p.tech?.relayStep && p.tech.contact && !swings.includes(p.tech)) {
        swings.push(p.tech);
        contacts.push(capture(p, f));
      }
      if (p.form.z < 0 || !Number.isFinite(p.form.z)) throw Error('invalid altitude');
      if (f.juggle && Math.abs(f.juggle.z - p.form.z) < 50) gaps.push(Math.hypot(p.x - f.x, p.y - f.y));
    }
    if (g.time > 3.1 && !current && g.team.every((s) => !s.p.airAction)) break;
  }
  assert.ok(!g.relay && !f.juggle && g.team.every((s) => !s.p.airAction && !s.p.form.z));
  const missed = ['evade', 'miss', 'blocked', 'disconnect', 'unfinished'].includes(mode);
  if (missed) {
    assert.equal(g.craters.length, 0);
    if (['blocked', 'evade'].includes(mode)) assert.equal(stages.length, 0);
    else assert.ok(f.hp < 4000, 'damage retained on gravity landing');
  }
  const ok =
    !missed &&
    stages.join() === 'rise,air,smash,fall,land' &&
    contacts.length === 4 &&
    g.craters.length === 1;
  return { ok, arms, kind, d, mode, stages, contacts, tops: tops.map(Math.round), minGap: Math.min(...gaps) };
}
let count = 0,
  failed = 0,
  gap = 0,
  closest = 999,
  odd = 0;
const check = (...args) => {
  const r = round(...args);
  count++;
  if (!r.ok) {
    failed++;
    if (failed <= 6) console.log('miss', r);
  }
  for (const c of r.contacts) {
    gap = Math.max(gap, c[2]);
    if (c[2] > 6 && ++odd < 4) console.log('offset', c);
  }
  closest = Math.min(closest, r.minGap);
};
for (let i = 0; i < 64; i++) check([i % 4, (i >> 2) % 4, (i >> 4) % 4]);
for (const kind of ['runner', 'guard', 'brute', 'archer'])
  for (let w = 0; w < 4; w++) check([w, w, w], kind, 'full', 0.46, 39 + 41 * w);
check([1, 2], 'walker', 'full');
check([0, 3, 1], 'walker', 'simultaneous');
for (const mode of ['blocked', 'evade', 'miss', 'disconnect', 'unfinished']) round([0, 1, 2], 'walker', mode);
console.log({ count, failed, gap, odd, closest });
assert.equal(failed, 0);
assert.ok(gap < 6);
