// Reprocess 20 synchronous frames from an authorized LOCAL copy of the broadcast.
// Sampling and space conventions: see README.md. This program has no online inputs.
const fs = require('node:fs'),
  path = require('node:path'),
  { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const folder = path.resolve(process.argv[2] || '.local');
const destination = path.resolve(process.argv[3] || '.local/rerun.json');
process.chdir(__dirname);
const files = Array.from({ length: 20 }, (_, i) =>
  path.join(folder, 'stage-' + (100930 + i * 40) + '.jpg'),
);
const crops = [
  [240, 96, 470, 377],
  [628, 96, 312, 377],
];
(async () => {
  const src =
    fs.readFileSync('../../../src/mocap.js', 'utf8') +
    '\n window.model = {loadDetector,measure,reconstruct};';
  const moduleText = require('esbuild').buildSync({
    stdin: { contents: src, resolveDir: path.resolve('../../../src') },
    bundle: true,
    write: false,
    format: 'iife',
    minify: true,
    loader: { '.bin': 'dataurl', '.task': 'dataurl', '.wasm': 'dataurl' },
  }).outputFiles[0].text;
  const b = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] });
  try {
    const p = await b.newPage({ offline: true });
    await p.addScriptTag({ content: moduleText });
    const data = await p.evaluate(
      async ({ images, crops }) => {
        const c = document.createElement('canvas'),
          ctx = c.getContext('2d');
        const results = [];
        for (const [x, y, w, h] of crops) {
          c.width = w * 2;
          c.height = h * 2;
          const det = await model.loadDetector();
          let track = [];
          for (let i = 0; i < images.length; i++) {
            const img = new Image();
            img.src = images[i];
            await img.decode();
            if (img.naturalWidth !== 940 || img.naturalHeight !== 529)
              throw Error('输入需为 940 × 529 的完整视频帧');
            ctx.drawImage(img, x, y, w, h, 0, 0, c.width, c.height);
            const a = det.detectForVideo(c, Math.round((i * 1000) / 25));
            track.push({ image: a.landmarks[0], world: a.worldLandmarks[0] });
          }
          det.close();
          const frames = model.reconstruct(track, c.width, c.height);
          results.push({ frames, valid: track.map((item) => !!model.measure(item, c.width, c.height)) });
        }
        return results;
      },
      {
        images: files.map((file) => 'data:image/jpeg;base64,' + fs.readFileSync(file).toString('base64')),
        crops,
      },
    );
    if (data.some((d) => !d.frames || d.valid.filter(Boolean).length < 18))
      throw Error('请检查原片版本、时间起点与画面尺寸');
    const pair = {
      source: 'https://tv.cctv.com/2024/03/06/VIDEKdoQcJbCBegXrDn0A4kI240306.shtml',
      title: '[越战越勇]火遍全网的高难度红缨枪对练',
      author: '央视网 · CCTV-3《越战越勇》 2024-03-06，杨广林、王重凯',
      license: '原节目未标明开放许可。仅提供双人姿态估计数值供动作研究，不含原片、截图或音频。',
      start: 100.93,
      duration: 0.76,
      hit: 10 / 19,
      actors: data.map(({ frames }, i) => ({
        hand: i ? 'L' : 'R',
        forward: [i ? -1 : 1, 0],
        frames: correct(frames, i),
      })),
      events: [
        { t: 7 / 19, kind: 'evade', by: 1 },
        { t: 10 / 19, kind: 'guard', by: 1 },
        { t: 14 / 19, kind: 'counter', by: 1 },
        { t: 18 / 19, kind: 'counter', by: 0 },
      ],
    };
    for (const { frames } of pair.actors) {
      if (
        frames.length !== 20 ||
        frames.some(
          (frame) =>
            Object.keys(frame).length !== 16 ||
            Object.values(frame).some(
              (point) => point.length !== 3 || !point.every(Number.isFinite) || point[1] < -1e-5,
            ),
        )
      )
        throw Error('骨架数值或地面校验失败');
    }
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(
      destination,
      JSON.stringify(pair, (k, v) => (typeof v === 'number' ? +v.toFixed(5) : v)) + '\n',
    );
    for (const [idx, d] of data.entries()) {
      const f = pair.actors[idx].frames;
      console.log('Actor', idx, 'valid', d.valid.filter(Boolean).length, 'of', d.valid.length);
      const step = Object.fromEntries(
        Object.keys(f[0]).map((k) => [
          k,
          Math.round(1000 * Math.max(...f.slice(1).map((o, n) => Math.hypot(...diff(o[k], f[n][k]))))),
        ]),
      );
      console.log('Peak mm per 40 ms', step);
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

function diff(a, b) {
  return a.map((x, k) => x - b[k]);
}
function add(a, b) {
  return a.map((x, k) => x + b[k]);
}
function mix(a, b, w) {
  return a.map((x, k) => x + (b[k] - x) * w);
}
function correct(raw, actor) {
  // This zoom changes both performers' apparent height. Discard the unobservable
  // depth of the root, but keep the measured relative z of every joint.
  const f = raw.map((frame) =>
    Object.fromEntries(
      Object.entries(frame).map(([key, v]) => [key, [v[0], v[1], v[2] - frame.pelvis[2]]]),
    ),
  );
  // Frame 17: lead/trailing leg swap while the spear is drawn in.
  if (!actor)
    for (const part of ['foot', 'toe', 'knee'])
      for (const side of ['L', 'R']) {
        const key = part + side;
        for (const i of [16, 17, 18]) f[i][key] = mix(f[15][key], f[19][key], (i - 15) / 4);
      }
  const smooth = f.map((frame, i) =>
    Object.fromEntries(
      Object.entries(frame).map(([key, v]) => {
        const w = /hand|foot|toe/.test(key) ? 0.5 : 0.28;
        const a = f[Math.max(0, i - 1)][key],
          b = f[Math.min(f.length - 1, i + 1)][key];
        return [key, mix(v, mix(a, b, 0.5), w)];
      }),
    ),
  );
  // Manually selected support windows in this shot. Carry the body along
  // with the pivot in x and y, then settle the supporting foot on the floor.
  const first = actor ? 11 : 1,
    last = actor ? 16 : 18;
  const ref = smooth[Math.round((first + last) / 2)].footR;
  const locked = smooth.map((frame, i) => {
    const t = Math.max(0, Math.min(1, (i - first + 3) / 3, (last - i + 3) / 3));
    const d = diff([ref[0], 0.092, ref[2]], frame.footR).map((v) => v * t);
    const result = {};
    for (const [k, v] of Object.entries(frame)) {
      const a = add(v, [d[0] * 0.68, d[1] * 0.8, 0]);
      const correction = /^(foot|toe)R/.test(k) ? 1 : k === 'kneeR' ? 0.5 : 0;
      result[k] = mix(a, add(v, d), correction);
    }
    const floor = Math.min(...['footL', 'footR', 'toeL', 'toeR'].map((k) => result[k][1]));
    if (floor < 0) for (const v of Object.values(result)) v[1] -= floor;
    return result;
  });
  const x0 = locked[0].pelvis[0];
  for (const frame of locked) for (const p of Object.values(frame)) p[0] -= x0;
  return locked;
}
