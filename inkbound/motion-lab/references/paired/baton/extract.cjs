'use strict';
const fs = require('node:fs'),
  path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const input = process.argv[2] && path.resolve(process.argv[2]);
process.chdir(__dirname);
if (!input || !fs.existsSync(input)) throw Error('Pass the local gov.ntis.ava20437vnb1.cut_512kb.mp4 path.');
const start = 13639.5 / 29.97,
  count = 32;
// X ranges on the 2x analysis canvas; the two crops overlap only near contact.
const crops = [
  [0, 338],
  [228, 720],
];
const lib =
  fs.readFileSync('../../../src/mocap.js', 'utf8') +
  '\nwindow.helpers={loadDetector,reconstruct,measure,waitFor};';
const code = require('esbuild').buildSync({
  stdin: { contents: lib, resolveDir: path.resolve('../../../src') },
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
    await p.setContent('<input type=file><video muted></video>');
    await p.setInputFiles('input', path.resolve(input));
    await p.addScriptTag({ content: code });
    const { image, ...data } = await p.evaluate(
      async ({ start, count, crops }) => {
        const { loadDetector, reconstruct, measure, waitFor } = window.helpers;
        const v = document.querySelector('video');
        v.muted = true;
        await waitFor(v, 'loadeddata', () => {
          v.src = URL.createObjectURL(document.querySelector('input').files[0]);
        });
        if (v.videoWidth !== 360 || v.videoHeight !== 240 || Math.abs(v.duration - 724.13) > 0.15)
          throw Error('Requires the 360x240 archive derivative.');
        const canvas = (w, h) => {
          let c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          return c;
        };
        const full = canvas(720, 480),
          fc = full.getContext('2d'),
          sheet = canvas(4 * 360, Math.ceil(count / 4) * 240),
          ctx = sheet.getContext('2d');
        const actors = [];
        for (const [left, right] of crops) {
          const crop = canvas(right - left, 480),
            detector = await loadDetector(),
            track = [];
          for (let i = 0; i < count; i++) {
            const sec = start + i / 29.97;
            await waitFor(v, 'seeked', () => {
              v.currentTime = sec;
            });
            fc.drawImage(v, 0, 0, 720, 480);
            crop.getContext('2d').drawImage(full, -left, 0);
            const r = detector.detectForVideo(crop, Math.round((i * 1000) / 29.97));
            const item = { image: r.landmarks[0], world: r.worldLandmarks[0] };
            track.push(item);
            const a = (i % 4) * 360,
              b = Math.floor(i / 4) * 240;
            if (!actors.length) {
              ctx.drawImage(full, a, b, 360, 240);
              ctx.fillStyle = '#111';
              ctx.fillRect(a, b, 35, 22);
              ctx.fillStyle = 'white';
              ctx.font = '16px sans-serif';
              ctx.fillText(i, a + 3, b + 17);
            }
            if (item.image)
              for (const seg of [
                [11, 12, 24, 23, 11],
                [12, 14, 16],
                [11, 13, 15],
                [23, 25, 27, 31],
                [24, 26, 28, 32],
              ]) {
                ctx.lineWidth = 1.7;
                ctx.strokeStyle = seg[0] % 2 ? '#00f0ff' : '#ff4a4a';
                ctx.beginPath();
                for (const k of seg) {
                  const q = item.image[k];
                  ctx.lineTo(a + (left + q.x * crop.width) / 2, b + 240 * q.y);
                }
                ctx.stroke();
              }
          }
          detector.close();
          const good = track.map((q) => !!measure(q, crop.width, crop.height));
          let frames, error;
          try {
            frames = reconstruct(track, crop.width, crop.height);
          } catch (e) {
            error = e.message;
          }
          actors.push({ track, frames, good, error });
        }
        return { image: sheet.toDataURL('image/jpeg', 0.92).split(',')[1], actors };
      },
      { start, count, crops },
    );
    fs.mkdirSync('.local', { recursive: true });
    fs.writeFileSync('.local/run.jpg', Buffer.from(image, 'base64'));
    fs.writeFileSync('.local/run.json', JSON.stringify(data));
    saveTracks(data.actors);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e.message.slice(0, 640));
  process.exitCode = 1;
});

