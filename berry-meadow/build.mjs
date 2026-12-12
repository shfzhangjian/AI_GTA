import {build} from 'esbuild'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
const read=f=>readFileSync('src/'+f,'utf8')
const previews={}
for(const k of ['meadow','beach','snow','meadow-free','beach-free','snow-free']){
 const f='assets/'+k+'.webp'
 if(existsSync(f))previews[k]='data:image/webp;base64,'+readFileSync(f).toString('base64')
}
const app=await build({define:{__MAP_PREVIEWS__:JSON.stringify(previews)},entryPoints:['src/main.js'],minify:true,loader:{'.bin':'binary','.webp':'dataurl','.css':'text'},format:'iife',bundle:true,write:false,target:'es2020',legalComments:'inline'})
const licenses=['Three-LICENSE.txt','node_modules/qrcode/license','node_modules/dijkstrajs/LICENSE.md'].map(name=>readFileSync(name,'utf8')).join('\n')
const embedded=read('index.html').replace('</head>','<!-- '+licenses+' --></head>').replace('/*STYLE*/',()=>read('style.css')).replace('/*SCRIPT*/',()=>app.outputFiles[0].text.replace(/<\/script/ig,'<\\/script'))
const html=embedded.replace(/[ \t]+$/gm,'')
writeFileSync('release/莓莓小农场.html',html)
writeFileSync('index.html',html)

// Bundle the LAN host so owners only need Node. Never include the local database.
await build({entryPoints:['net/server.mjs'],bundle:true,platform:'node',target:'node22',format:'cjs',outfile:'net/run.cjs',
 define:{'import.meta.url':'SERVER_URL'},banner:{js:"/* "+readFileSync('node_modules/ws/LICENSE','utf8')+"*/\nconst SERVER_URL = require('node:url').pathToFileURL(__filename).href;"},
 external:['bufferutil','utf-8-validate'],legalComments:'inline'})
