import {build} from 'esbuild'
import {cpSync,chmodSync,mkdirSync,writeFileSync,readFileSync,readdirSync} from 'node:fs'
const models={}
for(const file of readdirSync('public/models')){
 if(!file.endsWith('.glb'))continue
 models['/models/'+file]='data:model/gltf-binary;base64,'+readFileSync('public/models/'+file).toString('base64')
}
const sounds={}
for(const file of readdirSync('public/audio')){
 if(file.endsWith('.mp3'))sounds[file.slice(0,-4)]='data:audio/mpeg;base64,'+readFileSync('public/audio/'+file).toString('base64')
}
const bundle=await build({
  entryPoints:['src/main.js'],bundle:true,format:'esm',write:false,minify:true,legalComments:'inline',target:'es2022'
})
const data=bundle.outputFiles[0].text
const css=['style.css','lan.css','touch.css'].map(f=>readFileSync(f,'utf8')).join('\n')
const page=readFileSync('index.html','utf8')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
 .replace('<script type="module" src="game.js"></script>',()=>'<script type="module">globalThis.MARKET_AUDIO='+JSON.stringify(sounds)+';globalThis.MARKET_MODELS='+JSON.stringify(models)+';\n'+data.replace(/<\/script/gi,'<\\/script')+'</script>')
mkdirSync('dist',{recursive:true})
writeFileSync('dist/超市大作战.html',page)
console.log('Offline build',Math.round(page.length/1e4)/100,'MB')
const lan='dist/局域网联机',web=lan+'/web'
mkdirSync(web,{recursive:true})
writeFileSync(web+'/game.js',data)
writeFileSync(web+'/style.css',css)
cpSync('index.html',web+'/index.html')
for(const [dir,ext] of [['models','.glb'],['audio','.mp3']]){
 mkdirSync(web+'/'+dir,{recursive:true})
 for(const f of readdirSync('public/'+dir)){
  if(f.endsWith(ext))cpSync('public/'+dir+'/'+f,web+'/'+dir+'/'+f)
 }
}
cpSync('launcher',lan,{recursive:true})
cpSync('licenses',lan+'/licenses',{recursive:true})
chmodSync(lan+'/启动联机.command',0o755)
await build({entryPoints:['src/host.js'],outfile:lan+'/server.cjs',bundle:true,platform:'node',format:'cjs',target:'node18',external:['bufferutil','utf-8-validate']})
console.log('LAN build',lan)
