import {build} from 'esbuild'
import {copyFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'

const root=fileURLToPath(new URL('..',import.meta.url))
await build({
  absWorkingDir:root,
  entryPoints:['server/lan.cjs'],
  bundle:true,format:'cjs',platform:'node',target:'node20',
  define:{'process.env.WS_NO_BUFFER_UTIL':'true','process.env.WS_NO_UTF_8_VALIDATE':'true'},
  outfile:'play/lan.cjs',
  banner:{js:'// Aurora Bay LAN. Built from server/lan.cjs. Includes ws, see WS-LICENSE.txt.'}
})
await copyFile(new URL('../node_modules/ws/LICENSE',import.meta.url),new URL('../play/WS-LICENSE.txt',import.meta.url))
