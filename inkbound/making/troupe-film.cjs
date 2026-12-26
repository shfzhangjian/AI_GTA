// Install playwright and mediabunny, then node making/troupe-film.cjs.
// Chrome encodes directly from the game canvas using explicit timestamps.
'use strict';
const fs = require('node:fs');
const { resolve, join, dirname } = require('node:path');
const { pathToFileURL } = require('node:url');
const bunny = join(dirname(require.resolve(process.env.MEDIABUNNY || 'mediabunny')), 'mediabunny.min.cjs');
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const root = resolve(__dirname, '..');
const fps = 30;
const output = process.env.MOVIE || join(root, '三兵合演·实机.mp4');
const stills = join(root, 'motion-lab/references/work');
const marks = [0.52, 0.84, 1.9, 3.3, 4.24];

async function shoot() {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--allow-file-access-from-files'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, offline: true });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => {
      window.requestAnimationFrame = () => 1;
      localStorage.setItem('inkboard-v1', JSON.stringify({ mute: true }));
      let seed = 52;
      Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    });
    await page.goto(pathToFileURL(join(root, 'index.html')).href + '#troupe');
    await page.waitForFunction(() => typeof ready !== 'undefined' && ready && G?.training?.company, null, {
      polling: 30,
      timeout: 12000,
    });
    await page.addScriptTag({ path: bunny });
    await page.evaluate(async (fps) => {
      const { Output, Mp4OutputFormat, BufferTarget, CanvasSource } = Mediabunny;
      const sink = new Output({
        format: new Mp4OutputFormat({ fastStart: 'in-memory' }),
        target: new BufferTarget(),
      });
      const track = new CanvasSource(world, { codec: 'avc', bitrate: 22000000, keyFrameInterval: 1 });
      sink.addVideoTrack(track, { frameRate: fps });
      await sink.start();
      window.finishCapture = async () => {
        track.close();
        await sink.finalize();
        const bytes = new Uint8Array(sink.target.buffer);
        const chunks = [];
        for (let n = 0; n < bytes.length; n += 24576)
          chunks.push(btoa(String.fromCharCode(...bytes.subarray(n, n + 24576))));
        return chunks.join('');
      };
      if (!Ink3.enabled || world.width !== 1600 || world.height !== 900) throw Error('Unexpected renderer');
      // Advance the real frame loop at fixed presentation times, including
      // its own hit stops, camera integration and slow-motion transitions.
      window.stamp = lastFrame;
      window.captureTick = async (ms) => {
        frame(window.stamp + ms);
        if (panel || mode !== 'play' || Ink3.gl.getError()) throw Error('Playback interrupted');
        await track.add(ms / 1000, 1 / fps);
        return {
          t: G.time,
          step: G.relay?.stage,
          hits: G.relay?.hits || 0,
          air: G.team.some((s) => s.p.airAction),
          blocks: G.team.map((s) => s.p.block.parries),
          replies: G.team.map((s) => s.p.block.counters),
          pits: G.craters.length,
          jpeg: world.toDataURL('image/jpeg', 0.99).split(',')[1],
        };
      };
    }, fps);
    const timeline = [];
    let ended = false;
    let peak = 0;
    for (let i = 0; i < fps * 11; i++) {
      const { jpeg, ...state } = await page.evaluate((ms) => captureTick(ms), (i * 1000) / fps);
      if (errors.length) throw Error(errors.join('\n'));
      if (i % fps === 0 || state.step !== timeline.at(-1)?.step)
        console.log(
          i,
          (i / fps).toFixed(3),
          state.t.toFixed(3),
          state.step || 'stance',
          state.hits,
          state.pits,
        );
      timeline.push({ ...state, jpeg, i });
      peak = Math.max(peak, state.hits);
      if (state.pits === 1 && !state.step && !state.air && i >= fps * 8 - 1) {
        ended = true;
        break;
      }
    }
    const last = timeline.at(-1);
    assert.ok(ended, 'Missing recovery');
    assert.equal(peak, 4);
    assert.deepEqual(last.blocks, [1, 1, 1]);
    assert.deepEqual(last.replies, [1, 1, 1]);
    fs.mkdirSync(stills, { recursive: true });
    marks.forEach((t, i) => {
      const q = timeline.reduce((a, b) => (Math.abs(a.t - t) < Math.abs(b.t - t) ? a : b));
      console.log('still', i, q.i, q.t.toFixed(3), q.step || 'stance');
      fs.writeFileSync(join(stills, 'still' + i + '.jpg'), Buffer.from(q.jpeg, 'base64'));
    });
    const movie = await page.evaluate(() => finishCapture());
    fs.writeFileSync(output, Buffer.from(movie, 'base64'), { flag: 'wx' });
    console.log('Saved', timeline.length, 'frames', output);
  } finally {
    await browser.close();
  }
}

shoot().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
