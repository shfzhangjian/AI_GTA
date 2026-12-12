// Keep the shipped relay runnable without node_modules. Rebuild with npm run vendor.
import { build } from 'esbuild'
import { readFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const base=fileURLToPath(new URL('.',import.meta.url))
const license=await readFile(base+'node_modules/ws/LICENSE','utf8')
const pkg=JSON.parse(await readFile(base+'node_modules/ws/package.json','utf8'))
await mkdir(base+'vendor',{recursive:true})
await build({
  absWorkingDir:base,entryPoints:['node_modules/ws/lib/websocket-server.js'],
  outfile:'vendor/ws.cjs',platform:'node',format:'cjs',target:'node22',
  bundle:true,minify:true,legalComments:'none',
  define:{'process.env.WS_NO_BUFFER_UTIL':'true','process.env.WS_NO_UTF_8_VALIDATE':'true'},
  banner:{js:'/*! ws '+pkg.version+'\n'+license+'*/'}
})
