import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'

// Pages serves the catalog and this game from a subdirectory, without the LAN server.
const html=(await readFile('public/index.html','utf8'))
 .replace('<html lang="zh-CN">','<html lang="zh-CN" data-trial>')
 .replace(/<script type="importmap">.*?<\/script>/,'')
 .replaceAll('href="/','href="./public/')
 .replace('src="/game.mjs"','src="./public/rush.js"')
if(!html.includes('data-trial')||!html.includes('./public/rush.js'))throw Error('Check the static entry point')
await build({entryPoints:['public/game.mjs'],outfile:'public/rush.js',bundle:true,format:'esm',minify:true,target:'es2020',legalComments:'inline'})
await writeFile('index.html',html)
