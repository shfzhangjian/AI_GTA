// Run node build.mjs, then node making/knot-lan.cjs (Playwright + Chrome).
// Two independent browser contexts, normal invitation lobby, keys and real
// WebSockets. No server hooks, scripted damage, time edits or repositioning.
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const { createLAN } = require('../lan.cjs');

// Start after the game loop so each sample follows Net.draw's interpolation.
function observeView() {
  const report = (window.report = { shots: [], samples: 0, gap: 0 });
  function render() {
    if (typeof G !== 'undefined' && G?.boss && G.party?.length === 2) {
      const f = G.boss,
        b = f.bind,
        r = f.rite;
      const kind = b ? 'bind' : r?.bound ? r.kind : '';
      if (kind && G.take?.boss === kind && G.take.weight > 0.15) {
        const shot = kind === 'chain' ? kind + r.index : kind;
        if (report.shots.at(-1) !== shot) report.shots.push(shot);
      }
      if (b) {
        const s = G.party.find((x) => x.id === b.pid).p.silk;
        const [a, c] = Snared.shaft(f);
        const q = Clash.nearest(s.anchor, s.anchor, a, c);
        report.samples++;
        report.gap = Math.max(report.gap, q.gap);
      }
    }
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
}

function record(frames, payload) {
  const packet = JSON.parse(payload);
  const f = packet.foes?.find((x) => x.kind === 'boss');
  if (!f || packet.party.length !== 2) return;
  const b = f.bind,
    r = f.rite,
    [p, q] = packet.party.map((s) => s.p);
  let stage;
  if (b) stage = b.point ? 'contact' : b.partner ? 'wind' : 'bind';
  else if (r?.bound) stage = r.kind === 'chain' ? 'chain' + r.index : r.kind;
  else if (p.silk?.seek) stage = 'reach';
  if (!stage) return;
  frames.push({
    payload,
    stage,
    uid: f.uid,
    hp: f.hp,
    pid: b?.pid ?? r?.binder,
    partner: b?.partner ?? r?.breaker,
    point: b?.point,
    margin: b?.margin,
    anchor: p.silk?.anchor,
    hits: r?.points,
    flight: r?.flight,
    slow: packet.slow > 0,
    crater: r?.kind === 'fall' && r.sent ? packet.craters.at(-1)?.seed : null,
    debris: packet.debris.length,
    poses: [p, q].map((a) => [a.x, a.y, a.form.z]),
    boss: [f.x, f.y, f.arm, 13.8 + (f.r / 18) * 0.82 * 15.4],
    members: r?.members,
    id: r?.pid,
  });
}

function check(frames, view) {
  const shots = ['bind', 'break', 'chain0', 'chain1', 'chain2', 'chain3', 'finish', 'fall'];
  const sequence = frames.map((f) => f.stage).filter((s, i, all) => s !== all[i - 1]);
  assert.deepEqual(sequence, ['reach', 'bind', 'wind', 'contact', ...shots.slice(1)]);
  assert.deepEqual(view.shots, shots);
  assert(view.samples > 8 && view.gap < 0.001, 'rendered cloak lost shaft: ' + JSON.stringify(view));
  const touch = frames.find((f) => f.stage === 'contact');
  assert(touch.point.every(Number.isFinite) && touch.margin >= -0.1 && touch.margin < 0.81);
  assert(frames.every((f) => f.uid === touch.uid && f.boss[2] === 1));
  for (const f of frames) {
    if (f.stage === 'reach') continue;
    assert.equal(f.pid, 1);
    if (!f.members) assert(f.anchor?.length === 3 && f.anchor.every(Number.isFinite));
    if (f.stage !== 'bind') assert.equal(f.partner, 2);
    if (f.members) {
      assert.deepEqual(f.members, [1, 2]);
      // The host rounds each component to .001 on the wire. Allow .005
      // around Team.space and Clash.separate's grounded collision radii.
      const [a, b] = f.poses;
      if (Math.abs(a[2] - b[2]) <= 30)
        assert(Math.hypot(a[0] - b[0], a[1] - b[1]) >= 31.995, 'teammate overlap');
      const [x, y, , radius] = f.boss;
      for (const [px, py, z] of f.poses)
        if (z <= 45) assert(Math.hypot(x - px, y - py) >= radius - 0.005, 'boss overlap');
    }
  }
  const hits = [];
  for (let i = 0; i < 4; i++) {
    const row = frames.find((f) => f.stage === 'chain' + i && f.hits.length);
    assert(row?.flight && row.id === 1 + (i % 2));
    assert.deepEqual(
      row.hits.map((x) => x.pid),
      [row.id],
    );
    hits.push(...row.hits);
  }
  const finish = frames.find((f) => f.stage === 'finish' && f.hits.length === 2);
  assert(finish);
  assert.deepEqual(finish.hits.map((x) => x.pid).sort(), [1, 2]);
  hits.push(...finish.hits);
  assert(hits.every((q) => [q.x, q.y, q.z].every(Number.isFinite) && q.arm === [1, 3][q.pid - 1]));
  const peaks = [0, 1].map((i) => Math.max(...frames.map((f) => f.poses[i][2])));
  assert(peaks.every((z) => z > 30));
  const crash = frames.find((f) => f.stage === 'fall' && f.crater != null && f.debris > 0);
  assert(crash && crash.hp < touch.hp && frames.some((f) => f.stage === 'finish' && f.slow));
  console.log({
    frames: frames.length,
    margin: touch.margin,
    peaks,
    contacts: hits.map((h) => h.pid),
    crater: crash.crater,
    ...view,
  });
}

(async () => {
  const room = createLAN(true),
    browser = await chromium.launch({ channel: 'chrome' });
  const logs = [[], []],
    inputs = [[], []],
    pages = [],
    errors = [];
  try {
    await new Promise((done) => room.server.listen(0, '127.0.0.1', done));
    for (const i of [0, 1]) {
      const p = await browser.newPage({ viewport: { width: 832, height: 468 } });
      pages.push(p);
      p.setDefaultTimeout(15000);
      p.on('pageerror', (e) => errors.push(e.message));
      p.on('websocket', (ws) => {
        ws.on('framereceived', ({ payload }) => record(logs[i], payload));
        ws.on('framesent', ({ payload }) => {
          const { key } = JSON.parse(payload);
          if (key) inputs[i].push(key);
        });
      });
      await p.addInitScript(
        (weapon) => localStorage.setItem('inkboard-v1', JSON.stringify({ mute: true, view: true, weapon })),
        [1, 3][i],
      );
      await p.goto(room.urls()[0]);
      await p.click('[data-act=netmode][data-id="1"]');
      await p.click('[data-act=netrealm][data-id="2"]');
    }
    for (const [i, p] of pages.entries()) {
      await p.click('[data-act=join]');
      await p.waitForFunction(
        (id) => Net.active && Net.id === id && G.trial && G.realm === 2 && G.lock === G.boss,
        i + 1,
      );
      await p.evaluate(observeView);
    }
    await Promise.all(
      pages.map(async (p) => {
        await p.keyboard.down('w');
        await p.waitForFunction(() => dist(G.p, G.boss) < 100, null, { polling: 16 });
        await p.keyboard.up('w');
      }),
    );
    const [lead, mate] = pages;
    await lead.waitForFunction(() => !G.boss.rite && !G.boss.ward && dist(G.p, G.boss) < 135, null, {
      polling: 12,
    });
    await lead.keyboard.press('i');
    await mate.waitForFunction(() => G.boss.bind?.pid === 1 && G.boss.bind.t > 0.42, null, { polling: 12 });
    await mate.keyboard.press('u');
    await Promise.all(
      pages.map((p) => p.waitForFunction(() => G.boss.rite?.kind === 'fall' && G.boss.rite.sent)),
    );
    assert.deepEqual(errors, []);
    assert.deepEqual(inputs, [
      ['join', 'mantle'],
      ['join', 'relay'],
    ]);
    for (const [i, p] of pages.entries()) check(logs[i], await p.evaluate(() => window.report));
    const untilImpact = (frames) => frames.slice(0, frames.findIndex((f) => f.crater != null) + 1);
    const [a, b] = logs.map(untilImpact);
    assert.equal(a.length, b.length);
    for (let i = 0; i < a.length; i++)
      assert(a[i].payload === b[i].payload, 'different server snapshots at packet ' + i);
    console.log(a.length, 'byte-identical snapshots from cast through impact');
    console.log('LAN I → U: both clients matched through aerial relay and slam.');
  } catch (e) {
    console.error({ errors, inputs, phases: logs.map((x) => [...new Set(x.map((f) => f.stage))]) });
    for (const page of pages)
      console.error(
        await page.evaluate(() => ({
          view: window.report,
          time: G?.time,
          weapon: G?.p.weapon,
          range: G?.boss && dist(G.p, G.boss),
          hp: G?.boss?.hp,
          action: G?.p.silk?.kind,
          shot: G?.boss?.rite?.kind,
          bind: G?.boss?.bind?.t,
          cd: G?.p.hemCD,
        })),
      );
    throw e;
  } finally {
    await browser.close();
    room.stop();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
