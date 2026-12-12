import * as esbuild from 'esbuild';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const bundle = await esbuild.build({
  entryPoints: ['src/main.js'],
  bundle: true,
  minify: true,
  write: false,
  format: 'iife',
  target: 'es2020',
  legalComments: 'inline',
});
const files = fs
  .readdirSync('src')
  .filter((x) => /\.(js|html)$/.test(x))
  .map((f) => fs.readFileSync('src/' + f, 'utf8'))
  .join('');
const glyphs = Array.from(new Set(files.match(/[^\x00-\x7f]/gu))).join('');
const fonts = 'node_modules/@fontsource/';
for (const [name, file, chars, wt] of [
  ['title', 'zcool-kuaile', '星糖跑酷', 400],
  ['bold', 'noto-sans-sc', glyphs, 900],
]) {
  const output = 'public/' + name + '.woff';
  try {
    execFileSync('pyftsubset', [
      fonts + file + '/files/' + file + '-chinese-simplified-' + wt + '-normal.woff',
      '--flavor=woff',
      '--text=' + chars,
      '--output-file=' + output,
    ]);
  } catch (e) {
    if (!fs.existsSync(output)) throw e;
    console.warn('Reusing packaged ' + name + ' font');
  }
}
const data = (file) => fs.readFileSync(file).toString('base64');
const style = fs
  .readFileSync('src/style.css', 'utf8')
  .replaceAll('FREDOKA_DATA', data(fonts + 'fredoka/files/fredoka-latin-700-normal.woff2'))
  .replaceAll('TITLE_DATA', data('public/title.woff'))
  .replaceAll('BOLD_DATA', data('public/bold.woff'));
const assets = Object.fromEntries(['props', 'animals'].map((n) => [n, data('public/' + n + '.glb')]));
const attribution = ['three', '@fontsource/noto-sans-sc', '@fontsource/zcool-kuaile', '@fontsource/fredoka']
  .map((name) => name + '\n' + fs.readFileSync('node_modules/' + name + '/LICENSE', 'utf8'))
  .join('\n');
fs.writeFileSync('THIRD_PARTY.txt', attribution);
const html = fs
  .readFileSync('src/index.html', 'utf8')
  .replace('</head>', () => '<script type="text/plain" id="licenses">' + attribution + '</script></head>')
  .replace('/*STYLE*/', () => style)
  .replace(
    '/*SCRIPT*/',
    () =>
      'window.models=' +
      JSON.stringify(assets) +
      ';' +
      bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script'),
  );
fs.writeFileSync('index.html', html.replace(/[ \t]+$/gm, ''));
console.log('Built standalone index.html (' + (html.length / 1048576).toFixed(2) + ' MB)');
