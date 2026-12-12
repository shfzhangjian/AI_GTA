import {readFileSync as read, writeFileSync as write} from 'node:fs'
import {build} from 'esbuild'
const text=file=>read(file,'utf8')
const uri=(file,mime)=>'data:'+mime+';base64,'+read(file).toString('base64')
const licenses=['three','@fontsource/rajdhani','@fontsource/oxanium'].map(m=>text('node_modules/'+m+'/LICENSE')).join('\n')
const {outputFiles:[js]}=await build({entryPoints:['src/main.js'],bundle:true,write:false,minify:true,format:'iife',legalComments:'none',target:['safari16','chrome108','firefox110']})
const html=text('src/template.html')
 .replace('@@ART@@',()=>uri('art/cover.webp','image/webp'))
 .replace('@@TITLE@@',()=>text('art/wordmark.svg'))
 .replace('@@CSS@@',()=>text('src/style.css').replace(/@@(oxanium|rajdhani)@@/g,(_,font)=>uri('node_modules/@fontsource/'+font+'/files/'+font+'-latin-700-normal.woff2','font/woff2')))
 .replace('@@CODE@@',()=>js.text.replace(/<\/script/gi,'<\\/script'))
 .replace('@@NOTICES@@',()=>licenses.replaceAll('--','=='))
write('index.html',html)
console.log('Built standalone index.html ('+Math.round(Buffer.byteLength(html)/1024)+' KB)')
