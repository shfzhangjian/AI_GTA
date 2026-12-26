// Four complete trials on the actual LAN host. Only the random seed and
// player inputs are provided. There are no health, pose, damage or time edits.
'use strict';
const vm = require('node:vm'),
  fs = require('node:fs');
const { engine } = require('../lan.cjs');
function record(realm, seed, save) {
  const { api, ctx } = engine();
  vm.runInContext('Math.random=randomSeed(' + seed + ')', ctx);
  const arms = [
    [0, 2],
    [2, 1, 3],
    [1, 3, 2, 0],
    [3, 0, 2],
  ][realm];
  for (let i = 0; i < arms.length; i++)
    api.join({ trial: true, realm, pet: (i + realm) % 3, weapon: arms[i] });
  const g = vm.runInContext('G', ctx),
    boss = g.boss;
  const meter = require('./crown-contact.cjs')(ctx),
    check = { frames: 0, samples: {} };
  const angles =
    arms.length === 2 ? [-0.63, 0.63] : arms.length === 3 ? [0, -1.03, 1.03] : [-0.46, 0.46, -1.41, 1.41];
  const home = Math.atan2(g.p.y - boss.y, g.p.x - boss.x);
  const log = { seed, realm, arms, events: [], counters: [], cloak: [], moments: [] },
    packets = [];
  let seen = null,
    last = '',
    startCast = -1,
    prior = null;
  for (let i = 0; i < 60 * 60; i++) {
    const f = Math.floor(i / 2),
      r = boss.rite;
    const beat = boss.bind?.point
      ? 'breach'
      : boss.bind?.partner
        ? 'wind'
        : boss.bind
          ? 'bind'
          : g.team[0].p.silk?.seek
            ? 'reach'
            : null;
    if (beat !== prior) {
      if (beat)
        log.events.push({
          f,
          kind: beat,
          hp: boss.hp / boss.maxhp,
          grip: boss.bind?.margin,
          by: boss.bind?.partner,
        });
      prior = beat;
    }
    if (r !== seen) {
      seen = r;
      if (r) log.events.push({ f, kind: r.kind, pid: r.pid, bound: r.bound, kill: r.finishing });
      if (r?.kind === 'cast' && startCast < 0) startCast = i;
      if (r?.kind === 'repulse')
        log.counters.push({
          f,
          blast: r.blast,
          ranges: r.targets.map((v) => Math.round(v.range)),
          hits: r.points,
        });
    }
    const state = r?.points?.length || 0;
    if (state && last !== state) log.moments.push([f, r.kind, r.points.map((q) => q.pid)]);
    last = state;
    for (const s of g.team) {
      const { p, id } = s;
      if (p.hp <= 0) continue;
      const len = Math.hypot(p.x - boss.x, p.y - boss.y);
      const line = Math.atan2(boss.y - p.y, boss.x - p.x);
      const gap = (realm === 1 ? [68, 62, 68, 67] : [82, 89, 95, 76])[p.weapon];
      const target = home + angles[id - 1];
      const x = boss.x + Math.cos(target) * gap - p.x,
        y = boss.y + Math.sin(target) * gap - p.y;
      const dist = Math.hypot(x, y),
        speed = dist > 8 && i > (realm === 1 ? 7 : 28) ? 1 : 0;
      const send = (key) =>
        api.input(id, {
          x: (speed * x) / (dist || 1),
          y: (speed * y) / (dist || 1),
          fp: true,
          yaw: line + Math.PI / 2,
          lock: boss.uid,
          key,
        });
      if (!(i % 4)) send('');
      if (boss.bind) {
        if (id === 2 && boss.bind.t > 0.42 && !boss.bind.partner && i % 3 === 0) send('relay');
        continue;
      }
      if (r?.bound) continue;
      if (r?.kind === 'break' && len < 457 && !r.members.includes(id) && i % 5 === id - 1) {
        send('relay');
        continue;
      }
      if (
        p.airAction ||
        p.acro ||
        (r && ['enter', 'morph', 'break', 'chain', 'finish', 'fall'].includes(r.kind))
      )
        continue;
      if (
        id === 1 &&
        !r &&
        !boss.crack &&
        !(boss.bindCD > g.time) &&
        !(boss.ward > 0) &&
        (!boss.firstBreak || boss.enraged) &&
        len < 130 &&
        !p.pendingSmash &&
        !p.hemCD &&
        r?.kind !== 'repulse'
      ) {
        send('mantle');
        log.cloak.push(f);
        continue;
      }
      if (
        !g.won &&
        i % 32 === id &&
        len < 111 &&
        startCast > 0 &&
        i > startCast + 44 &&
        !boss.ward &&
        r?.kind !== 'repulse'
      )
        send('strike');
    }
    api.step(1 / 60);
    meter.observe(check, true, true);
    if (i % 2 === 1) {
      const data = api.snapshot();
      if (save) packets.push(data);
      log.length = f + 1;
    }
    if (g.ended) break;
  }
  log.framesChecked = check.frames;
  log.pairsChecked = Object.values(check.samples).reduce((total, row) => total + row.tested, 0);
  log.hits = meter.hits().length;
  log.assists = g.team.map((s) => s.buddy.assists);
  log.victory = !!g.won;
  log.geometry = Object.entries(check.samples)
    .filter(([k, v]) => v.pierced)
    .map(([k, v]) => [k, v.pierced, +v.worst.toFixed(2), v.pid, v.target, +v.t.toFixed(3)]);
  console.log(
    seed,
    realm,
    log.victory,
    log.length,
    log.hits,
    log.assists.join('.'),
    log.cloak.join('.'),
    log.events.map((r) => (r.bound ? '*' : '') + r.kind.slice(0, 3) + r.f).join(' '),
    log.counters.map((q) => (q.blast ? 'B' : 'K') + q.hits.length).join(' '),
    JSON.stringify(log.geometry),
  );
  if (save) {
    fs.writeFileSync('making/forge-' + realm + '.snap', packets.join('\n'));
    fs.writeFileSync('making/forge-' + realm + '.json', JSON.stringify(log, null, 2));
  }
}
for (const realm of (process.argv[2] || '0123').split(''))
  for (let i = 0; i < Number(process.argv[4] || 1); i++)
    record(+realm, Number(process.argv[3] || 722) + i, process.argv.includes('--save'));
