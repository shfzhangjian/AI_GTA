// Build the game first. Three independent Chrome clients join the loopback
// arena. All player actions use the same controls and packets as a real match.
'use strict';
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const { createLAN } = require('../lan.cjs');

function startRoom() {
  // Expose the authoritative simulation only inside this test process.
  const create = vm.createContext;
  let ctx;
  try {
    vm.createContext = (...args) => (ctx = create(...args));
    const room = createLAN(true);
    vm.runInContext('Math.random = randomSeed(5276)', ctx);
    return { room, run: (src) => vm.runInContext(src, ctx) };
  } finally {
    vm.createContext = create;
  }
}

// Keep a predictable approach while allowing the encounter clock to run.
function formation(radius) {
  const g = G,
    f = g.boss;
  const dir = f.rite?.dir ?? f.heading ?? angle(f, g.p);
  for (const s of g.team) {
    Object.assign(s.p, at(f, dir + (s.id - 2) * 0.75, radius), {
      inv: 90,
      fire: 90,
      tech: null,
      swing: 0,
      pendingCut: null,
      pendingSmash: null,
    });
    s.p.heading = s.p.aim = angle(s.p, f);
    s.buddy.fire = 90;
    s.buddy.cast = null;
  }
  g.shots = [];
  g.hazards = [];
  g.bursts = [];
  for (const o of g.props) if (dist(o, f) < radius + 80) o.broken = true;
}

// Accelerate only the damage thresholds. Animation timing, joining the
// opening, individual hits, the final kill and round reset all run normally.
function damageTo(fraction) {
  const f = G.boss;
  if (f.ward > 0) throw Error('damage while invulnerable');
  hurtEnemy(f, Math.max(0, f.hp - fraction * f.maxhp));
}

// Shared between the authoritative state and every raw WebSocket payload.
function observe(log, g) {
  if (!g || !g.bossShot) return;
  const b = g.bossShot;
  const f = g.foes.find((f) => f.uid === b.uid),
    party = g.team || g.party;
  const state = {
    round: g.round,
    kind: b.kind,
    since: +b.since.toFixed(3),
    uid: b.uid,
    pid: b.pid,
    at: +g.time.toFixed(3),
    members: Array.from(b.members || []),
    contacts: Array.from(f?.rite?.points || [], (q) => ({
      id: q.pid,
      hit: [q.x - f.x, q.y - f.y, q.z],
      stamp: [q.pid, ...[q.t, q.x, q.y, q.z].map((v) => Math.round(v * 1000))],
    })),
    rite: f?.rite?.kind,
    hp: f?.hp,
    slow: g.slow > 0,
    crater: g.craters?.at(-1)?.seed,
    debris: g.debris?.length,
    enraged: f?.enraged,
    poses: Array.from(party, ({ id, p }) => ({
      id,
      z: p.form.z,
      bossGap: f && Math.hypot(p.x - f.x, p.y - f.y) - (13.8 + (f.r / 18) * 0.82 * 15.4),
      allyGap: Math.min(
        ...party
          .filter((s) => s.id !== id && Math.abs(s.p.form.z - p.form.z) <= 30)
          .map(({ p: other }) => Math.hypot(p.x - other.x, p.y - other.y) - 32),
      ),
    })),
  };
  log.push(state);
}

