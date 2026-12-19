import {build} from 'esbuild'
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
const read=f=>readFileSync(f,'utf8')
const data=(f,mime)=>'data:'+mime+';base64,'+readFileSync(f).toString('base64')
const assets=Object.fromEntries(readdirSync('art').filter(f=>f.endsWith('.webp')).map(f=>[f.slice(0,-5),data('art/'+f,'image/webp')]))
const fonts=['nunito','zcool-kuaile']
assets.nunito=data('node_modules/@fontsource/nunito/files/nunito-latin-900-normal.woff2','font/woff2')
assets.happy=data('node_modules/@fontsource/zcool-kuaile/files/zcool-kuaile-chinese-simplified-400-normal.woff2','font/woff2')
const js=(await build({entryPoints:['src/main.js'],format:'iife',bundle:true,write:false,minify:true,target:['safari16','chrome110']})).outputFiles[0].text
const license=fonts.map(f=>read('node_modules/@fontsource/'+f+'/LICENSE')).join('\n')
const html=read('src/template.html').replace('/*STYLE*/',()=>read('src/style.css')+read('src/map.css')+read('src/adventure.css')+read('src/rescue.css')+read('src/boss.css')+read('src/pets.css')+read('src/evolution.css'))
.replace('<!--RESCUE-->',()=>read('src/rescue.svg'))
.replace(/@([a-z]+)@/g,(_,id)=>assets[id]||(()=>{throw Error(id)})())
.replace('/*PROGRAM*/',()=>'const ART='+JSON.stringify(Object.fromEntries(Object.entries(assets).filter(([id])=>!['nunito','happy','meadow','clouds','forest','snow','cosmos','logo'].includes(id))))+';\n'+js)
.replace('<!--FONTS-->',()=>'<!--\n'+license+'\n-->')
writeFileSync('index.html',html)
