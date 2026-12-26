// Render the host's 30 Hz snapshot stream with the release client's own
// WebSocket handlers, input HUD and camera. Only the transport is replayed.
const fs = require('node:fs');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const opening = 354;
const dry = process.argv.includes('--review');
const key = 'armed';
const { dirname, join } = require('node:path');
const bunny = join(dirname(require.resolve(process.env.MEDIABUNNY || 'mediabunny')), 'mediabunny.min.cjs');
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
    if (!dry) {
      await p.addScriptTag({ path: bunny });
      await p.evaluate(async () => {
        const { Output, Mp4OutputFormat, BufferTarget, CanvasSource } = Mediabunny;
        if (world.width !== 1920 || world.height !== 1080 || !Ink3.enabled) throw Error('Unexpected canvas');
        const sink = new Output({
          format: new Mp4OutputFormat({ fastStart: 'in-memory' }),
          target: new BufferTarget(),
        });
        const track = new CanvasSource(world, { codec: 'avc', bitrate: 23500000, keyFrameInterval: 1 });
        sink.addVideoTrack(track, { frameRate: 30 });
        await sink.start();
        window.encode = (n) => track.add(n / 30, 1 / 30);
        window.finalize = async () => {
          track.close();
          await sink.finalize();
          const buf = new Uint8Array(sink.target.buffer);
          window.chunk = (offset) => {
            let s = '';
            for (let j = offset; j < Math.min(buf.length, offset + 786432); j += 24576)
              s += btoa(String.fromCharCode(...buf.subarray(j, j + 24576)));
            return s;
          };
          return buf.length;
        };
      });
    }
    await p.addStyleTag({
      content:
        '#tools,#fade,#cinema,.moves,.util,#gear,#controls,#notice,[data-act=lock]{display:none!important}',
    });
    await p.evaluate(
      ([opening, end]) => {
        muted = true;
        preferences.view = true;
        preferences.forge = false;
        preferences.cloak = false;
        window.stats = {};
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
          if (typeof line === 'number') {
            if (!j) {
              home();
              keys.clear();
              Math.random = randomSeed(52);
              preferences.realm = [2, 0, 1, 3, 1][line];
              lastFrame = (i * 1000) / 30;
              if (!line) Troupe.start();
              else if (line === 4) {
                chosen = 1;
                preferences.weapon = 2;
                Crossing.practice();
              } else {
                chosen = line - 1;
                preferences.weapon = line;
                Duel.practice(true);
              }
              stats[line] = { events: [], initial: G.p.weapon };
            }
            const p = G.p,
              f = G.training.foe,
              info = stats[line];
            if (line === 4) {
              if (G.cross && !G.cross.committed && G.time - G.cross.since > 0.185) stepKey('KeyF');
              if (G.cross?.hit && !info.pass) info.pass = j;
              if (G.cross?.hit && !p.tech && j === 80) stepKey('KeyK');
            } else if (line) {
              if (j === 0 && line === 3) keys.add('KeyW');
              if (j === 3) keys.delete('KeyW');
              if (j === 6) stepKey('KeyF');
              if (f?.art && !f.art.sent && !p.block.held && f.art.wind - f.art.t <= 0.164) Duel.press();
              if (p.block.held && p.block.opening > 0) Duel.release();
            }
            frame(clockMs);
            if (!playing() || panel || Ink3.gl.getError() || Forge.active())
              throw Error('Stage ' + line + ' at ' + j);
            const a = p.tech;
            const state = line
              ? [a?.kind, a?.heavy, a?.landed, p.block.parries, f?.hp, p.hp].join('/')
              : [
                  G.relay?.stage,
                  G.relay?.hits,
                  G.craters.length,
                  G.team.map((q) => q.p.block.parries).join(''),
                ].join('/');
            if (info.events.at(-1)?.[1] !== state) info.events.push([j, state]);
            if (a?.heavy && Technique.state(p)?.captured === line) info.tracked = (info.tracked || 0) + 1;
            return;
          }
          if (line === 'solo') {
            if (j === 0) {
              home();
              lastFrame = (i * 1000) / 30;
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
      const render = selected && (!dry || out % 12 === 0 || first || out === 1349);
      await p.evaluate((a) => render(...a), [clock++, j, line, out, render, selected]);
      if (selected && !dry) await p.evaluate((n) => encode(n), out);
      if (render && dry) {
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
      if (selected && ++out % 150 === 0) console.log('Frame', out);
    }
    for (let i = 0; i < opening; i++) await take(i, null, true);
    const list = [{ id: 'opening', start: 0, source: [0, opening] }];
    for (const [id, n] of [
      [1, 67],
      [2, 62],
      [3, 60],
      [4, 84],
      [0, 212],
    ]) {
      list.push({ id: id ? 'fight' + id : 'troupe', start: out, source: [0, n] });
      for (let j = 0; j < n; j++) await take(j, id, true, j === 0);
      const result = await p.evaluate((id) => stats[id], id);
      console.log('Stage', id, out, JSON.stringify(result));
      if (
        (id === 4 && !result.pass) ||
        (id > 0 &&
          id < 4 &&
          (!result.tracked || !result.events.some(([, state]) => state.includes('/true/true')))) ||
        (id === 0 && !result.events.some(([, state]) => state.startsWith('land/4/1/111')))
      )
        throw Error('Missed stage ' + id);
    }
    list.push({ id: 'cloak', start: out, source: [10, 118] });
    for (let j = 0; j < 118; j++) await take(j, 'solo', j >= 10, j === 10);
    console.log('Cloak', out, await p.evaluate(() => awards));
    for (const [id, ranges] of [
      [1, [[50, 189]]],
      [3, [[502, 766]]],
    ]) {
      const base = 'making/armed-' + id,
        data = JSON.parse(fs.readFileSync(base + '.json'));
      const clips = fs
        .readFileSync(base + '.snap', 'utf8')
        .trim()
        .split('\n');
      if (!data.victory || data.geometry.length || !JSON.parse(clips.at(-1)).won)
        throw Error('Invalid run ' + id);
      console.log('LAN', id, 'starts at', out);
      for (let j = 0; j < clips.length; j++) {
        const interval = ranges.find(([a, b]) => j >= a && j < b);
        if (interval && interval[0] === j) list.push({ id, start: out, source: interval });
        await take(j, clips[j], !!interval, interval && j === interval[0]);
      }
    }
    if (!dry) {
      const n = await p.evaluate(() => finalize());
      const file = 'making/armed-raw.mp4';
      fs.writeFileSync(file, '');
      for (let pos = 0; pos < n; pos += 786432) {
        fs.appendFileSync(file, Buffer.from(await p.evaluate((pos) => chunk(pos), pos), 'base64'));
      }
      if (fs.statSync(file).size !== n) throw Error('Incomplete recording');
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
