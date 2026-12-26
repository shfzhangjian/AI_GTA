const fs = require('node:fs'),
  esbuild = require('esbuild');
process.chdir(__dirname);
const read = (p) => fs.readFileSync(p, 'utf8'),
  b64 = (p) => fs.readFileSync(p).toString('base64');
const main = esbuild.buildSync({
  entryPoints: ['src/main.js'],
  bundle: true,
  minify: true,
  format: 'iife',
  write: false,
  target: 'es2022',
}).outputFiles[0].text;
const models = {};
for (let f of fs.readdirSync('assets'))
  if (f.endsWith('.glb')) models[f.slice(0, -4)] = b64('assets/' + f);
for (const k of ['ost', 'foley', 'drive'])
  models[k] = b64('assets/' + k + '.mp3');
const font = 'node_modules/@fontsource/ma-shan-zheng/';
const data =
  read('data/campaigns.js') +
  '\n' +
  read('data/surrenders.js') +
  '\n' +
  read('data/milestones.js');
const needed = new Set(
  [
    ...('潮汐甲午黄海海战山河家族手记史料档案沈家多人联机已暂停再次挑战事件操作说明任务完成无法启动时间轴记录现场进入选择连接房间等待开局进行中' +
      [...data.matchAll(/"title":"(.*?)"/g)].map((m) => m[1]).join('')),
  ].map((c) => c.codePointAt(0)),
);
const fonts = [...read(font + '400.css').matchAll(/@font-face\s*\{[^}]*\}/g)]
  .map((m) => m[0])
  .filter((css) =>
    [...css.matchAll(/U\+([a-f0-9]+)(?:-([a-f0-9]+))?/gi)].some(([, a, b]) =>
      [...needed].some(
        (n) => n >= parseInt(a, 16) && n <= parseInt(b || a, 16),
      ),
    ),
  )
  .map((s) =>
    s.replace(
      /src: url\(\.\/(.*?\.woff2)\).*?;/,
      (_, f) =>
        'src:url(data:font/woff2;base64,' +
        b64(font + f) +
        ") format('woff2');",
    ),
  )
  .join('\n');
const css =
  fonts +
  '\n:root{--sea:url(data:image/webp;base64,' +
  b64('assets/sea.webp') +
  ');--chapters:url(data:image/webp;base64,' +
  b64('assets/chapters.webp') +
  ')}\n' +
  read('src/style.css');
const page = read('src/page.html')
  .replace('/*css*/', () => css)
  .replace('/*game*/', () =>
    (
      'const FILES=' +
      JSON.stringify(models) +
      ';\n' +
      data +
      '\n' +
      main
    ).replace(/<\/script/gi, '<\\/script'),
  );
const license =
  'Natural Earth physical vectors, public domain, https://www.naturalearthdata.com\n\n' +
  read('node_modules/three/LICENSE') +
  '\n' +
  read(font + 'LICENSE');
fs.writeFileSync('LICENSES.txt', license);
fs.writeFileSync(
  'index.html',
  page + '\n<!--\n' + license.replaceAll('--', '—') + '\n-->',
);
console.log(
  'Bundled',
  Object.keys(models).length - 3,
  'GLBs + 3 audio banks,',
  fs.statSync('index.html').size,
  'bytes',
);
