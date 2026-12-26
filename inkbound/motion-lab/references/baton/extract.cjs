'use strict';
const fs = require('node:fs');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
// Reprocess legally obtained local copies of the publicly playable
// reference videos. No network requests. The source clip is muted.
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const inputs = [
  {
    id: 'main',
    file: process.argv[2],
    time: 29.65,
    count: 32,
    box: [1370, 610, 1470, 1548, 735, 774],
    size: [3840, 2160],
  },
  {
    id: 'drill',
    file: process.argv[3],
    time: 28.38,
    count: 122,
    box: [410, 0, 430, 576, 430, 576],
    size: [1024, 576],
  },
];
if (!inputs.every((q) => q.file && fs.existsSync(q.file)))
  throw Error('Pass two local files in order: DVIDS 856919, 599446.');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  try {
    for (const { id, file, time, count, box, size } of inputs) {
      const p = await b.newPage({ offline: true });
      const stream = pathToFileURL(path.resolve(file)).href;
      await p.goto(stream, { waitUntil: 'domcontentloaded', timeout: 80000 });
      await p.waitForFunction(() => document.querySelector('video')?.readyState >= 2, null, {
        timeout: 85000,
      });
      const status = await p.evaluate((id) => {
        const v = document.querySelector('video');
        v.muted = true;
        v.pause();
        const c = document.createElement('canvas');
        const ctx = c.getContext('2d');
        window.read = async ({ time, box }) => {
          await new Promise((ok, no) => {
            v.onseeked = ok;
            v.onerror = no;
            v.currentTime = time;
          });
          c.width = box[4];
          c.height = box[5];
          if (id === 'drill') ctx.filter = 'brightness(1.65)';
          ctx.drawImage(v, ...box.slice(0, 4), 0, 0, box[4], box[5]);
          return c.toDataURL('image/jpeg', 0.96).split(',')[1];
        };
        return [v.videoWidth, v.videoHeight, v.duration];
      }, id);
      if (status[0] !== size[0] || status[1] !== size[1]) throw Error('Wrong dimensions for ' + id);

      fs.mkdirSync('work/' + id, { recursive: true });
      for (let i = 0; i < count; i++) {
        const data = await p.evaluate((args) => window.read(args), { time: time + i / 24, box });
        fs.writeFileSync('work/' + id + '/' + i + '.jpg', Buffer.from(data, 'base64'));
        if (i % 24 === 0) console.log(id, i);
      }
      await p.close();
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
