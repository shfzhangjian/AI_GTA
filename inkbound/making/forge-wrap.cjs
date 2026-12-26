// Headless 60 Hz transfer and 120 Hz spin checks on the same solver as LAN.
// Skip only GPU submission. Simulate the armor dimensions independently of
// the geometry pack so this check needs neither Chrome nor a prior build.
'use strict';
const { engine } = require('../lan.cjs');
const { runInContext } = require('node:vm');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const assert = require('node:assert/strict');
const { ctx, api } = engine();
const run = (code) => runInContext(code, ctx);
function monitor() {
  const { I, pt, frame, D } = Ink3;
  function arrange(arm) {
    Math.random = randomSeed(334);
    G.props = [];
    G.foes = [];
    G.spawn = Infinity;
    G.shots = [];
    const p = G.p;
    Object.assign(p, { x: 0, y: 0, heading: 0.63, aim: 0.63, fire: 20, hp: 150, inv: 0 });
    G.team[0].buddy.fire = Infinity;
    const f = spawn('walker', at(p, p.aim, [0, 69, 83, 49][arm]));
    Object.assign(f, {
      age: 1,
      combo: 0,
      arm,
      heading: 0.63 + PI,
      hp: 555,
      maxhp: 555,
      readCD: 10,
      breath: 0,
    });
    return { p, f };
  }
  function measure(u = 0, t = G.time) {
    const p = G.p,
      s = p.silk;
    const root = frame(I, [p.x, p.form.z, p.y], PI / 2 - p.heading, 0, 0, 1.08);
    const rig = Rigs.fighter(root, {
      cloak: true,
      form: p.form,
      t,
      arm: p.weapon,
      ext: 1,
      spin: u,
      tech: s?.motion,
      turn: -0.11,
      lower: 0.24,
    });
    const cloth = Cloak.sheet(G, p, root, rig);
    const rod = rig.drape.find(([a, b]) => hypot(...D(a, b)) > 32);
    const nearest = (c) => Clash.nearest(...rod.slice(0, 2), c, c).gap;
    const floor = min(...cloth.flat().map((q) => q[1]));
    const strip = cloth.binding;
    const wrap = strip?.winding.flat() || [];
    const latch = cloth.grip?.pole;
    const tension = cloth.grip?.pull || 0;
    const knot = !!(s?.releasedPole && tension > 0.01);
    const support = rig.drape.at(-1)[1],
      dominant = rig.drape[5][1];
    const active = s?.releasedPole || u > 0;
    const head = rig.face;
    const guard = active ? nearest(head) - 9 * 1.08 : Infinity;
    // The forearms guide the shaft, include both upper arms and legs.
    const plates = active
      ? min(
          ...rig.drape
            .filter((v, i) => v !== rod && (i < 5 || i === 7))
            .map(([a, b, r]) => Clash.nearest(rod[0], rod[1], a, b).gap - r),
        )
      : Infinity;
    const hat = frame(rig.head, [0, 5.8, -0.8], 0, -0.13, 0.038, 0.735);
    const brim = active
      ? min(
          ...Array.from({ length: 24 }, (_, i) =>
            nearest(pt(hat, [20 * cos((TAU * i) / 24), 0, 20 * sin((TAU * i) / 24)])),
          ),
        )
      : Infinity;
    const torso = active
      ? Clash.nearest(...rod.slice(0, 2), rig.spine[3], rig.neck).gap - 6 * 1.08
      : Infinity;
    const clothGap = min(
      ...cloth
        .slice(1)
        .flat()
        .map((v) => Clash.nearest(v, v, rig.spine[3], rig.neck).gap - 6 * 1.08),
    );
    const tip = active ? rod[1] : null;
    const knotGap = latch && wrap.length ? min(...wrap.map(nearest)) - cloth.grip.radius : 0;
    return {
      floor,
      clothGap,
      plates,
      brim,
      knot,
      latch: !!latch,
      knotGap,
      guard,
      torso,
      tip,
      ground: active ? min(rod[0][1], rod[1][1]) : Infinity,
      hand: s?.taken ? nearest(dominant) : 0,
      support: s?.taken ? nearest(support) : Infinity,
      angle: Quill.poseSpin(u, p.form, p.weapon).theta,
    };
  }
  return { arrange, measure };
}
run(`for(const k of ['ball','solid','emit','stick','bristles'])Ink3[k]=()=>{};
Cloak.hat=()=>{};
Arms.rig=(f,id,t,ext)=>Ink3.pt(f,[0,Arms.reach(id,ext),0]);
`);
run(readFileSync(join(__dirname, '../src/forge.js'), 'utf8'));
run('Forge.active=()=>true');
run(readFileSync(join(__dirname, '../src/rigs.js'), 'utf8'));
const sim = run('(' + monitor.toString() + ')()');
function test(arm, seize) {
  api.join({ weapon: seize ? 0 : arm });
  const { p, f } = sim.arrange(arm);
  const log = [];
  if (seize) {
    let sent = false,
      requested = false;
    for (let j = 0; j < 380; j++) {
      if (!sent && f.art && f.art.wind - f.art.t <= 0.242) {
        api.input(1, { key: 'mantle', lock: f.uid });
        sent = true;
      }
      if (!requested && p.silk?.kind === 'catch') {
        api.input(1, { key: 'weapon', lock: f.uid });
        requested = true;
      }
      api.step(1 / 60);
      if (p.silk) log.push(sim.measure());
      else if (p.lastSeize) break;
    }
    assert.equal(p.lastSeize?.arm, arm);
  } else {
    for (let i = 1; i <= 120; i++) log.push(sim.measure(i / 120, i / 120));
    assert(log.every((o, i) => i === 0 || o.angle >= log[i - 1].angle));
    assert.equal(Math.round(log.at(-1).angle / (2 * Math.PI)), [2, 2, 1, 3][arm]);
  }
  const low = (k) => Math.min(...log.map((x) => x[k]));
  const high = (k) => Math.max(...log.map((x) => x[k]));
  const above = ['guard', 'torso', 'ground', 'clothGap', 'floor', 'plates', 'brim'];
  if (seize) above.push('knotGap');
  if (seize && arm !== 3) above.push('support');
  const worst = Object.fromEntries(above.map((k) => [k, +low(k).toFixed(3)]));
  const velocity = log.map((q, i) =>
    q.tip && log[i - 1]?.tip ? Math.hypot(...q.tip.map((v, k) => v - log[i - 1].tip[k])) : 0,
  );
  const fast = Math.max(...velocity);
  assert(fast < 16, 'discontinuous weapon motion: ' + fast);
  for (const k of ['guard', 'torso', 'ground', 'plates', 'brim'])
    assert(low(k) > 3, k + ' intrusion ' + JSON.stringify(worst));
  assert(low('clothGap') > 0 && low('knotGap') >= -1e-6, 'fabric crossed armor or shaft');
  if (seize) {
    assert(log.filter((q) => q.knot && q.latch).length > 30);
    if (arm !== 3) assert(low('support') < 1e-6, 'missing support hand');
  }
  console.log(
    seize ? 'seize' : 'spin',
    arm,
    log.length,
    JSON.stringify(worst),
    'grip',
    high('hand'),
    'latches',
    log.filter((q) => q.knot && q.latch).length,
  );
  assert(log.every((x) => !x.knot || x.latch));
  assert(low('floor') >= 0.71);
  assert(high('hand') < 1e-6);
  api.leave(1);
}
for (const id of [0, 1, 2, 3]) test(id, false);
for (const id of [1, 2, 3]) test(id, true);