const rounds = (log, n) => log.filter((e) => e.round === n);
const first = (log) => log.filter((e, i) => !i || log[i - 1].since !== e.since || log[i - 1].kind !== e.kind);
const timeline = (log) => first(log).map((e) => [e.kind, e.since, e.pid ?? 0]);
function checkSpacing(log, label) {
  // Apply Clash.separate and Team.space's grounded separation radii with
  // a small tolerance for the wire format's three decimal places.
  for (const s of log) {
    if (!['chain', 'finish'].includes(s.kind)) continue;
    for (const p of s.poses) {
      assert.ok(p.z > 45 || p.bossGap >= -0.005, label + ' boss overlap: ' + JSON.stringify(s));
      assert.ok(p.allyGap >= -0.005, label + ' ally overlap: ' + JSON.stringify(s));
    }
  }
}
function check(log, label) {
  checkSpacing(log, label);
  const stages = first(log);
  const shots = stages.map((s) => s.kind);
  const chain = stages.filter((s) => s.kind === 'chain');
  const order = ['enter', 'cast', 'morph', 'break', 'chain', 'finish', 'fall'];
  let from = -1;
  for (const kind of order) {
    from = shots.indexOf(kind, from + 1);
    assert.ok(from >= 0, label + ' missing or unordered ' + kind + ' in ' + shots.join(','));
  }
  assert.ok(
    stages.every((s) => s.uid === stages[0].uid),
    label + ' changed target',
  );
  assert.ok(
    log.every((s) => s.kind === 'fall' || s.rite === s.kind),
    label + ' inconsistent boss pose',
  );
  assert.ok(
    log.some((s) => s.kind === 'morph' && s.enraged),
    label + ' missing second phase',
  );
  assert.deepEqual([...new Set(chain.map((s) => s.pid))].sort(), [1, 2, 3], label + ' missing attackers');
  const finish = log.filter((s) => s.kind === 'finish');
  assert.deepEqual(finish[0].members.slice().sort(), [1, 2, 3], label + ' missing finisher');
  assert.ok(
    finish.some((s) => s.slow),
    label + ' missing slow motion',
  );
  const peaks = [1, 2, 3].map((id) =>
    Math.round(Math.max(...finish.map((s) => s.poses.find((p) => p.id === id).z))),
  );
  assert.ok(
    peaks.every((z) => z > 10),
    label + ' missing jumps ' + peaks,
  );
  const touch = log
    .filter((s) => s.kind === 'chain')
    .flatMap((s) => s.contacts.filter((p) => p.id === s.pid));
  assert.deepEqual([...new Set(touch.map((p) => p.id))].sort(), [1, 2, 3], label + ' visible chain contacts');
  const combined = finish.flatMap((s) => s.contacts);
  assert.deepEqual([...new Set(combined.map((p) => p.id))].sort(), [1, 2, 3], label + ' finishing contacts');
  assert.ok(
    [...touch, ...combined].every(
      (p) =>
        p.hit.every(Number.isFinite) &&
        p.hit[2] >= 0 &&
        p.hit[2] < 180 &&
        Math.hypot(...p.hit.slice(0, 2)) < 130,
    ),
    label + ' invalid contact',
  );
  console.log(
    label,
    'ordered strikes',
    chain.map((s) => s.pid),
    'leaps',
    peaks,
    'fall',
    stages.find((s) => s.kind === 'fall').since,
  );
  const hits = [...new Set([...touch, ...combined].map((p) => p.stamp.join(',')))];
  const crash = log.find((s) => s.kind === 'fall' && s.crater != null && s.debris > 0);
  assert.ok(crash, label + ' missing impact crater or debris');
  return { shots: timeline(log), hits, crater: crash.crater };
}

