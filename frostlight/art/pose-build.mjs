// Rebuild the optional offline MediaPipe module after npm install.
import {build} from 'esbuild'
import {copyFile,mkdir} from 'node:fs/promises'
const out='public/pose/'
const dep='node_modules/@mediapipe/tasks-vision/'
await mkdir(out,{recursive:true})
for(const f of ['LICENSE','NOTICE','wasm/vision_wasm_module_internal.js','wasm/vision_wasm_module_internal.wasm'])
  await copyFile(dep+f,out+f.split('/').pop())
await build({entryPoints:['src/livepose.js'],bundle:true,minify:true,format:'esm',outfile:out+'live.js'})
