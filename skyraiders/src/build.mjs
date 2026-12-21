import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const src = p => path.join(here, 'src', p);
const read = p => fs.readFileSync(p, 'utf8');
const b64 = p => fs.readFileSync(p).toString('base64');

/* ---------- fonts ---------- */
const FONTS = [
  ['Bangers', 'normal', 400, 'bangers.woff2'],
  ['Barlow Condensed', 'normal', 600, 'barlow600.woff2'],
  ['Barlow Condensed', 'normal', 700, 'barlow700.woff2'],
  ['Barlow Condensed', 'normal', 800, 'barlow800.woff2'],
  ['Barlow Condensed', 'italic', 800, 'barlow800i.woff2'],
];
let fontCss = '';
for (const [fam, style, weight, file] of FONTS) {
  fontCss += `@font-face{font-family:'${fam}';font-style:${style};font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${b64(path.join(here, 'fonts', file))}) format('woff2');}\n`;
}

/* ---------- css ---------- */
const css = read(src('style.css'));

/* ---------- js ---------- */
const JS_FILES = ['01_data.js', '02_assets.js', '03_models.js', '04_world.js', '05_audio.js', '06_game.js', '07_ui.js', '08_hud.js'];
const gameJs = JS_FILES.map(f => `/* ===== ${f} ===== */\n` + read(src(f))).join('\n');

const threePath = path.join(here, 'node_modules', 'three', 'build', 'three.min.js');
let threeJs = read(threePath);
// guard against accidental script termination sequences
const safe = s => s.replace(/<\/script/gi, '<\\/script');
threeJs = safe(threeJs);
const gameSafe = safe(gameJs);

let html = read(src('template.html'));
const inject = (marker, text) => {
  const i = html.indexOf(marker);
  if (i < 0) throw new Error('missing marker ' + marker);
  html = html.slice(0, i) + text + html.slice(i + marker.length);
};
inject('/*__FONTS__*/', fontCss);
inject('/*__CSS__*/', css);
inject('/*__THREE__*/', threeJs);
inject('/*__GAME__*/', gameSafe);
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
inject('/*__LIC_THREE__*/', esc(read(path.join(here, 'node_modules', 'three', 'LICENSE')).trim()));
inject('/*__LIC_BANGERS__*/', esc(read(path.join(here, 'fonts', 'OFL-Bangers.txt')).trim()));
inject('/*__LIC_BARLOW__*/', esc(read(path.join(here, 'fonts', 'OFL-BarlowCondensed.txt')).trim()));

const outArg = process.argv[2];
const out = outArg ? path.resolve(outArg) : path.resolve(here, '..', '..', 'skyraiders', 'index.html');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html, 'utf8');
console.log('built', out, (html.length / 1024).toFixed(1) + ' KB');
