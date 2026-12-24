// node making/crown-contact.cjs [--realm=0] [--players=2] [--shift=0] [--stun] [--stages] [--verbose]
// Deterministic 60 Hz host. No network sleep, game source patches or build required.
// R2 3012 means realm 2 with baton, brush, staff and spear in player order.
// The default run checks lethal openings. Use --stun for the first guard break.
// Exit 1 reports a miss, a contact off the two capsules, or a shaft through a
// head or torso. The shaft test does not check accessories, tassels or limbs.
'use strict';
const { engine } = require('../lan.cjs');
const vm = require('node:vm'),
  fs = require('node:fs');
const path = require('node:path');

function instrument() {
  // Rigs.fighter still poses each joint, including blended transitions, the wrist
  // and the floor-constrained grip. Skip draw submission in this headless test.
  const { I, frame, pt, dot, D, blend } = Ink3;
  const noop = () => {};
  for (const name of ['stick', 'ball', 'solid', 'emit']) Ink3[name] = noop;
  Realms.crown = noop;
  let rod;
  function capture(f, id, extension) {
    const tip = pt(f, [0, Arms.reach(id, extension), 0]);
    rod = { start: pt(f, [0, -Arms.butt[id], 0]), end: tip, id };
    return tip;
  }
  Quill.advance = (f) => capture(f, 0, 1);
  Arms.rig = (f, id, t, extension) => capture(f, id, extension);

  // Check the trace in the exact contact substep before applying any recoil.
  // A point must be inside both the weapon capsule and a posed enemy capsule.
  const contact = Crown.contact;
  let impacts = [];
  Crown.contact = function (g, p, a, f, q, m) {
    const yaw = a.start + wrap(a.aim - a.start) * smooth(0, a.hit * 0.77, a.lastSample);
    const root = frame(I, [p.x, p.form.z, p.y], PI / 2 - yaw, 0, 0, 1.08);
    const w = Technique.weapon(m, p.form.z);
    const from = pt(root, w.wrist),
      to = pt(root, w.tip),
      hit = [q.x, q.z, q.y];
    const radii = [3.85, 3.6, 2.9, 2.62];
    const contactGap = Clash.nearest(from, to, hit, hit).gap - radii[p.weapon];
    const bones = Clash.body(f, p, Duel.motion(f));
    const bodyGap = min(...bones.map(([x, y, r]) => Clash.nearest(x, y, hit, hit).gap - r));
    impacts.push({
      kind: f.rite.kind,
      turn: f.rite.index,
      pid: p.pid,
      weapon: p.weapon,
      contactGap,
      bodyGap,
    });
    return contact(g, p, a, f, q, m);
  };

  // Match battleVolume's camera-independent transforms for a ground fight.
  function pose(p, boss = false) {
    const scale = boss ? Clash.scale(p) : 1.08,
      form = p.form;
    const tech = boss ? Duel.motion(p) : Acro.pose(p) || Duel.guardPose(p) || Technique.state(p);
    const yaw = PI / 2 - (boss ? Clash.facing(p, G.p) : (p.heading ?? p.aim));
    const response = Technique.stagger(p);
    const height = boss ? (response?.z || 0) + (tech?.lift || 0) * scale : form.z;
    const origin = frame(I, [p.x, height, p.y], yaw, 0, 0, scale);
    rod = null;
    const base = { t: G.time, phase: p.phase, tech, close: false };
    const rig = Rigs.fighter(
      origin,
      boss
        ? {
            ...base,
            kind: 'boss',
            arm: p.arm,
            variant: p.variant,
            jump: clamp((tech?.lift || 0) / 18),
            walk: p.walk || 0,
            hit: max(0, p.hurt * 10),
            crouch: response?.bend || 0,
            turn: response?.turn || 0,
            lean: response?.lean || 0,
          }
        : {
            ...base,
            form,
            walk: p.walk * (1 - max(form.tuck, form.air)),
            arm: p.weapon,
            ext: Arms.deploy(p),
            jump: form.air * (1 - form.tuck),
            crouch: form.brace + (response?.bend || 0),
            lean: response?.lean || 0,
            spin: Quill.spinOf(p),
            swing: p.swing > 0 ? 1 - p.swing / (p.swingTime || 0.24) : 0,
            turn: -0.11 + (response?.turn || 0),
            hit: response?.pulse || 0,
            move: wrap(PI / 2 - (p.strideDir ?? p.aim) - yaw),
            lower: 0.24,
          },
    );
    return { pid: boss ? 0 : p.pid, rod, rig, scale, tech };
  }
  // Signed clearance in the posed rig's local frame. Use the visible head
  // and chest ellipsoids plus the straight torso and waist cylinders. Test
  // the *axis* of the shaft so a grazing surface touch is not a piercing.
  function depth(shaft, body) {
    const {
      scale: s,
      rig: { spine, head },
    } = body;
    const boss = !body.pid;
    function local(q, b) {
      const d = D(q, b[3]);
      return [0, 1, 2].map((i) => dot(d, b[i]) / (s * s));
    }
    const x = local(shaft.start, spine),
      y = local(shaft.end, spine);
    function ballDepth(a, b, cy, rx, ry, rz) {
      const scaled = (v) => [v[0] / rx, (v[1] - cy) / ry, v[2] / rz];
      const u = scaled(a),
        v = scaled(b),
        d = D(v, u);
      const t = clamp(-dot(u, d) / max(0.00001, dot(d, d)));
      return (1 - hypot(...blend(u, v, t))) * min(rx, ry, rz) * s;
    }
    function cylinder(low, high, r) {
      const dy = y[1] - x[1];
      if (abs(dy) < 1e-6 && (x[1] < low || x[1] > high)) return -Infinity;
      let lo = 0,
        hi = 1;
      if (abs(dy) >= 1e-6) {
        const a = (low - x[1]) / dy,
          b = (high - x[1]) / dy;
        lo = max(0, min(a, b));
        hi = min(1, max(a, b));
        if (hi < lo) return -Infinity;
      }
      const dx = y[0] - x[0],
        dz = y[2] - x[2];
      const t = clamp(-(x[0] * dx + x[2] * dz) / max(1e-6, dx * dx + dz * dz), lo, hi);
      return (r - hypot(x[0] + t * dx, x[2] + t * dz)) * s;
    }
    const rr = boss ? 13.4 : 14.32;
    const skull = ballDepth(local(shaft.start, head), local(shaft.end, head), 0, rr, 0.985 * rr, rr);
    const torso = max(
      ballDepth(x, y, 10, boss ? 8.43 : 5.22, 10.5, 4.52),
      cylinder(-1, 19, (boss ? 3.66 : 2.83) * 1.29),
      cylinder(-1, 3, boss ? 7.21 : 5.5),
    );
    return { part: skull > torso ? 'head' : 'torso', depth: max(skull, torso) };
  }

  function observe(out, stages, includeBind = false) {
    const g = G,
      f = g.boss,
      bind = includeBind && f?.bind;
    // A held shaft is a precondition for a break and has no boss shot yet.
    const r = bind
      ? { kind: bind.partner ? 'wind' : 'capture', since: g.time - (bind.partner ? bind.wind : bind.t) }
      : f?.rite;
    if (!bind && !['break', 'chain', 'finish', 'fall'].includes(r?.kind)) return;
    out.frames++;
    const bodies = [pose(f, true), ...g.team.map(({ p }) => pose(p))];
    for (const actor of bodies) {
      if (!actor.rod) continue;
      for (const body of bodies) {
        const q = depth(actor.rod, body);
        if (!Number.isFinite(q.depth))
          throw Error('invalid pose ' + JSON.stringify([actor.pid, body.pid, actor.rod]));
        const who =
          actor === body
            ? actor.pid
              ? 'self'
              : 'bossSelf'
            : !actor.pid
              ? 'bossToPlayer'
              : !body.pid
                ? 'playerToBoss'
                : 'ally';
        const key = who + '/' + q.part + (stages ? '/' + r.kind : '');
        const d = (out.samples[key] ??= { tested: 0, pierced: 0, grazes: 0, worst: -Infinity });
        d.tested++;
        // Permit a light compression at a real strike, never through the
        // full head or chest. A blade passing through its owner, a partner
        // or a fallen boss receives no contact allowance.
        const hit =
          who === 'playerToBoss' &&
          ['chain', 'finish'].includes(r.kind) &&
          r.points.find((h) => h.pid === actor.pid && g.time - h.t <= 0.1);
        if (q.depth > 0.01 && hit && q.depth <= 2) {
          d.grazes++;
          continue;
        }
        if (q.depth > 0.01 && globalThis.traceShaft)
          traceShaft(
            key,
            q.depth,
            g.time - r.since,
            actor.tech?.kind,
            actor.tech?.weight,
            actor.pid,
            g.team[actor.pid - 1]?.p.airAction?.t,
          );
        if (q.depth > 0.01) d.pierced++;
        if (q.depth > d.worst)
          Object.assign(d, {
            worst: q.depth,
            kind: r.kind,
            t: g.time - r.since,
            pid: actor.pid,
            target: body.pid,
            weapon: actor.rod.id,
            weight: actor.tech?.weight,
            role: actor.pid ? g.team[actor.pid - 1].p.tech?.relayStep : 0,
          });
      }
    }
  }
  function setup(radius) {
    const g = G,
      f = g.boss;
    const forward = f.rite?.dir ?? f.heading ?? angle(f, g.p);
    for (const { id, p, buddy } of g.team) {
      const yaw = forward + (id - (g.team.length + 1) / 2) * 0.73;
      Object.assign(p, at(f, yaw, radius), { inv: 90, fire: 90 });
      p.heading = p.aim = angle(p, f);
      buddy.fire = 90;
    }
    for (const o of g.props) if (dist(o, f) < radius + 100) o.broken = true;
    g.hazards = [];
    g.shots = [];
    g.bursts = [];
  }
  function damage(hp) {
    const f = G.boss;
    if (f.ward > 0) throw Error('early damage');
    hurtEnemy(f, max(0, f.hp - hp * f.maxhp));
  }
  return {
    observe,
    setup,
    damage,
    get: () => G,
    reset() {
      impacts = [];
      Math.random = randomSeed(8219);
    },
    hits: () => impacts,
  };
}

