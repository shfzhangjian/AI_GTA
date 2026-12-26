'use strict';
const fs = require('node:fs'),
  path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const [id = 'main', from = '0', to = '165', x = '0', width = '735', label = 'trial'] = process.argv.slice(2);
const lib =
  fs.readFileSync('../../src/mocap.js', 'utf8') + '\nwindow.helpers={loadDetector,reconstruct,measure};';
const code = require('esbuild').buildSync({
  stdin: { contents: lib, resolveDir: path.resolve('../../src') },
  bundle: true,
  write: false,
  format: 'iife',
  minify: true,
  loader: { '.bin': 'dataurl', '.task': 'dataurl', '.wasm': 'dataurl' },
}).outputFiles[0].text;
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  try {
    const p = await b.newPage({ offline: true });
    p.on('pageerror', (e) => console.error(e));
    await p.setContent('<canvas id="src"></canvas>');
    await p.addScriptTag({ content: code });
    await p.evaluate(
      async ({ x, width, from }) => {
        const { loadDetector, measure, reconstruct } = window.helpers;
        const d = await loadDetector(),
          track = [];
        const c = document.getElementById('src'),
          ctx = c.getContext('2d');
        c.width = width;
        const thumb = document.createElement('canvas'),
          tp = thumb.getContext('2d');
        thumb.width = 6 * 230;
        thumb.height = 10 * 265;
        window.step = async ({ index, src, draw }) => {
          const img = new Image();
          img.src = 'data:image/jpeg;base64,' + src;
          await img.decode();
          c.height = img.height;
          ctx.drawImage(img, -x, 0);
          const r = d.detectForVideo(c, Math.round((1000 * (index - from)) / 24));
          const item = { image: r.landmarks[0], world: r.worldLandmarks[0] };
          track.push(item);
          if (draw >= 0) {
            const a = (draw % 6) * 230,
              b = Math.floor(draw / 6) * 265;
            const scale = Math.min(230 / c.width, 265 / c.height),
              w = c.width * scale,
              h = c.height * scale;
            tp.drawImage(c, a, b, w, h);
            tp.fillStyle = '#111';
            tp.fillRect(a, b, 35, 22);
            tp.fillStyle = 'white';
            tp.font = '16px sans-serif';
            tp.fillText(index, a + 3, b + 17);
            if (item.image)
              for (const seg of [
                [11, 12, 24, 23, 11],
                [12, 14, 16],
                [11, 13, 15],
                [23, 25, 27, 31],
                [24, 26, 28, 32],
              ]) {
                tp.lineWidth = 2;
                tp.strokeStyle = seg[0] % 2 ? '#00f0ff' : '#ff4a4a';
                tp.beginPath();
                for (const k of seg) {
                  const q = item.image[k];
                  tp.lineTo(a + w * q.x, b + h * q.y);
                }
                tp.stroke();
              }
          }
        };
        window.done = () => {
          d.close();
          const good = track.map((v) => !!measure(v, c.width, c.height));
          let frames;
          try {
            frames = reconstruct(track, c.width, c.height);
          } catch (e) {
            frames = [];
          }
          return { track, good, frames, thumb: thumb.toDataURL('image/jpeg', 0.92).split(',')[1] };
        };
      },
      { x: +x, width: +width, from: +from },
    );
    const step = Math.ceil((+to - from + 1) / 60);
    for (let i = +from; i <= +to; i++) {
      const src = fs.readFileSync('work/' + id + '/' + i + '.jpg', 'base64');
      await p.evaluate((args) => window.step(args), {
        index: i,
        src,
        draw: (i - from) % step === 0 ? (i - from) / step : -1,
      });
    }
    const { thumb, ...res } = await p.evaluate(() => window.done());
    fs.writeFileSync('work/' + label + '.jpg', Buffer.from(thumb, 'base64'));
    fs.writeFileSync('work/' + label + '.json', JSON.stringify(res));
    console.log(id, from, to, 'usable', res.good.filter(Boolean).length, 'of', res.good.length);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e.message.slice(0, 600));
  process.exitCode = 1;
});
