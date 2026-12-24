const { engine } = require('../lan.cjs'),
  { runInContext } = require('node:vm'),
  assert = require('node:assert/strict');
function begin(weapons) {
  const { api, ctx } = engine(),
    run = (src) => runInContext(src, ctx);
  run('Math.random=randomSeed(1128)');
  for (const weapon of weapons) api.join({ weapon, trial: false });
  run('G.spawn=100;G.foes=[];G.props=[];G.seals.forEach(s=>s.hold=0);');
  const g = run('G'),
    p = g.team[0].p;
  const cmd = (seat, key) => api.input(seat, { key, fp: true, yaw: 0 });
  const step = () => {
    api.step(1 / 60);
    return JSON.parse(api.snapshot());
  };
  return { api, run, step, cmd, g, p };
}
for (const [input, kind] of [
  [0.17, 'flying'],
  [0.39, 'drop'],
  [0.57, 'low'],
  [0.8, 'low'],
  [9, ''],
]) {
  const { cmd, g, p, step } = begin([1]);
  cmd(1, 'flip');
  let sent = false,
    observed = '',
    peak = 0,
    rot = 0;
  for (let i = 0; i < 110; i++) {
    if (!sent && p.acro?.t > input) {
      cmd(1, 'strike');
      sent = true;
    }
    step();
    peak = Math.max(peak, p.form.z);
    rot = Math.min(rot, p.form.turn);
    if (p.tech) observed = p.tech.kind;
    assert.ok(Number.isFinite(p.x + p.y + p.form.z) && p.form.z >= 0);
  }
  assert.equal(observed, kind);
  assert.ok(peak > 78 && rot < -6.27 && !p.acro && p.form.z === 0);
  if (!sent) assert.ok(p.y > 96);
}
let tests = 0,
  drift = 0;
for (let arm = 0; arm < 4; arm++)
  for (let side = 0; side < 2; side++)
    for (let h = 0; h < 8; h++) {
      const { g, step, cmd, run } = begin([arm, arm]);
      const p = g.team[side].p,
        b = g.team[1 - side].p;
      b.x = b.y = 0;
      p.x = 83 * Math.cos((h * Math.PI) / 4);
      p.y = 83 * Math.sin((h * Math.PI) / 4);
      cmd(p.pid, 'jump');
      cmd(b.pid, 'block');
      let reach = 0,
        frames = 0,
        slow = false,
        move;
      for (let j = 0; j < 95; j++) {
        if (j === 7) {
          cmd(b.pid, 'release');
          cmd(b.pid, 'weapon');
          if (side) cmd(p.pid, 'strike');
        }
        const packet = step();
        if (j === 0) assert.equal(p.acro?.kind, 'vault');
        if (j === 15) assert.equal(b.weapon, arm);
        if (p.tech) move = p.tech.kind;
        if (p.acro) {
          reach = Math.max(reach, p.form.z);
          slow ||= packet.slow > 0.12;
          if (p.acro.t >= 0.26 && p.acro.t < 0.4) {
            frames++;
            assert.equal(b.acro?.t, p.acro.t);
            assert.equal(b.acro.pole, arm === 1 || arm === 2);
            // Reconstruct the boot sole and the actual bent support arm in world units.
            const gap = run(
              '(' +
                function () {
                  const p = G.team.find((s) => s.p.acro.kind === 'vault').p,
                    b = G.team.find((s) => s.p.acro.kind === 'base').p;
                  const { pt, frame, I, bend, A, blend } = Ink3;
                  const m = Acro.pose(b),
                    root = Acro.pose(p);
                  const base = frame(I, [b.x, 0, b.y], PI / 2 - b.heading, 0, 0, 1.08);
                  const spine = frame(I, m.hip, m.twist, m.lean, m.bank);
                  const shoulder = pt(spine, [3.31, 15, 0]);
                  const [elbow, wrist] = bend(
                    shoulder,
                    A(shoulder, m.guard),
                    b.acro.pole ? [0.54, -0.8, -1] : [1, 0.06, -0.13],
                    12.35,
                    11.62,
                  );
                  const joint = b.acro.pole
                    ? A(blend(Technique.weapon(m).wrist, wrist, 0.5), [0, b.weapon === 2 ? 1.93 : 2.55, 0])
                    : A(blend(shoulder, elbow, 0.74), [0, 2.9, 0]);
                  const [knee, toe] = bend(
                    A(root.hip, [2.72, 0, -2 * root.twist]),
                    root.feet[1],
                    [0.35, 0.16, 1],
                    15.9,
                    15.36,
                  );
                  const sole = pt(
                    frame(I, [p.x, p.form.z, p.y], PI / 2 - p.heading, 0, 0, 1.08),
                    A(toe, [0.36, -2.73, 1.48]),
                  );
                  return hypot(...Ink3.D(sole, pt(base, joint)));
                }.toString() +
                ')()',
            );
            drift = Math.max(drift, gap);
            assert.ok(gap < 0.05, 'contact drift ' + gap);
          }
        }
      }
      assert.ok(slow && frames > 10 && reach > 103, 'incomplete vault');
      assert.equal(move, side ? 'drop' : 'flying');
      assert.ok(!p.acro && !b.acro && p.form.z === 0 && !b.block.held && b.weapon === (arm + 1) % 4);
      tests++;
    }
for (const id of [1, 2]) {
  const { api, g, step, cmd } = begin([0, 2]);
  cmd(2, 'block');
  cmd(1, 'jump');
  for (let i = 0; i < 110; i++) {
    if (i === 13) api.leave(id);
    step();
  }
  assert.ok(!g.p.acro && g.p.form.z === 0);
}
{
  const { p, cmd, g, step } = begin([0, 0, 1, 1]);
  cmd(1, 'jump');
  cmd(3, 'jump');
  cmd(2, 'block');
  step();
  assert.equal(g.team.filter((s) => s.p.acro?.kind === 'vault').length, 1);
  assert.equal(g.team.filter((s) => s.p.acro?.kind === 'base').length, 1);
}
console.log(
  '5 flip windows, 2 midair disconnects, contested helper and',
  tests,
  'paired launches passed. Max boot contact error',
  drift.toFixed(5),
);
