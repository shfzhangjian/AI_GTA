import {build} from 'esbuild'
import fs from 'node:fs'
const read=f=>fs.readFileSync(f,'utf8')
const cfg={entryPoints:['src/main.js'],bundle:true,format:'iife',write:false,target:'es2022',minify:true,legalComments:'inline',
loader:Object.fromEntries(['glb','bin','jpg','png','hdr','webp','gz','fbx'].map(n=>['.'+n,'binary']))}
const js=(await build(cfg)).outputFiles[0].text
const credits=['node_modules/three/LICENSE','assets/OFL.txt','CREDITS.txt',...fs.readdirSync('assets').filter(f=>f.startsWith('people') && f.endsWith('.txt')).map(f=>'assets/'+f)].filter(f=>fs.existsSync(f)).map(read).join('\n\n')
const html=read('src/index.html').replace('/*STYLE*/',()=>read('src/style.css').replace('type.woff2','data:font/woff2;base64,'+fs.readFileSync('assets/type.woff2').toString('base64'))).replace('/*GAME*/',()=>js.replace(/<\/script/gi,'<\\/script')).replace('</head>',()=>'<!--\n'+credits.replaceAll('--','__')+'\n-->\n</head>')
fs.writeFileSync('index.html',html)
console.log('Built index.html', (Buffer.byteLength(html)/1048576).toFixed(2),'MiB')
