// Publish the web bundle and the independently downloadable offline edition.
// Reuse the source textures and GLBs under game/public instead of copying them.
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const project = fileURLToPath(new URL('../', import.meta.url))
const read = (asset) => readFileSync(resolve(project, 'dist', asset), 'utf8')
let html = read('index.html')
html = html.replace('<head>', '<head>\n    <base href="./game/public/">')
html = html.replace(
  /<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/,
  (_, file) => '<script type="module">' + read(file).replace(/[ \t]+$/gm, '').replace(/<\/script/gi, '<\\/script') + '</script>'
)
html = html.replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/, (_, file) => {
  const css = read(file).replace(/url\(([^)]+)\)/g, (match, url) => {
    if (url.startsWith('data:')) return match
    const name = basename(url.replace(/['"]/g, '')).replace(/-[\w-]{8}(?=\.[a-z]+$)/, '')
    const source = resolve(project, 'public/art', name)
    if (!readFileSync(source).equals(readFileSync(resolve(project, 'dist/assets', basename(url))))) {
      throw Error('Mismatched artwork ' + name)
    }
    return 'url(./art/' + name + ')'
  })
  return '<style>' + css + '</style>'
})
if (!html.includes('atlas-offline-assets') || !html.includes('url(./art/'))
  throw Error('Unexpected build format')
writeFileSync(resolve(project, '../index.html'), html)
copyFileSync(resolve(project, '远洋纪元.html'), resolve(project, '../远洋纪元.html'))
console.log('Published the web entry and offline game in ocean-atlas/')
