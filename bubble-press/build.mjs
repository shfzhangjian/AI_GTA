// The output is a portable page. All assets, including audio, stay local.
import {readFileSync, writeFileSync, existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const read = f => readFileSync(f, 'utf8');
const uri = (file, type) => 'data:' + type + ';base64,' + readFileSync('assets/' + file).toString('base64');
const resources = {
  film: uri('film.png', 'image/png'),
  pockets: uri('pockets.png', 'image/png'),
  shapes: uri('shapes.png', 'image/png'),
  font: uri('digits.woff2', 'font/woff2'),
  license: read('assets/OFL.txt'),
  styles: read('src/style.css'),
  audio: existsSync('src/audio.js') ? read('src/audio.js') : '',
  render: read('src/render.js'),
  modes: read('src/modes.js'),
  game: read('src/game.js').replace('/*@@modes@@*/','@@modes@@')
};
const insert = (html) => html.replace(/@@(\w+)@@/g, (_, name) => {
  if (!(name in resources)) throw Error(name);
  return insert(resources[name]);
});
const page = insert(read('src/page.html'));
writeFileSync('index.html', page);
console.log('index.html', (Buffer.byteLength(page) / (1024 * 1024)).toFixed(2), 'MiB');
