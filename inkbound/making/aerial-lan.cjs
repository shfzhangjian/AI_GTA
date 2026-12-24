// Run "node build.mjs" first. Three independent browser contexts send real key
// presses over the room's WebSocket. Only the encounter setup uses host access.
'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const { createLAN } = require('../lan.cjs');

function isolatedRoom() {
  // Keep the test seam local and synchronous. Production LAN rooms never
  // expose a test endpoint, a simulation handle, or arbitrary state updates.
  const create = vm.createContext;
  let ctx;
  try {
    vm.createContext = (...args) => (ctx = create(...args));
    const room = createLAN(true);
    vm.runInContext('Math.random = randomSeed(12034)', ctx);
    return { room, run: (code) => vm.runInContext(code, ctx) };
  } finally {
    vm.createContext = create;
  }
}

function encounter() {
  const g = G;
  g.spawn = 99;
  g.foes = [];
  g.shots = [];
  g.hazards = [];
  for (const o of g.props) if (Math.hypot(o.x, o.y + 85) < 245) o.broken = true;
  const f = spawn('walker', { x: 0, y: -85 });
  Object.assign(f, { cold: 99, hp: 1200, maxhp: 1200, heading: Math.PI / 2, age: 1 });
  const marks = [
    [0, 0],
    [-115, -55],
    [115, -55],
  ];
  for (const s of g.team) {
    const [x, y] = marks[s.id - 1];
    const heading = Math.atan2(f.y - y, f.x - x);
    Object.assign(s.p, { x, y, heading, aim: heading, fire: 99, pendingCut: null, tech: null, swing: 0 });
    if (s.id === 3) s.p.charge = 100;
    s.buddy.fire = 99;
  }
  return f.uid;
}

// Used for both the live host and the packets as received by each browser.
function observe(log, g) {
  const r = g.relay;
  if (!r) return;
  const f = g.foes.find((f) => f.uid === r.uid);
  const party = g.party || g.team;
  const owner = [null, r.by, r.assist, r.assist, r.finisher][r.hits];
  const tech = party.find((s) => s.id === owner)?.p.tech;
  const q = tech?.contact;
  log.push({
    stage: r.stage,
    time: +g.time.toFixed(3),
    uid: r.uid,
    hits: r.hits,
    roles: [r.by, r.assist, r.finisher],
    z: f?.juggle?.z ?? 0,
    contact: q && {
      step: tech.relayStep,
      range: Math.hypot(q.x - f.x, q.y - f.y),
      height: q.z - (f.juggle?.z ?? 0),
    },
    alt: party.map((s) => s.p.form.z),
    slow: g.slow > 0,
    hp: f?.hp,
    craters: g.craters?.length || 0,
    ground: g.craters?.length ? Math.hypot(g.craters[0].x - r.x, g.craters[0].y - r.y) : null,
  });
}

function check(log, name, uid) {
  const stages = log.filter((s, i) => !i || s.stage !== log[i - 1].stage);
  assert.deepEqual(
    stages.map((s) => s.stage),
    ['rise', 'air', 'smash', 'fall', 'land'],
    name,
  );
  assert.ok(
    log.every((s) => s.uid === uid && Number.isFinite(s.hits)),
    name + ' incomplete relay',
  );
  assert.ok(
    log.some((s) => s.slow),
    name + ' no shared slow motion',
  );
  const peak = (fn) => Math.round(Math.max(...log.map(fn)));
  const z = [peak((s) => s.z), peak((s) => s.alt[1]), peak((s) => s.alt[2])];
  assert.ok(
    z.every((v) => v > 65),
    name + ' incomplete leaps ' + z,
  );
  const land = stages.at(-1);
  assert.deepEqual(land.roles, [1, 2, 3], name + ' role mismatch');
  const strikes = log.filter((s, i) => !i || s.hits !== log[i - 1].hits);
  assert.deepEqual(
    strikes.map((s) => [s.stage, s.hits, s.contact?.step]),
    [
      ['rise', 1, 1],
      ['air', 2, 2],
      ['air', 3, 3],
      ['fall', 4, 4],
    ],
    name + ' wrong contact order',
  );
  for (const { contact: q } of strikes)
    assert.ok(
      q.range < 46 && q.height >= 0 && q.height < 68,
      name + ' contact outside victim ' + JSON.stringify(q),
    );
  assert.ok(land.hp < stages[0].hp, name + ' no follow-up damage');
  assert.ok(
    log.every((s) => (s.stage === 'land' ? s.z === 0 && s.craters === 1 && s.ground < 2 : s.craters === 0)),
    name + ' crater mistimed or off target',
  );
  console.log(
    name,
    'peak heights',
    z,
    'hits',
    land.hits,
    'impact time',
    land.time,
    'ground error',
    land.ground,
  );
  return stages.map(({ stage, time, hits, roles }) => [stage, time, hits, roles]);
}