if (require.main !== module) {
  module.exports = (ctx) => {
    const meter = vm.runInContext('(' + instrument.toString() + ')()', ctx);
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../src/rigs.js'), 'utf8'), ctx);
    return meter;
  };
  return;
}

function options(name, list) {
  const arg = process.argv.find((s) => s.startsWith('--' + name + '='));
  return arg ? list.filter((i) => i === Number(arg.split('=')[1])) : list;
}
const stun = process.argv.includes('--stun');
const verbose = process.argv.includes('--verbose');
const stages = process.argv.includes('--stages');
const { api, ctx } = engine();
const meter = vm.runInContext('(' + instrument.toString() + ')()', ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../src/rigs.js'), 'utf8'), ctx);
function test(realm, n, shift) {
  meter.reset();
  const weapons = Array.from({ length: n }, (_, i) => (i + shift) % 4);
  for (const weapon of weapons) api.join({ trial: true, realm, weapon });
  const g = meter.get();
  const out = { realm, weapons: weapons.join(''), frames: 0, samples: {}, errors: [] };
  let previous;
  function step() {
    api.step(1 / 60);
    if (previous !== g.time) meter.observe(out, stages);
    previous = g.time;
  }
  function wait(predicate, label) {
    for (let i = 0; i < 900; i++) {
      if (predicate()) return;
      step();
    }
    throw Error(
      'timeout ' + label + ' ' + JSON.stringify([realm, n, shift, g.time, g.boss?.hp, g.bossShot?.kind]),
    );
  }
  meter.setup(310);
  wait(() => !g.bossShot, 'enter');
  if (!stun) {
    meter.damage(0.47);
    wait(() => !g.bossShot, 'morph');
  }
  meter.setup(130);
  meter.damage(stun ? 0.67 : 0.22);
  wait(() => g.bossShot?.kind === 'break', 'break');
  for (const s of g.team) api.input(s.id, { key: 'relay', fp: true, lock: g.boss.uid });
  wait(() => g.bossShot?.kind !== 'break', 'form');
  wait(() => !g.bossShot || g.won, 'resolve');
  out.hits = meter.hits();
  for (const hit of out.hits) {
    if (!(hit.bodyGap <= 0.001 && hit.contactGap <= 0.001)) out.errors.push(['gap', hit]);
  }
  for (let i = 0; i < (n === 2 ? 4 : n); i++) {
    if (!out.hits.some((q) => q.kind === 'chain' && q.turn === i && q.pid === 1 + (i % n)))
      out.errors.push(['miss', i, 1 + (i % n)]);
  }
  for (const s of g.team)
    if (!out.hits.some((q) => q.kind === 'finish' && q.pid === s.id)) out.errors.push(['finish', s.id]);
  if (!stun && g.boss?.hp > 0) out.errors.push(['boss alive', g.boss.hp]);
  if (stun && !(g.boss?.hp > 0)) out.errors.push(['premature kill']);
  for (let id = n; id; id--) api.leave(id);
  return out;
}

const summary = {},
  failures = [];
let tests = 0,
  frames = 0,
  hits = 0;
function describe(key, row) {
  const { label, kind, t, pid, target, weapon, role, weight, worst, pierced } = row;
  return [
    key,
    label,
    kind + '+' + t.toFixed(3),
    'P' + pid + '→P' + target,
    'weapon=' + weapon,
    'role=' + (role || 0),
    'weight=' + (weight || 0).toFixed(3),
    'depth=' + worst.toFixed(3),
    'samples=' + pierced,
  ].join(' ');
}
for (const realm of options('realm', [0, 1, 2, 3]))
  for (const n of options('players', [2, 3, 4]))
    for (const shift of options('shift', [0, 1, 2, 3])) {
      const out = test(realm, n, shift);
      tests++;
      frames += out.frames;
      hits += out.hits.length;
      const label = 'R' + realm + ' ' + out.weapons;
      if (out.errors.length) failures.push([label, out.errors]);
      if (verbose) console.log(label, out.hits.length, 'hits', JSON.stringify(out.errors));
      for (const [key, row] of Object.entries(out.samples)) {
        if (verbose && row.pierced) console.log(' ', describe(key, { ...row, label }));
        const total = (summary[key] ??= { tested: 0, pierced: 0, grazes: 0, worst: -Infinity });
        const { tested, pierced, grazes, ...record } = row;
        total.tested += tested;
        total.pierced += pierced;
        total.grazes += grazes;
        if (row.worst > total.worst) Object.assign(total, record, { label });
      }
    }
if (!tests) throw Error('no matching cases');
const sum = (key) => Object.values(summary).reduce((n, s) => n + s[key], 0);
console.log({
  tests,
  frames,
  hits,
  failures: failures.length,
  pairs: sum('tested'),
  grazes: sum('grazes'),
  piercings: sum('pierced'),
});
for (const [key, row] of Object.entries(summary)) {
  if (row.pierced) console.log(describe(key, row));
}
if (failures.length) console.error(JSON.stringify(failures));
if (failures.length || Object.values(summary).some((s) => s.pierced)) process.exitCode = 1;
