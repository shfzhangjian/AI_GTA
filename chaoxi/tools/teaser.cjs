// 30 fps EDL. Each entry references captured frames and the simultaneously rendered game mix.
const fs = require('node:fs'),
  cp = require('node:child_process'),
  path = require('node:path'),
  { chromium } = require('playwright');
process.chdir(path.join(__dirname, '..'));
const edit = [
  ['deck', 5, 39],
  ['sea', 39, 78],
  ['night', 28, 108],
  ['shanghai', 6, 111],
  ['line', 98, 75],
  ['line', 203, 42],
  ['tank', 22, 51],
  ['tank', 94, 60],
  ['hill', 13, 81],
  ['hill', 154, 54],
  ['rush', 8, 102],
  ['archive', 24, 99],
];
const signs = [
  [0, 3.62, '1894   /   09', '黄海海战'],
  [3.95, 7.32, '1933   /   03', '喜峰口'],
  [7.55, 10.89, '1937   /   08', '淞沪会战'],
  [18.86, 21.36, '1937   /   09', '平型关'],
  [23.35, 26.44, '1937   /   10', '四行仓库'],
  [26.82, 29.91, '1945   /   09', '南京总受降'],
  [27.42, 29.96],
];
const dir = '.reel/';
async function titles() {
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH ||
      'C:/Program Files/Google/Chrome/Application/chrome.exe',
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1920, height: 1080 },
    });
    await page.goto(
      require('node:url').pathToFileURL(path.resolve('index.html')).href,
    );
    await page.evaluate(() => {
      document.body.innerHTML = '';
    });
    await page.addStyleTag({
      content: `
 html,body{margin:0!important;padding:0!important;background:transparent!important}
 #plate{position:relative;width:850px;height:250px;display:block}
 #plate:before{position:absolute;content:'';inset:0;background:radial-gradient(ellipse 64% 95% at 20% 64%,#10121189,transparent)}
 #plate div{position:absolute;left:94px;top:75px;text-shadow:0 2px 14px #090c0d,0 1px 4px #090c0d}
 #plate div span{display:flex;gap:18px;align-items:center;font:600 24px Georgia;letter-spacing:5px;color:#f6d69a;white-space:pre}
 #plate div span:before{content:'';display:inline-block;height:2px;width:48px;background:#e6c38d}
 #plate strong{font:64px/1.35 "Ma Shan Zheng",KaiTi,serif;letter-spacing:6px;color:#fff6e4}
 #endtitle {width:1920px;height:1080px;background:radial-gradient(ellipse,#07121982,#07121cd9);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff3da;text-shadow:0 6px 35px #000}
 #endtitle strong{font:210px/1.22 "Ma Shan Zheng",KaiTi,serif;letter-spacing:22px;padding-left:22px}
 #endtitle span{font:44px/1.5 SimSun,serif;font-weight:600;letter-spacing:22px;padding-left:22px;color:#e2c38d}
 #endtitle small{font:23px Georgia;letter-spacing:9px;color:#e9dfca;padding-top:36px}
 `,
    });
    for (let [i, s] of signs.entries()) {
      await page.evaluate(async (s) => {
        document.body.innerHTML =
          s.length === 2
            ? '<div id="endtitle"><strong>潮汐</strong><span>山河纪事</span><small>1894 — 1945</small></div>'
            : '<div id="plate"><div><span>' +
              s[2] +
              '</span><strong>' +
              s[3] +
              '</strong></div></div>';
        await document.fonts.ready;
      }, s);
      await page.screenshot({
        omitBackground: true,
        path: dir + 'label' + i + '.png',
        clip:
          s.length === 2 ? undefined : { x: 0, y: 0, width: 850, height: 250 },
      });
    }
  } finally {
    await browser.close();
  }
}
async function cut() {
  await titles();
  let fx = [],
    n = 0;
  const jpg = fs.openSync(dir + 'ed.mjpg', 'w');
  try {
    for (let [name, start, count] of edit) {
      const p = dir + name + '-1920-30/';
      let sound = fs
        .readFileSync(p + 'game.pcm')
        .subarray(start * 6400, (start + count) * 6400);
      if (sound.length !== count * 6400) throw Error('Audio length ' + name);
      // Short ramps avoid discontinuities between takes.
      for (let i = 0; i < sound.length / 4; i++) {
        let gain = Math.min(1, i / 580, (count * 1600 - i) / 1580);
        if (gain < 1)
          for (let j of [0, 2]) {
            let off = i * 4 + j;
            sound.writeInt16LE(Math.round(sound.readInt16LE(off) * gain), off);
          }
      }
      fx.push(sound);
      for (let j = start; j < start + count; j++)
        fs.writeFileSync(
          jpg,
          fs.readFileSync(p + String(j).padStart(4, '0') + '.jpg'),
        );
      console.log('Take', name, start, count, n);
      n += count;
    }
  } finally {
    fs.closeSync(jpg);
  }
  if (n !== 900) throw Error('EDL ' + n);
  fs.writeFileSync(dir + 'fx.pcm', Buffer.concat(fx));
  let files = [
      '-framerate',
      '30',
      '-f',
      'mjpeg',
      '-i',
      dir + 'ed.mjpg',
      '-f',
      's16le',
      '-ar',
      '48000',
      '-ac',
      '2',
      '-i',
      dir + 'fx.pcm',
      '-i',
      'assets/ost.mp3',
    ],
    filters = [
      '[0:v]scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,eq=contrast=1.044:brightness=-0.007:saturation=1.1,unsharp=5:5:.24:5:5:0[v0]',
    ];
  for (let [i, [a, b]] of signs.entries()) {
    files.push(
      '-loop',
      '1',
      '-framerate',
      '30',
      '-i',
      dir + 'label' + i + '.png',
    );
    const title = i === signs.length - 1;
    filters.push(
      '[' +
        (i + 3) +
        ':v]format=rgba,fade=in:st=' +
        a +
        ':d=' +
        (title ? 0.45 : 0.16) +
        ':alpha=1,fade=out:st=' +
        (b - 0.24) +
        ':d=.24:alpha=1[plate' +
        i +
        ']',
    );
    filters.push(
      '[v' +
        i +
        '][plate' +
        i +
        ']overlay=x=0:y=' +
        (title ? 0 : 830) +
        ':shortest=1[v' +
        (i + 1) +
        ']',
    );
  }
  filters.push(
    '[v7]fade=in:st=0:d=0.2,fade=out:st=29.56:d=.44[vout]',
    '[2:a]asplit=2[score][tail]',
    '[score]atrim=start=81.02:end=107.96,asetpts=PTS-STARTPTS,volume=6dB,afade=in:d=0.16,afade=out:st=26.24:d=0.65[music]',
    '[tail]atrim=start=1.2:end=4.98,asetpts=PTS-STARTPTS,volume=4dB,afade=in:d=0.42,afade=out:st=2.77:d=0.9,adelay=26250:all=1[last]',
    '[1:a]volume=-1.3dB,afade=out:st=29.4:d=.58[game]',
    '[game][music][last]amix=inputs=3:duration=first:normalize=0,alimiter=limit=.94:level=0:latency=1,aresample=48000[out]',
  );
  const args = [
    '-hide_banner',
    '-loglevel',
    'error',
    '-y',
    ...files,
    '-filter_complex',
    filters.join(';').replaceAll('d=.', 'd=0.'),
    '-map',
    '[vout]',
    '-map',
    '[out]',
    '-t',
    '30',
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-crf',
    '17',
    '-pix_fmt',
    'yuv420p',
    '-colorspace',
    'bt709',
    '-color_primaries',
    'bt709',
    '-color_trc',
    'bt709',
    '-r',
    '30',
    '-c:a',
    'aac',
    '-b:a',
    '240k',
    '-movflags',
    '+faststart',
    '-metadata',
    'title=潮汐 · 山河纪事 | 实机精选',
    '潮汐-实机精选.mp4',
  ];
  cp.execFileSync('ffmpeg.exe', args, { windowsHide: true, stdio: 'inherit' });
  console.log('Finished', n);
}
cut().catch((e) => {
  console.error(e.message.slice(0, 260));
  process.exitCode = 1;
});
