import { build } from 'esbuild'
import fs from 'node:fs'
const glbs = ['flora', 'hero', 'reef', 'camp', 'diver', 'voyage'].map((n) =>
  fs.readFileSync('models/' + n + '.glb', 'base64'),
)
const result = await build({
  entryPoints: ['src/game.mjs'],
  bundle: true,
  write: false,
  minify: true,
  format: 'iife',
  plugins: [
    {
      name: 'inline-models',
      setup(b) {
        b.onResolve({ filter: /^glbs$/ }, () => ({ path: 'glbs', namespace: 'glbs' }))
        b.onLoad({ filter: /.*/, namespace: 'glbs' }, () => ({
          contents: 'export default ' + JSON.stringify(glbs),
        }))
      },
    },
  ],
})
const src = fs
  .readFileSync('src/index.html', 'utf8')
  .replace('/*STYLE*/', () => fs.readFileSync('src/ui.css', 'utf8'))
  .replace('/*MAIN*/', () => result.outputFiles[0].text.replaceAll('</script>', '<\\/script>'))
fs.writeFileSync(
  'index.html',
  src.replace(/[ \t]+$/gm, '') + '\n<!--\nThree.js\n' + fs.readFileSync('THREE-LICENSE.txt', 'utf8') + '\n-->',
)
