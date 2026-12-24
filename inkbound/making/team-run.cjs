const { engine } = require('../lan.cjs');
const { runInContext } = require('node:vm');
const assert = require('node:assert/strict');
for (let realm = 0; realm < 4; realm++) {
  const { api, ctx } = engine();
  runInContext('Math.random=randomSeed(' + (1107 + realm) + ')', ctx);
  for (let n = 0; n < 4; n++) api.join({ pet: n % 3, weapon: n, realm });
  let game = runInContext('G', ctx),
    round = 0,
    summary;
  for (let frame = 0; frame < 60 * 180; frame++) {
    if (frame % 5 === 0) {
      for (const { p, id, buddy } of game.team) {
        if (p.hp <= 0) continue;
        const goal = game.team.find((s) => s.p.hp <= 0)?.p || game.boss || game.seals.find((s) => !s.done);
        if (!goal) continue;
        const r = Math.hypot(goal.x - p.x, goal.y - p.y);
        let dir = Math.atan2(goal.y - p.y, goal.x - p.x);
        if (goal === game.boss && r < 240) dir += 1.49;
        const v = r < 68 && goal !== game.boss ? 0 : 1;
        const key = p.charge >= 100 ? 'ult' : !buddy.rollCD ? 'stunt' : !p.smash ? 'strike' : '';
        api.input(id, {
          x: v * Math.cos(dir),
          y: v * Math.sin(dir),
          key,
          fp: true,
          yaw: dir + Math.PI / 2,
          lock: goal.uid,
        });
      }
    }
    api.step(1 / 60);
    if (frame % 17 === 0) JSON.parse(api.snapshot());
    if (game.won && !round) {
      round = game.round;
      summary = {
        realm,
        seconds: Math.floor(game.time),
        seals: game.captured,
        kills: game.kills,
        broken: game.broken,
        party: game.team.map((s) => s.p.hp),
      };
    }
    if (game.round > 1 || api.done()) break;
  }
  console.log(summary || { realm, failed: true, kills: game.kills, seals: game.captured, time: game.time });
  assert.equal(game.round, 2);
  assert.equal(summary.seals, 3);
  assert.equal(game.team.length, 4);
  assert.equal(game.realm, (realm + 1) % 4);
}