(async () => {
  const { room, run } = isolatedRoom();
  const browser = await chromium.launch({ channel: 'chrome' });
  const logs = [[], [], [], []],
    errors = [],
    pages = [];
  const wait = (page, condition, arg) => page.waitForFunction(condition, arg, { polling: 16, timeout: 9000 });
  let interval;
  try {
    await new Promise((done) => room.server.listen(0, '127.0.0.1', done));
    for (const seat of [1, 2, 3]) {
      const page = await browser.newPage({ viewport: { width: 854, height: 480 } });
      pages.push(page);
      page.on('pageerror', (e) => errors.push('P' + seat + ' ' + e.message));
      page.on('websocket', (ws) =>
        ws.on('framereceived', ({ payload }) => observe(logs[seat], JSON.parse(payload))),
      );
      await page.addInitScript((weapon) => {
        localStorage.setItem('inkboard-v1', JSON.stringify({ mute: true, view: true, weapon }));
        window.aerialStages = [];
        function report() {
          if (typeof G !== 'undefined' && G?.relay && aerialStages.at(-1) !== G.relay.stage)
            aerialStages.push(G.relay.stage);
          requestAnimationFrame(report);
        }
        requestAnimationFrame(report);
      }, seat - 1);
      await page.goto(room.urls()[0]);
      await page.click('[data-act=join]');
      await wait(page, (id) => Net.active && Net.id === id, seat);
    }
    const uid = run('(' + encounter.toString() + ')()');
    const game = run('G');
    interval = setInterval(() => observe(logs[0], game), 8);
    await Promise.all(
      pages.map(async (page) => {
        await wait(page, (uid) => G.party?.length === 3 && G.foes[0]?.uid === uid, uid);
        await page.evaluate(() => {
          G.lock = G.foes[0];
          G.yaw = angle(G.p, G.lock) + Math.PI / 2;
        });
      }),
    );
    const [first, second, third] = pages;
    await first.keyboard.press('u');
    await wait(second, () => G.relay?.stage === 'rise' && G.time - G.relay.since >= 0.1);
    await second.keyboard.press('u');
    await wait(third, () => G.relay?.stage === 'air' && G.time - G.relay.since >= 0.18);
    await third.keyboard.press('u');
    await Promise.all(
      pages.map((p) =>
        wait(
          p,
          () =>
            G.craters?.length === 1 &&
            !G.relay &&
            !G.foes.some((f) => f.juggle) &&
            G.party.every((s) => !s.p.airAction && !s.p.form.z),
        ),
      ),
    );
    assert.deepEqual(errors, []);
    assert.ok(
      !game.relay &&
        !game.foes.some((f) => f.juggle) &&
        game.team.every((s) => !s.p.airAction && !s.p.form.z),
    );
    check(logs[0], 'host', uid);
    let firstTimeline;
    for (const [i, page] of pages.entries()) {
      const name = 'P' + (i + 1);
      const timeline = check(logs[i + 1], name, uid);
      firstTimeline ||= timeline;
      assert.deepEqual(timeline, firstTimeline, name + ' missed a transition packet');
      const seen = await page.evaluate(() => aerialStages);
      assert.deepEqual(seen, ['rise', 'air', 'smash', 'fall', 'land'], name + ' rendered timeline');
    }
    console.log('Three clients observed the same launch, air hits, smash, impact and recovery.');
    // After the shared shot, the caster gets the close-up. All clients should
    // still see the cast pose, including those free to aim their own cameras.
    await third.keyboard.press('e');
    await Promise.all(
      pages.map((page, i) =>
        wait(
          page,
          (caster) => {
            const a = G.showcase;
            if (a?.kind !== 'ultimate' || a.pid !== 3 || G.time - a.since < 0.15) return false;
            if (!G.party[2].p.salute) return false;
            return caster ? G.take?.reveal === a.since && G.take.weight > 0.55 : G.take?.reveal !== a.since;
          },
          i === 2,
        ),
      ),
    );
    await Promise.all(pages.map((page) => wait(page, () => !G.showcase && !G.take)));
    assert.deepEqual(errors, []);
    console.log(
      'Ultimate pose replicated to all clients. Only P3 received the close-up. All cameras recovered.',
    );
  } catch (e) {
    console.error('Browser errors', errors);
    console.error(
      'Observed transitions',
      logs.map((log) => log.filter((s, i) => !i || s.stage !== log[i - 1].stage)),
    );
    throw e;
  } finally {
    clearInterval(interval);
    await browser.close();
    room.stop();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
