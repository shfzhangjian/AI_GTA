import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as save} from 'node:fs'
const asB64=path=>read(path).toString('base64')
const qa=process.argv.includes('--qa')
const result=await build({
 bundle:true,entryPoints:['src/app.js'],write:false,format:'iife',target:'es2022',
 define:{__TEST__:String(qa)},minify:true,legalComments:'inline',
 loader:{'.glb':'binary','.mp3':'base64'}
})
const css=(read('src/style.css','utf8')+'\n'+read('src/studio.css','utf8')+'\n'+read('src/roster.css','utf8')+'\n'+read('src/team.css','utf8')+'\n'+read('src/draft.css','utf8'))
 .replace('FONT_CN',asB64('node_modules/@fontpkg/smiley-sans/SmileySans-Oblique.ttf.woff2'))
 .replace('FONT_US',asB64('node_modules/@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff2'))
const page=read('src/index.html','utf8').replace('/*CSS*/',()=>css).replace('/*SCRIPT*/',()=>result.outputFiles[0].text.replaceAll('</script','<\\/script'))
const fonts=read('node_modules/@fontsource/archivo-black/LICENSE','utf8')
const license=read('node_modules/three/LICENSE','utf8')+'\nSmiley Sans Oblique, Copyright © 2022–2024 atelierAnchor. All rights reserved.\n'+fonts
save(qa?'qa/test.html':'index.html',page.replace('</body>',()=>'<template id="licenses">'+license.replaceAll('<','&lt;')+'</template></body>'))
console.log('Embedded production resources',Math.round(page.length/1024)+' KiB')
