// Fixed-clock screen capture. The same HTML renders every pose and striking surface.
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright'),
  fs = require('node:fs'),
  { pathToFileURL } = require('node:url');
const file = pathToFileURL('机关武者-动作对比.html').href + '?capture=1';
const shots = [
  // screen interval, action interval, mode, camera
  [0, 2.4, 1.36, 1.963, 1, 'turn'],
  [2.4, 8.8, 0, 6.4, 2, 'side'],
  [8.8, 12, 1.595, 2.73, 1, 'film'],
  [12, 16.5, 2.865, 4.73, 1, 'film'],
  [16.5, 20, 3.315, 4.334, 2, 'side'],
];
const smooth = (x) => x * x * (3 - 2 * x);
function shot(ii) {
  const t = ii / 30,
    index = shots.findIndex(([a, b]) => t >= a && t < b),
    [a, b, start, end, mode, camera] = shots[index];
  const k = (t - a) / (b - a),
    u = k;
  const options = {
    mode,
    camera,
    manual: false,
    zoom: 1,
    analysis: false,
    inspect: index === 4,
    fx: index !== 4,
  };
  if (index === 0) Object.assign(options, { spin: 2.46 - 2.25 * smooth(k), zoom: 0.952 + 0.037 * k });
  if (index === 2)
    Object.assign(options, {
      manual: true,
      yaw: -0.75 + 0.68 * smooth(k),
      elev: 0.19 - 0.188 * smooth(k),
      zoom: 1.023,
    });
  if (index === 3)
    Object.assign(options, {
      manual: true,
      yaw: 0.47 - 0.688 * smooth(k),
      elev: 0.16 - 0.194 * smooth(k),
      zoom: 1.017,
    });
  return [start + (end - start) * u, options, index];
}
function mix(data) {
  const src = fs.readFileSync('src/foley.js', 'utf8').split('const wavs = ')[1].split(';')[0];
  const raw = JSON.parse(src),
    wavs = Object.fromEntries(
      Object.entries(raw).map(([k, a]) => [k, a.map((s) => Buffer.from(s, 'base64'))]),
    );
  const n = 48000 * 20,
    left = new Float64Array(n),
    right = new Float64Array(n),
    next = {},
    events = [];
  function place(t, key, amp, rate, pan = 0) {
    const a = wavs[key],
      i = next[key] || 0;
    next[key] = i + 1;
    const clip = a[i % a.length];
    for (let j = 0; j < ((clip.length - 46) * 0.5 * 1.5) / rate && j + Math.round(t * 48000) < n; j++) {
      let h = (j * rate) / 1.5,
        k = Math.floor(h),
        v = (clip.readInt16LE(44 + k * 2) * (1 - (h - k)) + clip.readInt16LE(46 + k * 2) * (h - k)) / 32768;
      let idx = j + Math.round(t * 48000),
        gain = amp * Math.min(1, (n - idx) / 5200);
      if (idx < 0) continue;
      left[idx] += gain * v * (1 - pan * 0.34);
      right[idx] += gain * v * (1 + pan * 0.34);
    }
    events.push([t, key, amp, rate]);
  }
  place(0.17, 'servo', 0.53, 0.67);
  place(0.72, 'step', 0.67, 0.78);
  place(1.27, 'servo', 0.62, 0.83);
  place(1.88, 'servo', 0.41, 0.72);
  for (const [a, b, m, z, mode] of shots.slice(1)) {
    for (const [at, key, g, r] of data) {
      if (at < m || at >= z) continue;
      const k = (b - a) / (z - m);
      place(
        a + (at - m) * k,
        key,
        g * (key === 'servo' ? 1.09 : 0.96),
        r * (k > 1.5 ? 0.79 : 1),
        key === 'servo' ? -0.32 : 0.22,
      );
    }
  }
  let peak = 0;
  const buf = Buffer.alloc(44 + n * 4);
  wavs.step[0].copy(buf, 0, 0, 44);
  buf.writeUInt32LE(buf.length - 8, 4);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(48000, 24);
  buf.writeUInt32LE(192000, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++)
    for (const [c, q] of [
      [0, left],
      [1, right],
    ]) {
      let y = q[i] * 1.176;
      if (Math.abs(y) > 0.634) y = Math.sign(y) * (0.634 + 0.194 * Math.tanh((Math.abs(y) - 0.634) / 0.194));
      peak = Math.max(peak, Math.abs(y));
      buf.writeInt16LE(Math.round(y * 32767), 44 + 4 * i + 2 * c);
    }
  console.log('audio cues', events.length, 'peak', peak);
  fs.writeFileSync('work/film/mix.wav', buf);
  fs.writeFileSync('work/film/timeline.json', JSON.stringify({ shots, events }, null, 2));
}
const style = `
body{display:block;color:#fff}
header,footer,.tools,#angles,#toast,#badge,#hitlabel{display:none!important}
main{width:100vw;height:100vh}
.half,.both .half{padding:56px 58px}
.tag{padding:9px 20px 9px 9px;font-size:23px;border-radius:10px;gap:14px}
.tag b{font-size:22px;line-height:37px;width:37px}
#film-title{left:60px;bottom:55px;position:absolute;white-space:pre-line;line-height:1.7;letter-spacing:.075em;font-size:19px;color:#ece8e2;text-shadow:0 2px 4px #000;max-width:34%;font-weight:600}
#film-title b{font:italic 800 42px 'PingFang SC';color:white;letter-spacing:.12em}
#film-title:before{display:block;content:'';width:45px;height:4px;margin-bottom:11px;background:#ff6744}
#film-title:empty{display:none}
.film .vignette{background:linear-gradient(90deg,#08080944,transparent 35%)}
.film .tag{display:none}
.bottom{position:absolute;bottom:32px;left:50%;transform:translateX(-50%);font-size:20px;letter-spacing:.05em;white-space:nowrap;font-weight:bold;background:#10151add;color:#eee;padding:8px 19px;border-radius:8px;border:1px solid #ffffff20}
.bottom:empty{display:none}
`;
(async () => {
  fs.mkdirSync('work/film', { recursive: true });
  const b = await chromium.launch({ channel: 'chrome' }),
    err = [];
  try {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
    p.on('pageerror', (e) => err.push(e.message));
    const c = await p.context().newCDPSession(p);
    await p.goto(file);
    await p.addStyleTag({ content: style });
    await p.evaluate(() =>
      document
        .querySelector('main')
        .insertAdjacentHTML('beforeend', '<div id="film-title"></div><div class="bottom"></div>'),
    );
    mix(await p.evaluate(() => lab.sound(1)));
    const test = process.argv.includes('--review');
    for (let i = 0; i < 600; i++) {
      if (test && ![20, 50, 127, 183, 304, 395, 432, 545].includes(i)) continue;
      await p.evaluate(([t, opts, index]) => {
        document.body.classList.toggle('film', index === 0);
        document.querySelector('#film-title').innerHTML = [
          '<b>机关武者</b><br>白板幸存者　/　动作实验室',
          '',
          '<b>冲拳</b><br>转髋送肩　·　拳面接触',
          '<b>前蹬</b><br>支撑脚锁定　·　靶体回弹',
          '',
        ][index];
        document.querySelector('.bottom').textContent =
          index === 4
            ? '前蹬支撑脚水平漂移　　A  ' +
              lab.stats[0][1].toFixed(1) +
              ' cm　　 B  ' +
              lab.stats[1][1].toFixed(1) +
              ' cm'
            : '';
        lab.frame(t, opts);
        if (lab.studio.renderer.getContext().getError()) throw Error('gl');
      }, shot(i));
      const q = await c.send('Page.captureScreenshot', {
        format: 'jpeg',
        quality: 96,
        optimizeForSpeed: true,
      });
      fs.writeFileSync(
        'work/film/' + (test ? 'preview_' : 'frame_') + String(i).padStart(4, '0') + '.jpg',
        Buffer.from(q.data, 'base64'),
      );
      if (i % 120 === 0) console.log('frame', i);
    }
    if (err.length) throw Error(err.join(';'));
    console.log('finished');
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
