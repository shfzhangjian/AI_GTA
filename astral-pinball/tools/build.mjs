import { readFileSync as read, writeFileSync as write, mkdirSync } from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import { build } from 'esbuild'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const utf=p=>read(p,'utf8')
const assets={}
mkdirSync('art/web',{recursive:true})
for(const key of ['table','world','sprite']) for(let i=0;i<3;i++){
  const web='art/web/'+key+i+'.webp'
  if(process.argv.includes('--refresh')){
    const im=await loadImage('art/'+key+i+'.png')
    const canv=createCanvas(im.width,im.height)
    canv.getContext('2d').drawImage(im,0,0)
    write(web,await canv.encode('webp',key==='world'?91:96))
  }
  assets[key+i]='data:image/webp;base64,'+read(web).toString('base64')
}
const game=await build({entryPoints:['src/game.js'],write:false,bundle:true,minify:true,legalComments:'none',target:['safari15','chrome95']})
const html=utf('src/shell.html').replace('/*STYLE*/',()=>utf('src/game.css')).replace('/*ASSETS*/',()=>JSON.stringify(assets)).replace('/*GAME*/',()=>game.outputFiles[0].text)
write('index.html',html)
console.log('Standalone build ready: '+Math.round(Buffer.byteLength(html)/1024)+' KiB')
