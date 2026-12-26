import {build} from 'esbuild'
import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
let packed=gzipSync(fs.readFileSync('toys.glb'),{level:9}).toString('base64')
const js=(await build({entryPoints:['game.js'],bundle:true,write:false,minify:true,format:'iife',target:'chrome108',loader:{'.mp3':'dataurl'},legalComments:'inline'})).outputFiles[0].text
let html=fs.readFileSync('shell.html','utf-8').replace('/*STYLE*/',()=>fs.readFileSync('style.css','utf8')).replace('/*GAME*/',()=>'const boxModels="'+packed+'";\n'+js.replace(/<\/script/gi,'<\\/script'))
html=html.replace('</style>',()=>['extras.css','more.css','radio.css'].map(name=>fs.readFileSync(name,'utf8')).join('\n')+'</style>')
html+='\n<!--\n'+fs.readFileSync('node_modules/three/LICENSE','utf8')+'\n'+fs.readFileSync('LICENSE-clipper.txt','utf8')+'\n'+fs.readFileSync('Clipper-notices.txt','utf8')+'\n-->\n'
// Keep shader, style and notice line endings consistent across platforms.
html=html.replace(/\r\n/g,'\n').replace(/[ \t]+$/gm,'')
fs.writeFileSync('index.html',html)
console.log('Built single file',html.length)
