// 打包成可直接双击的单文件：羌塘无人区.html
import * as esbuild from 'esbuild';
import { existsSync } from 'node:fs';
import { readdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const at = (...p) => path.join(root, ...p);
const OUT = '羌塘无人区.html';

const MIME = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
  '.gif': 'image/gif', '.avif': 'image/avif', '.svg': 'image/svg+xml',
};

// import assets from 'game-assets' => { 'sky.webp': 'data:image/webp;base64,...', ... }
const gameAssets = {
  name: 'game-assets',
  setup(build) {
    build.onResolve({ filter: /^game-assets$/ }, () => ({ path: 'game-assets', namespace: 'game-assets' }));
    build.onLoad({ filter: /.*/, namespace: 'game-assets' }, async () => {
      const dir = at('assets');
      const names = (await readdir(dir, { withFileTypes: true }))
        .filter((e) => e.isFile() && !e.name.startsWith('.') && MIME[path.extname(e.name).toLowerCase()])
        .map((e) => e.name)
        .sort();
      if (!names.includes('sky.webp')) throw new Error('缺少雪山全景 assets/sky.webp，未生成离线版');
      const dict = {};
      for (const name of names) {
        const data = await readFile(path.join(dir, name));
        dict[name] = `data:${MIME[path.extname(name).toLowerCase()]};base64,${data.toString('base64')}`;
      }
      return { contents: `export default ${JSON.stringify(dict)};`, loader: 'js' };
    });
  },
};

// 防止内联内容提前结束 <script>/<style>，或让 HTML 解析器进入注释状态
const safeScript = (code) => code.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '\\x3C!--');
const safeStyle = (css) => css.replace(/<\/(style)/gi, '<\\/$1');
const safeComment = (text) => text.replace(/--/g, '- -');

async function licenses(inputs) {
  // three 一定附带；其余按实际打进包里的依赖收集
  const packages = new Set(['three']);
  for (const input of Object.keys(inputs)) {
    const match = input.match(/.*node_modules\/((?:@[^/]+\/)?[^/]+)\//);
    if (match) packages.add(match[1]);
  }
  const blocks = [];
  for (const name of [...packages].sort()) {
    const dir = at('node_modules', name);
    const file = ['LICENSE', 'LICENSE.md', 'LICENSE.txt', 'license'].find((f) => existsSync(path.join(dir, f)));
    if (!file) throw new Error(`找不到依赖 ${name} 的 license 文件`);
    const { version } = JSON.parse(await readFile(path.join(dir, 'package.json'), 'utf8'));
    blocks.push(`${name} ${version}\n\n${(await readFile(path.join(dir, file), 'utf8')).trim()}`);
  }
  return blocks.join('\n\n');
}

const common = { absWorkingDir: root, bundle: true, write: false, minify: true, charset: 'utf8', logLevel: 'warning' };

const js = await esbuild.build({
  ...common,
  entryPoints: ['main.js'],
  format: 'iife',
  platform: 'browser',
  target: 'es2022',
  legalComments: 'inline',
  metafile: true,
  outfile: 'bundle.js',
  plugins: [gameAssets],
});

// style.css 里若用 url() 引图片，也一并内联
const css = await esbuild.build({
  ...common,
  entryPoints: ['style.css'],
  outfile: 'bundle.css',
  loader: Object.fromEntries([...Object.keys(MIME), '.woff', '.woff2', '.ttf'].map((ext) => [ext, 'dataurl'])),
});

const template = await readFile(at('index.html'), 'utf8');
for (const mark of ['/*BUNDLE*/', '/*STYLE*/']) {
  const count = template.split(mark).length - 1;
  if (count !== 1) throw new Error(`index.html 中 ${mark} 应恰好出现 1 次，实际 ${count} 次`);
}

const parts = {
  BUNDLE: safeScript(js.outputFiles[0].text),
  STYLE: safeStyle(css.outputFiles[0].text),
};
// 单次替换 + 函数返回值：内容里的 $& 或占位符不会被二次处理
let html = template.replace(/\/\*(BUNDLE|STYLE)\*\//g, (_, key) => parts[key]);

const notice = `<!--
Credits
- sky.webp: "Everestpanoram.jpg" by W. Mason Fuller (public domain), Kloppenheim 06 and Kloofendal 48d Partly Cloudy (Poly Haven, CC0).
- Ground textures: dry_ground_rocks, rocky_trail, gravelly_sand, cliff_side, brown_mud_rocks_01 (Poly Haven, CC0).

Third-party licenses

${safeComment(await licenses(js.metafile.inputs))}
-->`;

const doctype = html.match(/^\uFEFF?\s*<!doctype[^>]*>/i);
html = doctype
  ? `${doctype[0]}\n${notice}${html.slice(doctype[0].length)}`
  : `<!doctype html>\n${notice}\n${html}`;

await writeFile(at(`${OUT}.tmp`), html);
await rename(at(`${OUT}.tmp`), at(OUT));
console.log(`已生成 ${OUT}（${(Buffer.byteLength(html) / 1048576).toFixed(2)} MB）`);
