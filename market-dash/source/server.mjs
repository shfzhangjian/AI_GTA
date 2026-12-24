import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
await import('./build.mjs')
process.argv[1]=fileURLToPath(new URL('./dist/局域网联机/server.cjs',import.meta.url))
await import('./dist/局域网联机/server.cjs')
