// Run with Node.js 18+. The game itself needs no server, package or connection.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const read = (p) => readFileSync(p, 'utf8');
let html = read('index.html').replace(
  /<link rel="stylesheet" href="([^"]+)">/g,
  (_, path) => '<style>\n' + read(path) + '\n</style>',
);
html = html.replace(
  /<script src="(src\/.*?\.js)"><\/script>/g,
  (_, p) => '<script>\n' + read(p) + '\n</script>',
);
const mime = { jpg: 'image/jpeg', webp: 'image/webp', mp3: 'audio/mpeg' };
const data = (path) =>
  'data:' + mime[path.split('.').at(-1)] + ';base64,' + readFileSync(path).toString('base64');
const packs = {};
for (const file of ['companions.webp', 'title.webp', 'whiteboard.jpg', 'marks.mp3'])
  packs[file] = data('assets/' + file);
html = html
  .replace(/img\.src\s*=\s*['"]assets\/['"]\s*\+\s*name;/, 'img.src=pack[name];')
  .replaceAll("'assets/marks.mp3'", "pack['marks.mp3']")
  .replace('src="assets/title.webp"', 'id="logoArt"')
  .replace(
    /const sprites\s*=\s*\{\};/,
    () =>
      'const pack=' +
      JSON.stringify(packs) +
      ";\ndocument.getElementById('logoArt').src=pack['title.webp'];\nconst sprites={};",
  )
  .replace('src="assets/journey.mp3"', () => 'src="' + data('assets/journey.mp3') + '"');
if (html.includes('assets/')) throw Error('Unpacked assets');
new Function([...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n'));
writeFileSync('白板幸存者.html', html);
console.log('白板幸存者.html', Buffer.byteLength(html));

// The quick launch skips only the title. The ordinary game retains its prologue.
writeFileSync(
  '火柴人·三兵合演.html',
  html.replace('<head>', '<head><script>window.troupeStart=true;</script>'),
);
