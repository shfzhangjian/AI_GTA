import {stations} from './src/lines.js'
// Run "node offline.mjs" to regenerate the double-clickable, serverless edition.
import { build } from 'esbuild'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'

const root = fileURLToPath(new URL('.', import.meta.url))
const output = join(root, 'release', '芯片大亨.html')
const template = await readFile(join(root, 'dev.html'), 'utf8')
const entryTag = /<script\b[^>]*\bsrc=["'](?:\.\/|\/)?src\/main\.js["'][^>]*>\s*<\/script>/i
if (!entryTag.test(template) || !template.includes('</head>')) {
  throw new Error('Expected dev.html to include the src/main.js entry script and a head element')
}

const { outputFiles } = await build({
  absWorkingDir: root,
  entryPoints: ['src/main.js'],
  outfile: 'release/main.js',
  write: false,
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  charset: 'utf8',
  minify: true,
  legalComments: 'inline',
  supported: { 'inline-script': true, 'inline-style': true },
  loader: Object.fromEntries(['png', 'webp', 'jpg', 'jpeg', 'svg', 'woff', 'woff2', 'ttf']
    .map(extension => ['.' + extension, 'dataurl']))
})
const js = outputFiles.find(f => f.path.endsWith('.js')).text
const css = outputFiles.find(f => f.path.endsWith('.css'))?.text

// The Pages build shares the source GLBs. Only load a workstation when
// its department opens, instead of embedding every machine in the first page.
const web = template
  .replace('</head>', () => css ? `<style>${css}</style>\n</head>` : '</head>')
  .replace(entryTag, () => `<script type="module">\n${js}\n</script>`)

const index = join(root, 'index.html')
await writeFile(index, web)
console.log(`Wrote ${index} for GitHub Pages`)

// This list mirrors loadModels() in campus.js. Missing GLBs must fail at build time.
const keys = ['design', 'silicon', 'fab', 'pack', 'storage', 'research', 'truck', 'car', 'semi', 'van', 'cleanroom', ...stations.filter(d=>d.model.startsWith('st-')).map(d=>d.model)]
const models = Object.fromEntries(await Promise.all(keys.map(async key => {
  const bytes = await readFile(join(root, 'public', 'models', key + '.glb'))
  if (bytes.toString('ascii', 0, 4) !== 'glTF' || bytes.readUInt32LE(8) !== bytes.length) {
    throw new Error('Invalid GLB file for ' + key)
  }
  return [key, bytes.toString('base64')]
})))

const html = template
  .replace('</head>', () => css ? `<style>${css}</style>\n</head>` : '</head>')
  .replace(entryTag, () => `<script>window.MODELS=${JSON.stringify(models)}</script>\n<script type="module">\n${js}\n</script>`)
await mkdir(join(root, 'release'), {recursive: true})
await writeFile(output, html)
console.log(`Wrote ${output} (${(Buffer.byteLength(html) / 1048576).toFixed(2)} MiB, ${keys.length} models)`)
