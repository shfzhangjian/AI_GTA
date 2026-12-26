const fs = require('node:fs');
process.chdir(__dirname);
const read = (f) => fs.readFileSync(f, 'utf8');
const bundle = (kind) =>
  require('esbuild').buildSync({
    entryPoints: ['src/lab.js'],
    bundle: true,
    format: 'iife',
    minify: true,
    write: false,
    target: 'es2022',
    outdir: 'work/web',
    assetNames: 'vendor/mediapipe/[name]',
    loader: { '.bin': kind, '.wasm': kind, '.task': kind },
  });
const credits = ['assets/THREE-LICENSE.txt', 'vendor/mediapipe/NOTICE.txt', 'vendor/mediapipe/LICENSE.txt']
  .map(read)
  .join('\n');
const game = fs.readFileSync('../白板幸存者.html').toString('base64');
const make = (build) =>
  read('src/layout.html')
    .replace('/*STYLE*/', () => read('src/style.css'))
    .replace('/*BUNDLE*/', () =>
      build.outputFiles
        .find((f) => f.path.endsWith('/lab.js') || f.path.endsWith('\\lab.js'))
        .text.replace(/<\/script/gi, '<\\/script'),
    ) +
  '\n<!--\n' +
  credits.replaceAll('-->', '-- >') +
  '\n-->\n';
const html = make(bundle('dataurl'));
const out = '机关武者-动作对比.html';
fs.writeFileSync(
  out,
  html.replace('/*GAME*/', () => game),
);
if (process.argv.includes('--web')) {
  const web = make(bundle('file')).replace('/*GAME*/', '').replace(/[ \t]+$/gm,'');
  fs.mkdirSync('work/web', { recursive: true });
  fs.writeFileSync('work/web/index.html', web);
  console.log('Web', Buffer.byteLength(web));
}
console.log(out, fs.statSync(out).size);
