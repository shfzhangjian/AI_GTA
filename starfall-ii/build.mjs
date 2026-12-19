import fs from 'node:fs'
import zlib from 'node:zlib'
import { build } from 'esbuild'
// Keep a single copy of the models in the playable page. Recover them on a
// fresh checkout, preserving any GLB files already exported from Blender.
const modelDir = './public/models'
const modelCount = 46
fs.mkdirSync(modelDir, { recursive: true })
if (fs.readdirSync(modelDir).filter(name => name.endsWith('.glb')).length < modelCount) {
  const page = fs.readFileSync('index.html', 'utf8')
  const embedded = JSON.parse(page.split('window.RES=', 2)[1].split(';', 1)[0])
  for (const [key, packed] of Object.entries(embedded)) {
    if (!/^[a-z0-9-]+$/.test(key)) throw new Error('Unexpected model name')
    const file = modelDir + '/' + key + '.glb'
    if (!fs.existsSync(file)) fs.writeFileSync(file, zlib.gunzipSync(Buffer.from(packed,'base64')))
  }
}
const assets = {}
for (let file of fs.readdirSync('./public/models')) {
  if (file.endsWith('.glb'))
    assets[file.slice(0, -4)] = zlib
      .gzipSync(fs.readFileSync('./public/models/' + file), { level: 6 })
      .toString('base64')
}
if (Object.keys(assets).length !== modelCount) throw new Error('Expected 46 GLB files')
const qa = process.argv.includes('--qa')
const input = qa
  ? {
      stdin: {
        contents:
          fs.readFileSync('src/main.js', 'utf8').replaceAll('requestAnimationFrame(frame)', 'void 0') +
          '\n' +
          fs.readFileSync('tests/lab.js', 'utf8'),
        resolveDir: process.cwd() + '/src',
      },
    }
  : { entryPoints: ['src/main.js'] }
const js = await build({
  ...input,
  bundle: true,
  write: false,
  target: 'es2022',
  minify: true,
  legalComments: 'inline',
})
const page = fs
  .readFileSync('template.html', 'utf8')
  .replace('<head>', '<head>\n<!-- ' + fs.readFileSync('NOTICES.txt', 'utf8') + ' -->')
  .replace('/*STYLE*/', () => fs.readFileSync('./src/design.css','utf8')+fs.readFileSync('src/party.css','utf8'))
  .replace(
    '/*BUNDLE*/',
    () =>
      'window.RES=' +
      JSON.stringify(assets) +
      ';\n' +
      js.outputFiles[0].text.replaceAll('</script', '<\\/script'),
  )
fs.writeFileSync(qa ? '/tmp/starfall2-lab.html' : 'index.html', page)
console.log(
  'Bundled',
  Object.keys(assets).length,
  'models.',
  (Buffer.byteLength(page) / 1048576).toFixed(2),
  'MiB.',
)
if(!qa)await build({entryPoints:['online/launch.mjs'],bundle:true,platform:'node',format:'cjs',target:'node20',outfile:'lan.cjs',external:['bufferutil','utf-8-validate'],banner:{js:'/* '+fs.readFileSync('node_modules/ws/LICENSE','utf8')+' */'}})