// Hand-checked points on the 360x240 frame. The red forearm pad stays visible
// while the far-side wrist is frequently assigned to the white shirt. The two
// left-hand positions at the crossing are estimates behind the baton hand.
const pad = [
  [246, 60, 255, 34],
  [237, 56, 250, 33],
  [226, 53, 246, 34],
  [217, 50, 239, 32],
  [207, 48, 230, 30],
  [199, 47, 220, 28],
  [187, 48, 205, 28],
  [175, 53, 191, 29],
  [165, 59, 166, 30],
  [159, 61, 153, 29],
  [160, 62, 157, 28],
  [157, 60, 155, 26],
  [155, 59, 151, 23],
  [153, 58, 148, 20],
  [151, 56, 147, 19],
  [148, 56, 143, 19],
];
const support = [
  [103, 85, 116, 65],
  [103, 85, 116, 65],
  [103, 85, 117, 65],
  [103, 85, 116, 65],
  [104, 85, 116, 65],
  [105, 84, 116, 63],
  [106, 82, 122, 55],
  [110, 79, 129, 46],
  [118, 71, 139, 36],
  [120, 67, 142, 45],
  [122, 65, 142, 50],
  [124, 64, 142, 52],
  [126, 62, 141, 54],
  [128, 62, 142, 54],
  [130, 62, 142, 55],
  [131, 62, 142, 55],
];
const diff = (a, b) => a.map((v, j) => v - b[j]);
const mix = (a, b, t) => a.map((v, j) => v * (1 - t) + t * b[j]);
const norm = (a) => Math.hypot(...a);
const distance = (a, b) => norm(diff(a, b));
const round = (n) => Number(n.toFixed(4));
const smooth = (seq, k) =>
  mix(seq[k], mix(seq[Math.max(0, k - 1)], seq[Math.min(k + 1, seq.length - 1)], 0.5), 0.4);
