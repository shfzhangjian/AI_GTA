import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
writeFileSync('assets/city.bin.gz',gzipSync(readFileSync('assets/city.bin'),{level:9}))
const res=await build({entryPoints:['src/main.js'],write:false,bundle:true,format:'iife',target:'es2022',loader:{'.gz':'binary'},minify:true,legalComments:'inline'})
const licenses=['three','lucide'].map(name=>name+'\n'+readFileSync('node_modules/'+name+'/LICENSE','utf8')).join('\n\n')
writeFileSync('index.html',readFileSync('src/page.html','utf8')
.replace('</head>',()=>'<'+ '!--\n'+licenses.replaceAll('---','___')+'\n-->\n</head>')
.replace('/*STYLE*/',()=>readFileSync('src/game.css','utf8'))
.replace('/*CODE*/',()=>res.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')))
console.log('Built index.html')
