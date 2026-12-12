import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

// Keep the ordinary Vite site. Also produce a self-contained copy for file://
// without CORS-sensitive module imports or a requirement to install Node.
const read = (name) => readFileSync(join('dist', name), 'utf8')
const license = readFileSync('node_modules/three/LICENSE', 'utf8')
let html = read('index.html')
html = html.replace(
  /<script type="module" crossorigin src="([^"]+)"><\/script>/,
  (_, file) =>
    '<script type="module">\n/* Three.js\n' +
    license +
    '*/\n' +
    read(file).replace(/<\/script/gi, '<\\/script') +
    '\n</script>',
)
html = html.replace(
  /<link rel="stylesheet" crossorigin href="([^"]+)">/,
  (_, file) => '<style>' + read(file) + '</style>',
)
html = html.replaceAll(
  /\.\/assets\/orbit-[\w-]+\.svg/g,
  (file) => 'data:image/svg+xml;base64,' + Buffer.from(read(file)).toString('base64'),
)
if (html.includes('./assets/')) throw new Error('Unbundled URL in offline copy')
// The embedded Three.js shader chunks contain some mixed indentation and line-end spaces.
html = html.replace(/[ \t]+$/gm, '').replace(/^ +\t/gm, '\t')
writeFileSync('dist/Starfall.html', html)
if (process.argv.includes('--pages')) writeFileSync('../index.html', html)
console.log('Offline HTML ready in dist/Starfall.html')
