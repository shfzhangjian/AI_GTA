// Bundle a double-clickable game. No runtime server, CDN, fetch to the internet,
// build-time web services, or Blender installation is needed to play it.
import * as esbuild from 'esbuild'
import {readFileSync as read,writeFileSync as write, mkdirSync,copyFileSync} from 'node:fs'
const css=(await esbuild.build({entryPoints:['src/style.css'],bundle:true,write:false,minify:true,loader:{'.woff2':'dataurl','.png':'dataurl'}})).outputFiles[0].text
const js=(await esbuild.build({entryPoints:['src/main.js'],bundle:true,write:false,format:'iife',minify:true,target:['es2022'],legalComments:'inline'})).outputFiles[0].text
const asset="window.BS_MODEL='data:model/gltf-binary;base64,"+read('public/dancer.glb').toString('base64')+"';"
const crew='window.BS_CREW='+JSON.stringify(['neko','bass','aero'].map(k=>'data:model/gltf-binary;base64,'+read('public/'+k+'.glb').toString('base64')))+';'
const board="window.BS_BOARD='data:model/gltf-binary;base64,"+read('public/board.glb').toString('base64')+"';"
const html=read('dev.html','utf8')
  .replace('<link rel="stylesheet" href="./src/style.css">',()=>'<style>'+css+'</style>')
  .replace('<script type="module" src="./src/main.js"></script>',()=>'<script>'+asset+board+crew+js.replaceAll('</script>','<\\/script>')+'</script>')
let licenseText=''
mkdirSync('licenses',{recursive:true})
for(const pkg of ['three','fflate','@fontsource/barlow','@fontsource/barlow-condensed','@fontsource/rajdhani']){
  licenseText+=pkg+'\n'+read('node_modules/'+pkg+'/LICENSE','utf8')+'\n'
  copyFileSync('node_modules/'+pkg+'/LICENSE','licenses/'+pkg.split('/').pop()+'.txt')
}
write('BeatShift.html', html.replace(/[ \t]+$/gm,'')+'\n<!--\n'+licenseText.replaceAll('--','—')+'-->')
// GitHub Pages serves the same self-contained document from the directory.
copyFileSync('BeatShift.html','index.html')
console.log('Standalone game: BeatShift.html ('+(Buffer.byteLength(html)/1048576).toFixed(1)+' MiB)')