(async () => {
  const { room, run } = startRoom();
  const browser = await chromium.launch({ channel: 'chrome' });
  const logs = [[], [], [], []],
    errors = [],
    pages = [];
  const wait = (p, fn, arg) => p.waitForFunction(fn, arg, { polling: 20, timeout: 12000 });
  const all = (fn, arg) => Promise.all(pages.map((p) => wait(p, fn, arg)));
  const stage = (kind) => all((k) => G.bossShot?.kind === k, kind);
  const idle = () => all(() => G.boss?.hp > 0 && !G.bossShot && !(G.boss.ward > 0));
  const arrange = (radius) => run('(' + formation.toString() + ')(' + radius + ')');
  const damage = (hp) => run('(' + damageTo.toString() + ')(' + hp + ')');
  let interval;
  try {
    await new Promise((done) => room.server.listen(0, '127.0.0.1', done));
    // Preload all clients so they can enter within one opening shot.
    for (let id = 1; id <= 3; id++) {
      const p = await browser.newPage({ viewport: { width: 896, height: 504 } });
      pages.push(p);
      p.on('pageerror', (e) => errors.push('P' + id + ' ' + e.message));
      p.on('websocket', (ws) =>
        ws.on('framereceived', ({ payload }) => observe(logs[id], JSON.parse(payload))),
      );
      await p.addInitScript((weapon) => {
        localStorage.setItem('inkboard-v1', JSON.stringify({ mute: true, view: true, weapon }));
        window.cuts = [];
        function track() {
          if (typeof G !== 'undefined' && G?.bossShot) {
            const s = G.bossShot,
              last = cuts.at(-1);
            if (!last || last.since !== s.since || last.kind !== s.kind)
              cuts.push({ kind: s.kind, since: s.since, round: G.round, weight: 0 });
            const a = cuts.at(-1);
            if (G.take?.boss === s.kind) a.weight = Math.max(a.weight, G.take.weight);
          }
          requestAnimationFrame(track);
        }
        requestAnimationFrame(track);
      }, id - 1);
      await p.goto(room.urls()[0]);
      await p.click('[data-act=netmode][data-id="1"]');
      await p.click('[data-act=netrealm][data-id="1"]');
    }
    interval = setInterval(() => observe(logs[0], run('G')), 10);
    for (const [i, p] of pages.entries()) {
      await p.click('[data-act=join]');
      await wait(p, (id) => Net.active && Net.id === id, i + 1);
    }
    await all(() => G.trial && G.party?.length === 3 && G.boss?.hp > 0);
    const encounter = async (specimen) => {
      await stage('enter');
      arrange(315);
      if (specimen) await stage('cast');
      await idle();
      damage(0.47);
      await stage('morph');
      await idle();
      arrange(130);
      damage(0.22);
      await stage('break');
      for (const p of pages) await p.keyboard.press('u');
      await stage('chain');
    };
    await encounter(true);
    await stage('finish');
    await stage('fall');
    await all(() => G.won);
    const expected = check(rounds(logs[0], 1), 'Host');
    for (const [i, p] of pages.entries()) {
      const id = 'P' + (i + 1);
      assert.deepEqual(check(rounds(logs[i + 1], 1), id), expected, id + ' shot starts');
      const rendered = await p.evaluate(() => cuts.filter((c) => c.round === 1));
      assert.deepEqual(
        rendered.map((c) => c.kind),
        expected.shots.map((e) => e[0]),
        id + ' rendered sequence',
      );
      for (const c of rendered)
        assert.ok(c.weight > 0.18, id + ' camera did not follow ' + c.kind + ': ' + JSON.stringify(rendered));
    }
    assert.deepEqual(errors, []);
    console.log('All three displays matched the host shot timestamps and', expected.hits.length, 'contacts.');
    await all(
      () => G.round === 2 && !G.won && G.boss?.hp > 0 && G.party.every((s) => !s.p.airAction && !s.p.form.z),
    );
    await encounter(false);
    const leaving = pages.pop();
    await leaving.close();
    await all(() => G.party?.length === 2);
    await all(() => G.round === 2 && G.party.every((s) => !s.p.airAction && !s.p.form.z) && G.won);
    for (const [i, log] of [logs[0], logs[1], logs[2]].entries()) {
      checkSpacing(rounds(log, 2), i ? 'P' + i : 'Host');
      const after = rounds(log, 2).filter((s) => s.kind === 'finish');
      assert.deepEqual(
        [...new Set(after.flatMap((s) => s.contacts.map((p) => p.id)))].sort(),
        [1, 2],
        'disconnect finish points',
      );
    }
    assert.deepEqual(errors, []);
    console.log('Disconnect during chain recovered on both surviving clients.');
    await all(() => G.round === 3 && !G.won && G.boss?.hp > 0);
    await encounter(false);
    await pages.pop().close();
    await all(() => G.party?.length === 1 && !G.bossShot && !G.p.airAction && !G.p.form.z && G.boss?.hp > 0);
    const solo = pages[0];
    const pos = await solo.evaluate(() => [G.p.x, G.p.y]);
    await solo.keyboard.down('w');
    await wait(solo, ([x, y]) => Math.hypot(G.p.x - x, G.p.y - y) > 12, pos);
    await solo.keyboard.up('w');
    assert.ok(!rounds(logs[0], 3).some((s) => ['finish', 'fall'].includes(s.kind)), 'unearned solo kill');
    assert.deepEqual(errors, []);
    console.log('Last partner lost during chain. Solo player regained control with the boss alive.');
  } catch (e) {
    console.error('Client errors:', errors);
    console.error('Host state', run('G && [G.round,G.time,G.boss?.hp,G.boss?.ward,G.bossShot?.kind,G.won]'));
    for (const [i, log] of logs.entries()) console.error('Transitions', i, timeline(log));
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
