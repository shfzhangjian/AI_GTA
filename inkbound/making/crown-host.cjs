// Record actual LAN host packets on fixed steps. No HP, spawn, damage,
// simulation clocks or character positions are changed by the recording.
const { engine } = require('../lan.cjs');
const vm = require('node:vm');
const fs = require('node:fs');
function play(seed, record) {
  const { api, ctx } = engine();
  vm.runInContext('Math.random=randomSeed(' + seed + ')', ctx);
  for (let i = 0; i < 4; i++) api.join({ pet: [0, 2, 1, 0][i], weapon: [2, 1, 0, 3][i], realm: 0 });
  const g = vm.runInContext('G', ctx);
  const packets = [],
    stamps = [],
    summary = { seed },
    events = [];
  let last = '';
  let active = -1,
    enter = -1,
    tone = -1,
    firstCast = -1,
    atBoss = 0;
  const meter = process.argv.includes('--measure') && require('./crown-contact.cjs')(ctx);
  const out = { frames: 0, samples: {} };
  if (process.argv.includes('--trace'))
    ctx.traceShaft = (...v) =>
      console.log(v.map((x) => (typeof x === 'number' ? x.toFixed(3) : x)).join(' '));
  const time = (f) => Math.round((f / 60) * 100) / 100;
  for (let f = 0; f < 60 * 130; f++) {
    let goal = g.boss || g.seals.find((s) => !s.done);
    if (!goal || g.round > 1 || (g.ended && !g.won)) break;
    const boss = !!g.boss;
    if (g.captured !== active) {
      active = g.captured;
      enter = f;
      if (active === 3) atBoss = f;
      stamps.push([time(f), g.captured, g.kills, g.broken]);
    }
    for (const s of g.team) {
      const { p, id, buddy } = s;
      if (p.hp <= 0) continue;
      const dir = Math.atan2(goal.y - p.y, goal.x - p.x),
        r = Math.hypot(goal.x - p.x, goal.y - p.y);
      const scatter = [0, 1, -1, 1.5][id - 1];
      let steer = dir + (boss && r < 144 ? 1.55 : Math.max(0.03, Math.min(0.49, 72 / r)) * scatter);
      let v = boss || r > 72 ? 1 : 0;
      if (!v && id === 1) {
        v = 0.43;
        steer = dir + 1.6;
      }
      const ctx = {
        x: v * Math.cos(steer),
        y: v * Math.sin(steer),
        fp: true,
        yaw: dir + Math.PI / 2,
        lock: goal.uid,
      };
      const send = (key) => api.input(id, { ...ctx, key });
      if (f % 4 === 0) send('');
      if (id === 1 && f === enter + 6 && tone !== active && active > 0 && active < 3) {
        send('realm');
        tone = active;
      }
      if (boss && goal.rite?.kind === 'break' && r <= 380) {
        if (f % 6 === id) send('relay');
        continue;
      }
      if (boss && (p.airAction?.siege || goal.ward > 0)) continue;
      if (!p.cd && r > 362 && !boss && !p.dash) {
        send('dash');
        continue;
      }
      if (p.dash > 0) continue;
      const a = g.foes.find(
        (q) =>
          q.pursuit === id &&
          q.art &&
          !q.art.sent &&
          q.art.wind - q.art.t < 0.134 &&
          Math.hypot(q.x - p.x, q.y - p.y) < 123,
      );
      if (p.block.held) {
        if ((p.block.opening && p.block.flash < 0.3) || p.block.age > 0.32) send('release');
        continue;
      }
      if (a && !p.block.brace && !p.block.cool && p.form.age < 0) {
        send('block');
        continue;
      }
      if (f % 5 !== 0) continue;
      if (id === 1 && active < 3 && Math.abs(f - enter - 206) < 3) {
        send('spin');
        continue;
      }
      if (id === 1 && active < 3 && Math.abs(f - enter - 76) < 3) {
        send('jump');
        continue;
      }
      if (buddy.rollCD <= 0 || !buddy.rollCD) {
        send('stunt');
        continue;
      }
      if (
        p.charge === 100 &&
        ((boss && f > atBoss + 264 + 34 * id) || (r < 220 && id === 1 && active === 1 && firstCast < 0))
      ) {
        if (firstCast < 0) firstCast = f;
        send('ult');
        continue;
      }
      if (!p.smash && !p.spin && !p.pendingSmash) send('strike');
    }
    api.step(1 / 60);
    if (meter) meter.observe(out, true);
    if (g.round > 1) break;
    if (f % 2 === 1 && record) packets.push(api.snapshot());
    const b = g.boss,
      r = b?.rite;
    const state = r ? [r.kind, r.pid, r.points.map((p) => p.pid).join('.')].join('/') : '';
    if (last !== state) {
      events.push([Math.floor(f / 2), time(f), state, Math.ceil((b.hp / b.maxhp) * 100)]);
      last = state;
    }
    if (g.won && !summary.clear) {
      Object.assign(summary, {
        stamps,
        events,
        clear: time(f),
        foes: g.kills,
        props: g.broken,
        parries: g.team.map((s) => s.p.block.parries),
        scene: g.realm,
      });
      if (!record) break;
    }
    if (g.ended && summary.clear) break;
  }
  if (record) {
    summary.frames = packets.length;
    if (!summary.clear) throw Error('Bad take ' + JSON.stringify(summary));
    fs.writeFileSync('making/crown.snap', packets.join('\n'));
    fs.writeFileSync('making/crown-log.json', JSON.stringify(summary, null, 2));
  }
  console.log(JSON.stringify({ ...summary, events }));
  if (meter) {
    console.log(out.frames, 'snapshots,', meter.hits().length, 'hits');
    for (const [key, s] of Object.entries(out.samples))
      if (s.pierced)
        console.log(key, s.pierced, s.worst.toFixed(2), 'P' + s.pid, '→', s.target, 't', s.t.toFixed(3));
  }
}
const start = +process.argv[2],
  total = +process.argv[3] || 1;
for (let i = 0; i < total; i++) play(start + i, process.argv.includes('--save'));