const axpy = (a, b, t) => a.map((v, i) => v + t * b[i]);
const unit = (v) => v.map((x) => x / Math.max(norm(v), 1e-8));
const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
function fitLimb(f, base, hinge, tip, l1, l2, hint) {
  const a = f[base],
    v = diff(f[tip], a),
    axis = unit(v);
  const d = Math.min(norm(v), l1 + l2 - 0.001);
  const dir = axpy(diff(f[hinge], a), hint, 1);
  const pole = unit(axpy(dir, axis, -dot(dir, axis)));
  const along = (d * d + l1 * l1 - l2 * l2) / (2 * d);
  f[hinge] = axpy(axpy(a, axis, along), pole, Math.sqrt(Math.max(0, l1 * l1 - along * along)));
  f[tip] = axpy(a, axis, d);
}
function clean(actor, idx) {
  const keys = actor.frames.filter((_, i) => !(i % 2));
  const sequence = keys.map((frame, i) => {
    const f = structuredClone(frame),
      side = idx ? 'R' : 'L';
    // Keep the reconstructed depth, project the two obscured joints from their
    // screen offsets, and fit consistent limb lengths below.
    const [ex, ey, hx, hy] = (idx ? pad : support)[i];
    const sx = idx ? 271 : 79.5,
      scale = 0.0075;
    const projected = (name, x, y) => [(x - sx) * scale, (237 - y) * scale, f[name][2]];
    const elbow = 'elbow' + side,
      hand = 'hand' + side;
    const e = projected(elbow, ex, ey),
      h = projected(hand, hx, hy);
    f[elbow] = mix(f[elbow], e, idx ? 0.93 : 0.86);
    f[hand] = mix(f[hand], h, idx ? 0.95 : 0.9);
    // Stabilize the visible planted foot. The other foot is free to move.
    const plant = idx ? 'L' : 'R',
      ankle = 'foot' + plant,
      toe = 'toe' + plant;
    const shift = diff([keys[0][ankle][0], 0.095, keys[0][ankle][2]], f[ankle]);
    for (const name of [ankle, toe]) f[name] = f[name].map((v, j) => v + shift[j]);
    const move = idx ? 'R' : 'L',
      alt = 'foot' + move;
    const rise = Math.max(0, f[alt][1] - keys[0][alt][1]);
    const correction = 0.095 + rise - f[alt][1];
    for (const name of [alt, 'toe' + move]) f[name][1] += correction;
    return f;
  });
  // Monocular depth causes non-rigid foreshortening. Retain wrist and
  // ankle endpoints and the observed plane of each limb, regularized by
  // anatomical bend direction. The fitted lengths are rig choices.
  const out = sequence.map((f, i) =>
    Object.fromEntries(
      Object.keys(f).map((name) => [
        name,
        smooth(
          sequence.map((k) => k[name]),
          i,
        ).map(round),
      ]),
    ),
  );
  out.forEach((f, i) => {
    for (const side of ['L', 'R']) {
      const sign = idx ? -1 : 1;
      const handed = side === 'R' ? sign : -sign;
      fitLimb(f, 'shoulder' + side, 'elbow' + side, 'hand' + side, 0.288, 0.255, [
        -sign * 0.025,
        -0.08,
        handed * 0.115,
      ]);
      const toeAxis = diff(f['toe' + side], f['foot' + side]);
      fitLimb(f, 'hip' + side, 'knee' + side, 'foot' + side, 0.412, 0.407, [sign * 0.1, 0, handed * 0.06]);
      // Keep toes on or above the same floor as the support ankle.
      const foot = f['foot' + side];
      const toeHeight = Math.max(0.015, foot[1] - 0.08);
      const toeHeading = unit([toeAxis[0], 0, toeAxis[2]]);
      const toeXz = axpy(foot, toeHeading, Math.sqrt(0.17 ** 2 - (toeHeight - foot[1]) ** 2));
      f['toe' + side] = [toeXz[0], toeHeight, toeXz[2]];
    }
    for (const j in f) f[j] = f[j].map(round);
  });
  return { hand: 'R', forward: [idx ? -1 : 1, 0], frames: out };
}
function saveTracks(src) {
  if (src.some((a) => a.frames?.length !== 32 || a.good.some((x) => !x)))
    throw Error('Incomplete paired capture');
  const actors = src.map(clean);
  const pair = {
    source: 'https://archive.org/details/gov.ntis.ava20437vnb1',
    title: 'The Expandable Baton (1997) · VP-030-97',
    author: 'Federal Law Enforcement Training Center',
    license: 'CC0 1.0',
    start,
    duration: 30 / 29.97,
    hit: 9 / 15,
    actors,
    events: [{ t: 9 / 15, kind: 'guard', by: 0 }],
  };
  const quality = {
    archiveFile: 'gov.ntis.ava20437vnb1.cut_512kb.mp4',
    licenseURL: 'https://creativecommons.org/publicdomain/zero/1.0/',
    sourceFPS: 29.97,
    sampledFrames: count,
    independentTimes: 16,
    // Approximate initial spacing from projected hip centroids at 0.0075 m/px.
    nominalStartSeparationM: 1.43625,
    pelvisSeparationM: actors[0].frames.map((f, k) =>
      round(1.43625 + actors[1].frames[k].pelvis[0] - f.pelvis[0]),
    ),
    frameIndex0: 13639,
    stride: 2,
    contactTime: start + 18 / 29.97,
    contactIndex0: 9,
    actors: actors.map(({ frames }, i) => {
      const a = src[i],
        vel = [];
      const keySize = Object.keys(frames[0]).length;
      for (const [k, f] of frames.entries())
        for (const [joint, p] of Object.entries(f)) {
          if (keySize !== 16 || !Array.isArray(p) || p.length !== 3 || !p.every(Number.isFinite))
            throw Error('Invalid joint: ' + joint);
          if (k) vel.push(distance(p, frames[k - 1][joint]));
        }
      const rightWrist = a.track.map((t) => t.image[16].visibility);
      const planted = i ? 'footL' : 'footR';
      const minToe = Math.min(...frames.flatMap((f) => [f.toeL[1], f.toeR[1]]));
      const drift = Math.max(...frames.map((f) => distance(f[planted], frames[0][planted])));
      const err = Math.max(
        ...frames.flatMap((f) =>
          ['L', 'R'].flatMap((side) =>
            [
              ['shoulder', 'elbow', 0.288],
              ['elbow', 'hand', 0.255],
              ['hip', 'knee', 0.412],
              ['knee', 'foot', 0.407],
              ['foot', 'toe', 0.17],
            ].map(([a, b, length]) => Math.abs(distance(f[a + side], f[b + side]) - length)),
          ),
        ),
      );
      if (minToe < 0 || drift > 0.002 || err > 0.001 || Math.max(...vel) > 0.22)
        throw Error('Pose quality regression');

      return {
        measurable: a.good.filter(Boolean).length,
        rawRightWristVisibilityMean: round(rightWrist.reduce((x, y) => x + y, 0) / count),
        rawRightWristVisibilityMin: round(Math.min(...rightWrist)),
        manualXY: i ? ['elbowR', 'handR'] : ['elbowL', 'handL'],
        planted,
        maxPlantedDriftM: round(drift),
        minToeYM: round(minToe),
        maxLimbErrorM: round(err),
        maxJointStepM: round(Math.max(...vel)),
        pelvisTravelX: round(frames.at(-1).pelvis[0] - frames[0].pelvis[0]),
      };
    }),
  };
  fs.writeFileSync('pair.json', JSON.stringify(pair) + '\n');
  fs.writeFileSync('quality.json', JSON.stringify(quality, null, 2) + '\n');
  console.log(quality);
}
