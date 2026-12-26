'use strict';
const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm'),
  assert = require('node:assert/strict');
const { engine } = require('../lan.cjs');
const { ctx } = engine();
Object.assign(ctx, { chosen: 0, structuredClone, assert });
vm.runInContext(fs.readFileSync(path.join(__dirname, '../src/rigs.js'), 'utf8'), ctx);
function test() {
  const { pt, frame, I, D } = Ink3;
  const length = (a, b) => hypot(...D(a, b));
  let total = 0;
  const strict = !VERBOSE;
  Ink3.fade = 0;
  let shaft;
  Arms.rig = (base, id, t, ext) => {
    shaft = [pt(base, [0, -Arms.butt[id], 0]), pt(base, [0, Arms.reach(id, ext), 0])];
    return shaft[1];
  };
  Math.random = randomSeed(52);
  for (const left of [1, 2, 3])
    for (const [kind, size, right] of [
      ['walker', 17, 1],
      ['walker', 17, 2],
      ['walker', 17, 3],
      ['runner', 14, 3],
      ['guard', 32, 1],
      ['brute', 26, 1],
    ]) {
      Paired.practice(left);
      const g = G,
        p = g.p,
        f = g.training.foe;
      f.arm = right;
      f.kind = kind;
      f.r = size;
      let r = g.exchangePair;
      if (left !== right || kind !== 'walker') {
        Paired.stop(g);
        p.pairReady = 0;
        Object.assign(
          f,
          at(
            p,
            -PI / 2,
            size > 20 ? 104 : [0, 88, 104, 72][left === 3 || right === 3 ? 3 : min(left, right)],
          ),
        );
        assert(Paired.begin(g, p, true));
        r = g.exchangePair;
      }
      const prev = new Map(),
        feet = new Map();
      let self = 100,
        foe = 100,
        cross = 100,
        floorGap = 100,
        renderError = 0,
        step = 0,
        slip = 0,
        tag = '',
        jump = '';
      for (let i = 0; i < 1200 && g.exchangePair; i++) {
        simulate(1 / 180);
        if (!g.exchangePair) break;
        const lines = [];
        for (const o of [p, f]) {
          const hero = o === p;
          const m = hero ? Duel.guardPose(p) : Duel.motion(f),
            id = m.weapon;
          const line = PairRig.rod(o, m);
          const before = prev.get(o);
          const phase = left + '/' + right + '-' + (hero ? 'h' : 'e') + r.beat + '@' + r.u.toFixed(3);
          if (before) {
            const v = max(length(before.a, line.a), length(before.tip, line.tip));
            if (v > step) {
              step = v;
              jump = phase;
            }
          }
          prev.set(o, line);
          lines.push(line);
          const base = frame(I, [o.x, 0, o.y], PI / 2 - o.heading, 0, 0, PairRig.size(o));
          shaft = null;
          Rigs.fighter(base, {
            kind: hero ? 'hero' : o.kind,
            arm: id,
            form: hero ? p.form : undefined,
            tech: m,
            ext: hero ? Arms.deploy(p) : m.ext,
            entity: o,
            phase: o.phase,
            walk: o.walk,
            t: g.time,
          });
          assert(shaft);
          renderError = max(renderError, length(line.a, shaft[0]), length(line.tip, shaft[1]));
          floorGap = min(floorGap, line.tip[1], line.a[1]);
          const own = PairRig.bodies(o, m),
            opp = PairRig.bodies(hero ? f : p, hero ? f.paired : p.paired).concat(
              PairRig.arms(hero ? f : p, hero ? f.paired : p.paired),
            );
          self = min(self, PairRig.gap(line, own).margin);
          const clearance = PairRig.gap(line, opp).margin;
          if (clearance < foe) {
            foe = clearance;
            tag = phase;
          }
          let anchor = feet.get(o);
          let feetNow = [own[2][0], own[4][0]];
          if (anchor && r.u > 0) slip = max(slip, min(...feetNow.map((q, i) => length(q, anchor[i]))));
          feet.set(o, feetNow);
          total++;
        }
        const [x, y] = lines;
        cross = min(cross, Clash.nearest(x.a, x.tip, y.a, y.tip).gap - x.r - y.r);
      }
      const result = r.marks.map((x) => x.kind).join('/');
      const metrics = [self, foe, cross, floorGap, renderError, step, slip].map((x) => +x.toFixed(3));
      console.log(left, right, kind, result, metrics.join(' '), tag, jump);
      if (strict) {
        assert.equal(result, 'block/block/evade/block/counter');
        assert(f.hp < f.maxhp && p.hp === p.maxhp);
        assert(
          self >= 0 &&
            cross >= 0 &&
            foe >= 0 &&
            floorGap > 2.85 &&
            renderError < 0.001 &&
            step < 14 &&
            slip < 0.24,
        );
      }
    }
  console.log(total, 'rendered transforms checked');
}
ctx.VERBOSE = process.argv.includes('--verbose');
vm.runInContext('(' + test.toString() + ')()', ctx);
