import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';

const {outputFiles} = await build({
  entryPoints: ['src/main.js'], bundle:true, format:'iife', minify:true, legalComments:'inline',
  target:['chrome100','firefox105','safari16'], write:false, charset:'utf8'
});
const html=await readFile('template.html','utf8');
const css=await readFile('src/style.css','utf8');
const license=await readFile('node_modules/three/LICENSE','utf8');
const page=html.replace('<link rel="stylesheet" href="src/style.css">',()=>'<style>'+css+'</style>')
    .replace('<script type="module" src="src/main.js"></script>',()=>'<script>'+outputFiles[0].text.replace(/<\/script/ig, '<\\/script')+'</script>');
await writeFile('index.html',page+'\n<!--\n'+license+'\n-->\n');
console.log('Built standalone game', Math.round(Buffer.byteLength(page)/1024),'KiB');
