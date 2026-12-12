import { build } from 'esbuild'
import { readFileSync as read, writeFileSync as write } from 'node:fs'

const html=read('public/index.html','utf8')
const css=['style.css','arena.css'].map(file=>read('public/'+file,'utf8')).join('\n')
const js=(await build({entryPoints:['public/app.js'],bundle:true,write:false,format:'iife',target:'es2021',minify:true})).outputFiles[0].text
const license=['pixel','qrcode'].map(n=>read('public/assets/'+n+'-license.txt','utf8')).join('\n')
const ext={webp:'image/webp',woff2:'font/woff2',svg:'image/svg+xml'}
const offline=html.replace('<html ', '<html data-standalone ').replace(/<link rel="preload".+?>\n/,'')
  .replace(/<link rel="stylesheet".+?>\n/g,'')
  .replace('</head>',()=>'<style>'+css+'</style></head>')
  .replace(/\/?assets\/[\w-]+\.(woff2|webp|svg)/g,(match,type)=>{
    const file=match.replace(/^\//,'')
    return 'data:'+ext[type]+';base64,'+read('public/'+file).toString('base64')
  })
  .replace('<script type="module" src="app.js"></script>',()=>'<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
  .replace('</html>',()=>'</html>\n<!--\n'+license.replaceAll('-->','-- >')+'\n-->')
write('index.html',offline)
