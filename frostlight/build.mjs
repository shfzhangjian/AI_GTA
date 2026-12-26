import {build} from 'esbuild'
import {readFile,writeFile,mkdir,copyFile,cp} from 'node:fs/promises'
const read=file=>readFile(file,'utf8')
const js=await build({bundle:true,minify:true,entryPoints:['src/main.js'],write:false,format:'iife',target:'es2022',legalComments:'inline'})
const data={}
for(const name of ['palace','mascot','park','ice','step','win','impact']){
 const model=name==='palace'||name==='mascot'
 const src=model?'models/'+name+'.glb':'audio/'+name+'.mp3'
 data[name]='data:'+(model?'model/gltf-binary':'audio/mpeg')+';base64,'+(await readFile('public/'+src)).toString('base64')
}
await mkdir('play',{recursive:true})
const css=await read('src/style.css')
const template=await read('dev.html')
// Pages loads the same assets individually and fetches pose tracking only on demand.
const urls={online:true,pose:'./public/pose/live.js'}
for(const name of Object.keys(data))urls[name]=name==='palace'||name==='mascot'?'./public/models/'+name+'.glb':'./public/audio/'+name+'.mp3'
await mkdir('web',{recursive:true})
await writeFile('web/game.js','window.PARK_DATA='+JSON.stringify(urls)+';\n'+js.outputFiles[0].text)
const page=template.replace('<script type="module" src="./src/main.js"></script>','<script src="./web/game.js"></script>')
  .replace('</head>','<meta name="description" content="在极光湾自由游园，挑战冰滑梯、双板滑雪、滑冰等八个项目。支持一至四人同屏和局域网下载。">\n<meta property="og:image" content="https://shfzhangjian.github.io/AI_GTA/hub/art/frostlight.webp">\n<link rel="icon" href="../hub/mark.svg">\n</head>')
await writeFile('index.html',page)
const html=template.replace('<link rel="stylesheet" href="./src/style.css">',()=>'<style>'+css+'</style>')

const text=html.replace('<script type="module" src="./src/main.js"></script>',()=>'<script>window.PARK_DATA='+JSON.stringify(data)+';</script><script>'+js.outputFiles[0].text.replace(/<\/script/ig,'<\\/script')+'</script>')
await writeFile('play/冰雪大世界.html',text)
await cp('public/pose','play/pose',{recursive:true})
await copyFile('node_modules/three/LICENSE','play/THREE-LICENSE.txt')
await import('./server/build.mjs')
console.log('Built offline game', (text.length/1048576).toFixed(2),'MB')
