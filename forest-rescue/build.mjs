import { build } from 'esbuild';
import { readFileSync as read, writeFileSync as write, readdirSync } from 'node:fs';
const dev = process.argv.includes('--preview');
const bundle = (
  await build({
    entryPoints: ['src/main.js'],
    bundle: true,
    write: false,
    minify: !dev,
    target: 'es2020',
    define: { __CHECK__: JSON.stringify(dev) },
  })
).outputFiles[0].text.replace(/[ \t]+$/gm, '');
const template = read('src/shell.html', 'utf8'),
  css = read('src/game.css', 'utf8');
const embedded = {};
for (let name of readdirSync('assets')) {
  const mime = { png: 'image/png', webp: 'image/webp', mp3: 'audio/mpeg' }[name.split('.').pop()];
  if (mime) embedded[name] = 'data:' + mime + ';base64,' + read('assets/' + name).toString('base64');
}
const license = read('node_modules/three/LICENSE', 'utf8');
function page(files) {
  const script = '/* ' + license + ' */\nconst EMBED=' + JSON.stringify(files) + ';\n' + bundle;
  return template
    .replace('/*STYLE*/', () => css)
    .replace('/*SCRIPT*/', () => script.replace(/<\/script/gi, '<\\/script'));
}

// Pages loads each map on demand. The downloadable edition works via file://.
if (dev) write('preview.html', page(embedded));
else {
  write('index.html', page({}));
  write('森林发条救援.html', page(embedded));
}
