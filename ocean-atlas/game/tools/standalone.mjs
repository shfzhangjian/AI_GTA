// Run after npm run build. Produces a single offline copy of the Vite build.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { dirname, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const dist = join(root, 'dist')
const destination = join(root, '远洋纪元.html')
const types = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.avif': 'image/avif',
  '.glb': 'model/gltf-binary',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
}
function pack(path) {
  const type = types[extname(path).toLowerCase()]
  if (!type) throw new Error('Unknown asset type: ' + path)
  return [type, readFileSync(path, 'base64')]
}

const assets = {}
for (const directory of ['models', 'earth']) {
  for (const name of readdirSync(join(dist, directory)).sort()) {
    if (name.startsWith('.')) continue
    const key = directory + '/' + name
    assets[key] = pack(join(dist, key))
  }
}
const read = (path) => readFileSync(path, 'utf8')
const fromDist = (url) => resolve(dist, url.replace(/^\//, ''))
let html = read(join(dist, 'index.html'))
let count = 0
html = html.replace(/<script\b[^>]*\bsrc="([^"]+)"[^>]*>\s*<\/script>/gi, (_, src) => {
  const code = read(fromDist(src))
  if (!code.includes('atlas-offline-assets')) {
    throw new Error('Missing offline hook. Rebuild the game with npm run build first.')
  }
  count++
  return '<script type="module">' + code.replace(/[ \t]+$/gm, '').replace(/<\/script/gi, '<\\/script') + '</script>'
})
if (count !== 1) throw new Error('Expected a single Vite entry script')
html = html.replace(/<link\b(?=[^>]*rel="stylesheet")[^>]*href="([^"]+)"[^>]*>/gi, (_, href) => {
  const path = fromDist(href)
  const css = read(path).replace(/url\(\s*(['"]?)([^"')]+)\1\s*\)/gi, (source, quote, url) => {
    if (url.startsWith('data:') || url.startsWith('#')) return source
    const file = decodeURIComponent(url.split(/[?#]/)[0])
    const [mime, data] = pack(file.startsWith('/') ? fromDist(file) : resolve(dirname(path), file))
    return 'url("data:' + mime + ';base64,' + data + '")'
  })
  return '<style>' + css + '</style>'
})
// Inline modules defer until parsing completes, so JSON can follow the UI.
const json = JSON.stringify(assets).replaceAll('<', '\\u003c')
html = html.replace(
  '</body>',
  () => '<script type="application/json" id="atlas-offline-assets">' + json + '</script>\n</body>'
)
writeFileSync(destination, html)
console.log(
  '远洋纪元.html  ' +
    (Buffer.byteLength(html) / 1048576).toFixed(1) +
    ' MiB  (' +
    Object.keys(assets).length +
    ' embedded 3D models and textures)'
)
