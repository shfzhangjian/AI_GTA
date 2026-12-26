// Render the host's 30 Hz snapshot stream with the release client's own
// WebSocket handlers, input HUD and camera. Only the transport is replayed.
const fs = require('node:fs');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const opening = 354;
const dry = process.argv.includes('--review');
const key = 'forge';
const resume = Number(process.argv.find((x) => x.startsWith('--from='))?.split('=')[1] || 0);
const dir = 'making/' + (dry ? 'review-' + key : key + '-film');
fs.mkdirSync(dir, { recursive: true });
(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const p = await browser.newPage({ viewport: { width: dry ? 960 : 1920, height: dry ? 540 : 1080 } });
    const client = await p.context().newCDPSession(p);
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    const url = 'http://127.0.0.1:8080/?room=' + '1'.repeat(20);
    await p.route('**/*', (r) =>
      r.request().url() === url
        ? r.fulfill({
            status: 200,
            contentType: 'text/html; charset=utf-8',
            body: fs.readFileSync('白板幸存者.html'),
          })
        : r.abort(),
    );
    await p.addInitScript(() => {
      window.requestAnimationFrame = () => 1;
      window.WebSocket = class {
        constructor() {
          window.stream = this;
          this.readyState = 1;
        }
        send() {}
        close() {}
      };
      window.clockMs = 0;
      performance.now = () => clockMs;
    });
    await p.goto(url);
    await p.waitForFunction(() => ready, null, { polling: 30 });
    await p.addScriptTag({ path: 'making/knot-pilot.js' });
    await p.addStyleTag({
      content:
        '#tools,#fade,#cinema,.moves,.util,#gear,#controls,#notice,[data-act=lock]{display:none!important}',
    });
    await p.evaluate(
      ([opening, end]) => {
        muted = true;
        preferences.view = true;
        Math.random = randomSeed(52);
        startIntro();
        lastFrame = 0;
        $('#fade').style.display = 'none';
        const stamps = new Map();
        const played = {};
        window.audio = [];
        window.atTime = 0;
        // Capture the same dry cue, including its variation, with Web Audio
        // muted. Timestamps stay on the selected output's 30 Hz clock.
        ForgeFX.capture((name, variant, gain, speed) => {
          if (window.inCut) audio.push([atTime, 'forge/' + name, gain, speed, variant]);
        });
        playSound = (key, gain = 1, speed = 1) => {
          if (!window.inCut || !cues[key] || atTime - (played[key] ?? -10) < 0.064) return;
          played[key] = atTime;
          ForgeFX.strike(key, gain, speed);
          audio.push([atTime, key, gain, speed, ...cues[key]]);
        };
        window.render = (i, j, line, out, render, selected) => {
          window.clockMs = ((i + 1) * 1000) / 30;
          window.inCut = selected;
          window.atTime = out / 30;
          if (i < opening) {
            introTime = (i - 1) / 30;
            elapsed = introTime;
            lastFrame = (i * 1000) / 30;
            if (render) frame(clockMs);
            return;
          }
          if (line === 'solo') {
            if (j === 0) {
              home();
              lastFrame = (opening * 1000) / 30;
              elapsed = 0;
              Math.random = randomSeed(52);
              window.awards = [];
            }
            const stage = runPilot(j);
            if (stage === 'end' || stage.startsWith('miss')) throw Error('Solo ' + j + ' ' + stage);
            frame(clockMs);
            const s = G.p.lastSeize;
            if (s && awards.at(-1)?.uid !== s.uid) awards.push({ j, uid: s.uid, arm: s.arm, old: s.old });
            if (panel || !G.training?.silk || Ink3.gl.getError())
              throw Error('Practice state ' + j + ' ' + panel);
            return stage;
          }
          if (j === 0) {
            home();
            Net.join();
            stream.onmessage({ data: JSON.stringify({ hello: 1, invite: '' }) });
          }
          stream.onmessage({ data: line });
          clockMs += 33.333;
          const g = G;
          if (g.boss?.hp > 0) g.lock = g.boss;
          if (!render) {
            Net.draw(1 / 30, clockMs);
            lastFrame = ((i + 1) * 1000) / 30;
            elapsed += 1 / 30;
            return;
          }
          frame(((i + 1) * 1000) / 30);
          for (const a of document.getAnimations()) {
            if (!stamps.has(a)) {
              stamps.set(a, i);
              a.pause();
            }
            a.currentTime = ((i - stamps.get(a)) * 1000) / 30;
          }
          if (!Net.active || panel || !g.trial || Ink3.gl.getError()) throw Error('Game state at ' + i);
          return g.bossShot?.kind || '';
        };
      },
      [opening, 0],
    );
    let out = 0,
      clock = 0;
    async function take(j, line, selected, first = false) {
      const render = selected && (!dry || out % 10 === 0 || first || out === 1349);
      await p.evaluate((a) => render(...a), [clock++, j, line, out, render, selected]);
      if (render && out >= resume) {
        const img = await client.send('Page.captureScreenshot', {
          format: 'jpeg',
          quality: dry ? 89 : 96,
          optimizeForSpeed: true,
        });
        fs.writeFileSync(
          dir + '/frame_' + String(out).padStart(4, '0') + '.jpg',
          Buffer.from(img.data, 'base64'),
        );
      }
      if (selected) out++;
    }
    for (let i = 0; i < opening; i++) await take(i, null, true);
    const list = [];
    const solo = [
      [16, 113],
      [159, 258],
      [307, 391],
    ];
    for (let j = 0; j < 392; j++) {
      const interval = solo.find(([a, b]) => j >= a && j < b);
      if (interval && interval[0] === j) list.push({ id: 'solo', start: out, source: interval });
      await take(j, 'solo', !!interval, interval && j === interval[0]);
    }
    const awards = await p.evaluate(() => window.awards);
    console.log('Solo awards', awards);
    if (awards.map((s) => s.arm).join(',') !== '1,2,3') throw Error('Missed a weapon');
    for (const id of [0, 1, 2, 3]) {
      const base = 'making/forge-' + id,
        data = JSON.parse(fs.readFileSync(base + '.json'));
      const clips = fs
        .readFileSync(base + '.snap', 'utf8')
        .trim()
        .split('\n');
      if (!data.victory || data.geometry.length || !JSON.parse(clips.at(-1)).won)
        throw Error('Invalid run ' + id);
      const ranges = [
        [[53, 191]],
        [
          [455, 555],
          [575, 611],
        ],
        [
          [63, 124],
          [186, 267],
        ],
        [[587, 887]],
      ][id];
      const start = out;
      console.log(id, 'starts at', out, ranges);
      for (let j = 0; j < clips.length; j++) {
        const interval = ranges.find(([a, b]) => j >= a && j < b);
        if (interval && interval[0] === j) list.push({ id, start: out, source: interval });
        await take(j, clips[j], !!interval, interval && j === interval[0]);
      }
      if (out - start !== [138, 136, 142, 300][id]) throw Error('Frame count ' + id + ' ' + (out - start));
    }
    if (errors.length) throw Error(errors.join(','));
    if (out !== 1350) throw Error('Length ' + out);
    if (!dry) {
      fs.writeFileSync('making/' + key + '-cues.json', JSON.stringify(await p.evaluate(() => audio)));
      fs.writeFileSync('making/' + key + '-edit.json', JSON.stringify(list, null, 2));
    }
    console.log(out, 'frames,', await p.evaluate(() => audio.length), 'audio events');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
