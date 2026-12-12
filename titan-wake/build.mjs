import { build } from 'esbuild';
import { readFileSync,writeFileSync } from 'node:fs';
const bundled=await build({entryPoints:['src/game.js'],format:'iife',bundle:true,minify:true,charset:'utf8',
   legalComments:'none',target:['chrome107','safari16'],loader:{'.jpg':'dataurl'},write:false});
const read=f=>readFileSync(f,'utf8').replace(/^\uFEFF/,'');
const page=read('src/shell.html').replace('/*theme*/',()=>read('src/style.css'))
  .replace('/*program*/',()=>bundled.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
  .replace('<!--license-->',()=> '<!-- Three.js\n'+read('node_modules/three/LICENSE')+' -->');
writeFileSync('index.html',page);
console.log('index.html | '+(Buffer.byteLength(page)/1048576).toFixed(2)+' MiB');
