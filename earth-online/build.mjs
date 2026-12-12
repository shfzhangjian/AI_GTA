import {build} from 'esbuild';
import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const cache={};
for(const filename of (await readdir('assets/terrain')).sort()){
  if(!/\.(png|jpg)$/.test(filename))continue;
  const src=await readFile('assets/terrain/'+filename);
  cache[filename]='data:image/'+(filename.endsWith('jpg')?'jpeg':'png')+';base64,'+src.toString('base64');
}
const sceneTiles={name:'scene-tiles',setup(esbuild){
  esbuild.onResolve({filter:/^scene:cache$/},()=>({path:'cache',namespace:'scene'}));
  esbuild.onLoad({filter:/.*/,namespace:'scene'},()=>({contents:JSON.stringify(cache),loader:'json'}));
}};
const [{outputFiles}, page, css, font, three, sat] = await Promise.all([
  build({plugins:[sceneTiles],entryPoints:['main.js'],bundle:true,format:'iife',minify:true,write:false,target:'es2022',
    legalComments:'none',loader:{'.webp':'dataurl','.wasm':'binary'}}),
  readFile('page.html','utf8'),readFile('style.css','utf8'),readFile('assets/space-grotesk.woff2'),
  readFile('node_modules/three/LICENSE','utf8'),readFile('node_modules/satellite.js/LICENSE.md','utf8').catch(()=>readFile('node_modules/satellite.js/LICENSE','utf8')),
]);
await mkdir('dist',{recursive:true});
const style = css.replace('/* FONT */', 'data:font/woff2;base64,'+font.toString('base64'));
const licenses = [three,sat,await readFile('assets/SpaceGrotesk-OFL.txt','utf8')].join('\n\n');
await writeFile('dist/index.html',page.replace('/* STYLE */',()=>style).replace('/* SCRIPT */',()=>outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))+'\n<!--\n'+licenses+'\n-->');
