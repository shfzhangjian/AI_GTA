// Record complete encounters through the offline release build. The pilot
// sends keys, never damage, animation poses, teleports or camera parameters.
'use strict';
const fs = require('node:fs');
const { resolve } = require('node:path'),
  { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const dir = 'making/silk-takes';
const resume = Number(process.argv[2] || 0);
fs.mkdirSync(dir, { recursive: true });
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  try {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, offline: true });
    const session = await p.context().newCDPSession(p);
    const errors = [];
    p.on('pageerror', (e) => {
      console.log(e.message);
      errors.push(e.stack);
    });
    await p.addInitScript(() => {
      window.requestAnimationFrame = () => 1;
    });
    await p.goto(pathToFileURL(resolve('白板幸存者.html')).href);
    await p.waitForFunction(() => ready, null, { polling: 20 });
    await p.addStyleTag({
      content:
        '#tools,#fade,#cinema,.moves,.util,#gear,#controls,#notice,[data-act=lock]{display:none!important}',
    });
    await p.addScriptTag({ path: 'making/silk-pilot.js' });
    await p.evaluate(() => {
      muted = true;
      Math.random = randomSeed(52);
      elapsed = lastFrame = 0;
      startIntro();
      introTime = -1 / 30;
      const last = {};
      window.audio = [];
      window.metrics = [];
      window.recordKeys = [];
      playSound = (key, gain = 1, speed = 1) => {
        if (!cues[key] || atTime - (last[key] ?? -10) < 0.064) return;
        last[key] = atTime;
        audio.push([atTime, key, gain, speed, ...cues[key]]);
      };
      window.take = (i) => {
        window.atTime = i / 30;
        if (i === 354) {
          home();
          lastFrame = 11800;
          elapsed = 0;
        }
        const j = i - 354;
        const stage = i < 354 ? 'intro' : runPilot(j);
        if (stage === 'end' || stage.startsWith('miss')) return stage;
        frame(((i + 1) * 1000) / 30);
        if (i < 354) return stage;
        if (panel || !G.training?.silk || mode !== 'play' || Ink3.gl.getError())
          throw Error('Playback failed at ' + j);
        const { p, training: t } = G;
        const f = t.foe,
          s = p.silk;
        if (f.snare && s.motion) {
          const [a, b] = Snared.shaft(f);
          const q = Clash.nearest(s.anchor, s.anchor, a, b);
          const own = Clash.hurtboxes(p),
            foe = Clash.body(f, p, Snared.pose(f)),
            weapon = Silk.striker(p, s.motion, 'weapon');
          metrics.push([
            j,
            t.i,
            s.kind,
            s.t,
            q.gap,
            Silk.nearest(weapon, own).d,
            Silk.nearest(weapon, foe).d,
            Silk.nearest([a, b, Clash.scale(f) * 2.1], own).d,
            s.hits,
            s.last?.d,
          ]);
        }
        return stage;
      };
    });
    let n = 0;
    for (; n < 2000; n++) {
      const label = await p.evaluate((i) => take(i), n);
      if (label === 'end') break;
      if (errors.length || label.startsWith('miss')) throw Error(label + ' ' + errors.join('\n'));
      if (n >= resume) {
        const jpg = await session.send('Page.captureScreenshot', {
          format: 'jpeg',
          quality: 96,
          optimizeForSpeed: true,
        });
        fs.writeFileSync(
          dir + '/frame_' + String(n).padStart(4, '0') + '.jpg',
          Buffer.from(jpg.data, 'base64'),
        );
      }
      if (n % 100 === 0) console.log(n, label);
    }
    if (n === 2000 || errors.length) throw Error('Incomplete session');
    const log = await p.evaluate(() => ({ audio, events, scripted, metrics }));
    log.frames = n;
    fs.writeFileSync('making/silk-run.json', JSON.stringify(log));
    console.log(n, 'frames', log.audio.length, 'events', log.metrics.length, 'samples');
    for (let i = 0; i < 8; i++) {
      const rows = log.events.filter((r) => r[1] === i);
      const samples = log.metrics.filter((r) => r[1] === i);
      console.log(
        i,
        rows.map((r) => r[0] + r[2] + (r[3] ? '+' + r[3] : '')).join(' '),
        [4, 5, 6, 7].map((k) => (k === 4 ? Math.max : Math.min)(...samples.map((r) => r[k])).toFixed(2)),
      );
    }
  } finally {
    await b.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
