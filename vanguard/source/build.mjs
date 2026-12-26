import {build} from 'esbuild'
import {cpSync,readdirSync,readFileSync as read,writeFileSync as write,mkdirSync,existsSync,copyFileSync,chmodSync} from 'node:fs'
const sounds={}
for(const key of readdirSync("public/audio").filter(n=>n.endsWith('.mp3')).map(n=>n.slice(0,-4))){
 const path='public/audio/'+key+'.mp3'
 if(existsSync(path))sounds[key]='data:audio/mpeg;base64,'+read(path).toString('base64')
}
const covers=[]
for(const file of readdirSync('public')){
 const match=/^map(\d+)\.webp$/.exec(file)
 if(match)covers[+match[1]]='data:image/webp;base64,'+read('public/'+file).toString('base64')
}
const app=await build({entryPoints:['src/main.js'],bundle:true,write:false,format:'iife',minify:true,define:{MAP_COVERS:JSON.stringify(covers),AUDIO_FILES:JSON.stringify(sounds)},target:['safari16','chrome105']})
const html=read('src/index.html','utf8').replace('/* style */',()=>['style','ai','audience','chapters'].map(name=>read('src/'+name+'.css','utf8')).join('\n')).replace('/* script */',()=>app.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
mkdirSync('dist',{recursive:true})
write('dist/index.html',html)
await build({entryPoints:['server.mjs'],platform:'node',target:'node18',bundle:true,minify:true,format:'cjs',outfile:'dist/server.cjs',external:['bufferutil','utf-8-validate']})
for(const path of ['启动联机.command','启动联机.bat','README.md','TERRAIN-CREDITS.txt'])if(existsSync(path))copyFileSync(path,'dist/'+path)
if(existsSync('dist/启动联机.command'))chmodSync('dist/启动联机.command',0o755)
for(const name of ['three','ws','lucide','peerjs','jsqr','fflate','sdp','peerjs-js-binarypack','eventemitter3'])copyFileSync('node_modules/'+name+'/LICENSE','dist/'+name+'-LICENSE.txt')

copyFileSync('node_modules/qrcode/license','dist/qrcode-LICENSE.txt')
copyFileSync('node_modules/dijkstrajs/LICENSE.md','dist/dijkstrajs-LICENSE.txt')
copyFileSync('node_modules/webrtc-adapter/LICENSE.md','dist/webrtc-adapter-LICENSE.txt')
copyFileSync('node_modules/@msgpack/msgpack/LICENSE','dist/msgpack-LICENSE.txt')

// Ship the player separately. The browser doesn't fetch playlists until play.
cpSync('cinema','dist/cinema',{recursive:true})
copyFileSync('node_modules/hls.js/dist/hls.light.min.js','dist/cinema/hls.light.min.js')
copyFileSync('node_modules/hls.js/LICENSE','dist/cinema/hls-LICENSE.txt')
